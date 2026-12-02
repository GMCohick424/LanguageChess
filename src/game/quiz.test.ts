import { describe, expect, it } from 'vitest';
import type { Word } from '../data/types';
import { seededRng } from './daily';
import { makeQuestion } from './quiz';

const w = (it: string, en: string): Word => ({ it, en });
const pool = [w('ciao', 'hello'), w('grazie', 'thanks'), w('treno', 'train'), w('acqua', 'water'), w('pane', 'bread')];

describe('makeQuestion', () => {
  it('asks about a word already earned when there is one', () => {
    for (let seed = 1; seed < 30; seed++) {
      const q = makeQuestion([pool[2]], pool, seededRng(String(seed)))!;
      expect(q.word.it).toBe('treno');
      expect(q.seen).toBe(true);
    }
  });

  it('falls back to the subject when nothing is earned yet', () => {
    const q = makeQuestion([], pool, seededRng(String(3)))!;
    expect(pool).toContain(q.word);
    expect(q.seen).toBe(false);
  });

  it('offers four different meanings with the right one at the answer index', () => {
    for (let seed = 1; seed < 30; seed++) {
      const q = makeQuestion([], pool, seededRng(String(seed)))!;
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answer]).toBe(q.word.en);
    }
  });

  it('never offers a second word with the same meaning as a wrong answer', () => {
    const q = makeQuestion([w('salve', 'hello')], pool, seededRng(String(5)))!;
    expect(q.options.filter((o) => o === 'hello')).toHaveLength(1);
  });

  it('gives up when there is nothing to ask or nothing wrong to offer', () => {
    expect(makeQuestion([], [])).toBeNull();
    expect(makeQuestion([w('ciao', 'hello')], [])).toBeNull();
  });
});
