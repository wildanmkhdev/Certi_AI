/**
 * Vision provider orchestration for certificate analysis.
 *
 * Order: primary Gemini model (retried on transient failures) → secondary
 * Gemini model → OpenRouter → Hugging Face. Every provider failure is
 * collected so the thrown error explains what actually happened.
 */

import { ai } from '@/lib/gemini/client';
import { callHuggingFaceVision, getHfModel } from '@/lib/hf/client';

const GEMINI_PRIMARY_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-3.6-flash';
const GEMINI_SECONDARY_MODEL = process.env.GEMINI_FALLBACK_MODEL?.trim() || 'gemini-3.5-flash';
const OPENROUTER_DEFAULT_MODEL = 'google/gemini-3.5-flash';
const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

/** Whole-pipeline budget, kept below the worker's 300s maxDuration. */
const PROVIDER_BUDGET_MS = 200_000;
const GEMINI_ATTEMPT_TIMEOUT_MS = 45_000;
const RETRY_DELAYS_MS = [3_000, 8_000];
const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const RETRYABLE_HINTS =
  /timeout|timed out|overloaded|high demand|UNAVAILABLE|quota|rate limit|ECONNRESET|ETIMEDOUT|fetch failed|socket hang up|network/i;

export interface CertificatePayload {
  base64Data: string;
  mimeType: string;
}

export interface GeneratedAnalysis {
  text: string;
  modelName: string;
}

interface ProviderFailure {
  provider: string;
  error: string;
}

/**
 * Race a promise against a timeout. The timer is cleared once the race settles
 * and a no-op rejection handler is attached to the losing promise so a late
 * provider failure never surfaces as an unhandled rejection.
 */
async function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  promise.catch(() => {});
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function toErrorStatus(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    if (typeof status === 'number') return status;
  }
  const match = /\b([45]\d{2})\b/.exec(toErrorMessage(error));
  return match ? Number(match[1]) : undefined;
}

function isRetryable(error: unknown): boolean {
  const status = toErrorStatus(error);
  if (status && RETRYABLE_STATUS.has(status)) return true;
  return RETRYABLE_HINTS.test(toErrorMessage(error));
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function tryGeminiModel(
  model: string,
  attempts: number,
  deadline: number,
  payload: CertificatePayload,
  prompt: string,
  failures: ProviderFailure[]
): Promise<string | null> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const budget = deadline - Date.now();
    if (budget < 10_000) break;

    const timeoutMs = Math.min(GEMINI_ATTEMPT_TIMEOUT_MS, budget - 2_000);

    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                { inlineData: { data: payload.base64Data, mimeType: payload.mimeType } },
                { text: prompt },
              ],
            },
          ],
          config: {
            responseMimeType: 'application/json',
          },
        }),
        timeoutMs,
        `${model} timeout after ${Math.round(timeoutMs / 1000)}s`
      );

      const text = response?.text?.trim();
      if (text) return text;

      failures.push({ provider: model, error: 'empty response' });
    } catch (error) {
      failures.push({ provider: model, error: toErrorMessage(error) });
      if (!isRetryable(error)) break;
    }

    if (attempt < attempts - 1) {
      const delay =
        RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)] + Math.floor(Math.random() * 1_500);
      if (deadline - Date.now() <= delay + 10_000) break;
      await sleep(delay);
    }
  }

  return null;
}

async function tryOpenRouter(
  prompt: string,
  payload: CertificatePayload,
  deadline: number,
  failures: ProviderFailure[]
): Promise<GeneratedAnalysis | null> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    failures.push({ provider: 'openrouter', error: 'OPENROUTER_API_KEY is not configured' });
    return null;
  }

  const model = process.env.OPENROUTER_MODEL?.trim() || OPENROUTER_DEFAULT_MODEL;
  const timeoutMs = Math.min(60_000, deadline - Date.now() - 5_000);
  if (timeoutMs < 10_000) return null;

  try {
    const response = await withTimeout(
      fetch(OPENROUTER_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                {
                  type: 'image_url',
                  image_url: { url: `data:${payload.mimeType};base64,${payload.base64Data}` },
                },
              ],
            },
          ],
          response_format: { type: 'json_object' },
        }),
      }),
      timeoutMs,
      `OpenRouter timeout after ${Math.round(timeoutMs / 1000)}s`
    );

    if (!response.ok) {
      throw new Error(`OpenRouter HTTP ${response.status}: ${await response.text()}`);
    }

    const body = await response.json();
    const text = body?.choices?.[0]?.message?.content;
    if (typeof text !== 'string' || text.trim() === '') {
      failures.push({ provider: 'openrouter', error: 'empty response' });
      return null;
    }

    return { text: text.trim(), modelName: `openrouter:${model}` };
  } catch (error) {
    failures.push({ provider: 'openrouter', error: toErrorMessage(error) });
    return null;
  }
}

async function tryHuggingFace(
  prompt: string,
  payload: CertificatePayload,
  deadline: number,
  failures: ProviderFailure[]
): Promise<GeneratedAnalysis | null> {
  const timeoutMs = Math.min(45_000, deadline - Date.now() - 5_000);
  if (timeoutMs < 10_000) return null;

  const hfModel = getHfModel();

  try {
    const text = await callHuggingFaceVision({
      dataUrl: `data:${payload.mimeType};base64,${payload.base64Data}`,
      prompt,
      timeoutMs,
    });

    if (!text.trim()) {
      failures.push({ provider: `hf:${hfModel}`, error: 'empty response' });
      return null;
    }

    return { text, modelName: `hf:${hfModel}` };
  } catch (error) {
    failures.push({ provider: `hf:${hfModel}`, error: toErrorMessage(error) });
    return null;
  }
}

export async function generateCertificateAnalysis(
  payload: CertificatePayload,
  prompt: string
): Promise<GeneratedAnalysis> {
  const deadline = Date.now() + PROVIDER_BUDGET_MS;
  const failures: ProviderFailure[] = [];
  // OpenRouter and Hugging Face only accept images via image_url payloads.
  const supportsImageApis = payload.mimeType.startsWith('image/');

  let text = await tryGeminiModel(GEMINI_PRIMARY_MODEL, 3, deadline, payload, prompt, failures);
  let modelName = GEMINI_PRIMARY_MODEL;

  if (!text && GEMINI_SECONDARY_MODEL !== GEMINI_PRIMARY_MODEL && deadline - Date.now() > 60_000) {
    text = await tryGeminiModel(GEMINI_SECONDARY_MODEL, 2, deadline, payload, prompt, failures);
    if (text) modelName = GEMINI_SECONDARY_MODEL;
  }

  if (!text && supportsImageApis && deadline - Date.now() > 25_000) {
    const result = await tryOpenRouter(prompt, payload, deadline, failures);
    if (result) {
      text = result.text;
      modelName = result.modelName;
    }
  }

  if (!text && supportsImageApis && deadline - Date.now() > 20_000) {
    const result = await tryHuggingFace(prompt, payload, deadline, failures);
    if (result) {
      text = result.text;
      modelName = result.modelName;
    }
  }

  if (!text) {
    const detail = failures.map(f => `${f.provider}: ${f.error}`).join(' | ');
    throw new Error(
      `Semua penyedia AI gagal menganalisis sertifikat (${modelName}). Detail: ${detail || 'tidak ada penyedia yang dicoba'}`
    );
  }

  return { text, modelName };
}
