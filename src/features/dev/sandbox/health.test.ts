import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../../../content/languages';
import { contentHealth } from './health';

describe('content health report', () => {
  const h = contentHealth(LANGUAGES[0]);

  it('lists the six-sentence subjects as short and the unwritten grammar points as unlinked', () => {
    expect(h.short.map((s) => s.name)).toContain('Comparing things');
    expect(h.short.every((s) => s.count < 8)).toBe(true);
    expect(h.unlinked.some((u) => u.level === 'A1')).toBe(true);
    expect(h.unlinked.some((u) => u.level === 'B1')).toBe(false);
  });

  it('finds no missing explanations, levels, word facts or repeated sentences in Italian', () => {
    expect(h.noExplanation).toEqual([]);
    expect(h.noLevel).toEqual([]);
    expect(h.noWordInfo).toEqual([]);
    expect(h.duplicates).toEqual([]);
  });

  it('reports for a starter language without word facts or notes', () => {
    const es = contentHealth(LANGUAGES[1]);
    expect(es.noWordInfo).toEqual([]);
    expect(es.noNote).toEqual([]);
  });
});
