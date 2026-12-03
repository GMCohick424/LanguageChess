import { Check, Repeat } from 'lucide-react';
import { useState } from 'react';
import { Mistakes } from './Mistakes';
import type { Language } from '../../content/languages';
import { dueCount } from './review';
import { loadMistakes, type Mistake } from '../../storage/mistakes';
import { loadProgress } from '../../storage/progress';
import { Button, Card, Eyebrow, Tabs } from '../../ui';

interface Props {
  language: Language;
  onStart: () => void;
  onReplay: (m: Mistake) => void;
  onHome: () => void;
}

/** Words that are due again today, and the moves where a word was missed. */
export function ReviewPage({ language, onStart, onReplay, onHome }: Props) {
  const due = dueCount(language, loadProgress());
  const mistakes = loadMistakes().filter((m) => m.language === language.id).length;
  const [tab, setTab] = useState<'due' | 'mistakes'>(due === 0 && mistakes > 0 ? 'mistakes' : 'due');

  return (
    <div className="mx-auto max-w-5xl px-4 md:px-8 py-6 md:py-10 flex flex-col gap-6">
      <header>
        <Eyebrow>Keep what you learn</Eyebrow>
        <h1 className="text-2xl font-bold tracking-tight mt-1">Review</h1>
      </header>
      <Tabs
        label="Review"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'due', label: `Due today (${due})` },
          { value: 'mistakes', label: `Mistakes (${mistakes})` },
        ]}
      />
      {tab === 'due' ? (
        <Card tone={due > 0 ? 'accent' : 'none'} className="flex flex-col sm:flex-row sm:items-center gap-4">
          <span className="size-12 rounded-control bg-raised border border-line grid place-items-center text-accent shrink-0">
            {due > 0 ? <Repeat size={22} /> : <Check size={22} />}
          </span>
          <div className="flex-1">
            <h2 className="text-lg font-bold">{due > 0 ? `${due} ${due === 1 ? 'word is' : 'words are'} due` : 'Nothing is due today'}</h2>
            <p className="text-sm text-muted mt-0.5">
              {due > 0
                ? 'A game built from the phrases that contain them. Words you get right come back later each time: after 1 day, then 2, 4, 8…'
                : 'Words come back for review a day after you learn them, then at longer and longer gaps. Play a subject to learn some.'}
            </p>
          </div>
          {due > 0 ? (
            <Button variant="primary" size="lg" onClick={onStart}>
              Start review
            </Button>
          ) : (
            <Button onClick={onHome}>Pick a subject</Button>
          )}
        </Card>
      ) : (
        <Mistakes language={language.id} onReplay={onReplay} />
      )}
    </div>
  );
}
