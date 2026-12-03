import { motion } from 'motion/react';
import { useId } from 'react';
import { cn } from './cn';

interface Props<T extends string> {
  /** Names the group for screen readers. */
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  className?: string;
}

/** A row of choices where exactly one is on. The marker slides to the chosen one. */
export function Segmented<T extends string>({ label, value, options, onChange, size = 'md', className }: Props<T>) {
  const id = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('inline-flex flex-wrap gap-0.5 p-1 rounded-control bg-bg border border-line', className)}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'relative rounded-[7px] font-semibold cursor-pointer transition-colors duration-(--t-fast)',
              size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-8 px-3 text-sm',
              on ? 'text-ink' : 'text-muted hover:text-ink-2',
            )}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-[7px] bg-raised border border-line-strong shadow-1"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
