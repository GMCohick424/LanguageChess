import { useState } from 'react';
import type { Language } from '../../../content/languages';
import { dayOffset, now, setDayOffset } from '../../../storage/clock';
import { defaultDev, loadDev, saveDev, type DevConfig } from '../../../storage/devConfig';
import { dueWords, loadProgress } from '../../../storage/progress';
import { restoreRealProgress, simulated, switchTestAccount, type TestAccount } from '../../../storage/simulate';
import { Button, Card, Eyebrow, Segmented, Switch, cn } from '../../../ui';
import { dailyStreak, loadDaily } from '../../modes/daily';
import { DevSlider } from '../bits';

const ACCOUNTS: { id: TestAccount; name: string; text: string }[] = [
  { id: 'new', name: 'New player', text: 'nothing done' },
  { id: 'starters', name: 'Starters finished', text: 'the "Start here" subjects done' },
  { id: 'full', name: 'Everything finished', text: 'every sentence, word and note in all four languages' },
];

// Reload so every screen reads the saved data from scratch.
const apply = (change: () => void) => {
  change();
  window.location.reload();
};

/** Swap the saved progress for a made-up one, to look at the app as another player would see it. */
function TestAccounts() {
  const current = simulated();
  const on = ACCOUNTS.find((a) => a.id === current);
  return (
    <Card className={cn('flex flex-col gap-3', current && 'border-dev/60')}>
      <div>
        <Eyebrow>Test account</Eyebrow>
        <p className="text-sm text-muted mt-1">
          See the app as another player would. Your real progress is kept aside and comes back with "Back to my
          progress". Settings, mistakes and puzzle streaks are not touched. Anything you play while a test account is
          on is thrown away when you go back.
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ACCOUNTS.map((a) => (
          <Button key={a.id} size="sm" variant={current === a.id ? 'primary' : 'secondary'} title={a.text} onClick={() => apply(() => switchTestAccount(a.id))}>
            {a.name}
          </Button>
        ))}
        {current && (
          <Button size="sm" onClick={() => apply(restoreRealProgress)}>
            Back to my progress
          </Button>
        )}
      </div>
      <p className="text-sm">
        {on ? (
          <span className="text-dev font-semibold">
            Test account on: {on.name} ({on.text}).
          </span>
        ) : (
          <span className="text-muted">Using your real progress.</span>
        )}
      </p>
    </Card>
  );
}

const longDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** Move the app's date forward, to test what depends on it. */
function TimeTravel({ language }: { language: Language }) {
  const offset = dayOffset();
  const [days, setDays] = useState(offset);
  const prefix = language.id === 'it' ? null : `${language.id}:`;
  const due = dueWords(loadProgress()).filter((k) => (prefix ? k.startsWith(prefix) : !k.includes(':'))).length;
  return (
    <Card className={cn('flex flex-col gap-3', offset > 0 && 'border-dev/60')}>
      <div>
        <Eyebrow>Time travel</Eyebrow>
        <p className="text-sm text-muted mt-1">
          Pretend it is some days later. Words come due for review, the daily puzzle changes and a streak can break,
          exactly as if the days had passed. Going back to today undoes it, but anything played "in the future" keeps
          its future dates.
        </p>
      </div>
      <p className="text-sm">
        The app thinks today is <span className={cn('font-semibold', offset > 0 && 'text-dev')}>{longDate(now())}</span>
        {offset > 0 && ` (${offset} ${offset === 1 ? 'day' : 'days'} ahead)`}. Words due for review: <span className="font-semibold">{due}</span>. Puzzle
        streak: <span className="font-semibold">{dailyStreak(loadDaily())}</span>.
      </p>
      <DevSlider label="Days ahead" value={days} min={0} max={60} onChange={setDays} />
      <div className="flex flex-wrap gap-1.5">
        {[1, 2, 7, 30].map((n) => (
          <Button key={n} size="sm" onClick={() => apply(() => setDayOffset(offset + n))}>
            +{n} {n === 1 ? 'day' : 'days'}
          </Button>
        ))}
        <Button size="sm" variant="primary" disabled={days === offset} onClick={() => apply(() => setDayOffset(days))}>
          Set to {days} {days === 1 ? 'day' : 'days'} ahead
        </Button>
        {offset > 0 && (
          <Button size="sm" onClick={() => apply(() => setDayOffset(0))}>
            Back to today
          </Button>
        )}
      </div>
    </Card>
  );
}

/** Make the next game start in a state that is otherwise slow to reach. */
function Situations({ onPlay }: { onPlay: () => void }) {
  const [dev, setDev] = useState<DevConfig>(loadDev);
  const change = (patch: Partial<DevConfig>) => {
    const next = { ...dev, ...patch };
    setDev(next);
    saveDev(next);
  };
  const changed = dev.startTokens !== defaultDev.startTokens || dev.practiceEveryMove || dev.rebuildMode !== 'auto';
  return (
    <Card className={cn('flex flex-col gap-3', changed && 'border-dev/60')}>
      <div>
        <Eyebrow>Force a situation</Eyebrow>
        <p className="text-sm text-muted mt-1">
          These apply to the next games you start in Classic chess, in dev mode only, until you put them back. Other
          visitors are never affected.
        </p>
      </div>
      <DevSlider label="Tokens at the start of a game" value={dev.startTokens} min={0} max={20} onChange={(startTokens) => change({ startTokens })} />
      <Switch checked={dev.practiceEveryMove} onChange={(practiceEveryMove) => change({ practiceEveryMove })}>
        Ask a practice question after every move that earns no word (normally only after a weak move)
      </Switch>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span>When a sentence is finished, rebuild it</span>
        <Segmented
          label="Rebuild mode"
          size="sm"
          value={dev.rebuildMode}
          onChange={(rebuildMode) => change({ rebuildMode })}
          options={[
            { value: 'auto', label: 'As the game decides' },
            { value: 'tiles', label: 'Always with tiles' },
            { value: 'type', label: 'Always typed' },
          ]}
        />
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" variant="primary" onClick={onPlay}>
          Start a game with these
        </Button>
        {changed && (
          <Button size="sm" onClick={() => change({ startTokens: defaultDev.startTokens, practiceEveryMove: false, rebuildMode: 'auto' })}>
            Put them back
          </Button>
        )}
      </div>
    </Card>
  );
}

export function StateTab({ language, onPlay }: { language: Language; onPlay: () => void }) {
  return (
    <>
      <TestAccounts />
      <TimeTravel language={language} />
      <Situations onPlay={onPlay} />
    </>
  );
}
