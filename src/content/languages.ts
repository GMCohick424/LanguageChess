import { categories as italianCategories, lexicon as italianLexicon, wordInfo as italianWordInfo } from './italian';
import { frenchCategories, frenchLexicon } from './french';
import { germanCategories, germanLexicon } from './german';
import { spanishCategories, spanishLexicon } from './spanish';
import { italianPoints } from './italian/points';
import type { Category, GrammarPoint, Lexicon, Phrase, WordInfo } from './types';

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
  /** Dictionary page for a word. */
  lookupUrl: (word: string) => string;
  /** Free build, time trial and daily puzzle exist for this language. */
  sentenceModes: boolean;
}

// Drop an attached article or pronoun (l'albergo → albergo, j'ai → ai) so the dictionary finds the headword.
const head = (word: string) => encodeURIComponent(word.replace(/^(l'|un'|d'|j'|m'|s'|c'|n')/i, '').trim());

export const LANGUAGES: Language[] = [
  {
    id: 'it',
    name: 'Italian',
    native: 'Italiano',
    flag: '🇮🇹',
    speech: 'it-IT',
    beta: false,
    categories: italianCategories,
    lexicon: italianLexicon,
    wordInfo: italianWordInfo,
    points: italianPoints,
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
    categories: spanishCategories,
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
    categories: frenchCategories,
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
    categories: germanCategories,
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

/** The notes a sentence shows, most specific first. */
export function pointsFor(language: Language, phrase: Phrase): GrammarPoint[] {
  const words = phrase.words.map((w) => w.it.toLowerCase().replace(/[.,!?;:]/g, ''));
  return (language.points ?? []).filter((p) => p.test(words));
}

/** The sentence one word at a time, in English: "I have · lost · the · my · passport". */
export const wordForWord = (phrase: Phrase) => phrase.words.map((w) => w.en);
