export type Strength = 'easy' | 'medium' | 'hard';

/**
 * Bot levels by rating. The rating bands are the published ones: US Chess rating classes
 * (Class H 400–599 up to Class A 1800–1999, Expert 2000–2199, National Master 2200+) and the
 * FIDE title thresholds (FIDE Master 2300, International Master 2400, Grandmaster 2500).
 * The plain names below Expert ("Beginner", "Intermediate"…) are everyday labels, not official titles.
 */
export interface BotLevel {
  elo: number;
  name: string;
  /** The official band this rating falls in. */
  band: string;
  blurb: string;
}

/** The engine's own strength limit starts here; below it the bot is weakened by hand and the rating is approximate. */
export const ENGINE_MIN_ELO = 1320;
/** At or above this the bot plays without any limit. */
export const FULL_STRENGTH_ELO = 3000;

export const BOT_LEVELS: BotLevel[] = [
  { elo: 400, name: 'New to chess', band: 'US Chess Class H (400–599)', blurb: 'Knows how the pieces move and gives pieces away often.' },
  { elo: 600, name: 'Beginner', band: 'US Chess Class G (600–799)', blurb: 'Misses simple threats and one-move captures.' },
  { elo: 800, name: 'Novice', band: 'US Chess Class F (800–999)', blurb: 'Sees obvious captures but still blunders regularly.' },
  { elo: 1000, name: 'Casual player', band: 'US Chess Class E (1000–1199)', blurb: 'Plays sensible moves and falls for basic tactics.' },
  { elo: 1200, name: 'Intermediate', band: 'US Chess Class D (1200–1399)', blurb: 'Rarely hangs a piece outright; weak on plans.' },
  { elo: 1500, name: 'Club player', band: 'US Chess Class C (1400–1599)', blurb: 'A typical tournament club player.' },
  { elo: 1700, name: 'Strong club player', band: 'US Chess Class B (1600–1799)', blurb: 'Solid openings and tactics; punishes loose pieces.' },
  { elo: 1900, name: 'Advanced', band: 'US Chess Class A (1800–1999)', blurb: 'Strong all-round play with few outright mistakes.' },
  { elo: 2100, name: 'Expert', band: 'US Chess Expert (2000–2199)', blurb: 'One step below master.' },
  { elo: 2300, name: 'Master', band: 'US Chess National Master (2200+) · FIDE Master (2300)', blurb: 'Master strength.' },
  { elo: 2450, name: 'International Master', band: 'FIDE International Master (2400)', blurb: 'Professional strength.' },
  { elo: 2600, name: 'Grandmaster', band: 'FIDE Grandmaster (2500)', blurb: 'The highest title in chess.' },
  { elo: FULL_STRENGTH_ELO, name: 'Full engine', band: 'Beyond any human rating', blurb: 'The engine with no limit on its strength.' },
];

/** The level a rating belongs to: the nearest one. */
export function botLevel(elo: number): BotLevel {
  return BOT_LEVELS.reduce((best, l) => (Math.abs(l.elo - elo) < Math.abs(best.elo - elo) ? l : best));
}

/** The old three-step strength nearest a rating, for modes that still use fixed bot settings. */
export function strengthFor(elo: number): Strength {
  return elo < 1200 ? 'easy' : elo < 1900 ? 'medium' : 'hard';
}

/** The rating each of the old three strengths becomes, for settings saved before levels existed. */
export const LEGACY_ELO: Record<Strength, number> = { easy: 800, medium: 1500, hard: 2100 };
