import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from './cn';

/** An on / off setting with its label. */
export function Switch({ checked, onChange, children }: { checked: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer text-sm">
      <span>{children}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative w-10 h-6 shrink-0 rounded-full cursor-pointer transition-colors duration-(--t-base) flex items-center px-0.5',
          checked ? 'bg-accent justify-end' : 'bg-line-strong justify-start',
        )}
      >
        <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 36 }} className="size-5 rounded-full bg-white shadow-1" />
      </button>
    </label>
  );
}
