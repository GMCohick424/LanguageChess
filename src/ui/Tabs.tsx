import { motion } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { cn } from './cn';

interface Props<T extends string> {
  label: string;
  value: T;
  tabs: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
  className?: string;
}

/** Tabs with an underline that slides to the active one. */
export function Tabs<T extends string>({ label, value, tabs, onChange, className }: Props<T>) {
  const id = useId();
  return (
    <div role="tablist" aria-label={label} className={cn('flex gap-1 border-b border-line', className)}>
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.value)}
            className={cn(
              'relative h-10 px-3 text-sm font-semibold cursor-pointer transition-colors duration-(--t-fast)',
              on ? 'text-ink' : 'text-muted hover:text-ink-2',
            )}
          >
            {t.label}
            {on && (
              <motion.span
                layoutId={`tab-${id}`}
                className="absolute left-2 right-2 -bottom-px h-0.5 rounded-full bg-accent"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
