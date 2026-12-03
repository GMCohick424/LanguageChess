import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap select-none cursor-pointer ' +
  'transition-[background-color,border-color,color,transform,box-shadow] duration-(--t-fast) ease-out ' +
  'active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none border';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-accent-ink border-transparent hover:bg-accent-hover shadow-1',
  secondary: 'bg-raised text-ink border-line hover:bg-hover hover:border-line-strong',
  ghost: 'bg-transparent text-ink-2 border-transparent hover:bg-hover hover:text-ink',
  danger: 'bg-bad-soft text-bad border-transparent hover:bg-bad hover:text-white',
};

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** An icon shown before the label. */
  icon?: ReactNode;
  /** Stretch to the width of the container. */
  block?: boolean;
}

export function Button({ variant = 'secondary', size = 'md', icon, block, className, children, ...rest }: ButtonProps) {
  return (
    <button type="button" className={cn(base, variants[variant], sizes[size], block && 'w-full', className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: icon-only buttons need a name for screen readers and a tooltip. */
  label: string;
  variant?: Variant;
  size?: Size;
  /** A small count or cost shown at the corner. */
  badge?: ReactNode;
}

const iconSizes: Record<Size, string> = { sm: 'size-8', md: 'size-10', lg: 'size-12' };

export function IconButton({ label, variant = 'ghost', size = 'md', badge, className, children, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(base, variants[variant], iconSizes[size], 'relative px-0', className)}
      {...rest}
    >
      {children}
      {badge !== undefined && (
        <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-accent text-accent-ink text-xs font-bold grid place-items-center">
          {badge}
        </span>
      )}
    </button>
  );
}
