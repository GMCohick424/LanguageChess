import { LANGUAGES, wordKey } from '../content/languages';
import { dayKey, type Progress } from './progress';
import { read, write } from './store';

/**
 * Test accounts for dev mode: replace the saved progress with a made-up one, to see how the app
 * looks for a new player, one who has finished the starters, or one who has finished everything.
 * The real progress is copied aside first and can be put back.
 */

// The game in progress is set aside too: it belongs to the real progress.
const KEYS = ['languagechess.progress.v1', 'languagechess.points.v1', 'languagechess.rebuilds.v1', 'languagechess.game.v1'] as const;
const BACKUP_KEY = 'languagechess.simulate.backup.v1';

export type TestAccount = 'new' | 'starters' | 'full';

interface Backup {
  account: TestAccount;
  /** Raw saved text of each key, or null where nothing was saved. */
  saved: Record<string, string | null>;
}

/** Which test account is in use, or null when the real progress is. */
export const simulated = (): TestAccount | null => read<Partial<Backup>>(BACKUP_KEY, {}).account ?? null;

/** The progress a test account would have. Pure, so it can be tested. */
export function accountData(account: TestAccount, today: Date = new Date()) {
  const progress: Progress = { words: {}, mastered: {} };
  const seen: string[] = [];
  const right: Record<string, number> = {};
  if (account !== 'new') {
    for (const language of LANGUAGES) {
      const done = language.categories.filter((c) => account === 'full' || c.starter);
      let n = 0;
      for (const c of done) {
        progress.mastered[c.id] = c.phrases.map((p) => p.id);
        for (const p of c.phrases) {
          right[`${language.id}:${p.id}`] = 1;
          for (const w of p.words) {
            const key = wordKey(language.id, w.it);
            if (progress.words[key]) continue;
            // Every tenth word is due today, so the Review page has something to show.
            const interval = n++ % 10 === 0 ? 0 : 8;
            progress.words[key] = { seen: 3, correct: 3, interval, due: dayKey(today, interval) };
          }
        }
      }
      if (account === 'full') seen.push(...(language.points ?? []).map((p) => p.id));
    }
  }
  return { progress, seen, right };
}

/** Switch to a test account, keeping the real progress aside the first time. */
export function switchTestAccount(account: TestAccount) {
  try {
    const existing = read<Partial<Backup>>(BACKUP_KEY, {});
    const saved = existing.saved ?? Object.fromEntries(KEYS.map((k) => [k, localStorage.getItem(k)]));
    write(BACKUP_KEY, { account, saved } satisfies Backup);
    const data = accountData(account);
    write(KEYS[0], data.progress);
    write(KEYS[1], { seen: data.seen });
    write(KEYS[2], { right: data.right });
    localStorage.removeItem(KEYS[3]);
  } catch {
    // Storage unavailable: nothing to simulate.
  }
}

/** Put the real progress back. */
export function restoreRealProgress() {
  try {
    const { saved } = read<Partial<Backup>>(BACKUP_KEY, {});
    if (!saved) return;
    for (const k of KEYS) {
      const text = saved[k];
      if (text === null || text === undefined) localStorage.removeItem(k);
      else localStorage.setItem(k, text);
    }
    localStorage.removeItem(BACKUP_KEY);
  } catch {
    // Storage unavailable.
  }
}
