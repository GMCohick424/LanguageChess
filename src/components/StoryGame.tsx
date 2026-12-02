import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Chessboard } from 'react-chessboard';
import { countSentences, joinPieces, storyTrees } from '../data/italian/story';
import { moveLevel, type Label } from '../game/lesson';
import { useStory, type BuiltSentence, type StoryFeedback, type StoryOption } from '../game/useStory';
import { PIECE_MS, type Settings } from '../storage/progress';
import { speak } from './PhrasePanel';
import { OptionList } from './QuickModes';
import { useNarrow } from './useNarrow';
import { SentenceBanner, type BannerWord } from './SentenceBanner';
import { PIECE_GLYPH, PIECE_NAME, WordOverlay } from './WordOverlay';

interface Props {
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
  onHome: () => void;
}

const ORDINAL = ['', 'top', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
const rankText = (rank: number) => (rank === 1 ? "the engine's top move" : `the engine's ${ORDINAL[rank] ?? `${rank}th`} choice`);
const pawns = (loss: number) => (loss > 5000 ? 'a forced mate' : `${(loss / 100).toFixed(1)} pawns`);

/** The pieces placed so far, plus a marker for the next one, for the large banner. */
export function storyBanner(path: readonly { it: string; en: string }[], waiting = true): BannerWord[] {
  const words: BannerWord[] = path.map((p, i) => ({
    text: i === 0 ? p.it[0].toUpperCase() + p.it.slice(1) : p.it,
    gloss: p.en,
    state: 'correct',
  }));
  if (waiting && words.length > 0) words.push({ text: '?', state: 'next' });
  return words;
}

function OptionRow({ option, before, played }: { option: StoryOption; before: StoryFeedback['before']; played: boolean }) {
  const path = [...before, option.branch];
  return (
    <li className={`story-option ${played ? 'played' : ''}`}>
      <div className="story-option-head">
        <span className="san">
          {PIECE_GLYPH[option.piece]} {option.san}
        </span>
        <em className="it">{option.branch.it}</em>
        <span className="muted">“{option.branch.en}”</span>
        {played && <span className="tag">you played</span>}
        {option.rank === 1 && <span className="tag best">best move</span>}
      </div>
      <div className="story-option-info">{option.branch.info}</div>
      <div className="story-option-leads">
        → {joinPieces(path, 'it', !option.branch.next)} <span className="muted">({joinPieces(path, 'en', !option.branch.next)})</span>
      </div>
    </li>
  );
}

function FeedbackCard({ f }: { f: StoryFeedback }) {
  const chess =
    f.rank === null
      ? 'Outside the engine’s top choices.'
      : f.rank === 1
        ? 'The engine’s top move.'
        : `${rankText(f.rank)[0].toUpperCase()}${rankText(f.rank).slice(1)}, about ${pawns(f.loss ?? 0)} behind the best.`;
  return (
    <div className={`card feedback ${f.chosen ? 'correct' : 'close'}`} role="status">
      <div className="feedback-title">
        {f.chosen ? `✓ ${f.played.san} added “${f.chosen.branch.it}”` : `≈ ${f.played.san} carried no words`}
      </div>
      <dl className="rows">
        {f.chosen ? (
          <>
            <dt>Meaning</dt>
            <dd>
              <em className="it">{f.chosen.branch.it}</em> — “{f.chosen.branch.en}”
            </dd>
            <dt>Grammar</dt>
            <dd>{f.chosen.branch.info}</dd>
          </>
        ) : (
          <>
            <dt>Result</dt>
            <dd>
              {f.sameSquare && (
                <>
                  You moved your {PIECE_NAME[f.played.piece]} to {f.played.to}, but “{f.sameSquare.branch.it}” on that
                  square belonged to the {PIECE_NAME[f.sameSquare.piece]} move {f.sameSquare.san}.{' '}
                </>
              )}
              Your sentence waits where it was.
            </dd>
          </>
        )}
        <dt>Chess</dt>
        <dd>{chess}</dd>
      </dl>

      {f.completed && (
        <div className="facts">
          <div className="facts-title">Sentence complete</div>
          <div className="so-far">
            <mark>{f.completed.it}</mark>
          </div>
          <div className="fact">{f.completed.en}</div>
          <div className="fact muted">A new sentence starts on your next move.</div>
        </div>
      )}

      <div className="facts">
        <div className="facts-title">What each move would have said</div>
        <ul className="story-options">
          {f.options.map((o) => (
            <OptionRow key={o.san} option={o} before={f.before} played={o === f.chosen} />
          ))}
        </ul>
      </div>
    </div>
  );
}

function BuiltCard({ sentence, open }: { sentence: BuiltSentence; open: boolean }) {
  return (
    <details className="card finished" open={open}>
      <summary>
        <span className="finished-it">{sentence.it}</span>
        <span className="finished-en">{sentence.en}</span>
      </summary>
      <ul className="piece-list">
        {sentence.pieces.map((p, i) => (
          <li key={i}>
            <em className="it">{p.it}</em> — “{p.en}”. <span className="muted">{p.info}</span>
          </li>
        ))}
      </ul>
      <div className="finished-foot">
        <button className="link" onClick={() => speak(sentence.it)}>
          🔊 Hear it
        </button>
        <span className="muted">{sentence.theme}</span>
      </div>
    </details>
  );
}

export function StoryGame({ settings, onSettings, onHome }: Props) {
  const [color] = useState(settings.color);
  const [strength] = useState(settings.strength);
  const g = useStory({ color, strength });
  const [selected, setSelected] = useState<string | null>(null);
  const [showMeanings, setShowMeanings] = useState(false);
  const [ended, setEnded] = useState(false);
  const narrow = useNarrow();

  const builtCount = g.built.length;
  useEffect(() => {
    const last = g.built[builtCount - 1];
    if (last && settings.audio) speak(last.it);
    // Speak once per finished sentence.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [builtCount]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return;
      if (e.key === 'ArrowLeft' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setSelected(null);
        g.undo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [g.undo]);

  const targets = useMemo(() => (selected ? g.targetsFrom(selected) : []), [selected, g]);
  const labels: Label[] = useMemo(
    () => g.options.map((o) => ({ ...o, word: { it: o.branch.it, en: o.branch.en }, relation: 'option' as const, level: moveLevel(o.loss, { best: o.rank === 1 }), best: o.rank === 1 })),
    [g.options],
  );
  const total = useMemo(() => storyTrees.reduce((n, t) => n + countSentences(t.start), 0), []);

  if (ended) {
    return (
      <div className="summary">
        <h1>{g.result ? `${g.result.title} ${g.result.detail}` : 'Game ended'}</h1>
        <p className="muted">🧩 Sentence builder</p>
        <div className="stat-row">
          <div className="stat">
            <span className="stat-value">{g.built.length}</span>
            <span className="stat-label">sentences built</span>
          </div>
          <div className="stat">
            <span className="stat-value">{g.built.reduce((n, s) => n + s.pieces.length, 0)}</span>
            <span className="stat-label">pieces placed</span>
          </div>
          <div className="stat">
            <span className="stat-value">{total}</span>
            <span className="stat-label">sentences possible in all</span>
          </div>
        </div>
        {g.built.length > 0 && (
          <section className="finished-list">
            <div className="eyebrow">Sentences you built</div>
            {g.built.map((s, i) => (
              <BuiltCard key={i} sentence={s} open />
            ))}
          </section>
        )}
        <div className="summary-actions">
          <button className="primary" onClick={onHome}>
            Back to main page
          </button>
        </div>
      </div>
    );
  }

  const onSquare = (square: string | null) => {
    if (!square || g.phase !== 'player') return;
    if (selected && selected !== square && targets.includes(square)) {
      g.playerMove(selected, square);
      setSelected(null);
    } else if (g.isOwnPiece(square)) setSelected(square === selected ? null : square);
    else setSelected(null);
  };

  const squareStyles: Record<string, CSSProperties> = {};
  if (g.lastMove) {
    squareStyles[g.lastMove.from] = { background: 'var(--sq-last)' };
    squareStyles[g.lastMove.to] = { background: 'var(--sq-last)' };
  }
  for (const o of g.options) squareStyles[o.to] = { ...squareStyles[o.to], boxShadow: 'inset 0 0 0 3px var(--accent)' };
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
          ? 'Finding the best moves…'
          : g.inCheck
            ? 'You are in check — your move.'
            : 'Your move.';

  return (
    <div className="game">
      <SentenceBanner
        label={`🧩 ${g.theme.title}`}
        english={g.path.length > 0 ? joinPieces(g.path, 'en', false) : undefined}
        words={storyBanner(g.path, g.phase !== 'over')}
        emptyText="Pick any labelled move to start a sentence."
      />
      <div className="board-column">
        <div className="board-wrap">
          <Chessboard
            options={{
              position: g.fen,
              boardOrientation: color === 'w' ? 'white' : 'black',
              allowDragging: g.phase === 'player',
              allowDrawingArrows: false,
              animationDurationInMs: PIECE_MS[settings.motion],
              showAnimations: settings.motion !== 'off',
              darkSquareStyle: { backgroundColor: 'var(--sq-dark)' },
              lightSquareStyle: { backgroundColor: 'var(--sq-light)' },
              squareStyles,
              onPieceDrop: ({ sourceSquare, targetSquare }) => {
                setSelected(null);
                return targetSquare ? g.playerMove(sourceSquare, targetSquare) : false;
              },
              onSquareClick: ({ square }) => onSquare(square),
            }}
          />
          {!narrow && <WordOverlay labels={labels} orientation={color} selected={selected} />}
          {g.phase === 'over' && g.result && (
            <div className="game-over" role="alertdialog" aria-label={g.result.title}>
              <div className={`game-over-box ${g.result.won ? 'won' : ''}`}>
                <div className="game-over-icon" aria-hidden>
                  {g.result.won ? '♚' : g.result.title === 'Draw' ? '½' : '♔'}
                </div>
                <h2>{g.result.title}</h2>
                <p>{g.result.detail}</p>
                <p className="muted">
                  You built {builtCount} {builtCount === 1 ? 'sentence' : 'sentences'} this game.
                </p>
                <div className="game-over-actions">
                  <button className="primary" onClick={() => setEnded(true)}>
                    See what you built
                  </button>
                  <button className="secondary" onClick={onHome}>
                    Back to main page
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="board-foot">
          <div className={`status ${g.phase}`} role="status">
            {status}
          </div>
          <div className="history-buttons">
            <button className="secondary small" disabled={!g.canUndo} onClick={g.undo} title="Left arrow key">
              ← Take back
            </button>
          </div>
        </div>
        {narrow && g.options.length > 0 && <OptionList options={g.options} onPlay={(o) => g.playerMove(o.from, o.to)} />}
      </div>

      <aside className="side-column">
        <div className="side-head">
          <span className="category-pill">🧩 {g.theme.title}</span>
          <span className="score">
            {builtCount} {builtCount === 1 ? 'sentence' : 'sentences'} built
          </span>
        </div>

        {g.error && <div className="card feedback missed">{g.error}</div>}

        <details className="card how" open={g.built.length === 0 && g.path.length === 0}>
          <summary>How this works</summary>
          <p>
            Every word on the board continues the sentence correctly — they just say different things. Each one sits
            on one of the engine's best moves, so choose by what you want to say, or by the move you like.
          </p>
          <label className="check">
            <input type="checkbox" checked={showMeanings} onChange={(e) => setShowMeanings(e.target.checked)} />
            Show what each option means before I move
          </label>
        </details>
        {showMeanings && g.options.length > 0 && (
          <div className="card">
            <div className="eyebrow">This turn's options</div>
            <ul className="candidate-list story-preview">
              {g.options.map((o) => (
                <li key={o.san}>
                  <button onClick={() => g.playerMove(o.from, o.to)}>
                    <span className="san">
                      {PIECE_GLYPH[o.piece]} {o.san}
                    </span>
                    <span className="cand-word">{o.branch.it}</span>
                    <span className="muted">“{o.branch.en}”</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {g.feedback && <FeedbackCard f={g.feedback} />}

        {g.built.length > 0 && (
          <div className="finished-list">
            <div className="eyebrow">Sentences you have built ({g.built.length})</div>
            {[...g.built].reverse().map((s, i) => (
              <BuiltCard key={g.built.length - i} sentence={s} open={i === 0} />
            ))}
          </div>
        )}

        <div className="controls">
          <label className="check">
            <input type="checkbox" checked={settings.audio} onChange={(e) => onSettings({ audio: e.target.checked })} />
            Speak finished sentences
          </label>
          <button className="secondary" onClick={() => setEnded(true)}>
            End game
          </button>
        </div>
      </aside>
    </div>
  );
}
