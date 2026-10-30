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
      return `"${file.name}" — tipe file tidak didukung (hanya PDF, JPG, PNG).`;
    }
    const maxSizeBytes = maxSize * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `"${file.name}" — ukuran melebihi batas ${maxSize} MB.`;
    }
    return null;
  };

  const addFiles = (newFiles: File[]) => {
    setError(null);

    // Validate each file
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
        // Avoid duplicates by name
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
    // Reset input so same files can be added again if removed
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
          relative w-full border-2 border-dashed rounded-[20px] p-8 md:p-10
          flex flex-col items-center justify-center text-center
          transition-all duration-300 cursor-pointer
          focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2
          ${dragActive
            ? 'border-green-800 bg-green-100/40 scale-[1.02]'
            : 'border-line bg-bg-soft hover:border-green-600/40 hover:bg-green-100/20'
          }
          ${(disabled || uploading) && 'opacity-60 cursor-not-allowed'}
        `}
      >
        {uploading ? (
          <span className="block space-y-3">
            <span className="w-14 h-14 rounded-[20px] bg-white border-2 border-green-800 flex items-center justify-center mx-auto">
              <Loader2 className="w-7 h-7 text-green-800 animate-spin" />
            </span>
            <span className="block">
              <span className="block font-semibold text-ink mb-1">Mengunggah sertifikat...</span>
              <span className="block text-[15px] text-ink-soft">Harap tunggu, jangan tutup halaman ini</span>
            </span>
          </span>
        ) : (
          <>
            <span className="w-14 h-14 bg-white border-2 border-line rounded-[20px] text-green-800 shadow-sm mb-4 transition-transform duration-300 mx-auto flex items-center justify-center">
              <Upload className="w-6 h-6" />
            </span>
            <span className="block text-base font-semibold text-ink">
              Pilih dokumen atau seret ke sini
            </span>
            <span className="block text-[15px] text-ink-soft mt-1">
              PDF, JPG, JPEG, PNG hingga {maxSize}MB — maks. {maxFiles} file
            </span>
          </>
        )}
      </button>

      {/* Selected Files List */}
      {selectedFiles.length > 0 && !uploading && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-semibold text-ink">
              {selectedFiles.length} file dipilih
            </p>
            <button
              type="button"
              onClick={() => setSelectedFiles([])}
              className="text-[13px] font-medium text-ink-soft hover:text-red-600 transition-colors px-2 py-1"
            >
              Hapus semua
            </button>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
            {selectedFiles.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center gap-3 bg-white border border-line rounded-[14px] px-3 py-2 group"
              >
                <div className="w-7 h-7 rounded-[10px] bg-green-100 flex items-center justify-center shrink-0">
                  <FileText className="w-3.5 h-3.5 text-green-800" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-ink truncate">{file.name}</p>
                  <p className="text-[13px] text-ink-soft">{formatFileSize(file.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-ink-soft hover:text-red-600 hover:bg-red-50 transition-all"
                  aria-label={`Hapus ${file.name}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Submit Button */}
          <button
            id="btn-submit-certificates"
            type="button"
            onClick={handleSubmit}
            disabled={uploading}
            className="
              w-full min-h-[44px] py-3 px-4 rounded-full
              bg-green-700 hover:bg-green-800
              text-white text-[15px] font-semibold
              flex items-center justify-center gap-2
              shadow-soft-sm
              transition-all duration-200 hover:shadow-soft active:scale-[0.98]
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            <CheckCircle className="w-4 h-4" />
            Ajukan {selectedFiles.length} Sertifikat untuk Dibaca Sistem
          </button>
        </div>
      )}

      {/* Upload Guidelines */}
      <div className="bg-green-100 border border-green-600/30 rounded-[14px] p-4">
        <h4 className="text-[13px] font-semibold text-green-800 uppercase tracking-wider mb-2">
          Aturan Bobot UINSU
        </h4>
        <ul className="text-[14px] text-ink space-y-1">
          <li>• Workshop 4-8 jam = Bobot 1</li>
          <li>• Workshop &gt;8 jam = Bobot 2</li>
          <li>• Seminar &lt;4 jam = Bobot 1</li>
          <li>• Kompetisi: Lokal (1), Nasional (2), Internasional (3)</li>
          <li>• Sertifikasi Keahlian = Bobot 3</li>
        </ul>
      </div>
    </div>
  );
}
