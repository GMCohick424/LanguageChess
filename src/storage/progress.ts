export interface WordStat {
  seen: number;
  correct: number;
  /** Spaced repetition: days until the next review, and the day (YYYY-MM-DD) it falls due. */
  interval?: number;
  due?: string;
}

export interface Progress {
  /** Keyed by Italian word. */
  words: Record<string, WordStat>;
  /** Category id → ids of phrases completed with no misses. */
  mastered: Record<string, string[]>;
}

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
const LEGACY_ELO: Record<Strength, number> = { easy: 800, medium: 1500, hard: 2100 };

export interface Settings {
  color: 'w' | 'b';
  /** Kept from before bot levels existed; `botElo` is what the game uses. */
  strength: Strength;
  /** The bot's rating: one of BOT_LEVELS. */
  botElo: number;
  labelMode: 'board' | 'list';
  audio: boolean;
  theme: Theme;
  study: Study;
  /** Show how good each labelled move is (brilliant, best, book, mistake…). Gives the answer away. */
  showLevels: boolean;
  /** Which language is being learned: 'it', 'es' or 'fr'. */
  language: string;
  /** The schemes the light / dark switch flips between. They start neutral and follow what you pick. */
  lightTheme: Theme;
  darkTheme: Theme;
  /**
   * How the main game is played. "hunt": words sit on the moves every turn.
   * "classic": an ordinary game of chess where strong moves earn words and key moments test them.
   */
  playStyle: PlayStyle;
  /** Classic play: what a wrong answer to a word question costs. */
  quizPenalty: QuizPenalty;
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

/**
 * What the game leans on and what it teaches.
 * - balanced: words and moves both visible, as the game was first built.
 * - italian: find the move by chess alone; words stay hidden until you move, then all are taught.
 * - chess: the words guide you to the move; afterwards the move is explained as chess.
 */
export type Study = 'balanced' | 'italian' | 'chess';

export const STUDY_OPTIONS: { value: Study; label: string; blurb: string }[] = [
  {
    value: 'balanced',
    label: 'Balanced',
    blurb: 'Words and moves are both in view: use either one to find the other.',
  },
  {
    value: 'italian',
    label: 'Study Italian',
    blurb:
      'Find the best move by chess alone. The words stay hidden until you move, then every word that was on the board is revealed and explained.',
  },
  {
    value: 'chess',
    label: 'Study chess',
    blurb:
      'Let the Italian guide you: the right word marks the best move. Afterwards the move is explained as chess — the evaluation, what it does, and the engine\'s line.',
  },
];

export const THEMES = [
  { id: 'classic', name: 'Classic', a: '#f6f1e7', b: '#7fa283', dark: false },
  { id: 'midnight', name: 'Midnight', a: '#12161d', b: '#5f7690', dark: true },
  { id: 'ocean', name: 'Ocean', a: '#eef5f8', b: '#6aa6ba', dark: false },
  { id: 'rose', name: 'Rose', a: '#fbf2f2', b: '#cf91a2', dark: false },
  { id: 'slate', name: 'Slate', a: '#f1f2f4', b: '#8a93a1', dark: false },
  { id: 'forest', name: 'Forest night', a: '#101a15', b: '#4f8a66', dark: true },
  { id: 'plum', name: 'Plum', a: '#19131f', b: '#8d6bb3', dark: true },
  { id: 'ember', name: 'Ember', a: '#1c1512', b: '#b9744a', dark: true },
  { id: 'deepsea', name: 'Deep sea', a: '#0d181d', b: '#3f8c99', dark: true },
  { id: 'graphite', name: 'Graphite', a: '#161616', b: '#7c7c7c', dark: true },
] as const;

export type Theme = (typeof THEMES)[number]['id'];

export const isDark = (theme: Theme) => THEMES.find((t) => t.id === theme)?.dark ?? false;

const PROGRESS_KEY = 'languagechess.progress.v1';
const SETTINGS_KEY = 'languagechess.settings.v1';

export const defaultSettings: Settings = { color: 'w', strength: 'easy', labelMode: 'board', audio: true, theme: 'classic', study: 'balanced', showLevels: false, language: 'it',
  welcomed: false,
  motion: 'subtle',
  playStyle: 'hunt',
  botElo: 800,
  quizPenalty: 'off',
  arrowSeconds: 4,
  lightTheme: 'slate',
  darkTheme: 'graphite',
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode, quota): the game still works, just without saving.
  }
}

export function loadProgress(): Progress {
  return read<Progress>(PROGRESS_KEY, { words: {}, mastered: {} });
}

/** Local calendar day as YYYY-MM-DD, optionally some days ahead. */
export function dayKey(date: Date = new Date(), plusDays = 0): string {
  const d = new Date(date);
  d.setDate(d.getDate() + plusDays);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const MAX_INTERVAL = 60;

/**
 * Spaced repetition: a word you get right comes back after 1 day, then 2, 4, 8… (up to 60).
 * A word you miss is due again straight away and its interval starts over.
 */
export function schedule(stat: WordStat | undefined, correct: boolean, today: Date = new Date()): WordStat {
  const prev = stat ?? { seen: 0, correct: 0 };
  const interval = correct ? Math.min(prev.interval ? prev.interval * 2 : 1, MAX_INTERVAL) : 0;
  return {
    seen: prev.seen + 1,
    correct: prev.correct + (correct ? 1 : 0),
    interval,
    due: dayKey(today, interval),
  };
}

export function recordWord(word: string, correct: boolean) {
  const p = loadProgress();
  p.words[word] = schedule(p.words[word], correct);
  write(PROGRESS_KEY, p);
}

/** Words whose review day has arrived, most overdue first. */
export function dueWords(progress: Progress, today: Date = new Date()): string[] {
  const now = dayKey(today);
  return Object.entries(progress.words)
    .filter(([, s]) => s.due !== undefined && s.due <= now)
    .sort((a, b) => a[1].due!.localeCompare(b[1].due!))
    .map(([word]) => word);
}

/** A move where the word was missed, kept so the position can be looked at and tried again. */
export interface Mistake {
  id: string;
  date: string;
  language: string;
  categoryId: string;
  phraseId: string;
  /** Which word of the phrase was being placed. */
  slot: number;
  /** The position before the move. */
  fen: string;
  word: { it: string; en: string };
  bestSan: string;
  playedSan: string;
  playedWord: { it: string; en: string } | null;
}

const MISTAKES_KEY = 'languagechess.mistakes.v1';
const MAX_MISTAKES = 100;

export function loadMistakes(): Mistake[] {
  try {
    const raw = localStorage.getItem(MISTAKES_KEY);
    return raw ? (JSON.parse(raw) as Mistake[]) : [];
  } catch {
    return [];
  }
}

export function addMistake(m: Omit<Mistake, 'id' | 'date'>) {
  const entry: Mistake = { ...m, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date: dayKey() };
  write(MISTAKES_KEY, [entry, ...loadMistakes()].slice(0, MAX_MISTAKES));
}

export function removeMistake(id: string) {
  write(MISTAKES_KEY, loadMistakes().filter((m) => m.id !== id));
}

export function clearMistakes() {
  write(MISTAKES_KEY, []);
}

export function markMastered(categoryId: string, phraseId: string) {
  const p = loadProgress();
  const list = p.mastered[categoryId] ?? [];
  if (!list.includes(phraseId)) {
    p.mastered[categoryId] = [...list, phraseId];
    write(PROGRESS_KEY, p);
  }
}

export function resetProgress() {
  write(PROGRESS_KEY, { words: {}, mastered: {} });
}

export function loadSettings(): Settings {
  const s = read(SETTINGS_KEY, defaultSettings);
  try {
    // Settings saved before bot levels existed carry only easy / medium / hard.
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
    if (raw.botElo === undefined && raw.strength) return { ...s, botElo: LEGACY_ELO[raw.strength as Strength] ?? s.botElo };
  } catch {
    // Unreadable storage: the defaults stand.
  }
  return s;
}

export function saveSettings(s: Settings) {
  write(SETTINGS_KEY, s);
}

/** Tuning knobs exposed in the in-game dev panel. */
export interface DevConfig {
  /** How many moves carry a word each turn. */
  maxLabels: number;
  /** How many sound moves carry a word that fits the sentence (1 = only the best move). */
  validMoves: number;
  /** Put a word on every legal move, ignoring the limit above. */
  allMoves: boolean;
  /** Deal phrases that suit what is happening on the board. */
  matchPhrases: boolean;
  /** Centipawns: within this of the best move counts as a good alternative. */
  goodLoss: number;
  /** Centipawns: at least this much worse counts as a weak move. */
  weakLoss: number;
  /** Engine search depth used to score moves. */
  depth: number;
  /** Use the bot sliders below instead of the Easy / Medium / Hard preset. */
  botOverride: boolean;
  botSkill: number;
  botDepth: number;
  /** Show how many pawns each labelled move loses. */
  showScores: boolean;
  /** Colour chips by what kind of word they carry. */
  showKinds: boolean;
}

const DEV_KEY = 'languagechess.dev.v1';

export const defaultDev: DevConfig = {
  maxLabels: 8,
  validMoves: 4,
  allMoves: false,
  matchPhrases: true,
  goodLoss: 35,
  weakLoss: 70,
  depth: 10,
  botOverride: false,
  botSkill: 0,
  botDepth: 1,
  showScores: false,
  showKinds: false,
};

export function loadDev(): DevConfig {
  return read(DEV_KEY, defaultDev);
}

export function saveDev(d: DevConfig) {
  write(DEV_KEY, d);
}
