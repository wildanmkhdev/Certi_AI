import React from 'react';

export interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showWordmark?: boolean;
}

const sizes = {
  sm: { box: 'w-8 h-8 rounded-[10px]', svg: 18, text: 'text-lg' },
  md: { box: 'w-10 h-10 rounded-[12px]', svg: 22, text: 'text-xl' },
  lg: { box: 'w-12 h-12 rounded-[14px]', svg: 26, text: 'text-2xl' },
};

export function BrandMark({
  size = 'md',
  className = '',
  showWordmark = false,
}: BrandMarkProps) {
  const { box, svg, text } = sizes[size];

  const mark = (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-[#0E0F12] border border-white/15 ${box} ${
        showWordmark ? '' : className
      }`}
      aria-hidden="true"
    >
      <svg
        width={svg}
        height={svg}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="3.5"
          y="3.5"
          width="17"
          height="17"
          rx="4.5"
          stroke="#00D4FF"
          strokeWidth="1.9"
        />
        <circle cx="12" cy="12" r="4.25" stroke="#00D4FF" strokeWidth="1.9" />
        <path
          d="M10.2 12.1L11.45 13.35L14 10.65"
          stroke="#F6F7F9"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );

  if (!showWordmark) {
    return mark;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {mark}
      <span className={`font-display font-extrabold tracking-tight text-[var(--ink)] leading-none ${text}`}>
        CertiAI
      </span>
    </span>
  );
}
