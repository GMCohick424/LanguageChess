import { read, write } from './store';

/**
 * The app's idea of "now". In dev mode the Sandbox can move it forward by whole days, to test
 * what depends on the date: words coming due, the daily puzzle and its streak. Everything that
 * needs today's date asks here instead of creating a Date itself.
 */
const KEY = 'languagechess.clock.v1';

export const dayOffset = (): number => read<{ days: number }>(KEY, { days: 0 }).days || 0;

export function setDayOffset(days: number) {
  write(KEY, { days: Math.max(0, Math.round(days)) });
}

export function now(): Date {
  const d = new Date();
  const days = dayOffset();
  if (days) d.setDate(d.getDate() + days);
  return d;
}
