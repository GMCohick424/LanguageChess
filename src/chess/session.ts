import { useCallback, type RefObject } from 'react';
import { Chess, type Square } from 'chess.js';
import { isBookMove } from './book';
import { FULL_STRENGTH_ELO, type Strength } from './botLevels';
import { getEngine, type EngineLine } from './stockfish';

/**
 * The chess side of a game, shared by every mode: reading the engine's lines, choosing the
 * bot's reply, describing how a game ended, and answering questions about the board.
 * What a move means for the words is each mode's own business.
 */

/** A legal move with the engine's score for it (centipawns, from the mover's side). Strongest first. */
export interface Candidate {
  from: string;
  to: string;
  promotion?: string;
  san: string;
  /** Piece letter: p, n, b, r, q, k. */
  piece: string;
  score: number;
  capture?: boolean;
  castle?: boolean;
  /** The engine's expected continuation after this move, in UCI form (this move first). */
  pv?: string[];
  check?: boolean;
  /** A known opening move from this position. */
  book?: boolean;
  /** A sound move that offers material: the piece can be taken, yet it is among the best. */
  brilliant?: boolean;
  /** The one move that changes the game (see isGreat). */
  great?: boolean;
  /** Played in the first dozen moves, when development matters most. */
  early?: boolean;
}

export const moveKey = (m: { from: string; to: string; promotion?: string }) => `${m.from}${m.to}${m.promotion ?? ''}`;

/** How long the bot appears to think, in milliseconds. */
export const BOT_PAUSE = 450;
export const BOT_PAUSE_FAST = 120;

export const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export interface GameResult {
  title: string;
  detail: string;
  /** True when the player delivered checkmate. */
  won: boolean;
}
export const BOT: Record<Strength, { skill: number; depth: number }> = {
  easy: { skill: 0, depth: 1 },
  medium: { skill: 5, depth: 5 },
  hard: { skill: 12, depth: 10 },
};

export function toCandidate(chess: Chess, line: EngineLine): Candidate | null {
  const from = line.uci.slice(0, 2);
  const to = line.uci.slice(2, 4);
  const promotion = line.uci[4];
  const move = chess
    .moves({ verbose: true })
    .find((m) => m.from === from && m.to === to && (m.promotion ?? undefined) === promotion);
  if (!move) return null;
  const score =
    line.mate !== null ? (line.mate > 0 ? 100000 - line.mate * 100 : -100000 - line.mate * 100) : (line.scoreCp ?? 0);
  return {
    from,
    to,
    promotion,
    san: move.san,
    piece: move.piece,
    score,
    capture: move.isCapture(),
    castle: move.isKingsideCastle() || move.isQueensideCastle(),
    check: /[+#]/.test(move.san),
    book: isBookMove(chess.fen(), move.san),
    early: chess.moveNumber() <= 12,
    pv: line.pv,
  };
}

export function describeResult(chess: Chess, playerColor: 'w' | 'b'): GameResult {
  if (chess.isCheckmate()) {
    return chess.turn() === playerColor
      ? { title: 'Checkmate', detail: 'The bot wins this one.', won: false }
      : { title: 'Checkmate!', detail: 'You win — well played.', won: true };
  }
  const draw = (detail: string): GameResult => ({ title: 'Draw', detail, won: false });
  if (chess.isStalemate()) return draw('Stalemate: no legal moves, but no check.');
  if (chess.isThreefoldRepetition()) return draw('The same position came up three times.');
  if (chess.isInsufficientMaterial()) return draw('Neither side has enough pieces to checkmate.');
  return draw('Fifty moves passed without a capture or pawn move.');
}

/**
 * The bot's ordinary reply. `strength` is a rating, or one of the old fixed strengths;
 * `fixed` overrides both (dev panel, and puzzles that must play the same for everyone).
 */
export function pickBotMove(
  fen: string,
  strength: Strength | number,
  fixed?: { skill: number; depth: number },
  fresh = false,
): Promise<string | null> {
  if (!fixed && typeof strength === 'number') return getEngine().botMoveElo(fen, strength, FULL_STRENGTH_ELO, fresh);
  const { skill, depth } = fixed ?? BOT[typeof strength === 'number' ? 'easy' : strength];
  return getEngine().botMove(fen, skill, depth, fresh);
}

/** Which move a deliberately weaker reply is: about two pawns worse than the best, when there is one. */
export function softChoice(cands: readonly Candidate[]): Candidate | null {
  if (cands.length === 0) return null;
  const loss = (c: Candidate) => cands[0].score - c.score;
  const weak = cands.filter((c) => loss(c) >= 80 && loss(c) <= 400);
  return (
    weak.sort((a, b) => Math.abs(loss(a) - 200) - Math.abs(loss(b) - 200))[0] ??
    cands.find((c) => loss(c) >= 80) ??
    cands[cands.length - 1]
  );
}

/** A deliberately weaker reply from the bot, bought with tokens. */
export async function softReply(chess: Chess): Promise<string | null> {
  const lines = await getEngine().analyse(chess.fen(), 120, 6);
  const chosen = softChoice(lines.map((l) => toCandidate(chess, l)).filter((c): c is Candidate => c !== null));
  return chosen && moveKey(chosen);
}

/** Play a move given in engine form ("e2e4", "e7e8q"). Returns its squares. */
export function playUci(chess: Chess, uci: string): { from: string; to: string } {
  const mv = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return { from: mv.from, to: mv.to };
}

/** Questions the board asks while the player is choosing a move. `fen` makes the answers refresh. */
export function useBoardQueries(chessRef: RefObject<Chess>, fen: string, playerColor: 'w' | 'b') {
  const targetsFrom = useCallback(
    (square: string): string[] => chessRef.current.moves({ square: square as Square, verbose: true }).map((m) => m.to),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fen],
  );
  const isOwnPiece = useCallback(
    (square: string) => chessRef.current.get(square as Square)?.color === playerColor,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fen, playerColor],
  );
  const needsPromotion = useCallback(
    (from: string, to: string) =>
      chessRef.current.moves({ square: from as Square, verbose: true }).some((m) => m.to === to && m.promotion !== undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fen],
  );
  return { targetsFrom, isOwnPiece, needsPromotion };
}
