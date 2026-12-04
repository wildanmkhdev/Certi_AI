import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({
  children,
  hover = false,
  interactive = false,
  padding = 'md',
  className = '',
  ...props
}: CardProps) {
  const hoverClasses = hover || interactive ? 'hover:-translate-y-0.5' : '';
  const interactiveClasses = interactive ? 'cursor-pointer active:scale-[0.99]' : '';

  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const classes = `bento-card ${hoverClasses} ${interactiveClasses} ${paddingClasses[padding]} ${className}`.trim();

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function CardHeader({
  title,
  description,
  action,
  children,
  className = '',
  ...props
}: CardHeaderProps) {
  return (
    <div
      className={`flex items-start justify-between gap-4 pb-4 border-b border-[var(--line)] ${className}`.trim()}
      {...props}
    >
      <div className="flex-1 min-w-0">
        {title && (
          <h3 className="font-display text-lg font-bold tracking-tight text-[var(--ink)]">
            {title}
          </h3>
        )}
        {description && (
          <p className="text-[14px] text-[var(--soft)] mt-1">{description}</p>
        )}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({
  children,
  className = '',
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`py-4 ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  children,
  className = '',
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`pt-4 border-t border-[var(--line)] ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
