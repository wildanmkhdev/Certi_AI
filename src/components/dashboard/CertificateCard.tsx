import type { Certificate } from '@/types/database';
import { Calendar, Layers, Trash2, Eye } from 'lucide-react';
import { StatusBadge, Card, Button } from '@/components/ui';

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
    <Card hover className="p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-[17px] font-semibold text-green-950 truncate">
            {certificate.title || certificate.file_name}
          </h3>
          <p className="text-[15px] text-ink-soft mt-1 truncate">
            {certificate.organizer || 'Penyelenggara tidak diketahui'}
          </p>
        </div>
        <StatusBadge status={certificate.status} size="sm" />
      </div>

      {/* Details */}
      <div className="space-y-2 text-[15px]">
        {certificate.category && (
          <div className="flex items-center justify-between">
            <span className="text-ink-soft">Kategori</span>
            <span className="badge-uinsu text-[13px]">{certificate.category}</span>
          </div>
        )}

        {certificate.event_date && (
          <div className="flex items-center justify-between">
            <span className="text-ink-soft flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Tanggal
            </span>
            <span className="font-medium text-ink">{formatDate(certificate.event_date)}</span>
          </div>
        )}

        {certificate.duration_hours && (
          <div className="flex items-center justify-between">
            <span className="text-ink-soft flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              Durasi
            </span>
            <span className="font-medium text-ink">{certificate.duration_hours} Jam</span>
          </div>
        )}

        {certificate.status === 'approved' && certificate.final_weight !== null && (
          <div className="flex items-center justify-between pt-2 border-t border-line">
            <span className="text-ink-soft font-semibold">Bobot Disetujui</span>
            <span className="text-2xl font-semibold text-green-800">{certificate.final_weight}</span>
          </div>
        )}

        {certificate.status === 'waiting_review' && (
          <div className="bg-green-100/60 border border-green-600/30 rounded-[14px] p-2.5 flex items-center justify-between mt-2">
            <div className="flex items-center gap-1.5 text-[13px] text-green-800 font-semibold">
              <span>Rekomendasi Sistem Siap</span>
            </div>
            <span className="text-[13px] font-semibold bg-white px-2 py-0.5 rounded-full border border-green-200 text-ink">
              Menunggu Dosen
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      {showActions && (
        <div className="flex items-center gap-2 pt-2 border-t border-line">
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
              variant="secondary"
              size="sm"
              icon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => onDelete(certificate)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              Hapus
            </Button>
          )}
        </div>
      )}

      {/* Upload Time */}
      <div className="text-[13px] text-ink-soft/70 pt-2 border-t border-line">
        Diunggah {formatDate(certificate.created_at)}
      </div>
    </Card>
  );
}
