import type { FormFamily } from '../types';

/**
 * Words English has one form of and Italian several. When a typed answer is another member of the
 * family, the answer can say which form the sentence needs and why.
 * Written from general knowledge; not yet checked against a grammar reference.
 */
export const families: FormFamily[] = [
  {
    en: 'the',
    choose: 'It depends on the word that follows: its gender, whether it is plural, and the sound it starts with.',
    forms: [
      { it: 'il', note: 'masculine singular' },
      { it: 'lo', note: 'masculine singular, before s + consonant, z, gn or ps' },
      { it: "l'", note: 'singular, before a vowel' },
      { it: 'la', note: 'feminine singular' },
      { it: 'i', note: 'masculine plural' },
      { it: 'gli', note: 'masculine plural, before a vowel, s + consonant or z' },
      { it: 'le', note: 'feminine plural' },
    ],
  },
  {
    en: 'a',
    choose: 'It depends on the gender of the word that follows and the sound it starts with.',
    forms: [
      { it: 'un', note: 'masculine' },
      { it: 'uno', note: 'masculine, before s + consonant, z, gn or ps' },
      { it: 'una', note: 'feminine' },
      { it: "un'", note: 'feminine, before a vowel' },
    ],
  },
];
