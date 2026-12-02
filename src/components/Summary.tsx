import { useMemo, useState } from 'react';
import { LANGUAGES, wordKey, type Language } from '../data/languages';
import { lookup } from '../game/lesson';
import { makeQuestion, rungFor } from '../game/quiz';
import { loadProgress, recordWord } from '../storage/progress';
import { QuizCard } from './Quiz';
import type { Word } from '../data/types';
import type { GameSummaryData } from './Game';
import { PhraseCard } from './PhrasePanel';

interface Props {
  data: GameSummaryData;
  onAgain: () => void;
  onHome: () => void;
  language?: Language;
}

/** How many of the game's claimed words the recall check asks about. */
const MAX_RECALL = 8;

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
      });
    });
    // Built once per summary.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const [started, setStarted] = useState(false);
  if (questions.length === 0) return null;
  return (
    <section className="card recall">
      <div className="eyebrow">Recall check</div>
      {!started ? (
        <>
          <p>
            You claimed {questions.length} {questions.length === 1 ? 'word' : 'words'} this game. Can you still
            produce {questions.length === 1 ? 'it' : 'them'}? Words you recall move further out on your review
            schedule; ones you miss come back tomorrow.
          </p>
          <button className="primary" onClick={() => setStarted(true)}>
            Start recall check
          </button>
        </>
      ) : at < questions.length ? (
        <QuizCard
          key={at}
          q={questions[at]}
          language={language}
          eyebrow={`Word ${at + 1} of ${questions.length}`}
          onDone={(ok) => {
            recordWord(wordKey(language.id, questions[at].word.it), ok);
            if (ok) setRight(right + 1);
            setAt(at + 1);
          }}
        />
      ) : (
        <p>
          <strong>
            {right} of {questions.length} recalled.
          </strong>{' '}
          {right === questions.length ? 'Every word stuck.' : 'The ones you missed will come up for review first.'}
        </p>
      )}
    </section>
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
    <div className="summary">
      <h1>{data.result ?? 'Game ended'}</h1>
      <p className="muted">
        {data.category.icon} {data.category.name}
      </p>

      {data.category.tip && (
        <section className="card tip">
          <div className="eyebrow">💡 How to remember</div>
          <p>{data.category.tip}</p>
        </section>
      )}

      <div className="stat-row">
        <div className="stat">
          <span className="stat-value">{phrases.length}</span>
          <span className="stat-label">phrases built</span>
        </div>
        <div className="stat">
          <span className="stat-value">
            {correct}/{slots.length}
          </span>
          <span className="stat-label">words found by best move{close > 0 ? ` (+${close} close)` : ''}</span>
        </div>
        <div className="stat">
          <span className="stat-value">{review.size}</span>
          <span className="stat-label">words to review</span>
        </div>
      </div>

      {data.recall && data.recall.length > 0 && <Recall data={data} language={language} />}

      {phrases.length > 0 && (
        <section className="finished-list">
          <div className="eyebrow">Phrases you built</div>
          {phrases.map((c) => (
            <PhraseCard key={c.phrase.id} done={c} open language={language} />
          ))}
        </section>
      )}

      {review.size > 0 && (
        <section className="card">
          <div className="eyebrow">Words to review</div>
          <ul className="review-list">
            {[...review.values()].map((w) => (
              <li key={w.it}>
                <em>{w.it}</em> — {w.en}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="summary-actions">
        <button className="primary" onClick={onAgain}>
          Play again
        </button>
        <button className="secondary" onClick={onHome}>
          Back to main page
        </button>
      </div>
    </div>
  );
}
