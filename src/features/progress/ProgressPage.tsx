import { BookOpenCheck, CalendarClock, Flame, TriangleAlert } from 'lucide-react';
import type { Language } from '../../content/languages';
import { dailyStreak, loadDaily, loadTrialBest } from '../modes/daily';
import { dueCount } from '../review/review';
import { loadMistakes } from '../../storage/mistakes';
import { loadSeenPoints } from '../../storage/points';
import { loadProgress } from '../../storage/progress';
import { useState } from 'react';
import { Button, Card, Eyebrow, ProgressBar, ProgressRing, Stat, cn } from '../../ui';

/** Everything learned so far: totals, each subject, and best time-trial scores. */
export function ProgressPage({
  language,
  onPlay,
  devMode = false,
}: {
  language: Language;
  onPlay: (categoryId: string) => void;
  /** Dev mode adds a button to list every note, met or not, for checking them. */
  devMode?: boolean;
}) {
  const progress = loadProgress();
  const prefix = language.id === 'it' ? null : `${language.id}:`;
  const words = Object.entries(progress.words).filter(([k]) => (prefix ? k.startsWith(prefix) : !k.includes(':')));
  const learned = words.filter(([, w]) => w.correct > 0).length;
  const total = new Set(language.categories.flatMap((c) => c.phrases.flatMap((p) => p.words.map((w) => w.it)))).size;
  const mistakes = loadMistakes().filter((m) => m.language === language.id).length;
  const best = Object.entries(loadTrialBest());
  const points = language.points ?? [];
  const seen = loadSeenPoints();
  const met = points.filter((p) => seen.includes(p.id));
  const [showAll, setShowAll] = useState(false);
  // Players see the notes they have met; listing the rest would spoil meeting them in play.
  const listed = showAll && devMode ? points : met;

  return (
    <div className="mx-auto max-w-5xl px-4 md:px-8 py-6 md:py-10 flex flex-col gap-6">
      <header>
        <Eyebrow>
          {language.flag} {language.name}
        </Eyebrow>
        <h1 className="text-2xl font-bold tracking-tight mt-1">Your progress</h1>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card><Stat icon={<BookOpenCheck size={18} />} value={learned} label={`of ${total} words learned`} /></Card>
        <Card><Stat icon={<CalendarClock size={18} />} value={dueCount(language, progress)} label="due for review today" /></Card>
        <Card><Stat icon={<Flame size={18} />} value={dailyStreak(loadDaily())} label="day puzzle streak" /></Card>
        <Card><Stat icon={<TriangleAlert size={18} />} value={mistakes} label="mistakes saved" /></Card>
      </div>

      <Card>
        <div className="flex items-baseline justify-between gap-3 mb-3">
          <h2 className="text-lg font-bold">Words learned</h2>
          <span className="text-sm text-muted tabular-nums">
            {learned} / {total}
          </span>
        </div>
        <ProgressBar value={total ? learned / total : 0} />
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Subjects</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {language.categories.map((c) => {
            const done = (progress.mastered[c.id] ?? []).filter((id) => c.phrases.some((p) => p.id === id)).length;
            return (
              <Card key={c.id} interactive onClick={() => onPlay(c.id)} className="flex items-center gap-4">
                <ProgressRing value={done / c.phrases.length}>{Math.round((done / c.phrases.length) * 100)}</ProgressRing>
                <div className="min-w-0">
                  <div className="font-semibold truncate">
                    {c.name}
                  </div>
                  <div className="text-sm text-muted">
                    {done} of {c.phrases.length} phrases mastered
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {points.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold">How {language.name} differs from English</h2>
            <span className="flex items-center gap-3 text-sm text-muted">
              {met.length} of {points.length} met
              {devMode && met.length < points.length && (
                <Button size="sm" variant="secondary" onClick={() => setShowAll(!showAll)}>
                  {showAll ? 'Show only those met' : `Show all ${points.length}`}
                </Button>
              )}
            </span>
          </div>
          {listed.length === 0 ? (
            <Card className="text-sm text-muted border-dashed">
              Notes appear here as you meet them: finish a sentence in Classic chess and the popup explains anything in
              it that works differently from English.
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {listed.map((p) => (
                <Card key={p.id} className={cn('!p-4 text-sm', !seen.includes(p.id) && 'border-dashed')}>
                  <div>
                    <em className="font-semibold">{p.example}</em> <span className="text-muted">— {p.title}</span>
                    {!seen.includes(p.id) && <span className="ml-2 text-xs text-faint">not met yet</span>}
                  </div>
                  <p className="text-ink-2 mt-1">{p.body}</p>
                </Card>
              ))}
            </div>
          )}
        </section>
      )}

      {best.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">Time trial bests</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {best.map(([seconds, sentences]) => (
              <Card key={seconds}>
                <div className="text-xl font-bold tabular-nums">{sentences}</div>
                <div className="text-xs text-muted">sentences in {Number(seconds) / 60} min</div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
