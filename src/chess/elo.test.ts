import { describe, expect, it } from 'vitest';
import { eloFromAcpl, eloFromErrors, estimateElo, expectedLoss, moveAccuracy, winPercent, type MoveRecord } from './elo';

const move = (bestScore: number, playedScore: number, level: MoveRecord['level'] = 'good'): MoveRecord => ({
  bestScore,
  playedScore,
  level,
});

describe('elo estimate', () => {
  it('turns a score into winning chances', () => {
    expect(winPercent(0)).toBe(50);
    expect(winPercent(300)).toBeGreaterThan(70);
    expect(winPercent(-300)).toBeLessThan(30);
    expect(winPercent(100000)).toBe(winPercent(1000));
    expect(winPercent(100) + winPercent(-100)).toBeCloseTo(100);
  });

  it('gives a best move full accuracy and a blunder very little', () => {
    expect(moveAccuracy(30, 30)).toBeCloseTo(100, 0);
    expect(moveAccuracy(30, 0)).toBeGreaterThan(85);
    expect(moveAccuracy(30, -600)).toBeLessThan(20);
    // A move the engine scored higher than its "best" (search noise) still counts as perfect.
    expect(moveAccuracy(10, 25)).toBeCloseTo(100, 0);
  });

  it('maps average loss to a rating, inside sensible bounds', () => {
    expect(eloFromAcpl(0)).toBe(2800);
    expect(eloFromAcpl(20)).toBeGreaterThan(2400);
    expect(eloFromAcpl(50)).toBeGreaterThan(1800);
    expect(eloFromAcpl(50)).toBeLessThan(2000);
    expect(eloFromAcpl(100)).toBeGreaterThan(1050);
    expect(eloFromAcpl(100)).toBeLessThan(1250);
    expect(eloFromAcpl(1000)).toBe(400);
    expect(eloFromAcpl(40)).toBeGreaterThan(eloFromAcpl(60));
  });

  it('returns nothing before any move, and flags short games as provisional', () => {
    expect(estimateElo([])).toBeNull();
    const short = estimateElo([move(30, 30, 'best'), move(20, 0, 'good')])!;
    expect(short.provisional).toBe(true);
    expect(short.moves).toBe(2);
    expect(short.acpl).toBe(10);
    expect(short.levels).toEqual({ best: 1, good: 1 });
    const long = estimateElo(Array.from({ length: 16 }, () => move(30, 10)))!;
    expect(long.provisional).toBe(false);
    expect(long.acpl).toBe(20);
    expect(long.high - long.low).toBeLessThan(short.high - short.low);
    expect(long.low).toBeLessThanOrEqual(long.elo);
    expect(long.high).toBeGreaterThanOrEqual(long.elo);
  });

  it('caps one disaster so it does not decide the whole estimate', () => {
    const steady = Array.from({ length: 19 }, () => move(30, 20));
    const withMissedMate = estimateElo([...steady, move(99900, 0, 'blunder')])!;
    // 19 moves at 10 plus one capped at 500 → average 34.5.
    expect(withMissedMate.acpl).toBe(35);
    expect(withMissedMate.elo).toBeGreaterThan(1900);
    expect(estimateElo(steady)!.elo).toBeGreaterThan(withMissedMate.elo);
  });

  it('measures a move by the winning chances it gives up', () => {
    expect(expectedLoss(0, 0)).toBe(0);
    expect(expectedLoss(0, 100)).toBeGreaterThan(0.08);
    expect(expectedLoss(0, 100)).toBeLessThan(0.1);
    expect(expectedLoss(900, 100)).toBeLessThan(0.02);
    expect(expectedLoss(0, -50)).toBe(0);
  });

  it('does not take book moves as proof of strength', () => {
    const book = Array.from({ length: 8 }, () => move(30, 30, 'book'));
    const onlyBook = estimateElo(book)!;
    // Eight perfect book moves count as two moves: the estimate barely leaves its starting point.
    expect(onlyBook.counted).toBe(2);
    expect(onlyBook.provisional).toBe(true);
    expect(onlyBook.elo).toBeLessThan(1800);
    // The same eight moves found over the board say much more.
    const found = estimateElo(Array.from({ length: 8 }, () => move(30, 30, 'best')))!;
    expect(found.elo).toBeGreaterThan(onlyBook.elo + 300);
    // Book moves in front of a weak game lift it only a little; found moves would lift it far more.
    const weak = Array.from({ length: 12 }, (_, i) => (i % 3 === 0 ? move(0, -250, 'blunder') : move(0, -30, 'good')));
    const lifted = estimateElo([...book, ...weak])!.elo - estimateElo(weak)!.elo;
    const foundFirst = Array.from({ length: 8 }, () => move(30, 30, 'best'));
    expect(lifted).toBeLessThan(150);
    expect(estimateElo([...foundFirst, ...weak])!.elo - estimateElo(weak)!.elo).toBeGreaterThan(lifted * 2);
  });

  it('is led by bad moves', () => {
    expect(eloFromErrors(0)).toBe(2800);
    expect(eloFromErrors(0.125)).toBeGreaterThan(2100);
    expect(eloFromErrors(0.33)).toBeGreaterThan(1350);
    expect(eloFromErrors(0.33)).toBeLessThan(1550);
    expect(eloFromErrors(0.6)).toBeLessThan(900);
    // Two games with the same average loss: steady small losses, or clean moves and three blunders.
    const steady = estimateElo(Array.from({ length: 20 }, () => move(0, -30, 'good')))!;
    const erratic = estimateElo(
      Array.from({ length: 20 }, (_, i) => (i < 3 ? move(0, -200, 'blunder') : move(0, 0, 'best'))),
    )!;
    expect(steady.acpl).toBe(erratic.acpl);
    expect(erratic.errorRate).toBe(0.3);
    expect(erratic.elo).toBeLessThan(steady.elo - 300);
    // Each further blunder costs more rating.
    const one = estimateElo(Array.from({ length: 20 }, (_, i) => (i < 1 ? move(0, -200, 'blunder') : move(0, 0, 'best'))))!;
    expect(one.elo).toBeGreaterThan(erratic.elo);
  });
});
