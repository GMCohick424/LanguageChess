import { describe, expect, it } from 'vitest';
import { eloFromAcpl, estimateElo, moveAccuracy, winPercent, type MoveRecord } from './elo';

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
    expect(withMissedMate.elo).toBeGreaterThan(2000);
    expect(estimateElo(steady)!.elo).toBeGreaterThan(withMissedMate.elo);
  });
});
