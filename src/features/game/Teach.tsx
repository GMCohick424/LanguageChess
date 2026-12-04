import { GraduationCap, Volume2 } from 'lucide-react';
import type { Language } from '../../content/languages';
import type { Phrase, Word } from '../../content/types';
import { Button, Eyebrow, cn } from '../../ui';
import { GrammarNotes } from './GrammarNotes';
import { DictionaryLink } from './MoveCard';
import { speak } from './speech';

/** What to teach before a question the player keeps getting wrong. */
export type Teach =
  | { kind: 'word'; word: Word; phrase?: Phrase; misses: number }
  | { kind: 'sentence'; phrase: Phrase; misses: number };

function Header({ misses, what }: { misses: number; what: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="size-10 shrink-0 rounded-control bg-hint-soft text-hint grid place-items-center">
        <GraduationCap size={20} />
      </span>
      <div>
        <Eyebrow>
          Missed {misses} times in a row
        </Eyebrow>
        <h2 className="text-lg font-bold leading-snug mt-0.5">Let’s go over {what} before you try again</h2>
      </div>
    </div>
  );
}

/** The sentence as tiles: each word with its meaning underneath, one word picked out if asked. */
export function Tiles({ phrase, mark, speech }: { phrase: Phrase; mark?: string; speech?: string }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {phrase.words.map((w, i) => (
        <button
          key={i}
          type="button"
          title={`Hear “${w.it}”`}
          onClick={() => speak(w.it, speech)}
          className={cn(
            'rounded-control border px-2.5 py-1.5 text-center cursor-pointer hover:brightness-110 active:scale-95',
            w.it === mark ? 'border-accent bg-accent-soft' : 'border-line bg-raised',
          )}
        >
          <span className="block font-semibold leading-tight">{w.it}</span>
          <span className="block text-xs text-muted">{w.en}</span>
        </button>
      ))}
    </div>
  );
}

/**
 * A short lesson shown in place of a question the player has missed several times running:
 * the word or sentence laid out with what each part means and why, then one button to try again.
 */
export function TeachPanel({ teach, language, onReady }: { teach: Teach; language: Language; onReady: () => void }) {
  if (teach.kind === 'word') {
    const { word, phrase } = teach;
    const info = phrase ? language.wordInfo(phrase.id, word.it) : undefined;
    return (
      <div className="flex flex-col gap-4">
        <Header misses={teach.misses} what="this word" />
        <div className="rounded-card border border-line bg-raised p-4 flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold">{word.it}</span>
            <Button size="sm" variant="ghost" icon={<Volume2 size={15} />} onClick={() => speak(word.it, language.speech)}>
              Hear it
            </Button>
          </div>
          <div className="text-ink-2">
            means <span className="font-semibold text-ink">“{word.en}”</span>
          </div>
          {info && (
            <p className="text-sm text-ink-2">
              <span className="font-semibold text-ink">{info.pos}</span>
              {info.detail ? ` — ${info.detail}` : ''}
            </p>
          )}
          <DictionaryLink word={word.it} language={language} />
        </div>
        {phrase && phrase.words.length > 1 && (
          <div className="flex flex-col gap-2">
            <Eyebrow>Where it sits</Eyebrow>
            <Tiles phrase={phrase} mark={word.it} speech={language.speech} />
            <p className="text-sm text-muted">“{phrase.en.replace('___', '…')}”</p>
          </div>
        )}
        <p className="text-sm text-muted">Say it once out loud, then choose it from a short list.</p>
        <Button variant="primary" size="lg" block autoFocus onClick={onReady}>
          Ask me again
        </Button>
      </div>
    );
  }
  const { phrase } = teach;
  return (
    <div className="flex flex-col gap-4">
      <Header misses={teach.misses} what="this sentence" />
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">{phrase.it}</span>
          <Button size="sm" variant="ghost" icon={<Volume2 size={15} />} onClick={() => speak(phrase.it, language.speech)}>
            Hear it
          </Button>
        </div>
        <p className="text-sm text-muted">“{phrase.en.replace('___', '…')}”</p>
        <Tiles phrase={phrase} speech={language.speech} />
      </div>
      <GrammarNotes phrase={phrase} language={language} wrongOrder literal={false} />
      <p className="text-sm text-muted">Read it through, then put it back together from the tiles.</p>
      <Button variant="primary" size="lg" block autoFocus onClick={onReady}>
        Rebuild it now
      </Button>
    </div>
  );
}
