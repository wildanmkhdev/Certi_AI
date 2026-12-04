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
  const baseClasses =
    'inline-flex items-center gap-1.5 rounded-full font-mono font-semibold uppercase tracking-wider border whitespace-nowrap';

  const variants = {
    default: 'bg-[var(--surface-alt)] text-[var(--soft)] border-[var(--line)]',
    success: 'bg-[var(--mint)] text-[var(--green)] border-[var(--green)]/30',
    warning: 'bg-[var(--amber-bg)] text-[var(--amber)] border-[var(--amber)]/35',
    error: 'bg-[var(--pink)] text-[var(--red)] border-[var(--red)]/35',
    info: 'bg-[var(--bento-cyan)]/15 text-[var(--ink)] border-[var(--bento-cyan)]/50',
    uinsu: 'bg-[var(--bento-sage)] text-[var(--ink)] border-[var(--edge)]/30',
  };

  const sizes = {
    sm: 'px-2.5 py-0.5 text-[10px]',
    md: 'px-3 py-1 text-[11px]',
    lg: 'px-3.5 py-1.5 text-[12px]',
  };

  const classes = `${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`.trim();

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
  const statusConfig: Record<
    CertificateStatus,
    { label: string; variant: BadgeProps['variant']; animate?: boolean }
  > = {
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
