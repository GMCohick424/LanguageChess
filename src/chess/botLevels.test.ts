import { describe, expect, it } from 'vitest';
import { slipChance } from './stockfish';
import { BOT_LEVELS, FULL_STRENGTH_ELO, botLevel, strengthFor } from './botLevels';
import { defaultSettings } from '../storage/settings';

describe('bot levels', () => {
  it('rise in rating, with distinct names', () => {
    const elos = BOT_LEVELS.map((l) => l.elo);
    expect(elos).toEqual([...elos].sort((a, b) => a - b));
    expect(new Set(BOT_LEVELS.map((l) => l.name)).size).toBe(BOT_LEVELS.length);
  });

  it('use the published names at the published ratings', () => {
    expect(botLevel(2100).name).toBe('Expert'); // US Chess Expert: 2000–2199
    expect(botLevel(2300).name).toBe('Master'); // US Chess National Master 2200+, FIDE Master 2300
    expect(botLevel(2450).name).toBe('International Master'); // FIDE: 2400
    expect(botLevel(2600).name).toBe('Grandmaster'); // FIDE: 2500
    expect(botLevel(FULL_STRENGTH_ELO).name).toBe('Full engine');
  });

  it('finds the nearest level for any rating, and the default is one of them', () => {
    expect(botLevel(0).elo).toBe(400);
    expect(botLevel(1490).elo).toBe(1500);
    expect(botLevel(9999).elo).toBe(FULL_STRENGTH_ELO);
    expect(BOT_LEVELS.map((l) => l.elo)).toContain(defaultSettings.botElo);
  });

  it('maps ratings back to the three fixed strengths', () => {
    expect([400, 1199, 1200, 1899, 1900].map(strengthFor)).toEqual(['easy', 'easy', 'medium', 'medium', 'hard']);
  });

  it('plays random moves only below the engine floor, more often the lower the rating', () => {
    expect(slipChance(1320)).toBe(0);
    expect(slipChance(2000)).toBe(0);
    expect(slipChance(400)).toBeGreaterThan(slipChance(800));
    expect(slipChance(800)).toBeGreaterThan(slipChance(1200));
    expect(slipChance(0)).toBeLessThanOrEqual(0.5);
  });
});
