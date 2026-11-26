import type { Lexicon, Phrase, Tag, Word, WordEntry } from '../data/types';

export type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A legal move with the engine's score for it (centipawns, from the mover's side). Strongest first. */
export interface Candidate {
  from: string;
  to: string;
  promotion?: string;
  san: string;
  /** Piece letter: p, n, b, r, q, k. */
  piece: string;
  score: number;
  capture?: boolean;
  castle?: boolean;
  /** The engine's expected continuation after this move, in UCI form (this move first). */
  pv?: string[];
}

/** How the word on a move relates to the word the phrase needs. */
export type Relation = 'target' | 'option' | 'synonym' | 'form' | 'antonym' | 'unrelated';

export interface Label extends Candidate {
  word: Word;
  relation: Relation;
  /** Centipawns worse than the best move. */
  loss: number;
}

export interface LabelOptions {
  /** How many moves carry a word each turn. */
  maxLabels: number;
  /** A move within this many centipawns of the best is a good alternative and may carry a close word. */
  goodLoss: number;
  /** A move at least this many centipawns worse is weak and may carry the opposite word. */
  weakLoss: number;
}

export const defaultLabelOptions: LabelOptions = { maxLabels: 8, goodLoss: 35, weakLoss: 70 };

/** The lexicon entry for a word, preferring one written for this phrase. */
export function lookup(lexicon: Lexicon, phraseId: string, word: string): WordEntry {
  return lexicon[`${phraseId}:${word}`] ?? lexicon[word] ?? {};
}

export const moveKey = (m: { from: string; to: string; promotion?: string }) => `${m.from}${m.to}${m.promotion ?? ''}`;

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
 * Decide which moves carry words:
 * - the best move carries the word the phrase needs,
 * - other good moves carry close words (when the word has any),
 * - the rest are sampled across the whole range, from nearly-good down to the very worst:
 *   weak ones carry opposites, the least-bad carry wrong forms of the word, the others unrelated words.
 * Two pieces may be labelled on the same square; each label belongs to one move.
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
  const labels: Label[] = [{ ...withLoss[0], word: target, relation: 'target' }];
  const used = new Set([moveKey(best)]);
  const add = (c: Scored, word: Word, relation: Relation) => {
    labels.push({ ...c, word, relation });
    used.add(moveKey(c));
  };

  // Good alternatives get the other right answers of an open slot first, then close words.
  // An open slot is generous: anything up to twice the usual margin counts as a good move.
  const margin = openWords.length > 0 ? goodLoss * 2 : goodLoss;
  const good = withLoss.slice(1).filter((c) => c.loss <= margin);
  for (const w of openWords) {
    const c = good.shift();
    if (!c || labels.length >= maxLabels) break;
    add(c, w, 'option');
  }
  synonyms.slice(0, 2).forEach((w, i) => good[i] && labels.length < maxLabels && add(good[i], w, 'synonym'));

  // Sample the remaining moves evenly from worst to nearly-best, always including the very worst.
  const rest = withLoss.filter((c) => !used.has(moveKey(c))).reverse();
  const k = Math.min(Math.max(maxLabels - labels.length, 0), rest.length);
  const picked: Scored[] =
    k <= 1 ? rest.slice(0, k) : Array.from({ length: k }, (_, i) => rest[Math.round((i * (rest.length - 1)) / (k - 1))]);

  // Opposites on the weakest moves, wrong forms on the least-bad, unrelated words on whatever is left.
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
): LessonState {
  const mastered = new Set(masteredIds);
  const fresh = phrases.filter((p) => !mastered.has(p.id));
  const done = phrases.filter((p) => mastered.has(p.id));
  return {
    all: [...phrases],
    queue: [...shuffle(fresh, rng), ...shuffle(done, rng)],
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
