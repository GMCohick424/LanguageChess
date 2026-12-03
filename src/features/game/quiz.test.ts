import { describe, expect, it } from 'vitest';
import { phrase, type Word } from '../../content/types';
import { seededRng } from '../modes/daily';
import { makeQuestion, normalize, rungFor, typedRight } from './quiz';

const w = (it: string, en: string): Word => ({ it, en });
const pool = [w('ciao', 'hello'), w('grazie', 'thanks'), w('treno', 'train'), w('acqua', 'water'), w('pane', 'bread')];
const rng = (n: number) => seededRng(String(n));

describe('rungFor', () => {
  it('climbs with correct answers', () => {
    expect([0, 1, 2, 3, 4, 9].map(rungFor)).toEqual(['meaning', 'pick', 'type', 'type', 'cloze', 'cloze']);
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
    expect(makeQuestion({ word: pool[2], rung: 'meaning', pool: [] }).rung).toBe('type');
  });
});
