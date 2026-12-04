import { beforeEach, describe, expect, it } from 'vitest';
import { LANGUAGES } from '../content/languages';
import { createLesson } from '../features/game/lesson';
import { clearSavedGame, loadSavedGame, packLesson, saveGame, unpackLesson, type SavedGame } from './savedGame';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  } as Storage;
});

const phrases = LANGUAGES[0].categories[0].phrases;

function lessonPartWay() {
  const lesson = createLesson(phrases, () => 0.3);
  const first = lesson.queue[0];
  lesson.completed = [{ phrase: first, slots: first.words.map((word) => ({ word, status: 'correct' as const })), perfect: true }];
  lesson.queue = lesson.queue.slice(1);
  lesson.slots = [{ word: lesson.queue[0].words[0], status: 'close' as const }];
  lesson.retried = [first.id];
  return lesson;
}

describe('saved game', () => {
  it('packs a lesson by phrase id and finds the phrases again', () => {
    const lesson = lessonPartWay();
    const packed = JSON.parse(JSON.stringify(packLesson(lesson)));
    expect(packed.queue.every((id: unknown) => typeof id === 'string')).toBe(true);
    expect(unpackLesson(packed, phrases)).toEqual(lesson);
  });

  it('gives up on a lesson whose phrases have gone', () => {
    const packed = packLesson(lessonPartWay());
    expect(unpackLesson({ ...packed, queue: [...packed.queue, 'no-such-phrase'] }, phrases)).toBeNull();
    expect(unpackLesson({ ...packed, queue: [] }, phrases)).toBeNull();
  });

  it('keeps one game, and clears it', () => {
    expect(loadSavedGame()).toBeNull();
    const game: SavedGame = {
      v: 1,
      savedAt: '2026-12-04T12:00:00Z',
      language: 'it',
      categoryId: LANGUAGES[0].categories[0].id,
      classic: true,
      color: 'w',
      strength: 800,
      fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
      lastMove: { from: 'e2', to: 'e4' },
      lesson: packLesson(lessonPartWay()),
      moves: [],
      sinceKey: 2,
      tokens: 3,
      claimed: [],
      rebuilds: 1,
    };
    saveGame(game);
    expect(loadSavedGame()).toEqual(game);
    clearSavedGame();
    expect(loadSavedGame()).toBeNull();
    store.set('languagechess.game.v1', '{not json');
    expect(loadSavedGame()).toBeNull();
  });
});
