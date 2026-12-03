/** What each side has captured, read from a position. */

const START: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const ORDER = ['q', 'r', 'b', 'n', 'p'];

export interface Material {
  /** Pieces each side has taken, strongest first, as piece letters. */
  taken: { w: string[]; b: string[] };
  /** Points White is ahead by (pawn 1, knight and bishop 3, rook 5, queen 9). Negative when Black leads. */
  lead: number;
}

export function material(fen: string): Material {
  const have: Record<'w' | 'b', Record<string, number>> = { w: {}, b: {} };
  for (const ch of fen.split(' ')[0]) {
    const piece = ch.toLowerCase();
    if (!(piece in START)) continue;
    const side = ch === piece ? 'b' : 'w';
    have[side][piece] = (have[side][piece] ?? 0) + 1;
  }
  const points = (side: 'w' | 'b') => ORDER.reduce((n, p) => n + (have[side][p] ?? 0) * VALUE[p], 0);
  // A side's missing pieces are what the other side has taken. Promotions can leave more than
  // the starting number of a piece; that never counts as a negative capture.
  const missing = (side: 'w' | 'b') =>
    ORDER.flatMap((p) => Array<string>(Math.max(0, START[p] - (have[side][p] ?? 0))).fill(p));
  return { taken: { w: missing('b'), b: missing('w') }, lead: points('w') - points('b') };
}
