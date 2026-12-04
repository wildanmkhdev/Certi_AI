'use client';

import { useEffect, useRef, useState } from "react";
import { createClient } from '@/lib/supabase/client';
import {
  CheckCircle,
  Loader2,
  Clock,
  AlertCircle,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
} from 'lucide-react';
import { BentoPulseBadge, BentoStepBar } from '@/components/ui';
import type { ReviewBatch, ReviewJob } from '@/types/database';

interface JobWithCertificate extends ReviewJob {
  certificate?: {
    id: string;
    file_name: string;
    title: string | null;
    category: string | null;
    status: string;
  } | null;
}

interface BatchProgressProps {
  batchId: string;
  onComplete?: () => void;
  onDismiss?: () => void;
}

function formatSeconds(seconds: number): string {
  if (seconds < 60) return `± ${seconds} detik`;
  const mins = Math.ceil(seconds / 60);
  return `± ${mins} menit`;
}

function JobStatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'completed':
      return <CheckCircle className="w-4 h-4 text-[#34D399] shrink-0" />;
    case 'processing':
      return <Loader2 className="w-4 h-4 text-[#00D4FF] shrink-0 animate-spin" />;
    case 'failed':
      return <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0" />;
    case 'cancelled':
      return <X className="w-4 h-4 text-[var(--bento-dark-soft)] shrink-0" />;
    default:
      return <Clock className="w-4 h-4 text-[var(--bento-dark-soft)] shrink-0" />;
  }
}

function JobStatusLabel({ status }: { status: string }) {
  const map: Record<string, { text: string; cls: string }> = {
    completed: { text: 'Selesai', cls: 'text-[#34D399] bg-[#34D399]/15 border-[#34D399]/30' },
    processing: { text: 'Diproses', cls: 'text-[#00D4FF] bg-[#00D4FF]/15 border-[#00D4FF]/30' },
    failed: { text: 'Gagal', cls: 'text-[#F87171] bg-[#F87171]/15 border-[#F87171]/30' },
    cancelled: { text: 'Batal', cls: 'text-[var(--bento-dark-soft)] bg-white/10 border-white/15' },
    queued: { text: 'Antrean', cls: 'text-[var(--bento-dark-soft)] bg-white/10 border-white/15' },
  };
  const { text, cls } = map[status] ?? map['queued'];
  return (
    <span className={`text-[11px] font-mono font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border shrink-0 ${cls}`}>
      {text}
    </span>
  );
}

export function BatchProgress({ batchId, onComplete, onDismiss }: BatchProgressProps) {
  const supabase = useRef(createClient()).current;
  const [batch, setBatch] = useState<ReviewBatch | null>(null);
  const [jobs, setJobs] = useState<JobWithCertificate[]>([]);
  const [estimatedSeconds, setEstimatedSeconds] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(true);
  const [loading, setLoading] = useState(true);
  const hasCompletedRef = useRef(false);

  // Fetch full batch status
  const fetchBatchStatus = async () => {
    try {
      const res = await fetch(`/api/batches/${batchId}`);
      if (!res.ok) return;
      const data = await res.json();
      setBatch(data.batch);
      setJobs(data.jobs ?? []);
      setEstimatedSeconds(data.estimatedSeconds);
      setLoading(false);

      // Trigger onComplete callback once
      if (
        data.batch?.status === 'completed' ||
        data.batch?.status === 'partial'
      ) {
        if (!hasCompletedRef.current) {
          hasCompletedRef.current = true;
          onComplete?.();
        }
      }
    } catch {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatchStatus();

    // Subscribe to realtime changes on review_jobs for this batch
    const channel = supabase
      .channel(`batch-progress-${batchId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'review_jobs',
          filter: `batch_id=eq.${batchId}`,
        },
        () => {
          // Re-fetch full status on any job change
          fetchBatchStatus();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'review_batches',
          filter: `id=eq.${batchId}`,
        },
        (payload) => {
          setBatch(prev => ({ ...prev, ...payload.new } as ReviewBatch));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId]);

  // ── Frontend-driven worker polling ─────────────────────────────────────────
  useEffect(() => {
    const isDone =
      batch?.status === 'completed' ||
      batch?.status === 'partial' ||
      batch?.status === 'failed';

    if (isDone || !batch) return;

    const triggerWorker = () => {
      fetch('/api/worker', {
        method: 'GET',
        headers: {
          'x-cron-secret': process.env.NEXT_PUBLIC_CRON_SECRET || '',
        },
      })
        .catch(() => {/* silent fail: worker is optional trigger */});
    };

    triggerWorker();

    const workerInterval = setInterval(triggerWorker, 4_000);
    const pollInterval = setInterval(fetchBatchStatus, 5_000);

    return () => {
      clearInterval(workerInterval);
      clearInterval(pollInterval);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batch?.status, batchId]);

  if (loading) {
    return (
      <div className="bento-dark p-5 flex items-center gap-3 animate-pulse">
        <div className="w-9 h-9 rounded-full bg-white/10" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-white/15 rounded w-2/3" />
          <div className="h-2 bg-white/10 rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (!batch) return null;

  const total = batch.total_certificates;
  const completed = batch.completed_count;
  const processing = batch.processing_count;
  const queued = batch.queued_count;
  const failed = batch.failed_count;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
  const isDone = batch.status === 'completed' || batch.status === 'partial' || batch.status === 'failed';

  return (
    <div className="bento-dark overflow-hidden">
      {/* Header */}
      <div className="p-5 flex items-start justify-between gap-3 border-b border-white/10">
        <div className="flex items-start gap-3 min-w-0">
          <BentoPulseBadge size={38} active={!isDone} />
          <div className="min-w-0 space-y-1">
            <span className="bento-eyebrow text-[#00D4FF]">
              {isDone ? 'BATCH SELESAI' : 'LIVE ANALISIS AI'}
            </span>
            <p className="font-display text-base font-bold text-[var(--bento-dark-ink)] leading-snug">
              {isDone ? 'Pemrosesan Batch Selesai' : 'Menganalisis Sertifikat'}
            </p>
            <p className="text-xs font-mono text-[var(--bento-dark-soft)] tabular-nums">
              {completed}/{total} selesai
              {!isDone && estimatedSeconds ? ` · ${formatSeconds(estimatedSeconds)}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isDone && onDismiss && (
            <button
              id="btn-dismiss-batch-progress"
              type="button"
              onClick={onDismiss}
              className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-[var(--bento-dark-soft)] hover:text-white hover:border-white/40 transition-colors cursor-pointer"
              aria-label="Tutup progress"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            id="btn-toggle-batch-expand"
            type="button"
            onClick={() => setExpanded(v => !v)}
            className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-[var(--bento-dark-soft)] hover:text-white hover:border-white/40 transition-colors cursor-pointer"
            aria-label={expanded ? 'Sembunyikan detail' : 'Tampilkan detail'}
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Step Bar & Chips */}
      <div className="p-5 space-y-3">
        <BentoStepBar
          current={completed}
          total={total}
          label={`Progres ${progress}%`}
        />

        <div className="flex gap-3 flex-wrap pt-1 text-xs font-mono tabular-nums">
          {completed > 0 && (
            <span className="text-[#34D399] inline-flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5" />
              {completed} selesai
            </span>
          )}
          {processing > 0 && (
            <span className="text-[#00D4FF] inline-flex items-center gap-1">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {processing} diproses
            </span>
          )}
          {queued > 0 && (
            <span className="text-[var(--bento-dark-soft)] inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {queued} antrean
            </span>
          )}
          {failed > 0 && (
            <span className="text-[#F87171] inline-flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {failed} gagal
            </span>
          )}
        </div>
      </div>

      {/* Job List */}
      {expanded && jobs.length > 0 && (
        <div className="border-t border-white/10 divide-y divide-white/10 max-h-60 overflow-y-auto">
          {jobs.map((job, idx) => (
            <div key={job.id} className="px-5 py-3 flex items-center gap-3">
              <JobStatusIcon status={job.status} />

              <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <FileText className="w-3.5 h-3.5 text-[var(--bento-dark-soft)]" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[var(--bento-dark-ink)] truncate">
                  {job.certificate?.title || job.certificate?.file_name || `Sertifikat ${idx + 1}`}
                </p>
                {job.certificate?.category && (
                  <p className="text-[11px] font-mono text-[var(--bento-dark-soft)]">
                    {job.certificate.category}
                  </p>
                )}
                {job.error_message && job.status === 'failed' && (
                  <p className="text-[11px] text-[#F87171] truncate">{job.error_message}</p>
                )}
              </div>

              <JobStatusLabel status={job.status} />
            </div>
          ))}
        </div>
      )}

      {/* Footer completion message */}
      {isDone && (
        <div
          className={`px-5 py-3 text-xs font-medium border-t border-white/10 ${
            failed > 0
              ? 'bg-[#FBBF24]/15 text-[#FBBF24]'
              : 'bg-[#34D399]/15 text-[#34D399]'
          }`}
        >
          {failed > 0
            ? `${completed} dari ${total} sertifikat berhasil diproses. ${failed} sertifikat gagal, silakan unggah ulang.`
            : 'Semua sertifikat berhasil dianalisis dan siap ditinjau dosen.'}
        </div>
      )}
    </div>
  );
}
