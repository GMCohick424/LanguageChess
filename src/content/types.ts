export interface Word {
  /** Italian word as shown on the board (lower-case, no punctuation). */
  it: string;
  /** Literal English gloss for this word. */
  en: string;
}

export interface Phrase {
  id: string;
  /** English prompt shown to the player. */
  en: string;
  /** Full Italian sentence with punctuation, used for display and speech. */
  it: string;
  words: Word[];
  /** Short explanation of the grammar or usage. */
  note: string;
  /** Open slots: word index → other words that are equally right there. The English then has "___". */
  open?: Record<number, Word[]>;
  /** Moments in a game this phrase suits. */
  when?: Tag[];
}

export type Tag = 'check' | 'capture' | 'castle' | 'winning' | 'losing' | 'opening' | 'endgame';

/** Part of speech and grammatical features of a word. */
export interface WordInfo {
  pos: string;
  detail?: string;
}

/** One English word that the language has several forms of (the: il, lo, la, i, gli, le). */
export interface FormFamily {
  /** The English word, as the glosses write it. */
  en: string;
  /** One line on what decides the form. */
  choose: string;
  forms: { it: string; note: string }[];
}

export interface WordEntry {
  /** Close words: put on other good moves, and count as found. */
  syn?: Word[];
  /** Opposites: put on weak moves. */
  ant?: Word[];
  /** Wrong forms of the same word (other person, other tense): near-misses on so-so moves. */
  forms?: Word[];
  /** Other words that fit an open slot: all fully correct, put on the other good moves. */
  options?: Word[];
}

/** Keyed by the Italian word, or by "phraseId:word" for one phrase only. */
export type Lexicon = Record<string, WordEntry>;

/** The six levels of the Common European Framework of Reference for Languages. */
export type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface Category {
  id: string;
  name: string;
  description: string;
  /** Where the subject sits on the CEFR scale (A1 to C2). See content/levels.ts for the sources. */
  level?: Cefr;
  /** One of the first subjects a new player should meet. */
  starter?: boolean;
  /** What the player will be able to do after it: one sentence, shown on the subject's card. */
  outcome?: string;
  /** Short labels for what it covers: "greetings", "numbers", "-are verbs". */
  covers?: string[];
  /** Everyday subject, or a grammar point / tense. */
  group?: 'topic' | 'grammar';
  /** How to remember this grammar point. */
  tip?: string;
  phrases: Phrase[];
}

/**
 * Build a phrase from a full Italian sentence and one English gloss per word.
 * Words are the sentence split on spaces, lower-cased, punctuation removed.
 */
export function phrase(
  id: string,
  en: string,
  it: string,
  glosses: string[],
  note = '',
  open?: Record<number, [string, string][]>,
  /** Keep capital letters (for German nouns); only the sentence's first word is lower-cased. */
  keepCase = false,
): Phrase {
  const tokens = it
    .split(/\s+/)
    .map((t) => t.replace(/[.,!?¿¡«»]/g, ''))
    .filter(Boolean)
    .map((t, i) => (keepCase && i > 0 ? t : t.toLowerCase()));
  if (tokens.length !== glosses.length) {
    throw new Error(`Phrase ${id}: ${tokens.length} words but ${glosses.length} glosses`);
  }
  const result: Phrase = { id, en, it, note, words: tokens.map((t, i) => ({ it: t, en: glosses[i] })) };
  if (open) {
    result.open = {};
    for (const [index, alts] of Object.entries(open)) {
      result.open[Number(index)] = alts.map(([w, e]) => ({ it: w.toLowerCase(), en: e }));
    }
  }
  return result;
}

/** Something about the language that surprises an English speaker, tied to the sentences that show it. */
export interface GrammarPoint {
  id: string;
  /** A few words, shown as the heading and on the folded chip. */
  title: string;
  /** The words in the language that show it. */
  example: string;
  /** One or two short sentences, with the literal English in quotes. */
  body: string;
  /** About the order of the words: opened again whenever a rebuilt sentence comes out in the wrong order. */
  order?: boolean;
  /** Whether a sentence shows this point. Gets the sentence's words in lower case, and the sentence. */
  test: (words: string[], phrase: Phrase) => boolean;
}

/** Words that only make sense together, with what they mean as a whole. */
export interface Expression {
  /** The words, lower case, in order and side by side. */
  words: string[];
  en: string;
}
