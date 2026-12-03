import { cn } from './cn';

/** A horizontal bar that fills to `value` (0–1). */
export function ProgressBar({ value, tone = 'accent', className }: { value: number; tone?: 'accent' | 'good'; className?: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={cn('h-1.5 rounded-full bg-line overflow-hidden', className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-(--t-slow) ease-out', tone === 'good' ? 'bg-good' : 'bg-accent')}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** A ring that fills to `value` (0–1), with optional content in the middle. */
export function ProgressRing({
  value,
  size = 44,
  stroke = 4,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <span className="relative inline-grid place-items-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-line" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          className={cn('transition-[stroke-dashoffset] duration-(--t-slow) ease-out', v >= 1 ? 'stroke-good' : 'stroke-accent')}
        />
      </svg>
      {children !== undefined && <span className="absolute text-xs font-bold tabular-nums">{children}</span>}
    </span>
  );
}
