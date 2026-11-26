import { describe, expect, it } from 'vitest';
import { clarity, describeMove, evalMeaning, evalText, explainMove, lineToSan } from './chessNotes';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('describeMove', () => {
  it('names development, centre pawns, captures, checks, castling and mate', () => {
    expect(describeMove(START, { from: 'g1', to: 'f3' })[0]).toContain('develops the knight');
    expect(describeMove(START, { from: 'e2', to: 'e4' })[0]).toContain('centre');
    const capture = describeMove('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', { from: 'e4', to: 'd5' });
    expect(capture[0]).toBe('captures the pawn on d5');
    const castle = describeMove('r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', { from: 'e1', to: 'g1' });
    expect(castle[0]).toContain('castles');
    const mate = describeMove('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', { from: 'a1', to: 'a8' });
    expect(mate).toContain('is checkmate');
    const check = describeMove('4k3/8/8/8/8/8/8/R3K3 w - - 0 1', { from: 'a1', to: 'a8' });
    expect(check.join(' ')).toContain('gives check');
  });

  it('always says something for a legal move and nothing for an illegal one', () => {
    expect(describeMove(START, { from: 'a2', to: 'a3' })).toHaveLength(1);
    expect(describeMove(START, { from: 'a1', to: 'a5' })).toEqual([]);
  });
});

describe('lineToSan', () => {
  it('writes a line with move numbers and stops at an illegal move', () => {
    expect(lineToSan(START, ['g1f3', 'd7d5', 'd2d4'])).toBe('1. Nf3 d5 2. d4');
    expect(lineToSan(START, ['g1f3', 'a1a8'])).toBe('1. Nf3');
    expect(lineToSan(START, ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5', 'a7a6', 'b5a4'], 4)).toBe('1. e4 e5 2. Nf3 Nc6');
    expect(lineToSan('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', ['e7e5', 'g1f3'])).toBe('1… e5 2. Nf3');
  });
});

describe('evaluations', () => {
  it('reads scores in pawns and in words', () => {
    expect(evalText(30)).toBe('+0.3');
    expect(evalText(-120)).toBe('−1.2');
    expect(evalText(0)).toBe('0.0 (level)');
    expect(evalText(99700)).toBe('mate in 3');
    expect(evalMeaning(10)).toBe('the game is level');
    expect(evalMeaning(150)).toBe('you are clearly better');
    expect(evalMeaning(-400)).toBe('the bot is winning');
  });
});

describe('explainMove', () => {
  it('says when a capture wins a piece for nothing', () => {
    // White queen takes an undefended knight.
    const r = explainMove('4k3/8/8/3n4/8/8/8/3QK3 w - - 0 1', { from: 'd1', to: 'd5' });
    expect(r.does[0]).toBe('captures the knight on d5');
    expect(r.does.join(' ')).toContain('won for nothing');
    expect(r.risks).toEqual([]);
  });

  it('warns when the piece lands where it can be taken', () => {
    // Queen steps next to a pawn that attacks it, with nothing defending her.
    const r = explainMove('4k3/8/4p3/8/8/8/8/3QK3 w - - 0 1', { from: 'd1', to: 'd5' });
    expect(r.risks.join(' ')).toContain('queen on d5');
  });

  it('names new threats and centre control', () => {
    const threat = explainMove('r3k3/8/8/8/8/8/8/4K2R w - - 0 1', { from: 'h1', to: 'h8' });
    expect(threat.does.join(' ')).toContain('gives check');
    const knight = explainMove('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', { from: 'g1', to: 'f3' });
    expect(knight.does.join(' ')).toContain('centre squares');
    const fork = explainMove('4k3/8/8/8/1r3q2/8/8/2N1K3 w - - 0 1', { from: 'c1', to: 'd3' });
    expect(fork.does.join(' ')).toContain('attacks');
  });

  it('counts what the engine line wins', () => {
    // Rook takes rook, king takes back, then the other rook is taken for free.
    const fen = '3r2k1/8/8/8/8/8/8/3RR1K1 w - - 0 1';
    const r = explainMove(fen, { from: 'd1', to: 'd8' }, ['d1d8', 'g8f7']);
    expect(r.does.join(' ')).toContain('points of material ahead');
    const mate = explainMove('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', { from: 'a1', to: 'a8' }, ['a1a8']);
    expect(mate.does).toContain('is checkmate');
  });

  it('describes how far ahead of the alternatives the best move is', () => {
    expect(clarity(null)).toContain('only legal move');
    expect(clarity(300)).toContain('stands alone');
    expect(clarity(70)).toContain('clearly best');
    expect(clarity(20)).toContain('small margin');
    expect(clarity(3)).toContain('Several moves');
  });
});
