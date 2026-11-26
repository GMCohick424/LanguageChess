import { Chess } from 'chess.js';

/** Well-known opening lines. A move is a "book" move when it follows one of these from the current position. */
export const BOOK_LINES = [
  'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6',
  'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5',
  'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4',
  'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4',
  'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5',
  'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6',
  'e4 e5 Nc3 Nf6 f4 d5',
  'e4 e5 Bc4 Nf6 d3 Nc6',
  'e4 e5 f4 exf4 Nf3 g5',
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5',
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7',
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5',
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6',
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7',
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6',
  'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7',
  'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4',
  'e4 c5 c3 d5 exd5 Qxd5 d4',
  'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7',
  'e4 e6 d4 d5 Nc3 Bb4 e5 c5',
  'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6',
  'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7',
  'e4 e6 d4 d5 exd5 exd5 Nf3',
  'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6',
  'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2',
  'e4 c6 d4 d5 exd5 cxd5 c4 Nf6',
  'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6',
  'e4 d5 exd5 Nf6 d4 Nxd5',
  'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7',
  'e4 g6 d4 Bg7 Nc3 d6',
  'e4 Nf6 e5 Nd5 d4 d6 Nf3',
  'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6',
  'd4 d5 c4 e6 Nf3 Nf6 Nc3 c6 e3 Nbd7',
  'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5',
  'd4 d5 c4 c6 Nf3 Nf6 e3 Bf5',
  'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5',
  'd4 d5 Nf3 Nf6 c4 e6 Nc3 Be7',
  'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6',
  'd4 d5 Nf3 Nf6 Bf4 e6 e3 Bd6',
  'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O',
  'd4 Nf6 c4 e6 Nc3 Bb4 Qc2',
  'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7',
  'd4 Nf6 c4 e6 Nf3 d5 Nc3',
  'd4 Nf6 c4 e6 g3 d5 Bg2',
  'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5',
  'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3',
  'd4 Nf6 c4 c5 d5 e6 Nc3 exd5',
  'd4 Nf6 Nf3 g6 c4 Bg7',
  'd4 Nf6 Nf3 d5 Bf4 c5 e3',
  'd4 Nf6 Bg5 e6 e4',
  'd4 f5 g3 Nf6 Bg2',
  'd4 e6 c4 f5',
  'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5',
  'c4 Nf6 Nc3 e5 Nf3 Nc6',
  'c4 c5 Nf3 Nf6 Nc3 Nc6',
  'c4 e6 Nc3 d5 d4 Nf6',
  'c4 c6 d4 d5',
  'Nf3 d5 d4 Nf6 c4 e6',
  'Nf3 d5 g3 Nf6 Bg2 c6 O-O',
  'Nf3 Nf6 c4 g6 Nc3 Bg7',
  'Nf3 Nf6 g3 d5 Bg2',
  'Nf3 c5 c4 Nc6',
  'g3 d5 Bg2 Nf6 Nf3',
  'b3 e5 Bb2 Nc6 e3',
  'f4 d5 Nf3 Nf6 e3',
];

/** Position → the moves that continue a known opening from it (in SAN). */
const positions = new Map<string, Set<string>>();

/** A position's identity for the book: pieces, side to move, castling and en-passant, without move counters. */
export const bookKey = (fen: string) => fen.split(' ').slice(0, 4).join(' ');

for (const line of BOOK_LINES) {
  const chess = new Chess();
  for (const san of line.split(' ')) {
    const key = bookKey(chess.fen());
    try {
      chess.move(san);
    } catch {
      break;
    }
    if (!positions.has(key)) positions.set(key, new Set());
    positions.get(key)!.add(san);
  }
}

/** Is this move (in SAN) a known opening move from this position? */
export function isBookMove(fen: string, san: string): boolean {
  return positions.get(bookKey(fen))?.has(san.replace(/[+#]/g, '')) ?? false;
}

export function bookSize(): number {
  return positions.size;
}
