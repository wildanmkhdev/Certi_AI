import React from 'react';
import { AlertCircle, CheckCircle, Info, X, AlertTriangle } from 'lucide-react';

export interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: React.ReactNode;
  onClose?: () => void;
  className?: string;
}

export function Alert({
  variant = 'info',
  title,
  children,
  onClose,
  className = '',
}: AlertProps) {
  const variants = {
    info: {
      bg: 'bg-[var(--surface-alt)]',
      border: 'border-[var(--edge)]',
      text: 'text-[var(--ink)]',
      icon: <Info className="w-5 h-5 shrink-0" />,
    },
    success: {
      bg: 'bg-[var(--mint)]',
      border: 'border-[var(--green)]/40',
      text: 'text-[var(--green)]',
      icon: <CheckCircle className="w-5 h-5 shrink-0" />,
    },
    warning: {
      bg: 'bg-[var(--amber-bg)]',
      border: 'border-[var(--amber)]/40',
      text: 'text-[var(--amber)]',
      icon: <AlertTriangle className="w-5 h-5 shrink-0" />,
    },
    error: {
      bg: 'bg-[var(--pink)]',
      border: 'border-[var(--red)]/40',
      text: 'text-[var(--red)]',
      icon: <AlertCircle className="w-5 h-5 shrink-0" />,
    },
  };

  const config = variants[variant];

  return (
    <div
      className={`${config.bg} ${config.border} ${config.text} border rounded-2xl p-4 flex items-start gap-3 ${className}`.trim()}
      role="alert"
    >
      <span className="mt-0.5">{config.icon}</span>

      <div className="flex-1 min-w-0">
        {title && <h4 className="font-display font-bold text-[14px] mb-0.5">{title}</h4>}
        <div className="text-[14px] leading-relaxed">{children}</div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className={`${config.text} hover:opacity-70 transition-opacity shrink-0 p-1 rounded-full cursor-pointer`}
          aria-label="Tutup notifikasi"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
