import { Chess } from 'chess.js';
import { winPercent } from './elo';

const NAME: Record<string, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const CENTRE = new Set(['d4', 'e4', 'd5', 'e5']);

interface MoveRef {
  from: string;
  to: string;
  promotion?: string;
}

/** Plain-language notes on what a move does, for learning chess. Empty if the move is not legal. */
export function describeMove(fen: string, move: MoveRef): string[] {
  const chess = new Chess(fen);
  const moveNumber = chess.moveNumber();
  let m;
  try {
    m = chess.move({ from: move.from, to: move.to, promotion: move.promotion ?? 'q' });
  } catch {
    return [];
  }
  const notes: string[] = [];
  const homeRank = m.color === 'w' ? '1' : '8';

  if (m.isKingsideCastle() || m.isQueensideCastle()) {
    notes.push('castles: the king goes to safety and the rook joins the game');
  } else if (m.captured) {
    notes.push(`captures the ${NAME[m.captured]} on ${m.to}`);
  }
  if (m.promotion) notes.push(`promotes the pawn to a ${NAME[m.promotion]}`);
  if (chess.isCheckmate()) notes.push('is checkmate');
  else if (chess.inCheck()) notes.push('gives check, so the reply is forced');

  if (!m.captured && !m.isKingsideCastle() && !m.isQueensideCastle()) {
    if ((m.piece === 'n' || m.piece === 'b') && m.from[1] === homeRank && moveNumber <= 12) {
      notes.push(`develops the ${NAME[m.piece]} off the back rank`);
    } else if (m.piece === 'p' && CENTRE.has(m.to)) {
      notes.push('puts a pawn in the centre, claiming space');
    } else if (m.piece === 'p' && moveNumber <= 10 && (m.to[0] === 'c' || m.to[0] === 'f') ) {
      notes.push('supports the centre with a pawn');
    } else if (m.piece === 'r' && m.from[1] === homeRank && m.to[1] === homeRank) {
      notes.push('brings the rook to a more useful file');
    } else if (m.piece === 'k' && chess.board().flat().filter(Boolean).length <= 12) {
      notes.push('activates the king, which is a strong piece in the endgame');
    } else if (m.piece === 'q' && moveNumber <= 6) {
      notes.push('brings the queen out early, which can make her a target');
    }
  }
  if (notes.length === 0) notes.push(`moves the ${NAME[m.piece]} to ${m.to}`);
  return notes;
}

/** A line of engine moves as readable notation, e.g. "1. Nf3 d5 2. d4". */
export function lineToSan(fen: string, uciMoves: readonly string[], maxPlies = 6): string {
  const chess = new Chess(fen);
  const parts: string[] = [];
  for (const uci of uciMoves.slice(0, maxPlies)) {
    const number = chess.moveNumber();
    const white = chess.turn() === 'w';
    let m;
    try {
      m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    } catch {
      break;
    }
    if (white) parts.push(`${number}. ${m.san}`);
    else parts.push(parts.length === 0 ? `${number}… ${m.san}` : m.san);
  }
  return parts.join(' ');
}

/** An engine score in pawns from the player's side, e.g. "+0.3", "−1.2", "mate in 3". */
export function evalText(cp: number): string {
  if (cp > 50000) return `mate in ${Math.max(1, Math.round((100000 - cp) / 100))}`;
  if (cp < -50000) return `getting mated in ${Math.max(1, Math.round((100000 + cp) / 100))}`;
  const pawns = cp / 100;
  if (Math.abs(pawns) < 0.05) return '0.0 (level)';
  return `${pawns > 0 ? '+' : '−'}${Math.abs(pawns).toFixed(1)}`;
}

/** What an evaluation means in words. */
export function evalMeaning(cp: number): string {
  if (Math.abs(cp) > 50000) return cp > 0 ? 'you have a forced checkmate' : 'you are being checkmated by force';
  const a = Math.abs(cp);
  const side = cp > 0 ? 'you are' : 'the bot is';
  if (a < 30) return 'the game is level';
  if (a < 100) return `${side} slightly better`;
  if (a < 300) return `${side} clearly better`;
  return `${side} winning`;
}

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function material(chess: Chess, color: 'w' | 'b'): number {
  let total = 0;
  for (const piece of chess.board().flat()) if (piece && piece.color === color) total += VALUE[piece.type];
  return total;
}

export interface MoveReasons {
  /** What the move achieves, in plain language. */
  does: string[];
  /** What is wrong or risky about it. */
  risks: string[];
}

/**
 * Work out why a move is good or bad from the position itself: what it takes, what it
 * attacks, whether the piece is safe where it lands, how much of the centre it controls,
 * and what the engine's expected line does to the material count.
 */
export function explainMove(fen: string, move: MoveRef, pv: readonly string[] = []): MoveReasons {
  const does = describeMove(fen, move);
  const risks: string[] = [];
  if (does.length === 0) return { does, risks };

  const before = new Chess(fen);
  const me = before.turn();
  const them = me === 'w' ? 'b' : 'w';
  const chess = new Chess(fen);
  const m = chess.move({ from: move.from, to: move.to, promotion: move.promotion ?? 'q' });
  const landed = m.promotion ?? m.piece;
  const enemyAttackers = chess.attackers(m.to as never, them);
  const myDefenders = chess.attackers(m.to as never, me);
  const cheapestAttacker = Math.min(...enemyAttackers.map((sq) => VALUE[chess.get(sq)!.type]), 99);

  // What a capture is worth.
  if (m.captured) {
    if (enemyAttackers.length === 0) does.push(`the ${NAME[m.captured]} could not be defended, so it is won for nothing`);
    else if (VALUE[m.captured] > VALUE[m.piece]) does.push(`a ${NAME[m.piece]} for a ${NAME[m.captured]} is a good exchange even if it is taken back`);
    else if (VALUE[m.captured] === VALUE[m.piece]) does.push('it is an even trade');
  }

  // New threats from the piece that moved.
  if (!chess.isCheckmate()) {
    const threats: string[] = [];
    for (const row of chess.board()) {
      for (const piece of row) {
        if (!piece || piece.color !== them || piece.type === 'k') continue;
        if (!chess.attackers(piece.square, me).includes(m.to as never)) continue;
        const undefended = chess.attackers(piece.square, them).length === 0;
        if (undefended) threats.push(`the undefended ${NAME[piece.type]} on ${piece.square}`);
        else if (VALUE[piece.type] > VALUE[landed]) threats.push(`the more valuable ${NAME[piece.type]} on ${piece.square}`);
      }
    }
    if (threats.length > 0) does.push(`attacks ${threats.slice(0, 2).join(' and ')}`);
  }

  // Centre control by the moved piece.
  if (landed !== 'p' && landed !== 'k') {
    const held = [...CENTRE].filter((sq) => chess.attackers(sq as never, me).includes(m.to as never)).length;
    if (held >= 2) does.push(`eyes ${held} of the four centre squares from ${m.to}`);
  }

  // Is the piece safe where it landed?
  if (landed !== 'k' && enemyAttackers.length > 0 && !chess.isCheckmate()) {
    if (myDefenders.length === 0) risks.push(`the ${NAME[landed]} on ${m.to} is attacked and nothing defends it`);
    else if (cheapestAttacker < VALUE[landed]) {
      risks.push(`the ${NAME[landed]} on ${m.to} can be taken by a less valuable piece`);
    }
  }

  // What the engine's expected line does to the material count.
  if (pv.length > 1) {
    const start = material(before, me) - material(before, them);
    const line = new Chess(fen);
    let plies = 0;
    for (const uci of pv.slice(0, 7)) {
      try {
        line.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
        plies++;
      } catch {
        break;
      }
    }
    // Stop on the opponent's move so a half-finished exchange is not miscounted.
    if (plies >= 2) {
      const swing = material(line, me) - material(line, them) - start;
      if (line.isCheckmate()) (line.turn() === them ? does : risks).push(line.turn() === them ? 'the line ends in checkmate' : 'the line ends with you checkmated');
      else if (swing >= 2) does.push(`in the engine's line you come out about ${swing} points of material ahead`);
      else if (swing <= -2) risks.push(`in the engine's line you end up about ${-swing} points of material down`);
    }
  }
  return { does, risks };
}

/** How the best move compares with the next-best one. */
export function clarity(nextBestLoss: number | null): string {
  if (nextBestLoss === null) return 'It was the only legal move.';
  if (nextBestLoss > 5000) return 'It was the only move that keeps the forced mate.';
  const pawns = (nextBestLoss / 100).toFixed(1);
  if (nextBestLoss >= 150) return `It stands alone: the next-best move is about ${pawns} pawns worse.`;
  if (nextBestLoss >= 50) return `It is clearly best: the next-best move is about ${pawns} pawns worse.`;
  if (nextBestLoss >= 15) return `It is best by a small margin — the next-best move is only about ${pawns} pawns behind.`;
  return 'Several moves were about as good here; this one was the engine’s first choice.';
}

/**
 * A Brilliant move, following chess.com's published definition: a good piece sacrifice.
 * - It is the best move or nearly so.
 * - It gives up material: a piece (not a pawn) is left where it can be taken, and what it
 *   captured on the way, if anything, is worth at least two points less than the piece.
 * - The position after it is not bad for the player.
 * - The player was not already completely winning without it.
 */
export function isBrilliant(
  fen: string,
  move: MoveRef,
  facts: { loss: number; bestScore: number; nextBestScore: number | null },
): boolean {
  if (facts.loss > 15) return false; // best or nearly best
  if (facts.bestScore - facts.loss < -50) return false; // not a bad position afterwards
  if (facts.nextBestScore !== null && facts.nextBestScore >= 400) return false; // not winning anyway
  let chess: Chess;
  let m;
  try {
    chess = new Chess(fen);
    m = chess.move({ from: move.from, to: move.to, promotion: move.promotion ?? 'q' });
  } catch {
    return false;
  }
  if (chess.isCheckmate()) return false;
  const piece = m.promotion ?? m.piece;
  if (piece === 'p' || piece === 'k') return false; // a piece sacrifice, not a pawn
  const me = m.color;
  const them = me === 'w' ? 'b' : 'w';
  const attackers = chess.attackers(m.to as never, them);
  if (attackers.length === 0) return false; // nothing can take it: no sacrifice
  const defenders = chess.attackers(m.to as never, me);
  const cheapest = Math.min(...attackers.map((sq) => VALUE[chess.get(sq)!.type]));
  const canBeWon = defenders.length === 0 || cheapest < VALUE[piece];
  if (!canBeWon) return false;
  // Giving a knight for a knight is a trade; the piece must be worth clearly more than what it took.
  return VALUE[piece] - (m.captured ? VALUE[m.captured] : 0) >= 2;
}

/**
 * A Great move, following chess.com's description: a move critical to the outcome, the only
 * good one in the position. It is stricter here than there, so that the mark stays rare:
 * - It is the engine's first choice, and every other move gives up at least a tenth of the
 *   winning chances (what would be called a mistake).
 * - It changes the result: without it the player is not winning, and with it they are not lost.
 * - It had to be found: not checkmate on the spot, not a forced reply, and not simply taking
 *   a piece that was there for the taking.
 */
export function isGreat(
  fen: string,
  move: MoveRef,
  facts: { bestScore: number; nextBestScore: number | null },
): boolean {
  if (facts.nextBestScore === null) return false; // the only legal move
  if (facts.nextBestScore >= 300) return false; // winning anyway
  if (facts.bestScore < -100) return false; // still losing afterwards
  if (winPercent(facts.bestScore) - winPercent(facts.nextBestScore) < 10) return false;
  let chess: Chess;
  let m;
  try {
    chess = new Chess(fen);
    if (chess.moves().length < 3) return false; // forced
    m = chess.move({ from: move.from, to: move.to, promotion: move.promotion ?? 'q' });
  } catch {
    return false;
  }
  if (chess.isCheckmate()) return false;
  if (m.captured) {
    const piece = m.promotion ?? m.piece;
    const them = m.color === 'w' ? 'b' : 'w';
    const free = chess.attackers(m.to as never, them).length === 0;
    if (free || VALUE[m.captured] >= VALUE[piece]) return false; // an obvious capture
  }
  return true;
}

/**
 * Mark the special moves among a position's candidates (best first): Brilliant on any sound
 * piece sacrifice that is best or nearly so, Great on a best move that stands alone.
 */
export function markSpecial<C extends MoveRef & { score: number; brilliant?: boolean; great?: boolean }>(
  fen: string,
  candidates: C[],
): void {
  const best = candidates[0];
  if (!best) return;
  candidates.forEach((c, i) => {
    const loss = best.score - c.score;
    const other = candidates[i === 0 ? 1 : 0];
    const nextBestScore = other ? other.score : null;
    c.brilliant = loss <= 15 && isBrilliant(fen, c, { loss, bestScore: best.score, nextBestScore });
    c.great = i === 0 && !c.brilliant && isGreat(fen, c, { bestScore: best.score, nextBestScore });
  });
}
