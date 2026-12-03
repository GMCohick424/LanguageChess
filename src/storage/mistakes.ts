import { dayKey } from './progress';
import { write } from './store';

/** A move where the word was missed, kept so the position can be looked at and tried again. */
export interface Mistake {
  id: string;
  date: string;
  language: string;
  categoryId: string;
  phraseId: string;
  /** Which word of the phrase was being placed. */
  slot: number;
  /** The position before the move. */
  fen: string;
  word: { it: string; en: string };
  bestSan: string;
  playedSan: string;
  playedWord: { it: string; en: string } | null;
}

const MISTAKES_KEY = 'languagechess.mistakes.v1';
const MAX_MISTAKES = 100;

export function loadMistakes(): Mistake[] {
  try {
    const raw = localStorage.getItem(MISTAKES_KEY);
    return raw ? (JSON.parse(raw) as Mistake[]) : [];
  } catch {
    return [];
  }
}

export function addMistake(m: Omit<Mistake, 'id' | 'date'>) {
  const entry: Mistake = { ...m, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date: dayKey() };
  write(MISTAKES_KEY, [entry, ...loadMistakes()].slice(0, MAX_MISTAKES));
}

export function removeMistake(id: string) {
  write(MISTAKES_KEY, loadMistakes().filter((m) => m.id !== id));
}

export function clearMistakes() {
  write(MISTAKES_KEY, []);
}
