import { useCallback, useEffect, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { LANGUAGES, wordKey, type Language } from '../data/languages';
import type { Category, Word, WordInfo } from '../data/types';
import { getEngine, type EngineLine } from '../engine/stockfish';
import { isBookMove } from './book';
import { estimateElo, type MoveRecord } from './elo';
import { clarity, explainMove, isBrilliant, lineToSan } from './chessNotes';
import {
  addMistake,
  dueWords,
  loadProgress,
  markMastered,
  recordWord,
  FULL_STRENGTH_ELO,
  type DevConfig,
  type Strength,
} from '../storage/progress';
import {
  assignLabels,
  createLesson,
  currentPhrase,
  distractorPool,
  moveLevel,
  lookup,
  moveKey,
  nextWord,
  pickPhrase,
  recordChoice,
  type Candidate,
  type Label,
  type Level,
  type LessonState,
  type SlotStatus,
} from './lesson';

export type Phase = 'loading' | 'player' | 'bot' | 'over' | 'claim';

/** Classic play: a word a strong move has offered, waiting for the player to claim it. */
export interface Claim {
  word: Word;
  phraseId: string;
}

export interface Feedback {
  outcome: SlotStatus;
  /** The word the phrase needed, and the move that carried it. */
  target: Word;
  best: { san: string; from: string; to: string; piece: string };
  played: { san: string; piece: string; to: string };
  /** The label on the move the player made, if it had one. */
  playedLabel: Label | null;
  /** A labelled move by a different piece to the square the player moved to. */
  sameSquare: Label | null;
  /** Centipawns the played move was worse than the best one, when known. */
  loss: number | null;
  /** Part of speech and features of the needed word, and of the word played. */
  targetInfo?: WordInfo;
  playedInfo?: WordInfo;
  /** The phrase so far: the words before this one, and how many words there are. */
  before: string[];
  total: number;
  /** For an open slot, every word that would have been right. */
  openChoices: Word[] | null;
  /** Classic play: whether this was a key moment, and whether the move earned the word. */
  classic?: { key: boolean; earned: boolean; claim: 'none' | 'pending' | 'won' | 'lost' };
  /** Every move that carried a word this turn, best first. */
  labels: Label[];
  /** How good the played move and the best move were. Null when the engine did not rate the move. */
  playedLevel: Level | null;
  bestLevel: Level;
  /** Chess notes: scores in centipawns for the player, what the moves do, and the engine's line. */
  chess: {
    bestScore: number;
    playedScore: number | null;
    bestDoes: string[];
    playedDoes: string[];
    /** What is risky or wrong about the move played. */
    playedRisks: string[];
    /** The engine's expected line from the best move. */
    line: string;
    /** The engine's expected line from the move played: how the bot should answer it. */
    playedLine: string;
    /** How the best move compares with the next-best one. */
    clarity: string;
  };
}

// Every legal move is scored so weak moves can be told from good ones.
export const ALL_MOVES = 120;
/** Classic play: the best move must beat the next by this many centipawns for a key moment. */
const KEY_GAP = 200;
/** Classic play: player turns that must pass between key moments, so they stay occasional. */
const KEY_COOLDOWN = 4;
/** Classic play: beyond this lead (centipawns) the game is decided and nothing is a key moment, except a forced mate. */
const KEY_DECIDED = 700;
/** Classic play: move levels that earn the next word. */
const STRONG: Level[] = ['brilliant', 'best', 'book', 'excellent', 'good'];

/** Everything needed to return to the moment before a player move. */
interface Snapshot {
  fen: string;
  lesson: LessonState;
  labels: Label[];
  loss: Map<string, number>;
  feedback: Feedback | null;
  lastMove: { from: string; to: string } | null;
  moves: MoveRecord[];
  key: boolean;
}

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

/** Start from a saved position part-way through a phrase, to try a missed word again. */
export interface StartFrom {
  fen: string;
  phraseId: string;
  slot: number;
}

export function useGame(
  category: Category,
  playerColor: 'w' | 'b',
  /** A rating (one of BOT_LEVELS), or one of the old fixed strengths. */
  strength: Strength | number,
  dev: DevConfig,
  language: Language = LANGUAGES[0],
  start?: StartFrom,
  /**
   * Classic play: an ordinary game of chess. Words are not on the board except at key moments;
   * every strong move earns the next word of the sentence.
   */
  classic = false,
) {
  const { lexicon, wordInfo } = language;
  // Read through a ref so slider changes apply from the next search without restarting the game.
  const devRef = useRef(dev);
  devRef.current = dev;
  const chessRef = useRef<Chess>(null as unknown as Chess);
  if (chessRef.current === null) chessRef.current = start ? new Chess(start.fen) : new Chess();
  const tokenRef = useRef(0);
  const phaseRef = useRef<Phase>('loading');
  const lessonRef = useRef<LessonState | null>(null);
  if (lessonRef.current === null) {
    const progress = loadProgress();
    const due = new Set(dueWords(progress));
    const lesson = createLesson(category.phrases, Math.random, progress.mastered[category.id] ?? [], (word) =>
      due.has(wordKey(language.id, word)),
    );
    const again = start && category.phrases.find((p) => p.id === start.phraseId);
    if (again) {
      // Put the phrase first, with the words before the missed one already in place.
      lesson.queue = [again, ...lesson.queue.filter((p) => p.id !== again.id)];
      lesson.slots = again.words.slice(0, start.slot).map((word) => ({ word, status: 'correct' as const }));
    }
    lessonRef.current = lesson;
  }
  const labelsRef = useRef<Label[]>([]);
  // Classic play: a key moment is a position where one move is clearly better than the rest.
  const keyRef = useRef(false);
  const [keyMoment, setKeyState] = useState(false);
  const setKey = (k: boolean) => {
    keyRef.current = k;
    setKeyState(k);
  };
  const sinceKeyRef = useRef(KEY_COOLDOWN);
  const claimRef = useRef<Claim | null>(null);
  const [claim, setClaimState] = useState<Claim | null>(null);
  const setClaim = (c: Claim | null) => {
    claimRef.current = c;
    setClaimState(c);
  };
  // A one-off change to the bot's next reply: a deliberately weaker move, or its strongest.
  const botNextRef = useRef<'soft' | 'hard' | null>(null);
  const [botNext, setBotNextState] = useState<'soft' | 'hard' | null>(null);
  const setBotNext = (m: 'soft' | 'hard' | null) => {
    botNextRef.current = m;
    setBotNextState(m);
  };
  const lossRef = useRef(new Map<string, number>());
  const pvRef = useRef(new Map<string, string[]>());
  const candRef = useRef(new Map<string, Candidate>());

  const [fen, setFen] = useState(() => chessRef.current.fen());
  const [phase, setPhaseState] = useState<Phase>('loading');
  const [labels, setLabelsState] = useState<Label[]>([]);
  const [lesson, setLessonState] = useState<LessonState>(lessonRef.current);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Take-back history: positions before each of the player's moves, and the ones undone.
  const pastRef = useRef<Snapshot[]>([]);
  const futureRef = useRef<Snapshot[]>([]);
  const [historySize, setHistorySize] = useState({ past: 0, future: 0 });
  const syncHistory = () => setHistorySize({ past: pastRef.current.length, future: futureRef.current.length });
  const feedbackRef = useRef(feedback);
  feedbackRef.current = feedback;
  const lastMoveRef = useRef(lastMove);
  lastMoveRef.current = lastMove;
  // Every move the player has made, as the engine judged it: the raw material for the rating estimate.
  const movesRef = useRef<MoveRecord[]>([]);
  const [moveRecords, setMoveRecords] = useState<MoveRecord[]>([]);
  const setMoves = (m: MoveRecord[]) => {
    movesRef.current = m;
    setMoveRecords(m);
  };
  const snapshot = (): Snapshot => ({
    fen: chessRef.current.fen(),
    lesson: lessonRef.current!,
    labels: labelsRef.current,
    loss: lossRef.current,
    feedback: feedbackRef.current,
    lastMove: lastMoveRef.current,
    moves: movesRef.current,
    key: keyRef.current,
  });

  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const setLabels = (l: Label[]) => {
    labelsRef.current = l;
    setLabelsState(l);
  };

  const finish = useCallback(() => {
    setResult(describeResult(chessRef.current, playerColor));
    setLabels([]);
    setPhase('over');
  }, [playerColor]);

  const prepareTurn = useCallback(
    async (token: number) => {
      const chess = chessRef.current;
      if (chess.isGameOver()) return finish();
      setPhase('loading');
      setLabels([]);
      try {
        const lines = await getEngine().analyse(chess.fen(), ALL_MOVES, devRef.current.depth);
        if (token !== tokenRef.current) return;
        const candidates = lines.map((l) => toCandidate(chess, l)).filter((c): c is Candidate => c !== null);
        // Brilliant, as chess.com defines it: a good piece sacrifice that is best or nearly best,
        // in a position that is neither bad afterwards nor already won without it.
        candidates.forEach((c, i) => {
          const loss = candidates[0].score - c.score;
          if (loss > 15) return;
          const other = candidates[i === 0 ? 1 : 0];
          c.brilliant = isBrilliant(chess.fen(), c, {
            loss,
            bestScore: candidates[0].score,
            nextBestScore: other ? other.score : null,
          });
        });
        candRef.current = new Map(candidates.map((c) => [moveKey(c), c]));
        lossRef.current = new Map(candidates.map((c) => [moveKey(c), candidates[0].score - c.score]));
        pvRef.current = new Map(candidates.map((c) => [moveKey(c), c.pv ?? []]));
        let state = lessonRef.current!;
        if (devRef.current.matchPhrases && state.slots.length === 0 && candidates.length > 0) {
          const best = candidates[0];
          state = pickPhrase(state, {
            goodMoves: candidates.filter((c) => best.score - c.score <= devRef.current.goodLoss).length,
            inCheck: chess.inCheck(),
            bestIsCapture: best.capture === true,
            bestIsCastle: best.castle === true,
            score: best.score,
            moveNumber: chess.moveNumber(),
            pieces: chess.board().flat().filter(Boolean).length,
          });
          lessonRef.current = state;
          setLessonState(state);
        }
        const phrase = currentPhrase(state);
        const slotIndex = state.slots.length;
        // One move standing well clear of the next (or a forced mate) makes this a key moment.
        // Kept occasional: not an obvious recapture, not in a game already decided, and not twice in a row.
        const top = candidates[0];
        const isKey =
          classic &&
          candidates.length > 1 &&
          top.score - candidates[1].score >= KEY_GAP &&
          (Math.abs(top.score) < KEY_DECIDED || top.score > 50000) &&
          sinceKeyRef.current >= KEY_COOLDOWN &&
          !(top.capture && top.to === lastMoveRef.current?.to);
        sinceKeyRef.current = isKey ? 0 : sinceKeyRef.current + 1;
        setKey(isKey);
        setLabels(
          assignLabels(
            candidates,
            nextWord(state),
            // A word on every move needs more words than one subject has, so borrow from the others.
            distractorPool(
              devRef.current.allMoves
                ? [...category.phrases, ...language.categories.flatMap((c) => c.phrases)]
                : category.phrases,
              phrase,
            ),
            { ...lookup(lexicon, phrase.id, nextWord(state).it), options: phrase.open?.[slotIndex] },
            phrase.words,
            isKey
              ? { ...devRef.current, validMoves: 1 }
              : devRef.current.allMoves
                ? { ...devRef.current, maxLabels: Infinity, validMoves: Infinity }
                : devRef.current,
          ),
        );
      } catch (e) {
        if (token !== tokenRef.current) return;
        setError(e instanceof Error ? e.message : 'The chess engine could not start.');
      }
      setPhase('player');
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [category, finish],
  );

  const botTurn = useCallback(
    async (token: number) => {
      const chess = chessRef.current;
      setPhase('bot');
      try {
        const d = devRef.current;
        const rated = !d.botOverride && typeof strength === 'number';
        const { skill, depth } = d.botOverride
          ? { skill: d.botSkill, depth: d.botDepth }
          : BOT[typeof strength === 'number' ? 'easy' : strength];
        const mode = botNextRef.current;
        setBotNext(null);
        const pick =
          mode === 'soft'
            ? // A deliberately weaker reply: about two pawns worse than the bot's best, when there is one.
              getEngine()
                .analyse(chess.fen(), ALL_MOVES, 6)
                .then((lines) => {
                  const cands = lines.map((l) => toCandidate(chess, l)).filter((c): c is Candidate => c !== null);
                  if (cands.length === 0) return null;
                  const loss = (c: Candidate) => cands[0].score - c.score;
                  const weak = cands.filter((c) => loss(c) >= 80 && loss(c) <= 400);
                  const chosen =
                    weak.sort((a, b) => Math.abs(loss(a) - 200) - Math.abs(loss(b) - 200))[0] ??
                    cands.find((c) => loss(c) >= 80) ??
                    cands[cands.length - 1];
                  return `${chosen.from}${chosen.to}${chosen.promotion ?? ''}`;
                })
            : mode === 'hard'
              ? getEngine().botMove(chess.fen(), 20, 12)
              : rated
                ? getEngine().botMoveElo(chess.fen(), strength as number, FULL_STRENGTH_ELO)
                : getEngine().botMove(chess.fen(), skill, depth);
        const [uci] = await Promise.all([pick, new Promise((r) => setTimeout(r, 450))]);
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
    (from: string, to: string, promotion?: string): boolean => {
      if (phaseRef.current !== 'player') return false;
      const chess = chessRef.current;
      const current = labelsRef.current;
      const before = snapshot();
      const fenBefore = chess.fen();
      const promo = promotion ?? current.find((l) => l.from === from && l.to === to)?.promotion ?? 'q';
      let mv;
      try {
        mv = chess.move({ from, to, promotion: promo });
      } catch {
        return false;
      }

      pastRef.current.push(before);
      futureRef.current = [];
      syncHistory();

      const best = current.find((l) => l.best);
      if (best) {
        const key = moveKey({ from: mv.from, to: mv.to, promotion: mv.promotion ?? undefined });
        const chosen = current.find((l) => moveKey(l) === key) ?? null;
        let outcome: SlotStatus =
          chosen?.relation === 'target' || chosen?.relation === 'option'
            ? 'correct'
            : chosen?.relation === 'synonym'
              ? 'close'
              : 'missed';
        const playedNotes = explainMove(
          fenBefore,
          { from: mv.from, to: mv.to, promotion: mv.promotion ?? undefined },
          pvRef.current.get(key),
        );
        const playedCand = candRef.current.get(key);
        if (playedCand) {
          const cost = lossRef.current.get(key)!;
          setMoves([
            ...movesRef.current,
            {
              bestScore: best.score,
              playedScore: best.score - cost,
              level: moveLevel(cost, { best: key === moveKey(best), book: playedCand.book, brilliant: playedCand.brilliant }),
            },
          ]);
        }
        // Classic play, away from a key moment: the move is just chess. A strong one earns the
        // next word of the sentence; a weak one earns nothing and costs nothing.
        const quiet = classic && !keyRef.current;
        const cost = lossRef.current.get(key);
        const strong =
          playedCand !== undefined &&
          STRONG.includes(moveLevel(cost!, { best: key === moveKey(best), book: playedCand.book, brilliant: playedCand.brilliant }));
        if (quiet) outcome = strong ? 'correct' : 'close';
        // In classic play nothing is given: a move that deserves the word only offers it,
        // and the player claims it by answering a question.
        const earns = classic && (quiet ? strong : outcome !== 'missed');
        const counts = !classic;
        const wasPhrase = currentPhrase(lessonRef.current!);
        const wasIndex = lessonRef.current!.slots.length;
        const before = lessonRef.current!.slots.map((s) => (s.chosen ?? s.word).it);
        let finished: ReturnType<typeof recordChoice>['finished'] = null;
        if (counts) {
          const result = recordChoice(
            lessonRef.current!,
            outcome,
            !quiet && outcome === 'close' ? chosen!.word : undefined,
            Math.random,
            !quiet && chosen?.relation === 'option' ? chosen.word : undefined,
          );
          finished = result.finished;
          lessonRef.current = result.state;
          setLessonState(result.state);
          recordWord(wordKey(language.id, best.word.it), outcome !== 'missed');
        }
        if (!quiet && outcome === 'missed') {
          addMistake({
            language: language.id,
            categoryId: category.id,
            phraseId: wasPhrase.id,
            slot: wasIndex,
            fen: fenBefore,
            word: best.word,
            bestSan: best.san,
            playedSan: mv.san,
            playedWord: chosen ? chosen.word : null,
          });
        }
        setFeedback({
          outcome,
          target: best.word,
          best: { san: best.san, from: best.from, to: best.to, piece: best.piece },
          played: { san: mv.san, piece: mv.piece, to: mv.to },
          playedLabel: quiet ? null : chosen,
          sameSquare: quiet || chosen ? null : (current.find((l) => l.to === mv.to) ?? null),
          classic: classic ? { key: !quiet, earned: false, claim: earns ? 'pending' : 'none' } : undefined,
          loss: lossRef.current.get(key) ?? null,
          targetInfo: wordInfo(wasPhrase.id, best.word.it),
          // A word that fills the same open slot is the same kind of word as the default one.
          playedInfo:
            chosen && chosen.relation !== 'target'
              ? (wordInfo(wasPhrase.id, chosen.word.it) ??
                (chosen.relation === 'option' ? wordInfo(wasPhrase.id, best.word.it) : undefined))
              : undefined,
          before,
          total: wasPhrase.words.length,
          openChoices: wasPhrase.open?.[wasIndex] ? [best.word, ...wasPhrase.open[wasIndex]] : null,
          labels: [...current].sort((a, b) => a.loss - b.loss),
          playedLevel: playedCand
            ? moveLevel(lossRef.current.get(key)!, {
                best: key === moveKey(best),
                book: playedCand.book,
                brilliant: playedCand.brilliant,
              })
            : null,
          bestLevel: best.level,
          chess: {
            bestScore: best.score,
            playedScore: lossRef.current.has(key) ? best.score - lossRef.current.get(key)! : null,
            bestDoes: explainMove(fenBefore, best, best.pv).does,
            playedDoes: playedNotes.does,
            playedRisks: playedNotes.risks,
            line: lineToSan(fenBefore, best.pv ?? []),
            playedLine: lineToSan(fenBefore, pvRef.current.get(key) ?? []),
            clarity: clarity([...lossRef.current.values()].sort((a, b) => a - b)[1] ?? null),
          },
        });
        if (finished?.perfect) markMastered(category.id, wasPhrase.id);
        if (earns) {
          // The bot waits until the word is claimed or lost.
          setLastMove({ from: mv.from, to: mv.to });
          setFen(chess.fen());
          setLabels([]);
          setClaim({ word: best.word, phraseId: wasPhrase.id });
          setPhase('claim');
          return true;
        }
      }

      setLastMove({ from: mv.from, to: mv.to });
      setFen(chess.fen());
      setLabels([]);
      if (chess.isGameOver()) finish();
      else void botTurn(tokenRef.current);
      return true;
    },
    [botTurn, category.id, finish],
  );

  /**
   * Classic play: settle the offered word. Claimed, it joins the sentence; lost, it stays open for
   * the next strong move. Returns the id of the phrase this completed, if any. The game then goes on.
   */
  const resolveClaim = useCallback(
    (ok: boolean): string | null => {
      const c = claimRef.current;
      if (!c) return null;
      setClaim(null);
      let done: string | null = null;
      if (ok) {
        const result = recordChoice(lessonRef.current!, 'correct', undefined, Math.random, undefined);
        lessonRef.current = result.state;
        setLessonState(result.state);
        if (result.finished) {
          done = c.phraseId;
          if (result.finished.perfect) markMastered(category.id, c.phraseId);
        }
      }
      recordWord(wordKey(language.id, c.word.it), ok);
      setFeedback((f) =>
        f?.classic ? { ...f, classic: { ...f.classic, earned: ok, claim: ok ? 'won' : 'lost' } } : f,
      );
      if (chessRef.current.isGameOver()) finish();
      else void botTurn(tokenRef.current);
      return done;
    },
    [botTurn, category.id, finish, language.id],
  );

  const restore = useCallback(
    (s: Snapshot) => {
      const chess = new Chess(s.fen);
      chessRef.current = chess;
      const token = ++tokenRef.current; // cancels any search still running
      lessonRef.current = s.lesson;
      lossRef.current = s.loss;
      setMoves(s.moves);
      setKey(s.key);
      setClaim(null);
      setLessonState(s.lesson);
      setFeedback(s.feedback);
      setLastMove(s.lastMove);
      setFen(s.fen);
      setResult(null);
      setError(null);
      syncHistory();
      if (chess.isGameOver()) finish();
      else if (chess.turn() !== playerColor) void botTurn(token);
      else if (s.labels.length > 0) {
        // Same words as before, so a take-back is a real second try.
        setLabels(s.labels);
        setPhase('player');
      } else void prepareTurn(token);
    },
    [botTurn, finish, playerColor, prepareTurn],
  );

  /** Take back your last move (and the bot's reply), returning to the same words. */
  const undo = useCallback(() => {
    const prev = pastRef.current.pop();
    if (!prev) return;
    futureRef.current.push(snapshot());
    restore(prev);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restore]);

  /** Step forward again after a take-back. */
  const redo = useCallback(() => {
    const next = futureRef.current.pop();
    if (!next) return;
    pastRef.current.push(snapshot());
    restore(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restore]);

  /** Dev: score the position again and deal fresh words. */
  const reroll = useCallback(() => {
    if (phaseRef.current === 'player') void prepareTurn(tokenRef.current);
  }, [prepareTurn]);

  /** Dev: jump to any position. Returns false if the FEN is not valid. */
  const loadFen = useCallback(
    (fenText: string): boolean => {
      const next = new Chess();
      try {
        next.load(fenText.trim());
      } catch {
        return false;
      }
      chessRef.current = next;
      pastRef.current = [];
      futureRef.current = [];
      syncHistory();
      setMoves([]);
      const token = ++tokenRef.current;
      setFen(next.fen());
      setLastMove(null);
      setFeedback(null);
      setResult(null);
      if (next.isGameOver()) finish();
      else if (next.turn() === playerColor) void prepareTurn(token);
      else void botTurn(token);
      return true;
    },
    [botTurn, finish, playerColor, prepareTurn],
  );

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

  const needsPromotion = useCallback(
    (from: string, to: string) =>
      chessRef.current
        .moves({ square: from as Square, verbose: true })
        .some((m) => m.to === to && m.promotion !== undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fen],
  );

  return {
    fen,
    phase,
    labels,
    lesson,
    feedback,
    lastMove,
    result,
    error,
    inCheck: chessRef.current.inCheck(),
    /** Classic play: one move is clearly best here, and the words are on the board. */
    keyMoment,
    /** The engine's first choice this turn, for hints. */
    bestNow: labels.find((l) => l.best) ?? null,
    /** Dev: a rough rating from the moves played so far this game. */
    elo: estimateElo(moveRecords),
    playerMove,
    /** Classic play: the word waiting to be claimed, and how to settle it. */
    claim,
    resolveClaim,
    /** A one-off change to the bot's next reply. */
    botNext,
    setBotNext,
    undo,
    redo,
    canUndo: historySize.past > 0,
    canRedo: historySize.future > 0,
    reroll,
    loadFen,
    targetsFrom,
    isOwnPiece,
    needsPromotion,
  };
}
