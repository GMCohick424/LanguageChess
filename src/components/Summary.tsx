import type { Language } from '../data/languages';
import type { Word } from '../data/types';
import type { GameSummaryData } from './Game';
import { PhraseCard } from './PhrasePanel';

interface Props {
  data: GameSummaryData;
  onAgain: () => void;
  onHome: () => void;
  language?: Language;
}

export function Summary({ data, onAgain, onHome, language }: Props) {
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
