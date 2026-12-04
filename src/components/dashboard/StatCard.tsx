import { LucideIcon } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  variant?:
    | 'default'
    | 'success'
    | 'warning'
    | 'error'
    | 'primary'
    | 'dark'
    | 'yellow'
    | 'sage'
    | 'lilac'
    | 'cyan';
  trend?: {
    value: number;
    isPositive: boolean;
  };
  description?: string;
  eyebrow?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  variant = 'default',
  trend,
  description,
  eyebrow,
  className = '',
}: StatCardProps) {
  const variants = {
    default: {
      tile: 'bento-card',
      iconWrap: 'bg-[var(--surface-alt)] text-[var(--ink)] border border-[var(--line)]',
      valueCls: 'text-[var(--ink)]',
    },
    success: {
      tile: 'bento-sage',
      iconWrap: 'bg-[var(--surface)]/80 text-[var(--green)] border border-[var(--edge)]/15',
      valueCls: 'text-[var(--ink)]',
    },
    sage: {
      tile: 'bento-sage',
      iconWrap: 'bg-[var(--surface)]/80 text-[var(--ink)] border border-[var(--edge)]/15',
      valueCls: 'text-[var(--ink)]',
    },
    warning: {
      tile: 'bento-yellow',
      iconWrap: 'bg-black/10 text-[var(--ink)] border border-black/15',
      valueCls: 'text-[var(--ink)]',
    },
    yellow: {
      tile: 'bento-yellow',
      iconWrap: 'bg-black/10 text-[var(--ink)] border border-black/15',
      valueCls: 'text-[var(--ink)]',
    },
    error: {
      tile: 'bento-card',
      iconWrap: 'bg-[var(--pink)] text-[var(--red)] border border-[var(--red)]/25',
      valueCls: 'text-[var(--red)]',
    },
    primary: {
      tile: 'bento-dark',
      iconWrap: 'bg-white/10 text-[var(--bento-cyan)] border border-white/15',
      valueCls: 'text-[var(--bento-dark-ink)]',
    },
    dark: {
      tile: 'bento-dark',
      iconWrap: 'bg-white/10 text-[var(--bento-cyan)] border border-white/15',
      valueCls: 'text-[var(--bento-dark-ink)]',
    },
    lilac: {
      tile: 'bento-lilac',
      iconWrap: 'bg-[var(--surface)]/80 text-[var(--ink)] border border-[var(--edge)]/20',
      valueCls: 'text-[var(--ink)]',
    },
    cyan: {
      tile: 'bento-cyan',
      iconWrap: 'bg-black/10 text-[#0A0C0F] border border-black/15',
      valueCls: 'text-[#0A0C0F]',
    },
  };

  const config = variants[variant] ?? variants.default;

  return (
    <div className={`${config.tile} p-5 flex flex-col justify-between gap-4 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <span className="bento-eyebrow">{eyebrow || title}</span>
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${config.iconWrap}`}
          aria-hidden="true"
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="space-y-1.5">
        <div
          className={`font-display text-3xl sm:text-[36px] font-extrabold leading-none tracking-tight tabular-nums ${config.valueCls}`}
        >
          {value}
        </div>

        {(trend || description) && (
          <div className="flex items-center gap-2 flex-wrap pt-0.5">
            {trend && (
              <span
                className={`text-xs font-mono font-bold tabular-nums ${
                  trend.isPositive ? 'text-[var(--green)]' : 'text-[var(--red)]'
                }`}
              >
                {trend.isPositive ? '+' : '-'}
                {Math.abs(trend.value)}%
              </span>
            )}
            {description && (
              <span className="text-xs font-medium text-[var(--soft)] leading-snug">
                {description}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
