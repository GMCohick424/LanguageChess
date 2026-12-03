import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { describeResult, moveKey, playUci, softChoice, toCandidate, type Candidate } from './session';

const cand = (san: string, score: number): Candidate => ({ from: 'a1', to: 'a2', san, piece: 'p', score });

describe('chess session', () => {
  it('reads an engine line into a move with its score', () => {
    const chess = new Chess();
    const c = toCandidate(chess, { uci: 'e2e4', scoreCp: 35, mate: null, pv: ['e2e4', 'e7e5'] })!;
    expect(c.san).toBe('e4');
    expect(c.score).toBe(35);
    expect(moveKey(c)).toBe('e2e4');
    expect(toCandidate(chess, { uci: 'e2e5', scoreCp: 0, mate: null, pv: [] })).toBeNull();
  });

  it('ranks a quicker mate above a slower one, and any mate above material', () => {
    const chess = new Chess();
    const score = (mate: number | null, cp: number | null) =>
      toCandidate(chess, { uci: 'e2e4', scoreCp: cp, mate, pv: [] })!.score;
    expect(score(1, null)).toBeGreaterThan(score(3, null));
    expect(score(3, null)).toBeGreaterThan(score(null, 900));
    expect(score(-1, null)).toBeLessThan(score(null, -900));
  });

  it('plays an engine move, promotions included', () => {
    const chess = new Chess('8/P6k/8/8/8/8/8/K7 w - - 0 1');
    expect(playUci(chess, 'a7a8q')).toEqual({ from: 'a7', to: 'a8' });
    expect(chess.get('a8')?.type).toBe('q');
  });

  it('says who won', () => {
    // Fool's mate: White is checkmated.
    const chess = new Chess();
    for (const m of ['f3', 'e5', 'g4', 'Qh4#']) chess.move(m);
    expect(describeResult(chess, 'w').won).toBe(false);
    expect(describeResult(chess, 'b').won).toBe(true);
    expect(describeResult(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'), 'w').title).toBe('Draw');
  });

  it('picks a soft reply about two pawns worse than the best', () => {
    expect(softChoice([])).toBeNull();
    const cands = [cand('best', 100), cand('near', 60), cand('soft', -90), cand('awful', -700)];
    expect(softChoice(cands)!.san).toBe('soft');
    // Nothing in the soft band: the first move that is clearly worse.
    expect(softChoice([cand('best', 100), cand('near', 60), cand('awful', -700)])!.san).toBe('awful');
    // Nothing worse at all: the weakest there is.
    expect(softChoice([cand('best', 100), cand('near', 60)])!.san).toBe('near');
  });
});
