import { LEGACY_ELO, type Strength } from '../chess/botLevels';
import { read, write } from './store';

export interface Settings {
  color: 'w' | 'b';
  /** Kept from before bot levels existed; `botElo` is what the game uses. */
  strength: Strength;
  /** The bot's rating: one of BOT_LEVELS. */
  botElo: number;
  labelMode: 'board' | 'list';
  audio: boolean;
  /** Show how good each labelled move is (brilliant, best, book, mistake…). Gives the answer away. */
  showLevels: boolean;
  /** Which language is being learned: 'it', 'es' or 'fr'. */
  language: string;
  /**
   * How the main game is played. "hunt": words sit on the moves every turn.
   * "classic": an ordinary game of chess where strong moves earn words and key moments test them.
   */
  playStyle: PlayStyle;
  /** Classic play: what a wrong answer to a word question costs. */
  quizPenalty: QuizPenalty;
  /** Classic play: a weak move, which earns no word, is followed by a practice question. */
  practiceOnWeak: boolean;
  /** Light or dark, or whatever the device is set to. */
  mode: Mode;
  /** How much the interface moves: none, gentle fades, or livelier pops and slides. */
  motion: Motion;
  /** Seconds the green best-move arrow stays after a move: 0 = never shown, -1 = until the next move. */
  arrowSeconds: number;
  /** The visitor has answered the "have you been here before?" question. */
  welcomed: boolean;
}

export type PlayStyle = 'hunt' | 'classic';

export const PLAY_STYLES: { value: PlayStyle; label: string; blurb: string }[] = [
  {
    value: 'hunt',
    label: 'Word hunt',
    blurb: 'Every turn, words sit on the moves. Find the word and you find a good move.',
  },
  {
    value: 'classic',
    label: 'Classic chess',
    blurb:
      'Play a normal game. A strong move offers the next word of your sentence; answer a quick question to claim it. Claimed words earn tokens, and tokens buy hints, take-backs, a peek at the evaluation and softer bot replies.',
  },
];

export type QuizPenalty = 'off' | 'token' | 'bot';

export const PENALTY_OPTIONS: { value: QuizPenalty; label: string }[] = [
  { value: 'off', label: 'Nothing' },
  { value: 'token', label: 'Lose a token' },
  { value: 'bot', label: 'Bot plays its best' },
];

export type Mode = 'system' | 'light' | 'dark';

export const MODE_OPTIONS: { value: Mode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export type Motion = 'off' | 'subtle' | 'full';

export const MOTION_OPTIONS: { value: Motion; label: string }[] = [
  { value: 'off', label: 'Off' },
  { value: 'subtle', label: 'Subtle' },
  { value: 'full', label: 'Full' },
];

export const ARROW_OPTIONS: { value: string; label: string }[] = [
  { value: '0', label: 'Off' },
  { value: '4', label: '4 seconds' },
  { value: '8', label: '8 seconds' },
  { value: '-1', label: 'Until next move' },
];

/** Board piece slide time in milliseconds for each motion setting. */
export const PIECE_MS: Record<Motion, number> = { off: 0, subtle: 180, full: 320 };

/** Colour schemes from before 1.0 that were dark. Only used to carry an old choice over to light or dark. */
const OLD_DARK_THEMES = ['midnight', 'forest', 'plum', 'ember', 'deepsea', 'graphite'];

const SETTINGS_KEY = 'languagechess.settings.v1';

export const defaultSettings: Settings = { color: 'w', strength: 'easy', labelMode: 'board', audio: true, showLevels: false, language: 'it',
  welcomed: false,
  motion: 'subtle',
  playStyle: 'classic',
  mode: 'dark',
  botElo: 800,
  quizPenalty: 'off',
  practiceOnWeak: true,
  arrowSeconds: 4,
};

/** Settings from before 1.0 that may still be in storage. */
interface OldSettings {
  theme?: string;
  lightTheme?: string;
  darkTheme?: string;
  study?: string;
}

/**
 * Settings saved by an earlier version, brought up to date. `raw` is exactly what was stored
 * (null when nothing was), `merged` is that laid over today's defaults.
 */
export function migrateSettings(raw: (Partial<Settings> & OldSettings) | null, merged: Settings): Settings {
  if (!raw) return merged;
  const s: Settings & OldSettings = { ...merged };
  // Settings that no longer exist are dropped from what is saved.
  for (const gone of ['theme', 'lightTheme', 'darkTheme', 'study'] as const) delete s[gone];
  // Before bot levels existed there was only easy / medium / hard.
  if (raw.botElo === undefined && raw.strength) s.botElo = LEGACY_ELO[raw.strength] ?? s.botElo;
  // Before 1.0 there were ten colour schemes; now there is light and dark.
  if (raw.mode === undefined && raw.theme) s.mode = OLD_DARK_THEMES.includes(raw.theme) ? 'dark' : 'light';
  // Classic chess became the default in 1.0. Anyone who played before it keeps Word hunt.
  if (raw.playStyle === undefined) s.playStyle = 'hunt';
  return s;
}

export function loadSettings(): Settings {
  const merged = read(SETTINGS_KEY, defaultSettings);
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return migrateSettings(stored ? JSON.parse(stored) : null, merged);
  } catch {
    // Unreadable storage: the defaults stand.
    return merged;
  }
}

export function saveSettings(s: Settings) {
  write(SETTINGS_KEY, s);
}
