import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { storyTrees } from '../../content/italian/story';
import { MATE_POSITIONS, QUICK_POSITIONS, dailyStreak, dateKey, seededRng } from './daily';
import { makePuzzle } from './puzzle';

describe('quick positions', () => {
  it('are legal, quiet, White to move, with room for eight options', () => {
    for (const fen of QUICK_POSITIONS) {
      const chess = new Chess(fen);
      expect(chess.turn(), fen).toBe('w');
      expect(chess.inCheck(), fen).toBe(false);
      expect(chess.isGameOver(), fen).toBe(false);
      expect(chess.moves().length, fen).toBeGreaterThanOrEqual(8);
      // No immediate mate, and material is level.
      expect(chess.moves().some((m) => m.endsWith('#')), fen).toBe(false);
      const pieces = fen.split(' ')[0].replace(/[^a-zA-Z]/g, '');
      const white = [...pieces].filter((c) => c === c.toUpperCase()).sort().join('');
      const black = [...pieces].filter((c) => c !== c.toUpperCase()).sort().join('').toUpperCase();
      expect(white, fen).toBe(black);
    }
  });
});

describe('mate positions', () => {
  it('are legal, White to move, not already check or mate, with at least eight moves', () => {
    for (const [n, fens] of Object.entries(MATE_POSITIONS)) {
      expect(fens.length, n).toBeGreaterThanOrEqual(10);
      expect(new Set(fens).size).toBe(fens.length);
      for (const fen of fens) {
        const chess = new Chess(fen);
        expect(chess.turn(), fen).toBe('w');
        expect(chess.inCheck(), fen).toBe(false);
        expect(chess.moves().length, fen).toBeGreaterThanOrEqual(8);
        // Longer than a mate in one: no move mates at once.
        expect(chess.moves().some((m) => m.endsWith('#')), fen).toBe(false);
      }
    }
  });

  it('cover every sentence length a puzzle can have', () => {
    const lengths = new Set<number>();
    for (let i = 0; i < 300; i++) lengths.add(makePuzzle(`len-${i}`).path.length);
    for (const n of lengths) expect(MATE_POSITIONS[n], String(n)).toBeDefined();
  });
});

describe('daily puzzle', () => {
  it('is the same for the same day and differs between days', () => {
    const a = makePuzzle('2026-11-26');
    const b = makePuzzle('2026-11-26');
    expect(a).toEqual(b);
    const days = new Set(Array.from({ length: 30 }, (_, i) => makePuzzle(`2026-12-${String(i + 1).padStart(2, '0')}`).it));
    expect(days.size).toBeGreaterThan(25);
  });

  it('gives a complete sentence from one theme', () => {
    for (let i = 0; i < 50; i++) {
      const p = makePuzzle(`seed-${i}`);
      expect(storyTrees[p.tree].start).toContain(p.path[0]);
      expect(p.path[p.path.length - 1].next).toBeUndefined();
      for (let j = 1; j < p.path.length; j++) expect(p.path[j - 1].next).toContain(p.path[j]);
      expect(p.it).toMatch(/^[A-ZÈ].*[.?!]$/);
      expect(p.mateIn).toBe(p.path.length);
      expect(MATE_POSITIONS[p.mateIn]).toContain(p.fen);
    }
  });

  it('has a repeatable random source', () => {
    const one = seededRng('x');
    const two = seededRng('x');
    for (let i = 0; i < 5; i++) expect(one()).toBe(two());
    expect(seededRng('y')()).not.toBe(seededRng('x')());
  });

  it('counts a streak of solved days', () => {
    const today = new Date(2026, 10, 26);
    const solved = { solved: true, mistakes: 0, moves: 3 };
    expect(dateKey(today)).toBe('2026-11-26');
    expect(dailyStreak({}, today)).toBe(0);
    expect(dailyStreak({ '2026-11-26': solved, '2026-11-25': solved }, today)).toBe(2);
    // Today not played yet: yesterday's run still stands.
    expect(dailyStreak({ '2026-11-25': solved, '2026-11-24': solved, '2026-11-22': solved }, today)).toBe(2);
    expect(dailyStreak({ '2026-11-26': { ...solved, solved: false }, '2026-11-25': solved }, today)).toBe(1);
  });
});
