import type { ReactNode } from 'react';
import { Eyebrow, Slider, cn } from '../../ui';

/** A slider with its name, current value and a line of help. */
export function DevSlider(props: {
  label: string;
  help?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  /** Shown in place of the number. */
  readout?: ReactNode;
  disabled?: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <label className={cn('flex flex-col gap-0.5 text-sm', props.disabled && 'opacity-45')}>
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">{props.label}</span>
        <output className="font-mono text-xs text-muted text-right">
          {props.readout ?? (props.format ? props.format(props.value) : props.value)}
        </output>
      </span>
      <Slider
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        disabled={props.disabled}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
      {props.help && <span className="text-xs text-muted">{props.help}</span>}
    </label>
  );
}

/** A titled group of dev controls. */
export function DevGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 pt-4 border-t border-line first:border-t-0 first:pt-0">
      <Eyebrow className="!text-dev">{title}</Eyebrow>
      {children}
    </section>
  );
}

export const devInput =
  'w-full h-9 rounded-control border border-line bg-bg px-3 font-mono text-xs outline-none focus:border-accent transition-colors';

export const devTable =
  'w-full text-xs text-left border-collapse [&_th]:font-semibold [&_th]:text-muted [&_th]:py-1.5 [&_th]:pr-3 [&_td]:py-1.5 [&_td]:pr-3 [&_td]:border-t [&_td]:border-line [&_td:first-child]:font-mono';

/** Text colour for a row by the kind of word its move carries. */
export const KIND_TEXT: Record<string, string> = {
  target: 'text-good',
  option: 'text-good',
  synonym: 'text-hint',
  form: 'text-dev',
  antonym: 'text-bad',
  unrelated: 'text-ink-2',
};

export const KIND_NAME: Record<string, string> = {
  target: 'exact word',
  option: 'also right',
  synonym: 'close word',
  form: 'wrong form',
  antonym: 'opposite',
  unrelated: 'unrelated',
};
