import { Check, Crown, Lightbulb, Puzzle as PuzzleIcon, Volume2, X } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  dailyShareText,
  dailyStreak,
  dateKey,
  loadDaily,
  newSeed,
  patternSquares,
  saveDaily,
  seededRng,
  type Challenge,
  type DailyResult,
} from './daily';
import { makePuzzle, type Puzzle } from './puzzle';
import { useStory, type StoryFeedback } from './useStory';
import { type Settings } from '../../storage/settings';
import { PIECE_GLYPH, PIECE_NAME } from '../../chess/pieces';
import { Button, Card, Chip, Eyebrow, IconButton, Sheet, cn } from '../../ui';
import { useNarrow } from '../../ui/useNarrow';
import { SentenceStrip } from '../game/SentenceStrip';
import { speak } from '../game/speech';
import { ModeLayout, Panel, Pieces, ShareButton, StoryBoard, linkTo } from './shared';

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
            <Button variant="primary" block onClick={() => setPractice(practice.n + 1)}>
              Next practice puzzle
            </Button>
            <Button block onClick={() => setPractice(null)}>
              Today's puzzle
            </Button>
          </>
        }
      />
    );
  }

  if (done) {
    const puzzle = makePuzzle(today);
    const solvedAll = Object.values(results).filter((r) => r.solved).length;
    return (
      <div className="mx-auto max-w-2xl px-4 md:px-8 py-6 md:py-10 flex flex-col gap-5">
        <header>
          <Eyebrow>{today}</Eyebrow>
          <h1 className="text-2xl font-bold tracking-tight mt-1">Daily puzzle</h1>
        </header>
        <div className="grid grid-cols-3 gap-3">
          <Card className="!p-4">
            <div className={cn('size-9 rounded-full grid place-items-center text-white', done.solved ? 'bg-good' : 'bg-bad')}>
              {done.solved ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}
            </div>
            <div className="text-xs text-muted mt-2">{resultLine(done)}</div>
            <div className="text-sm mt-1" aria-label="Your tries">
              {patternSquares(done.pattern)}
            </div>
          </Card>
          <Card className="!p-4">
            <div className="text-2xl font-bold tabular-nums">{streak}</div>
            <div className="text-xs text-muted mt-1">{streak === 1 ? 'day' : 'days'} in a row</div>
          </Card>
          <Card className="!p-4">
            <div className="text-2xl font-bold tabular-nums">{solvedAll}</div>
            <div className="text-xs text-muted mt-1">puzzles solved in all</div>
          </Card>
        </div>
        <Card className="flex flex-col gap-3">
          <Eyebrow>Today's sentence</Eyebrow>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold leading-snug">{puzzle.it}</div>
              <div className="text-sm text-muted mt-0.5">{puzzle.en}</div>
            </div>
            <IconButton label="Hear the sentence" variant="secondary" onClick={() => speak(puzzle.it)}>
              <Volume2 size={17} />
            </IconButton>
          </div>
          <Pieces pieces={puzzle.path} />
        </Card>
        <p className="text-sm text-muted">
          A new puzzle arrives tomorrow. Until then, practice puzzles are unlimited and do not affect your streak.
        </p>
        <div className="flex flex-wrap gap-2">
          <ShareButton primary label="Share today's result" text={() => dailyShareText(today, done, linkTo({ kind: 'daily' }))} />
          <Button onClick={() => setPractice(1)}>Practice (unlimited)</Button>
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
          <Button variant="primary" block onClick={() => setResults(loadDaily())}>
            See today's result
          </Button>
          <Button block onClick={() => setPractice(1)}>
            Practice
          </Button>
        </>
      }
      aside={
        <Button block onClick={() => setPractice(1)}>
          Practice instead (unlimited)
        </Button>
      }
    />
  );
}

function PuzzleFeedback({ f }: { f: StoryFeedback }) {
  if (!f.chosen) return null;
  const right = f.verdict === 'right';
  return (
    <Panel tone={right ? 'good' : 'bad'}>
      <div role="status" className={cn('font-bold flex items-center gap-2', right ? 'text-good' : 'text-bad')}>
        {right ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
        <span className="font-mono text-sm">
          {PIECE_GLYPH[f.chosen.piece]} {f.played.san}
        </span>
        <span>“{f.chosen.branch.it}”</span>
      </div>
      <p>
        <span className="font-semibold">{f.chosen.branch.it}</span> means “{f.chosen.branch.en}”.{' '}
        <span className="text-muted">{f.chosen.branch.info}</span>
      </p>
      <p className="text-ink-2">
        {right
          ? 'That is the piece the sentence needs.'
          : `Correct Italian, but not what this sentence says. ${f.triesLeft} ${f.triesLeft === 1 ? 'try' : 'tries'} left. The move has been taken back, so the same choices are still on the board.`}
      </p>
    </Panel>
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

  const narrow = useNarrow();

  return (
    <ModeLayout
      strip={
        <SentenceStrip
          onSay={(text) => speak(text)}
          label={`${props.title} · build this sentence in Italian`}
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
              <Chip tone="accent" icon={<Crown size={13} />}>
                Mate in {movesLeft}
              </Chip>
            )
          }
        />
      }
      board={
        <StoryBoard
          g={g}
          foot={
            <span className="flex items-center gap-1" aria-label={`${MAX_MISTAKES - g.mistakes} tries left`}>
              <span className="text-xs text-muted mr-1">Tries</span>
              {Array.from({ length: MAX_MISTAKES }, (_, i) => (
                <span key={i} className={cn('size-2.5 rounded-full', i < g.mistakes ? 'bg-bad' : 'bg-line-strong')} />
              ))}
            </span>
          }
          overlay={
            <Sheet
              open={over}
              label={solved ? 'Solved' : 'Not solved'}
              tone={solved ? 'good' : 'bad'}
              within={narrow ? 'page' : 'container'}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      'size-11 rounded-full grid place-items-center shrink-0',
                      solved ? 'bg-good-soft text-good' : 'bg-bad-soft text-bad',
                    )}
                  >
                    {solved ? <Crown size={22} /> : <PuzzleIcon size={22} />}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold">{solved ? (g.isCheckmate ? 'Checkmate — solved!' : 'Solved!') : 'Not this time'}</h2>
                    <p className="text-sm text-muted">
                      {solved
                        ? resultLine({ solved, mistakes: g.mistakes, moves: g.moves })
                        : g.result
                          ? `${g.result.title}: the game on the board ended first.`
                          : `${MAX_MISTAKES} wrong words used up.`}{' '}
                      <span aria-label="Your tries">{patternSquares(g.pattern)}</span>
                    </p>
                  </div>
                </div>
                <div className="rounded-control bg-raised border border-line px-3 py-2">
                  <div className="font-semibold leading-snug">{puzzle.it}</div>
                  <div className="text-sm text-muted">{puzzle.en}</div>
                </div>
                <div className="grid grid-cols-2 gap-2">{props.actions}</div>
                <ShareButton block label={props.shareLabel} text={() => props.shareText(outcomeNow())} />
              </div>
            </Sheet>
          }
        />
      }
    >
      {g.error && <Panel tone="bad">{g.error}</Panel>}

      {props.intro && (
        <Card tone="accent" className="text-sm !p-4">
          {props.intro}
        </Card>
      )}

      <Panel title="How to solve it">
        <p className="text-ink-2">
          Play the move whose piece comes next in the sentence. Only moves with words can be played. A wrong piece is
          taken back and costs a try; {MAX_MISTAKES} wrong pieces ends the puzzle.
        </p>
        {!over && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" icon={<Lightbulb size={15} />} onClick={() => setShowGoal(!showGoal)} aria-expanded={showGoal}>
              {showGoal ? 'Hide the goal' : 'What is the goal?'}
            </Button>
            <Button
              size="sm"
              icon={<Lightbulb size={15} />}
              disabled={!best || moveHint === g.path.length}
              onClick={() => setMoveHint(g.path.length)}
            >
              Hint for this move
            </Button>
          </div>
        )}
        {showGoal && !over && (
          <div className="rounded-control bg-hint-soft border border-hint/30 p-3 flex flex-col gap-2 text-ink-2">
            <p>
              <strong className="text-ink">The goal is checkmate in {puzzle.mateIn} moves</strong> — one move for each
              piece of the sentence. The position has a forced mate, and the last piece of the sentence lands with the
              mating move.
            </p>
            <p>
              Each turn, the piece you need rides on the engine's strongest move: the one that keeps the mate on track.
              So there are two ways in. If you can see the mating move, you have found the word. If you know the word,
              you have found the move.
            </p>
            <p>
              The other moves carry real Italian too, but it says something else. Playing one is taken back and costs a
              try, so the mate is never spoiled.
            </p>
          </div>
        )}
        {moveHint === g.path.length && best && !over && (
          <div className="rounded-control bg-hint-soft border border-hint/30 p-3 text-ink-2">
            Move your <strong className="text-ink">{PIECE_NAME[best.piece]}</strong>
            {/[+#]/.test(best.san) ? (best.san.includes('#') ? ' — it is checkmate' : ' — it gives check') : ' — a quiet move, with no check'}
            . The piece you need means “{neededPiece.en}”.
          </div>
        )}
      </Panel>

      {g.feedback && <PuzzleFeedback f={g.feedback} />}

      {over && (
        <Panel title="The sentence, piece by piece">
          <Pieces pieces={puzzle.path} />
        </Panel>
      )}

      {!over && props.aside}
    </ModeLayout>
  );
}
