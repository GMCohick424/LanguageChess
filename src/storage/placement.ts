import type { Cefr } from '../content/types';
import { read, write } from './store';

const KEY = 'languagechess.placement.v1';

/** The level a player's placement check suggested, per language, if they took one. */
export const loadPlacement = (language: string): Cefr | null => read<Record<string, Cefr>>(KEY, {})[language] ?? null;

export function savePlacement(language: string, level: Cefr | null) {
  const all = { ...read<Record<string, Cefr>>(KEY, {}) };
  if (level) all[language] = level;
  else delete all[language];
  write(KEY, all);
}
