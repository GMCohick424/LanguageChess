import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { BOOK_LINES, bookSize, isBookMove } from './book';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('opening book', () => {
  it('contains only legal lines', () => {
    for (const line of BOOK_LINES) {
      const chess = new Chess();
      for (const san of line.split(' ')) expect(() => chess.move(san), `${line} @ ${san}`).not.toThrow();
    }
    expect(bookSize()).toBeGreaterThan(200);
  });

  it('knows the common first moves and not the odd ones', () => {
    for (const san of ['e4', 'd4', 'c4', 'Nf3']) expect(isBookMove(START, san), san).toBe(true);
    for (const san of ['a4', 'h4', 'Na3', 'f3']) expect(isBookMove(START, san), san).toBe(false);
  });

  it('follows a line by position, whatever the move order or check marks', () => {
    const chess = new Chess();
    for (const san of ['e4', 'e5', 'Nf3', 'Nc6']) chess.move(san);
    expect(isBookMove(chess.fen(), 'Bb5')).toBe(true);
    expect(isBookMove(chess.fen(), 'Bc4')).toBe(true);
    expect(isBookMove(chess.fen(), 'Ba6')).toBe(false);
    // Same position reached by another order is still in the book.
    const other = new Chess();
    for (const san of ['Nf3', 'Nc6', 'e4', 'e5']) other.move(san);
    expect(isBookMove(other.fen(), 'Bb5')).toBe(true);
  });
});
