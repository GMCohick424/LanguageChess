import type { Language } from '../../content/languages';
import { CEFR } from '../../content/levels';
import type { Cefr, Phrase } from '../../content/types';
import { shuffle, type Rng } from '../game/lesson';

/** Two sentences a level: both right to go up a level. */
export const PER_LEVEL = 2;

export interface PlacementQuestion {
  level: Cefr;
  phrase: Phrase;
  /** English meanings to choose from; one is the sentence's. */
  options: string[];
  answer: number;
}

const meaning = (p: Phrase) => p.en.replace('___', '…');

/** Levels the language has subjects at, lowest first. */
export function placementLevels(language: Language): Cefr[] {
  return CEFR.filter((l) => language.categories.some((c) => (c.level ?? 'A1') === l));
}

/**
 * Questions for one level: a sentence from a subject at that level, and four meanings to choose
 * from, the wrong ones from other sentences of the same level so none stands out as easier.
 */
export function placementQuestions(language: Language, level: Cefr, rng: Rng, count = PER_LEVEL): PlacementQuestion[] {
  const phrases = language.categories.filter((c) => (c.level ?? 'A1') === level).flatMap((c) => c.phrases);
  const usable = phrases.filter((p) => p.words.length >= 3 && !p.en.includes('___'));
  return shuffle(usable, rng)
    .slice(0, count)
    .map((phrase) => {
      const wrong = [...new Set(shuffle(usable, rng).filter((p) => meaning(p) !== meaning(phrase)).map(meaning))].slice(0, 3);
      const options = shuffle([meaning(phrase), ...wrong], rng);
      return { level, phrase, options, answer: options.indexOf(meaning(phrase)) };
    });
}

/**
 * Where to start, from the answers so far, level by level: the first level with a wrong answer.
 * Null while the check should go on (every answer so far right, and a level still to try).
 */
export function placedAt(results: { level: Cefr; right: boolean }[], levels: readonly Cefr[]): Cefr | null {
  for (const level of levels) {
    const here = results.filter((r) => r.level === level);
    if (here.some((r) => !r.right)) return level;
    if (here.length < PER_LEVEL) return null;
  }
  return levels[levels.length - 1] ?? 'A1';
}
