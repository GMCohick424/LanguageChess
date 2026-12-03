import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { LANGUAGES, wordKey, type Language } from '../data/languages';
import type { Category, Phrase, Word } from '../data/types';
import { getEngine } from '../engine/stockfish';
import { evalMeaning, evalText } from '../game/chessNotes';
import { builtSentence, lookup, type CompletedPhrase, type Slot } from '../game/lesson';
import { makeQuestion, rungFor, type Question } from '../game/quiz';
import { useGame, type StartFrom } from '../game/useGame';
import {
  ARROW_OPTIONS,
  MOTION_OPTIONS,
  PIECE_MS,
  STUDY_OPTIONS,
  defaultDev,
  loadDev,
  loadProgress,
  saveDev,
  type DevConfig,
  type Motion,
  type Settings,
  type Study,
} from '../storage/progress';
import { DevPanel } from './DevPanel';
import { useNarrow } from './useNarrow';
import { Segmented } from './Home';
import { LevelTag, PhrasePanel, lessonBanner, speak } from './PhrasePanel';
import { SentenceBanner } from './SentenceBanner';
import { QuizCard, RebuildCard } from './Quiz';
import { PIECE_GLYPH, WordOverlay } from './WordOverlay';

export interface GameSummaryData {
  category: Category;
  result: string | null;
  completed: CompletedPhrase[];
  inProgress: Slot[];
  /** Classic play: the words claimed this game, for the recall check on the summary. */
  recall?: { word: Word; phraseId: string }[];
}

/** Classic play: tokens you start with, and what each kind of help costs. */
const START_TOKENS = 2;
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
}

const PROMOTION_PIECES = [
  { piece: 'q', label: 'Queen' },
  { piece: 'r', label: 'Rook' },
  { piece: 'b', label: 'Bishop' },
  { piece: 'n', label: 'Knight' },
];

export function Game({
  category,
  settings,
  onSettings,
  onFinish,
  onHome,
  language = LANGUAGES[0],
  start,
  classic = false,
  devMode = false,
}: Props) {
  // Colour and strength are fixed for the life of one game.
  // A replayed position is played from whichever side is to move in it.
  const [color] = useState<'w' | 'b'>(start ? (start.fen.split(' ')[1] as 'w' | 'b') : settings.color);
  const [strength] = useState(settings.botElo);
  // Without dev mode the saved dev tweaks are ignored, so the game plays as designed.
  const [dev, setDev] = useState<DevConfig>(() => (devMode ? loadDev() : defaultDev));
  const updateDev = (patch: Partial<DevConfig>) => {
    const next = { ...dev, ...patch };
    setDev(next);
    saveDev(next);
  };
  const g = useGame(category, color, strength, dev, language, start, classic);
  // Classic play: words are on the board only at key moments.
  const showWords = !classic || g.keyMoment;
  // Classic play: a strong move offers a word; claiming it (by answering) earns a token,
  // and tokens buy help with the chess.
  const [tokens, setTokens] = useState(START_TOKENS);
  const [hint, setHint] = useState(false);
  const [peek, setPeek] = useState<string | null>(null);
  const [modal, setModal] = useState<{ kind: 'claim'; q: Question } | { kind: 'rebuild'; phrase: Phrase } | null>(
    null,
  );
  const claimed = useRef<{ word: Word; phraseId: string }[]>([]);
  useEffect(() => {
    setHint(false);
    setPeek(null);
  }, [g.fen]);
  useEffect(() => {
    if (!g.claim) return;
    const { word, phraseId } = g.claim;
    const stat = loadProgress().words[wordKey(language.id, word.it)];
    const entry = lookup(language.lexicon, phraseId, word.it);
    setModal({
      kind: 'claim',
      q: makeQuestion({
        word,
        rung: rungFor(stat?.correct ?? 0),
        pool: category.phrases.flatMap((p) => p.words),
        close: [...(entry.forms ?? []), ...(entry.ant ?? [])],
        phrases: language.categories.flatMap((c) => c.phrases),
        fromPhraseId: phraseId,
      }),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.claim]);
  const settleClaim = (right: boolean) => {
    const offered = g.claim;
    if (right) {
      setTokens((t) => t + 1);
      if (offered) claimed.current.push(offered);
    } else if (settings.quizPenalty === 'token') setTokens((t) => Math.max(0, t - 1));
    // Set before the game goes on, so it applies to the reply the bot is about to make.
    else if (settings.quizPenalty === 'bot') g.setBotNext('hard');
    const done = g.resolveClaim(right);
    const phrase = done ? category.phrases.find((p) => p.id === done) : undefined;
    setModal(phrase && phrase.words.length > 1 ? { kind: 'rebuild', phrase } : null);
  };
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
        if (g.canUndo && !modal) takeBack();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelected(null);
        g.redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.undo, g.redo, g.canUndo, classic, tokens, modal]);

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

  const squareStyles: Record<string, CSSProperties> = {};
  if (g.lastMove) {
    squareStyles[g.lastMove.from] = { background: 'var(--sq-last)' };
    squareStyles[g.lastMove.to] = { background: 'var(--sq-last)' };
  }
  if (settings.labelMode === 'board' && showWords) {
    for (const l of g.labels) squareStyles[l.to] = { ...squareStyles[l.to], boxShadow: 'inset 0 0 0 3px var(--accent)' };
  }
  if (selected) {
    squareStyles[selected] = { ...squareStyles[selected], background: 'var(--sq-selected)' };
    for (const t of targets) {
      squareStyles[t] = {
        ...squareStyles[t],
        backgroundImage: 'radial-gradient(circle, rgba(20,30,25,.28) 22%, transparent 24%)',
      };
    }
  }

  const status =
    g.phase === 'over'
      ? `${g.result?.title ?? 'Game over'} ${g.result?.detail ?? ''}`
      : g.phase === 'bot'
        ? 'The bot is thinking…'
        : g.phase === 'loading'
          ? classic
            ? 'Reading the position…'
            : 'Placing words on the board…'
          : g.phase === 'claim'
            ? 'Strong move. Claim your word…'
            : hint
              ? 'Hint: follow the blue arrow.'
              : g.inCheck
                ? 'You are in check — your move.'
                : classic && g.keyMoment
                  ? 'Key moment — one move stands out.'
                  : 'Your move.';

  // In classic play a strong move has no label, so compare the squares to know the arrow would be redundant.
  const sameAsPlayed =
    classic && g.feedback?.classic && !g.feedback.classic.key && g.feedback.played.san === g.feedback.best.san;

  const finish = () =>
    onFinish({
      category,
      result: g.result ? `${g.result.title} ${g.result.detail}` : null,
      completed: g.lesson.completed, inProgress: g.lesson.slots,
      recall: classic ? claimed.current : undefined,
    });

  return (
    <div className="game">
      <SentenceBanner
        label={
          start
            ? `Try again · say this in ${language.name}`
            : !classic
              ? `Say this in ${language.name}`
              : g.keyMoment
                ? '★ Key moment — the best move carries the next word'
                : `Your sentence in ${language.name} — a strong move offers the next word`
        }
        reason={classic ? null : g.lesson.reason}
        {...lessonBanner(g.lesson)}
      />
      <div className="board-column">
        <div className="board-wrap">
          <Chessboard
            options={{
              position: g.fen,
              boardOrientation: color === 'w' ? 'white' : 'black',
              allowDragging: g.phase === 'player',
              animationDurationInMs: PIECE_MS[settings.motion],
              showAnimations: settings.motion !== 'off',
              darkSquareStyle: { backgroundColor: 'var(--sq-dark)' },
              lightSquareStyle: { backgroundColor: 'var(--sq-light)' },
              squareStyles,
              allowDrawingArrows: false,
              // After a miss or a near-miss, point at the move that was best.
              arrows: [
                ...(arrowOn && g.feedback && (!g.feedback.playedLabel?.best || settings.study === 'chess') && !sameAsPlayed
                  ? [{ startSquare: g.feedback.best.from, endSquare: g.feedback.best.to, color: '#2f9e5b' }]
                  : []),
                ...(hint && g.bestNow
                  ? [{ startSquare: g.bestNow.from, endSquare: g.bestNow.to, color: '#2f6fd0' }]
                  : []),
              ],
              onPieceDrop: ({ sourceSquare, targetSquare }) => {
                setSelected(null);
                return targetSquare ? tryMove(sourceSquare, targetSquare) : false;
              },
              onSquareClick: ({ square }) => onSquare(square),
            }}
          />
          {settings.labelMode === 'board' && !narrow && showWords && (
            <WordOverlay
              labels={g.labels}
              orientation={color}
              selected={selected}
              showScores={dev.showScores}
              hideWords={settings.study === 'italian'}
              showLevels={settings.showLevels}
              showKinds={dev.showKinds}
            />
          )}
          {g.phase === 'over' && g.result && (
            <div className="game-over" role="alertdialog" aria-label={g.result.title}>
              <div className={`game-over-box ${g.result.won ? 'won' : ''}`}>
                <div className="game-over-icon" aria-hidden>
                  {g.result.won ? '♚' : g.result.title === 'Draw' ? '½' : '♔'}
                </div>
                <h2>{g.result.title}</h2>
                <p>{g.result.detail}</p>
                <p className="muted">
                  You built {builtCount} {builtCount === 1 ? 'phrase' : 'phrases'} this game.
                </p>
                <div className="game-over-actions">
                  <button className="primary" onClick={finish}>
                    See what you learned
                  </button>
                  <button className="secondary" onClick={onHome}>
                    Back to main page
                  </button>
                  {g.canUndo && (
                    <button className="link" onClick={g.undo}>
                      ← Take back the last move
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          {modal && (
            <div className="promotion" role="dialog" aria-label="Word question">
              {modal.kind === 'claim' ? (
                <QuizCard
                  key={modal.q.word.it + g.fen}
                  q={modal.q}
                  language={language}
                  eyebrow="Strong move · claim your word"
                  onDone={settleClaim}
                  after={(right) =>
                    right
                      ? 'It joins your sentence, and you gain a token.'
                      : `The word stays open for your next strong move.${
                          settings.quizPenalty === 'token'
                            ? ' You lose a token.'
                            : settings.quizPenalty === 'bot'
                              ? ' The bot plays its strongest reply.'
                              : ''
                        }`
                  }
                />
              ) : (
                <RebuildCard
                  key={modal.phrase.id}
                  phrase={modal.phrase}
                  eyebrow={`Sentence complete · rebuild it from memory for ${REBUILD_REWARD} tokens`}
                  onDone={(right) => {
                    if (right) setTokens((t) => t + REBUILD_REWARD);
                    setModal(null);
                  }}
                />
              )}
            </div>
          )}
          {promotion && (
            <div className="promotion" role="dialog" aria-label="Choose a piece">
              <div className="promotion-box">
                <div className="eyebrow">Promote to</div>
                <div className="promotion-buttons">
                  {PROMOTION_PIECES.map((p) => (
                    <button
                      key={p.piece}
                      onClick={() => {
                        g.playerMove(promotion.from, promotion.to, p.piece);
                        setPromotion(null);
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <button className="link" onClick={() => setPromotion(null)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="board-foot">
          <div className={`status ${g.phase}`} role="status">
            {status}
          </div>
          <div className="history-buttons">
            <button className="secondary small" disabled={!g.canUndo || modal !== null || (classic && tokens < COST.undo)} onClick={takeBack} title="Left arrow key">
              ← Take back{classic ? ` (${COST.undo})` : ''}
            </button>
            <button className="secondary small" disabled={!g.canRedo} onClick={g.redo} title="Right arrow key">
              Redo →
            </button>
            <button className={g.phase === 'over' ? 'primary small' : 'secondary small'} onClick={finish}>
              {g.phase === 'over' ? 'See what you learned' : 'End game'}
            </button>
          </div>
        </div>
        {classic && (
          <div className="token-bar">
            <span className="token-count" title="Claim words to earn tokens. Rebuilding a finished sentence earns two.">
              🪙 {tokens} {tokens === 1 ? 'token' : 'tokens'}
            </span>
            <button
              className="secondary small"
              disabled={g.phase !== 'player' || hint || tokens < COST.hint}
              onClick={() => spend(COST.hint, () => setHint(true))}
              title="Show a strong move"
            >
              💡 Hint ({COST.hint})
            </button>
            <button
              className="secondary small"
              disabled={g.phase !== 'player' || peek !== null || tokens < COST.peek}
              onClick={() => spend(COST.peek, () => void peekNow())}
              title="See who is ahead and what the bot is threatening"
            >
              👁 Peek ({COST.peek})
            </button>
            <button
              className="secondary small"
              disabled={g.phase !== 'player' || g.botNext !== null || tokens < COST.soft}
              onClick={() => spend(COST.soft, () => g.setBotNext('soft'))}
              title="The bot's next reply will be a weaker move"
            >
              🎯 Soft reply ({COST.soft})
            </button>
            {peek && <p className="peek">{peek}</p>}
            {g.botNext === 'soft' && <p className="peek">The bot's next reply will be a weaker move.</p>}
            {g.botNext === 'hard' && <p className="peek">The bot's next reply will be its strongest.</p>}
          </div>
        )}
      </div>

      <aside className="side-column">
        <div className="side-head">
          <span className="category-pill">
            {category.icon} {category.name}
          </span>
          <span className="score">
            {devMode && g.elo && (
              <span className="elo-chip" title="Rough rating estimate from this game's moves. A dev feature.">
                Elo ≈ {g.elo.elo}
                {g.elo.provisional ? '?' : ''} <span className="dev-tag">dev</span>
              </span>
            )}
            {g.lesson.completed.length} {g.lesson.completed.length === 1 ? 'phrase' : 'phrases'} done
          </span>
        </div>

        {g.error && <div className="card feedback bad">{g.error}</div>}

        <div className="tabs" role="tablist" aria-label="Game panel">
          {(
            [
              ['move', 'This move'],
              ['phrases', `Phrases built (${builtCount})`],
              ['options', 'Options'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? 'active' : ''}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'move' && (
          <>
        {category.tip && (
          <details className="card tip" open={builtCount === 0}>
            <summary>💡 How to remember: {category.name}</summary>
            <p>{category.tip}</p>
          </details>
        )}

        <PhrasePanel
          view="move"
          lesson={g.lesson}
          feedback={g.feedback}
          study={settings.study}
          language={language}
          classic={classic ? { key: g.keyMoment } : undefined}
          between={
            <>
        {(settings.labelMode === 'list' || narrow) && showWords && (
          <div className="card">
            <div className="eyebrow">Moves that carry a word — tap one to play it</div>
            {g.labels.length === 0 ? (
              <div className="muted">{g.phase === 'player' ? 'No candidates this turn.' : 'Waiting…'}</div>
            ) : (
              <ul className="candidate-list">
                {g.labels.map((l) => (
                  <li key={l.san}>
                    <button onClick={() => g.playerMove(l.from, l.to, l.promotion)}>
                      <span className="san">
                        {PIECE_GLYPH[l.piece]} {l.san}
                      </span>
                      {settings.showLevels && <LevelTag level={l.level} />}
                      <span className="cand-word">{settings.study === 'italian' ? '• • •' : l.word.it}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

            </>
          }
        />
          </>
        )}

        {tab === 'phrases' && (
          <PhrasePanel view="phrases" lesson={g.lesson} feedback={g.feedback} study={settings.study} language={language} />
        )}

        {tab === 'options' && (
          <>
        <div className="controls card">
          <div className="eyebrow">Options</div>
          <Segmented<Study>
            label="Study"
            value={settings.study}
            options={STUDY_OPTIONS.map((o) => ({
              value: o.value,
              label: o.value === 'italian' ? `Study ${language.name}` : o.label,
            }))}
            onChange={(study) => onSettings({ study })}
          />
          <span className="muted study-blurb">{STUDY_OPTIONS.find((o) => o.value === settings.study)!.blurb}</span>
          <Segmented<'board' | 'list'>
            label="Words"
            value={settings.labelMode}
            options={[
              { value: 'board', label: 'On board' },
              { value: 'list', label: 'Notation list' },
            ]}
            onChange={(labelMode) => onSettings({ labelMode })}
          />
          <Segmented<string>
            label="Best-move arrow"
            value={String(settings.arrowSeconds)}
            options={ARROW_OPTIONS}
            onChange={(v) => onSettings({ arrowSeconds: Number(v) })}
          />
          <Segmented<Motion>
            label="Animations"
            value={settings.motion}
            options={MOTION_OPTIONS}
            onChange={(motion) => onSettings({ motion })}
          />
          <label className="check">
            <input type="checkbox" checked={settings.audio} onChange={(e) => onSettings({ audio: e.target.checked })} />
            Speak finished phrases
          </label>
        </div>

        {devMode && <DevPanel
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
        />}
          </>
        )}
      </aside>
    </div>
  );
}
