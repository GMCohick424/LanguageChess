import { describe, expect, it } from 'vitest';
import { phrase, type Word } from '../../content/types';
import { seededRng } from '../modes/daily';
import { accentSlip, completes, judgeTyped, makeQuestion, normalize, practiceWord, sentenceRight, rungFor, typedRight } from './quiz';

const w = (it: string, en: string): Word => ({ it, en });
const pool = [w('ciao', 'hello'), w('grazie', 'thanks'), w('treno', 'train'), w('acqua', 'water'), w('pane', 'bread')];
const rng = (n: number) => seededRng(String(n));

describe('rungFor', () => {
  it('climbs with correct answers', () => {
    expect([0, 1, 2, 3, 4, 9].map((n) => rungFor(n))).toEqual(['meaning', 'pick', 'type', 'type', 'cloze', 'cloze']);
    // With a voice for the language, the second right answer is heard instead.
    expect([0, 1, 2, 3, 4].map((n) => rungFor(n, true))).toEqual(['meaning', 'pick', 'listen', 'type', 'cloze']);
  });
});

describe('normalize and typed answers', () => {
  it('forgives accents, case, punctuation and spacing', () => {
    expect(normalize('  È  così! ')).toBe('e cosi');
    expect(typedRight({ rung: 'type', word: w('perché', 'why') }, 'Perche')).toBe(true);
    expect(typedRight({ rung: 'type', word: w('perché', 'why') }, 'perche no')).toBe(false);
    expect(typedRight({ rung: 'type', word: w('Straße', 'street') }, 'strasse')).toBe(true);
  });
});

describe('makeQuestion', () => {
  it('meaning: four different English choices with the right one at the answer index', () => {
    for (let s = 1; s < 30; s++) {
      const q = makeQuestion({ word: pool[2], rung: 'meaning', pool }, rng(s));
      expect(q.rung).toBe('meaning');
      expect(new Set(q.options).size).toBe(4);
      expect(q.options![q.answer!]).toBe('train');
    }
  });

  it('pick: choices are words in the language, near-misses first, never a same-meaning word', () => {
    const close = [w('treni', 'trains'), w('ferrovia', 'train')];
    for (let s = 1; s < 30; s++) {
      const q = makeQuestion({ word: pool[2], rung: 'pick', pool, close }, rng(s));
      expect(q.options![q.answer!]).toBe('treno');
      expect(q.options).toContain('treni');
      expect(q.options).not.toContain('ferrovia');
    }
  });

  it('cloze: blanks the word in a different sentence', () => {
    const phrases = [
      phrase('a', 'The train is here.', 'Il treno è qui.', ['the', 'train', 'is', 'here']),
      phrase('b', 'I take the train.', 'Prendo il treno.', ['I take', 'the', 'train']),
    ];
    const q = makeQuestion({ word: pool[2], rung: 'cloze', pool, phrases, fromPhraseId: 'a' }, rng(1));
    expect(q.cloze).toEqual({ en: 'I take the train.', before: 'prendo il', after: '' });
  });

  it('steps down when there is not enough material', () => {
    expect(makeQuestion({ word: pool[2], rung: 'cloze', pool, phrases: [] }).rung).toBe('type');
    expect(makeQuestion({ word: pool[2], rung: 'pick', pool: [] }).rung).toBe('type');
    // Listening picks from written words, like "pick", and steps down the same way.
    const heard = makeQuestion({ word: pool[2], rung: 'listen', pool }, rng(3));
    expect(heard.rung).toBe('listen');
    expect(heard.options![heard.answer!]).toBe(pool[2].it);
    expect(makeQuestion({ word: pool[2], rung: 'listen', pool: [] }).rung).toBe('type');
    expect(makeQuestion({ word: pool[2], rung: 'meaning', pool: [] }).rung).toBe('type');
  });
});

describe('questions about expressions', () => {
  const piace = { it: 'piace', en: 'is pleasing' };
  const pool = [piace, { it: 'posto', en: 'place' }, { it: 'questo', en: 'this' }, { it: 'molto', en: 'a lot' }];
  const expression = { it: 'mi piace', en: 'I like', before: 'mi', after: '' };

  it('asks what the whole expression means, not the lone word', () => {
    const q = makeQuestion({ word: piace, rung: 'meaning', pool, expression });
    expect(q.expression).toBe(expression);
    expect(q.options![q.answer!]).toBe('I like');
    expect(q.options).not.toContain('is pleasing');
    const withMi = makeQuestion({ word: piace, rung: 'meaning', pool: [...pool, { it: 'mi', en: 'to me' }], expression });
    expect(withMi.options).not.toContain('to me');
  });

  it('accepts the missing word or the whole expression when typed', () => {
    const q = makeQuestion({ word: piace, rung: 'type', pool, expression });
    expect(typedRight(q, 'piace')).toBe(true);
    expect(typedRight(q, 'Mi piace')).toBe(true);
    expect(typedRight(q, 'mi')).toBe(false);
  });
});

describe('practiceWord', () => {
  const phrases = [
    { id: 'p1', en: 'Hello, thanks.', it: 'Ciao, grazie.', note: '', words: [pool[0], pool[1]] },
    { id: 'p2', en: 'The train.', it: 'Treno.', note: '', words: [pool[2]] },
  ];
  const next = { word: pool[2], phraseId: 'p2' };

  it('prefers a word claimed earlier in the game', () => {
    const got = practiceWord([{ word: pool[1], phraseId: 'p1' }], phrases, () => true, next, rng(1));
    expect(got).toEqual({ word: pool[1], phraseId: 'p1', fresh: false });
  });

  it('falls back to a word answered before, then to the word the sentence is waiting for', () => {
    expect(practiceWord([], phrases, (it) => it === 'ciao', next, rng(1))).toEqual({ word: pool[0], phraseId: 'p1', fresh: false });
    expect(practiceWord([], phrases, () => false, next, rng(1))).toEqual({ ...next, fresh: true });
    expect(practiceWord([], phrases, () => false, null, rng(1))).toBeNull();
  });
});

describe('completes', () => {
  it('places a word as soon as the letters fit only one', () => {
    expect(completes('t', ['un', 'treno', 'per'])).toBe(1);
    expect(completes('Pe', ['un', 'treno', 'per'])).toBe(2);
    expect(completes('x', ['un', 'treno'])).toBeNull();
    expect(completes('', ['un'])).toBeNull();
  });

  it('waits for a space or Enter when one word starts another', () => {
    expect(completes('un', ['una', 'un'])).toBeNull();
    expect(completes('un', ['una', 'un'], true)).toBe(1);
    expect(completes('una', ['una', 'un'])).toBe(0);
  });

  it('treats a repeated word as one', () => {
    expect(completes('l', ['la', 'la', 'di'])).toBe(0);
  });
});

describe('sentenceRight', () => {
  const p = { id: 'p', en: 'Why not?', it: 'Perché no?', note: '', words: [w('perché', 'why'), w('no', 'no')] };
  it('forgives accents, capitals and punctuation', () => {
    expect(sentenceRight(p, ' perche  NO ')).toBe(true);
    expect(sentenceRight(p, 'no perche')).toBe(false);
  });
});

describe('accents', () => {
  it('notices a missing, wrong or extra accent, and nothing else', () => {
    expect(accentSlip('perche', 'perché')).toBe(true);
    expect(accentSlip('perchè', 'perché')).toBe(true);
    expect(accentSlip('è', 'e')).toBe(true);
    expect(accentSlip('Perché!', 'perché')).toBe(false);
    expect(accentSlip('percha', 'perché')).toBe(false);
  });
});

describe('judgeTyped', () => {
  const q = { rung: 'type' as const, word: w('il', 'the'), forms: [w('la', 'the'), w('i', 'the')] };
  it('recognises another form of the word as wrong for this sentence', () => {
    expect(judgeTyped(q, 'La')).toEqual({ right: false, accent: null, form: w('la', 'the') });
    expect(judgeTyped(q, 'il')).toEqual({ right: true, accent: null, form: null });
    expect(judgeTyped(q, 'un')).toEqual({ right: false, accent: null, form: null });
  });
  it('counts a missing accent as right and gives the spelling', () => {
    expect(judgeTyped({ rung: 'type', word: w('città', 'city') }, 'citta')).toEqual({ right: true, accent: 'città', form: null });
  });
});
