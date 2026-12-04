import { categories as italianCategories, curriculum as italianCurriculum, families as italianFamilies, placement as italianPlacement, lexicon as italianLexicon, wordInfo as italianWordInfo } from './italian';
import { frenchCategories, frenchLexicon } from './french';
import { germanCategories, germanLexicon } from './german';
import { spanishCategories, spanishLexicon } from './spanish';
import { italianPoints } from './italian/points';
import { italianExpressions } from './italian/expressions';
import type { Curriculum } from './levels';
import type { Category, Expression, FormFamily, GrammarPoint, Lexicon, Phrase, Word, WordInfo } from './types';

export type LanguageId = 'it' | 'es' | 'fr' | 'de';

export interface Language {
  id: LanguageId;
  /** English name, used in sentences such as "Say this in Italian". */
  name: string;
  /** The language's name for itself. */
  native: string;
  flag: string;
  /** Voice to use for speech, as a BCP 47 tag. */
  speech: string;
  /** A starter set: fewer subjects, no grammar facts, and no sentence-building modes yet. */
  beta: boolean;
  /** The content has not been checked against a dictionary yet. */
  unverified?: boolean;
  categories: Category[];
  lexicon: Lexicon;
  /** Part of speech and features, where they have been written. */
  wordInfo: (phraseId: string, word: string) => WordInfo | undefined;
  /** Notes on what differs from English, where they have been written. */
  points?: GrammarPoint[];
  /** Words that are asked about together, where they have been written. */
  expressions?: Expression[];
  /** What belongs at each CEFR level, where it has been written. */
  curriculum?: Curriculum;
  /** English words with several forms in this language, where they have been written. */
  families?: FormFamily[];
  /** Dictionary page for a word. */
  lookupUrl: (word: string) => string;
  /** Free build, time trial and daily puzzle exist for this language. */
  sentenceModes: boolean;
}

// Drop an attached article or pronoun (l'albergo → albergo, j'ai → ai) so the dictionary finds the headword.
const head = (word: string) => encodeURIComponent(word.replace(/^(l'|un'|d'|j'|m'|s'|c'|n')/i, '').trim());

/** Subjects with their level and description added, in the order the placement lists them. */
function placed(categories: Category[], placement: Record<string, Partial<Category>>): Category[] {
  const order = Object.keys(placement);
  const rank = (c: Category) => (order.includes(c.id) ? order.indexOf(c.id) : order.length);
  return categories.map((c) => ({ ...c, ...placement[c.id] })).sort((x, y) => rank(x) - rank(y));
}

/** The starter languages have two beginner subjects each and no level plan yet. */
const starterSet = (c: Category, i: number): Category => ({ ...c, level: 'A1', starter: i === 0 });

export const LANGUAGES: Language[] = [
  {
    id: 'it',
    name: 'Italian',
    native: 'Italiano',
    flag: '🇮🇹',
    speech: 'it-IT',
    beta: false,
    categories: placed(italianCategories, italianPlacement),
    curriculum: italianCurriculum,
    lexicon: italianLexicon,
    wordInfo: italianWordInfo,
    points: italianPoints,
    expressions: italianExpressions,
    families: italianFamilies,
    lookupUrl: (w) => `https://www.wordreference.com/iten/${head(w)}`,
    sentenceModes: true,
  },
  {
    id: 'es',
    name: 'Spanish',
    native: 'Español',
    flag: '🇪🇸',
    speech: 'es-ES',
    beta: true,
    categories: spanishCategories.map(starterSet),
    lexicon: spanishLexicon,
    wordInfo: () => undefined,
    lookupUrl: (w) => `https://www.wordreference.com/es/en/translation.asp?spen=${head(w)}`,
    sentenceModes: false,
  },
  {
    id: 'fr',
    name: 'French',
    native: 'Français',
    flag: '🇫🇷',
    speech: 'fr-FR',
    beta: true,
    categories: frenchCategories.map(starterSet),
    lexicon: frenchLexicon,
    wordInfo: () => undefined,
    lookupUrl: (w) => `https://www.wordreference.com/fren/${head(w)}`,
    sentenceModes: false,
  },
  {
    id: 'de',
    name: 'German',
    native: 'Deutsch',
    flag: '🇩🇪',
    speech: 'de-DE',
    beta: true,
    unverified: true,
    categories: germanCategories.map(starterSet),
    lexicon: germanLexicon,
    wordInfo: () => undefined,
    lookupUrl: (w) => `https://www.wordreference.com/deen/${encodeURIComponent(w)}`,
    sentenceModes: false,
  },
];

export function getLanguage(id: string | undefined): Language {
  return LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0];
}

/** Which language a subject belongs to. */
export function languageOf(categoryId: string): Language {
  return LANGUAGES.find((l) => l.categories.some((c) => c.id === categoryId)) ?? LANGUAGES[0];
}

/**
 * The key a word is stored under for progress and review. Italian keeps bare words so earlier
 * progress still counts; other languages are prefixed so "la" in Spanish and "la" in French differ.
 */
export const wordKey = (language: LanguageId, word: string) => (language === 'it' ? word : `${language}:${word}`);

const plainWords = (phrase: Phrase) => phrase.words.map((w) => w.it.toLowerCase().replace(/[.,!?;:]/g, ''));

/** The notes a sentence shows, most specific first. */
export function pointsFor(language: Language, phrase: Phrase): GrammarPoint[] {
  const words = plainWords(phrase);
  return (language.points ?? []).filter((p) => p.test(words, phrase));
}

/** The sentence one word at a time, in English: "I have · lost · the · my · passport". */
export const wordForWord = (phrase: Phrase) => phrase.words.map((w) => w.en);

/** An expression as it sits in one sentence: its words there, its meaning, and what surrounds one word of it. */
export interface ExpressionIn {
  it: string;
  en: string;
  /** The expression's other words before and after the word asked about. */
  before: string;
  after: string;
}

/** The expression a word belongs to in a sentence, if it belongs to one. The longest match wins. */
export function expressionOf(language: Language, phrase: Phrase | undefined, word: string): ExpressionIn | undefined {
  if (!phrase) return undefined;
  const words = plainWords(phrase);
  const at = phrase.words.findIndex((w) => w.it === word);
  if (at < 0) return undefined;
  let found: { start: number; e: Expression } | undefined;
  for (const e of language.expressions ?? []) {
    for (let start = Math.max(0, at - e.words.length + 1); start <= at; start++) {
      if (e.words.every((x, i) => words[start + i] === x) && (!found || e.words.length > found.e.words.length)) found = { start, e };
    }
  }
  if (!found) return undefined;
  const { start, e } = found;
  const part = (from: number, to: number) => phrase.words.slice(from, to).map((w) => w.it).join(' ');
  return { it: part(start, start + e.words.length), en: e.en, before: part(start, at), after: part(at + 1, start + e.words.length) };
}

const sameWord = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The family a word belongs to (il is one of the words for "the"), if one has been written. */
export function familyOf(language: Language, word: Word): FormFamily | undefined {
  return language.families?.find((f) => sameWord(f.en, word.en) && f.forms.some((x) => sameWord(x.it, word.it)));
}

/**
 * Other words a learner could fairly give for this one: the rest of its family, its other forms
 * and close words from the lexicon, and any word elsewhere in the language with the same meaning.
 */
export function otherForms(language: Language, phraseId: string, word: Word): Word[] {
  const entry = language.lexicon[`${phraseId}:${word.it}`] ?? language.lexicon[word.it] ?? {};
  const family = familyOf(language, word)?.forms.map((f) => ({ it: f.it, en: word.en })) ?? [];
  const same = language.categories.flatMap((c) => c.phrases.flatMap((p) => p.words)).filter((w) => sameWord(w.en, word.en));
  const all = [...family, ...(entry.forms ?? []), ...(entry.syn ?? []), ...same];
  return [...new Map(all.filter((w) => !sameWord(w.it, word.it)).map((w) => [w.it.toLowerCase(), w])).values()];
}
