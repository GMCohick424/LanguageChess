import type { Level } from '../features/game/lesson';

/** One of the player's moves, as the engine judged it. Scores are centipawns from the player's side. */
export interface MoveRecord {
  /** The engine's score for the best move available. */
  bestScore: number;
  /** The engine's score for the move actually played. */
  playedScore: number;
  level: Level;
  /** For the game summary: the move as played, its number, and the engine's choice. */
  san?: string;
  moveNo?: number;
  bestSan?: string;
}

export interface EloEstimate {
  moves: number;
  /** How many moves the estimate rests on: a book move counts as a quarter of a move. */
  counted: number;
  /** Errors per counted move: an inaccuracy is half an error, a mistake one, a blunder two. */
  errorRate: number;
  /** Average centipawn loss per counted move, with each move's loss capped. */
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
/** Below this many moves played out of book the estimate is flagged as provisional. */
export const MIN_MOVES = 8;
/**
 * A book move is memory, not judgement: it says little about how strong the player is.
 * It still counts, but only as a quarter of a move.
 */
const BOOK_WEIGHT = 0.25;
/** What each kind of bad move costs. Bad moves, more than good ones, tell players apart. */
const ERROR_COST: Partial<Record<Level, number>> = { inaccuracy: 0.5, mistake: 1, blunder: 2 };
/**
 * Before any evidence the estimate sits at a club beginner's rating, and each counted move
 * pulls it toward what the moves show. A handful of clean moves is not proof of mastery.
 */
const START_ELO = 1200;
const START_WEIGHT = 4;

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

/** Expected points (0–1) given up by a move that scores `loss` centipawns below a best move scoring `bestScore`. */
export function expectedLoss(bestScore: number, loss: number): number {
  return Math.max(0, winPercent(bestScore) - winPercent(bestScore - Math.max(0, loss))) / 100;
}

const clampElo = (elo: number) => Math.round(Math.max(MIN_ELO, Math.min(MAX_ELO, elo)));

/**
 * A rough rating from average centipawn loss. The curve is a common rule of thumb fitted to
 * online games (about 2500 at 20, 1900 at 50, 1150 at 100); it is an estimate, not a measurement.
 */
export function eloFromAcpl(acpl: number): number {
  return clampElo(3100 * Math.exp(-0.01 * acpl));
}

/**
 * A rough rating from how often the player errs (see ERROR_COST). A rule of thumb, not a fitted
 * model: about 2200 for one error in eight moves, 1500 for one in three, 850 for three in five.
 */
export function eloFromErrors(errorRate: number): number {
  return clampElo(2800 * Math.exp(-2 * errorRate));
}

export function estimateElo(records: readonly MoveRecord[]): EloEstimate | null {
  if (records.length === 0) return null;
  let counted = 0;
  let lossSum = 0;
  let errorSum = 0;
  const levels: Partial<Record<Level, number>> = {};
  for (const r of records) {
    const weight = r.level === 'book' ? BOOK_WEIGHT : 1;
    counted += weight;
    lossSum += weight * Math.min(LOSS_CAP, Math.max(0, r.bestScore - r.playedScore));
    errorSum += weight * (ERROR_COST[r.level] ?? 0);
    levels[r.level] = (levels[r.level] ?? 0) + 1;
  }
  const acpl = lossSum / counted;
  const errorRate = errorSum / counted;
  const accuracy = records.reduce((a, r) => a + moveAccuracy(r.bestScore, r.playedScore), 0) / records.length;
  // The error rate leads; the average loss tells apart players who make the same number of errors.
  const shown = 0.6 * eloFromErrors(errorRate) + 0.4 * eloFromAcpl(acpl);
  const elo = clampElo((counted * shown + START_WEIGHT * START_ELO) / (counted + START_WEIGHT));
  // The fewer the moves, the wider the range: about ±600 after one move, ±150 after sixteen.
  const spread = Math.round(600 / Math.sqrt(Math.max(1, counted)));
  return {
    moves: records.length,
    counted: Math.round(counted * 100) / 100,
    errorRate: Math.round(errorRate * 100) / 100,
    acpl: Math.round(acpl),
    accuracy: Math.round(accuracy * 10) / 10,
    elo,
    low: Math.max(MIN_ELO, elo - spread),
    high: Math.min(MAX_ELO, elo + spread),
    levels,
    provisional: records.filter((r) => r.level !== 'book').length < MIN_MOVES,
  };
}
