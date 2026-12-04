import { Bell, Lightbulb, Play, Settings, Undo2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  Button, Card, Chip, Dialog, Eyebrow, IconButton, ProgressBar, ProgressRing, Segmented, Sheet, Skeleton, Slider, Stat, Switch, Tabs, Tooltip, useToast,
} from '../../../ui';
import { LEVELS, type Level } from '../../game/lesson';
import { LevelChip } from '../../game/MoveCard';
import { SentenceStrip } from '../../game/SentenceStrip';

const COLOURS = [
  'bg', 'surface', 'raised', 'hover', 'line', 'line-strong', 'ink', 'muted', 'faint', 'accent', 'accent-hover', 'accent-soft',
  'good', 'good-soft', 'bad', 'bad-soft', 'hint', 'hint-soft', 'dev', 'dev-soft',
];
const SIZES = ['sm', 'md', 'lg'] as const;
const VARIANTS = ['primary', 'secondary', 'ghost', 'danger'] as const;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-bold uppercase tracking-wide text-muted">{title}</h3>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

/** Every building block of the interface on one page, to check in dark and light. */
export function GalleryTab() {
  const toast = useToast();
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState<'neutral' | 'good' | 'bad' | null>(null);
  const [seg, setSeg] = useState('one');
  const [tab, setTab] = useState('first');
  const [on, setOn] = useState(true);
  const [value, setValue] = useState(40);

  return (
    <>
      <Card className="flex flex-col gap-5">
        <div>
          <Eyebrow>Components</Eyebrow>
          <p className="text-sm text-muted mt-1">
            Every building block the screens are made of. Switch dark and light with the button at the bottom of the
            sidebar and look for anything that loses contrast.
          </p>
        </div>
        {SIZES.map((size) => (
          <Group key={size} title={`Buttons · ${size}`}>
            {VARIANTS.map((v) => (
              <Button key={v} size={size} variant={v}>
                {v[0].toUpperCase() + v.slice(1)}
              </Button>
            ))}
            <Button size={size} icon={<Play size={16} />} variant="primary">
              With icon
            </Button>
            <Button size={size} disabled>
              Disabled
            </Button>
          </Group>
        ))}
        <Group title="Icon buttons">
          {SIZES.map((size) => (
            <IconButton key={size} size={size} label={`Settings, ${size}`}>
              <Settings size={18} />
            </IconButton>
          ))}
          <IconButton label="Hint, costs 1" variant="secondary" badge={1}>
            <Lightbulb size={18} />
          </IconButton>
          <IconButton label="Take back, costs 1" variant="secondary" badge={1} disabled>
            <Undo2 size={18} />
          </IconButton>
          <Tooltip text="This is a tooltip">
            <IconButton label="Hover me">
              <Bell size={18} />
            </IconButton>
          </Tooltip>
        </Group>
        <Group title="Chips and move marks">
          {(['neutral', 'accent', 'good', 'bad', 'hint', 'dev'] as const).map((t) => (
            <Chip key={t} tone={t}>
              {t}
            </Chip>
          ))}
          {(Object.keys(LEVELS) as Level[]).map((l) => (
            <LevelChip key={l} level={l} />
          ))}
        </Group>
        <Group title="Choices">
          <Segmented
            label="Sample choice"
            value={seg}
            onChange={setSeg}
            options={[
              { value: 'one', label: 'One' },
              { value: 'two', label: 'Two' },
              { value: 'three', label: 'Three' },
            ]}
          />
          <Segmented
            label="Small sample choice"
            size="sm"
            value={seg}
            onChange={setSeg}
            options={[
              { value: 'one', label: 'One' },
              { value: 'two', label: 'Two' },
              { value: 'three', label: 'Three' },
            ]}
          />
          <Switch checked={on} onChange={setOn}>
            A switch
          </Switch>
        </Group>
        <Tabs
          label="Sample tabs"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'first', label: 'First' },
            { value: 'second', label: 'Second' },
            { value: 'third', label: 'Third' },
          ]}
        />
        <Group title="Progress">
          <div className="w-40">
            <ProgressBar value={value / 100} />
          </div>
          <div className="w-40">
            <ProgressBar value={value / 100} tone="good" />
          </div>
          <ProgressRing value={value / 100}>{value}</ProgressRing>
          <div className="w-48">
            <Slider value={value} min={0} max={100} aria-label="Sample value" onChange={(e) => setValue(Number(e.target.value))} />
          </div>
          <Skeleton className="h-8 w-32" />
        </Group>
        <Group title="Popups">
          <Button onClick={() => setDialog(true)}>Open a dialog</Button>
          <Button onClick={() => setSheet('neutral')}>Open a sheet</Button>
          <Button onClick={() => setSheet('good')}>Green sheet</Button>
          <Button onClick={() => setSheet('bad')}>Red sheet</Button>
          <Button onClick={() => toast('A plain toast')}>Toast</Button>
          <Button onClick={() => toast('Right!', 'good')}>Good toast</Button>
          <Button onClick={() => toast('Not quite', 'bad')}>Bad toast</Button>
        </Group>
      </Card>

      <Card className="flex flex-col gap-4">
        <Eyebrow>Cards</Eyebrow>
        <div className="grid gap-3 sm:grid-cols-3">
          {(['none', 'accent', 'good', 'bad', 'hint'] as const).map((t) => (
            <Card key={t} tone={t}>
              <div className="font-semibold">Card · {t}</div>
              <p className="text-sm text-muted">Body text in the muted colour.</p>
            </Card>
          ))}
          <Card interactive onClick={() => toast('Card clicked')}>
            <div className="font-semibold">Clickable card</div>
            <p className="text-sm text-muted">Lifts on hover.</p>
          </Card>
          <Card>
            <Stat icon={<Play size={18} />} value={42} label="a stat with an icon" />
          </Card>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <Eyebrow>Sentence strip and board squares</Eyebrow>
        <SentenceStrip
          label="Sample strip"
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
        <div className="flex rounded-control overflow-hidden text-xs font-semibold text-[#11141a]" aria-hidden>
          {(['light', 'dark', 'last', 'selected'] as const).map((v) => (
            <span key={v} className="flex-1 py-3 text-center" style={{ background: `var(--c-sq-${v})` }}>
              {v}
            </span>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <Eyebrow>Colours and type</Eyebrow>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
          {COLOURS.map((c) => (
            <div key={c} className="rounded-control border border-line overflow-hidden text-xs">
              <div className="h-10" style={{ background: `var(--c-${c})` }} />
              <div className="px-2 py-1 font-mono text-muted">{c}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-2xl font-bold tracking-tight">Page title, 2xl bold</p>
          <p className="text-xl font-bold">Sheet title, xl bold</p>
          <p className="text-lg font-bold">Section title, lg bold</p>
          <p>Body text in the main ink colour.</p>
          <p className="text-ink-2">Secondary text, one step quieter.</p>
          <p className="text-sm text-muted">Small muted text for descriptions.</p>
          <p className="text-xs text-faint">Faint text for the least important things.</p>
          <p className="font-mono text-sm">Mono for ratings and moves: 1.e4 e5 2.Nf3 · 1240</p>
        </div>
      </Card>

      <Dialog open={dialog} onClose={() => setDialog(false)} title="A sample dialog" footer={<Button variant="primary" onClick={() => setDialog(false)}>Done</Button>}>
        <p className="text-sm text-ink-2">Dialogs hold settings and anything that needs a decision. Escape or a click outside closes it.</p>
      </Dialog>
      <Sheet open={sheet !== null} onClose={() => setSheet(null)} label="A sample sheet" tone={sheet ?? 'neutral'}>
        <h2 className="text-xl font-bold">A sample sheet</h2>
        <p className="text-ink-2 mt-1">Sheets slide up for questions and results. This one is {sheet}.</p>
        <div className="mt-4">
          <Button variant="primary" block onClick={() => setSheet(null)}>
            Continue
          </Button>
        </div>
      </Sheet>
    </>
  );
}
