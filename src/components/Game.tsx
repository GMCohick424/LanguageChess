import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Chessboard } from 'react-chessboard';
import { LANGUAGES, type Language } from '../data/languages';
import type { Category } from '../data/types';
import { builtSentence, type CompletedPhrase, type Slot } from '../game/lesson';
import { makeQuestion, type Question } from '../game/quiz';
import { useGame, type StartFrom } from '../game/useGame';
import {
  ARROW_OPTIONS,
  MOTION_OPTIONS,
  PIECE_MS,
  STUDY_OPTIONS,
  loadDev,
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
import { PIECE_GLYPH, PIECE_NAME, WordOverlay } from './WordOverlay';

export interface GameSummaryData {
  category: Category;
  result: string | null;
  completed: CompletedPhrase[];
  inProgress: Slot[];
}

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
}: Props) {
  // Colour and strength are fixed for the life of one game.
  // A replayed position is played from whichever side is to move in it.
  const [color] = useState<'w' | 'b'>(start ? (start.fen.split(' ')[1] as 'w' | 'b') : settings.color);
  const [strength] = useState(settings.strength);
  const [dev, setDev] = useState<DevConfig>(loadDev);
  const updateDev = (patch: Partial<DevConfig>) => {
    const next = { ...dev, ...patch };
    setDev(next);
    saveDev(next);
  };
  const g = useGame(category, color, strength, dev, language, start, classic);
  // Classic play: words are on the board only at key moments.
  const showWords = !classic || g.keyMoment;
  // Classic play: a hint or a take-back is paid for with a quick word question.
  const [quiz, setQuiz] = useState<{ purpose: 'hint' | 'undo'; q: Question; picked: number | null } | null>(null);
  const [hint, setHint] = useState<'arrow' | 'piece' | null>(null);
  useEffect(() => setHint(null), [g.fen]);
  const ask = (purpose: 'hint' | 'undo') => {
    const known = [...g.lesson.completed.flatMap((c) => c.slots), ...g.lesson.slots].map((x) => x.word);
    const q = makeQuestion(known, category.phrases.flatMap((p) => p.words));
    if (q) setQuiz({ purpose, q, picked: null });
    else if (purpose === 'undo') g.undo();
    else setHint('arrow');
  };
  const settleQuiz = () => {
    if (!quiz || quiz.picked === null) return;
    const right = quiz.picked === quiz.q.answer;
    if (quiz.purpose === 'undo') g.undo();
    // A right answer shows the move; a wrong one still says which piece to look at.
    else setHint(right ? 'arrow' : 'piece');
    setQuiz(null);
  };
  const takeBack = () => (classic ? ask('undo') : g.undo());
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
        if (g.canUndo) takeBack();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelected(null);
        g.redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.undo, g.redo, g.canUndo, classic, g.lesson]);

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
          : hint === 'piece' && g.bestNow
            ? `Hint: look at your ${PIECE_NAME[g.bestNow.piece]}.`
            : hint === 'arrow'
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
                : `Your sentence in ${language.name} — every strong move earns a word`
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
                ...(hint === 'arrow' && g.bestNow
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
          {quiz && (
            <div className="promotion" role="dialog" aria-label="Word question">
              <div className="promotion-box quiz-box">
                <div className="eyebrow">
                  {quiz.purpose === 'hint' ? 'For a hint' : 'To take the move back'} · one quick question
                </div>
                <div className="quiz-word">
                  What does <em className="it">{quiz.q.word.it}</em> mean?
                </div>
                <div className="quiz-options">
                  {quiz.q.options.map((o, i) => (
                    <button
                      key={o}
                      disabled={quiz.picked !== null}
                      className={
                        quiz.picked === null ? '' : i === quiz.q.answer ? 'good' : i === quiz.picked ? 'bad' : ''
                      }
                      onClick={() => setQuiz({ ...quiz, picked: i })}
                    >
                      {o}
                    </button>
                  ))}
                </div>
                {quiz.picked !== null && (
                  <>
                    <p className="quiz-result" role="status">
                      {quiz.picked === quiz.q.answer
                        ? quiz.purpose === 'hint'
                          ? '✓ Right. Here is your hint.'
                          : '✓ Right. Taking the move back.'
                        : `✗ It means “${quiz.q.word.en}”. ${quiz.purpose === 'hint' ? 'You still get a smaller hint: which piece to look at.' : 'The move is taken back anyway.'}`}
                    </p>
                    <button className="primary" onClick={settleQuiz}>
                      Continue
                    </button>
                  </>
                )}
                {quiz.picked === null && (
                  <button className="link" onClick={() => setQuiz(null)}>
                    Cancel
                  </button>
                )}
              </div>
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
            {classic && (
              <button
                className="secondary small"
                disabled={g.phase !== 'player' || hint === 'arrow'}
                onClick={() => ask('hint')}
              >
                💡 Hint
              </button>
            )}
            <button className="secondary small" disabled={!g.canUndo} onClick={takeBack} title="Left arrow key">
              ← Take back
            </button>
            <button className="secondary small" disabled={!g.canRedo} onClick={g.redo} title="Right arrow key">
              Redo →
            </button>
            <button className={g.phase === 'over' ? 'primary small' : 'secondary small'} onClick={finish}>
              {g.phase === 'over' ? 'See what you learned' : 'End game'}
            </button>
          </div>
        </div>
      </div>

      <aside className="side-column">
        <div className="side-head">
          <span className="category-pill">
            {category.icon} {category.name}
          </span>
          <span className="score">
            {g.elo && (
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
          </>
        )}
      </aside>
    </div>
  );
}
