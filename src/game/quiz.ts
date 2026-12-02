import type { Word } from '../data/types';
import { shuffle, type Rng } from './lesson';

/** A quick word question, asked in a classic game in exchange for a hint or a take-back. */
export interface Question {
  word: Word;
  /** English meanings to choose from. */
  options: string[];
  /** Index of the right one. */
  answer: number;
  /** True when the word is one the player has already earned this game. */
  seen: boolean;
}

/**
 * Ask what a word means. Words already earned this game come first (recall beats recognition);
 * with none yet, a word from the subject is used, so the question teaches it instead.
 */
export function makeQuestion(known: readonly Word[], pool: readonly Word[], rng: Rng = Math.random): Question | null {
  const unique = (words: readonly Word[]) => [...new Map(words.map((w) => [w.it, w])).values()];
  const earned = unique(known);
  const all = unique([...known, ...pool]);
  const source = earned.length > 0 ? earned : all;
  if (source.length === 0) return null;
  const word = source[Math.floor(rng() * source.length)];
  const wrong = shuffle(
    [...new Set(all.filter((w) => w.en !== word.en).map((w) => w.en))],
    rng,
  ).slice(0, 3);
  if (wrong.length === 0) return null;
  const options = shuffle([word.en, ...wrong], rng);
  return { word, options, answer: options.indexOf(word.en), seen: earned.length > 0 };
}
