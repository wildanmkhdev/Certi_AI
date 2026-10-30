import { BadgeCheck } from 'lucide-react';

export interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: { box: 'w-8 h-8 rounded-[10px]', icon: 'w-4 h-4' },
  md: { box: 'w-10 h-10 rounded-[12px]', icon: 'w-5 h-5' },
  lg: { box: 'w-12 h-12 rounded-[14px]', icon: 'w-6 h-6' },
};

export function BrandMark({ size = 'md', className = '' }: BrandMarkProps) {
  const { box, icon } = sizes[size];

  return (
    <span
      className={`inline-flex items-center justify-center bg-green-800 text-white shadow-soft-sm ${box} ${className}`}
      aria-hidden="true"
    >
      <BadgeCheck className={icon} strokeWidth={2.25} />
    </span>
  );
}
