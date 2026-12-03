import { ChevronDown, Volume2 } from 'lucide-react';
import { useState } from 'react';
import type { Language } from '../../content/languages';
import { Button, Chip, cn } from '../../ui';
import { GrammarNotes } from './GrammarNotes';
import { builtSentence, type CompletedPhrase } from './lesson';
import { DictionaryLink } from './MoveCard';
import { speak } from './speech';

const slotLook = { correct: 'border-good/40', close: 'border-dev/50', missed: 'border-bad/50' } as const;

/** A finished phrase with its word-by-word breakdown and the note on its grammar. */
export function PhraseItem({ done, startOpen, language }: { done: CompletedPhrase; startOpen: boolean; language: Language }) {
  const [open, setOpen] = useState(startOpen);
  const built = builtSentence(done.phrase, done.slots);
  return (
    <div className="rounded-card border border-line bg-surface">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="w-full text-left p-4 flex items-start gap-3 cursor-pointer"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-base leading-snug">{built.it}</span>
          <span className="block text-sm text-muted mt-0.5">{built.en}</span>
        </span>
        <ChevronDown size={18} className={cn('shrink-0 mt-1 text-muted transition-transform duration-(--t-base)', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="px-4 pb-4 flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {done.slots.map((s, i) => {
              const shown = s.chosen ?? s.word;
              return (
                <span key={i} className={cn('rounded-control border bg-raised px-2.5 py-1.5 text-sm leading-tight', slotLook[s.status])}>
                  <span className="block font-semibold">{shown.it}</span>
                  <span className="block text-xs text-muted">{shown.en}</span>
                  {s.via && <span className="block text-xs text-dev">you played {s.via.it}</span>}
                  {s.chosen && <span className="block text-xs text-hint">your choice</span>}
                  <DictionaryLink word={shown.it} language={language} />
                </span>
              );
            })}
          </div>
          {done.phrase.note && <p className="text-sm text-ink-2 border-l-2 border-accent pl-3">{done.phrase.note}</p>}
          <GrammarNotes phrase={done.phrase} language={language} />
          <div className="flex items-center justify-between gap-2">
            <Button size="sm" variant="ghost" icon={<Volume2 size={15} />} onClick={() => speak(built.it, language.speech)}>
              Hear it
            </Button>
            <Chip tone={done.perfect ? 'good' : 'dev'}>{done.perfect ? 'Mastered' : 'Had a miss — it comes back later'}</Chip>
          </div>
        </div>
      )}
    </div>
  );
}

export function PhraseList({ completed, language }: { completed: CompletedPhrase[]; language: Language }) {
  const finished = [...completed].reverse();
  if (finished.length === 0)
    return (
      <p className="rounded-card border border-dashed border-line p-4 text-sm text-muted">
        No phrases finished yet. Each one you complete is kept here with its word-by-word breakdown and a note on the
        grammar.
      </p>
    );
  return (
    <div className="flex flex-col gap-2.5">
      {finished.map((c, i) => (
        <PhraseItem key={`${c.phrase.id}-${finished.length - i}`} done={c} startOpen={i === 0} language={language} />
      ))}
    </div>
  );
}
