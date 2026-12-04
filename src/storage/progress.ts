import { now } from './clock';
import { read, write } from './store';

export interface WordStat {
  seen: number;
  correct: number;
  /** Spaced repetition: days until the next review, and the day (YYYY-MM-DD) it falls due. */
  interval?: number;
  due?: string;
}

export interface Progress {
  /** Keyed by Italian word. */
  words: Record<string, WordStat>;
  /** Category id → ids of phrases completed with no misses. */
  mastered: Record<string, string[]>;
}

const PROGRESS_KEY = 'languagechess.progress.v1';

export function loadProgress(): Progress {
  return read<Progress>(PROGRESS_KEY, { words: {}, mastered: {} });
}

/** Local calendar day as YYYY-MM-DD, optionally some days ahead. */
export function dayKey(date: Date = now(), plusDays = 0): string {
  const d = new Date(date);
  d.setDate(d.getDate() + plusDays);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const MAX_INTERVAL = 60;

/**
 * Spaced repetition: a word you get right comes back after 1 day, then 2, 4, 8… (up to 60).
 * A word you miss is due again straight away and its interval starts over.
 */
export function schedule(stat: WordStat | undefined, correct: boolean, today: Date = now()): WordStat {
  const prev = stat ?? { seen: 0, correct: 0 };
  const interval = correct ? Math.min(prev.interval ? prev.interval * 2 : 1, MAX_INTERVAL) : 0;
  return {
    seen: prev.seen + 1,
    correct: prev.correct + (correct ? 1 : 0),
    interval,
    due: dayKey(today, interval),
  };
}

export function recordWord(word: string, correct: boolean) {
  const p = loadProgress();
  p.words[word] = schedule(p.words[word], correct);
  write(PROGRESS_KEY, p);
}

/** Words whose review day has arrived, most overdue first. */
export function dueWords(progress: Progress, today: Date = now()): string[] {
  const now = dayKey(today);
  return Object.entries(progress.words)
    .filter(([, s]) => s.due !== undefined && s.due <= now)
    .sort((a, b) => a[1].due!.localeCompare(b[1].due!))
    .map(([word]) => word);
}

export function markMastered(categoryId: string, phraseId: string) {
  const p = loadProgress();
  const list = p.mastered[categoryId] ?? [];
  if (!list.includes(phraseId)) {
    p.mastered[categoryId] = [...list, phraseId];
    write(PROGRESS_KEY, p);
  }
}

export function resetProgress() {
  write(PROGRESS_KEY, { words: {}, mastered: {} });
}
