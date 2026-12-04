import { Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../../ui';
import { builtSentence, currentPhrase, type LessonState } from './lesson';

export interface BannerWord {
  text: string;
  /** Small English meaning shown under the word. */
  gloss?: string;
  state: 'correct' | 'close' | 'missed' | 'next' | 'empty' | 'open' | 'plain';
}

interface Props {
  label: string;
  /** Why this sentence was dealt now, if there is a reason. */
  reason?: string | null;
  english?: string;
  words: BannerWord[];
  /** Shown in place of the slots when the sentence has not been started. */
  emptyText?: string;
  /** Something to pin on the right: a clock, a goal. */
  side?: ReactNode;
  /** A key moment: the strip is marked so it is not missed. */
  highlight?: boolean;
  /** Tap a found word to hear it said. */
  onSay?: (text: string) => void;
}

const slotLook: Record<BannerWord['state'], string> = {
  correct: 'border-good/50 bg-good-soft text-ink',
  close: 'border-dev/50 bg-dev-soft text-ink',
  missed: 'border-bad/50 bg-bad-soft text-ink',
  next: 'border-accent bg-accent-soft text-accent',
  open: 'border-dashed border-line-strong text-faint',
  empty: 'border-dashed border-line-strong text-faint',
  plain: 'border-line bg-raised text-ink',
};

/** The sentence being built: its meaning, and one slot per word that fills as words are found. */
export function SentenceStrip({ label, reason, english, words, highlight, emptyText, side, onSay }: Props) {
  return (
    <section
      aria-label="The sentence you are building"
      className={cn(
        'rounded-card border bg-surface px-4 py-3 transition-colors duration-(--t-slow) flex items-start gap-3',
        highlight ? 'border-accent' : 'border-line',
      )}
    >
      <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
        {highlight && <Star size={13} className="text-accent fill-accent" />}
        <span className={cn(highlight && 'text-accent')}>{label}</span>
        {reason && <span className="normal-case tracking-normal font-medium text-faint">Dealt now because {reason}.</span>}
      </div>
      {english && <div className="text-lg font-semibold mt-1 leading-snug">{english}</div>}
      {words.length === 0 && emptyText && <div className="text-sm text-muted mt-2">{emptyText}</div>}
      <div className="flex flex-wrap gap-1.5 mt-2.5" aria-live="polite">
        {words.map((w, i) => {
          const filled = w.state === 'correct' || w.state === 'close' || w.state === 'missed';
          const sayable = filled && onSay !== undefined;
          const Slot = sayable ? 'button' : 'span';
          return (
            <Slot
              key={i}
              {...(sayable ? { type: 'button' as const, title: `Hear “${w.text}”`, onClick: () => onSay(w.text) } : {})}
              className={cn(
                'relative min-w-12 rounded-control border px-2.5 py-1 text-center transition-colors duration-(--t-base)',
                sayable && 'cursor-pointer hover:brightness-110 active:scale-95',
                slotLook[w.state],
              )}
            >
              {w.state === 'next' && (
                <motion.span
                  aria-hidden
                  className="absolute inset-0 rounded-control border border-accent"
                  animate={{ opacity: [0.7, 0, 0.7], scale: [1, 1.12, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={filled ? w.text : w.state}
                  className="block font-semibold leading-tight"
                  lang={filled ? undefined : 'en'}
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                >
                  {w.text}
                </motion.span>
              </AnimatePresence>
              {w.gloss && <span className="block text-[0.68rem] leading-tight text-muted mt-0.5">{w.gloss}</span>}
            </Slot>
          );
        })}
      </div>
      </div>
      {side && <div className="shrink-0">{side}</div>}
    </section>
  );
}

/** The phrase being built, as slots for the strip. */
export function lessonBanner(lesson: LessonState): { english: string; words: BannerWord[] } {
  const phrase = currentPhrase(lesson);
  const next = lesson.slots.length;
  return {
    english: builtSentence(phrase, lesson.slots).en,
    words: phrase.words.map((w, i) => {
      const slot = lesson.slots[i];
      const isOpen = Boolean(phrase.open?.[i]);
      if (slot) {
        const shown = slot.chosen ?? slot.word;
        return { text: shown.it, gloss: shown.en, state: slot.status };
      }
      if (i === next) return { text: '?', gloss: isOpen ? 'your choice' : w.en, state: 'next' };
      return { text: '\u00a0', gloss: isOpen ? 'your choice' : undefined, state: isOpen ? 'open' : 'empty' };
    }),
  };
}
