import { useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { LANGUAGES, getLanguage } from '../data/languages';
import { clearMistakes, loadMistakes, removeMistake, type Mistake } from '../storage/progress';
import { Lookup } from './PhrasePanel';

interface Props {
  /** Only this language's mistakes are listed. */
  language: string;
  onReplay: (m: Mistake) => void;
  onHome: () => void;
}

/** Squares of a move written in SAN, played from a position — for drawing arrows. */
function squares(fen: string, san: string): { from: string; to: string } | null {
  try {
    const m = new Chess(fen).move(san);
    return { from: m.from, to: m.to };
  } catch {
    return null;
  }
}

function MistakeCard({ m, onReplay, onRemove }: { m: Mistake; onReplay: () => void; onRemove: () => void }) {
  const language = getLanguage(m.language);
  const phrase = language.categories.flatMap((c) => c.phrases).find((p) => p.id === m.phraseId);
  const best = squares(m.fen, m.bestSan);
  const played = squares(m.fen, m.playedSan);
  const side = m.fen.split(' ')[1] === 'b' ? 'black' : 'white';

  return (
    <li className="card mistake">
      <div className="mistake-board">
        <Chessboard
          options={{
            position: m.fen,
            boardOrientation: side,
            allowDragging: false,
            allowDrawingArrows: false,
            showAnimations: false,
            darkSquareStyle: { backgroundColor: 'var(--sq-dark)' },
            lightSquareStyle: { backgroundColor: 'var(--sq-light)' },
            arrows: [
              ...(played ? [{ startSquare: played.from, endSquare: played.to, color: '#c8553d' }] : []),
              ...(best ? [{ startSquare: best.from, endSquare: best.to, color: '#2f9e5b' }] : []),
            ],
          }}
        />
      </div>
      <div className="mistake-body">
        <div className="eyebrow">{m.date}</div>
        <div className="mistake-word">
          <em className="it">{m.word.it}</em> — “{m.word.en}” <Lookup word={m.word.it} language={language} />
        </div>
        {phrase && (
          <div className="muted">
            in “{phrase.it}” <span>({phrase.en.replace('___', '…')})</span>
          </div>
        )}
        <dl className="rows">
          <dt>You played</dt>
          <dd>
            <strong>{m.playedSan}</strong>
            {m.playedWord ? (
              <>
                {' '}
                — <em className="it">{m.playedWord.it}</em> (“{m.playedWord.en}”)
              </>
            ) : (
              ' — a move with no word'
            )}{' '}
            <span className="arrow-key red">red arrow</span>
          </dd>
          <dt>Best move</dt>
          <dd>
            <strong>{m.bestSan}</strong> <span className="arrow-key green">green arrow</span>
          </dd>
        </dl>
        <div className="summary-actions">
          <button className="primary small" onClick={onReplay} disabled={!phrase}>
            Try this position again
          </button>
          <button className="secondary small" onClick={onRemove}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

/** Every word that was missed, with the position it happened in. */
export function Mistakes({ language, onReplay, onHome }: Props) {
  const [all, setAll] = useState(loadMistakes);
  const mine = all.filter((m) => m.language === language);
  const name = (LANGUAGES.find((l) => l.id === language) ?? LANGUAGES[0]).name;

  return (
    <div className="summary mistakes">
      <h1>📝 Mistake review</h1>
      <p className="muted">
        The {name} words you missed, newest first, each with the position it happened in. Try a position again to
        place the same word from the same spot. The list keeps your last 100.
      </p>
      {mine.length === 0 ? (
        <div className="card">Nothing here yet. Missed words in the “Find the word” subjects are saved automatically.</div>
      ) : (
        <ul className="mistake-list">
          {mine.map((m) => (
            <MistakeCard
              key={m.id}
              m={m}
              onReplay={() => onReplay(m)}
              onRemove={() => {
                removeMistake(m.id);
                setAll(loadMistakes());
              }}
            />
          ))}
        </ul>
      )}
      <div className="summary-actions">
        <button className="primary" onClick={onHome}>
          Back to main page
        </button>
        {mine.length > 0 && (
          <button
            className="link"
            onClick={() => {
              if (confirm('Clear the whole mistake list?')) {
                clearMistakes();
                setAll([]);
              }
            }}
          >
            Clear all
          </button>
        )}
      </div>
    </div>
  );
}
