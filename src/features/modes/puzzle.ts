import { joinPieces, storyTrees, type Branch } from '../../content/italian/story';
import { MATE_POSITIONS, QUICK_POSITIONS, seededRng } from './daily';

// Kept apart from daily.ts, which Play and the Progress page use: the sentence trees are only
// needed once a puzzle is opened, so they load with it.

export interface Puzzle {
  seed: string;
  /** Index into storyTrees. */
  tree: number;
  /** The pieces to place, in order. */
  path: Branch[];
  fen: string;
  /** Moves to checkmate when every move is the best one: one move per piece of the sentence. */
  mateIn: number;
  it: string;
  en: string;
}

/** One sentence to build from one position, fixed by the seed. */
export function makePuzzle(seed: string): Puzzle {
  const rng = seededRng(seed);
  const pick = <T>(items: readonly T[]) => items[Math.floor(rng() * items.length)];
  const tree = Math.floor(rng() * storyTrees.length);
  const path: Branch[] = [];
  let branches: Branch[] | undefined = storyTrees[tree].start;
  while (branches) {
    const next: Branch = pick(branches);
    path.push(next);
    branches = next.next;
  }
  return {
    seed,
    tree,
    path,
    // A sentence of three pieces gets a mate in three, and so on: the last piece delivers mate.
    fen: pick(MATE_POSITIONS[path.length] ?? QUICK_POSITIONS),
    mateIn: path.length,
    it: joinPieces(path, 'it', true),
    en: joinPieces(path, 'en', true),
  };
}

