import { Check, Compass, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { Language } from '../../content/languages';
import { LEVEL_INFO } from '../../content/levels';
import type { Cefr } from '../../content/types';
import { savePlacement } from '../../storage/placement';
import { Button, Card, Eyebrow, ProgressBar, cn } from '../../ui';
import { placedAt, placementLevels, placementQuestions, type PlacementQuestion } from './levelCheck';

/**
 * A short check of where to start: read a sentence, choose what it means. Two sentences a level,
 * from the easiest up; it stops at the first level with a wrong answer and suggests that one.
 */
export function Placement({ language, onDone }: { language: Language; onDone: () => void }) {
  const levels = useMemo(() => placementLevels(language), [language]);
  const [started, setStarted] = useState(false);
  const [results, setResults] = useState<{ level: Cefr; right: boolean }[]>([]);
  const [queue, setQueue] = useState<PlacementQuestion[]>(() => placementQuestions(language, levels[0], Math.random));
  const [picked, setPicked] = useState<number | null>(null);
  const placed = placedAt(results, levels);
  const q = queue[0];
  const asked = results.length;
  const most = levels.length * 2;

  const answer = (i: number) => {
    if (picked !== null || !q) return;
    setPicked(i);
  };
  const next = () => {
    if (picked === null || !q) return;
    const all = [...results, { level: q.level, right: picked === q.answer }];
    setResults(all);
    setPicked(null);
    let rest = queue.slice(1);
    // A level answered right twice: on to the next one.
    if (rest.length === 0 && placedAt(all, levels) === null) {
      const nextLevel = levels[levels.indexOf(q.level) + 1];
      if (nextLevel) rest = placementQuestions(language, nextLevel, Math.random);
    }
    setQueue(rest);
  };

  if (!started) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8 flex flex-col gap-5">
        <span className="size-12 rounded-card bg-accent-soft text-accent grid place-items-center">
          <Compass size={24} />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Find your level</h1>
          <p className="text-ink-2 mt-2">
            Read a sentence in {language.name} and choose what it means. It starts easy and gets harder, and stops as
            soon as a sentence trips you up. Up to {most} sentences, about two minutes. Then Play starts you at that
            level.
          </p>
          <p className="text-sm text-muted mt-2">
            Guessing only puts you somewhere too hard: if you don't know, pick the one that seems closest.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="primary" size="lg" onClick={() => setStarted(true)}>
            Start
          </Button>
          <Button variant="ghost" size="lg" onClick={onDone}>
            Not now
          </Button>
        </div>
      </div>
    );
  }

  if (placed) {
    const info = LEVEL_INFO[placed];
    const top = placed === levels[levels.length - 1] && results.every((r) => r.right);
    return (
      <div className="mx-auto max-w-xl px-4 py-8 flex flex-col gap-5">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
          <Eyebrow>Your level in {language.name}</Eyebrow>
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-5xl font-bold text-accent">{placed}</span>
            <span className="text-xl font-bold">{info.name}</span>
          </div>
          <p className="text-ink-2">
            {top
              ? `Every sentence right, all the way up. Start at ${placed}, the top level.`
              : placed === levels[0]
                ? `Start from the beginning: the first subjects teach the basics.`
                : `You read the earlier levels comfortably. ${placed} is where the sentences started to trip you up, so it is the place to learn.`}
          </p>
          <Card className="text-sm text-ink-2">
            <span className="font-semibold text-ink">At {placed} you learn to: </span>
            {info.can.charAt(0).toLowerCase() + info.can.slice(1)}
          </Card>
          <p className="text-sm text-muted">
            {results.filter((r) => r.right).length} of {results.length} right. Earlier subjects stay open to play, and you
            can take the check again from Play.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                savePlacement(language.id, placed);
                onDone();
              }}
            >
              Start at {placed}
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onClick={() => {
                savePlacement(language.id, null);
                onDone();
              }}
            >
              Start from the beginning
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!q) return null;
  const shown = picked !== null;
  return (
    <div className="mx-auto max-w-xl px-4 py-8 flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Eyebrow>
          Finding your level · sentence {asked + 1}
        </Eyebrow>
        <ProgressBar value={Math.min(1, asked / most)} />
      </div>
      <div>
        <h1 className="text-sm font-semibold text-muted">What does this mean?</h1>
        <p className="text-2xl font-bold leading-snug mt-1" lang={language.speech}>
          {q.phrase.it}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        {q.options.map((o, i) => (
          <button
            key={o}
            type="button"
            disabled={shown}
            onClick={() => answer(i)}
            className={cn(
              'text-left rounded-control border px-4 py-3 font-medium transition-colors duration-(--t-fast)',
              !shown && 'border-line bg-raised hover:bg-hover hover:border-line-strong cursor-pointer',
              shown && i === q.answer && 'border-good bg-good-soft text-good',
              shown && i === picked && i !== q.answer && 'border-bad bg-bad-soft text-bad',
              shown && i !== q.answer && i !== picked && 'border-line bg-raised opacity-50',
            )}
          >
            <span className="flex items-center gap-2">
              {shown && i === q.answer && <Check size={16} />}
              {shown && i === picked && i !== q.answer && <X size={16} />}
              {o}
            </span>
          </button>
        ))}
      </div>
      {shown && (
        <Button variant="primary" size="lg" block autoFocus onClick={next}>
          Next
        </Button>
      )}
      <Button variant="ghost" size="sm" className="self-start" onClick={onDone}>
        Stop and go back to Play
      </Button>
    </div>
  );
}
