import React, { forwardRef, useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, icon, iconPosition = 'left', className = '', id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const hasError = !!error;

    const inputClasses = `
      w-full min-h-[44px] px-4 py-2.5 bg-white border rounded-[10px] text-ink placeholder-ink-soft/60
      transition-all duration-200
      focus:outline-none focus:ring-2
      ${hasError
        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
        : 'border-green-200 focus:border-green-700 focus:ring-green-700/20'
      }
      ${icon ? (iconPosition === 'left' ? 'pl-11' : 'pr-11') : ''}
      ${className}
    `;

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-[15px] font-semibold text-ink">
            {label}
          </label>
        )}

        <div className="relative">
          {icon && iconPosition === 'left' && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-soft/70">
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            className={inputClasses}
            aria-invalid={hasError || undefined}
            {...props}
          />

          {icon && iconPosition === 'right' && (
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-ink-soft/70">
              {icon}
            </div>
          )}
        </div>

        {error && (
          <p className="text-[15px] text-red-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        )}

        {hint && !error && (
          <p className="text-[15px] text-ink-soft">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className = '', id, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const hasError = !!error;

    const textareaClasses = `
      w-full px-4 py-2.5 bg-white border rounded-[10px] text-ink placeholder-ink-soft/60
      transition-all duration-200
      focus:outline-none focus:ring-2 resize-none
      ${hasError
        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
        : 'border-green-200 focus:border-green-700 focus:ring-green-700/20'
      }
      ${className}
    `;

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={textareaId} className="block text-[15px] font-semibold text-ink">
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          className={textareaClasses}
          aria-invalid={hasError || undefined}
          {...props}
        />

        {error && (
          <p className="text-[15px] text-red-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        )}

        {hint && !error && (
          <p className="text-[15px] text-ink-soft">{hint}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
