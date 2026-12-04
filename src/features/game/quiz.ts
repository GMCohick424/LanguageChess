import type { ExpressionIn } from '../../content/languages';
import type { Phrase, Word } from '../../content/types';
import { shuffle, type Rng } from './lesson';

/**
 * How a word is asked, easiest first. A word climbs the ladder as it is answered correctly:
 * - meaning: the word is shown, pick what it means (recognition)
 * - pick: the meaning is shown, pick the word from close alternatives
 * - listen: the word is spoken, pick the written word heard (only where the browser can speak)
 * - type: the meaning is shown, type the word
 * - cloze: type the word into a blank in a different sentence
 */
export type Rung = 'meaning' | 'pick' | 'listen' | 'type' | 'cloze';
export const RUNGS: Rung[] = ['meaning', 'pick', 'listen', 'type', 'cloze'];

export interface Question {
  rung: Rung;
  word: Word;
  /** Choices, for the two picking rungs. */
  options?: string[];
  /** Index of the right choice. */
  answer?: number;
  /** For "cloze": the other sentence, in English and with the word blanked out. */
  cloze?: { en: string; before: string; after: string };
  /** The word belongs to an expression (mi piace), so the question is about the whole of it. */
  expression?: ExpressionIn;
  /** Typed rungs: the sentence the answer has to fit (its own, or the other one for "cloze"). */
  sentence?: Phrase;
  /** Typed rungs: other words that mean the same in English but do not fit this sentence. */
  forms?: Word[];
}

/** The rung for a word, from how many times it has been answered correctly before. */
export function rungFor(correct: number, canListen = false): Rung {
  if (correct <= 0) return 'meaning';
  if (correct === 1) return 'pick';
  // The second right answer is heard rather than read, where the browser has a voice for it.
  if (correct === 2) return canListen ? 'listen' : 'type';
  return correct <= 3 ? 'type' : 'cloze';
}

/** Lower-case, accents and punctuation removed: "È  così!" → "e cosi". */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Is a typed answer right? Accents are forgiven. */
export function typedRight(q: Question, input: string): boolean {
  const typed = normalize(input);
  // Someone who types the whole expression has the word right too.
  return typed === normalize(q.word.it) || (q.expression !== undefined && typed === normalize(q.expression.it));
}

export interface QuestionInput {
  word: Word;
  rung: Rung;
  /** Words to draw wrong answers from (the subject's words). */
  pool: readonly Word[];
  /** Near-misses for this word (wrong forms, opposites): the best wrong answers for "pick". */
  close?: readonly Word[];
  /** Every phrase that could supply a second sentence for "cloze", and the phrase the word came from. */
  phrases?: readonly Phrase[];
  fromPhraseId?: string;
  /** The expression the word belongs to in its sentence, if any. */
  expression?: ExpressionIn;
  /** Other forms of the word and words with the same meaning: recognised when typed, and explained. */
  forms?: readonly Word[];
}

/**
 * Build a question at the asked rung, stepping down a rung whenever there is not enough
 * material (no second sentence for "cloze", no wrong answers for a picking rung).
 */
export function makeQuestion(input: QuestionInput, rng: Rng = Math.random): Question {
  const { expression } = input;
  // A word heard alone out of an expression (the "mi" of "mi piace") is no fair test: read it instead.
  let q = build(input.rung === 'listen' && expression ? { ...input, rung: 'pick' } : input, rng);
  if (q.rung === 'type') {
    const sentence = input.phrases?.find((p) => p.id === input.fromPhraseId);
    q = { ...q, sentence, forms: [...(input.forms ?? [])] };
  } else if (q.rung === 'cloze') q = { ...q, forms: [...(input.forms ?? [])] };
  // The gap in another sentence already gives the word its company.
  return expression && q.rung !== 'cloze' ? { ...q, expression } : q;
}

function build(input: QuestionInput, rng: Rng): Question {
  const { word, pool } = input;
  const others = [...new Map(pool.filter((w) => w.it !== word.it).map((w) => [w.it, w])).values()];

  if (input.rung === 'cloze') {
    const hosts = (input.phrases ?? []).filter(
      (p) => p.id !== input.fromPhraseId && p.words.length > 1 && p.words.some((w) => w.it === word.it),
    );
    if (hosts.length > 0) {
      const host = hosts[Math.floor(rng() * hosts.length)];
      const at = host.words.findIndex((w) => w.it === word.it);
      return {
        rung: 'cloze',
        word,
        sentence: host,
        cloze: {
          en: host.en,
          before: host.words.slice(0, at).map((w) => w.it).join(' '),
          after: host.words.slice(at + 1).map((w) => w.it).join(' '),
        },
      };
    }
    return { rung: 'type', word };
  }
  if (input.rung === 'type') return { rung: 'type', word };

  if (input.rung === 'pick' || input.rung === 'listen') {
    // Wrong answers must be different words with a different meaning, closest ones first.
    const wrong = [...new Map(
      [...shuffle([...(input.close ?? [])], rng), ...shuffle(others, rng)]
        .filter((w) => w.it !== word.it && w.en !== word.en)
        .map((w) => [w.it, w]),
    ).keys()].slice(0, 3);
    if (wrong.length > 0) {
      const options = shuffle([word.it, ...wrong], rng);
      return { rung: input.rung, word, options, answer: options.indexOf(word.it) };
    }
    return { rung: 'type', word };
  }

  // An expression is asked for its meaning as a whole: "mi piace" is "I like", not "is pleasing".
  const meaning = input.expression?.en ?? word.en;
  // The expression's own words are left out of the wrong answers: "to me" is half right for "mi piace".
  const own = new Set((input.expression?.it ?? '').toLowerCase().split(' '));
  const wrong = shuffle(
    [...new Set(others.filter((w) => w.en !== word.en && w.en !== meaning && !own.has(w.it.toLowerCase())).map((w) => w.en))],
    rng,
  ).slice(0, 3);
  if (wrong.length === 0) return { rung: 'type', word };
  const options = shuffle([meaning, ...wrong], rng);
  return { rung: 'meaning', word, options, answer: options.indexOf(meaning) };
}

export interface PracticePick {
  word: Word;
  phraseId: string;
  /** Not a word the player has had before: the one their sentence is waiting for. */
  fresh: boolean;
}

/**
 * The word to practise after a weak move, when there is no word to claim. A word claimed earlier
 * in this game comes first, then any word of the subject the player has answered before; with
 * neither, the word the sentence is waiting for, as a first look at it.
 */
export function practiceWord(
  claimed: readonly { word: Word; phraseId: string }[],
  phrases: readonly Phrase[],
  known: (it: string) => boolean,
  next: { word: Word; phraseId: string } | null,
  rng: Rng = Math.random,
): PracticePick | null {
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rng() * list.length)];
  if (claimed.length > 0) return { ...pick(claimed), fresh: false };
  const seen = phrases.flatMap((p) => p.words.filter((w) => known(w.it)).map((word) => ({ word, phraseId: p.id })));
  if (seen.length > 0) return { ...pick(seen), fresh: false };
  return next ? { ...next, fresh: true } : null;
}

/**
 * Typing to place a word in a rebuild: which of the words still to place the typed letters stand
 * for, as an index into `remaining`, or null when it is not yet clear. One letter is enough when
 * only one remaining word starts with it; a word that is also the start of another (un, una) is
 * placed once it is typed in full and confirmed with a space or Enter.
 */
export function completes(typed: string, remaining: readonly string[], confirmed = false): number | null {
  const t = normalize(typed);
  if (t === '') return null;
  const words = remaining.map(normalize);
  const starts = [...new Set(words.filter((w) => w.startsWith(t)))];
  if (starts.length === 1 || (confirmed && starts.includes(t))) return words.indexOf(starts.length === 1 ? starts[0] : t);
  return null;
}

/** Is a whole typed sentence right? Accents, capitals and punctuation are forgiven. */
export function sentenceRight(phrase: Phrase, input: string): boolean {
  return normalize(input) === normalize(phrase.words.map((w) => w.it).join(' '));
}

/** As written, but lower-case and without punctuation: accents are kept. "È  così!" → "è così". */
export function spelled(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^\p{L}\p{N}' ]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Right once accents are ignored, but not as written: a missing, extra or wrong accent. */
export function accentSlip(typed: string, correct: string): boolean {
  return normalize(typed) === normalize(correct) && spelled(typed) !== spelled(correct);
}

export interface Judged {
  right: boolean;
  /** Counted as right, but an accent was missing or wrong: the correct spelling. */
  accent: string | null;
  /** Wrong for this sentence, but another form of the word or a word with the same meaning. */
  form: Word | null;
}

/** A typed answer, judged: right or not, and what is worth saying about it either way. */
export function judgeTyped(q: Question, input: string): Judged {
  const right = typedRight(q, input);
  if (right) {
    const whole = q.expression !== undefined && normalize(input) === normalize(q.expression.it) && normalize(input) !== normalize(q.word.it);
    const correct = whole ? q.expression!.it : q.word.it;
    return { right, accent: accentSlip(input, correct) ? correct : null, form: null };
  }
  const typed = normalize(input);
  return { right, accent: null, form: (q.forms ?? []).find((w) => normalize(w.it) === typed) ?? null };
}
