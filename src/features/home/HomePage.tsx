import { ArrowRight, BookOpenCheck, CalendarClock, Check, Flame, Minus, Plus, Puzzle, Repeat, Swords, Type } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { BOT_LEVELS, ENGINE_MIN_ELO, FULL_STRENGTH_ELO, botLevel } from '../../chess/botLevels';
import type { Language } from '../../content/languages';
import type { Category } from '../../content/types';
import { loadProgress, resetProgress } from '../../storage/progress';
import type { PlayStyle, Settings } from '../../storage/settings';
import { Button, Card, Chip, Eyebrow, IconButton, ProgressBar, ProgressRing, Slider, Stat, cn } from '../../ui';
import { dailyStreak, dateKey, loadDaily } from '../modes/daily';
import { dueCount } from '../review/review';

interface Props {
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
  language: Language;
  onPlay: (category: Category) => void;
  onReview: () => void;
  onDaily: () => void;
  onTutorial: () => void;
}

const STYLES: { value: PlayStyle; name: string; blurb: string; icon: ReactNode }[] = [
  {
    value: 'classic',
    name: 'Classic chess',
    blurb: 'A normal game. A strong move offers the next word; answer a quick question to claim it and earn a token.',
    icon: <Swords size={20} />,
  },
  {
    value: 'hunt',
    name: 'Word hunt',
    blurb: 'Every turn, words sit on the moves. Find the right word and you have found a good move.',
    icon: <Type size={20} />,
  },
];

/** Cards rise into place one after another when the page opens. */
function Rise({ order, className, children }: { order: number; className?: string; children: ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: Math.min(order, 10) * 0.04, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** The opponent's level: a named step for each rating, from New to chess up to the full engine. */
function Opponent({ elo, onChange }: { elo: number; onChange: (elo: number) => void }) {
  const level = botLevel(elo);
  const index = BOT_LEVELS.indexOf(level);
  const last = BOT_LEVELS.length - 1;
  const set = (i: number) => onChange(BOT_LEVELS[Math.max(0, Math.min(last, i))].elo);
  return (
    <Card aria-label="Bot level" role="group" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <Eyebrow>Your opponent</Eyebrow>
        <span className="font-mono text-xs font-semibold text-accent">
          {level.elo >= FULL_STRENGTH_ELO ? 'no limit' : `Elo ${level.elo}`}
        </span>
      </div>
      <div className="text-lg font-bold leading-tight">{level.name}</div>
      <div className="flex items-center gap-2">
        <IconButton label="Easier bot" variant="secondary" size="sm" disabled={index === 0} onClick={() => set(index - 1)}>
          <Minus size={16} />
        </IconButton>
        <Slider
          aria-label="Bot level"
          aria-valuetext={`${level.name}, Elo ${level.elo}`}
          min={0}
          max={last}
          step={1}
          value={index}
          onChange={(e) => set(Number(e.target.value))}
        />
        <IconButton label="Harder bot" variant="secondary" size="sm" disabled={index === last} onClick={() => set(index + 1)}>
          <Plus size={16} />
        </IconButton>
      </div>
      <p className="text-sm text-muted">
        {level.blurb} <span className="text-faint">{level.band}.</span>
        {level.elo < ENGINE_MIN_ELO && ' Ratings this low are approximate.'}
      </p>
    </Card>
  );
}

function SubjectCard({ category, done, order, onPlay }: { category: Category; done: number; order: number; onPlay: () => void }) {
  const total = category.phrases.length;
  const finished = done >= total;
  return (
    <Rise order={order}>
      <button
        type="button"
        onClick={onPlay}
        className="group w-full h-full text-left rounded-card bg-surface border border-line p-4 flex items-start gap-3.5 cursor-pointer transition-[transform,border-color,background-color] duration-(--t-base) ease-out hover:-translate-y-0.5 hover:border-line-strong hover:bg-raised active:translate-y-0 active:scale-[0.99]"
      >
        <ProgressRing value={done / total} size={46}>
          {finished ? <Check size={16} className="text-good" /> : <span className="text-base leading-none">{category.icon}</span>}
        </ProgressRing>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="font-semibold truncate">{category.name}</span>
            <ArrowRight
              size={16}
              className="shrink-0 text-faint transition-[transform,color] duration-(--t-base) group-hover:translate-x-0.5 group-hover:text-accent"
            />
          </span>
          <span className="block text-sm text-muted mt-0.5 line-clamp-2">{category.description}</span>
          <span className="block text-xs text-faint mt-2 tabular-nums">
            {done} of {total} phrases
          </span>
        </span>
      </button>
    </Rise>
  );
}

/** The Play screen: carry on where you left off, choose an opponent and a way to play, pick a subject. */
export function HomePage({ settings, onSettings, language, onPlay, onReview, onDaily, onTutorial }: Props) {
  const categories = language.categories;
  const [progress, setProgress] = useState(loadProgress);
  const due = dueCount(language, progress);
  const daily = loadDaily();
  const today = daily[dateKey()];
  const streak = dailyStreak(daily);
  const prefix = language.id === 'it' ? null : `${language.id}:`;
  const wordsLearned = Object.entries(progress.words).filter(
    ([key, w]) => w.correct > 0 && (prefix ? key.startsWith(prefix) : !key.includes(':')),
  ).length;

  const masteredIn = (c: Category) =>
    (progress.mastered[c.id] ?? []).filter((id) => c.phrases.some((p) => p.id === id)).length;
  // The suggested next step: the first subject that is not finished yet.
  const next = categories.find((c) => masteredIn(c) < c.phrases.length) ?? categories[0];
  const nextDone = masteredIn(next);
  const topics = categories.filter((c) => (c.group ?? 'topic') === 'topic');
  const grammar = categories.filter((c) => c.group === 'grammar');

  const grid = (list: Category[], from: number) => (
    <div className="grid sm:grid-cols-2 2xl:grid-cols-3 gap-3">
      {list.map((c, i) => (
        <SubjectCard key={c.id} category={c} done={masteredIn(c)} order={from + i} onPlay={() => onPlay(c)} />
      ))}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-5 lg:py-8 grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
      <div className="flex flex-col gap-6 min-w-0">
        {/* Carry on */}
        <Rise order={0}>
          <section className="relative overflow-hidden rounded-card border border-line bg-surface p-5 sm:p-7">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-accent-soft blur-3xl"
            />
            <div className="relative flex flex-col gap-4">
              <Eyebrow>
                {language.flag} {language.name} · {nextDone > 0 ? 'Continue' : 'Start here'}
              </Eyebrow>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  <span aria-hidden>{next.icon}</span> {next.name}
                </h1>
                <p className="text-ink-2 mt-1.5 max-w-xl">
                  {next.description} Play chess against the bot and build each phrase, one word per move.
                </p>
              </div>
              <div className="max-w-sm">
                <ProgressBar value={nextDone / next.phrases.length} />
                <div className="text-xs text-muted mt-1.5 tabular-nums">
                  {nextDone} of {next.phrases.length} phrases mastered
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button variant="primary" size="lg" icon={<Swords size={18} />} onClick={() => onPlay(next)}>
                  {nextDone > 0 ? 'Continue' : 'Start'} {next.name}
                </Button>
                {due > 0 && (
                  <Button size="lg" icon={<Repeat size={18} />} onClick={onReview}>
                    Review {due} due
                  </Button>
                )}
                <Button variant="ghost" size="lg" onClick={onTutorial}>
                  How it works
                </Button>
              </div>
            </div>
          </section>
        </Rise>

        {language.unverified && (
          <Card tone="bad" className="text-sm">
            <strong>{language.name} has not been verified.</strong> It was written for testing and has not been checked
            against a dictionary, unlike the Italian, Spanish and French. Expect mistakes, and do not rely on it yet.
          </Card>
        )}

        {/* How to play */}
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">How to play</h2>
          <div role="radiogroup" aria-label="How to play" className="grid sm:grid-cols-2 gap-3">
            {STYLES.map((s, i) => {
              const on = settings.playStyle === s.value;
              return (
                <Rise key={s.value} order={1 + i}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => onSettings({ playStyle: s.value })}
                    className={cn(
                      'relative w-full h-full text-left rounded-card border p-4 flex gap-3.5 cursor-pointer transition-[border-color,background-color] duration-(--t-base)',
                      on ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:border-line-strong hover:bg-raised',
                    )}
                  >
                    <span
                      className={cn(
                        'size-10 shrink-0 rounded-control grid place-items-center border transition-colors duration-(--t-base)',
                        on ? 'bg-accent text-accent-ink border-transparent' : 'bg-raised text-ink-2 border-line',
                      )}
                    >
                      {s.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 font-semibold">
                        {s.name}
                        {on && <Chip tone="accent">Selected</Chip>}
                      </span>
                      <span className="block text-sm text-muted mt-1">{s.blurb}</span>
                    </span>
                  </button>
                </Rise>
              );
            })}
          </div>
        </section>

        {/* Subjects */}
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold">Subjects</h2>
            <span className="text-sm text-muted">{topics.length} to choose from</span>
          </div>
          {grid(topics, 3)}
        </section>
        {grammar.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">Grammar and tenses</h2>
            {grid(grammar, 3 + topics.length)}
          </section>
        )}

        {language.beta && (
          <p className="text-sm text-muted">
            {language.name} is a starter set of subjects. The daily puzzle and time trial are Italian-only for now.
          </p>
        )}

        <footer className="flex flex-wrap gap-2 pt-2 border-t border-line">
          <Button variant="ghost" size="sm" onClick={onTutorial}>
            Tutorial
          </Button>
          {Object.keys(progress.words).length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (confirm('Clear all saved progress?')) {
                  resetProgress();
                  setProgress(loadProgress());
                }
              }}
            >
              Reset progress
            </Button>
          )}
        </footer>
      </div>

      {/* Side column */}
      <aside className="flex flex-col gap-3 max-xl:row-start-2 xl:sticky xl:top-8">
        <Rise order={1}>
          <Opponent elo={settings.botElo} onChange={(botElo) => onSettings({ botElo })} />
        </Rise>
        <Rise order={2}>
          <Card className="grid grid-cols-3 xl:grid-cols-1 gap-4">
            <Stat icon={<BookOpenCheck size={18} />} value={wordsLearned} label="words learned" />
            <Stat icon={<CalendarClock size={18} />} value={due} label="due today" />
            <Stat icon={<Flame size={18} />} value={streak} label="day streak" />
          </Card>
        </Rise>
        {language.sentenceModes && (
          <Rise order={3}>
            <Card interactive onClick={onDaily} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onDaily()} className="flex items-center gap-3">
              <span className="size-10 shrink-0 rounded-control bg-raised border border-line grid place-items-center text-accent">
                <Puzzle size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">Daily puzzle</span>
                <span className="block text-sm text-muted">
                  {today ? (today.solved ? 'Solved today' : 'Played today') : 'Not played yet today'}
                </span>
              </span>
              {today?.solved ? <Check size={18} className="text-good" /> : <ArrowRight size={16} className="text-faint" />}
            </Card>
          </Rise>
        )}
      </aside>
    </div>
  );
}
