import type { Level } from '../features/game/lesson';

/** One of the player's moves, as the engine judged it. Scores are centipawns from the player's side. */
export interface MoveRecord {
  /** The engine's score for the best move available. */
  bestScore: number;
  /** The engine's score for the move actually played. */
  playedScore: number;
  level: Level;
}

export interface EloEstimate {
  moves: number;
  /** Average centipawn loss per move, with each move's loss capped. */
  acpl: number;
  /** 0–100, how closely the moves kept the winning chances the best moves would have. */
  accuracy: number;
  /** The rating estimate, and a range that narrows as more moves are played. */
  elo: number;
  low: number;
  high: number;
  /** How many moves fell into each level. */
  levels: Partial<Record<Level, number>>;
  /** Too few moves for the number to mean much. */
  provisional: boolean;
}

/** A single move cannot cost more than this, so one blunder or a missed mate does not swamp the average. */
const LOSS_CAP = 500;
const MIN_ELO = 400;
const MAX_ELO = 2800;
/** Below this many moves the estimate is flagged as provisional. */
export const MIN_MOVES = 8;

/** Winning chances (0–100) for a centipawn score, using the curve Lichess publishes for its accuracy figure. */
export function winPercent(cp: number): number {
  const capped = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * capped)) - 1);
}

/** Accuracy of one move (0–100) from the winning chances before and after it, again following Lichess. */
export function moveAccuracy(bestScore: number, playedScore: number): number {
  const drop = Math.max(0, winPercent(bestScore) - winPercent(playedScore));
  return Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669));
}

/**
 * A rough rating from average centipawn loss. The curve is a common rule of thumb fitted to
 * online games (about 2500 at 20, 1900 at 50, 1150 at 100); it is an estimate, not a measurement.
 */
export function eloFromAcpl(acpl: number): number {
  return Math.round(Math.max(MIN_ELO, Math.min(MAX_ELO, 3100 * Math.exp(-0.01 * acpl))));
}

export function estimateElo(records: readonly MoveRecord[]): EloEstimate | null {
  if (records.length === 0) return null;
  const losses = records.map((r) => Math.min(LOSS_CAP, Math.max(0, r.bestScore - r.playedScore)));
  const acpl = losses.reduce((a, b) => a + b, 0) / losses.length;
  const accuracy = records.reduce((a, r) => a + moveAccuracy(r.bestScore, r.playedScore), 0) / records.length;
  const elo = eloFromAcpl(acpl);
  // The fewer the moves, the wider the range: about ±600 after one move, ±150 after sixteen.
  const spread = Math.round(600 / Math.sqrt(records.length));
  const levels: Partial<Record<Level, number>> = {};
  for (const r of records) levels[r.level] = (levels[r.level] ?? 0) + 1;
  return {
    moves: records.length,
    acpl: Math.round(acpl),
    accuracy: Math.round(accuracy * 10) / 10,
    elo,
    low: Math.max(MIN_ELO, elo - spread),
    high: Math.min(MAX_ELO, elo + spread),
    levels,
    provisional: records.length < MIN_MOVES,
  };
}
