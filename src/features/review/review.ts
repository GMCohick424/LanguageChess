import { now } from '../../storage/clock';
import { wordKey, type Language } from '../../content/languages';
import type { Category } from '../../content/types';
import { dueWords, type Progress } from '../../storage/progress';

const MAX_PHRASES = 12;

/** How many of this language's words are due for review today. */
export function dueCount(language: Language, progress: Progress, today: Date = now()): number {
  const prefix = language.id === 'it' ? null : `${language.id}:`;
  return dueWords(progress, today).filter((key) => (prefix ? key.startsWith(prefix) : !key.includes(':'))).length;
}

/**
 * A review subject made of the phrases that contain words due today, the ones with the
 * most due words first. Null when nothing is due.
 */
export function reviewCategory(language: Language, progress: Progress, today: Date = now()): Category | null {
  const due = new Set(dueWords(progress, today));
  const count = (words: { it: string }[]) => words.filter((w) => due.has(wordKey(language.id, w.it))).length;
  const phrases = language.categories
    .flatMap((c) => c.phrases)
    .map((p) => ({ p, n: count(p.words) }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, MAX_PHRASES)
    .map((x) => x.p);
  if (phrases.length === 0) return null;
  return {
    id: `${language.id}-review`,
    name: 'Review',
    description: 'Phrases containing words that are due today.',
    phrases,
  };
}
