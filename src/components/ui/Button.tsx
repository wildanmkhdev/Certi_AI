import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'success' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]';

  const variants = {
    primary: 'bg-green-700 text-white hover:bg-green-800 shadow-soft-sm',
    secondary: 'bg-white text-ink border border-line hover:bg-green-100 hover:border-green-200 focus-visible:ring-green-700/30',
    ghost: 'bg-transparent text-green-700 hover:bg-green-100 focus-visible:ring-green-700/30',
    success: 'bg-green-600 text-white hover:bg-green-700 shadow-soft-sm',
    danger: 'bg-red-600 text-white hover:bg-red-700 shadow-soft-sm',
  };

  const sizes = {
    sm: 'min-h-[44px] px-4 text-[14px]',
    md: 'min-h-[44px] px-5 text-[15px]',
    lg: 'min-h-[48px] px-6 text-base',
  };

  const widthClass = fullWidth ? 'w-full' : '';

  const classes = `${baseClasses} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`;

  return (
    <button
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {!loading && icon && iconPosition === 'left' && icon}
      {children}
      {!loading && icon && iconPosition === 'right' && icon}
    </button>
  );
}
