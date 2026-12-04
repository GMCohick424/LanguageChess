import { Check, Coins, ThumbsUp, TriangleAlert, Volume2, X } from 'lucide-react';
import { speak } from './speech';
import { motion } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { familyOf, type Language } from '../../content/languages';
import type { Phrase } from '../../content/types';
import { Button, Eyebrow, Sheet, cn } from '../../ui';
import { GrammarNotes } from './GrammarNotes';
import { TeachPanel, type Teach } from './Teach';
import { shuffle } from './lesson';
import { accentSlip, completes, judgeTyped, normalize, sentenceRight, type Judged, type Question } from './quiz';

/** Accented letters offered as buttons, for keyboards that make them awkward. */
const ACCENTS: Record<string, string[]> = {
  it: ['à', 'è', 'é', 'ì', 'ò', 'ù'],
  es: ['á', 'é', 'í', 'ñ', 'ó', 'ú', 'ü'],
  fr: ['à', 'â', 'ç', 'é', 'è', 'ê', 'î', 'ô', 'ù', 'û'],
  de: ['ä', 'ö', 'ü', 'ß'],
};

/** Capital form of an accent button's letter. ß has no everyday capital, so it stays as it is. */
const capital = (letter: string) => (letter === 'ß' ? letter : letter.toLocaleUpperCase());

const Foreign = ({ children }: { children: ReactNode }) => <em className="font-semibold text-ink">{children}</em>;

/** The green or red strip that replaces the answer controls: what was right, and one way on. */
function Result({ right, children, reward, onContinue }: { right: boolean; children: ReactNode; reward?: number; onContinue: () => void }) {
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      className={cn('rounded-card p-4 flex flex-col gap-3', right ? 'bg-good-soft' : 'bg-bad-soft')}
    >
      <div className="flex items-start gap-3">
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.05 }}
          className={cn('size-8 shrink-0 rounded-full grid place-items-center text-white', right ? 'bg-good' : 'bg-bad')}
        >
          {right ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}
        </motion.span>
        <div className="min-w-0 flex-1">
          <div className={cn('font-bold', right ? 'text-good' : 'text-bad')}>{right ? 'Right' : 'Not quite'}</div>
          <div className="text-sm text-ink-2 mt-0.5">{children}</div>
        </div>
        {right && reward ? (
          <motion.span
            initial={{ opacity: 0, y: 8, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 420, damping: 20 }}
            className="shrink-0 inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-accent text-accent-ink text-sm font-bold"
          >
            <Coins size={14} /> +{reward}
          </motion.span>
        ) : null}
      </div>
      <Button variant="primary" size="lg" block autoFocus onClick={onContinue}>
        Continue
      </Button>
    </motion.div>
  );
}

const choice =
  'min-h-12 rounded-control border px-4 py-2.5 text-left font-semibold cursor-pointer transition-[background-color,border-color,transform] duration-(--t-fast) active:scale-[0.98] disabled:cursor-default disabled:active:scale-100';

/** How the move that led to a question was judged, shown as a banner at the top of the sheet. */
export interface Verdict {
  good: boolean;
  /** "Best move", "Mistake". */
  title: string;
  /** The move's mark: ★, ?, ??. */
  symbol?: string;
  /** What that means for this question. */
  detail: string;
}

function VerdictBanner({ verdict }: { verdict: Verdict }) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-control border px-3 py-2.5',
        verdict.good ? 'bg-good-soft border-good' : 'bg-bad-soft border-bad',
      )}
    >
      <span
        className={cn(
          'size-9 shrink-0 rounded-full grid place-items-center text-bg',
          verdict.good ? 'bg-good' : 'bg-bad',
        )}
      >
        {verdict.good ? <ThumbsUp size={18} /> : <TriangleAlert size={18} />}
      </span>
      <div className="min-w-0 leading-tight">
        <div className={cn('font-bold', verdict.good ? 'text-good' : 'text-bad')}>
          {verdict.title}
          {verdict.symbol && <span className="ml-1.5 font-mono">{verdict.symbol}</span>}
        </div>
        <div className="text-sm text-ink-2">{verdict.detail}</div>
      </div>
    </div>
  );
}

const AccentNote = ({ typed, correct }: { typed: string; correct: string }) => (
  <>
    {' '}
    Counted as right, but watch the accents: it is written <Foreign>{correct}</Foreign>, and you typed “{typed.trim()}”.
  </>
);

/**
 * For a typed word that has other forms: why this sentence takes the one it does, and, when
 * another form was typed, that it is a real word for the same thing but not the one that fits.
 */
function FormNote({ q, language, judged }: { q: Question; language: Language; judged: Judged }) {
  const family = familyOf(language, q.word);
  if (!judged.form && !(judged.right && family)) return null;
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const noteFor = (it: string) => {
    const info = language.wordInfo(q.sentence?.id ?? '', it);
    return family?.forms.find((f) => same(f.it, it))?.note ?? info?.detail ?? info?.pos;
  };
  // An article takes its form from the word after it, so that word is named.
  const at = q.sentence?.words.findIndex((w) => w.it === q.word.it) ?? -1;
  const next = family && at >= 0 ? q.sentence!.words[at + 1] : undefined;
  const nextInfo = next ? language.wordInfo(q.sentence!.id, next.it) : undefined;
  const needs = (
    <>
      <Foreign>{q.word.it}</Foreign>
      {noteFor(q.word.it) ? ` (${noteFor(q.word.it)})` : ''}
      {next && (
        <>
          , to go with <Foreign>{next.it}</Foreign>
          {nextInfo ? ` (${nextInfo.detail ?? nextInfo.pos})` : ''}
        </>
      )}
    </>
  );
  if (judged.form) {
    const typedNote = noteFor(judged.form.it);
    return (
      <>
        {' '}
        {same(judged.form.en, q.word.en) ? (
          <>
            <Foreign>{judged.form.it}</Foreign> also means “{judged.form.en}”
            {typedNote ? `, but that one is ${typedNote}` : ', but it is not the word this sentence uses'}.
          </>
        ) : (
          <>
            <Foreign>{judged.form.it}</Foreign> is close, but it means “{judged.form.en}”.
          </>
        )}{' '}
        This sentence needs {needs}.
      </>
    );
  }
  return (
    <>
      {' '}
      Here it is {needs}. {family!.choose}
    </>
  );
}

interface QuizProps {
  q: Question;
  /** The move that led here, when the question follows a move. Replaces the small line. */
  verdict?: Verdict;
  language: Language;
  /** Small line above the question saying what is at stake. */
  eyebrow: string;
  /** Tokens a right answer earns, shown with the result. */
  reward?: number;
  /** Extra line shown with the result. */
  after?: (right: boolean) => string;
  /** Tells the sheet to turn green or red. */
  onResult?: (right: boolean) => void;
  /** Called once, when the player presses Continue after seeing whether they were right. */
  onDone: (right: boolean) => void;
}

/** One word question, at whichever rung of the ladder it was built for. */
export function QuizBody({ q, language, eyebrow, verdict, reward, after, onResult, onDone }: QuizProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [result, setResultState] = useState<boolean | null>(null);
  const [judged, setJudged] = useState<Judged | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const typing = q.rung === 'type' || q.rung === 'cloze';
  // A listening question says its word as it opens.
  useEffect(() => {
    if (q.rung !== 'listen') return;
    const t = setTimeout(() => speak(q.word.it, language.speech), 250);
    return () => clearTimeout(t);
  }, [q, language.speech]);
  const x = q.expression;
  const setResult = (right: boolean) => {
    setResultState(right);
    onResult?.(right);
  };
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

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (result !== null || typed.trim() === '') return;
    const j = judgeTyped(q, typed);
    setJudged(j);
    setResult(j.right);
  };

  return (
    <div className="flex flex-col gap-4">
      {verdict && <VerdictBanner verdict={verdict} />}
      <div>
        {!verdict && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className={cn('text-lg font-bold leading-snug', !verdict && 'mt-1.5')}>
          {q.rung === 'meaning' && (
            <>
              What does <Foreign>{x ? x.it : q.word.it}</Foreign> mean?
            </>
          )}
          {q.rung === 'pick' && !x && <>Which word means “{q.word.en}” in {language.name}?</>}
          {q.rung === 'listen' && <>Listen, then choose the word you hear.</>}
          {q.rung === 'type' && !x && <>Type “{q.word.en}” in {language.name}.</>}
          {(q.rung === 'pick' || q.rung === 'type') && x && (
            <>
              {q.rung === 'pick' ? 'Which word completes' : 'Type the missing word of'} “{x.en}” in {language.name}{q.rung === 'pick' ? '?' : '.'}
            </>
          )}
          {q.rung === 'cloze' && <>Fill the gap in a different sentence.</>}
        </h2>
        {q.rung === 'type' && !x && q.sentence && (q.forms?.length ?? 0) > 0 && (
          <p className="text-sm text-ink-2 mt-1">
            As in the sentence “{q.sentence.en.replace('___', '…')}” — {language.name} has more than one word for this.
          </p>
        )}
        {(q.rung === 'pick' || q.rung === 'type') && x && (
          <div className="mt-2.5 rounded-control bg-raised border border-line p-3 font-semibold">
            {x.before} <span className="text-accent">_____</span> {x.after}
            <span className="block text-sm font-normal text-muted mt-0.5">The missing word alone means “{q.word.en}”.</span>
          </div>
        )}
        {q.rung === 'cloze' && q.cloze && (
          <div className="mt-2.5 rounded-control bg-raised border border-line p-3">
            <div className="text-sm text-muted">{q.cloze.en}</div>
            <div className="font-semibold mt-1">
              {q.cloze.before} <span className="text-accent">_____</span> {q.cloze.after}
            </div>
          </div>
        )}
      </div>

      {q.rung === 'listen' && (
        <div className="flex flex-col items-start gap-1.5">
          <Button icon={<Volume2 size={16} />} onClick={() => speak(q.word.it, language.speech)}>
            Play it again
          </Button>
          {result !== null && (
            <p className="text-sm text-ink-2">
              You heard <Foreign>{q.word.it}</Foreign>, “{q.word.en}”.
            </p>
          )}
        </div>
      )}

      {q.options && (
        <div className="grid sm:grid-cols-2 gap-2">
          {q.options.map((o, i) => {
            const shown = result !== null;
            return (
              <button
                key={o}
                type="button"
                disabled={shown}
                onClick={() => {
                  setPicked(i);
                  setResult(i === q.answer);
                }}
                className={cn(
                  choice,
                  !shown && 'border-line bg-raised hover:bg-hover hover:border-line-strong',
                  shown && i === q.answer && 'border-good bg-good-soft text-good',
                  shown && i === picked && i !== q.answer && 'border-bad bg-bad-soft text-bad',
                  shown && i !== q.answer && i !== picked && 'border-line bg-raised opacity-50',
                )}
              >
                {o}
              </button>
            );
          })}
        </div>
      )}

      {typing && (
        <form className="flex flex-col gap-2.5" onSubmit={submit}>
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
            placeholder={`In ${language.name}…`}
            className={cn(
              'h-12 w-full rounded-control border bg-raised !px-4 text-lg font-semibold outline-none transition-colors duration-(--t-fast) placeholder:text-faint placeholder:font-normal focus:border-accent',
              result === null ? 'border-line-strong' : result ? 'border-good text-good' : 'border-bad text-bad',
            )}
          />
          {result === null && (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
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
                    className="size-9 rounded-control border border-line bg-raised font-semibold cursor-pointer hover:bg-hover hover:border-line-strong active:scale-95 transition-[background-color,transform] duration-(--t-fast)"
                  >
                    {upper ? capital(a) : a}
                  </button>
                ))}
                <span className="text-xs text-muted ml-1">Accents are forgiven.</span>
              </div>
              <Button variant="primary" size="lg" block type="submit" disabled={typed.trim() === ''}>
                Check
              </Button>
            </>
          )}
        </form>
      )}

      {result !== null && (
        <Result right={result} reward={reward} onContinue={() => onDone(result)}>
          {x ? (
            <>
              <Foreign>{x.it}</Foreign> means “{x.en}”. On its own, <Foreign>{q.word.it}</Foreign> is “{q.word.en}”.
            </>
          ) : (
            <>
              <Foreign>{q.word.it}</Foreign> means “{q.word.en}”.
            </>
          )}
          {judged?.accent && <AccentNote typed={typed} correct={judged.accent} />}
          {judged && <FormNote q={q} language={language} judged={judged} />}
          {after ? ` ${after(result)}` : ''}
        </Result>
      )}
    </div>
  );
}

interface RebuildProps {
  phrase: Phrase;
  /** "type": no word tiles, the whole sentence is typed from memory. Default: tiles. */
  mode?: 'tiles' | 'type';
  language: Language;
  eyebrow: string;
  reward?: number;
  onResult?: (right: boolean) => void;
  onDone: (right: boolean) => void;
}

const tile =
  'h-10 px-3 rounded-control border border-line-strong bg-raised font-semibold cursor-pointer hover:bg-hover active:scale-95 transition-[background-color,transform] duration-(--t-fast) disabled:cursor-default';

/** A finished sentence again: back together from its shuffled words, or typed out in full. */
export function RebuildBody(props: RebuildProps) {
  return props.mode === 'type' ? <TypeSentence {...props} /> : <TileRebuild {...props} />;
}

/** The harder form: the meaning is shown and the sentence is typed from memory. */
function TypeSentence({ phrase, language, eyebrow, reward, onResult, onDone }: RebuildProps) {
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (result !== null || typed.trim() === '') return;
    const ok = sentenceRight(phrase, typed);
    setResult(ok);
    onResult?.(ok);
  };
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-lg font-bold mt-1.5 leading-snug">Type the sentence in {language.name}</h2>
        <p className="text-ink-2 mt-0.5">“{phrase.en.replace('___', '…')}”</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input
          ref={input}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          disabled={result !== null}
          placeholder={`The whole sentence, in ${language.name}…`}
          aria-label={`The sentence in ${language.name}`}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className={cn(
            'h-12 w-full rounded-control border bg-bg px-3 font-semibold outline-none focus:border-accent',
            result === null ? 'border-line-strong' : result ? 'border-good text-good' : 'border-bad text-bad',
          )}
        />
        {result === null && (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              {(ACCENTS[language.id] ?? []).map((a) => (
                <button
                  type="button"
                  key={a}
                  onClick={() => {
                    setTyped((t) => t + a);
                    input.current?.focus();
                  }}
                  className="size-9 rounded-control border border-line bg-raised font-semibold cursor-pointer hover:bg-hover hover:border-line-strong active:scale-95 transition-[background-color,transform] duration-(--t-fast)"
                >
                  {a}
                </button>
              ))}
              <span className="text-xs text-muted ml-1">Accents, capitals and punctuation are forgiven.</span>
            </div>
            <Button variant="primary" size="lg" block disabled={typed.trim() === ''} onClick={() => submit()}>
              Check
            </Button>
          </>
        )}
      </form>
      {result !== null && (
        <>
          {!result && (
            <p className="text-sm text-ink-2">
              The sentence is: <Foreign>{phrase.words.map((w) => w.it).join(' ')}</Foreign>
            </p>
          )}
          <GrammarNotes phrase={phrase} language={language} reveal wrongOrder={!result} />
          <Result right={result} reward={reward} onContinue={() => onDone(result)}>
            <Foreign>{phrase.it}</Foreign>
            {result && accentSlip(typed, phrase.words.map((w) => w.it).join(' ')) && (
              <AccentNote typed={typed} correct={phrase.words.map((w) => w.it).join(' ')} />
            )}
          </Result>
        </>
      )}
    </div>
  );
}

function TileRebuild({ phrase, language, eyebrow, reward, onResult, onDone }: RebuildProps) {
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
  const right = () => placed.every((id, i) => normalize(phrase.words[id].it) === normalize(phrase.words[i].it));
  const check = () => {
    const ok = right();
    setResult(ok);
    onResult?.(ok);
  };
  const left = tiles.filter((id) => !placed.includes(id));

  // Typing: the first letters of a word place it.
  const [typed, setTyped] = useState('');
  const typeBox = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // Not on a touch screen, where focusing would bring the keyboard up over the tiles.
    if (window.matchMedia('(pointer: fine)').matches) typeBox.current?.focus();
  }, []);
  const tryType = (text: string, confirmed: boolean) => {
    const hit = completes(text, left.map((id) => phrase.words[id].it), confirmed);
    if (hit === null) return setTyped(text.trimStart());
    setPlaced([...placed, left[hit]]);
    setTyped('');
  };

  // Keys pressed while the box is not focused (after tapping a tile, or once every word is placed)
  // still count: Backspace takes the last word out, and a letter moves the cursor into the box.
  useEffect(() => {
    if (result !== null) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        setPlaced((p) => p.slice(0, -1));
      } else if (e.key === 'Enter' && done) {
        // Every word is in: Enter checks the sentence, and does not press whatever tile has focus.
        e.preventDefault();
        check();
      } else if (e.key.length === 1 && e.key !== ' ') typeBox.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, placed]);

  // Dragging: a placed word dropped on another takes its position; the rest shuffle along.
  const box = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const drop = (from: number, x: number, y: number) => {
    const els = [...(box.current?.querySelectorAll<HTMLElement>('[data-placed]') ?? [])];
    let to = from;
    let nearest = Infinity;
    els.forEach((el) => {
      const i = Number(el.dataset.placed);
      if (i === from) return;
      const r = el.getBoundingClientRect();
      const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      if (d < nearest) {
        nearest = d;
        to = i;
      }
    });
    // Only a drop on or right beside another word counts; anywhere else the word goes back.
    if (to === from || nearest > 60) return;
    const next = [...placed];
    next.splice(to, 0, ...next.splice(from, 1));
    setPlaced(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-lg font-bold mt-1.5 leading-snug">Rebuild the sentence</h2>
        <p className="text-ink-2 mt-0.5">“{phrase.en.replace('___', '…')}”</p>
      </div>
      <div
        ref={box}
        aria-label="Your sentence"
        className="min-h-14 rounded-control border border-dashed border-line-strong p-2 flex flex-wrap items-center gap-1.5"
        onClick={(e) => e.target === e.currentTarget && typeBox.current?.focus()}
      >
        {placed.map((id, i) => (
          <motion.button
            layout
            layoutId={`tile-${phrase.id}-${id}`}
            key={id}
            type="button"
            data-placed={i}
            drag={result === null && placed.length > 1}
            dragSnapToOrigin
            dragElastic={1}
            whileDrag={{ scale: 1.06, zIndex: 5 }}
            onDragStart={() => (dragged.current = true)}
            onDragEnd={(_, info) => {
              drop(i, info.point.x - window.scrollX, info.point.y - window.scrollY);
              // The click that ends a drag must not also take the word out.
              setTimeout(() => (dragged.current = false), 0);
            }}
            className={cn(
              tile,
              'touch-none',
              result !== null &&
                (normalize(phrase.words[id].it) === normalize(phrase.words[i].it) ? 'border-good text-good' : 'border-bad text-bad bg-bad-soft'),
            )}
            disabled={result !== null}
            onClick={() => !dragged.current && setPlaced(placed.filter((_, j) => j !== i))}
            title={placed.length > 1 ? 'Drag to move it, tap to take it out' : 'Tap to take it out'}
          >
            {phrase.words[id].it}
          </motion.button>
        ))}
        {result === null && !done && (
          <input
            ref={typeBox}
            value={typed}
            onChange={(e) => tryType(e.target.value, /\s$/.test(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                tryType(typed, true);
              } else if (e.key === 'Backspace' && typed === '' && placed.length > 0) setPlaced(placed.slice(0, -1));
            }}
            placeholder={placed.length === 0 ? 'Tap the words in order, or start typing one…' : 'or type…'}
            aria-label="Type the start of a word to place it"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="h-10 flex-1 min-w-24 bg-transparent px-1.5 text-sm font-semibold outline-none placeholder:font-normal placeholder:text-muted"
          />
        )}
      </div>
      <div className="min-h-10 flex flex-wrap gap-1.5">
        {left.map((id) => (
            <motion.button
              layout
              layoutId={`tile-${phrase.id}-${id}`}
              key={id}
              type="button"
              className={tile}
              onClick={() => setPlaced([...placed, id])}
            >
              {phrase.words[id].it}
            </motion.button>
        ))}
      </div>
      {result === null ? (
        <Button variant="primary" size="lg" block disabled={!done} onClick={check}>
          Check
        </Button>
      ) : (
        <>
          {/* Shown with the answer, not before: the word-for-word line would give the order away. */}
          {!result && (
            <p className="text-sm text-ink-2">
              The words in red are out of place. The right order: <Foreign>{phrase.words.map((w) => w.it).join(' ')}</Foreign>
            </p>
          )}
          <GrammarNotes phrase={phrase} language={language} reveal wrongOrder={!result} />
          <Result right={result} reward={reward} onContinue={() => onDone(result)}>
            <Foreign>{phrase.it}</Foreign>
          </Result>
        </>
      )}
    </div>
  );
}

export type QuizModal = (({ kind: 'claim' } & Omit<QuizProps, 'onResult'>) | ({ kind: 'rebuild' } & Omit<RebuildProps, 'onResult'>)) & {
  /** Taught first, because the player keeps missing it (see storage/stuck.ts). */
  teach?: Teach;
};

/**
 * The sheet that asks a word question or a sentence rebuild. It must be answered: there is no
 * way to dismiss it. It turns green or red once the answer is in.
 */
export function QuizSheet({ modal, id, within }: { modal: QuizModal | null; id: string; within: 'container' | 'page' }) {
  // Keep the last question on screen while the sheet slides away.
  const last = useRef<{ modal: QuizModal; id: string } | null>(null);
  if (modal) last.current = { modal, id };
  const shown = last.current;
  const [tone, setTone] = useState<{ id: string; right: boolean } | null>(null);
  const right = tone && shown && tone.id === shown.id ? tone.right : null;
  // A lesson comes first when there is one; the question follows once it has been read.
  const [taught, setTaught] = useState<string | null>(null);
  const teaching = shown?.modal.teach && taught !== shown.id;
  return (
    <Sheet
      open={modal !== null}
      label={shown?.modal.kind === 'rebuild' ? 'Rebuild the sentence' : 'Word question'}
      tone={right === null ? 'neutral' : right ? 'good' : 'bad'}
      within={within}
    >
      {shown && teaching ? (
        <TeachPanel key={`teach-${shown.id}`} teach={shown.modal.teach!} language={shown.modal.language} onReady={() => setTaught(shown.id)} />
      ) : shown &&
        (shown.modal.kind === 'claim' ? (
          <QuizBody key={shown.id} {...shown.modal} onResult={(r) => setTone({ id: shown.id, right: r })} />
        ) : (
          <RebuildBody key={shown.id} {...shown.modal} onResult={(r) => setTone({ id: shown.id, right: r })} />
        ))}
    </Sheet>
  );
}
