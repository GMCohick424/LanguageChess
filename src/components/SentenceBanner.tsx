import type { ReactNode } from 'react';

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
  /** Shown in place of the words when the sentence has not been started. */
  emptyText?: string;
  /** Something to pin on the right: a clock, a goal. */
  side?: ReactNode;
}

/** The sentence being built, large and across the top, so it can be read at a glance. */
export function SentenceBanner({ label, reason, english, words, emptyText, side }: Props) {
  return (
    <section className="banner" aria-label="The sentence you are building">
      <div className="banner-label">
        <span>{label}</span>
        {reason && <span className="reason">Dealt now because {reason}.</span>}
      </div>
      {english && <div className="banner-english">{english}</div>}
      {side && <div className="banner-side">{side}</div>}
      {words.length === 0 && emptyText ? (
        <div className="banner-empty">{emptyText}</div>
      ) : (
        <div className="banner-italian" aria-live="polite">
          {words.map((w, i) => (
            <span key={i} className={`banner-word ${w.state}`}>
              {w.text}
              {w.gloss && <small>{w.gloss}</small>}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
