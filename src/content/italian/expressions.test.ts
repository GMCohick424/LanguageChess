import { describe, expect, it } from 'vitest';
import { LANGUAGES, expressionOf } from '../languages';
import { italianExpressions } from './expressions';

const italian = LANGUAGES[0];
const all = italian.categories.flatMap((c) => c.phrases);

describe('Italian expressions', () => {
  it('every expression is found in at least one sentence', () => {
    const unused = italianExpressions.filter(
      (e) => !all.some((p) => p.words.some((w) => expressionOf(italian, p, w.it)?.en === e.en)),
    );
    expect(unused.map((e) => e.words.join(' '))).toEqual([]);
  });

  it('asks about "mi piace" as a whole, from either word', () => {
    const p = all.find((x) => x.id === 'cs-9')!;
    expect(expressionOf(italian, p, 'piace')).toMatchObject({ it: 'mi piace', en: 'I like', before: 'mi', after: '' });
    expect(expressionOf(italian, p, 'mi')?.after).toBe('piace');
    expect(expressionOf(italian, p, 'posto')).toBeUndefined();
  });
});
