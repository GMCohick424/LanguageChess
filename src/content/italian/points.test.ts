import { describe, expect, it } from 'vitest';
import { LANGUAGES, pointsFor, wordForWord } from '../languages';
import { italianPoints } from './points';

const italian = LANGUAGES[0];
const phrase = (id: string) => italian.categories.flatMap((c) => c.phrases).find((p) => p.id === id)!;
const ids = (id: string) => pointsFor(italian, phrase(id)).map((p) => p.id);

describe('Italian grammar notes', () => {
  it('finds "the my" and the two-word past in "Ho perso il mio passaporto"', () => {
    expect(ids('tr-6')).toEqual(expect.arrayContaining(['it-article-possessive', 'it-past-have', 'it-no-subject']));
    expect(wordForWord(phrase('tr-6')).join(' ')).toBe('I have lost the my passport');
  });

  it('treats one relative as the exception, and several as the rule', () => {
    expect(ids('fa-1')).toContain('it-possessive-relative');
    expect(ids('fa-1')).not.toContain('it-article-possessive');
    expect(ids('fa-4')).toContain('it-article-possessive');
  });

  it('does not call "ho una prenotazione" a past tense', () => {
    expect(ids('tr-4')).not.toContain('it-past-have');
    expect(ids('he-10')).toContain('it-past-have');
  });

  it('finds having hunger, having years, pleasing, and the polite you', () => {
    expect(ids('fo-11')).toContain('it-have-states');
    expect(ids('fa-9')).toContain('it-age');
    expect(ids('cs-9')).toContain('it-piacere');
    expect(ids('tr-10')).toEqual(expect.arrayContaining(['it-polite-you', 'it-pronoun-before-verb']));
  });

  it('gives every note a unique id, a short body, and at least one sentence that shows it', () => {
    const all = italian.categories.flatMap((c) => c.phrases);
    expect(new Set(italianPoints.map((p) => p.id)).size).toBe(italianPoints.length);
    for (const p of italianPoints) {
      expect(p.body.length, p.id).toBeLessThan(220);
      expect(all.some((ph) => pointsFor(italian, ph).includes(p)), p.id).toBe(true);
    }
  });

  it('explains the order of an exclamation, a describing word and a question', () => {
    expect(ids('cs-3')).toContain('it-che-exclamation');
    expect(ids('pe-5')).not.toContain('it-che-exclamation');
    expect(ids('fo-5')).toContain('it-adjective-after');
    expect(ids('tr-3')).toContain('it-question-order');
    expect(ids('we-2')).not.toContain('it-question-order');
  });

  it('finds the later-level differences: comparisons, ne, double negatives, the subjunctive, the passive', () => {
    expect(ids('cmp-1')).toContain('it-than-di');
    expect(ids('ne-5')).toEqual(expect.arrayContaining(['it-ne-kept', 'it-double-negative']));
    expect(ids('cg-3')).toEqual(expect.arrayContaining(['it-subjunctive', 'it-want-that']));
    expect(ids('pa-4')).toContain('it-passive-comes-goes');
    expect(ids('tp-1')).toContain('it-be-past');
    expect(ids('ip-3')).toContain('it-order-glued');
  });

  it('keeps the later-level notes off sentences that only look similar', () => {
    expect(ids('tp-1')).not.toContain('it-gerund-by'); // "quando" ends in -ando
    expect(ids('env-3')).not.toContain('it-gerund-by'); // sta cambiando is the progressive
    expect(ids('cb-5')).not.toContain('it-ne-kept'); // me ne vado
    expect(ids('tr-3')).not.toContain('it-chi-whoever');
  });

  it('never shows more than four notes on one sentence', () => {
    for (const ph of italian.categories.flatMap((c) => c.phrases)) expect(pointsFor(italian, ph).length, ph.id).toBeLessThanOrEqual(4);
  });
});
