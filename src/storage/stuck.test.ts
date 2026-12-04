import { beforeEach, describe, expect, it } from 'vitest';
import { STUCK_AFTER, recordSentenceTry, recordWordTry, sentenceMisses, wordMisses } from './stuck';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  } as Storage;
});

describe('stuck words and sentences', () => {
  it('counts misses in a row and clears on a right answer', () => {
    expect(wordMisses('ciao')).toBe(0);
    recordWordTry('ciao', false);
    recordWordTry('ciao', false);
    expect(wordMisses('ciao')).toBe(STUCK_AFTER);
    expect(wordMisses('es:hola')).toBe(0);
    recordWordTry('ciao', true);
    expect(wordMisses('ciao')).toBe(0);
  });

  it('keeps sentences apart from words', () => {
    recordSentenceTry('it:tr-1', false);
    expect(sentenceMisses('it:tr-1')).toBe(1);
    expect(wordMisses('it:tr-1')).toBe(0);
    recordSentenceTry('it:tr-1', true);
    expect(sentenceMisses('it:tr-1')).toBe(0);
  });
});
