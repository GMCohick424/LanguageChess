import { Check, ExternalLink, Minus, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { evalMeaning, evalText } from '../../chess/chessNotes';
import type { Language } from '../../content/languages';
import type { Word, WordInfo } from '../../content/types';
import { Chip, cn } from '../../ui';
import { LEVELS, defaultLabelOptions, type Level } from './lesson';
import type { Feedback } from './useGame';
import { PIECE_GLYPH, PIECE_NAME } from '../../chess/pieces';
import { Tiles } from './Teach';

type Tone = 'good' | 'close' | 'bad';

const LEVEL_TONE: Record<Level, 'hint' | 'good' | 'neutral' | 'dev' | 'bad'> = {
  brilliant: 'hint',
  great: 'hint',
  best: 'good',
  book: 'neutral',
  excellent: 'good',
  good: 'good',
  inaccuracy: 'dev',
  mistake: 'bad',
  blunder: 'bad',
};

/** A small coloured tag naming how good a move was. */
export function LevelChip({ level }: { level: Level }) {
  return (
    <Chip
      tone={LEVEL_TONE[level]}
      className={cn('align-middle', level === 'brilliant' && 'lc-brilliant', level === 'great' && 'lc-great')}
    >
      <span aria-hidden className="font-mono">
        {LEVELS[level].symbol}
      </span>
      {LEVELS[level].name}
    </Chip>
  );
}

/** A link to the word's dictionary page, so any translation here can be checked. */
export function DictionaryLink({ word, language }: { word: string; language: Language }) {
  if (word.includes(' ')) return null;
  return (
    <a
      href={language.lookupUrl(word)}
      target="_blank"
      rel="noreferrer"
      title="Check this word on WordReference"
      className="inline-flex items-center gap-0.5 text-xs text-muted underline decoration-line-strong underline-offset-2 hover:text-accent"
    >
      dictionary <ExternalLink size={11} />
    </a>
  );
}

const Foreign = ({ children }: { children: ReactNode }) => <em className="font-semibold text-ink">{children}</em>;

const W = ({ word }: { word: Word }) => (
  <>
    <Foreign>{word.it}</Foreign> (“{word.en}”)
  </>
);

/** A word with its part of speech and features. */
function WordLine({ word, info, language }: { word: Word; info?: WordInfo; language: Language }) {
  return (
    <>
      <Foreign>{word.it}</Foreign> “{word.en}”{' '}
      {info && (
        <>
          <Chip className="align-middle">{info.pos}</Chip> {info.detail}{' '}
        </>
      )}
      <DictionaryLink word={word.it} language={language} />
    </>
  );
}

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

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-muted pt-0.5">{label}</dt>
      <dd className="m-0 text-sm text-ink-2 leading-relaxed min-w-0">{children}</dd>
    </>
  );
}

const Rows = ({ children }: { children: ReactNode }) => (
  <dl className="m-0 grid grid-cols-1 sm:grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 sm:gap-y-2.5">{children}</dl>
);

function Reasons({ items, risks = [], lead = 'It ' }: { items: string[]; risks?: string[]; lead?: string }) {
  return (
    <ul className="flex flex-col gap-0.5 list-none">
      {items.map((r) => (
        <li key={r}>
          {lead}
          {r}.
        </li>
      ))}
      {risks.map((r) => (
        <li key={r} className="text-bad">
          {r}.
        </li>
      ))}
    </ul>
  );
}

const San = ({ children }: { children: ReactNode }) => <span className="font-mono text-[0.82rem] text-ink">{children}</span>;

const frame: Record<Tone, { edge: string; badge: string; icon: ReactNode }> = {
  good: { edge: 'border-l-good', badge: 'bg-good-soft text-good', icon: <Check size={16} strokeWidth={3} /> },
  close: { edge: 'border-l-dev', badge: 'bg-dev-soft text-dev', icon: <Minus size={16} strokeWidth={3} /> },
  bad: { edge: 'border-l-bad', badge: 'bg-bad-soft text-bad', icon: <X size={16} strokeWidth={3} /> },
};

function Shell({ tone, title, id, children }: { tone: Tone; title: string; id: string; children: ReactNode }) {
  return (
    <motion.div
      key={id}
      role="status"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
      className={cn('rounded-card border border-line border-l-4 bg-surface p-4 flex flex-col gap-3.5', frame[tone].edge)}
    >
      <div className="flex items-start gap-2.5">
        <span className={cn('size-7 shrink-0 rounded-full grid place-items-center', frame[tone].badge)}>{frame[tone].icon}</span>
        <h3 className="text-base font-bold leading-snug pt-0.5">{title}</h3>
      </div>
      {children}
    </motion.div>
  );
}

function More({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="group border-t border-line pt-3">
      <summary className="cursor-pointer list-none text-sm font-semibold text-ink-2 hover:text-ink flex items-center gap-1.5 [&::-webkit-details-marker]:hidden">
        <span className="text-faint transition-transform duration-(--t-base) group-open:rotate-90">›</span>
        {summary}
      </summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}

/** Classic play, an ordinary move: how good it was as chess, and the word it earned, if any. */
function ClassicCard({ f, language }: { f: Feedback; language: Language }) {
  const earned = f.classic!.earned;
  const state = f.classic!.claim;
  const level = f.playedLevel;
  const weak = level === 'mistake' || level === 'blunder';
  const wasBest = f.played.san === f.best.san;
  const name = level ? LEVELS[level].name : 'Strong';
  const title = earned
    ? `${name} move — you earned “${f.target.it}”`
    : state === 'pending'
      ? `${name} move — answer the question to claim your word`
      : state === 'lost'
        ? `${name} move — the word was not claimed`
        : `${level ? LEVELS[level].name : 'Unrated move'} — no word this turn`;
  return (
    <Shell tone={earned || state === 'pending' ? 'good' : weak ? 'bad' : 'close'} title={title} id={f.played.san + f.before.length + state}>
      <Rows>
        <Row label="You played">
          <San>{f.played.san}</San> {level && <LevelChip level={level} />} {level && `${LEVELS[level].meaning}.`}
        </Row>
        {earned ? (
          <>
            <Row label="Word earned">
              <WordLine word={f.target} info={f.targetInfo} language={language} />
            </Row>
            <Row label="In the phrase">
              <InPhrase before={f.before} word={f.target.it} more={f.before.length + 1 < f.total} />
            </Row>
          </>
        ) : (
          <Row label="Result">
            {state === 'pending'
              ? `This move offers the word for “${f.target.en}”.`
              : state === 'lost'
                ? `The word for “${f.target.en}” is ${f.target.it}. It stays open: your next strong move offers it again.`
                : `Only strong moves offer a word, so the next one is still waiting: “${f.target.en}”. Nothing is lost.`}
          </Row>
        )}
        {!wasBest && (
          <>
            <Row label="Best move">
              <San>
                {PIECE_GLYPH[f.best.piece]} {f.best.san}
              </San>{' '}
              ({PIECE_NAME[f.best.piece]} to {f.best.to}). {lossText(f.loss)}
            </Row>
            <Row label={`Why ${f.best.san}`}>
              <Reasons items={f.chess.bestDoes} />
            </Row>
          </>
        )}
        {f.chess.playedRisks.length > 0 && (
          <Row label="Watch out">
            <Reasons items={[]} risks={f.chess.playedRisks.map((r) => r[0].toUpperCase() + r.slice(1))} />
          </Row>
        )}
      </Rows>
    </Shell>
  );
}

function InPhrase({ before, word, more }: { before: string[]; word: string; more: boolean }) {
  return (
    <span className="font-semibold text-ink">
      {before.join(' ')} <mark className="rounded px-1 bg-accent-soft text-accent">{word}</mark>
      {more && <span className="text-faint"> …</span>}
    </span>
  );
}

/** What happened on the move: the verdict, the word, and the chess behind it. */
export function MoveCard({ feedback: f, language }: { feedback: Feedback; language: Language }) {
  if (f.classic && !f.classic.key) return <ClassicCard f={f} language={language} />;
  const played = f.playedLabel;
  const option = f.outcome === 'correct' && played?.relation === 'option';

  let title: string;
  let verdict: ReactNode;
  if (option) {
    title = `Right — ${f.played.san} works too`;
    verdict = 'This part of the phrase is open, so your word makes a correct sentence, and the move was a good one.';
  } else if (f.outcome === 'correct' && played && !played.best) {
    title = `Right word — ${f.played.san} is a sound move`;
    verdict =
      'The word fits the phrase, and the move was a good one. Several sound moves carried a fitting word; the engine preferred another.';
  } else if (f.outcome === 'correct') {
    title = `Right — ${f.best.san} was the best move`;
    verdict = 'Exactly the word this phrase needs, on the strongest move.';
  } else if (f.outcome === 'close') {
    title = 'Close — a good move with a close word';
    verdict = 'A close word to the one this phrase uses, on a good move — so it counts.';
  } else {
    title = 'Not the right move';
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
          <Foreign>{f.sameSquare.word.it}</Foreign> on that square belonged to the{' '}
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
  const loss = lossText(f.loss);

  return (
    <Shell
      tone={f.outcome === 'correct' ? 'good' : f.outcome === 'close' ? 'close' : 'bad'}
      title={title}
      id={f.played.san + f.before.length + f.outcome}
    >
      <Rows>
        <Row label="You played">
          <San>{f.played.san}</San>
          {played && (
            <>
              {' '}
              — <W word={played.word} />
            </>
          )}{' '}
          {f.playedLevel && <LevelChip level={f.playedLevel} />}
        </Row>
        <Row label="Result">{verdict}</Row>
        <Row label={option ? "Engine's word" : 'The word'}>
          <WordLine word={f.target} info={f.targetInfo} language={language} />
        </Row>
        {played && played.relation !== 'target' && (
          <Row label="Your word">
            <WordLine word={played.word} info={f.playedInfo} language={language} />
          </Row>
        )}
        {showBest && (
          <Row label="Best move">
            <San>
              {PIECE_GLYPH[f.best.piece]} {f.best.san}
            </San>{' '}
            ({PIECE_NAME[f.best.piece]} to {f.best.to}) — <W word={f.target} /> <LevelChip level={f.bestLevel} />
            {loss && <span className="block mt-1">{loss}</span>}
          </Row>
        )}
      </Rows>

      {f.stuck && (
        <div className="rounded-control bg-hint-soft p-3 flex flex-col gap-2 text-sm">
          <div>
            <span className="font-semibold text-hint">Missed {f.stuck.misses} times in a row.</span>{' '}
            <W word={f.target} /> is the word to look for. Here it is in its sentence, every word with its meaning:
          </div>
          <Tiles phrase={f.stuck.phrase} mark={f.target.it} speech={language.speech} />
          <div className="text-muted">“{f.stuck.phrase.en.replace('___', '…')}”</div>
        </div>
      )}

      <More summary="The chess behind it">
        <Rows>
          <Row label="Move level">
            {f.playedLevel ? (
              <>
                <LevelChip level={f.playedLevel} /> {LEVELS[f.playedLevel].meaning}.
              </>
            ) : (
              'Not among the moves the engine rated.'
            )}
          </Row>
          <Row label="Position">
            <strong className="text-ink">{evalText(f.chess.bestScore)}</strong> with best play — {evalMeaning(f.chess.bestScore)}.
            {f.chess.playedScore !== null && f.outcome !== 'correct' && (
              <>
                {' '}
                After your move it is <strong className="text-ink">{evalText(f.chess.playedScore)}</strong>.
              </>
            )}
          </Row>
          <Row label={`Why ${f.best.san}`}>
            <Reasons items={f.chess.bestDoes} />
            <span className="block mt-0.5">{f.chess.clarity}</span>
          </Row>
          {f.chess.line && (
            <Row label="Engine's line">
              <San>{f.chess.line}</San>
              <span className="block text-xs text-muted mt-0.5">How the engine expects play to go after the best move.</span>
            </Row>
          )}
          {f.outcome !== 'correct' && f.chess.playedDoes.length > 0 && (
            <Row label={`Your ${f.played.san}`}>
              <Reasons items={f.chess.playedDoes} risks={f.chess.playedRisks.map((r) => `But ${r}`)} />
              {f.chess.playedLine && (
                <>
                  <San>{f.chess.playedLine}</San>
                  <span className="block text-xs text-muted mt-0.5">How the engine would answer your move.</span>
                </>
              )}
            </Row>
          )}
        </Rows>
      </More>

      <More summary="Where it sits in the phrase">
        <Rows>
          <Row label="In the phrase">
            <InPhrase before={f.before} word={filled.it} more={f.before.length + 1 < f.total} />
            <span className="block mt-0.5">
              {place}, where the English needs “{filled.en}”.
            </span>
          </Row>
          {f.openChoices && (
            <Row label="Open choice">{f.openChoices.map((w) => w.it).join(', ')} would all make a correct sentence here.</Row>
          )}
        </Rows>
      </More>
    </Shell>
  );
}
