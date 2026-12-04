import type { MoveRecord } from '../chess/elo';
import type { Phrase } from '../content/types';
import type { LessonState, Slot } from '../features/game/lesson';
import { write } from './store';

/**
 * The game in progress, saved at the start of each of the player's turns, so a refresh, a closed
 * tab or a phone that unloads the page does not lose it. One game is kept; starting another
 * subject replaces it. Take-backs from before the save are not kept.
 */
export interface SavedGame {
  v: 1;
  savedAt: string;
  language: string;
  categoryId: string;
  classic: boolean;
  color: 'w' | 'b';
  strength: number;
  fen: string;
  lastMove: { from: string; to: string } | null;
  lesson: {
    all: string[];
    queue: string[];
    slots: Slot[];
    completed: { phraseId: string; slots: Slot[]; perfect: boolean }[];
    retried: string[];
    reason: string | null;
  };
  moves: MoveRecord[];
  /** Player turns since the last key moment. */
  sinceKey: number;
  tokens: number;
  claimed: { word: { it: string; en: string }; phraseId: string }[];
  rebuilds: number;
}

export const GAME_KEY = 'languagechess.game.v1';

export function loadSavedGame(): SavedGame | null {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    const game = raw ? (JSON.parse(raw) as SavedGame) : null;
    return game && game.v === 1 && typeof game.fen === 'string' ? game : null;
  } catch {
    return null;
  }
}

export const saveGame = (game: SavedGame) => write(GAME_KEY, game);

export function clearSavedGame() {
  try {
    localStorage.removeItem(GAME_KEY);
  } catch {
    // Storage unavailable.
  }
}

/** The lesson in a form that can be saved: phrases by id. */
export function packLesson(lesson: LessonState): SavedGame['lesson'] {
  return {
    all: lesson.all.map((p) => p.id),
    queue: lesson.queue.map((p) => p.id),
    slots: lesson.slots,
    completed: lesson.completed.map((c) => ({ phraseId: c.phrase.id, slots: c.slots, perfect: c.perfect })),
    retried: lesson.retried,
    reason: lesson.reason,
  };
}

/** The saved lesson with its phrases found again, or null if any of them no longer exists. */
export function unpackLesson(saved: SavedGame['lesson'], phrases: readonly Phrase[]): LessonState | null {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const find = (ids: string[]) => {
    const found = ids.map((id) => byId.get(id));
    return found.every(Boolean) ? (found as Phrase[]) : null;
  };
  const all = find(saved.all);
  const queue = find(saved.queue);
  const done = find(saved.completed.map((c) => c.phraseId));
  if (!all || !queue || !done || queue.length === 0) return null;
  return {
    all,
    queue,
    slots: saved.slots,
    completed: saved.completed.map((c, i) => ({ phrase: done[i], slots: c.slots, perfect: c.perfect })),
    retried: saved.retried,
    reason: saved.reason,
  };
}
