import { useCallback, useEffect, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { joinPieces, storyTrees, type Branch } from '../data/italian/story';
import { getEngine } from '../engine/stockfish';
import { FULL_STRENGTH_ELO, type Strength } from '../storage/progress';
import { moveKey, shuffle, type Candidate } from './lesson';
import { BOT, describeResult, toCandidate, type GameResult, type Phase } from './useGame';

/** One way to continue the sentence, carried by one of the engine's best moves. */
export interface StoryOption extends Candidate {
  branch: Branch;
  /** 1 = the engine's top move. */
  rank: number;
  /** Centipawns behind the top move. */
  loss: number;
}

export interface BuiltSentence {
  it: string;
  en: string;
  pieces: Branch[];
  theme: string;
}

export interface StoryFeedback {
  played: { san: string; piece: string; to: string };
  /** The option the player took, or null if the move carried no words. */
  chosen: StoryOption | null;
  /** Everything that was on offer this turn, best move first. */
  options: StoryOption[];
  /** The sentence before this move. */
  before: Branch[];
  /** Where the played move ranked among the engine's choices, when it was among them. */
  rank: number | null;
  loss: number | null;
  /** An option for a different piece on the square the player moved to. */
  sameSquare: StoryOption | null;
  completed: BuiltSentence | null;
  /** Puzzle mode: whether the piece was the one the target sentence needed, and tries left. */
  verdict?: 'right' | 'wrong';
  triesLeft?: number;
}

/** How a game of sentence building is set up. The plain sentence builder uses the defaults. */
export interface StoryConfig {
  color: 'w' | 'b';
  /** A rating (one of BOT_LEVELS), or one of the old fixed strengths. */
  strength: Strength | number;
  /** Only moves that carry words may be played. */
  restrict?: boolean;
  /** Quick replies and a shallower search, for playing against the clock. */
  fast?: boolean;
  /** Start from one of these positions (White to move). Without a target, a new one is dealt when the board game ends. */
  positions?: string[];
  rng?: () => number;
  /** Puzzle mode: the one sentence to build, piece by piece. */
  target?: { tree: number; path: Branch[] };
  /** Puzzle mode: wrong pieces allowed before the puzzle is lost. */
  maxMistakes?: number;
  /** A fixed bot instead of the Easy / Medium / Hard setting, so a puzzle plays the same for everyone. */
  bot?: { skill: number; depth: number };
  /** Search depth for dealing words, when the default is not enough (mate puzzles). */
  depth?: number;
}

export type Outcome = 'playing' | 'solved' | 'failed' | 'stopped';

interface Position {
  /** Index into the shuffled order of themes. */
  turn: number;
  path: Branch[];
}

interface Snapshot {
  fen: string;
  position: Position;
  options: StoryOption[];
  ranks: Map<string, { rank: number; loss: number }>;
  feedback: StoryFeedback | null;
  built: BuiltSentence[];
  lastMove: { from: string; to: string } | null;
}

const DEPTH = 10;
const CONSIDERED = 16;
/** One way of continuing on each of the engine's top eight moves. */
const MAX_OPTIONS = 8;
const FAST_DEPTH = 7;

/**
 * Sentence-builder game: every labelled move adds a piece to a sentence, and every
 * sentence that can be built is correct. The pieces on offer sit on the engine's best moves.
 */
export function useStory(config: StoryConfig) {
  const { strength, restrict = false, fast = false, positions, target, maxMistakes = 3, bot } = config;
  const playerColor = positions ? 'w' : config.color;
  const rng = config.rng ?? Math.random;
  const dealPosition = () => positions![Math.floor(rng() * positions!.length)];
  const chessRef = useRef<Chess>(null as unknown as Chess);
  if (chessRef.current === null) chessRef.current = positions ? new Chess(dealPosition()) : new Chess();
  const mistakesRef = useRef(0);
  const movesRef = useRef(0);
  const tokenRef = useRef(0);
  const phaseRef = useRef<Phase>('loading');
  const orderRef = useRef<number[] | null>(null);
  if (orderRef.current === null) {
    orderRef.current = target ? [target.tree] : shuffle(storyTrees.map((_, i) => i), rng);
  }
  const positionRef = useRef<Position>({ turn: 0, path: [] });
  const optionsRef = useRef<StoryOption[]>([]);
  const ranksRef = useRef(new Map<string, { rank: number; loss: number }>());
  const builtRef = useRef<BuiltSentence[]>([]);
  const pastRef = useRef<Snapshot[]>([]);

  const [fen, setFen] = useState(() => chessRef.current.fen());
  const [phase, setPhaseState] = useState<Phase>('loading');
  const [position, setPositionState] = useState<Position>(positionRef.current);
  const [options, setOptionsState] = useState<StoryOption[]>([]);
  const [feedback, setFeedback] = useState<StoryFeedback | null>(null);
  const [built, setBuiltState] = useState<BuiltSentence[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>('playing');
  const [mistakes, setMistakes] = useState(0);
  const [moves, setMoves] = useState(0);
  /** Bumped when a move is refused, so the screen can flash a reminder. */
  const [refused, setRefused] = useState(0);
  const [dealt, setDealt] = useState(0);
  /** Puzzle mode: each try in order, "r" for a right piece and "w" for a wrong one. */
  const [pattern, setPattern] = useState('');
  const feedbackRef = useRef(feedback);
  feedbackRef.current = feedback;
  const lastMoveRef = useRef(lastMove);
  lastMoveRef.current = lastMove;

  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const setOptions = (o: StoryOption[]) => {
    optionsRef.current = o;
    setOptionsState(o);
  };
  const setPosition = (p: Position) => {
    positionRef.current = p;
    setPositionState(p);
  };
  const setBuilt = (b: BuiltSentence[]) => {
    builtRef.current = b;
    setBuiltState(b);
  };

  const treeAt = (turn: number) => storyTrees[orderRef.current![turn % orderRef.current!.length]];
  const branchesAt = (p: Position): Branch[] =>
    p.path.length === 0 ? treeAt(p.turn).start : (p.path[p.path.length - 1].next ?? []);

  const endGame = useCallback((how: Outcome) => {
    tokenRef.current++;
    setOutcome(how);
    setOptions([]);
    setPhase('over');
  }, []);

  /** The board game is over (mate or draw). Returns true if play carries on from a fresh position. */
  const finish = useCallback((): boolean => {
    if (positions && !target) {
      // Against the clock: deal a fresh position and keep building.
      let fenNext = dealPosition();
      if (fenNext === chessRef.current.fen() && positions.length > 1) fenNext = dealPosition();
      chessRef.current = new Chess(fenNext);
      setFen(fenNext);
      setLastMove(null);
      setDealt((n) => n + 1);
      return true;
    }
    setResult(describeResult(chessRef.current, playerColor));
    if (target) setOutcome('failed');
    setOptions([]);
    setPhase('over');
    return false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerColor]);

  const prepareTurn = useCallback(
    async (token: number) => {
      if (chessRef.current.isGameOver() && !finish()) return;
      const chess = chessRef.current;
      setPhase('loading');
      setOptions([]);
      try {
        const lines = await getEngine().analyse(
          chess.fen(),
          CONSIDERED,
          config.depth ?? (fast ? FAST_DEPTH : DEPTH),
          Boolean(target),
        );
        if (token !== tokenRef.current) return;
        const candidates = lines.map((l) => toCandidate(chess, l)).filter((c): c is Candidate => c !== null);
        ranksRef.current = new Map(
          candidates.map((c, i) => [moveKey(c), { rank: i + 1, loss: candidates[0].score - c.score }]),
        );
        // Each way of continuing goes on one of the engine's best moves, in a random order,
        // so every choice on offer is sound chess and no word is tied to a fixed rank.
        const pos = positionRef.current;
        const count = Math.min(MAX_OPTIONS, candidates.length);
        let branches = shuffle(branchesAt(pos), rng);
        const needed = target?.path[pos.path.length];
        if (needed) {
          // Puzzle: the piece the sentence needs always rides on the engine's best move,
          // so finding the strongest move and finding the right word are the same thing.
          branches = [needed, ...branches.filter((x) => x !== needed)];
        }
        branches = branches.slice(0, count);
        setOptions(
          candidates.slice(0, branches.length).map((c, i) => ({
            ...c,
            branch: branches[i],
            rank: i + 1,
            loss: candidates[0].score - c.score,
          })),
        );
      } catch (e) {
        if (token !== tokenRef.current) return;
        setError(e instanceof Error ? e.message : 'The chess engine could not start.');
      }
      setPhase('player');
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finish],
  );

  const botTurn = useCallback(
    async (token: number) => {
      const chess = chessRef.current;
      setPhase('bot');
      try {
        const { skill, depth } = bot ?? BOT[typeof strength === 'number' ? 'easy' : strength];
        const [uci] = await Promise.all([
          !bot && typeof strength === 'number'
            ? getEngine().botMoveElo(chess.fen(), strength, FULL_STRENGTH_ELO, Boolean(target))
            : getEngine().botMove(chess.fen(), skill, depth, Boolean(target)),
          new Promise((r) => setTimeout(r, fast ? 120 : 450)),
        ]);
        if (token !== tokenRef.current) return;
        if (uci) {
          const mv = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
          setLastMove({ from: mv.from, to: mv.to });
          setFen(chess.fen());
        }
      } catch (e) {
        if (token !== tokenRef.current) return;
        setError(e instanceof Error ? e.message : 'The chess engine could not start.');
        return;
      }
      await prepareTurn(token);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [strength, prepareTurn],
  );

  useEffect(() => {
    const token = ++tokenRef.current;
    if (chessRef.current.turn() === playerColor) void prepareTurn(token);
    else void botTurn(token);
    return () => {
      tokenRef.current++;
    };
    // Start once per mounted game; the parent remounts for a new game.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playerMove = useCallback(
    (from: string, to: string): boolean => {
      if (phaseRef.current !== 'player') return false;
      const chess = chessRef.current;
      const current = optionsRef.current;
      const before: Snapshot = {
        fen: chess.fen(),
        position: positionRef.current,
        options: current,
        ranks: ranksRef.current,
        feedback: feedbackRef.current,
        built: builtRef.current,
        lastMove: lastMoveRef.current,
      };
      const allowed = current.find((o) => o.from === from && o.to === to);
      if (restrict && !allowed) {
        setRefused((n) => n + 1);
        return false;
      }
      if (target && allowed && allowed.branch !== target.path[positionRef.current.path.length]) {
        // Puzzle: a wrong piece costs a try and the move is taken straight back,
        // so the position — and the route to checkmate — stays intact.
        mistakesRef.current++;
        setMistakes(mistakesRef.current);
        setPattern((p) => p + 'w');
        setFeedback({
          played: { san: allowed.san, piece: allowed.piece, to: allowed.to },
          chosen: allowed,
          options: [...current].sort((a, b) => a.rank - b.rank),
          before: positionRef.current.path,
          rank: allowed.rank,
          loss: allowed.loss,
          sameSquare: null,
          completed: null,
          verdict: 'wrong',
          triesLeft: maxMistakes - mistakesRef.current,
        });
        if (mistakesRef.current >= maxMistakes) endGame('failed');
        return false;
      }
      const promo = allowed?.promotion ?? 'q';
      let mv;
      try {
        mv = chess.move({ from, to, promotion: promo });
      } catch {
        return false;
      }
      if (!restrict) {
        pastRef.current.push(before);
        setCanUndo(true);
      }
      movesRef.current++;
      setMoves(movesRef.current);

      const key = moveKey({ from: mv.from, to: mv.to, promotion: mv.promotion ?? undefined });
      const chosen = current.find((o) => moveKey(o) === key) ?? null;
      const pos = positionRef.current;
      let completed: BuiltSentence | null = null;
      let verdict: 'right' | 'wrong' | undefined;
      if (target && chosen) {
        verdict = 'right';
        setPattern((p) => p + 'r');
      }
      if (chosen) {
        const path = [...pos.path, chosen.branch];
        if (chosen.branch.next) setPosition({ turn: pos.turn, path });
        else {
          // Sentence finished: keep it, and start a fresh one on the next theme.
          completed = {
            it: joinPieces(path, 'it', true),
            en: joinPieces(path, 'en', true),
            pieces: path,
            theme: treeAt(pos.turn).title,
          };
          setBuilt([...builtRef.current, completed]);
          setPosition({ turn: pos.turn + 1, path: [] });
        }
      }
      const ranked = ranksRef.current.get(key);
      if (current.length > 0) {
        setFeedback({
          played: { san: mv.san, piece: mv.piece, to: mv.to },
          chosen,
          options: [...current].sort((a, b) => a.rank - b.rank),
          before: pos.path,
          rank: ranked?.rank ?? null,
          loss: ranked?.loss ?? null,
          sameSquare: chosen ? null : (current.find((o) => o.to === mv.to) ?? null),
          completed,
          verdict,
          triesLeft: target ? maxMistakes - mistakesRef.current : undefined,
        });
      }

      setLastMove({ from: mv.from, to: mv.to });
      setFen(chess.fen());
      setOptions([]);
      // A puzzle is solved when the sentence is finished; checkmate arriving a move early also counts.
      if (target && (completed || chess.isCheckmate())) endGame('solved');
      else if (chess.isGameOver()) {
        if (finish()) void prepareTurn(tokenRef.current);
      } else void botTurn(tokenRef.current);
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [botTurn, finish, endGame, prepareTurn],
  );

  /** Take back your last move and the bot's reply, returning to the same choices. */
  const undo = useCallback(() => {
    const s = pastRef.current.pop();
    if (!s) return;
    setCanUndo(pastRef.current.length > 0);
    const chess = new Chess(s.fen);
    chessRef.current = chess;
    const token = ++tokenRef.current;
    ranksRef.current = s.ranks;
    setPosition(s.position);
    setBuilt(s.built);
    setFeedback(s.feedback);
    setLastMove(s.lastMove);
    setFen(s.fen);
    setResult(null);
    setError(null);
    if (s.options.length > 0) {
      setOptions(s.options);
      setPhase('player');
    } else void prepareTurn(token);
  }, [prepareTurn]);

  const targetsFrom = useCallback(
    (square: string): string[] =>
      chessRef.current.moves({ square: square as Square, verbose: true }).map((m) => m.to),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fen],
  );

  const isOwnPiece = useCallback(
    (square: string) => chessRef.current.get(square as Square)?.color === playerColor,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fen, playerColor],
  );

  return {
    fen,
    phase,
    options,
    feedback,
    built,
    lastMove,
    result,
    error,
    canUndo,
    outcome,
    mistakes,
    moves,
    refused,
    dealt,
    pattern,
    playerColor,
    /** Stop the game from outside, for example when the clock runs out. */
    stop: () => endGame('stopped'),
    theme: treeAt(position.turn),
    path: position.path,
    inCheck: chessRef.current.inCheck(),
    isCheckmate: chessRef.current.isCheckmate(),
    playerMove,
    undo,
    targetsFrom,
    isOwnPiece,
  };
}
