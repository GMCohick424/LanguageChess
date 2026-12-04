import type { Level } from '../features/game/lesson';
import { expectedLoss, moveAccuracy, type MoveRecord } from './elo';

/** One move worth pointing out in the summary. */
export interface Moment {
  moveNo?: number;
  san?: string;
  bestSan?: string;
  level: Level;
  /** Share of the winning chances given up, 0 to 100. */
  given: number;
}

export interface ChessRecap {
  moves: number;
  /** Average move accuracy, 0 to 100 (see moveAccuracy). */
  accuracy: number;
  levels: Partial<Record<Level, number>>;
  /** Brilliant and Great moves, in the order played. */
  highlights: Moment[];
  /** The costliest mistake or blunder, if there was one. */
  turningPoint: Moment | null;
}

const moment = (r: MoveRecord): Moment => ({
  moveNo: r.moveNo,
  san: r.san,
  bestSan: r.bestSan,
  level: r.level,
  given: Math.round(expectedLoss(r.bestScore, r.bestScore - r.playedScore) * 100),
});

/** The chess side of a game, for the summary: how the moves were rated and where it turned. */
export function chessRecap(records: readonly MoveRecord[]): ChessRecap | null {
  if (records.length === 0) return null;
  const levels: Partial<Record<Level, number>> = {};
  for (const r of records) levels[r.level] = (levels[r.level] ?? 0) + 1;
  const accuracy = records.reduce((a, r) => a + moveAccuracy(r.bestScore, r.playedScore), 0) / records.length;
  const highlights = records.filter((r) => r.level === 'brilliant' || r.level === 'great').map(moment);
  const errors = records.filter((r) => r.level === 'mistake' || r.level === 'blunder').map(moment);
  const turningPoint = errors.reduce<Moment | null>((worst, m) => (!worst || m.given > worst.given ? m : worst), null);
  return { moves: records.length, accuracy: Math.round(accuracy), levels, highlights, turningPoint };
}
