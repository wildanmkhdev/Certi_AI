import { LucideIcon } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'primary';
  trend?: {
    value: number;
    isPositive: boolean;
  };
  description?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  variant = 'default',
  trend,
  description,
}: StatCardProps) {
  const variants = {
    default: {
      bg: 'bg-white',
      iconBg: 'bg-bg-soft',
      iconColor: 'text-ink-soft',
      valueColor: 'text-ink',
    },
    success: {
      bg: 'bg-white',
      iconBg: 'bg-green-100',
      iconColor: 'text-green-700',
      valueColor: 'text-green-800',
    },
    warning: {
      bg: 'bg-white',
      iconBg: 'bg-gold/10',
      iconColor: 'text-ink',
      valueColor: 'text-ink',
    },
    error: {
      bg: 'bg-white',
      iconBg: 'bg-red-50',
      iconColor: 'text-red-600',
      valueColor: 'text-red-700',
    },
    primary: {
      bg: 'bg-gradient-to-br from-green-100 to-white',
      iconBg: 'bg-green-800/10',
      iconColor: 'text-green-800',
      valueColor: 'text-green-800',
    },
  };

  const config = variants[variant];

  return (
    <div className={`${config.bg} border border-green-200 rounded-[20px] p-5 shadow-soft-sm hover:shadow-soft transition-all duration-300 hover:-translate-y-1`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <p className="text-[13px] font-semibold text-ink-soft uppercase tracking-wider">
            {title}
          </p>
        </div>
        <div className={`w-10 h-10 ${config.iconBg} rounded-[12px] flex items-center justify-center ${config.iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="space-y-2">
        <div className={`font-display text-[32px] font-semibold leading-none ${config.valueColor}`}>
          {value}
        </div>

        {(trend || description) && (
          <div className="flex items-center gap-2">
            {trend && (
              <span className={`text-[13px] font-semibold ${trend.isPositive ? 'text-green-700' : 'text-red-600'}`}>
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
            )}
            {description && (
              <span className="text-[13px] text-ink-soft">{description}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
