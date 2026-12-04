import { read, write } from './store';

/**
 * Words and sentences the player keeps getting wrong: how many times in a row each was missed.
 * A right answer clears the count. Words are keyed as in progress ("ciao", "es:hola"); sentences
 * as "language:phrase id".
 */
interface Stuck {
  words: Record<string, number>;
  sentences: Record<string, number>;
}

const KEY = 'languagechess.stuck.v1';
/** Missed this many times in a row, the word or sentence is taught before it is asked again. */
export const STUCK_AFTER = 2;

const load = () => read<Stuck>(KEY, { words: {}, sentences: {} });

function record(kind: keyof Stuck, key: string, right: boolean) {
  const s = load();
  const next = { ...s[kind] };
  if (right) delete next[key];
  else next[key] = (next[key] ?? 0) + 1;
  write(KEY, { ...s, [kind]: next });
}

export const recordWordTry = (key: string, right: boolean) => record('words', key, right);
export const recordSentenceTry = (key: string, right: boolean) => record('sentences', key, right);
export const wordMisses = (key: string): number => load().words[key] ?? 0;
export const sentenceMisses = (key: string): number => load().sentences[key] ?? 0;
