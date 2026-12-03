import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Lifts on hover and shows a pointer: for cards that are themselves a button. */
  interactive?: boolean;
  /** A coloured edge that marks the card's meaning. */
  tone?: 'none' | 'accent' | 'good' | 'bad' | 'hint';
  padded?: boolean;
}

const tones = {
  none: '',
  accent: 'border-l-4 border-l-accent',
  good: 'border-l-4 border-l-good',
  bad: 'border-l-4 border-l-bad',
  hint: 'border-l-4 border-l-hint',
};

export function Card({ interactive, tone = 'none', padded = true, className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-card bg-surface border border-line',
        padded && 'p-5',
        tones[tone],
        interactive &&
          'cursor-pointer transition-[transform,border-color,background-color] duration-(--t-base) ease-out hover:-translate-y-0.5 hover:border-line-strong hover:bg-raised',
        className,
      )}
      {...rest}
    />
  );
}

/** A small uppercase label above a heading or a group. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('text-xs font-semibold uppercase tracking-[0.08em] text-muted', className)}>{children}</div>;
}

/** A number with its caption: streaks, counts, ratings. */
export function Stat({ value, label, icon }: { value: ReactNode; label: string; icon?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      {icon && <span className="size-9 rounded-control bg-raised border border-line grid place-items-center text-accent">{icon}</span>}
      <div>
        <div className="text-xl font-bold tabular-nums leading-tight">{value}</div>
        <div className="text-xs text-muted">{label}</div>
      </div>
    </div>
  );
}
