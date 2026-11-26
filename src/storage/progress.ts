export interface WordStat {
  seen: number;
  correct: number;
}

export interface Progress {
  /** Keyed by Italian word. */
  words: Record<string, WordStat>;
  /** Category id → ids of phrases completed with no misses. */
  mastered: Record<string, string[]>;
}

export type Strength = 'easy' | 'medium' | 'hard';

export interface Settings {
  color: 'w' | 'b';
  strength: Strength;
  labelMode: 'board' | 'list';
  audio: boolean;
  theme: Theme;
  study: Study;
  /** Show how good each labelled move is (brilliant, best, book, mistake…). Gives the answer away. */
  showLevels: boolean;
}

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
  { id: 'classic', name: 'Classic', a: '#f6f1e7', b: '#7fa283' },
  { id: 'midnight', name: 'Midnight', a: '#12161d', b: '#5f7690' },
  { id: 'ocean', name: 'Ocean', a: '#eef5f8', b: '#6aa6ba' },
  { id: 'rose', name: 'Rose', a: '#fbf2f2', b: '#cf91a2' },
  { id: 'slate', name: 'Slate', a: '#f1f2f4', b: '#8a93a1' },
  { id: 'forest', name: 'Forest night', a: '#101a15', b: '#4f8a66' },
  { id: 'plum', name: 'Plum', a: '#19131f', b: '#8d6bb3' },
  { id: 'ember', name: 'Ember', a: '#1c1512', b: '#b9744a' },
  { id: 'deepsea', name: 'Deep sea', a: '#0d181d', b: '#3f8c99' },
  { id: 'graphite', name: 'Graphite', a: '#161616', b: '#7c7c7c' },
] as const;

export type Theme = (typeof THEMES)[number]['id'];

const PROGRESS_KEY = 'languagechess.progress.v1';
const SETTINGS_KEY = 'languagechess.settings.v1';

export const defaultSettings: Settings = { color: 'w', strength: 'easy', labelMode: 'board', audio: true, theme: 'classic', study: 'balanced', showLevels: false };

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

export function recordWord(word: string, correct: boolean) {
  const p = loadProgress();
  const stat = p.words[word] ?? { seen: 0, correct: 0 };
  p.words[word] = { seen: stat.seen + 1, correct: stat.correct + (correct ? 1 : 0) };
  write(PROGRESS_KEY, p);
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
  return read(SETTINGS_KEY, defaultSettings);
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
