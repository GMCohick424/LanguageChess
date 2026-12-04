import { now } from '../../storage/clock';
import { storyTrees, joinPieces, type Branch } from '../../content/italian/story';

/**
 * Simplified starting positions, White to move: few pieces, level material, nothing hanging.
 * Used by the time trial and the daily puzzle so each turn is quick to read.
 */
export const QUICK_POSITIONS = [
  '3r2k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
  '6k1/5ppp/4b3/8/8/4B3/5PPP/6K1 w - - 0 1',
  '2r3k1/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1',
  '6k1/pp3ppp/2n5/8/8/2N5/PP3PPP/6K1 w - - 0 1',
  '2q3k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1',
  'r5k1/ppp2ppp/8/8/8/8/PPP2PPP/R5K1 w - - 0 1',
  '4k3/pppp1ppp/8/8/8/8/PPPP1PPP/4K3 w - - 0 1',
  'r5k1/5ppp/4n3/8/8/4N3/5PPP/2R3K1 w - - 0 1',
  'r3k3/ppp2ppp/2n5/8/8/2N5/PPP2PPP/R3K3 w Qq - 0 1',
  '6k1/1b3ppp/8/8/8/8/1B3PPP/6K1 w - - 0 1',
  '3rr1k1/pp3ppp/8/8/8/8/PP3PPP/2RR2K1 w - - 0 1',
  '4k3/ppp2ppp/3bn3/8/8/3BN3/PPP2PPP/4K3 w - - 0 1',
];

/**
 * Forced checkmates for the puzzles, keyed by the number of moves to mate (White to move).
 * Each was checked with the engine: playing its top move every turn against its best defence
 * mates in exactly that many moves.
 */
export const MATE_POSITIONS: Record<number, string[]> = {
  3: [
    '8/5B2/8/8/4Q3/K7/8/6k1 w - - 0 1',
    '8/6kp/8/6K1/4P3/4QR2/8/8 w - - 0 1',
    'B7/2k4p/K7/8/1Q2p3/8/8/8 w - - 0 1',
    '8/8/1k6/8/1K6/8/5P1R/6R1 w - - 0 1',
    '2k5/4R1p1/2B5/8/2R5/8/5K2/8 w - - 0 1',
    '1R6/8/1p4K1/2p5/b4k2/8/4Q3/8 w - - 0 1',
    '5k2/8/3K4/4P3/3N4/4Q3/8/8 w - - 0 1',
    '7N/8/1K1Qpk2/8/6R1/4p3/8/8 w - - 0 1',
    '8/8/8/8/NkP5/5K2/2Q5/8 w - - 0 1',
    '3k4/8/8/7p/B5R1/1K4R1/7P/8 w - - 0 1',
    '3R4/2k5/8/2K3P1/7R/8/8/3B4 w - - 0 1',
    '8/8/8/1k6/4K3/5PQ1/6R1/8 w - - 0 1',
    '6k1/3R4/8/3n4/6K1/5R2/8/8 w - - 0 1',
    '8/k7/2K5/7p/8/b5p1/8/3Q4 w - - 0 1',
  ],
  4: [
    '2Q2R2/8/p4b2/7k/8/8/8/1K2N3 w - - 0 1',
    '4k3/8/8/1N4Q1/3p2P1/8/3K4/8 w - - 0 1',
    '8/2Q5/8/8/5K2/1p6/8/3k4 w - - 0 1',
    '5k2/3p4/8/4p1P1/1R6/7p/6Q1/K7 w - - 0 1',
    '8/8/k7/6N1/2K5/2P5/8/7Q w - - 0 1',
    '6k1/8/8/6K1/8/Q7/4b3/8 w - - 0 1',
    '5R2/8/4B3/2K5/6R1/2k5/b7/8 w - - 0 1',
    '3R4/5n2/8/7Q/8/5P2/7K/1k6 w - - 0 1',
    '8/1k1K4/b3R3/8/6Q1/1nN5/8/2n5 w - - 0 1',
    '8/4K3/4R3/5p2/3P2k1/8/1QN4b/8 w - - 0 1',
    '6N1/Q4K2/8/8/1p1P4/3n3R/4k3/8 w - - 0 1',
    '8/8/4k3/R2R1N2/5K2/8/2n5/8 w - - 0 1',
    '8/4K3/n5k1/1Q3N2/5p2/8/8/8 w - - 0 1',
    'K7/1Q6/8/8/3P4/8/6B1/3k4 w - - 0 1',
  ],
};

/** Small seeded random generator, so the same seed always gives the same puzzle. */
export function seededRng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Puzzle {
  seed: string;
  /** Index into storyTrees. */
  tree: number;
  /** The pieces to place, in order. */
  path: Branch[];
  fen: string;
  /** Moves to checkmate when every move is the best one: one move per piece of the sentence. */
  mateIn: number;
  it: string;
  en: string;
}

/** One sentence to build from one position, fixed by the seed. */
export function makePuzzle(seed: string): Puzzle {
  const rng = seededRng(seed);
  const pick = <T>(items: readonly T[]) => items[Math.floor(rng() * items.length)];
  const tree = Math.floor(rng() * storyTrees.length);
  const path: Branch[] = [];
  let branches: Branch[] | undefined = storyTrees[tree].start;
  while (branches) {
    const next: Branch = pick(branches);
    path.push(next);
    branches = next.next;
  }
  return {
    seed,
    tree,
    path,
    // A sentence of three pieces gets a mate in three, and so on: the last piece delivers mate.
    fen: pick(MATE_POSITIONS[path.length] ?? QUICK_POSITIONS),
    mateIn: path.length,
    it: joinPieces(path, 'it', true),
    en: joinPieces(path, 'en', true),
  };
}

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(d: Date = now()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export interface DailyResult {
  solved: boolean;
  mistakes: number;
  moves: number;
  /** Each try in order: "r" for a right piece, "w" for a wrong one. */
  pattern?: string;
}

const DAILY_KEY = 'languagechess.daily.v1';
const TRIAL_KEY = 'languagechess.trial.v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable: the game still works, results are just not kept.
  }
}

export function loadDaily(): Record<string, DailyResult> {
  return readJson(DAILY_KEY, {});
}

export function saveDaily(date: string, result: DailyResult) {
  writeJson(DAILY_KEY, { ...loadDaily(), [date]: result });
}

/** Consecutive days solved, counting back from today (or from yesterday if today is not done yet). */
export function dailyStreak(results: Record<string, DailyResult>, today: Date = now()): number {
  const day = new Date(today);
  if (!results[dateKey(day)]?.solved) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (results[dateKey(day)]?.solved) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

/** Best time-trial score for each length of game, keyed by seconds. */
export function loadTrialBest(): Record<string, number> {
  return readJson(TRIAL_KEY, {});
}

export function saveTrialBest(seconds: number, sentences: number): boolean {
  const best = loadTrialBest();
  if (sentences <= (best[seconds] ?? 0)) return false;
  writeJson(TRIAL_KEY, { ...best, [seconds]: sentences });
  return true;
}

// ───────────── Sharing and challenge links ─────────────

/** A short random seed for a puzzle or time trial that can be shared. */
export function newSeed(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Tries as coloured squares, with no words in it, so a result can be shared without spoiling the puzzle. */
export function patternSquares(pattern: string | undefined): string {
  return [...(pattern ?? '')].map((c) => (c === 'r' ? '🟩' : '🟥')).join('');
}

/** The text someone pastes into a chat after the daily puzzle. */
export function dailyShareText(date: string, result: DailyResult, url: string): string {
  const head = `LanguageChess daily ${date}`;
  const line = result.solved
    ? `Solved in ${result.moves} moves, ${result.mistakes === 0 ? 'no wrong words' : result.mistakes === 1 ? '1 wrong word' : `${result.mistakes} wrong words`}`
    : 'Not solved this time';
  return [head, line, patternSquares(result.pattern), url].filter(Boolean).join('\n');
}

/** A game set up by a link, so two people can play exactly the same thing. */
export type Challenge =
  | { kind: 'daily' }
  | { kind: 'puzzle'; seed: string; moves?: number; wrong?: number }
  | { kind: 'trial'; seed: string; seconds: number; beat?: number };

const SEED = /^[a-z0-9-]{1,40}$/i;
const whole = (v: string | null, max: number) => {
  const n = v === null ? NaN : Number(v);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : undefined;
};

/** The part of a link after "#". Holds only the seed and a score: nothing personal. */
export function challengeHash(c: Challenge): string {
  const q = new URLSearchParams();
  if (c.kind === 'daily') q.set('daily', '1');
  if (c.kind === 'puzzle') {
    q.set('puzzle', c.seed);
    if (c.moves !== undefined) q.set('moves', String(c.moves));
    if (c.wrong !== undefined) q.set('wrong', String(c.wrong));
  }
  if (c.kind === 'trial') {
    q.set('trial', c.seed);
    q.set('s', String(c.seconds));
    if (c.beat !== undefined) q.set('beat', String(c.beat));
  }
  return `#${q.toString()}`;
}

/** Read a challenge from a link, ignoring anything malformed. */
export function parseChallenge(hash: string): Challenge | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  if (q.has('daily')) return { kind: 'daily' };
  const puzzle = q.get('puzzle');
  if (puzzle && SEED.test(puzzle)) {
    return { kind: 'puzzle', seed: puzzle, moves: whole(q.get('moves'), 99), wrong: whole(q.get('wrong'), 9) };
  }
  const trial = q.get('trial');
  const seconds = whole(q.get('s'), 600);
  if (trial && SEED.test(trial) && seconds && [60, 120, 180].includes(seconds)) {
    return { kind: 'trial', seed: trial, seconds, beat: whole(q.get('beat'), 999) };
  }
  return null;
}
