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
      bg: 'bg-green-100',
      border: 'border-green-200',
      text: 'text-green-800',
      icon: <Info className="w-5 h-5 flex-shrink-0" />,
    },
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-700',
      icon: <CheckCircle className="w-5 h-5 flex-shrink-0" />,
    },
    warning: {
      bg: 'bg-gold/10',
      border: 'border-gold/30',
      text: 'text-ink',
      icon: <AlertTriangle className="w-5 h-5 flex-shrink-0" />,
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-700',
      icon: <AlertCircle className="w-5 h-5 flex-shrink-0" />,
    },
  };
  
  const config = variants[variant];
  
  return (
    <div
      className={`${config.bg} ${config.border} ${config.text} border rounded-[14px] p-4 flex items-start gap-3 ${className}`}
      role="alert"
    >
      {config.icon}
      
      <div className="flex-1 min-w-0">
        {title && (
          <h4 className="font-semibold text-[15px] mb-1">{title}</h4>
        )}
        <div className="text-[15px] leading-relaxed">{children}</div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className={`${config.text} hover:opacity-70 transition-opacity flex-shrink-0 p-1 rounded-[8px]`}
          aria-label="Tutup notifikasi"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
