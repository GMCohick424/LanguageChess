import type { InputHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

type Tone = 'neutral' | 'accent' | 'good' | 'bad' | 'hint' | 'dev';

const chipTones: Record<Tone, string> = {
  neutral: 'bg-raised text-ink-2 border-line',
  accent: 'bg-accent-soft text-accent border-transparent',
  good: 'bg-good-soft text-good border-transparent',
  bad: 'bg-bad-soft text-bad border-transparent',
  hint: 'bg-hint-soft text-hint border-transparent',
  dev: 'bg-dev-soft text-dev border-transparent',
};

/** A small label: a status, a count, a tag. */
export function Chip({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 h-6 px-2 rounded-full border text-xs font-semibold whitespace-nowrap',
        chipTones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

/** A grey block that shimmers while something is being worked out. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('block rounded-control bg-[linear-gradient(90deg,var(--c-raised)_25%,var(--c-hover)_37%,var(--c-raised)_63%)] bg-[length:400%_100%]', className)}
      style={{ animation: 'lc-shimmer 1.4s ease infinite' }}
    />
  );
}

/** A slider with the track filled up to the thumb. `value`, `min` and `max` are numbers. */
export function Slider({
  value,
  min,
  max,
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'min' | 'max'> & { value: number; min: number; max: number }) {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return (
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      className={cn(
        'lc-slider w-full h-6 appearance-none bg-transparent cursor-pointer',
        '[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full',
        '[&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--c-accent)_var(--fill),var(--c-line)_var(--fill))]',
        '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:rounded-full',
        '[&::-webkit-slider-thumb]:bg-ink [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-accent [&::-webkit-slider-thumb]:shadow-1',
        '[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-(--t-fast) hover:[&::-webkit-slider-thumb]:scale-110',
        '[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-line',
        '[&::-moz-range-progress]:h-1.5 [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-accent',
        '[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-ink [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-accent',
        className,
      )}
      style={{ '--fill': `${pct}%` } as React.CSSProperties}
      {...rest}
    />
  );
}

/** Shows `text` above its child on hover or keyboard focus. */
export function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  return (
    <span className="relative inline-flex group/tip">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[calc(100%+8px)] z-50 px-2 py-1 rounded-md bg-ink text-bg text-xs font-medium whitespace-nowrap opacity-0 translate-y-1 transition-[opacity,transform] duration-(--t-fast) group-hover/tip:opacity-100 group-hover/tip:translate-y-0 group-focus-within/tip:opacity-100 group-focus-within/tip:translate-y-0"
      >
        {text}
      </span>
    </span>
  );
}
