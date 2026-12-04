import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../content/languages';
import { accountData } from './simulate';
import { dueWords } from './progress';

describe('test accounts', () => {
  const italian = LANGUAGES[0];

  it('gives a new player nothing', () => {
    const { progress, seen, right } = accountData('new');
    expect(progress).toEqual({ words: {}, mastered: {} });
    expect(seen).toEqual([]);
    expect(right).toEqual({});
  });

  it('finishes only the starter subjects', () => {
    const { progress, seen } = accountData('starters');
    const starters = italian.categories.filter((c) => c.starter);
    expect(starters.length).toBeGreaterThan(0);
    for (const c of italian.categories) expect(Boolean(progress.mastered[c.id]), c.id).toBe(Boolean(c.starter));
    expect(seen).toEqual([]);
  });

  it('finishes every sentence of every subject, meets every note, and leaves some words due', () => {
    const { progress, seen, right } = accountData('full', new Date(2026, 11, 4));
    for (const language of LANGUAGES)
      for (const c of language.categories) {
        expect(progress.mastered[c.id], c.id).toEqual(c.phrases.map((p) => p.id));
        for (const p of c.phrases) expect(right[`${language.id}:${p.id}`]).toBe(1);
      }
    expect(seen).toEqual(expect.arrayContaining((italian.points ?? []).map((p) => p.id)));
    const due = dueWords(progress, new Date(2026, 11, 4)).length;
    expect(due).toBeGreaterThan(0);
    expect(due).toBeLessThan(Object.keys(progress.words).length / 5);
  });
});
