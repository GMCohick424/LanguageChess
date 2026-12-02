import { useEffect, useRef, useState } from 'react';
import type { Language } from '../data/languages';
import type { Phrase } from '../data/types';
import { shuffle } from '../game/lesson';
import { normalize, typedRight, type Question } from '../game/quiz';

/** Accented letters offered as buttons, for keyboards that make them awkward. */
const ACCENTS: Record<string, string[]> = {
  it: ['à', 'è', 'é', 'ì', 'ò', 'ù'],
  es: ['á', 'é', 'í', 'ñ', 'ó', 'ú', 'ü'],
  fr: ['à', 'â', 'ç', 'é', 'è', 'ê', 'î', 'ô', 'ù', 'û'],
  de: ['ä', 'ö', 'ü', 'ß'],
};

/** Capital form of an accent button's letter. ß has no everyday capital, so it stays as it is. */
const capital = (letter: string) => (letter === 'ß' ? letter : letter.toLocaleUpperCase());

interface Props {
  q: Question;
  language: Language;
  /** Small line above the question saying what is at stake. */
  eyebrow: string;
  /** Called once, when the player presses Continue after seeing whether they were right. */
  onDone: (right: boolean) => void;
  /** Extra line shown with the result. */
  after?: (right: boolean) => string;
}

/** One word question, at whichever rung of the ladder it was built for. */
export function QuizCard({ q, language, eyebrow, onDone, after }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const typing = q.rung === 'type' || q.rung === 'cloze';
  // The accent buttons follow the keyboard: capitals while Shift is held or Caps Lock is on
  // (and, as on a keyboard, Shift with Caps Lock gives lower case again).
  const [upper, setUpper] = useState(false);
  useEffect(() => {
    if (!typing) return;
    const sync = (e: KeyboardEvent | MouseEvent) => setUpper(e.shiftKey !== e.getModifierState('CapsLock'));
    const clear = () => setUpper(false);
    window.addEventListener('keydown', sync);
    window.addEventListener('keyup', sync);
    window.addEventListener('mousedown', sync);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', sync);
      window.removeEventListener('keyup', sync);
      window.removeEventListener('mousedown', sync);
      window.removeEventListener('blur', clear);
    };
  }, [typing]);
  useEffect(() => {
    if (typing) input.current?.focus();
  }, [typing]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (result !== null || typed.trim() === '') return;
    setResult(typedRight(q, typed));
  };

  return (
    <div className="quiz-box">
      <div className="eyebrow">{eyebrow}</div>
      {q.rung === 'meaning' && (
        <div className="quiz-word">
          What does <em className="it">{q.word.it}</em> mean?
        </div>
      )}
      {q.rung === 'pick' && (
        <div className="quiz-word">
          Which word means “{q.word.en}” in {language.name}?
        </div>
      )}
      {q.rung === 'type' && (
        <div className="quiz-word">
          Type “{q.word.en}” in {language.name}.
        </div>
      )}
      {q.rung === 'cloze' && q.cloze && (
        <>
          <div className="quiz-word">Fill the gap in a different sentence.</div>
          <div className="quiz-cloze">
            <span className="muted">{q.cloze.en}</span>
            <span className="it">
              {q.cloze.before} <span className="gap">_____</span> {q.cloze.after}
            </span>
          </div>
        </>
      )}

      {q.options && (
        <div className="quiz-options">
          {q.options.map((o, i) => (
            <button
              key={o}
              disabled={result !== null}
              className={result === null ? '' : i === q.answer ? 'good' : i === picked ? 'bad' : ''}
              onClick={() => {
                setPicked(i);
                setResult(i === q.answer);
              }}
            >
              {o}
            </button>
          ))}
        </div>
      )}

      {typing && (
        <form className="quiz-type" onSubmit={submit}>
          <input
            ref={input}
            value={typed}
            disabled={result !== null}
            onChange={(e) => setTyped(e.target.value)}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            aria-label={`The word in ${language.name}`}
          />
          {result === null && (
            <>
              <div className="accents">
                {(ACCENTS[language.id] ?? []).map((a) => (
                  <button
                    type="button"
                    key={a}
                    onClick={(e) => {
                      // Read the keys at the moment of the click, in case no key event came first.
                      const caps = e.shiftKey !== e.getModifierState('CapsLock');
                      setTyped((t) => t + (caps ? capital(a) : a));
                      input.current?.focus();
                    }}
                  >
                    {upper ? capital(a) : a}
                  </button>
                ))}
              </div>
              <span className="muted small">Accents are forgiven.</span>
              <button className="primary" type="submit" disabled={typed.trim() === ''}>
                Check
              </button>
            </>
          )}
        </form>
      )}

      {result !== null && (
        <>
          <p className="quiz-result" role="status">
            {result ? '✓ Right' : '✗ Not quite'}: <em className="it">{q.word.it}</em> means “{q.word.en}”.
            {after ? ` ${after(result)}` : ''}
          </p>
          <button className="primary" autoFocus onClick={() => onDone(result)}>
            Continue
          </button>
        </>
      )}
    </div>
  );
}

/** Put a finished sentence back together from its shuffled words. */
export function RebuildCard({
  phrase,
  eyebrow,
  onDone,
}: {
  phrase: Phrase;
  eyebrow: string;
  onDone: (right: boolean) => void;
}) {
  const [tiles] = useState(() => {
    const ids = phrase.words.map((_, i) => i);
    let order = shuffle(ids);
    // A shuffle that happens to be the answer is no test.
    if (ids.length > 1 && order.every((v, i) => v === i)) order = [...ids.slice(1), ids[0]];
    return order;
  });
  const [placed, setPlaced] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const done = placed.length === tiles.length;
  // Words are compared, not positions, so a repeated word can go in either place.
  const right = () =>
    placed.every((id, i) => normalize(phrase.words[id].it) === normalize(phrase.words[i].it));

  return (
    <div className="quiz-box">
      <div className="eyebrow">{eyebrow}</div>
      <div className="quiz-word">Rebuild the sentence: “{phrase.en.replace('___', '…')}”</div>
      <div className="rebuild-line" aria-label="Your sentence">
        {placed.length === 0 && <span className="muted">Tap the words in order.</span>}
        {placed.map((id, i) => (
          <button
            key={id}
            className="tile it"
            disabled={result !== null}
            onClick={() => setPlaced(placed.filter((_, j) => j !== i))}
            title="Take this word out"
          >
            {phrase.words[id].it}
          </button>
        ))}
      </div>
      <div className="rebuild-tiles">
        {tiles
          .filter((id) => !placed.includes(id))
          .map((id) => (
            <button key={id} className="tile it" onClick={() => setPlaced([...placed, id])}>
              {phrase.words[id].it}
            </button>
          ))}
      </div>
      {result === null ? (
        <button className="primary" disabled={!done} onClick={() => setResult(right())}>
          Check
        </button>
      ) : (
        <>
          <p className="quiz-result" role="status">
            {result ? '✓ Right' : '✗ Not quite'}: <em className="it">{phrase.it}</em>
          </p>
          <button className="primary" autoFocus onClick={() => onDone(result)}>
            Continue
          </button>
        </>
      )}
    </div>
  );
}
