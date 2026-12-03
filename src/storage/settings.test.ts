import { describe, expect, it } from 'vitest';
import { defaultSettings, migrateSettings, type Settings } from './settings';

type Stored = Partial<Settings> & { theme?: string; study?: string };
const load = (raw: Stored | null) => migrateSettings(raw, { ...defaultSettings, ...raw } as Settings);

describe('settings from earlier versions', () => {
  it('gives a new player the 1.0 defaults', () => {
    const s = load(null);
    expect(s.mode).toBe('dark');
    expect(s.playStyle).toBe('classic');
  });

  it('turns an old colour scheme into light or dark', () => {
    expect(load({ theme: 'plum' }).mode).toBe('dark');
    expect(load({ theme: 'classic' }).mode).toBe('light');
    expect(load({ theme: 'classic', mode: 'system' }).mode).toBe('system');
  });

  it('keeps Word hunt for players from before Classic chess was the default', () => {
    expect(load({ color: 'b' }).playStyle).toBe('hunt');
    expect(load({ playStyle: 'classic' }).playStyle).toBe('classic');
  });

  it('drops settings that no longer exist', () => {
    const s = load({ theme: 'plum', study: 'chess' }) as Stored;
    expect(s.theme).toBeUndefined();
    expect(s.study).toBeUndefined();
  });

  it('still maps easy, medium and hard to a rating', () => {
    expect(load({ strength: 'hard' }).botElo).toBe(2100);
    expect(load({ strength: 'hard', botElo: 1200 }).botElo).toBe(1200);
  });
});
