import type { Certificate } from '@/types/database';
import { Calendar, Layers, Trash2, Eye, Award, Clock } from 'lucide-react';
import { StatusBadge, Button } from '@/components/ui';

export interface CertificateCardProps {
  certificate: Certificate;
  onView: (cert: Certificate) => void;
  onDelete?: (cert: Certificate) => void;
  showActions?: boolean;
}

export function CertificateCard({
  certificate,
  onView,
  onDelete,
  showActions = true,
}: CertificateCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <article className="bento-card p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 h-full">
      <div className="space-y-3.5">
        {/* Top Eyebrow & Status */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="bento-eyebrow text-[var(--ink)]">
            {certificate.category || 'Sertifikat'}
          </span>
          <StatusBadge status={certificate.status} size="sm" />
        </div>

        {/* Title & Organizer */}
        <div className="min-w-0">
          <h3 className="font-display text-base font-bold text-[var(--ink)] leading-snug line-clamp-2">
            {certificate.title || certificate.file_name}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--soft)] mt-1 truncate">
            {certificate.organizer || 'Penyelenggara belum teridentifikasi'}
          </p>
        </div>

        {/* Metadata Chips */}
        {(certificate.event_date || certificate.duration_hours) && (
          <div className="flex items-center gap-3 flex-wrap text-xs font-mono text-[var(--soft)] tabular-nums">
            {certificate.event_date && (
              <span className="inline-flex items-center gap-1.5 bg-[var(--surface-alt)] border border-[var(--line)] px-2.5 py-1 rounded-full">
                <Calendar className="w-3 h-3" />
                {formatDate(certificate.event_date)}
              </span>
            )}
            {certificate.duration_hours && (
              <span className="inline-flex items-center gap-1.5 bg-[var(--surface-alt)] border border-[var(--line)] px-2.5 py-1 rounded-full">
                <Layers className="w-3 h-3" />
                {certificate.duration_hours} Jam
              </span>
            )}
          </div>
        )}

        {/* Approved Weight Highlight */}
        {certificate.status === 'approved' && certificate.final_weight !== null && (
          <div className="rounded-[14px] bg-[var(--bento-sage)] px-3.5 py-2.5 flex items-center justify-between gap-2 border border-[var(--edge)]/15">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink)]">
              <Award className="w-3.5 h-3.5" />
              Bobot Disetujui
            </span>
            <span className="font-display text-2xl font-extrabold text-[var(--ink)] tabular-nums leading-none">
              {certificate.final_weight}
            </span>
          </div>
        )}

        {/* Waiting Review Banner */}
        {certificate.status === 'waiting_review' && (
          <div className="rounded-[14px] bg-[var(--surface-alt)] border border-[var(--line)] px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
              <Clock className="w-3.5 h-3.5 text-[var(--amber)]" />
              Rekomendasi AI Siap
            </span>
            <span className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-[var(--soft)]">
              Antrean Dosen
            </span>
          </div>
        )}
      </div>

      {/* Bottom Actions & Timestamp */}
      <div className="space-y-3 pt-3 border-t border-[var(--line)]">
        {showActions && (
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              icon={<Eye className="w-3.5 h-3.5" />}
              onClick={() => onView(certificate)}
              fullWidth
            >
              Detail
            </Button>

            {onDelete && certificate.status !== 'approved' && (
              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => onDelete(certificate)}
              >
                Hapus
              </Button>
            )}
          </div>
        )}

        <div className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
          Diunggah {formatDate(certificate.created_at)}
        </div>
      </div>
    </article>
  );
}
