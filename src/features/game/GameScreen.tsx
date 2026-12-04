import { Chess } from 'chess.js';
import type { MoveRecord } from '../../chess/elo';
import { clearSavedGame, packLesson, saveGame, unpackLesson, type SavedGame } from '../../storage/savedGame';
import { ChevronUp, Lightbulb, Redo2, Undo2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Chessboard } from 'react-chessboard';
import { botLevel, FULL_STRENGTH_ELO } from '../../chess/botLevels';
import { evalMeaning, evalText } from '../../chess/chessNotes';
import { material } from '../../chess/material';
import { getEngine } from '../../chess/stockfish';
import { LANGUAGES, expressionOf, otherForms, wordKey, type Language } from '../../content/languages';
import type { Category, Phrase, Word } from '../../content/types';
import { defaultDev, loadDev, saveDev, type DevConfig } from '../../storage/devConfig';
import { loadProgress, recordWord } from '../../storage/progress';
import { rebuildCount, recordRebuild } from '../../storage/rebuilds';
import { STUCK_AFTER, recordSentenceTry, recordWordTry, sentenceMisses, wordMisses } from '../../storage/stuck';
import { ARROW_OPTIONS, MOTION_OPTIONS, PIECE_MS, type Motion, type Settings } from '../../storage/settings';
import { Button, Card, Chip, Eyebrow, Segmented, Sheet, Switch, Tabs, cn } from '../../ui';
import { useMedia, useNarrow } from '../../ui/useNarrow';
import { DevPanel } from '../dev/DevPanel';
import { LEVELS, builtSentence, currentPhrase, lookup, type CompletedPhrase, type Level, type Slot } from './lesson';
import { LevelChip, MoveCard } from './MoveCard';
import { PhraseList } from './PhraseList';
import { PlayerStrip } from './PlayerStrip';
import { QuizSheet, type QuizModal } from './QuizSheet';
import { GameOver, isDraw } from './GameOver';
import { makeQuestion, practiceWord, rungFor } from './quiz';
import { SentenceStrip, lessonBanner } from './SentenceStrip';
import { canSpeak, speak } from './speech';
import { TokenBar } from './TokenBar';
import { useGame, type StartFrom } from './useGame';
import { WordChips } from './WordChips';
import { PIECE_GLYPH } from '../../chess/pieces';

export interface GameSummaryData {
  category: Category;
  result: string | null;
  completed: CompletedPhrase[];
  inProgress: Slot[];
  /** Classic play: the words claimed this game, for the recall check on the summary. */
  recall?: { word: Word; phraseId: string }[];
  /** The player's moves as the engine rated them, for the chess part of the summary. */
  moves?: MoveRecord[];
}

/** Classic play: tokens you start with, and what each kind of help costs. */
const COST = { hint: 1, undo: 1, peek: 1, soft: 2 };
const REBUILD_REWARD = 2;

interface Props {
  category: Category;
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
  onFinish: (data: GameSummaryData) => void;
  onHome: () => void;
  language?: Language;
  /** Replay a saved position part-way through a phrase. */
  start?: StartFrom;
  /** Classic play: a normal game of chess where strong moves earn words. */
  classic?: boolean;
  /** Show the dev panel and the Elo readout, and apply saved dev tweaks. Off for ordinary visitors. */
  devMode?: boolean;
  /** A game saved part-way through, to carry on with. */
  resume?: SavedGame;
}

const PROMOTION_PIECES = [
  { piece: 'q', label: 'Queen' },
  { piece: 'r', label: 'Rook' },
  { piece: 'b', label: 'Bishop' },
  { piece: 'n', label: 'Knight' },
];

/** From this sentence of a game on, the rebuild is typed out, not put together from tiles. */
const TYPE_FROM = 3;

const WEAK: Level[] = ['inaccuracy', 'mistake', 'blunder'];

type Pending =
  | { kind: 'claim'; word: Word; phraseId: string; level: Level | null }
  | { kind: 'rebuild'; phrase: Phrase; mode: 'tiles' | 'type' }
  // A weak move with no word to claim: a question about a word from earlier, for practice only.
  | { kind: 'practice'; word: Word; phraseId: string; fresh: boolean; n: number; level: Level | null };

function OptionRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm">{label}</span>
      {children}
    </div>
  );
}

export function GameScreen({
  category,
  settings,
  onSettings,
  onFinish,
  onHome,
  language = LANGUAGES[0],
  start,
  classic = false,
  devMode = false,
  resume: saved,
}: Props) {
  // A saved game is only picked up if every phrase in it still exists.
  const [resume] = useState(() => {
    if (!saved) return undefined;
    const lesson = unpackLesson(saved.lesson, [...category.phrases, ...language.categories.flatMap((c) => c.phrases)]);
    return lesson ? { saved, lesson } : undefined;
  });
  // Colour and strength are fixed for the life of one game.
  // A replayed position is played from whichever side is to move in it.
  const [color] = useState<'w' | 'b'>(
    resume ? resume.saved.color : start ? (start.fen.split(' ')[1] as 'w' | 'b') : settings.color,
  );
  const [strength] = useState(resume ? resume.saved.strength : settings.botElo);
  // Without dev mode the saved dev tweaks are ignored, so the game plays as designed.
  const [dev, setDev] = useState<DevConfig>(() => (devMode ? loadDev() : defaultDev));
  const updateDev = (patch: Partial<DevConfig>) => {
    const next = { ...dev, ...patch };
    setDev(next);
    saveDev(next);
  };
  const g = useGame(
    category,
    color,
    strength,
    dev,
    language,
    start,
    classic,
    resume && {
      fen: resume.saved.fen,
      lesson: resume.lesson,
      lastMove: resume.saved.lastMove,
      moves: resume.saved.moves,
      sinceKey: resume.saved.sinceKey,
    },
  );
  // Classic play: words are on the board only at key moments.
  const showWords = !classic || g.keyMoment;
  // Classic play: a strong move offers a word; claiming it (by answering) earns a token,
  // and tokens buy help with the chess.
  const [tokens, setTokens] = useState(resume ? resume.saved.tokens : dev.startTokens);
  const [hint, setHint] = useState(false);
  const [peek, setPeek] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const claimed = useRef<{ word: Word; phraseId: string }[]>(resume?.saved.claimed ?? []);
  useEffect(() => {
    setHint(false);
    setPeek(null);
  }, [g.fen]);
  useEffect(() => {
    if (g.claim) setPending({ kind: 'claim', ...g.claim, level: g.feedback?.playedLevel ?? null });
  }, [g.claim]);

  // Classic play: a weak move earns no word, so it gets a practice question instead. Each move's
  // feedback is handled once, so taking a move back does not ask again.
  const rebuilds = useRef(resume?.saved.rebuilds ?? 0);
  const practised = useRef(new WeakSet<object>());
  const practiceCount = useRef(0);
  useEffect(() => {
    const f = g.feedback;
    if (!classic || !(settings.practiceOnWeak || dev.practiceEveryMove) || !f?.classic || f.classic.key || f.classic.claim !== 'none') return;
    if (!dev.practiceEveryMove && f.playedLevel !== null && !WEAK.includes(f.playedLevel)) return;
    if (practised.current.has(f)) return;
    practised.current.add(f);
    const known = loadProgress().words;
    // A weak move leaves the sentence as it was, so the phrase in play is still the one it was about.
    const current = currentPhrase(g.lesson);
    const pick = practiceWord(
      claimed.current,
      category.phrases,
      (it) => (known[wordKey(language.id, it)]?.correct ?? 0) > 0,
      { word: f.target, phraseId: current.id },
    );
    if (pick) setPending((p) => p ?? { kind: 'practice', ...pick, n: ++practiceCount.current, level: f.playedLevel });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.feedback]);

  const settleClaim = (right: boolean) => {
    const offered = g.claim;
    if (offered) recordWordTry(wordKey(language.id, offered.word.it), right);
    if (right) {
      setTokens((t) => t + 1);
      if (offered) claimed.current.push(offered);
    } else if (settings.quizPenalty === 'token') setTokens((t) => Math.max(0, t - 1));
    // Set before the game goes on, so it applies to the reply the bot is about to make.
    else if (settings.quizPenalty === 'bot') g.setBotNext('hard');
    const done = g.resolveClaim(right);
    const phrase = done ? category.phrases.find((p) => p.id === done) : undefined;
    if (!phrase || phrase.words.length < 2) return setPending(null);
    // Rebuilds get harder as they go: tiles at first, then the sentence typed out from memory,
    // for a sentence rebuilt correctly before and from the third sentence of a game on.
    rebuilds.current += 1;
    // A sentence the player keeps getting wrong goes back to tiles, after a short lesson.
    const stuck = sentenceMisses(`${language.id}:${phrase.id}`) >= STUCK_AFTER;
    const typed =
      dev.rebuildMode === 'type' ||
      (dev.rebuildMode === 'auto' &&
        !stuck &&
        (rebuilds.current >= TYPE_FROM || rebuildCount(`${language.id}:${phrase.id}`) > 0));
    setPending({ kind: 'rebuild', phrase, mode: typed ? 'type' : 'tiles' });
  };

  // The question itself is built once per claim, so its wrong answers do not reshuffle.
  const modal = useMemo<QuizModal | null>(() => {
    if (!pending) return null;
    if (pending.kind === 'rebuild')
      return {
        kind: 'rebuild',
        phrase: pending.phrase,
        mode: pending.mode,
        language,
        eyebrow: `Sentence complete · ${pending.mode === 'type' ? 'type it' : 'rebuild it'} from memory for ${REBUILD_REWARD} tokens`,
        reward: REBUILD_REWARD,
        teach:
          sentenceMisses(`${language.id}:${pending.phrase.id}`) >= STUCK_AFTER
            ? { kind: 'sentence', phrase: pending.phrase, misses: sentenceMisses(`${language.id}:${pending.phrase.id}`) }
            : undefined,
        onDone: (right) => {
          recordSentenceTry(`${language.id}:${pending.phrase.id}`, right);
          if (right) {
            setTokens((t) => t + REBUILD_REWARD);
            recordRebuild(`${language.id}:${pending.phrase.id}`);
          }
          setPending(null);
        },
      };
    const { word, phraseId } = pending;
    const practice = pending.kind === 'practice' ? pending : null;
    const stat = loadProgress().words[wordKey(language.id, word.it)];
    const entry = lookup(language.lexicon, phraseId, word.it);
    // A word missed several times running is taught first, then asked in an easier form. A first
    // look at a word in practice is not a miss, so it is not counted.
    const misses = practice?.fresh ? 0 : wordMisses(wordKey(language.id, word.it));
    const stuck = misses >= STUCK_AFTER;
    return {
      kind: 'claim',
      teach: stuck
        ? { kind: 'word', word, misses, phrase: language.categories.flatMap((c) => c.phrases).find((p) => p.id === phraseId) }
        : undefined,
      q: makeQuestion({
        word,
        rung: stuck ? 'pick' : rungFor(stat?.correct ?? 0, canSpeak(language.speech)),
        pool: category.phrases.flatMap((p) => p.words),
        close: [...(entry.forms ?? []), ...(entry.ant ?? [])],
        phrases: language.categories.flatMap((c) => c.phrases),
        fromPhraseId: phraseId,
        forms: otherForms(language, phraseId, word),
        expression: expressionOf(language, category.phrases.find((p) => p.id === phraseId), word.it),
      }),
      language,
      verdict: practice
        ? {
            good: false,
            title: pending.level ? LEVELS[pending.level].name : 'Weak move',
            symbol: pending.level ? LEVELS[pending.level].symbol : undefined,
            detail: practice.fresh
              ? 'A weak move: no word this turn. Here is a first look at the one you are after.'
              : 'A weak move: no word this turn. Practise one you know instead.',
          }
        : {
            good: true,
            title: pending.level ? `${LEVELS[pending.level].name} move` : 'Strong move',
            symbol: pending.level ? LEVELS[pending.level].symbol : undefined,
            detail: 'A strong move: answer to claim your word.',
          },
      eyebrow: practice
        ? practice.fresh
          ? 'Weak move · a first look at the word you are after'
          : 'Weak move · practise a word you know'
        : 'Strong move · claim your word',
      reward: practice ? undefined : 1,
      onDone: practice
        ? (right) => {
            // A first look at a word does not count towards knowing it.
            if (!practice.fresh) {
              recordWord(wordKey(language.id, word.it), right);
              recordWordTry(wordKey(language.id, word.it), right);
            }
            setPending(null);
          }
        : () => {},
      after: (right) =>
        practice
          ? practice.fresh
            ? 'Just practice. Play a strong move to claim it.'
            : 'Just practice: nothing won or lost.'
          : right
          ? 'It joins your sentence.'
          : `The word stays open for your next strong move.${
              settings.quizPenalty === 'token'
                ? ' You lose a token.'
                : settings.quizPenalty === 'bot'
                  ? ' The bot plays its strongest reply.'
                  : ''
            }`,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);
  // settleClaim reads the latest game state, so it is attached fresh on each render.
  const liveModal: QuizModal | null =
    modal && modal.kind === 'claim' && pending?.kind === 'claim' ? { ...modal, onDone: settleClaim } : modal;
  const modalId = !pending
    ? ''
    : pending.kind === 'claim'
      ? `claim-${pending.word.it}-${g.fen}`
      : pending.kind === 'practice'
        ? `practice-${pending.n}`
        : `rebuild-${pending.phrase.id}`;

  // Save the game at the start of each of the player's turns, once any question is settled, so a
  // refresh or a closed tab can carry on from here. A replayed mistake and a review set are not
  // saved (a review set changes as words fall due), and a finished game is cleared.
  const saving = !start && !category.id.endsWith('-review');
  useEffect(() => {
    if (!saving) return;
    if (g.phase === 'over') return clearSavedGame();
    if (g.phase !== 'player' || pending) return;
    const state = g.resumeState();
    saveGame({
      v: 1,
      savedAt: new Date().toISOString(),
      language: language.id,
      categoryId: category.id,
      classic,
      color,
      strength,
      fen: state.fen,
      lastMove: state.lastMove,
      lesson: packLesson(state.lesson),
      moves: state.moves,
      sinceKey: state.sinceKey,
      tokens,
      claimed: claimed.current,
      rebuilds: rebuilds.current,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.phase, g.fen, pending, tokens]);

  const spend = (cost: number, then: () => void) => {
    if (tokens < cost) return;
    setTokens(tokens - cost);
    then();
  };
  const takeBack = () => (classic ? spend(COST.undo, g.undo) : g.undo());
  const peekNow = async () => {
    const best = g.bestNow;
    if (!best) return;
    let threat = g.inCheck ? 'You are in check.' : '';
    if (!g.inCheck) {
      try {
        // Give the bot a free move from here: what it would do is what it is threatening.
        const parts = g.fen.split(' ');
        parts[1] = parts[1] === 'w' ? 'b' : 'w';
        parts[3] = '-';
        const flipped = parts.join(' ');
        const [line] = await getEngine().analyse(flipped, 1, 8);
        const mv = new Chess(flipped).move({
          from: line.uci.slice(0, 2),
          to: line.uci.slice(2, 4),
          promotion: line.uci[4],
        });
        threat =
          mv.isCapture() || /[+#]/.test(mv.san)
            ? `Threat: if you ignore it, the bot plays ${mv.san}.`
            : `No direct threat. Left alone, the bot would play ${mv.san}.`;
      } catch {
        threat = 'No threat could be worked out here.';
      }
    }
    setPeek(`Evaluation ${evalText(best.score)}: ${evalMeaning(best.score)}. ${threat}`);
  };

  const [selected, setSelected] = useState<string | null>(null);
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null);
  const [tab, setTab] = useState<'move' | 'phrases' | 'options'>('move');
  // The best-move arrow appears with each explanation and clears itself after a few seconds.
  const [arrowOn, setArrowOn] = useState(false);
  useEffect(() => {
    if (!g.feedback || settings.arrowSeconds === 0) return setArrowOn(false);
    setArrowOn(true);
    if (settings.arrowSeconds < 0) return;
    const t = setTimeout(() => setArrowOn(false), settings.arrowSeconds * 1000);
    return () => clearTimeout(t);
  }, [g.feedback, settings.arrowSeconds]);
  // On a phone the squares are too small to read words, so they are listed under the board instead.
  const narrow = useNarrow();
  // A new explanation is the thing to look at, so bring its tab forward.
  useEffect(() => {
    if (g.feedback) setTab('move');
  }, [g.feedback]);

  const builtCount = g.lesson.completed.length;
  useEffect(() => {
    const last = g.lesson.completed[builtCount - 1];
    if (last && settings.audio) speak(builtSentence(last.phrase, last.slots).it, language.speech);
    // Speak once per finished phrase.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [builtCount]);

  // ← takes back a move, → steps forward again. Ignored while typing or dragging a slider.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelected(null);
        if (g.canUndo && !pending) takeBack();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelected(null);
        g.redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.undo, g.redo, g.canUndo, classic, tokens, pending]);

  const targets = useMemo(() => (selected ? g.targetsFrom(selected) : []), [selected, g]);

  const tryMove = (from: string, to: string): boolean => {
    // A pawn reaching the last rank always asks which piece: queen, rook, bishop and knight
    // are four different moves, and each may carry a different word.
    if (g.phase === 'player' && g.needsPromotion(from, to)) {
      setPromotion({ from, to });
      return false;
    }
    return g.playerMove(from, to);
  };

  const onSquare = (square: string | null) => {
    if (!square || g.phase !== 'player') return;
    if (selected && selected !== square && targets.includes(square)) {
      tryMove(selected, square);
      setSelected(null);
    } else if (g.isOwnPiece(square)) {
      setSelected(square === selected ? null : square);
    } else {
      setSelected(null);
    }
  };

  const wordsOnBoard = settings.labelMode === 'board' && !narrow && showWords;
  const wordsInList = (settings.labelMode === 'list' || narrow) && showWords;
  const squareStyles: Record<string, CSSProperties> = {};
  if (g.lastMove) {
    squareStyles[g.lastMove.from] = { boxShadow: 'inset 0 0 0 100px var(--c-sq-last)' };
    squareStyles[g.lastMove.to] = { boxShadow: 'inset 0 0 0 100px var(--c-sq-last)' };
  }
  if (settings.labelMode === 'board' && showWords) {
    for (const l of g.labels) squareStyles[l.to] = { ...squareStyles[l.to], outline: '3px solid var(--c-accent)', outlineOffset: '-3px' };
  }
  if (selected) {
    squareStyles[selected] = { ...squareStyles[selected], boxShadow: 'inset 0 0 0 100px var(--c-sq-selected)' };
    for (const t of targets) {
      squareStyles[t] = {
        ...squareStyles[t],
        backgroundImage: 'radial-gradient(circle, rgba(12,14,18,.38) 20%, transparent 22%)',
      };
    }
  }

  const status =
    g.phase === 'over'
      ? (g.result?.title ?? 'Game over')
      : g.phase === 'bot'
        ? 'The bot is thinking…'
        : g.phase === 'loading'
          ? classic
            ? 'Reading the position…'
            : 'Placing words…'
          : g.phase === 'claim'
            ? 'Strong move. Claim your word.'
            : hint
              ? 'Hint: follow the blue arrow.'
              : g.inCheck
                ? 'You are in check.'
                : classic && g.keyMoment
                  ? 'Key moment: one move stands out.'
                  : 'Your move.';

  // In classic play a strong move has no label, so compare the squares to know the arrow would be redundant.
  const sameAsPlayed =
    classic && g.feedback?.classic && !g.feedback.classic.key && g.feedback.played.san === g.feedback.best.san;

  const finish = () => {
    if (saving) clearSavedGame();
    onFinish({
      category,
      result: g.result ? `${g.result.title} ${g.result.detail}` : null,
      completed: g.lesson.completed,
      inProgress: g.lesson.slots,
      recall: classic ? claimed.current : undefined,
      moves: g.moves,
    });
  };

  const mat = material(g.fen);
  const other = color === 'w' ? 'b' : 'w';
  const myLead = color === 'w' ? mat.lead : -mat.lead;
  const bot = botLevel(strength);
  const phrase = currentPhrase(g.lesson);
  const next = g.lesson.slots.length;
  const nextIsOpen = Boolean(phrase.open?.[next]);
  const word = phrase.words[next];
  const within = narrow ? 'page' : 'container';
  // Below the desktop layout the side panel becomes a panel pulled up from the bottom edge.
  const pullUp = useMedia('(max-width: 1023.98px)');
  const [panelOpen, setPanelOpen] = useState(false);
  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPanelOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panelOpen]);
  // A question over the board closes the panel, so the two never stack.
  useEffect(() => {
    if (pending) setPanelOpen(false);
  }, [pending]);
  // On a phone the words are listed under the board; elsewhere in the side panel.
  const wordList: ReactNode = wordsInList && (
          <Card className="flex flex-col gap-2">
            <Eyebrow>Moves that carry a word · tap one to play it</Eyebrow>
            {g.labels.length === 0 ? (
              <div className="text-sm text-muted">{g.phase === 'player' ? 'No candidates this turn.' : 'Waiting…'}</div>
            ) : (
              <ul className="grid grid-cols-2 gap-1.5 list-none">
                {g.labels.map((l) => (
                  <li key={l.san}>
                    <button
                      type="button"
                      onClick={() => g.playerMove(l.from, l.to, l.promotion)}
                      className="w-full rounded-control border border-line bg-raised px-2.5 py-2 text-left cursor-pointer hover:bg-hover hover:border-accent active:scale-[0.98] transition-[background-color,border-color,transform] duration-(--t-fast)"
                    >
                      <span className="block font-semibold leading-tight">{l.word.it}</span>
                      <span className="flex items-center gap-1.5 font-mono text-xs text-muted mt-0.5">
                        {PIECE_GLYPH[l.piece]} {l.san}
                        {settings.showLevels && <LevelChip level={l.level} />}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
  );
  const drawn = isDraw(g.result);

  return (
    <div className="mx-auto max-w-[1240px] px-3 lg:px-6 py-3 lg:py-5 grid gap-4 lg:gap-6 lg:grid-cols-[minmax(300px,calc(100dvh-var(--chrome)))_minmax(320px,420px)] lg:justify-center lg:items-start"
      // Room the strips and buttons around the board need, so the whole column fits the window.
      style={{ '--chrome': classic ? '24.5rem' : '20rem' } as CSSProperties}
    >
      {/* Board column */}
      <div className="min-w-0 mx-auto w-full max-lg:max-w-[max(300px,min(100%,calc(100dvh-var(--chrome))))] max-lg:pb-24 flex flex-col gap-2">
        <SentenceStrip
          label={
            start
              ? `Try again · say this in ${language.name}`
              : !classic
                ? `Say this in ${language.name}`
                : g.keyMoment
                  ? 'Key moment · the best move carries the next word'
                  : `Your sentence in ${language.name}`
          }
          reason={classic ? null : g.lesson.reason}
          highlight={classic && g.keyMoment}
          onSay={(text) => speak(text, language.speech)}
          {...lessonBanner(g.lesson)}
        />

        <PlayerStrip
          who="bot"
          name={bot.name}
          detail={bot.elo >= FULL_STRENGTH_ELO ? 'full engine' : `Elo ${bot.elo}`}
          taken={mat.taken[other]}
          lead={-myLead}
          active={g.phase === 'bot'}
          thinking={g.phase === 'bot'}
        />

        <div className="relative aspect-square w-full rounded-control">
          <div className="rounded-control overflow-hidden shadow-2">
            <Chessboard
              options={{
                position: g.fen,
                boardOrientation: color === 'w' ? 'white' : 'black',
                allowDragging: g.phase === 'player',
                animationDurationInMs: PIECE_MS[settings.motion],
                showAnimations: settings.motion !== 'off',
                darkSquareStyle: { backgroundColor: 'var(--c-sq-dark)' },
                lightSquareStyle: { backgroundColor: 'var(--c-sq-light)' },
                squareStyles,
                allowDrawingArrows: false,
                // After a miss or a near-miss, point at the move that was best.
                arrows: [
                  ...(arrowOn && g.feedback && !g.feedback.playedLabel?.best && !sameAsPlayed
                    ? [{ startSquare: g.feedback.best.from, endSquare: g.feedback.best.to, color: '#3ecf8e' }]
                    : []),
                  ...(hint && g.bestNow ? [{ startSquare: g.bestNow.from, endSquare: g.bestNow.to, color: '#5aa2f7' }] : []),
                ],
                onPieceDrop: ({ sourceSquare, targetSquare }) => {
                  setSelected(null);
                  return targetSquare ? tryMove(sourceSquare, targetSquare) : false;
                },
                onSquareClick: ({ square }) => onSquare(square),
              }}
            />
          </div>
          {wordsOnBoard && (
            <WordChips
              key={g.fen}
              labels={g.labels}
              orientation={color}
              selected={selected}
              showScores={dev.showScores}
              showLevels={settings.showLevels}
              showKinds={dev.showKinds}
            />
          )}

          <QuizSheet modal={liveModal} id={modalId} within={within} />

          <Sheet open={promotion !== null} onClose={() => setPromotion(null)} label="Choose a piece" within={within}>
            <Eyebrow>Promote to</Eyebrow>
            <div className="grid grid-cols-4 gap-2 mt-3">
              {PROMOTION_PIECES.map((p) => (
                <button
                  key={p.piece}
                  type="button"
                  onClick={() => {
                    if (promotion) g.playerMove(promotion.from, promotion.to, p.piece);
                    setPromotion(null);
                  }}
                  className="rounded-control border border-line bg-raised py-3 flex flex-col items-center gap-1 cursor-pointer hover:bg-hover hover:border-accent transition-colors duration-(--t-fast)"
                >
                  <span className="text-3xl leading-none">{PIECE_GLYPH[p.piece]}</span>
                  <span className="text-xs font-semibold">{p.label}</span>
                </button>
              ))}
            </div>
          </Sheet>

          <Sheet
            open={g.phase === 'over' && g.result !== null && !pending}
            label={g.result?.title ?? 'Game over'}
            tone={g.result?.won ? 'good' : drawn ? 'neutral' : 'bad'}
            within={within}
          >
            {g.result && <GameOver result={g.result} built={builtCount} onFinish={finish} onUndo={g.canUndo ? g.undo : undefined} onHome={onHome} />}
          </Sheet>
        </div>

        <PlayerStrip
          who="you"
          name="You"
          detail={color === 'w' ? 'White' : 'Black'}
          taken={mat.taken[color]}
          lead={myLead}
          active={g.phase === 'player' || g.phase === 'claim'}
          side={
            <span role="status" className={cn('text-sm font-semibold', g.phase === 'player' ? 'text-ink' : 'text-muted')}>
              {status}
            </span>
          }
        />

        {narrow && wordList}

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            icon={<Undo2 size={15} />}
            disabled={!g.canUndo || pending !== null || (classic && tokens < COST.undo)}
            onClick={takeBack}
            title="Left arrow key"
          >
            Take back{classic && <span className="font-mono text-xs text-accent">−{COST.undo}</span>}
          </Button>
          <Button size="sm" icon={<Redo2 size={15} />} disabled={!g.canRedo} onClick={g.redo} title="Right arrow key">
            Redo
          </Button>
          <Button size="sm" variant={g.phase === 'over' ? 'primary' : 'ghost'} className="ml-auto" onClick={finish}>
            {g.phase === 'over' ? 'See what you learned' : 'End game'}
          </Button>
        </div>

        {classic && (
          <TokenBar
            tokens={tokens}
            hint={{ cost: COST.hint, disabled: g.phase !== 'player' || hint || tokens < COST.hint, onUse: () => spend(COST.hint, () => setHint(true)) }}
            peek={{ cost: COST.peek, disabled: g.phase !== 'player' || peek !== null || tokens < COST.peek, onUse: () => spend(COST.peek, () => void peekNow()) }}
            soft={{ cost: COST.soft, disabled: g.phase !== 'player' || g.botNext !== null || tokens < COST.soft, onUse: () => spend(COST.soft, () => g.setBotNext('soft')) }}
            notes={[
              peek,
              g.botNext === 'soft' && "The bot's next reply will be a weaker move.",
              g.botNext === 'hard' && "The bot's next reply will be its strongest.",
            ]}
          />
        )}
      </div>

      {/* Side panel: beside the board on a wide screen, pulled up from the bottom edge below that. */}
      {pullUp && (
        <AnimatePresence>
          {panelOpen && (
            <motion.div
              key="scrim"
              aria-hidden
              className="fixed inset-0 z-30 bg-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPanelOpen(false)}
            />
          )}
        </AnimatePresence>
      )}
      <aside
        aria-label="Game panel"
        className={cn(
          'min-w-0 flex flex-col',
          pullUp
            ? 'fixed inset-x-0 bottom-0 z-40 mx-auto max-w-2xl rounded-t-sheet border border-b-0 border-line bg-surface shadow-2 pb-[env(safe-area-inset-bottom)]'
            : 'gap-3',
        )}
      >
        {pullUp && (
          <motion.button
            type="button"
            aria-expanded={panelOpen}
            onClick={() => setPanelOpen((o) => !o)}
            onPanEnd={(_, info) => {
              if (info.offset.y < -24) setPanelOpen(true);
              else if (info.offset.y > 24) setPanelOpen(false);
            }}
            className="w-full touch-none cursor-pointer px-4 pt-2 pb-3 text-left"
          >
            <span aria-hidden className="mx-auto mb-2 block h-1 w-10 rounded-full bg-line-strong" />
            <span className="flex items-center gap-3">
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold uppercase tracking-wide text-muted">
                  Word {Math.min(next + 1, phrase.words.length)} of {phrase.words.length}
                </span>
                <span className="block truncate font-semibold">
                  {word ? <>Next: “{word.en}”</> : 'Sentence complete'}
                </span>
              </span>
              {g.feedback?.playedLevel && <LevelChip level={g.feedback.playedLevel} />}
              <span className="flex items-center gap-1 text-sm text-muted">
                {panelOpen ? 'Close' : 'Details'}
                <ChevronUp size={18} className={cn('transition-transform duration-(--t-base)', panelOpen && 'rotate-180')} />
              </span>
            </span>
          </motion.button>
        )}
        <AnimatePresence initial={false}>
          {(!pullUp || panelOpen) && (
            <motion.div
              key="panel"
              className={cn('flex flex-col gap-3', pullUp && 'max-h-[70dvh] overflow-y-auto overscroll-contain px-3 pb-3')}
              initial={pullUp ? { height: 0, opacity: 0 } : false}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
            <div className="flex items-center justify-between gap-2">
              <Chip>
                {category.name}
              </Chip>
              <span className="flex items-center gap-2 text-sm text-muted">
                {devMode && g.elo && (
                  <Chip tone="dev" className="font-mono">
                    Elo ≈ {g.elo.elo}
                    {g.elo.provisional ? '?' : ''}
                  </Chip>
                )}
                {builtCount} {builtCount === 1 ? 'phrase' : 'phrases'} done
              </span>
            </div>

            {g.error && (
              <Card tone="bad" className="text-sm">
                {g.error}
              </Card>
            )}

            <Tabs
              label="Game panel"
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'move', label: 'This move' },
                { value: 'phrases', label: `Phrases (${builtCount})` },
                { value: 'options', label: 'Options' },
              ]}
            />

            {tab === 'move' && (
              <>
                {category.tip && (
                  <details className="group rounded-card border border-line bg-surface px-4 py-3" open={builtCount === 0}>
                    <summary className="cursor-pointer list-none flex items-center gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                      <Lightbulb size={15} className="text-accent" /> How to remember: {category.name}
                    </summary>
                    <p className="text-sm text-ink-2 mt-2">{category.tip}</p>
                  </details>
                )}

                <Card tone="accent" className="flex flex-col gap-1.5">
                  <Eyebrow>
                    Now · word {Math.min(next + 1, phrase.words.length)} of {phrase.words.length}
                  </Eyebrow>
                  <div className="text-base font-semibold leading-snug">
                    {classic && !g.keyMoment ? (
                      <>
                        Play your move. A strong one offers <span className="text-accent">“{word?.en}”</span>.
                      </>
                    ) : classic ? (
                      <>
                        Find the best move. It carries <span className="text-accent">“{word?.en}”</span>.
                      </>
                    ) : nextIsOpen ? (
                      <>Your choice: several words fit here.</>
                    ) : (
                      <>
                        Find the word for <span className="text-accent">“{word?.en}”</span>.
                      </>
                    )}
                  </div>
                  <p className="text-sm text-muted">
                    {classic && !g.keyMoment
                      ? 'No words on the board this turn: just play chess. Claim the word with a quick question to earn a token.'
                      : classic
                        ? 'One move is clearly better than the rest here, so the words are on the board.'
                        : 'It sits on a good move. The bad moves carry words that do not fit.'}
                  </p>
                  {!classic && (
                    <details className="group text-sm">
                      <summary className="cursor-pointer list-none text-muted hover:text-ink-2 [&::-webkit-details-marker]:hidden">
                        <span className="inline-block transition-transform duration-(--t-base) group-open:rotate-90">›</span> How this
                        works
                      </summary>
                      <p className="text-ink-2 mt-1.5">
                        {nextIsOpen
                          ? 'Open choice: several words fit here, and each sits on a good move — pick any of them.'
                          : 'A few sound moves each carry a word that fits the phrase: the best move has the exact word, and other good moves have it too, or a close word. The bad moves carry words that do not fit — opposites, wrong forms or unrelated words. Know the word and you can rule out the bad moves; chess picks the best of the rest.'}
                      </p>
                    </details>
                  )}
                </Card>

                {!narrow && wordList}

                {g.feedback && <MoveCard feedback={g.feedback} language={language} />}
              </>
            )}

            {tab === 'phrases' && <PhraseList completed={g.lesson.completed} language={language} />}

            {tab === 'options' && (
              <>
                <Card className="flex flex-col gap-3.5">
                  <OptionRow label="Show words">
                    <Segmented<'board' | 'list'>
                      size="sm"
                      label="Show words"
                      value={settings.labelMode}
                      options={[
                        { value: 'board', label: 'On the board' },
                        { value: 'list', label: 'In a list' },
                      ]}
                      onChange={(labelMode) => onSettings({ labelMode })}
                    />
                  </OptionRow>
                  <OptionRow label="Best-move arrow">
                    <Segmented<string>
                      size="sm"
                      label="Best-move arrow"
                      value={String(settings.arrowSeconds)}
                      options={ARROW_OPTIONS}
                      onChange={(v) => onSettings({ arrowSeconds: Number(v) })}
                    />
                  </OptionRow>
                  <OptionRow label="Animations">
                    <Segmented<Motion>
                      size="sm"
                      label="Animations"
                      value={settings.motion}
                      options={MOTION_OPTIONS}
                      onChange={(motion) => onSettings({ motion })}
                    />
                  </OptionRow>
                  <Switch checked={settings.audio} onChange={(audio) => onSettings({ audio })}>
                    Speak finished phrases
                  </Switch>
                </Card>

                {devMode && (
                  <DevPanel
                      dev={dev}
                      onChange={updateDev}
                      labels={g.labels}
                      canReroll={g.phase === 'player'}
                      onReroll={g.reroll}
                      onLoadFen={g.loadFen}
                      fen={g.fen}
                      showLevels={settings.showLevels}
                      onShowLevels={(showLevels) => onSettings({ showLevels })}
                      elo={g.elo}
                    />
                )}
              </>
            )}
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </div>
  );
}
