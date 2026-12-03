import { read, write } from './store';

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
