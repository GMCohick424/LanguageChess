import { Lightbulb, RotateCcw } from 'lucide-react';
import { animate, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGES, expressionOf, otherForms, wordKey, type Language } from '../../content/languages';
import type { Word } from '../../content/types';
import { loadProgress, recordWord } from '../../storage/progress';
import { Button, Card, Eyebrow, ProgressBar } from '../../ui';
import type { GameSummaryData } from '../game/GameScreen';
import { LEVELS, lookup, type Level } from '../game/lesson';
import { LevelChip } from '../game/MoveCard';
import { chessRecap, type Moment } from '../../chess/recap';
import type { MoveRecord } from '../../chess/elo';
import { PhraseItem } from '../game/PhraseList';
import { makeQuestion, rungFor } from '../game/quiz';
import { QuizBody } from '../game/QuizSheet';

interface Props {
  data: GameSummaryData;
  onAgain: () => void;
  onHome: () => void;
  language?: Language;
}

/** How many of the game's claimed words the recall check asks about. */
const MAX_RECALL = 8;

/** A whole number that counts up from zero when it first appears. */
function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const controls = animate(0, to, {
      duration: 0.7,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [to]);
  return <span ref={ref}>{to}</span>;
}

function Tile({ value, suffix, label, delay }: { value: number; suffix?: string; label: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3, ease: 'easeOut' }}
      className="rounded-card border border-line bg-surface p-4"
    >
      <div className="text-2xl font-bold tabular-nums">
        <CountUp to={value} />
        {suffix && <span className="text-muted text-lg font-semibold">{suffix}</span>}
      </div>
      <div className="text-xs text-muted mt-1">{label}</div>
    </motion.div>
  );
}

/** Classic play: one more pass over the words claimed this game. Only recalled words stay on their review schedule. */
function Recall({ data, language }: { data: GameSummaryData; language: Language }) {
  const questions = useMemo(() => {
    const progress = loadProgress();
    const unique = [...new Map((data.recall ?? []).map((r) => [r.word.it, r])).values()].slice(-MAX_RECALL);
    return unique.map(({ word, phraseId }) => {
      const entry = lookup(language.lexicon, phraseId, word.it);
      // Never the easiest rung here: the word was seen minutes ago, so recognising it proves little.
      const rung = rungFor(Math.max(1, progress.words[wordKey(language.id, word.it)]?.correct ?? 0));
      return makeQuestion({
        word,
        rung,
        pool: data.category.phrases.flatMap((p) => p.words),
        close: [...(entry.forms ?? []), ...(entry.ant ?? [])],
        phrases: language.categories.flatMap((c) => c.phrases),
        fromPhraseId: phraseId,
        forms: otherForms(language, phraseId, word),
        expression: expressionOf(language, data.category.phrases.find((p) => p.id === phraseId), word.it),
      });
    });
    // Built once per summary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const [started, setStarted] = useState(false);
  if (questions.length === 0) return null;
  const n = questions.length;
  return (
    <Card tone="accent" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <Eyebrow>Recall check</Eyebrow>
        {started && <span className="text-xs text-muted tabular-nums">{Math.min(at + 1, n)} of {n}</span>}
      </div>
      {started && <ProgressBar value={at / n} tone={at >= n ? 'good' : 'accent'} />}
      {!started ? (
        <>
          <p className="text-sm text-ink-2">
            You claimed {n} {n === 1 ? 'word' : 'words'} this game. Can you still produce {n === 1 ? 'it' : 'them'}? Words
            you recall move further out on your review schedule; ones you miss come back tomorrow.
          </p>
          <div>
            <Button variant="primary" onClick={() => setStarted(true)}>
              Start recall check
            </Button>
          </div>
        </>
      ) : at < n ? (
        <QuizBody
          key={at}
          q={questions[at]}
          language={language}
          eyebrow={`Word ${at + 1} of ${n}`}
          onDone={(ok) => {
            recordWord(wordKey(language.id, questions[at].word.it), ok);
            if (ok) setRight(right + 1);
            setAt(at + 1);
          }}
        />
      ) : (
        <p className="text-sm">
          <strong className="text-base">
            {right} of {n} recalled.
          </strong>{' '}
          <span className="text-ink-2">
            {right === n ? 'Every word stuck.' : 'The ones you missed will come up for review first.'}
          </span>
        </p>
      )}
    </Card>
  );
}

/** What a game came to: the result, the numbers, a recall check, and the phrases built. */
/** Ranks in the order a player wants to read them: the best first, the costly last. */
const RANK_ORDER: Level[] = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'blunder'];

const at = (m: Moment) => (m.moveNo ? `move ${m.moveNo}, ` : '');

/** The chess side of the game, kept short: the words are the point, the chess is the reason to play. */
function ChessPart({ moves }: { moves: MoveRecord[] }) {
  const recap = chessRecap(moves);
  if (!recap) return null;
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <Eyebrow>Your chess</Eyebrow>
        <span className="text-sm text-muted">
          {recap.moves} {recap.moves === 1 ? 'move' : 'moves'} · accuracy <span className="font-mono text-ink-2">{recap.accuracy}%</span>
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {RANK_ORDER.filter((l) => recap.levels[l]).map((l) => (
          <span key={l} className="inline-flex items-center gap-1">
            <LevelChip level={l} />
            <span className="font-mono text-sm text-ink-2">×{recap.levels[l]}</span>
          </span>
        ))}
      </div>
      {recap.highlights.length > 0 && (
        <p className="text-sm text-ink-2">
          <span className="font-semibold text-ink">Best moments: </span>
          {recap.highlights.map((m, i) => (
            <span key={i}>
              {i > 0 && '; '}
              {at(m)}
              <span className="font-mono">{m.san}</span> ({LEVELS[m.level].name.toLowerCase()})
            </span>
          ))}
          .
        </p>
      )}
      {recap.turningPoint ? (
        <p className="text-sm text-ink-2">
          <span className="font-semibold text-ink">Where it turned: </span>
          {at(recap.turningPoint)}
          <span className="font-mono">{recap.turningPoint.san}</span> gave away about {recap.turningPoint.given}% of your
          winning chances
          {recap.turningPoint.bestSan && recap.turningPoint.bestSan !== recap.turningPoint.san ? (
            <>
              ; <span className="font-mono">{recap.turningPoint.bestSan}</span> was the engine’s choice
            </>
          ) : null}
          .
        </p>
      ) : (
        <p className="text-sm text-ink-2">No mistakes or blunders this game.</p>
      )}
    </Card>
  );
}

export function Summary({ data, onAgain, onHome, language = LANGUAGES[0] }: Props) {
  const slots = [...data.completed.flatMap((c) => c.slots), ...data.inProgress];
  const correct = slots.filter((s) => s.status === 'correct').length;
  const close = slots.filter((s) => s.status === 'close').length;
  const review = new Map<string, Word>();
  for (const s of slots) if (s.status === 'missed') review.set(s.word.it, s.word);
  // Show each phrase once even if it came back for a retry.
  const phrases = [...new Map(data.completed.map((c) => [c.phrase.id, c])).values()];

  return (
    <div className="mx-auto max-w-3xl px-4 md:px-8 py-6 md:py-10 flex flex-col gap-5">
      <motion.header initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <Eyebrow>
          {data.category.name}
        </Eyebrow>
        <h1 className="text-2xl font-bold tracking-tight mt-1">{data.result ?? 'Game ended'}</h1>
      </motion.header>

      <div className="grid grid-cols-3 gap-3">
        <Tile value={phrases.length} label="phrases built" delay={0.05} />
        <Tile
          value={correct}
          suffix={`/${slots.length}`}
          label={`words found by best move${close > 0 ? ` (+${close} close)` : ''}`}
          delay={0.12}
        />
        <Tile value={review.size} label="words to review" delay={0.19} />
      </div>

      {data.recall && data.recall.length > 0 && <Recall data={data} language={language} />}

      {data.moves && data.moves.length > 0 && <ChessPart moves={data.moves} />}

      {data.category.tip && (
        <Card className="flex gap-3">
          <Lightbulb size={18} className="text-accent shrink-0 mt-0.5" />
          <div>
            <Eyebrow>How to remember</Eyebrow>
            <p className="text-sm text-ink-2 mt-1">{data.category.tip}</p>
          </div>
        </Card>
      )}

      {phrases.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <Eyebrow>Phrases you built</Eyebrow>
          {phrases.map((c, i) => (
            <PhraseItem key={c.phrase.id} done={c} startOpen={i === 0} language={language} />
          ))}
        </section>
      )}

      {review.size > 0 && (
        <Card>
          <Eyebrow>Words to review</Eyebrow>
          <ul className="mt-2 flex flex-wrap gap-1.5 list-none">
            {[...review.values()].map((w) => (
              <li key={w.it} className="rounded-control border border-bad/40 bg-raised px-2.5 py-1.5 text-sm leading-tight">
                <span className="block font-semibold">{w.it}</span>
                <span className="block text-xs text-muted">{w.en}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" size="lg" icon={<RotateCcw size={17} />} onClick={onAgain}>
          Play again
        </Button>
        <Button size="lg" onClick={onHome}>
          Back to Play
        </Button>
      </div>
    </div>
  );
}
