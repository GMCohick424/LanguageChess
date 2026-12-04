import { ArrowRight, BookOpenCheck, CalendarClock, Check, Flame, Minus, Play, Plus, Puzzle, Repeat, Shuffle, Swords, Type } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { warmUpGame } from '../../app/preload';
import { BOT_LEVELS, ENGINE_MIN_ELO, FULL_STRENGTH_ELO, botLevel } from '../../chess/botLevels';
import type { Language } from '../../content/languages';
import { CEFR, LEVEL_INFO, type CurriculumItem } from '../../content/levels';
import type { Category, Cefr } from '../../content/types';
import { loadProgress, resetProgress } from '../../storage/progress';
import { clearSavedGame, loadSavedGame, type SavedGame } from '../../storage/savedGame';
import { loadPlacement } from '../../storage/placement';
import { LANGUAGES, languageOf } from '../../content/languages';
import type { Settings } from '../../storage/settings';
import { Button, Card, Eyebrow, IconButton, ProgressBar, Slider, Stat, cn } from '../../ui';
import { dailyStreak, dateKey, loadDaily } from '../modes/daily';
import { dueCount } from '../review/review';
import { SubjectIcon, kindOf } from './SubjectIcon';

interface Props {
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
  language: Language;
  onPlay: (category: Category) => void;
  onReview: () => void;
  onDaily: () => void;
  onTutorial: () => void;
  /** Open the short check of where to start. */
  onPlacement: () => void;
  /** Start a game of Word hunt, the practice mode. */
  onHunt: (category: Category) => void;
  /** Carry on with the game saved part-way through. */
  onResume: (game: SavedGame) => void;
}

/** "just now", "5 minutes ago", "3 hours ago", "2 days ago". */
function ago(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (!(minutes >= 1)) return 'just now';
  const [n, unit] = minutes < 60 ? [minutes, 'minute'] : minutes < 2880 ? [Math.round(minutes / 60), 'hour'] : [Math.round(minutes / 1440), 'day'];
  return `${n} ${unit}${n === 1 ? '' : 's'} ago`;
}

/** The game saved part-way through, with a button to carry on and one to drop it. */
function ResumeCard({ game, onResume, onDiscard }: { game: SavedGame; onResume: () => void; onDiscard: () => void }) {
  const lang = languageOf(game.categoryId);
  const subject = lang.categories.find((c) => c.id === game.categoryId);
  if (!subject) return null;
  const move = Number(game.fen.split(' ')[5]) || 1;
  const done = game.lesson.completed.length;
  return (
    <section className="rounded-card border border-accent/40 bg-accent-soft p-4 sm:p-5 flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="min-w-0 flex-1">
        <Eyebrow>Game in progress · saved {ago(game.savedAt)}</Eyebrow>
        <div className="text-lg font-semibold mt-0.5">
          {lang.flag} {subject.name}
        </div>
        <p className="text-sm text-ink-2">
          Move {move} · {done} {done === 1 ? 'sentence' : 'sentences'} done · {game.classic ? 'Classic chess' : 'Word hunt'}
          {game.classic ? ` · ${game.tokens} ${game.tokens === 1 ? 'token' : 'tokens'}` : ''}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="primary" icon={<Play size={16} />} onClick={onResume}>
          Resume
        </Button>
        <Button variant="ghost" onClick={onDiscard}>
          Discard
        </Button>
      </div>
    </section>
  );
}

/** Cards rise into place one after another when the page opens. */
function Rise({ order, className, children }: { order: number; className?: string; children: ReactNode }) {
  // Only what shows on arrival rises in. Animating dozens of cards at once made the page stutter
  // as it opened; cards further down simply appear.
  if (order > 6) return <div className={className}>{children}</div>;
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

/**
 * One subject. The card says what kind it is, what you will be able to do after it, gives a
 * sentence from it and what it covers, so two subjects can be told apart without opening them.
 */
function SubjectCard({ category, done, order, onPlay }: { category: Category; done: number; order: number; onPlay: () => void }) {
  const total = category.phrases.length;
  const finished = done >= total;
  const sample = category.phrases[0];
  return (
    <Rise order={order}>
      <button
        type="button"
        onClick={onPlay}
        className="group w-full h-full text-left rounded-card bg-surface border border-line p-4 flex flex-col gap-3 cursor-pointer transition-[transform,border-color,background-color] duration-(--t-base) ease-out hover:-translate-y-0.5 hover:border-line-strong hover:bg-raised active:translate-y-0 active:scale-[0.99]"
      >
        <span className="flex items-start gap-3">
          <SubjectIcon category={category} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold leading-tight">{category.name}</span>
              <ArrowRight
                size={16}
                className="shrink-0 text-faint transition-[transform,color] duration-(--t-base) group-hover:translate-x-0.5 group-hover:text-accent"
              />
            </span>
            <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-muted mt-1">
              {kindOf(category)}
              {category.level ? ` · ${category.level}` : ''}
            </span>
          </span>
        </span>
        <span className="block text-sm text-ink-2">{category.outcome ?? category.description}</span>
        {sample && (
          <span className="block rounded-control bg-bg border border-line px-3 py-2">
            <span className="block text-sm font-semibold">{sample.it}</span>
            <span className="block text-xs text-muted mt-0.5">{sample.en.replace('___', '…')}</span>
          </span>
        )}
        {category.covers && (
          <span className="flex flex-wrap gap-1.5">
            {category.covers.map((c) => (
              <span key={c} className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">
                {c}
              </span>
            ))}
          </span>
        )}
        <span className="mt-auto flex items-center gap-2.5 pt-1">
          <span className="flex-1">
            <ProgressBar value={done / total} />
          </span>
          <span className={cn('text-xs tabular-nums', finished ? 'text-good font-semibold' : 'text-faint')}>
            {finished ? (
              <span className="inline-flex items-center gap-1">
                <Check size={13} /> all {total}
              </span>
            ) : (
              `${done} of ${total} sentences`
            )}
          </span>
        </span>
      </button>
    </Rise>
  );
}

/** The big divider that starts each level's part of the page. */
function LevelHeading({ level, subjects, finished }: { level: Cefr; subjects: number; finished: number }) {
  const info = LEVEL_INFO[level];
  return (
    <div className="flex items-start gap-4 pt-6 border-t-2 border-line-strong">
      <span className="font-mono text-4xl sm:text-5xl font-bold leading-none tracking-tight text-accent">{level}</span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="text-xl font-bold leading-tight">
            {info.name} <span className="text-sm font-semibold text-muted">· {info.band}</span>
            {(level === 'C1' || level === 'C2') && (
              <span className="ml-2 align-middle text-xs font-semibold uppercase tracking-wide text-hint">stretch</span>
            )}
          </h2>
          <span className="text-sm text-muted tabular-nums">
            {subjects === 0 ? 'no subjects yet' : `${finished} of ${subjects} subjects finished`}
          </span>
        </div>
        <p className="text-sm text-ink-2 mt-1.5 max-w-3xl">{info.can}</p>
        {(level === 'C1' || level === 'C2') && (
          <p className="text-sm text-muted mt-1 max-w-3xl">
            Stretch material for advanced learners: formal and literary Italian, idioms and colloquial speech. The
            questions here test the words more than the fine points of the grammar.
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Every tense and grammar point of a level, each with how far along it is. One with a subject
 * can be played from here; one without says so plainly.
 */
function GrammarTracker({
  items,
  subjectOf,
  doneIn,
  onPlay,
  unsourced,
}: {
  items: CurriculumItem[];
  subjectOf: (id?: string) => Category | undefined;
  doneIn: (c: Category) => number;
  onPlay: (c: Category) => void;
  unsourced?: boolean;
}) {
  const written = items.filter((g) => subjectOf(g.subject)).length;
  return (
    <details className="group rounded-card border border-line bg-surface" open={written > 0}>
      <summary className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer select-none">
        <span className="font-semibold">Grammar and tenses at this level</span>
        <span className="text-sm text-muted tabular-nums">
          {written} of {items.length} have a subject
        </span>
      </summary>
      <ul className="list-none grid sm:grid-cols-2 gap-x-6 px-4 pb-3">
        {items.map((g) => {
          const c = subjectOf(g.subject);
          const done = c ? doneIn(c) : 0;
          return (
            <li key={g.name} className="flex items-center gap-3 py-2 border-t border-line min-w-0">
              <span className={cn('flex-1 min-w-0 text-sm', c ? 'text-ink' : 'text-muted')}>{g.name}</span>
              {c ? (
                <button
                  type="button"
                  onClick={() => onPlay(c)}
                  className="shrink-0 flex items-center gap-2 text-xs font-semibold text-accent cursor-pointer hover:underline"
                >
                  <span className="w-14">
                    <ProgressBar value={done / c.phrases.length} />
                  </span>
                  <span className="tabular-nums">
                    {done}/{c.phrases.length}
                  </span>
                </button>
              ) : (
                <span className="shrink-0 text-xs text-faint">not written yet</span>
              )}
            </li>
          );
        })}
      </ul>
      {unsourced && (
        <p className="px-4 pb-3 text-xs text-muted">
          This list is not taken from a syllabus: the one used for A1 to B2 stops at B2.
        </p>
      )}
    </details>
  );
}

/** The Play screen: carry on where you left off, choose an opponent and a way to play, pick a subject. */
export function HomePage({ settings, onSettings, language, onPlay, onReview, onDaily, onTutorial, onPlacement, onHunt, onResume }: Props) {
  useEffect(warmUpGame, []);
  const [saved, setSaved] = useState(loadSavedGame);
  const italianSubjects = LANGUAGES[0].categories.length;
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
  const unfinished = (c: Category) => masteredIn(c) < c.phrases.length;
  const starters = categories.filter((c) => c.starter);
  const atLevel = (level: Cefr) => categories.filter((c) => !c.starter && (c.level ?? 'A1') === level);
  // The level being worked on: the lowest one that still has something unfinished, from the level
  // the placement check suggested, if the player took it.
  const placed = loadPlacement(language.id);
  const from = placed ? CEFR.indexOf(placed) : 0;
  const working =
    CEFR.slice(from).find((l) => categories.some((c) => (c.level ?? 'A1') === l && unfinished(c))) ??
    CEFR.find((l) => categories.some((c) => (c.level ?? 'A1') === l && unfinished(c))) ??
    'A1';
  // New players are led through the starters first, unless the check placed them higher. After
  // that the suggestion is a random subject.
  const starterLeft = placed && placed !== 'A1' ? undefined : starters.find(unfinished);
  const severalLevels = categories.some((c) => c.level && c.level !== 'A1');
  const pool = (() => {
    const open = categories.filter((c) => (c.level ?? 'A1') === working && unfinished(c));
    return open.length > 0 ? open : categories;
  })();
  const playRandom = () => onPlay(pool[Math.floor(Math.random() * pool.length)]);
  // The subject to carry on with: the first unfinished one, starters first, then level by level.
  const ordered = [...starters, ...CEFR.flatMap(atLevel)];
  const next = ordered.find(unfinished) ?? ordered[0] ?? categories[0];
  const nextDone = masteredIn(next);
  const subjectOf = (id?: string) => (id ? categories.find((c) => c.id === id) : undefined);
  // Levels worth a section: any with a subject, and any the language has a plan for.
  const levels = CEFR.filter((l) => atLevel(l).length > 0 || language.curriculum?.[l]);

  const grid = (list: Category[], from: number) => (
    <div className="grid sm:grid-cols-2 gap-3">
      {list.map((c, i) => (
        <SubjectCard key={c.id} category={c} done={masteredIn(c)} order={from + i} onPlay={() => onPlay(c)} />
      ))}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-5 lg:py-8 grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
      <div className="flex flex-col gap-6 min-w-0">
        {language.beta && (
          <Card tone="hint" className="text-sm">
            <span className="font-semibold">{language.name} is a preview.</span> It has {categories.length}{' '}
            {categories.length === 1 ? 'subject' : 'subjects'} and{' '}
            {categories.reduce((n, c) => n + c.phrases.length, 0)} sentences so far, against{' '}
            {italianSubjects} in Italian.{language.unverified ? ' Its translations have not been checked against sources yet.' : ''}{' '}
            The daily puzzle and time trial are Italian-only for now.
          </Card>
        )}
        {saved && (
          <Rise order={0}>
            <ResumeCard
              game={saved}
              onResume={() => onResume(saved)}
              onDiscard={() => {
                clearSavedGame();
                setSaved(null);
              }}
            />
          </Rise>
        )}
        {/* Carry on */}
        <Rise order={0}>
          <section className="relative overflow-hidden rounded-card border border-line bg-surface p-5 sm:p-7">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[radial-gradient(closest-side,var(--c-accent-soft),transparent)]"
            />
            <div className="relative flex flex-col gap-4">
              <Eyebrow>
                {language.flag} {language.name} · working on {working} ({LEVEL_INFO[working].name})
              </Eyebrow>
              {starterLeft ? (
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Start with {starterLeft.name}</h1>
                  <p className="text-ink-2 mt-1.5 max-w-xl">
                    {starterLeft.outcome ?? starterLeft.description} The first few subjects teach the basics; after
                    them, a random subject becomes the usual way to play.
                  </p>
                </div>
              ) : (
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Play a random subject</h1>
                  <p className="text-ink-2 mt-1.5 max-w-xl">
                    One is picked from {working}, the level you are working on, from the subjects you have not
                    finished. Or choose one yourself further down the page.
                  </p>
                </div>
              )}
              <div className="flex flex-wrap gap-2.5 pt-1">
                {starterLeft ? (
                  <>
                    <Button variant="primary" size="lg" icon={<Swords size={18} />} onClick={() => onPlay(starterLeft)}>
                      {masteredIn(starterLeft) > 0 ? 'Continue' : 'Start'} {starterLeft.name}
                    </Button>
                    <Button size="lg" icon={<Shuffle size={18} />} onClick={playRandom}>
                      Random subject
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="primary" size="lg" icon={<Shuffle size={18} />} onClick={playRandom}>
                      Random subject
                    </Button>
                    <Button size="lg" icon={<Swords size={18} />} onClick={() => onPlay(next)}>
                      {nextDone > 0 ? 'Continue' : 'Start'} {next.name}
                    </Button>
                  </>
                )}
                {due > 0 && (
                  <Button size="lg" icon={<Repeat size={18} />} onClick={onReview}>
                    Review {due} due
                  </Button>
                )}
                <Button variant="ghost" size="lg" onClick={onTutorial}>
                  How it works
                </Button>
                {severalLevels && (
                  <Button variant="ghost" size="lg" onClick={onPlacement}>
                    {placed ? 'Check my level again' : 'Find my level'}
                  </Button>
                )}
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


        {/* Start here: the first subjects to play */}
        {starters.length > 0 && (
          <section className="flex flex-col gap-3">
            <div>
              <h2 className="text-lg font-bold">Start here</h2>
              <p className="text-sm text-muted mt-0.5">
                The basics, to get used to how it works. Each card shows what you will be able to do and a sentence
                from the subject.
              </p>
            </div>
            {grid(starters, 3)}
          </section>
        )}

        {/* Then every level in turn, each behind its own divider */}
        {levels.map((level) => {
          const list = atLevel(level);
          // Starters count towards their level's total, though their cards sit in "Start here".
          const all = categories.filter((c) => (c.level ?? 'A1') === level);
          const plan = language.curriculum?.[level];
          return (
            <section key={level} className="flex flex-col gap-4 lc-offscreen" aria-label={`Level ${level}`}>
              <LevelHeading level={level} subjects={all.length} finished={all.filter((c) => !unfinished(c)).length} />
              {list.length > 0 ? (
                grid(list, 4)
              ) : (
                <p className="text-sm text-muted">
                  {all.length > 0
                    ? 'The subjects at this level are in "Start here" above.'
                    : 'Nothing to play at this level yet. What belongs here is listed below.'}
                </p>
              )}
              {plan && (
                <>
                  <GrammarTracker
                    items={plan.grammar}
                    subjectOf={subjectOf}
                    doneIn={masteredIn}
                    onPlay={onPlay}
                    unsourced={plan.unsourced}
                  />
                  <p className="text-sm text-muted">
                    <span className="font-semibold text-ink-2">Everyday themes at {level}:</span> {plan.themes.join(', ')}.
                  </p>
                </>
              )}
            </section>
          );
        })}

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
        <Rise order={3}>
          <Card
            interactive
            onClick={() => onHunt(pool[Math.floor(Math.random() * pool.length)])}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onHunt(pool[Math.floor(Math.random() * pool.length)])}
            className="flex items-center gap-3"
          >
            <span className="size-10 shrink-0 rounded-control bg-raised border border-line grid place-items-center text-accent">
              <Type size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">Word hunt</span>
              <span className="block text-sm text-muted">
                Practice: the words sit on the moves. Find the one your sentence needs.
              </span>
            </span>
            <ArrowRight size={16} className="text-faint" />
          </Card>
        </Rise>
        {language.sentenceModes && (
          <Rise order={4}>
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
