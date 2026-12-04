/**
 * AI Pipeline for Certificate Analysis (single pass).
 *
 * Provider selection and retries live in ./providers. This module owns the
 * prompt, the output schema, and the deterministic UINSU weight rules. It
 * never fabricates analysis: if no provider returns usable JSON, it throws so
 * the job is marked failed.
 */

import { generateCertificateAnalysis } from './providers';
import {
  detectLevelKey,
  detectRoleInReason,
  detectRoleKey,
  getCategoryFromActivity,
  getWeightFromRules,
  LEVEL_LABELS,
  normalizeCategory,
  normalizeLevelKey,
  normalizeRoleKey,
  ROLE_LABELS,
  type LevelKey,
  type RoleKey,
} from './uinsu-rules';
import { normalizeQwenResult } from '@/lib/hf/normalize';
import { createAdminClient } from '@/lib/supabase/admin';
import { z } from 'zod';

export const combinedSchema = z.object({
  participant_name: z.string().nullable().default(null),
  activity_name: z.string().nullable().default(null),
  organizer: z.string().nullable().default(null),
  event_date: z.string().nullable().default(null),
  duration_hours: z.number().nullable().default(null),
  activity_type: z.string().nullable().default(null),
  certificate_number: z.string().nullable().default(null),
  role: z.string().nullable().default(null),
  level: z.string().nullable().default(null),
  valid: z.boolean().default(true),
  category: z.string().nullable().default(null),
  weight: z.number().default(1),
  confidence: z.number().min(0).max(1).default(0.5),
  reason: z.string().nullable().default(''),
  recommendation: z.string().nullable().default('Perlu verifikasi lebih lanjut'),
});

export type CombinedAnalysisResult = z.infer<typeof combinedSchema>;

export interface PipelineResult {
  extraction: {
    participant_name: string | null;
    activity_name: string | null;
    organizer: string | null;
    event_date: string | null;
    duration_hours: number | null;
    activity_type: string | null;
    certificate_number: string | null;
    role: string | null;
    level: string | null;
  };
  analysis: {
    valid: boolean;
    category: string | null;
    weight: number;
    confidence: number;
    reason: string | null;
    recommendation: string | null;
  };
  modelName: string;
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Caps confidence when the certificate itself did not yield core fields. */
function calibrateConfidence(
  confidence: number,
  extraction: PipelineResult['extraction'],
  hasKnownCategory: boolean
): number {
  let value = Math.min(1, Math.max(0, confidence));

  if (!extraction.activity_name || !hasKnownCategory) value = Math.min(value, 0.5);
  if (!extraction.event_date) value = Math.min(value, 0.8);
  if (!extraction.organizer) value = Math.min(value, 0.7);

  return Math.round(value * 100) / 100;
}

function applyUinsuFiltering(result: PipelineResult, certFileName: string): PipelineResult {
  const { extraction, analysis } = result;

  const detectedCategory =
    normalizeCategory(analysis.category) ??
    normalizeCategory(extraction.activity_type) ??
    getCategoryFromActivity(extraction.activity_name) ??
    getCategoryFromActivity(certFileName) ??
    'Other';

  const detectedLevel: LevelKey | null =
    normalizeLevelKey(extraction.level) ??
    detectLevelKey(extraction.organizer) ??
    detectLevelKey(extraction.activity_name) ??
    detectLevelKey(certFileName);

  const detectedRole: RoleKey | null =
    normalizeRoleKey(extraction.role) ??
    detectRoleInReason(analysis.reason) ??
    detectRoleKey(extraction.activity_name) ??
    detectRoleKey(extraction.organizer);

  const newWeight = getWeightFromRules(
    detectedCategory,
    detectedLevel,
    detectedRole,
    extraction.duration_hours
  );

  const roleLabel = ROLE_LABELS[detectedRole ?? 'participant'];
  const levelLabel = detectedLevel ? LEVEL_LABELS[detectedLevel] : 'tidak diketahui';
  const ruleNote = `${
    newWeight !== analysis.weight ? 'Disesuaikan dengan' : 'Sesuai'
  } pedoman SKK UINSU: ${detectedCategory} (${levelLabel}) + ${roleLabel} = Bobot ${newWeight}`;
  const baseReason = analysis.reason?.trim() ?? '';
  const newReason = baseReason ? `${baseReason} ; ${ruleNote}` : ruleNote;

  const hasKnownCategory = detectedCategory !== 'Other';
  const isComplete = Boolean(extraction.activity_name) && hasKnownCategory;
  const recommendation = !analysis.valid
    ? 'Tidak layak'
    : isComplete
      ? 'Layak disetujui'
      : 'Perlu verifikasi lebih lanjut';

  return {
    extraction: {
      ...extraction,
      role: detectedRole,
      level: detectedLevel,
    },
    analysis: {
      ...analysis,
      weight: newWeight,
      category: detectedCategory,
      confidence: calibrateConfidence(analysis.confidence, extraction, hasKnownCategory),
      reason: newReason,
      recommendation,
    },
    modelName: result.modelName,
  };
}

function buildPrompt(rulesContextStr: string): string {
  return `Kamu adalah sistem AI verifikasi sertifikat akademik otomatis.
Tugasmu:
1. Ekstrak data faktual dari berkas sertifikat yang diberikan.
2. Klasifikasikan jenis kegiatan dan tentukan rekomendasi bobot akademik berdasarkan aturan bobot UINSU berikut:

Aturan Bobot UINSU:
${rulesContextStr}

Tuntunan Aturan Ringkas:
- Workshop 4-8 jam = Bobot 1
- Workshop >8 jam = Bobot 2
- Seminar / Webinar = Bobot 1
- Kompetisi: Lokal (1), Nasional (2), Internasional (3)
- Sertifikasi Keahlian = Bobot 3

ATURAN ANTI-HALUSINASI (WAJIB):
- Baca HANYA teks yang benar-benar terlihat pada gambar/berkas sertifikat.
- Jika suatu informasi tidak terbaca dengan yakin, kembalikan null. JANGAN mengarang nama, penyelenggara, tanggal, durasi, atau nomor sertifikat.
- Jangan menyimpulkan penyelenggara dari asumsi umum; pakai nama/logo yang tertulis.

WAJIB mengembalikan JSON yang valid dengan struktur berikut:
{
  "participant_name": "Nama lengkap peserta di sertifikat (atau null)",
  "activity_name": "Judul/nama lengkap kegiatan (atau null)",
  "organizer": "Institusi/penyelenggara kegiatan (atau null)",
  "event_date": "YYYY-MM-DD (atau null jika tidak ada)",
  "duration_hours": angka_durasi_jam_sebagai_number (atau null),
  "activity_type": "Kategori: Workshop / Seminar / Webinar / Competition / Certification / Committee / Organization / Other",
  "certificate_number": "Nomor sertifikat (atau null)",
  "role": "Peran peserta pada sertifikat: participant / officer / speaker (atau null)",
  "level": "Tingkat: local / national / regional / university / international (atau null)",
  "valid": true/false,
  "category": "Kategori final",
  "weight": angka_bobot_rekomendasi,
  "confidence": angka_kepercayaan_0_sampai_1,
  "reason": "Alasan singkat mengapa valid dan mengapa bobot ini dipilih",
  "recommendation": "Rekomendasi untuk dosen (Layak disetujui / Perlu verifikasi lebih lanjut / Tidak layak)"
}

Hanya kembalikan JSON yang valid tanpa teks tambahan.`;
}

export async function runPipeline(certificateId: string): Promise<PipelineResult> {
  const supabase = createAdminClient();

  const { data: cert, error } = await supabase
    .from('certificates')
    .select('*')
    .eq('id', certificateId)
    .single();

  if (error || !cert) {
    throw new Error(`Certificate not found: ${certificateId}`);
  }

  const { data: allRules } = await supabase
    .from('weight_rules')
    .select('*')
    .eq('is_active', true);

  if (!process.env.GEMINI_API_KEY?.trim()) {
    throw new Error(
      'GEMINI_API_KEY belum dikonfigurasi. Analisis tidak dijalankan agar tidak menyimpan data palsu.'
    );
  }

  const { data: fileData, error: downloadError } = await supabase.storage
    .from('certificates')
    .download(cert.file_path);

  if (downloadError || !fileData) {
    throw new Error(downloadError?.message ?? 'Failed to download certificate file');
  }

  const arrayBuffer = await fileData.arrayBuffer();
  const base64Data = Buffer.from(arrayBuffer).toString('base64');
  const mimeType = cert.file_type;
  const prompt = buildPrompt(JSON.stringify(allRules ?? [], null, 2));

  console.log(`[Pipeline] Analyzing ${cert.file_name} (${mimeType})`);
  const { text, modelName } = await generateCertificateAnalysis({ base64Data, mimeType }, prompt);
  console.log(`[Pipeline] ${modelName} returned a response`);

  let parsed: CombinedAnalysisResult;
  try {
    parsed = combinedSchema.parse(normalizeQwenResult(text));
  } catch (parseError) {
    throw new Error(`Output AI tidak valid dari ${modelName}: ${toErrorMessage(parseError)}`);
  }

  const preliminaryResult: PipelineResult = {
    extraction: {
      participant_name: parsed.participant_name,
      activity_name: parsed.activity_name,
      organizer: parsed.organizer,
      event_date: parsed.event_date,
      duration_hours: parsed.duration_hours,
      activity_type: parsed.activity_type,
      certificate_number: parsed.certificate_number,
      role: parsed.role,
      level: parsed.level,
    },
    analysis: {
      valid: parsed.valid,
      category: parsed.category,
      weight: parsed.weight,
      confidence: parsed.confidence,
      reason: parsed.reason,
      recommendation: parsed.recommendation,
    },
    modelName,
  };

  return applyUinsuFiltering(preliminaryResult, cert.file_name);
}
