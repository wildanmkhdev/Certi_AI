import React, { useRef, useState } from 'react';
import { Upload, Loader2, FileText, CheckCircle, X } from "lucide-react";
import { Alert } from '@/components/ui';

export interface UploadZoneProps {
  onUpload: (files: File[]) => Promise<void>;
  accept?: string;
  maxSize?: number; // in MB
  maxFiles?: number;
  uploading?: boolean;
  disabled?: boolean;
}

export function UploadZone({
  onUpload,
  accept = '.pdf,.png,.jpg,.jpeg',
  maxSize = 10,
  maxFiles = 20,
  uploading = false,
  disabled = false,
}: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateFile = (file: File): string | null => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      return `"${file.name}": tipe file tidak didukung (hanya PDF, JPG, PNG).`;
    }
    const maxSizeBytes = maxSize * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `"${file.name}": ukuran melebihi batas ${maxSize} MB.`;
    }
    return null;
  };

  const addFiles = (newFiles: File[]) => {
    setError(null);

    for (const file of newFiles) {
      const err = validateFile(file);
      if (err) {
        setError(err);
        return;
      }
    }

    setSelectedFiles(prev => {
      const combined = [...prev];
      for (const f of newFiles) {
        if (!combined.some(existing => existing.name === f.name)) {
          combined.push(f);
        }
      }
      if (combined.length > maxFiles) {
        setError(`Maksimum ${maxFiles} sertifikat per pengajuan.`);
        return prev;
      }
      return combined;
    });
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled || uploading) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(Array.from(e.target.files));
    }
    e.target.value = '';
  };

  const handleClick = () => {
    if (!disabled && !uploading) {
      fileInputRef.current?.click();
    }
  };

  const handleSubmit = async () => {
    if (selectedFiles.length === 0) return;
    setError(null);
    try {
      await onUpload(selectedFiles);
      setSelectedFiles([]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengunggah file.';
      setError(message);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Drop Zone */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleChange}
        accept={accept}
        multiple
        className="hidden"
        disabled={disabled || uploading}
        aria-label="Unggah berkas sertifikat"
      />
      <button
        type="button"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`
          relative w-full border-[1.5px] border-dashed rounded-[18px] p-7 sm:p-8
          flex flex-col items-center justify-center text-center
          transition-all duration-200 cursor-pointer
          ${dragActive
            ? 'border-[var(--bento-cyan)] bg-[var(--bento-cyan)]/10 scale-[1.01]'
            : 'border-[var(--edge)]/45 bg-[var(--surface-alt)] hover:border-[var(--bento-cyan)] hover:bg-[var(--hover)]'
          }
          ${(disabled || uploading) ? 'opacity-60 cursor-not-allowed' : ''}
        `}
      >
        {uploading ? (
          <span className="block space-y-3">
            <span className="w-12 h-12 rounded-full bg-[var(--bento-dark)] text-[var(--bento-cyan)] flex items-center justify-center mx-auto">
              <Loader2 className="w-6 h-6 animate-spin" />
            </span>
            <span className="block">
              <span className="block font-display font-bold text-[var(--ink)]">
                Mengunggah sertifikat...
              </span>
              <span className="block text-xs text-[var(--soft)] mt-0.5">
                Harap tunggu, jangan tutup halaman ini
              </span>
            </span>
          </span>
        ) : (
          <>
            <span className="w-12 h-12 rounded-full bg-[var(--surface)] border-[1.25px] border-[var(--edge)] text-[var(--ink)] mb-3.5 mx-auto flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </span>
            <span className="block text-sm font-bold text-[var(--ink)]">
              Pilih berkas atau seret ke sini
            </span>
            <span className="block text-xs font-mono text-[var(--soft)] mt-1 tabular-nums">
              PDF, JPG, PNG · Maks {maxSize} MB · Hingga {maxFiles} file
            </span>
          </>
        )}
      </button>

      {/* Selected Files Pills */}
      {selectedFiles.length > 0 && !uploading && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="bento-eyebrow text-[var(--ink)] tabular-nums">
              {selectedFiles.length} BERKAS DIPILIH
            </span>
            <button
              type="button"
              onClick={() => setSelectedFiles([])}
              className="text-xs font-semibold text-[var(--soft)] hover:text-[var(--red)] transition-colors cursor-pointer"
            >
              Hapus semua
            </button>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
            {selectedFiles.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center gap-2.5 bg-[var(--surface-alt)] border border-[var(--line)] rounded-full pl-2.5 pr-2 py-1.5"
              >
                <div className="w-7 h-7 rounded-full bg-[var(--surface)] border border-[var(--line)] flex items-center justify-center shrink-0">
                  <FileText className="w-3.5 h-3.5 text-[var(--ink)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[var(--ink)] truncate">{file.name}</p>
                  <p className="text-[11px] font-mono text-[var(--soft)] tabular-nums">
                    {formatFileSize(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--soft)] hover:text-[var(--red)] hover:bg-[var(--pink)] transition-colors cursor-pointer shrink-0"
                  aria-label={`Hapus ${file.name}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            id="btn-submit-certificates"
            type="button"
            onClick={handleSubmit}
            disabled={uploading}
            className="btn-primary w-full px-5"
          >
            <CheckCircle className="w-4 h-4" />
            Ajukan {selectedFiles.length} Sertifikat ke AI
          </button>
        </div>
      )}

      {/* Guidelines */}
      <div className="rounded-[16px] bg-[var(--surface-alt)] border border-[var(--line)] p-4 space-y-2">
        <span className="bento-eyebrow text-[var(--ink)]">ATURAN BOBOT UINSU</span>
        <ul className="text-xs text-[var(--soft)] space-y-1 leading-relaxed">
          <li>Workshop 4–8 jam = Bobot 1 · &gt;8 jam = Bobot 2</li>
          <li>Seminar &lt;4 jam = Bobot 1</li>
          <li>Kompetisi: Lokal (1), Nasional (2), Internasional (3)</li>
          <li>Sertifikasi Keahlian = Bobot 3</li>
        </ul>
      </div>
    </div>
  );
}
