import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../../content/languages';
import type { Cefr } from '../../content/types';
import { placedAt, placementLevels, placementQuestions } from './levelCheck';

const it_ = LANGUAGES[0];
const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

describe('placement check', () => {
  it('asks about sentences of the level, with four different meanings', () => {
    expect(placementLevels(it_)).toEqual(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
    for (const level of placementLevels(it_)) {
      const qs = placementQuestions(it_, level, rng(7));
      expect(qs).toHaveLength(2);
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.options[q.answer]).toBe(q.phrase.en);
        const subject = it_.categories.find((c) => c.phrases.includes(q.phrase))!;
        expect(subject.level ?? 'A1').toBe(level);
      }
    }
  });

  it('stops at the first level with a wrong answer', () => {
    const levels = placementLevels(it_);
    const right = (level: Cefr) => [{ level, right: true }, { level, right: true }];
    expect(placedAt([], levels)).toBeNull();
    expect(placedAt([{ level: 'A1' as Cefr, right: true }], levels)).toBeNull();
    expect(placedAt([{ level: 'A1' as Cefr, right: false }], levels)).toBe('A1');
    expect(placedAt([...right('A1'), ...right('A2'), { level: 'B1' as Cefr, right: true }, { level: 'B1' as Cefr, right: false }], levels)).toBe('B1');
    expect(placedAt([...right('A1'), ...right('A2')], levels)).toBeNull();
    expect(placedAt(levels.flatMap((l) => right(l)), levels)).toBe('C2');
    // A language with one level places there at once after its two questions.
    expect(placedAt(right('A1'), ['A1'])).toBe('A1');
  });
});
