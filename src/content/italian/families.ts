import type { FormFamily } from '../types';

/**
 * Words English has one form of and Italian several. When a typed answer is another member of the
 * family, the answer can say which form the sentence needs and why.
 * Checked on 2026-12-03 against the article rules as set out on it.wikipedia ("Articolo");
 * Treccani's grammar pages could not be read automatically.
 */
export const families: FormFamily[] = [
  {
    en: 'the',
    choose: 'It depends on the word that follows: its gender, whether it is plural, and the sound it starts with.',
    forms: [
      { it: 'il', note: 'masculine singular, before most consonants' },
      { it: 'lo', note: 'masculine singular, before s + consonant, z, gn, ps, x or y' },
      { it: "l'", note: 'singular, before a vowel' },
      { it: 'la', note: 'feminine singular' },
      { it: 'i', note: 'masculine plural, before most consonants' },
      { it: 'gli', note: 'masculine plural, before a vowel, s + consonant, z, gn, ps, x or y' },
      { it: 'le', note: 'feminine plural' },
    ],
  },
  {
    en: 'a',
    choose: 'It depends on the gender of the word that follows and the sound it starts with.',
    forms: [
      { it: 'un', note: 'masculine, before a vowel or most consonants' },
      { it: 'uno', note: 'masculine, before s + consonant, z, gn, ps, x or y' },
      { it: 'una', note: 'feminine, before a consonant' },
      { it: "un'", note: 'feminine, before a vowel' },
    ],
  },
];
