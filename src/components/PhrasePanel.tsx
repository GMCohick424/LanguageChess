import type { ReactNode } from 'react';
import { LANGUAGES, type Language } from '../data/languages';
import type { Word, WordInfo } from '../data/types';
import {
  builtSentence,
  LEVELS,
  currentPhrase,
  defaultLabelOptions,
  type Level,
  type CompletedPhrase,
  type LessonState,
} from '../game/lesson';
import { evalMeaning, evalText } from '../game/chessNotes';
import type { Feedback } from '../game/useGame';
import { STUDY_OPTIONS, type Study } from '../storage/progress';
import type { BannerWord } from './SentenceBanner';
import { PIECE_GLYPH, PIECE_NAME } from './WordOverlay';

export function speak(text: string, lang = 'it-IT') {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

const W = ({ word }: { word: Word }) => (
  <>
    <em className="it">{word.it}</em> (“{word.en}”)
  </>
);

function lossText(loss: number | null): string | null {
  if (loss === null) return null;
  if (loss > 5000) return 'It lets a forced checkmate slip — a serious mistake.';
  if (loss < 5) return 'As chess it was just as good as the best move.';
  const pawns = (loss / 100).toFixed(1);
  if (loss <= defaultLabelOptions.goodLoss)
    return `As chess it was nearly as good — only about ${pawns} pawns behind the best move.`;
  if (loss < 150) return `As chess it was a bit worse — about ${pawns} pawns behind the best move.`;
  return `As chess it was a real mistake — about ${pawns} pawns worse than the best move.`;
}

/** A link to the word's dictionary page, so any translation here can be checked. */
export function Lookup({ word, language = LANGUAGES[0] }: { word: string; language?: Language }) {
  if (word.includes(' ')) return null;
  return (
    <a
      className="lookup"
      href={language.lookupUrl(word)}
      target="_blank"
      rel="noreferrer"
      title="Check this word on WordReference"
    >
      dictionary ↗
    </a>
  );
}

/** A small coloured tag naming how good a move was. */
export function LevelTag({ level }: { level: Level }) {
  return (
    <span className={`level-tag lvl-${level}`} title={LEVELS[level].meaning}>
      <span aria-hidden>{LEVELS[level].symbol}</span> {LEVELS[level].name}
    </span>
  );
}

const RELATION_NAME: Record<string, string> = {
  target: 'the exact word',
  option: 'also right',
  synonym: 'close word',
  form: 'wrong form',
  antonym: 'opposite',
  unrelated: 'unrelated',
};

/** A word with its part of speech and features. */
function WordLine({ word, info, language }: { word: Word; info?: WordInfo; language: Language }) {
  return (
    <>
      <em className="it">{word.it}</em> “{word.en}”
      {info && (
        <>
          <span className="pos">{info.pos}</span>
          {info.detail}
        </>
      )}{' '}
      <Lookup word={word.it} language={language} />
    </>
  );
}

/** Classic play, an ordinary move: how good it was as chess, and the word it earned, if any. */
function ClassicCard({ f, language }: { f: Feedback; language: Language }) {
  const earned = f.classic!.earned;
  const state = f.classic!.claim;
  const level = f.playedLevel;
  const weak = level === 'mistake' || level === 'blunder';
  const wasBest = f.played.san === f.best.san;
  return (
    <div className={`card feedback ${earned ? 'correct' : weak ? 'missed' : 'close'}`} role="status">
      <div className="feedback-title">
        {earned
          ? `✓ ${level ? LEVELS[level].name : 'Strong'} move — you earned “${f.target.it}”`
          : state === 'pending'
            ? `✓ ${level ? LEVELS[level].name : 'Strong'} move — answer the question to claim your word`
            : state === 'lost'
              ? `≈ ${level ? LEVELS[level].name : 'Strong'} move — the word was not claimed`
              : `${weak ? '✗' : '≈'} ${level ? LEVELS[level].name : 'Unrated move'} — no word this turn`}
      </div>
      <dl className="rows">
        <dt>You played</dt>
        <dd>
          <strong>{f.played.san}</strong> {level && <LevelTag level={level} />} {level && `${LEVELS[level].meaning}.`}
        </dd>
        {earned ? (
          <>
            <dt>Word earned</dt>
            <dd>
              <WordLine word={f.target} info={f.targetInfo} language={language} />
            </dd>
            <dt>In the phrase</dt>
            <dd>
              <span className="so-far">
                {f.before.join(' ')} <mark>{f.target.it}</mark>
                {f.before.length + 1 < f.total && <span className="rest"> …</span>}
              </span>
            </dd>
          </>
        ) : (
          <>
            <dt>Result</dt>
            <dd>
              {state === 'pending'
                ? `This move offers the word for “${f.target.en}”.`
                : state === 'lost'
                  ? `The word for “${f.target.en}” is ${f.target.it}. It stays open: your next strong move offers it again.`
                  : `Only strong moves offer a word, so the next one is still waiting: “${f.target.en}”. Nothing is lost.`}
            </dd>
          </>
        )}
        {!wasBest && (
          <>
            <dt>Best move</dt>
            <dd>
              <strong>
                {PIECE_GLYPH[f.best.piece]} {f.best.san}
              </strong>{' '}
              ({PIECE_NAME[f.best.piece]} to {f.best.to}). {lossText(f.loss)}
            </dd>
            <dt>Why {f.best.san}</dt>
            <dd>
              <ul className="reasons">
                {f.chess.bestDoes.map((r) => (
                  <li key={r}>It {r}.</li>
                ))}
              </ul>
            </dd>
          </>
        )}
        {f.chess.playedRisks.length > 0 && (
          <>
            <dt>Watch out</dt>
            <dd>
              <ul className="reasons">
                {f.chess.playedRisks.map((r) => (
                  <li key={r} className="risk">
                    {r[0].toUpperCase() + r.slice(1)}.
                  </li>
                ))}
              </ul>
            </dd>
          </>
        )}
      </dl>
    </div>
  );
}

/** What happened on the move, laid out as labelled rows. */
export function FeedbackCard({
  feedback: f,
  study = 'balanced',
  language = LANGUAGES[0],
}: {
  feedback: Feedback;
  study?: Study;
  language?: Language;
}) {
  if (f.classic && !f.classic.key) return <ClassicCard f={f} language={language} />;
  const played = f.playedLabel;
  const option = f.outcome === 'correct' && played?.relation === 'option';
  const bestMove = (
    <>
      <strong>
        {PIECE_GLYPH[f.best.piece]} {f.best.san}
      </strong>{' '}
      ({PIECE_NAME[f.best.piece]} to {f.best.to}) — <W word={f.target} />
    </>
  );

  let title: string;
  let verdict: ReactNode;
  if (option) {
    title = `✓ Right — ${f.played.san} works too`;
    verdict = 'This part of the phrase is open, so your word makes a correct sentence, and the move was a good one.';
  } else if (f.outcome === 'correct' && played && !played.best) {
    title = `✓ Right word — ${f.played.san} is a sound move`;
    verdict =
      'The word fits the phrase, and the move was a good one. Several sound moves carried a fitting word; the engine preferred another.';
  } else if (f.outcome === 'correct') {
    title = `✓ Right — ${f.best.san} was the best move`;
    verdict = 'Exactly the word this phrase needs, on the strongest move.';
  } else if (f.outcome === 'close') {
    title = '≈ Close — a good move with a close word';
    verdict = 'A close word to the one this phrase uses, on a good move — so it counts.';
  } else {
    title = '✗ Not the right move';
    if (played?.relation === 'antonym') {
      verdict = (
        <>
          That is the <strong>opposite</strong> of the word you needed. Opposites sit on weak moves.
        </>
      );
    } else if (played?.relation === 'form') {
      verdict = (
        <>
          Right word family, <strong>wrong form</strong>. Check who is doing it and which tense the phrase needs.
        </>
      );
    } else if (played) {
      verdict = 'Not the word this phrase needs.';
    } else if (f.sameSquare) {
      verdict = (
        <>
          You moved your <strong>{PIECE_NAME[f.played.piece]}</strong> to {f.played.to}, but{' '}
          <em className="it">{f.sameSquare.word.it}</em> on that square belonged to the{' '}
          <strong>{PIECE_NAME[f.sameSquare.piece]}</strong> move {f.sameSquare.san}. A word counts only for the piece
          shown on its chip.
        </>
      );
    } else {
      verdict = 'That move carried no word.';
    }
  }

  const filled = option ? played!.word : f.target;
  const place =
    f.before.length === 0
      ? 'Opens the phrase'
      : f.before.length + 1 === f.total
        ? 'Closes the phrase'
        : `Word ${f.before.length + 1} of ${f.total}`;
  const showBest = f.outcome !== 'correct' || !played?.best;

  return (
    <div className={`card feedback ${f.outcome}`} role="status">
      <div className="feedback-title">{title}</div>
      <dl className="rows">
        <dt>You played</dt>
        <dd>
          <strong>{f.played.san}</strong>
          {played && (
            <>
              {' '}
              — <W word={played.word} />
            </>
          )}
        </dd>
        <dt>Result</dt>
        <dd>{verdict}</dd>
        <dt>Move level</dt>
        <dd>
          {f.playedLevel ? (
            <>
              <LevelTag level={f.playedLevel} /> {LEVELS[f.playedLevel].meaning}.
            </>
          ) : (
            'Not among the moves the engine rated.'
          )}
          {f.outcome !== 'correct' && (
            <>
              {' '}
              The best move was <LevelTag level={f.bestLevel} />.
            </>
          )}
        </dd>
        {showBest && (
          <>
            <dt>Best move</dt>
            <dd>
              {bestMove}
              {f.outcome === 'missed' && ' The green arrow points to it for a moment.'}
            </dd>
          </>
        )}
        {showBest && lossText(f.loss) && (
          <>
            <dt>Chess</dt>
            <dd>{lossText(f.loss)}</dd>
          </>
        )}
        <dt>{option ? "Engine's word" : 'The word'}</dt>
        <dd>
          <WordLine word={f.target} info={f.targetInfo} language={language} />
        </dd>
        {played && played.relation !== 'target' && (
          <>
            <dt>Your word</dt>
            <dd>
              <WordLine word={played.word} info={f.playedInfo} language={language} />
            </dd>
          </>
        )}
        {study === 'chess' && (
          <>
            <div className="sep" />
            <dt>Position</dt>
            <dd>
              <strong>{evalText(f.chess.bestScore)}</strong> with best play — {evalMeaning(f.chess.bestScore)}.
              {f.chess.playedScore !== null && f.outcome !== 'correct' && (
                <>
                  {' '}
                  After your move it is <strong>{evalText(f.chess.playedScore)}</strong>.
                </>
              )}
            </dd>
            <dt>Why {f.best.san} is best</dt>
            <dd>
              <ul className="reasons">
                {f.chess.bestDoes.map((r) => (
                  <li key={r}>It {r}.</li>
                ))}
                <li>{f.chess.clarity}</li>
              </ul>
            </dd>
            {f.chess.line && (
              <>
                <dt>Engine's line</dt>
                <dd>
                  <span className="san-line">{f.chess.line}</span>
                  <br />
                  <span className="muted">How the engine expects play to go after the best move.</span>
                </dd>
              </>
            )}
            {f.outcome !== 'correct' && f.chess.playedDoes.length > 0 && (
              <>
                <dt>Your {f.played.san}</dt>
                <dd>
                  <ul className="reasons">
                    {f.chess.playedDoes.map((r) => (
                      <li key={r}>It {r}.</li>
                    ))}
                    {f.chess.playedRisks.map((r) => (
                      <li key={r} className="risk">
                        But {r}.
                      </li>
                    ))}
                  </ul>
                  {f.chess.playedLine && (
                    <>
                      <span className="san-line">{f.chess.playedLine}</span>
                      <br />
                      <span className="muted">How the engine would answer your move.</span>
                    </>
                  )}
                </dd>
              </>
            )}
          </>
        )}
      </dl>
      <details className="more">
        <summary>Where it sits in the phrase</summary>
        <dl className="rows">
        <dt>In the phrase</dt>
        <dd>
          <span className="so-far">
            {f.before.join(' ')} <mark>{filled.it}</mark>
            {f.before.length + 1 < f.total && <span className="rest"> …</span>}
          </span>
          <br />
          {place}, where the English needs “{filled.en}”.
        </dd>
        {f.openChoices && (
          <>
            <dt>Open choice</dt>
            <dd>{f.openChoices.map((w) => w.it).join(', ')} would all make a correct sentence here.</dd>
          </>
        )}
        </dl>
      </details>
      {study === 'italian' && f.labels.length > 0 && (
        <div className="facts">
          <div className="facts-title">Every word that was on the board</div>
          <table className="reveal-table">
            <tbody>
              {f.labels.map((l) => (
                <tr key={l.san} className={l === played ? 'mine' : ''}>
                  <td className="san">
                    {PIECE_GLYPH[l.piece]} {l.san}
                  </td>
                  <td>
                    <em className="it">{l.word.it}</em>
                  </td>
                  <td>“{l.word.en}”</td>
                  <td className="muted">{RELATION_NAME[l.relation]}</td>
                  <td>
                    <LevelTag level={l.level} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** The phrase being built, as words for the large banner. */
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

/** A finished phrase with its word-by-word breakdown and explanation. */
export function PhraseCard({
  done,
  open,
  language = LANGUAGES[0],
}: {
  done: CompletedPhrase;
  open: boolean;
  language?: Language;
}) {
  const built = builtSentence(done.phrase, done.slots);
  return (
    <details className="card finished" open={open}>
      <summary>
        <span className="finished-it">{built.it}</span>
        <span className="finished-en">{built.en}</span>
      </summary>
      <div className="breakdown">
        {done.slots.map((s, i) => {
          const shown = s.chosen ?? s.word;
          return (
            <span key={i} className={`slot ${s.status}`}>
              <span className="slot-word">{shown.it}</span>
              <span className="slot-gloss">{shown.en}</span>
              {s.via && <span className="slot-via">you played {s.via.it}</span>}
              {s.chosen && <span className="slot-via">your choice</span>}
              <Lookup word={shown.it} language={language} />
            </span>
          );
        })}
      </div>
      {done.phrase.note && <p className="note">{done.phrase.note}</p>}
      <div className="finished-foot">
        <button className="link" onClick={() => speak(built.it, language.speech)}>
          🔊 Hear it
        </button>
        <span className="muted">
          {done.perfect ? 'Mastered' : 'Had a miss — it will come back later this game'}
        </span>
      </div>
    </details>
  );
}

interface Props {
  lesson: LessonState;
  feedback: Feedback | null;
  study?: Study;
  language?: Language;
  /** "move": what to do now and the last explanation. "phrases": the finished phrases. */
  view?: 'move' | 'phrases';
  /** Shown between the "Now" card and the explanation: the list of moves, when there is one. */
  between?: ReactNode;
  /** Classic play, and whether this turn is a key moment. */
  classic?: { key: boolean };
}

export function PhrasePanel({ lesson, feedback, study = 'balanced', language = LANGUAGES[0], view = 'move', between, classic }: Props) {
  const phrase = currentPhrase(lesson);
  const next = lesson.slots.length;
  const finished = [...lesson.completed].reverse();
  const nextIsOpen = Boolean(phrase.open?.[next]);
  const word = phrase.words[next];

  if (view === 'phrases') {
    return (
      <div className="phrase-panel">
        {finished.length === 0 ? (
          <div className="card muted">
            No phrases finished yet. Each one you complete is kept here with its word-by-word breakdown and a note on
            the grammar.
          </div>
        ) : (
          <div className="finished-list">
            {finished.map((c, i) => (
              <PhraseCard key={`${c.phrase.id}-${finished.length - i}`} done={c} open={i === 0} language={language} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="phrase-panel">
      <div className="card now">
        <div className="eyebrow">
          Now · word {Math.min(next + 1, phrase.words.length)} of {phrase.words.length}
        </div>
        <div className="now-task">
          {classic && !classic.key ? (
            <>
              Play your move. A strong one offers <strong>“{word?.en}”</strong>.
            </>
          ) : classic ? (
            <>
              Key moment: find the best move. It carries <strong>“{word?.en}”</strong>.
            </>
          ) : nextIsOpen ? (
            <>Your choice: several words fit here.</>
          ) : (
            <>
              Find the word for <strong>“{word?.en}”</strong>.
            </>
          )}
        </div>
        <p className="now-hint">
          {classic && !classic.key
            ? 'No words on the board this turn: just play chess. Claim the word with a quick question to earn a token; tokens buy hints and take-backs.'
            : classic
              ? 'One move is clearly better than the rest here, so the words are on the board.'
              : study === 'italian'
                ? 'The words are hidden. Play the best move you can find; the word is revealed afterwards.'
                : 'It sits on a good move. The bad moves carry words that do not fit.'}
        </p>
        <details className="how">
          <summary>How this works</summary>
          <p>
            {nextIsOpen
              ? 'Open choice: several words fit here, and each sits on a good move — pick any of them.'
              : 'A few sound moves each carry a word that fits the phrase: the best move has the exact word, and other good moves have it too, or a close word. The bad moves carry words that do not fit — opposites, wrong forms or unrelated words. Know the word and you can rule out the bad moves; chess picks the best of the rest.'}
          </p>
          <p>{STUDY_OPTIONS.find((o) => o.value === study)!.blurb}</p>
        </details>
      </div>

      {between}

      {feedback && <FeedbackCard feedback={feedback} study={study} language={language} />}
    </div>
  );
}
