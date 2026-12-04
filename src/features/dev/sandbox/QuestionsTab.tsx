import { useState } from 'react';
import { expressionOf, otherForms, type Language } from '../../../content/languages';
import { resetSeenPoints } from '../../../storage/points';
import { Button, Card, Eyebrow, cn } from '../../../ui';
import { lookup } from '../../game/lesson';
import { QuizBody, RebuildBody } from '../../game/QuizSheet';
import { TeachPanel } from '../../game/Teach';
import { makeQuestion, RUNGS, type Rung } from '../../game/quiz';
import { devInput } from '../bits';

const RUNG_NAME: Record<Rung, string> = { meaning: 'Pick the meaning', pick: 'Pick the word', listen: 'Listen and pick', type: 'Type the word', cloze: 'Fill the gap' };
type Kind = Rung | 'tiles' | 'typed' | 'teach-word' | 'teach-sentence';

/** Any question the game can ask, for any word of any sentence. */
export function QuestionsTab({ language }: { language: Language }) {
  const [subjectId, setSubjectId] = useState(language.categories[0].id);
  const [phraseId, setPhraseId] = useState(language.categories[0].phrases[0].id);
  const [wordIndex, setWordIndex] = useState(0);
  const [kind, setKind] = useState<Kind>('meaning');
  const [run, setRun] = useState(0);

  const subject = language.categories.find((c) => c.id === subjectId) ?? language.categories[0];
  const phrase = subject.phrases.find((p) => p.id === phraseId) ?? subject.phrases[0];
  const word = phrase.words[Math.min(wordIndex, phrase.words.length - 1)];
  const entry = lookup(language.lexicon, phrase.id, word.it);
  const again = () => setRun(run + 1);
  const rebuild = kind === 'tiles' || kind === 'typed';

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <Eyebrow>Question previewer</Eyebrow>
        <p className="text-sm text-muted mt-1">
          Pick a sentence and a word, then a kind of question, and answer it as a player would. Nothing is saved.
          Grammar notes open by themselves only the first time;{' '}
          <button
            type="button"
            className="underline cursor-pointer"
            onClick={() => {
              resetSeenPoints();
              again();
            }}
          >
            forget which were seen
          </button>
          .
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <select
          className={devInput}
          aria-label="Subject"
          value={subject.id}
          onChange={(e) => {
            const next = language.categories.find((c) => c.id === e.target.value)!;
            setSubjectId(next.id);
            setPhraseId(next.phrases[0].id);
            setWordIndex(0);
          }}
        >
          {language.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.level ?? '—'} · {c.name}
            </option>
          ))}
        </select>
        <select
          className={devInput}
          aria-label="Sentence"
          value={phrase.id}
          onChange={(e) => {
            setPhraseId(e.target.value);
            setWordIndex(0);
          }}
        >
          {subject.phrases.map((p) => (
            <option key={p.id} value={p.id}>
              {p.id} · {p.it}
            </option>
          ))}
        </select>
        <select className={cn(devInput, rebuild && 'opacity-50')} aria-label="Word" value={wordIndex} disabled={rebuild} onChange={(e) => setWordIndex(Number(e.target.value))}>
          {phrase.words.map((w, i) => (
            <option key={i} value={i}>
              {w.it} — {w.en}
            </option>
          ))}
        </select>
      </div>
      <select className={cn(devInput, 'max-w-xs')} aria-label="Kind of question" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
        {[
          ...RUNGS.map((r) => ({ value: r as Kind, label: RUNG_NAME[r] })),
          { value: 'tiles' as Kind, label: 'Rebuild with tiles' },
          { value: 'typed' as Kind, label: 'Rebuild typed' },
          { value: 'teach-word' as Kind, label: 'Lesson: a word missed twice running' },
          { value: 'teach-sentence' as Kind, label: 'Lesson: a sentence missed twice running' },
        ].map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <div className="max-w-xl rounded-card border border-line bg-bg p-4">
        {kind === 'teach-word' || kind === 'teach-sentence' ? (
          <TeachPanel
            key={`${phrase.id}-${wordIndex}-${kind}-${run}`}
            teach={kind === 'teach-word' ? { kind: 'word', word, phrase, misses: 2 } : { kind: 'sentence', phrase, misses: 2 }}
            language={language}
            onReady={again}
          />
        ) : rebuild ? (
          <RebuildBody
            key={`${phrase.id}-${kind}-${run}`}
            phrase={phrase}
            mode={kind === 'typed' ? 'type' : 'tiles'}
            language={language}
            eyebrow={`Preview · ${kind === 'typed' ? 'sentence typed from memory' : 'rebuild with tiles'}`}
            reward={2}
            onDone={again}
          />
        ) : (
          <QuizBody
            key={`${phrase.id}-${wordIndex}-${kind}-${run}`}
            q={makeQuestion({
              word,
              rung: kind,
              pool: subject.phrases.flatMap((p) => p.words),
              close: [...(entry.forms ?? []), ...(entry.ant ?? [])],
              phrases: subject.phrases,
              fromPhraseId: phrase.id,
              expression: expressionOf(language, phrase, word.it),
              forms: otherForms(language, phrase.id, word),
            })}
            language={language}
            eyebrow={`Preview · ${RUNG_NAME[kind]}`}
            reward={1}
            onDone={again}
          />
        )}
      </div>
      <div>
        <Button size="sm" onClick={again}>
          Ask again
        </Button>
      </div>
    </Card>
  );
}
