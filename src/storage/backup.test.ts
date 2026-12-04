import { beforeEach, describe, expect, it } from 'vitest';
import { makeBackup, readBackup, restoreBackup, wordsIn } from './backup';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  globalThis.localStorage = {
    get length() {
      return store.size;
    },
    key: (i: number) => [...store.keys()][i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  } as Storage;
});

describe('progress backup', () => {
  it('takes every saved key but the dev ones, and puts them back', () => {
    store.set('languagechess.progress.v1', JSON.stringify({ words: { ciao: { seen: 2, correct: 1 }, mai: { seen: 1, correct: 0 } }, mastered: {} }));
    store.set('languagechess.settings.v1', '{"motion":"off"}');
    store.set('languagechess.dev.v1', '{"depth":9}');
    store.set('something.else', 'x');
    const backup = makeBackup('1.0.21-alpha', new Date('2026-12-04T12:00:00Z'));
    expect(Object.keys(backup.data).sort()).toEqual(['languagechess.progress.v1', 'languagechess.settings.v1']);
    expect(wordsIn(backup)).toBe(1);

    const read = readBackup(JSON.stringify(backup));
    if (!('backup' in read)) throw new Error(read.error);
    store.clear();
    store.set('languagechess.mistakes.v1', '[]');
    store.set('languagechess.dev.v1', '{"depth":9}');
    restoreBackup(read.backup);
    expect(store.get('languagechess.settings.v1')).toBe('{"motion":"off"}');
    // What the backup did not have is cleared; dev settings stay.
    expect(store.has('languagechess.mistakes.v1')).toBe(false);
    expect(store.get('languagechess.dev.v1')).toBe('{"depth":9}');
  });

  it('turns away a file that is not a backup, and keys that are not the app’s', () => {
    expect('error' in readBackup('not json')).toBe(true);
    expect('error' in readBackup('{"app":"Other","format":1,"data":{}}')).toBe(true);
    const read = readBackup(JSON.stringify({ app: 'LanguageChess', format: 1, data: { 'evil.key': 'x', 'languagechess.points.v1': '{}' } }));
    expect('backup' in read && Object.keys(read.backup.data)).toEqual(['languagechess.points.v1']);
  });
});
