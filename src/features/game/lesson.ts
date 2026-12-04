import { moveKey, type Candidate } from '../../chess/session';
import type { Lexicon, Phrase, Tag, Word, WordEntry } from '../../content/types';
import { expectedLoss } from '../../chess/elo';

export type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** How good a move is, in the terms chess sites use. */
export type Level = 'brilliant' | 'great' | 'best' | 'book' | 'excellent' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';

export const LEVELS: Record<Level, { name: string; symbol: string; meaning: string }> = {
  brilliant: { name: 'Brilliant', symbol: '!!', meaning: 'a sound sacrifice of a piece' },
  great: { name: 'Great', symbol: '!', meaning: 'the one move that changes the game' },
  best: { name: 'Best', symbol: '★', meaning: "the engine's first choice" },
  book: { name: 'Book', symbol: '◆', meaning: 'a known opening move' },
  excellent: { name: 'Excellent', symbol: '✓✓', meaning: 'almost as good as the best move' },
  good: { name: 'Good', symbol: '✓', meaning: 'a sound move, a little behind the best' },
  inaccuracy: { name: 'Inaccuracy', symbol: '?!', meaning: 'gives away a small part of the winning chances' },
  mistake: { name: 'Mistake', symbol: '?', meaning: 'gives away a real share of the winning chances' },
  blunder: { name: 'Blunder', symbol: '??', meaning: 'throws away a fifth of the game or more' },
};

/**
 * The most expected points (winning chances, 0 to 1) a move may give up and still earn each
 * level. These are the limits chess.com publishes for its own review.
 */
export const LEVEL_LIMITS = { excellent: 0.02, good: 0.05, inaccuracy: 0.1, mistake: 0.2 } as const;

/**
 * Classify a move the way chess.com does: by the winning chances it gives up, not by raw
 * centipawns. Dropping a pawn matters a great deal in a level game and hardly at all when a
 * queen ahead. `loss` is in centipawns against the best move; `bestScore` is the best move's
 * score (a level position is assumed when it is not given).
 */
export function moveLevel(
  loss: number,
  flags: { best?: boolean; book?: boolean; brilliant?: boolean; great?: boolean; bestScore?: number } = {},
): Level {
  const given = expectedLoss(flags.bestScore ?? 0, loss);
  if (flags.brilliant && given <= LEVEL_LIMITS.excellent) return 'brilliant';
  if (flags.great && (flags.best || loss <= 0)) return 'great';
  if (flags.best || loss <= 0) return 'best';
  // A known opening move only earns "book" while the engine also thinks it is sound.
  if (flags.book && given <= 0.03) return 'book';
  // Three pawns or more is never shrugged off, however far ahead the player is.
  if (loss >= 300 && given <= LEVEL_LIMITS.good) return 'inaccuracy';
  if (given <= LEVEL_LIMITS.excellent) return 'excellent';
  if (given <= LEVEL_LIMITS.good) return 'good';
  if (given <= LEVEL_LIMITS.inaccuracy) return 'inaccuracy';
  if (given <= LEVEL_LIMITS.mistake) return 'mistake';
  return 'blunder';
}

/**
 * How much a move looks like something a person would consider: captures, checks, castling,
 * developing a piece, a central pawn, a known opening move. Odd-looking moves score low.
 */
export function naturalness(c: Candidate): number {
  let n = 0;
  if (c.book) n += 4;
  if (c.capture) n += 3;
  if (c.castle) n += 3;
  if (c.check) n += 2;
  const fromHome = c.from[1] === '1' || c.from[1] === '8';
  const edgeFile = c.to[0] === 'a' || c.to[0] === 'h';
  if (c.early) {
    if ((c.piece === 'n' || c.piece === 'b') && fromHome) n += 2;
    if (c.piece === 'p' && (c.to[0] === 'd' || c.to[0] === 'e')) n += 2;
    if (c.piece === 'p' && (c.to[0] === 'c' || c.to[0] === 'f')) n += 1;
    if (c.piece === 'k' && !c.castle) n -= 3;
    if (c.piece === 'q' && !c.capture) n -= 1;
    if (c.piece === 'p' && edgeFile) n -= 1;
    if (c.piece === 'n' && edgeFile) n -= 2;
    if (c.piece === 'r' && !c.capture) n -= 1;
  }
  return n;
}

/** How the word on a move relates to the word the phrase needs. */
export type Relation = 'target' | 'option' | 'synonym' | 'form' | 'antonym' | 'unrelated';

export interface Label extends Candidate {
  word: Word;
  relation: Relation;
  /** Centipawns worse than the best move. */
  loss: number;
  level: Level;
  /** The engine's first choice this turn. */
  best: boolean;
}

export interface LabelOptions {
  /** How many moves carry a word each turn. */
  maxLabels: number;
  /** A move within this many centipawns of the best is a good alternative and may carry a close word. */
  goodLoss: number;
  /** A move at least this many centipawns worse is weak and may carry the opposite word. */
  weakLoss: number;
  /**
   * How many sound moves carry a word that fits the sentence (the best move included).
   * With 1, only the best move is right, which makes the game stricter.
   */
  validMoves?: number;
}

export const defaultLabelOptions: LabelOptions = { maxLabels: 8, goodLoss: 35, weakLoss: 70, validMoves: 4 };

/** The lexicon entry for a word, preferring one written for this phrase. */
export function lookup(lexicon: Lexicon, phraseId: string, word: string): WordEntry {
  return lexicon[`${phraseId}:${word}`] ?? lexicon[word] ?? {};
}


/** Words usable as wrong answers: everything in the category not in the current phrase. */
export function distractorPool(phrases: readonly Phrase[], current: Phrase): Word[] {
  const exclude = new Set(current.words.map((w) => w.it));
  const seen = new Set<string>();
  const out: Word[] = [];
  for (const p of phrases) {
    for (const w of p.words) {
      if (exclude.has(w.it) || seen.has(w.it)) continue;
      seen.add(w.it);
      out.push(w);
    }
  }
  return out;
}

/**
 * Decide which moves carry words, so that knowing the Italian means less guessing:
 * - a few SOUND moves carry a word that fits the sentence: the best move always has the exact
 *   word, and other sound moves carry the other right answers of an open slot, a close word,
 *   or the exact word again;
 * - the BAD moves (mistakes and blunders, natural-looking ones first) carry words that do not
 *   fit: the opposite, a wrong form, or an unrelated word.
 * A sound move never carries a wrong word. Two pieces may be labelled on the same square.
 * Returned in random order so position in the list gives nothing away.
 */
export function assignLabels(
  candidates: readonly Candidate[],
  target: Word,
  pool: readonly Word[],
  entry: WordEntry = {},
  phraseWords: readonly Word[] = [],
  options: LabelOptions = defaultLabelOptions,
  rng: Rng = Math.random,
): Label[] {
  if (candidates.length === 0) return [];
  const { maxLabels, goodLoss, weakLoss } = options;
  const best = candidates[0];
  const inPhrase = new Set(phraseWords.map((w) => w.it));
  const taken = new Set<string>([target.it]);
  const usable = (w: Word) => {
    if (taken.has(w.it) || inPhrase.has(w.it)) return false;
    taken.add(w.it);
    return true;
  };
  const openWords = shuffle((entry.options ?? []).filter(usable), rng);
  const synonyms = (entry.syn ?? []).filter(usable);
  const antonyms = (entry.ant ?? []).filter(usable);
  const forms = (entry.forms ?? []).filter(usable);
  // Same-meaning words (il / la, un / una) would make the choice a coin flip.
  const unrelated = shuffle(
    pool.filter((w) => !taken.has(w.it) && !inPhrase.has(w.it) && w.en !== target.en),
    rng,
  );

  const withLoss = candidates.map((c) => ({ ...c, loss: best.score - c.score }));
  type Scored = (typeof withLoss)[number];
  const levelOf = (c: Scored, isBest = false) =>
    moveLevel(c.loss, { best: isBest, book: c.book, brilliant: c.brilliant, great: c.great, bestScore: best.score });
  const labels: Label[] = [
    { ...withLoss[0], word: target, relation: 'target', level: levelOf(withLoss[0], true), best: true },
  ];
  const used = new Set([moveKey(best)]);
  const add = (c: Scored, word: Word, relation: Relation) => {
    labels.push({ ...c, word, relation, level: levelOf(c), best: false });
    used.add(moveKey(c));
  };

  // Within a group, the moves a person would actually consider come first.
  const tiebreak = new Map(withLoss.map((c) => [moveKey(c), rng()]));
  const natural = (list: Scored[]) =>
    [...list].sort((a, b) => naturalness(b) - naturalness(a) || tiebreak.get(moveKey(a))! - tiebreak.get(moveKey(b))!);

  // Sound moves carry words that fit. An open slot is generous: up to twice the usual margin counts as sound.
  const margin = openWords.length > 0 ? goodLoss * 2 : goodLoss;
  const sound = natural(withLoss.slice(1).filter((c) => c.loss <= margin));
  const fitting: { word: Word; relation: Relation }[] = [
    ...openWords.map((word) => ({ word, relation: 'option' as const })),
    ...synonyms.slice(0, 2).map((word) => ({ word, relation: 'synonym' as const })),
  ];
  const validWanted = Math.min(options.validMoves ?? 4, maxLabels);
  while (labels.length < validWanted && sound.length > 0) {
    const next = fitting.shift();
    add(sound.shift()!, next?.word ?? target, next?.relation ?? 'target');
  }

  // Bad moves carry words that do not fit: blunders, mistakes and clear inaccuracies in turn,
  // natural-looking ones first. Only if there are too few of those are milder moves used.
  const rest = withLoss.filter((c) => !used.has(moveKey(c)) && c.loss > margin);
  const groups = [
    natural(rest.filter((c) => c.loss > 200)),
    natural(rest.filter((c) => c.loss > 90 && c.loss <= 200)),
    natural(rest.filter((c) => c.loss >= weakLoss && c.loss <= 90)),
    [...rest.filter((c) => c.loss < weakLoss)].sort((a, b) => b.loss - a.loss),
  ];
  const picked: Scored[] = [];
  const wanted = Math.min(Math.max(maxLabels - labels.length, 0), rest.length);
  while (picked.length < wanted) {
    // The last group is a fallback, used only once the truly bad moves run out.
    const bad = groups.slice(0, 3);
    if (bad.every((g) => g.length === 0)) {
      picked.push(groups[3].shift()!);
      continue;
    }
    for (const group of bad) {
      const c = group.shift();
      if (c && picked.length < wanted) picked.push(c);
    }
  }
  picked.sort((a, b) => b.loss - a.loss); // worst first

  // Opposites on the weakest moves, then wrong forms, then unrelated words.
  for (const c of picked) {
    if (c.loss >= weakLoss && antonyms.length > 0) add(c, antonyms.shift()!, 'antonym');
  }
  for (const c of [...picked].reverse()) {
    if (!used.has(moveKey(c)) && forms.length > 0) add(c, forms.shift()!, 'form');
  }
  for (const c of picked) {
    if (!used.has(moveKey(c)) && unrelated.length > 0) add(c, unrelated.shift()!, 'unrelated');
  }
  return shuffle(labels, rng);
}

/** correct = best move; close = a good move carrying a close word; missed = anything else. */
export type SlotStatus = 'correct' | 'close' | 'missed';

export interface Slot {
  word: Word;
  status: SlotStatus;
  /** For an open slot: the equally-right word the player chose instead of the default. */
  chosen?: Word;
  /** The close word the player actually played, when status is "close". */
  via?: Word;
}

export interface CompletedPhrase {
  phrase: Phrase;
  slots: Slot[];
  perfect: boolean;
}

export interface LessonState {
  all: Phrase[];
  queue: Phrase[];
  slots: Slot[];
  completed: CompletedPhrase[];
  /** Phrase ids already sent back once for another try. */
  retried: string[];
  /** Why the current phrase was dealt at this moment, if it was picked to suit the position. */
  reason: string | null;
}

/** Phrases not yet mastered come first; mastered ones follow. */
export function createLesson(
  phrases: readonly Phrase[],
  rng: Rng = Math.random,
  masteredIds: readonly string[] = [],
  /** Spaced repetition: phrases containing a word that is due for review jump the queue. */
  isDue: (word: string) => boolean = () => false,
): LessonState {
  const mastered = new Set(masteredIds);
  const dueCount = (p: Phrase) => p.words.filter((w) => isDue(w.it)).length;
  const dueFirst = (list: Phrase[]) => [...list].sort((a, b) => dueCount(b) - dueCount(a));
  const hasDue = (p: Phrase) => dueCount(p) > 0;
  const fresh = phrases.filter((p) => !mastered.has(p.id) && !hasDue(p));
  const done = phrases.filter((p) => mastered.has(p.id) && !hasDue(p));
  const due = phrases.filter(hasDue);
  return {
    all: [...phrases],
    queue: [...dueFirst(shuffle(due, rng)), ...shuffle(fresh, rng), ...shuffle(done, rng)],
    slots: [],
    completed: [],
    retried: [],
    reason: null,
  };
}

export function currentPhrase(state: LessonState): Phrase {
  return state.queue[0];
}

export function nextWord(state: LessonState): Word {
  return state.queue[0].words[state.slots.length];
}

/** Record how the player did on this word, advancing to the next phrase when full. */
export function recordChoice(
  state: LessonState,
  status: SlotStatus,
  via?: Word,
  rng: Rng = Math.random,
  chosen?: Word,
): { state: LessonState; finished: CompletedPhrase | null } {
  const phrase = currentPhrase(state);
  const slots: Slot[] = [...state.slots, { word: nextWord(state), status, via, chosen }];
  if (slots.length < phrase.words.length) {
    return { state: { ...state, slots }, finished: null };
  }

  const perfect = slots.every((s) => s.status !== 'missed');
  const finished: CompletedPhrase = { phrase, slots, perfect };
  let queue = state.queue.slice(1);
  let retried = state.retried;
  if (!perfect && !retried.includes(phrase.id)) {
    queue = [...queue, phrase];
    retried = [...retried, phrase.id];
  }
  if (queue.length === 0) queue = shuffle(state.all, rng);
  return {
    state: { ...state, queue, slots: [], completed: [...state.completed, finished], retried, reason: null },
    finished,
  };
}

/** The Italian sentence as the player built it, with any open-slot choices swapped in. */
export function builtSentence(phrase: Phrase, slots: readonly Slot[]): { it: string; en: string } {
  let it = phrase.it;
  let en = phrase.en;
  phrase.words.forEach((w, i) => {
    if (!phrase.open?.[i]) return;
    const word = slots[i]?.chosen ?? w;
    en = en.replace('___', slots[i] ? word.en : '_____');
    if (slots[i]?.chosen) {
      // Swap the default word for the chosen one, keeping a leading capital.
      const at = it.toLowerCase().indexOf(w.it);
      if (at >= 0) {
        const original = it.slice(at, at + w.it.length);
        const capital = original[0] !== original[0].toLowerCase();
        const next = capital ? word.it[0].toUpperCase() + word.it.slice(1) : word.it;
        it = it.slice(0, at) + next + it.slice(at + w.it.length);
      }
    }
  });
  return { it, en };
}

/** What is going on in the game right now, used to deal a phrase that suits it. */
export interface Situation {
  /** Moves about as good as the best one (including it). */
  goodMoves: number;
  inCheck: boolean;
  bestIsCapture: boolean;
  bestIsCastle: boolean;
  /** Engine score for the player, in centipawns. */
  score: number;
  /** Full-move number, starting at 1. */
  moveNumber: number;
  /** Pieces and pawns left on the board, both sides. */
  pieces: number;
}

const TAG_WEIGHT: Record<Tag, number> = {
  check: 6,
  castle: 5,
  capture: 3,
  winning: 3,
  losing: 3,
  opening: 2,
  endgame: 2,
};

const TAG_REASON: Record<Tag, string> = {
  check: 'you are in check',
  castle: 'castling is the best move',
  capture: 'the best move takes something',
  winning: 'you are well ahead',
  losing: 'you are behind',
  opening: 'the game is just getting started',
  endgame: 'few pieces are left',
};

export function situationTags(s: Situation): Tag[] {
  const tags: Tag[] = [];
  if (s.inCheck) tags.push('check');
  if (s.bestIsCastle) tags.push('castle');
  if (s.bestIsCapture) tags.push('capture');
  if (s.score >= 200) tags.push('winning');
  if (s.score <= -200) tags.push('losing');
  if (s.moveNumber <= 4) tags.push('opening');
  if (s.pieces <= 12) tags.push('endgame');
  return tags;
}

/**
 * At the start of a phrase, bring forward the queued phrase that best suits the position:
 * one tagged for what is happening, or — when several moves are about equally good —
 * one with an open choice so more of those moves can be right.
 */
export function pickPhrase(state: LessonState, situation: Situation): LessonState {
  if (state.slots.length > 0 || state.queue.length < 2) return state;
  const tags = situationTags(situation);
  let bestIndex = 0;
  let bestScore = 0;
  let bestReason: string | null = null;
  state.queue.forEach((p, index) => {
    let score = -0.15 * index; // otherwise keep the planned order
    let reason: string | null = null;
    const tag = tags.filter((t) => p.when?.includes(t)).sort((a, b) => TAG_WEIGHT[b] - TAG_WEIGHT[a])[0];
    if (tag) {
      score += TAG_WEIGHT[tag];
      reason = TAG_REASON[tag];
    }
    if (p.open) {
      if (situation.goodMoves >= 3) {
        score += 2.5;
        reason ??= `there are ${situation.goodMoves} good moves here, so this phrase has an open choice`;
      } else if (situation.goodMoves <= 1) score -= 1.5;
    }
    if (score > bestScore) {
      bestScore = score;
      bestIndex = index;
      bestReason = reason;
    }
  });
  if (bestIndex === 0) return { ...state, reason: bestReason };
  const queue = [state.queue[bestIndex], ...state.queue.filter((_, i) => i !== bestIndex)];
  return { ...state, queue, reason: bestReason };
}
