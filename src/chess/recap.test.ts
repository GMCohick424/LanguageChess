import { describe, expect, it } from 'vitest';
import type { MoveRecord } from './elo';
import { chessRecap } from './recap';

const r = (level: MoveRecord['level'], loss: number, moveNo: number, san = 'e4'): MoveRecord => ({
  bestScore: 0,
  playedScore: -loss,
  level,
  san,
  moveNo,
  bestSan: 'd4',
});

describe('chess recap', () => {
  it('counts ranks, picks out great moves and finds where the game turned', () => {
    expect(chessRecap([])).toBeNull();
    const recap = chessRecap([
      r('book', 0, 1),
      r('great', 0, 9, 'Nxe5'),
      r('mistake', 120, 14, 'Qd2'),
      r('good', 20, 15),
      r('blunder', 400, 22, 'Rxa7'),
      r('brilliant', 0, 25, 'Bxh7+'),
    ])!;
    expect(recap.moves).toBe(6);
    expect(recap.levels).toEqual({ book: 1, great: 1, mistake: 1, good: 1, blunder: 1, brilliant: 1 });
    expect(recap.highlights.map((m) => m.san)).toEqual(['Nxe5', 'Bxh7+']);
    expect(recap.turningPoint).toMatchObject({ moveNo: 22, san: 'Rxa7', bestSan: 'd4', level: 'blunder' });
    expect(recap.turningPoint!.given).toBeGreaterThan(30);
    expect(recap.accuracy).toBeGreaterThan(0);
    expect(recap.accuracy).toBeLessThan(100);
  });

  it('has no turning point in a clean game', () => {
    expect(chessRecap([r('best', 0, 3), r('excellent', 5, 4)])!.turningPoint).toBeNull();
  });
});
