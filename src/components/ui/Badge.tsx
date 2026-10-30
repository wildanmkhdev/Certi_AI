import React from 'react';
import type { CertificateStatus } from '@/types/database';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'uinsu';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  icon,
  className = '',
  ...props
}: BadgeProps) {
  const baseClasses = 'inline-flex items-center gap-1.5 rounded-full font-semibold border';

  const variants = {
    default: 'bg-bg-soft text-ink-soft border-line',
    success: 'bg-green-100 text-green-800 border-green-200',
    warning: 'bg-gold/10 text-ink border-gold/30',
    error: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-green-100 text-green-800 border-green-200',
    uinsu: 'bg-green-100 text-green-800 border-green-600/30',
  };

  const sizes = {
    sm: 'px-2.5 py-1 text-[13px]',
    md: 'px-3 py-1 text-[14px]',
    lg: 'px-3.5 py-1.5 text-[15px]',
  };
  
  const classes = `${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`;
  
  return (
    <span className={classes} {...props}>
      {icon && icon}
      {children}
    </span>
  );
}

export interface StatusBadgeProps {
  status: CertificateStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const statusConfig: Record<CertificateStatus, { label: string; variant: BadgeProps['variant']; animate?: boolean }> = {
    pending: { label: 'Mengantri', variant: 'default' },
    processing: { label: 'Sedang Diproses', variant: 'info', animate: true },
    ai_completed: { label: 'Rekomendasi Siap', variant: 'info' },
    waiting_review: { label: 'Menunggu Dosen', variant: 'warning' },
    approved: { label: 'Disetujui', variant: 'success' },
    rejected: { label: 'Ditolak', variant: 'error' },
    failed: { label: 'Gagal Diproses', variant: 'error' },
  };
  
  const config = statusConfig[status];
  const animateClass = config.animate ? 'animate-pulse' : '';
  
  return (
    <Badge variant={config.variant} size={size} className={animateClass}>
      {config.label}
    </Badge>
  );
}
