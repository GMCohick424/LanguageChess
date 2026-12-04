import { Timer } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { joinPieces } from '../../content/italian/story';
import { QUICK_POSITIONS, loadTrialBest, newSeed, saveTrialBest, seededRng, type Challenge } from './daily';
import { useStory } from './useStory';
import { strengthFor } from '../../chess/botLevels';
import { type Settings } from '../../storage/settings';
import { Button, Card, Eyebrow, ProgressBar, Segmented, Sheet, cn } from '../../ui';
import { useNarrow } from '../../ui/useNarrow';
import { SentenceStrip } from '../game/SentenceStrip';
import { speak } from '../game/speech';
import { BuiltList, ModeLayout, Panel, ShareButton, StoryBoard, linkTo, storyBanner } from './shared';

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
      <div className="mx-auto max-w-2xl px-4 md:px-8 py-6 md:py-10 flex flex-col gap-5">
        <header>
          <Eyebrow>Against the clock</Eyebrow>
          <h1 className="text-2xl font-bold tracking-tight mt-1">Time trial</h1>
          <p className="text-sm text-muted mt-2">
            Build as many Italian sentences as you can before the clock runs out. You start from a simple position with
            few pieces, the bot answers at once, and only moves that carry words can be played. Every word continues the
            sentence correctly — just keep building.
          </p>
        </header>
        {beat !== undefined && (
          <Card tone="accent" className="text-sm">
            A friend challenged you: beat {beat} {beat === 1 ? 'sentence' : 'sentences'} in {seconds / 60}{' '}
            {seconds === 60 ? 'minute' : 'minutes'}, from the same positions and themes.
          </Card>
        )}
        <Card className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-semibold">Length</div>
              <div className="text-sm text-muted">
                Your best at this length: {best[seconds] ?? 0} {best[seconds] === 1 ? 'sentence' : 'sentences'}
              </div>
            </div>
            <Segmented<string>
              label="Length"
              value={String(seconds)}
              options={TRIAL_LENGTHS.map((s) => ({ value: String(s), label: `${s / 60} min` }))}
              onChange={(v) => setSeconds(Number(v))}
            />
          </div>
          <Button variant="primary" size="lg" icon={<Timer size={18} />} onClick={() => setRun(1)}>
            Start
          </Button>
        </Card>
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

  const low = started && shown <= 10 && g.outcome === 'playing';
  const n = g.built.length;
  const narrow = useNarrow();

  return (
    <ModeLayout
      strip={
        <SentenceStrip
          onSay={(text) => speak(text)}
          label={`Time trial · ${g.theme.title}`}
          english={g.path.length > 0 ? joinPieces(g.path, 'en', false) : undefined}
          words={storyBanner(g.path, g.outcome === 'playing')}
          emptyText={started ? 'Pick a word to start the next sentence.' : 'The clock starts when the words appear.'}
          side={
            <div
              aria-label="Time left"
              className={cn(
                'font-mono text-xl font-bold tabular-nums px-3 h-10 grid place-items-center rounded-control border transition-colors duration-(--t-base)',
                low ? 'border-bad text-bad bg-bad-soft' : 'border-line bg-raised',
              )}
            >
              {clock}
            </div>
          }
        />
      }
      board={
        <StoryBoard
          g={g}
          foot={
            <Button size="sm" variant="ghost" onClick={props.onHome}>
              Quit
            </Button>
          }
          overlay={
            <Sheet open={g.outcome === 'stopped'} label="Time is up" tone="good" within={narrow ? 'page' : 'container'}>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="size-11 rounded-full bg-accent-soft text-accent grid place-items-center shrink-0">
                    <Timer size={22} />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold">Time's up!</h2>
                    <p className="text-sm text-ink-2">
                      You built <strong>{n}</strong> {n === 1 ? 'sentence' : 'sentences'} in {seconds / 60}{' '}
                      {seconds === 60 ? 'minute' : 'minutes'}.
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted">
                  {record
                    ? `New best — the old one was ${previousBest.current}.`
                    : `Your best at this length is ${Math.max(previousBest.current, n)}.`}
                  {props.beat !== undefined && (
                    <strong className="block text-ink mt-1">
                      {n > props.beat
                        ? `You beat your friend's ${props.beat}!`
                        : n === props.beat
                          ? `A tie with your friend's ${props.beat}.`
                          : `Your friend's ${props.beat} still stands.`}
                    </strong>
                  )}
                </p>
                <Button variant="primary" size="lg" block onClick={props.onAgain}>
                  Play again
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <ShareButton
                    block
                    label="Challenge a friend"
                    text={() =>
                      `I built ${n} ${n === 1 ? 'sentence' : 'sentences'} in ${seconds / 60} min on LanguageChess. Same positions, same themes — can you beat it?\n${linkTo({ kind: 'trial', seed: props.seed, seconds, beat: n })}`
                    }
                  />
                  <Button block onClick={props.onSetup}>
                    Change length
                  </Button>
                </div>
              </div>
            </Sheet>
          }
        />
      }
    >
      <Panel>
        <div className="flex items-baseline justify-between gap-3">
          <span>
            <span className="text-2xl font-bold tabular-nums">{n}</span>{' '}
            <span className="text-muted">{n === 1 ? 'sentence built' : 'sentences built'}</span>
          </span>
          {previousBest.current > 0 && <span className="text-xs text-muted">best {previousBest.current}</span>}
        </div>
        <ProgressBar value={left / (seconds * 1000)} />
      </Panel>

      {g.error && <Panel tone="bad">{g.error}</Panel>}

      {f?.chosen && (
        <Panel title="Last piece">
          <p>
            <span className="font-semibold">{f.chosen.branch.it}</span> — “{f.chosen.branch.en}”
          </p>
          <p className="text-muted">{f.chosen.branch.info}</p>
        </Panel>
      )}

      <BuiltList built={g.built} title="Sentences built" />
    </ModeLayout>
  );
}
