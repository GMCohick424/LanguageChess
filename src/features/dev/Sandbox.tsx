import { useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import type { Language } from '../../content/languages';
import { getEngine } from '../../chess/stockfish';
import { isBrilliant } from '../../chess/chessNotes';
import { assignLabels, distractorPool, lookup, moveLevel, naturalness, type Label, type Level } from '../game/lesson';
import { moveKey, toCandidate, type Candidate } from '../../chess/session';
import { ALL_MOVES } from '../game/useGame';
import { Button, Card, Eyebrow, Tabs, cn } from '../../ui';
import { LevelChip } from '../game/MoveCard';
import type { GameSummaryData } from '../game/GameScreen';
import { ContentTab } from './sandbox/ContentTab';
import { GalleryTab } from './sandbox/GalleryTab';
import { MomentsTab } from './sandbox/MomentsTab';
import { QuestionsTab } from './sandbox/QuestionsTab';
import { StateTab } from './sandbox/StateTab';
import { DevSlider, KIND_NAME, KIND_TEXT, devInput, devTable } from './bits';

interface Props {
  language: Language;
  /** Open the real game at a position, to try something that only happens in play. */
  onPlayPosition: (fen: string) => void;
  onHome: () => void;
  /** Start an ordinary game, to try a forced situation. */
  onPlay: () => void;
  /** Open the end-of-game screen with made-up data. */
  onSummary: (data: GameSummaryData) => void;
}

const POSITIONS: { name: string; fen: string }[] = [
  { name: 'Start', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
  { name: 'Italian opening', fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4' },
  { name: 'Middlegame', fen: 'r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P1B2/2PBPN2/PP1N1PPP/R2QK2R w KQ - 0 8' },
  { name: 'Piece sacrifice', fen: 'r4rk1/ppp2ppp/8/8/8/3B4/PPP2PPP/3Q2K1 w - - 0 1' },
  { name: 'Mate in one', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1' },
  { name: 'Promotion', fen: '8/4P1k1/8/8/8/8/6K1/8 w - - 0 1' },
];

interface Row extends Candidate {
  loss: number;
  level: Level;
  natural: number;
  label?: Label;
}

type TabId = 'state' | 'content' | 'questions' | 'moments' | 'gallery' | 'moves';
const TABS: { value: TabId; label: string }[] = [
  { value: 'state', label: 'Account and time' },
  { value: 'content', label: 'Content' },
  { value: 'questions', label: 'Questions' },
  { value: 'moments', label: 'Moments' },
  { value: 'gallery', label: 'Components' },
  { value: 'moves', label: 'Words on moves' },
];
// The tab survives the reload that a test account or a change of date needs.
const TAB_KEY = 'languagechess.sandbox.tab';
function firstTab(): TabId {
  try {
    const saved = sessionStorage.getItem(TAB_KEY);
    if (TABS.some((t) => t.value === saved)) return saved as TabId;
  } catch {
    // Storage unavailable.
  }
  return 'state';
}

const FLAGS = (r: Row) =>
  [r.book && 'book', r.capture && 'capture', r.check && 'check', r.castle && 'castle', r.brilliant && 'sacrifice'].filter(Boolean).join(', ');

/** A place to try parts of the app on their own: how words are dealt, promotion, the colours. */
export function Sandbox({ language, onPlayPosition, onHome, onPlay, onSummary }: Props) {
  const [fen, setFen] = useState(POSITIONS[0].fen);
  const [maxLabels, setMaxLabels] = useState(8);
  const [validMoves, setValidMoves] = useState(4);
  const [depth, setDepth] = useState(10);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>(firstTab);
  const openTab = (next: TabId) => {
    setTab(next);
    try {
      sessionStorage.setItem(TAB_KEY, next);
    } catch {
      // Not remembered: the Sandbox opens on its first tab.
    }
  };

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

  return (
    <div className="mx-auto max-w-5xl px-4 md:px-8 py-6 md:py-10 flex flex-col gap-5">
      <header>
        <Eyebrow className="!text-dev">Dev</Eyebrow>
        <h1 className="text-2xl font-bold tracking-tight mt-1">Sandbox</h1>
        <p className="text-sm text-muted mt-1">A place to try parts of the app on their own. Only the first tab can change what is saved, and it says how to put it back.</p>
      </header>

      <Tabs label="Sandbox sections" value={tab} onChange={openTab} tabs={TABS} className="overflow-x-auto" />

      {tab === 'state' && <StateTab language={language} onPlay={onPlay} />}
      {tab === 'content' && <ContentTab language={language} />}
      {tab === 'questions' && <QuestionsTab key={language.id} language={language} />}
      {tab === 'moments' && <MomentsTab language={language} onSummary={onSummary} onPlayPosition={onPlayPosition} />}
      {tab === 'gallery' && <GalleryTab />}

      {tab === 'moves' && (
        <>
      <Card className="flex flex-col gap-4">
        <div>
          <Eyebrow>How words are dealt to moves</Eyebrow>
          <p className="text-sm text-muted mt-1">
            Pick a position and a phrase. The engine scores every legal move, and the table shows what the game would do
            with each: its level, how natural it looks, and which word it would carry. Run it twice to see what is random
            (which word goes where) and what is fixed (scores and levels).
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {POSITIONS.map((p) => (
            <Button
              key={p.name}
              size="sm"
              variant={p.fen === fen ? 'primary' : 'secondary'}
              onClick={() => {
                setFen(p.fen);
                setRows(null);
              }}
            >
              {p.name}
            </Button>
          ))}
        </div>
        <input
          className={cn(devInput, !valid && 'border-bad')}
          value={fen}
          aria-label="Position (FEN)"
          onChange={(e) => {
            setFen(e.target.value);
            setRows(null);
          }}
        />
        <div className="grid gap-5 md:grid-cols-[minmax(0,20rem)_1fr] items-start">
          <div className="aspect-square w-full max-w-80 rounded-control overflow-hidden bg-raised">
            {valid && (
              <Chessboard
                options={{
                  position: fen.trim(),
                  allowDragging: false,
                  allowDrawingArrows: false,
                  showAnimations: false,
                  boardOrientation: fen.split(' ')[1] === 'b' ? 'black' : 'white',
                  darkSquareStyle: { backgroundColor: 'var(--c-sq-dark)' },
                  lightSquareStyle: { backgroundColor: 'var(--c-sq-light)' },
                }}
              />
            )}
          </div>
          <div className="flex flex-col gap-3 min-w-0">
            <DevSlider
              label="Phrase"
              readout={
                <>
                  “{phrase.it}” → first word <em>{target.it}</em>
                </>
              }
              min={0}
              max={phrases.length - 1}
              value={phraseIndex % phrases.length}
              onChange={(v) => {
                setPhraseIndex(v);
                setRows(null);
              }}
            />
            <DevSlider label="Moves that carry a word" value={maxLabels} min={2} max={30} onChange={setMaxLabels} />
            <DevSlider label="Sound moves with a fitting word" value={validMoves} min={1} max={6} onChange={setValidMoves} />
            <DevSlider label="Engine depth" value={depth} min={4} max={16} onChange={setDepth} />
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" onClick={analyse} disabled={!valid || busy}>
                {busy ? 'Analysing…' : rows ? 'Deal again' : 'Analyse and deal words'}
              </Button>
              <Button onClick={() => onPlayPosition(fen.trim())} disabled={!valid}>
                Play this position in the game
              </Button>
            </div>
            {!valid && <span className="text-xs text-bad">That is not a valid position.</span>}
            {error && <span className="text-xs text-bad">{error}</span>}
          </div>
        </div>
        {rows && (
          <div className="overflow-x-auto">
            <table className={cn(devTable, 'min-w-[44rem]')}>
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
                  <tr key={moveKey(r)} className={r.label ? KIND_TEXT[r.label.relation] : 'text-faint'}>
                    <td>{i + 1}</td>
                    <td className="font-mono">{r.san}</td>
                    <td>{Math.abs(r.score) > 50000 ? 'mate' : (r.score / 100).toFixed(2)}</td>
                    <td>{r.loss > 5000 ? 'mate' : (r.loss / 100).toFixed(2)}</td>
                    <td>
                      <LevelChip level={r.level} />
                    </td>
                    <td>{r.natural}</td>
                    <td>{FLAGS(r)}</td>
                    <td className="font-semibold">{r.label ? r.label.word.it : '—'}</td>
                    <td>{r.label ? KIND_NAME[r.label.relation] : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <Eyebrow>Promotion picker</Eyebrow>
        <p className="text-sm text-muted">
          Opens the real game with a pawn one step from promoting. Move the pawn to the last rank and the picker appears,
          so you can choose queen, rook, bishop or knight.
        </p>
        <div>
          <Button variant="primary" onClick={() => onPlayPosition(POSITIONS[5].fen)}>
            Open the promotion position
          </Button>
        </div>
      </Card>

        </>
      )}

      <div>
        <Button onClick={onHome}>Back to Play</Button>
      </div>
    </div>
  );
}
