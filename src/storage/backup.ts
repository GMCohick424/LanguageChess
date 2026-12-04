/**
 * Progress kept in a file, so it can be moved to another browser or device, or kept safe before
 * clearing the browser. Everything the app saves goes in, except the owner's dev settings and a
 * test account's set-aside data.
 */
export interface Backup {
  app: 'LanguageChess';
  format: 1;
  version: string;
  savedAt: string;
  /** localStorage key → the text stored under it. */
  data: Record<string, string>;
}

const PREFIX = 'languagechess.';
const LEFT_OUT = new Set(['languagechess.dev.v1', 'languagechess.simulate.backup.v1']);

const keep = (key: string) => key.startsWith(PREFIX) && !LEFT_OUT.has(key);

export function makeBackup(version: string, when: Date = new Date()): Backup {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && keep(key)) data[key] = localStorage.getItem(key) ?? '';
  }
  return { app: 'LanguageChess', format: 1, version, savedAt: when.toISOString(), data };
}

/** A backup file read back, or a plain reason it cannot be used. */
export function readBackup(text: string): { backup: Backup } | { error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { error: 'This file is not a LanguageChess backup (it could not be read).' };
  }
  const b = raw as Partial<Backup>;
  if (!b || b.app !== 'LanguageChess' || b.format !== 1 || typeof b.data !== 'object' || b.data === null)
    return { error: 'This file is not a LanguageChess backup.' };
  const data: Record<string, string> = {};
  for (const [k, v] of Object.entries(b.data)) if (keep(k) && typeof v === 'string') data[k] = v;
  return { backup: { app: 'LanguageChess', format: 1, version: String(b.version ?? ''), savedAt: String(b.savedAt ?? ''), data } };
}

/** How many words the backup's Italian and other-language progress counts as learned. */
export function wordsIn(backup: Backup): number {
  try {
    const progress = JSON.parse(backup.data['languagechess.progress.v1'] ?? '{}') as { words?: Record<string, { correct?: number }> };
    return Object.values(progress.words ?? {}).filter((w) => (w.correct ?? 0) > 0).length;
  } catch {
    return 0;
  }
}

/** Replace what this browser has saved with the backup. The page should be reloaded after. */
export function restoreBackup(backup: Backup) {
  const old: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && keep(key)) old.push(key);
  }
  for (const key of old) localStorage.removeItem(key);
  for (const [key, value] of Object.entries(backup.data)) localStorage.setItem(key, value);
}
