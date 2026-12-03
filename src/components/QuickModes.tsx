import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Chessboard } from 'react-chessboard';
import { joinPieces, type Branch } from '../data/italian/story';
import {
  QUICK_POSITIONS,
  challengeHash,
  dailyShareText,
  dailyStreak,
  dateKey,
  loadDaily,
  loadTrialBest,
  makePuzzle,
  newSeed,
  patternSquares,
  saveDaily,
  saveTrialBest,
  seededRng,
  type Challenge,
  type DailyResult,
  type Puzzle,
} from '../game/daily';
import { moveLevel, type Label } from '../game/lesson';
import { useStory, type BuiltSentence, type StoryFeedback } from '../game/useStory';
import { strengthFor, type Settings } from '../storage/progress';
import { Segmented } from './Home';
import { speak } from './PhrasePanel';
import { SentenceBanner } from './SentenceBanner';
import { storyBanner } from './StoryGame';
import { useNarrow } from './useNarrow';
import { PIECE_GLYPH, PIECE_NAME, WordOverlay } from './WordOverlay';

type Story = ReturnType<typeof useStory>;

/** The address of this site with a challenge attached. */
const linkTo = (c: Challenge) => `${window.location.origin}${window.location.pathname}${challengeHash(c)}`;

/** Hands text to the phone's share sheet where there is one, otherwise copies it. */
function ShareButton({ label, text, primary }: { label: string; text: () => string; primary?: boolean }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const share = async () => {
    const value = text();
    try {
      if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
        await navigator.share({ text: value });
        return;
      }
      await navigator.clipboard.writeText(value);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2500);
  };
  return (
    <button className={primary ? 'primary' : 'secondary'} onClick={share}>
      {state === 'copied' ? 'Copied — paste it anywhere' : state === 'failed' ? 'Could not copy' : label}
    </button>
  );
}

/** The board for the quick modes: only moves that carry words can be played. */
function StoryBoard({ g, overlay, foot }: { g: Story; overlay?: ReactNode; foot?: ReactNode }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const narrow = useNarrow();

  useEffect(() => {
    if (g.refused === 0) return;
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 1600);
    return () => clearTimeout(t);
  }, [g.refused]);

  const labels: Label[] = useMemo(
    () => g.options.map((o) => ({ ...o, word: { it: o.branch.it, en: o.branch.en }, relation: 'option' as const, level: moveLevel(o.loss, { best: o.rank === 1 }), best: o.rank === 1 })),
    [g.options],
  );
  // Only squares that a word-carrying move can reach are offered.
  const targets = selected ? g.options.filter((o) => o.from === selected).map((o) => o.to) : [];
  const movable = new Set(g.options.map((o) => o.from));

  const onSquare = (square: string | null) => {
    if (!square || g.phase !== 'player') return;
    if (selected && selected !== square && targets.includes(square)) {
      g.playerMove(selected, square);
      setSelected(null);
    } else if (movable.has(square)) setSelected(square === selected ? null : square);
    else {
      if (g.isOwnPiece(square)) g.playerMove(square, square); // refused: flashes the reminder
      setSelected(null);
    }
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

  const status = flash
    ? 'Only moves that carry words can be played here.'
    : g.phase === 'bot'
      ? 'The bot is replying…'
      : g.phase === 'loading'
        ? 'Finding the best moves…'
        : g.phase === 'player'
          ? 'Your move — pick a word.'
          : '';

  return (
    <div className="board-column">
      <div className="board-wrap">
        <Chessboard
          options={{
            position: g.fen,
            boardOrientation: 'white',
            allowDragging: g.phase === 'player',
            allowDrawingArrows: false,
            animationDurationInMs: 150,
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
        {!narrow && <WordOverlay labels={labels} orientation="w" selected={selected} />}
        {overlay}
      </div>
      <div className="board-foot">
        <div className={`status ${flash ? 'over' : g.phase}`} role="status">
          {status}
        </div>
        {foot}
      </div>
      {narrow && g.options.length > 0 && <OptionList options={g.options} onPlay={(o) => g.playerMove(o.from, o.to)} />}
    </div>
  );
}

/** On a phone: the pieces on offer as a list to tap, since they do not fit on the squares. */
export function OptionList(props: {
  options: { san: string; piece: string; from: string; to: string; branch: { it: string } }[];
  onPlay: (o: { from: string; to: string }) => void;
}) {
  return (
    <ul className="candidate-list option-list">
      {props.options.map((o) => (
        <li key={o.san}>
          <button onClick={() => props.onPlay(o)}>
            <span className="san">
              {PIECE_GLYPH[o.piece]} {o.san}
            </span>
            <span className="cand-word">{o.branch.it}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function BuiltList({ built, title }: { built: BuiltSentence[]; title: string }) {
  if (built.length === 0) return null;
  return (
    <div className="finished-list">
      <div className="eyebrow">
        {title} ({built.length})
      </div>
      {[...built].reverse().map((s, i) => (
        <details key={built.length - i} className="card finished" open={i === 0}>
          <summary>
            <span className="finished-it">{s.it}</span>
            <span className="finished-en">{s.en}</span>
          </summary>
          <Pieces pieces={s.pieces} />
          <div className="finished-foot">
            <button className="link" onClick={() => speak(s.it)}>
              🔊 Hear it
            </button>
            <span className="muted">{s.theme}</span>
          </div>
        </details>
      ))}
    </div>
  );
}

function Pieces({ pieces }: { pieces: Branch[] }) {
  return (
    <ul className="piece-list">
      {pieces.map((p, i) => (
        <li key={i}>
          <em className="it">{p.it}</em> — “{p.en}”. <span className="muted">{p.info}</span>
        </li>
      ))}
    </ul>
  );
}

// ───────────── Time trial ─────────────

const TRIAL_LENGTHS = [60, 120, 180] as const;

export function TimeTrial({
  settings,
  onHome,
  challenge,
}: {
  settings: Settings;
  onHome: () => void;
  /** Opened from a friend's link: same length, same positions and themes, and a score to beat. */
  challenge?: Extract<Challenge, { kind: 'trial' }>;
}) {
  const [seconds, setSeconds] = useState<number>(challenge?.seconds ?? 120);
  const [run, setRun] = useState(0);
  const [seed, setSeed] = useState(() => challenge?.seed ?? newSeed());
  const beat = challenge && seed === challenge.seed ? challenge.beat : undefined;
  const best = loadTrialBest();

  if (run === 0) {
    return (
      <div className="summary">
        <h1>⏱️ Time trial</h1>
        <p className="muted">
          Build as many Italian sentences as you can before the clock runs out. You start from a simple position with
          few pieces, the bot answers at once, and only moves that carry words can be played. Every word continues the
          sentence correctly — just keep building.
        </p>
        {beat !== undefined && (
          <p className="reason">
            A friend challenged you: beat {beat} {beat === 1 ? 'sentence' : 'sentences'} in {seconds / 60}{' '}
            {seconds === 60 ? 'minute' : 'minutes'}, from the same positions and themes.
          </p>
        )}
        <div className="card trial-setup">
          <Segmented<string>
            label="Length"
            value={String(seconds)}
            options={TRIAL_LENGTHS.map((s) => ({ value: String(s), label: `${s / 60} min` }))}
            onChange={(v) => setSeconds(Number(v))}
          />
          <div className="muted">
            Your best at this length: {best[seconds] ?? 0} {best[seconds] === 1 ? 'sentence' : 'sentences'}
          </div>
          <div className="summary-actions">
            <button className="primary" onClick={() => setRun(1)}>
              Start
            </button>
            <button className="secondary" onClick={onHome}>
              Back to main page
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <TrialRun
      key={run}
      seconds={seconds}
      seed={seed}
      beat={beat}
      settings={settings}
      onAgain={() => {
        setSeed(newSeed());
        setRun(run + 1);
      }}
      onSetup={() => setRun(0)}
      onHome={onHome}
    />
  );
}

function TrialRun(props: {
  seconds: number;
  seed: string;
  beat?: number;
  settings: Settings;
  onAgain: () => void;
  onSetup: () => void;
  onHome: () => void;
}) {
  const { seconds, settings } = props;
  // Seeded, with a fixed non-random bot, so a shared link gives the same positions and themes.
  const rng = useMemo(() => seededRng(`trial:${props.seed}`), [props.seed]);
  const g = useStory({
    color: 'w',
    // Fixed settings rather than a rating, so the bot plays the same moves for everyone.
    strength: strengthFor(settings.botElo),
    restrict: true,
    fast: true,
    positions: QUICK_POSITIONS,
    rng,
    bot: { skill: 20, depth: 2 },
  });
  const [left, setLeft] = useState(seconds * 1000);
  const deadline = useRef<number | null>(null);
  const [record, setRecord] = useState(false);
  const previousBest = useRef(loadTrialBest()[seconds] ?? 0);

  // The clock starts when the first words appear, so engine start-up does not eat into it.
  const started = deadline.current !== null;
  useEffect(() => {
    if (g.phase !== 'player' || deadline.current !== null) return;
    deadline.current = Date.now() + seconds * 1000;
  }, [g.phase, seconds]);

  useEffect(() => {
    if (g.outcome !== 'playing') return;
    const tick = setInterval(() => {
      if (deadline.current === null) return;
      const remaining = deadline.current - Date.now();
      setLeft(Math.max(0, remaining));
      if (remaining <= 0) {
        clearInterval(tick);
        g.stop();
      }
    }, 100);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.outcome]);

  useEffect(() => {
    if (g.outcome === 'stopped') setRecord(saveTrialBest(seconds, g.built.length));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.outcome]);

  const shown = Math.ceil(left / 1000);
  const clock = `${Math.floor(shown / 60)}:${String(shown % 60).padStart(2, '0')}`;
  const f = g.feedback;

  return (
    <div className="game">
      <SentenceBanner
        label={`⏱️ Time trial · ${g.theme.title}`}
        english={g.path.length > 0 ? joinPieces(g.path, 'en', false) : undefined}
        words={storyBanner(g.path, g.outcome === 'playing')}
        emptyText={started ? 'Pick a word to start the next sentence.' : 'The clock starts when the words appear.'}
        side={
          <div className={`clock ${started && shown <= 10 ? 'low' : ''}`} aria-label="Time left">
            {clock}
          </div>
        }
      />
      <StoryBoard
        g={g}
        overlay={
          g.outcome === 'stopped' && (
            <div className="game-over" role="alertdialog" aria-label="Time is up">
              <div className="game-over-box won">
                <div className="game-over-icon" aria-hidden>
                  ⏱️
                </div>
                <h2>Time's up!</h2>
                <p>
                  You built <strong>{g.built.length}</strong> {g.built.length === 1 ? 'sentence' : 'sentences'} in{' '}
                  {seconds / 60} {seconds === 60 ? 'minute' : 'minutes'}.
                </p>
                <p className="muted">
                  {record
                    ? `New best — the old one was ${previousBest.current}.`
                    : `Your best at this length is ${Math.max(previousBest.current, g.built.length)}.`}
                </p>
                {props.beat !== undefined && (
                  <p>
                    <strong>
                      {g.built.length > props.beat
                        ? `You beat your friend's ${props.beat}!`
                        : g.built.length === props.beat
                          ? `A tie with your friend's ${props.beat}.`
                          : `Your friend's ${props.beat} still stands.`}
                    </strong>
                  </p>
                )}
                <div className="game-over-actions">
                  <ShareButton
                    label="Challenge a friend"
                    text={() =>
                      `I built ${g.built.length} ${g.built.length === 1 ? 'sentence' : 'sentences'} in ${seconds / 60} min on LanguageChess. Same positions, same themes — can you beat it?\n${linkTo({ kind: 'trial', seed: props.seed, seconds, beat: g.built.length })}`
                    }
                  />
                  <button className="primary" onClick={props.onAgain}>
                    Play again
                  </button>
                  <button className="secondary" onClick={props.onSetup}>
                    Change length
                  </button>
                  <button className="secondary" onClick={props.onHome}>
                    Back to main page
                  </button>
                </div>
              </div>
            </div>
          )
        }
      />
      <aside className="side-column">
        <div className="trial-head">
          <div className="trial-score">
            <span className="stat-value">{g.built.length}</span>
            <span className="stat-label">{g.built.length === 1 ? 'sentence built' : 'sentences built'}</span>
          </div>
        </div>
        <div className="progress-track">
          <span className="progress-fill" style={{ width: `${(left / (seconds * 1000)) * 100}%` }} />
        </div>

        {g.error && <div className="card feedback missed">{g.error}</div>}

        {f?.chosen && (
          <div className="card">
            <div className="eyebrow">Last piece</div>
            <dl className="rows">
              <dt>Meaning</dt>
              <dd>
                <em className="it">{f.chosen.branch.it}</em> — “{f.chosen.branch.en}”
              </dd>
              <dt>Grammar</dt>
              <dd>{f.chosen.branch.info}</dd>
            </dl>
          </div>
        )}

        <BuiltList built={g.built} title="Sentences built" />

        <div className="controls">
          <button className="secondary" onClick={props.onHome}>
            Quit
          </button>
        </div>
      </aside>
    </div>
  );
}

// ───────────── Daily puzzle ─────────────

const MAX_MISTAKES = 3;

function resultLine(r: DailyResult): string {
  if (!r.solved) return 'Not solved';
  const tries = r.mistakes === 0 ? 'no wrong words' : r.mistakes === 1 ? '1 wrong word' : `${r.mistakes} wrong words`;
  return `Solved in ${r.moves} moves with ${tries}`;
}

export function DailyPuzzle({
  settings,
  onHome,
  challenge,
}: {
  settings: Settings;
  onHome: () => void;
  /** Opened from a friend's link: the same puzzle, with their result to beat. */
  challenge?: Extract<Challenge, { kind: 'puzzle' }>;
}) {
  const today = dateKey();
  const [results, setResults] = useState(loadDaily);
  // A practice puzzle keeps its own random seed, so it stays the same puzzle while it is on screen.
  const [practice, setPracticeState] = useState<{ n: number; seed: string } | null>(
    challenge ? { n: 0, seed: challenge.seed } : null,
  );
  const setPractice = (n: number | null) => setPracticeState(n === null ? null : { n, seed: newSeed() });
  const fromFriend = challenge && practice?.seed === challenge.seed ? challenge : undefined;
  const done = results[today];
  const streak = dailyStreak(results);

  if (practice !== null) {
    return (
      <PuzzleRun
        key={practice.seed}
        puzzle={makePuzzle(practice.seed)}
        title={fromFriend ? 'Challenge puzzle' : `Practice puzzle ${practice.n}`}
        intro={
          fromFriend && fromFriend.moves !== undefined
            ? `A friend solved this in ${fromFriend.moves} moves with ${fromFriend.wrong ?? 0} wrong. Can you match it?`
            : fromFriend
              ? 'A friend sent you this puzzle.'
              : undefined
        }
        shareLabel="Challenge a friend"
        shareText={(r) =>
          `${r.solved ? `I solved this LanguageChess puzzle in ${r.moves} moves with ${r.mistakes} wrong` : 'This LanguageChess puzzle beat me'} ${patternSquares(r.pattern)} — your turn:\n${linkTo({ kind: 'puzzle', seed: practice.seed, moves: r.solved ? r.moves : undefined, wrong: r.solved ? r.mistakes : undefined })}`
        }
        audio={settings.audio}
        onHome={onHome}
        actions={
          <>
            <button className="primary" onClick={() => setPractice(practice.n + 1)}>
              Next practice puzzle
            </button>
            <button className="secondary" onClick={() => setPractice(null)}>
              Back to today's puzzle
            </button>
          </>
        }
      />
    );
  }

  if (done) {
    const puzzle = makePuzzle(today);
    return (
      <div className="summary">
        <h1>📅 Daily puzzle</h1>
        <p className="muted">{today}</p>
        <div className="stat-row">
          <div className="stat">
            <span className="stat-value">{done.solved ? '✓' : '✗'}</span>
            <span className="stat-label">
              {resultLine(done)} {patternSquares(done.pattern)}
            </span>
          </div>
          <div className="stat">
            <span className="stat-value">{streak}</span>
            <span className="stat-label">{streak === 1 ? 'day' : 'days'} in a row</span>
          </div>
          <div className="stat">
            <span className="stat-value">{Object.values(results).filter((r) => r.solved).length}</span>
            <span className="stat-label">puzzles solved in all</span>
          </div>
        </div>
        <section className="card">
          <div className="eyebrow">Today's sentence</div>
          <div className="finished-it">
            {puzzle.it}{' '}
            <button className="icon-button" onClick={() => speak(puzzle.it)} aria-label="Hear the sentence">
              🔊
            </button>
          </div>
          <div className="finished-en">{puzzle.en}</div>
          <Pieces pieces={puzzle.path} />
        </section>
        <p className="muted">A new puzzle arrives tomorrow. Until then, practice puzzles are unlimited and do not affect your streak.</p>
        <div className="summary-actions">
          <ShareButton
            primary
            label="Share today's result"
            text={() => dailyShareText(today, done, linkTo({ kind: 'daily' }))}
          />
          <button className="secondary" onClick={() => setPractice(1)}>
            Practice (unlimited)
          </button>
          <button className="secondary" onClick={onHome}>
            Back to main page
          </button>
        </div>
      </div>
    );
  }

  return (
    <PuzzleRun
      key={today}
      puzzle={makePuzzle(today)}
      title={`Daily puzzle · ${today}`}
      shareLabel="Share result"
      shareText={(r) => dailyShareText(today, r, linkTo({ kind: 'daily' }))}
      audio={settings.audio}
      onHome={onHome}
      onDone={(r) => {
        saveDaily(today, r);
        // Keep the board on screen; the summary shows when the player moves on.
      }}
      actions={
        <>
          <button className="primary" onClick={() => setResults(loadDaily())}>
            See today's result
          </button>
          <button className="secondary" onClick={() => setPractice(1)}>
            Practice (unlimited)
          </button>
        </>
      }
      aside={
        <button className="secondary" onClick={() => setPractice(1)}>
          Practice instead (unlimited)
        </button>
      }
    />
  );
}

function PuzzleFeedback({ f }: { f: StoryFeedback }) {
  if (!f.chosen) return null;
  const right = f.verdict === 'right';
  return (
    <div className={`card feedback ${right ? 'correct' : 'missed'}`} role="status">
      <div className="feedback-title">
        {right ? '✓' : '✗'} {PIECE_GLYPH[f.chosen.piece]} {f.played.san} — “{f.chosen.branch.it}”
      </div>
      <p>
        <em className="it">{f.chosen.branch.it}</em> means “{f.chosen.branch.en}”. {f.chosen.branch.info}
      </p>
      <p>
        {right
          ? 'That is the piece the sentence needs.'
          : `Correct Italian, but not what this sentence says. ${f.triesLeft} ${f.triesLeft === 1 ? 'try' : 'tries'} left. The move has been taken back, so the same choices are still on the board.`}
      </p>
    </div>
  );
}

function PuzzleRun(props: {
  puzzle: Puzzle;
  title: string;
  audio: boolean;
  onHome: () => void;
  onDone?: (r: DailyResult) => void;
  /** A line shown above the puzzle, such as a friend's result to beat. */
  intro?: string;
  shareLabel: string;
  shareText: (r: DailyResult) => string;
  actions: ReactNode;
  aside?: ReactNode;
}) {
  const { puzzle } = props;
  const rng = useMemo(() => seededRng(`${puzzle.seed}:play`), [puzzle.seed]);
  const g = useStory({
    color: 'w',
    strength: 'easy',
    restrict: true,
    positions: [puzzle.fen],
    rng,
    target: { tree: puzzle.tree, path: puzzle.path },
    maxMistakes: MAX_MISTAKES,
    // A full-strength, non-random defender and a deeper search, so the forced mate plays out
    // the same way every time.
    bot: { skill: 20, depth: 12 },
    depth: 12,
  });

  const outcomeNow = (): DailyResult => ({
    solved: g.outcome === 'solved',
    mistakes: g.mistakes,
    moves: g.moves,
    pattern: g.pattern,
  });

  useEffect(() => {
    if (g.outcome === 'playing') return;
    if (g.outcome === 'solved' && props.audio) speak(puzzle.it);
    props.onDone?.(outcomeNow());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.outcome]);

  const over = g.outcome !== 'playing';
  const solved = g.outcome === 'solved';
  const [showGoal, setShowGoal] = useState(false);
  const [moveHint, setMoveHint] = useState(-1);
  const movesLeft = puzzle.mateIn - g.path.length;
  const best = g.options.find((o) => o.rank === 1);
  const neededPiece = puzzle.path[g.path.length];

  return (
    <div className="game">
      <SentenceBanner
        label={`📅 ${props.title} · build this sentence in Italian`}
        english={puzzle.en}
        words={puzzle.path.map((piece, i) => {
          const placed = i < g.path.length || solved;
          const text = i === 0 ? piece.it[0].toUpperCase() + piece.it.slice(1) : piece.it;
          if (placed || over) return { text, gloss: piece.en, state: placed ? 'correct' : 'missed' };
          return i === g.path.length
            ? { text: '?', gloss: `piece ${i + 1}`, state: 'next' }
            : { text: '\u00a0', gloss: `piece ${i + 1}`, state: 'empty' };
        })}
        side={
          !over && (
            <div className="goal-line">
              ♚ Checkmate in {movesLeft} {movesLeft === 1 ? 'move' : 'moves'}
            </div>
          )
        }
      />
      <StoryBoard
        g={g}
        overlay={
          over && (
            <div className="game-over" role="alertdialog" aria-label={solved ? 'Solved' : 'Not solved'}>
              <div className={`game-over-box ${solved ? 'won' : ''}`}>
                <div className="game-over-icon" aria-hidden>
                  {solved ? '🎉' : '🧩'}
                </div>
                <h2>{solved ? (g.isCheckmate ? 'Checkmate — solved!' : 'Solved!') : 'Not this time'}</h2>
                <p className="finished-it">{puzzle.it}</p>
                <p>{puzzle.en}</p>
                <p className="muted">
                  {solved
                    ? resultLine({ solved, mistakes: g.mistakes, moves: g.moves })
                    : g.result
                      ? `${g.result.title}: the game on the board ended first.`
                      : `${MAX_MISTAKES} wrong words used up.`}
                </p>
                <p className="pattern" aria-label="Your tries">
                  {patternSquares(g.pattern)}
                </p>
                <div className="game-over-actions">
                  <ShareButton label={props.shareLabel} text={() => props.shareText(outcomeNow())} />
                  {props.actions}
                </div>
                <button className="link" onClick={props.onHome}>
                  Back to main page
                </button>
              </div>
            </div>
          )
        }
      />
      <aside className="side-column">
        <div className="side-head">
          <span className="category-pill">Tries</span>
          <span className="score" aria-label={`${MAX_MISTAKES - g.mistakes} tries left`}>
            {Array.from({ length: MAX_MISTAKES }, (_, i) => (i < g.mistakes ? '✗' : '○')).join(' ')}
          </span>
        </div>

        {g.error && <div className="card feedback missed">{g.error}</div>}

        {props.intro && <div className="reason">{props.intro}</div>}

        <div className="card">
          <div className="eyebrow">How to solve it</div>
          <div className="hint">
            Play the move whose piece comes next in the sentence. Only moves with words can be played. A wrong piece
            is taken back and costs a try; {MAX_MISTAKES} wrong pieces ends the puzzle.
          </div>
          {!over && (
            <div className="hint-buttons">
              <button className="secondary small" onClick={() => setShowGoal(!showGoal)} aria-expanded={showGoal}>
                {showGoal ? 'Hide the goal' : '💡 Hint: what is the goal?'}
              </button>
              <button
                className="secondary small"
                disabled={!best || moveHint === g.path.length}
                onClick={() => setMoveHint(g.path.length)}
              >
                💡 Hint for this move
              </button>
            </div>
          )}
          {showGoal && !over && (
            <div className="hint-box">
              <p>
                <strong>The goal is checkmate in {puzzle.mateIn} moves</strong> — one move for each piece of the
                sentence. The position has a forced mate, and the last piece of the sentence lands with the mating
                move.
              </p>
              <p>
                Each turn, the piece you need rides on the engine's strongest move: the one that keeps the mate on
                track. So there are two ways in. If you can see the mating move, you have found the word. If you
                know the word, you have found the move.
              </p>
              <p>
                The other moves carry real Italian too, but it says something else. Playing one is taken back and
                costs a try, so the mate is never spoiled.
              </p>
            </div>
          )}
          {moveHint === g.path.length && best && !over && (
            <div className="hint-box">
              Move your <strong>{PIECE_NAME[best.piece]}</strong>
              {/[+#]/.test(best.san) ? (best.san.includes('#') ? ' — it is checkmate' : ' — it gives check') : ' — a quiet move, with no check'}
              . The piece you need means “{neededPiece.en}”.
            </div>
          )}
        </div>

        {g.feedback && <PuzzleFeedback f={g.feedback} />}

        {over && (
          <div className="card">
            <div className="eyebrow">The sentence, piece by piece</div>
            <Pieces pieces={puzzle.path} />
          </div>
        )}

        <div className="controls">
          {!over && props.aside}
          <button className="secondary" onClick={props.onHome}>
            Back to main page
          </button>
        </div>
      </aside>
    </div>
  );
}
