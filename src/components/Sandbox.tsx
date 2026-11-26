import { useState, type CSSProperties } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import type { Language } from '../data/languages';
import { getEngine } from '../engine/stockfish';
import { isBrilliant } from '../game/chessNotes';
import {
  LEVELS,
  assignLabels,
  distractorPool,
  lookup,
  moveKey,
  moveLevel,
  naturalness,
  type Candidate,
  type Label,
  type Level,
} from '../game/lesson';
import { ALL_MOVES, toCandidate } from '../game/useGame';
import { THEMES, type Settings } from '../storage/progress';
import { LevelTag } from './PhrasePanel';
import { SentenceBanner } from './SentenceBanner';

interface Props {
  language: Language;
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
  /** Open the real game at a position, to try something that only happens in play. */
  onPlayPosition: (fen: string) => void;
  onHome: () => void;
}

const POSITIONS: { name: string; fen: string }[] = [
  { name: 'Start', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
  { name: 'Italian opening', fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4' },
  { name: 'Middlegame', fen: 'r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P1B2/2PBPN2/PP1N1PPP/R2QK2R w KQ - 0 8' },
  { name: 'Piece sacrifice', fen: 'r4rk1/ppp2ppp/8/8/8/3B4/PPP2PPP/3Q2K1 w - - 0 1' },
  { name: 'Mate in one', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1' },
  { name: 'Promotion', fen: '8/4P1k1/8/8/8/8/6K1/8 w - - 0 1' },
];

const RELATION: Record<string, string> = {
  target: 'exact word',
  option: 'also right',
  synonym: 'close word',
  form: 'wrong form',
  antonym: 'opposite',
  unrelated: 'unrelated',
};

interface Row extends Candidate {
  loss: number;
  level: Level;
  natural: number;
  label?: Label;
}

const SAMPLE_LEVELS = Object.keys(LEVELS) as Level[];

/** A place to try parts of the app on their own: how words are dealt, the colour schemes, promotion. */
export function Sandbox({ language, settings, onSettings, onPlayPosition, onHome }: Props) {
  const [fen, setFen] = useState(POSITIONS[0].fen);
  const [maxLabels, setMaxLabels] = useState(8);
  const [validMoves, setValidMoves] = useState(4);
  const [depth, setDepth] = useState(10);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const phrases = language.categories.flatMap((c) => c.phrases);
  const phrase = phrases[phraseIndex % phrases.length];
  const category = language.categories.find((c) => c.phrases.includes(phrase))!;
  const target = phrase.words[0];

  let valid = true;
  try {
    new Chess(fen.trim());
  } catch {
    valid = false;
  }

  const analyse = async () => {
    setBusy(true);
    setError(null);
    try {
      const chess = new Chess(fen.trim());
      const lines = await getEngine().analyse(chess.fen(), ALL_MOVES, depth);
      const cands = lines.map((l) => toCandidate(chess, l)).filter((c): c is Candidate => c !== null);
      cands.forEach((c, i) => {
        const loss = cands[0].score - c.score;
        const other = cands[i === 0 ? 1 : 0];
        c.brilliant =
          loss <= 15 &&
          isBrilliant(chess.fen(), c, { loss, bestScore: cands[0].score, nextBestScore: other ? other.score : null });
      });
      const labels = assignLabels(
        cands,
        target,
        distractorPool(category.phrases, phrase),
        { ...lookup(language.lexicon, phrase.id, target.it), options: phrase.open?.[0] },
        phrase.words,
        { maxLabels, validMoves, goodLoss: 35, weakLoss: 70 },
      );
      const byMove = new Map(labels.map((l) => [moveKey(l), l]));
      setRows(
        cands.map((c, i) => {
          const loss = cands[0].score - c.score;
          return {
            ...c,
            loss,
            level: moveLevel(loss, { best: i === 0, book: c.book, brilliant: c.brilliant }),
            natural: naturalness(c),
            label: byMove.get(moveKey(c)),
          };
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The analysis failed.');
    }
    setBusy(false);
  };

  const nextTheme = () => {
    const i = THEMES.findIndex((t) => t.id === settings.theme);
    onSettings({ theme: THEMES[(i + 1) % THEMES.length].id });
  };

  return (
    <div className="summary sandbox">
      <h1>🧪 Sandbox</h1>
      <p className="muted">
        A place to try parts of the app on their own. Nothing here is saved to your progress.
      </p>

      <section className="card">
        <div className="eyebrow">How words are dealt to moves</div>
        <p className="note">
          Pick a position and a phrase. The engine scores every legal move, and the table shows what the game would do
          with each: its level, how natural it looks, and which word it would carry. Run it twice to see what is
          random (which word goes where) and what is fixed (scores and levels).
        </p>
        <div className="dev-row">
          {POSITIONS.map((p) => (
            <button
              key={p.name}
              className={`secondary small ${p.fen === fen ? 'chosen' : ''}`}
              onClick={() => {
                setFen(p.fen);
                setRows(null);
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
        <input
          className={`dev-fen ${valid ? '' : 'error'}`}
          value={fen}
          aria-label="Position (FEN)"
          onChange={(e) => {
            setFen(e.target.value);
            setRows(null);
          }}
        />
        <div className="sandbox-grid">
          <div className="sandbox-board">
            {valid && (
              <Chessboard
                options={{
                  position: fen.trim(),
                  allowDragging: false,
                  allowDrawingArrows: false,
                  showAnimations: false,
                  boardOrientation: fen.split(' ')[1] === 'b' ? 'black' : 'white',
                  darkSquareStyle: { backgroundColor: 'var(--sq-dark)' },
                  lightSquareStyle: { backgroundColor: 'var(--sq-light)' },
                }}
              />
            )}
          </div>
          <div className="sandbox-controls">
            <label className="dev-slider">
              <span className="dev-slider-head">
                <span>Phrase</span>
                <output>
                  “{phrase.it}” → first word <em className="it">{target.it}</em>
                </output>
              </span>
              <input
                type="range"
                min={0}
                max={phrases.length - 1}
                value={phraseIndex % phrases.length}
                onChange={(e) => {
                  setPhraseIndex(Number(e.target.value));
                  setRows(null);
                }}
              />
            </label>
            {(
              [
                ['Moves that carry a word', maxLabels, setMaxLabels, 2, 30],
                ['Sound moves with a fitting word', validMoves, setValidMoves, 1, 6],
                ['Engine depth', depth, setDepth, 4, 16],
              ] as const
            ).map(([label, value, set, min, max]) => (
              <label key={label} className="dev-slider">
                <span className="dev-slider-head">
                  <span>{label}</span>
                  <output>{value}</output>
                </span>
                <input type="range" min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value))} />
              </label>
            ))}
            <div className="dev-row">
              <button className="primary" onClick={analyse} disabled={!valid || busy}>
                {busy ? 'Analysing…' : rows ? 'Deal again' : 'Analyse and deal words'}
              </button>
              <button className="secondary" onClick={() => onPlayPosition(fen.trim())} disabled={!valid}>
                Play this position in the game
              </button>
            </div>
            {!valid && <span className="dev-help error">That is not a valid position.</span>}
            {error && <span className="dev-help error">{error}</span>}
          </div>
        </div>
        {rows && (
          <div className="sandbox-table-wrap">
            <table className="dev-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Move</th>
                  <th>Score</th>
                  <th>Behind best</th>
                  <th>Level</th>
                  <th>Natural</th>
                  <th>Flags</th>
                  <th>Word dealt</th>
                  <th>Kind</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={moveKey(r)} className={r.label ? `kind-${r.label.relation}` : 'unlabelled'}>
                    <td>{i + 1}</td>
                    <td className="san">{r.san}</td>
                    <td>{Math.abs(r.score) > 50000 ? 'mate' : (r.score / 100).toFixed(2)}</td>
                    <td>{r.loss > 5000 ? 'mate' : (r.loss / 100).toFixed(2)}</td>
                    <td>
                      <LevelTag level={r.level} />
                    </td>
                    <td>{r.natural}</td>
                    <td>
                      {[r.book && 'book', r.capture && 'capture', r.check && 'check', r.castle && 'castle', r.brilliant && 'sacrifice']
                        .filter(Boolean)
                        .join(', ')}
                    </td>
                    <td>{r.label ? <em className="it">{r.label.word.it}</em> : '—'}</td>
                    <td>{r.label ? RELATION[r.label.relation] : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <div className="eyebrow">Promotion picker</div>
        <p className="note">
          Opens the real game with a pawn one step from promoting. Move the pawn to the last rank and the picker
          appears, so you can choose queen, rook, bishop or knight.
        </p>
        <button className="primary" onClick={() => onPlayPosition(POSITIONS[5].fen)}>
          Open the promotion position
        </button>
      </section>

      <section className="card">
        <div className="eyebrow">Colour schemes</div>
        <div className="dev-row">
          {THEMES.map((t) => (
            <button
              key={t.id}
              className={`secondary small ${settings.theme === t.id ? 'chosen' : ''}`}
              onClick={() => onSettings({ theme: t.id })}
            >
              <span className="theme-swatch" style={{ '--a': t.a, '--b': t.b } as CSSProperties} /> {t.name}
            </button>
          ))}
          <button className="primary small" onClick={nextTheme}>
            Next scheme →
          </button>
        </div>
        <p className="note">Every element below uses the scheme's colours, so one look shows whether it all reads well.</p>
        <SentenceBanner
          label="Sample banner"
          reason="this is what a reason looks like"
          english="I would like a ticket to Rome."
          words={[
            { text: 'Vorrei', gloss: 'I would like', state: 'correct' },
            { text: 'un', gloss: 'a', state: 'close' },
            { text: 'treno', gloss: 'train', state: 'missed' },
            { text: '?', gloss: 'for', state: 'next' },
            { text: ' ', state: 'empty' },
          ]}
        />
        <div className="sample-row">
          {(['correct', 'close', 'missed'] as const).map((kind) => (
            <div key={kind} className={`card feedback ${kind}`}>
              <div className="feedback-title">
                {kind === 'correct' ? '✓ Right' : kind === 'close' ? '≈ Close' : '✗ Not the right move'}
              </div>
              <dl className="rows">
                <dt>You played</dt>
                <dd>
                  <strong>Nf3</strong> — <em className="it">vorrei</em> (“I would like”)
                </dd>
                <dt>The word</dt>
                <dd>
                  <em className="it">vorrei</em> <span className="pos">verb</span> conditional
                </dd>
              </dl>
            </div>
          ))}
        </div>
        <div className="sample-row levels">
          {SAMPLE_LEVELS.map((l) => (
            <LevelTag key={l} level={l} />
          ))}
        </div>
        <div className="sample-row">
          <span className="word-chip">
            <span className="chip-piece">♞</span>vorrei
          </span>
          <span className="word-chip lit">
            <span className="chip-piece">♛</span>selected
          </span>
          <span className="word-chip dim">
            <span className="chip-piece">♟</span>dimmed
          </span>
          <span className="reason">A reason or hint box.</span>
          <button className="primary small">Primary</button>
          <button className="secondary small">Secondary</button>
          <span className="category-pill">A pill</span>
        </div>
        <div className="sample-squares" aria-hidden>
          {(['--sq-light', '--sq-dark', '--sq-last', '--sq-selected'] as const).map((v) => (
            <span key={v} style={{ background: `var(${v})` }}>
              {v.replace('--sq-', '')}
            </span>
          ))}
        </div>
      </section>

      <div className="summary-actions">
        <button className="primary" onClick={onHome}>
          Back to main page
        </button>
      </div>
    </div>
  );
}
