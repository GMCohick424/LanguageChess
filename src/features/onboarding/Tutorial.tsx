import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Chessboard } from 'react-chessboard';
import type { Language } from '../../content/languages';
import { Button, Eyebrow, ProgressBar, cn } from '../../ui';
import type { Label } from '../game/lesson';
import { SentenceStrip } from '../game/SentenceStrip';
import { WordChips } from '../game/WordChips';

interface Props {
  language: Language;
  onDone: () => void;
}

type Chapter = 'chess' | 'language' | 'site';

const CHAPTERS: { id: Chapter; title: string; blurb: string; minutes: string }[] = [
  { id: 'chess', title: 'How chess works', blurb: 'The board, how each piece moves, and how a game is won.', minutes: '2 min' },
  { id: 'language', title: 'How the language fits in', blurb: 'Where the words come from and how a move teaches you one.', minutes: '1 min' },
  { id: 'site', title: 'A tour of the site', blurb: 'The two ways to play and where everything lives.', minutes: '1 min' },
];

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const FILES = 'abcdefgh';
const inside = (f: number, r: number) => f >= 0 && f < 8 && r >= 1 && r <= 8;
const name = (f: number, r: number) => `${FILES[f]}${r}`;

/** Squares a piece can reach from a square on an empty board. */
export function reach(piece: 'p' | 'n' | 'b' | 'r' | 'q' | 'k', from: string): string[] {
  const f = FILES.indexOf(from[0]);
  const r = Number(from[1]);
  const out: string[] = [];
  const step = (df: number, dr: number, far: boolean) => {
    let x = f + df;
    let y = r + dr;
    while (inside(x, y)) {
      out.push(name(x, y));
      if (!far) break;
      x += df;
      y += dr;
    }
  };
  const straight = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const diagonal = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  if (piece === 'p') {
    step(0, 1, false);
    if (r === 2) out.push(name(f, 4));
  }
  if (piece === 'n') for (const [a, b] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) step(a, b, false);
  if (piece === 'r' || piece === 'q') for (const [a, b] of straight) step(a, b, true);
  if (piece === 'b' || piece === 'q') for (const [a, b] of diagonal) step(a, b, true);
  if (piece === 'k') for (const [a, b] of [...straight, ...diagonal]) step(a, b, false);
  return out;
}

const DOT: CSSProperties = { backgroundImage: 'radial-gradient(circle, var(--c-accent) 24%, transparent 26%)' };
const RING: CSSProperties = { boxShadow: 'inset 0 0 0 4px var(--c-accent)' };

function Board(props: { fen: string; marks?: Record<string, CSSProperties>; children?: ReactNode }) {
  return (
    <div className="relative w-full max-w-[26rem] mx-auto aspect-square">
      <div className="rounded-control overflow-hidden shadow-2">
      <Chessboard
        options={{
          position: props.fen,
          allowDragging: false,
          allowDrawingArrows: false,
          showAnimations: false,
          darkSquareStyle: { backgroundColor: 'var(--c-sq-dark)' },
          lightSquareStyle: { backgroundColor: 'var(--c-sq-light)' },
          squareStyles: props.marks ?? {},
        }}
      />
      </div>
      {props.children}
    </div>
  );
}

/** One piece alone on the board, with a dot on every square it can move to. */
function PieceBoard({ piece, from, fenPiece }: { piece: Parameters<typeof reach>[0]; from: string; fenPiece: string }) {
  const file = FILES.indexOf(from[0]);
  const rank = Number(from[1]);
  const rows = Array.from({ length: 8 }, (_, i) => {
    const r = 8 - i;
    if (r !== rank) return '8';
    return `${file > 0 ? file : ''}${fenPiece}${7 - file > 0 ? 7 - file : ''}`;
  });
  const marks: Record<string, CSSProperties> = { [from]: RING };
  for (const sq of reach(piece, from)) marks[sq] = DOT;
  return <Board fen={`${rows.join('/')} w - - 0 1`} marks={marks} />;
}

const chip = (from: string, to: string, piece: string, it: string): Label =>
  ({ from, to, san: to, piece, score: 0, loss: 0, level: 'good', best: false, relation: 'target', word: { it, en: '' } }) as Label;

interface Step {
  chapter: Chapter;
  title: string;
  body: ReactNode;
  visual?: ReactNode;
}

/** The practice step: pick the move for the word the phrase needs. */
function TryIt({ language }: { language: Language }) {
  const [picked, setPicked] = useState<string | null>(null);
  const sample = language.id === 'it'
    ? { right: 'vorrei', wrongA: 'rifiuto', wrongB: 'treno', en: 'I would like', a: 'I refuse', b: 'train' }
    : language.id === 'es'
      ? { right: 'quisiera', wrongA: 'ayer', wrongB: 'tren', en: 'I would like', a: 'yesterday', b: 'train' }
      : language.id === 'fr'
        ? { right: 'voudrais', wrongA: 'hier', wrongB: 'gare', en: 'would like', a: 'yesterday', b: 'station' }
        : { right: 'möchte', wrongA: 'gestern', wrongB: 'Bahnhof', en: 'would like', a: 'yesterday', b: 'train station' };
  const labels = [
    chip('d2', 'd4', 'p', sample.right),
    chip('g1', 'f3', 'n', sample.right),
    chip('g2', 'g4', 'p', sample.wrongA),
    chip('f2', 'f3', 'p', sample.wrongB),
  ];
  const options = [
    { id: 'd4', text: `Pawn to d4 — ${sample.right}`, good: true, note: 'Right. A strong central move, and it carries the word the phrase needs.' },
    { id: 'Nf3', text: `Knight to f3 — ${sample.right}`, good: true, note: 'Right as well. Several sound moves carry a fitting word, so you choose between them by chess.' },
    { id: 'g4', text: `Pawn to g4 — ${sample.wrongA}`, good: false, note: `Not this one. “${sample.wrongA}” means “${sample.a}”, and g4 is a weak move. Wrong words sit on bad moves.` },
    { id: 'f3', text: `Pawn to f3 — ${sample.wrongB}`, good: false, note: `Not this one. “${sample.wrongB}” means “${sample.b}”, and f3 weakens your king.` },
  ];
  const chosen = options.find((o) => o.id === picked);
  return (
    <div className="flex flex-col gap-3">
      <Board fen={START}>
        <WordChips labels={labels} orientation="w" selected={null} />
      </Board>
      <div className="flex flex-col gap-1.5 text-sm">
        <p className="mb-1">
          The phrase needs the word for <strong>“{sample.en}”</strong>. Which move would you play?
        </p>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={cn(
              'min-h-10 rounded-control border px-3 py-2 text-left font-semibold cursor-pointer transition-colors duration-(--t-fast)',
              picked === o.id
                ? o.good
                  ? 'border-good bg-good-soft text-good'
                  : 'border-bad bg-bad-soft text-bad'
                : 'border-line bg-raised hover:bg-hover',
            )}
            onClick={() => setPicked(o.id)}
          >
            {o.text}
          </button>
        ))}
        {chosen && (
          <p className={cn('flex gap-2 mt-1', chosen.good ? 'text-good' : 'text-bad')} role="status">
            {chosen.good ? <Check size={16} className="shrink-0 mt-0.5" /> : <X size={16} className="shrink-0 mt-0.5" />}
            <span className="text-ink-2">{chosen.note}</span>
          </p>
        )}
      </div>
    </div>
  );
}

function steps(language: Language): Step[] {
  const L = language.name;
  return [
    {
      chapter: 'chess',
      title: 'The board and the goal',
      body: (
        <>
          <p>Chess is played by two sides, White and Black, on a board of 64 squares. White moves first, then the players take turns, one move each.</p>
          <p>Each square has a name: a letter for its column (a to h) and a number for its row (1 to 8). The white king starts on <strong>e1</strong>.</p>
          <p>The goal is <strong>checkmate</strong>: attacking the enemy king so that it cannot escape.</p>
        </>
      ),
      visual: <Board fen={START} marks={{ e1: RING }} />,
    },
    {
      chapter: 'chess',
      title: 'The pawn',
      body: (
        <>
          <p>Pawns move <strong>straight forward one square</strong>. On its very first move a pawn may go two.</p>
          <p>Pawns capture differently from how they move: <strong>one square diagonally forward</strong>.</p>
          <p>A pawn that reaches the far end of the board is promoted, almost always to a queen.</p>
        </>
      ),
      visual: <PieceBoard piece="p" from="d2" fenPiece="P" />,
    },
    {
      chapter: 'chess',
      title: 'The knight',
      body: (
        <>
          <p>The knight moves in an <strong>L shape</strong>: two squares one way, then one square sideways.</p>
          <p>It is the only piece that can jump over others.</p>
        </>
      ),
      visual: <PieceBoard piece="n" from="d4" fenPiece="N" />,
    },
    {
      chapter: 'chess',
      title: 'The bishop and the rook',
      body: (
        <>
          <p>The <strong>bishop</strong> (shown) moves any distance along <strong>diagonals</strong>, so it stays on one colour of square all game.</p>
          <p>The <strong>rook</strong> moves any distance in <strong>straight lines</strong>: along rows and columns.</p>
          <p>Neither can jump over a piece in the way.</p>
        </>
      ),
      visual: <PieceBoard piece="b" from="d4" fenPiece="B" />,
    },
    {
      chapter: 'chess',
      title: 'The queen and the king',
      body: (
        <>
          <p>The <strong>queen</strong> (shown) is the strongest piece: she moves like a rook and a bishop combined.</p>
          <p>The <strong>king</strong> moves one square in any direction. He is slow, but the whole game is about him.</p>
          <p>As a rough guide to value: pawn 1, knight 3, bishop 3, rook 5, queen 9.</p>
        </>
      ),
      visual: <PieceBoard piece="q" from="d4" fenPiece="Q" />,
    },
    {
      chapter: 'chess',
      title: 'Check and checkmate',
      body: (
        <>
          <p>When a king is attacked it is in <strong>check</strong>, and its side must deal with that at once: move the king, block the attack, or capture the attacker.</p>
          <p>If none of those is possible, it is <strong>checkmate</strong> and the game is over.</p>
          <p>Here the white rook attacks the black king along the top row. The king's own pawns block every escape square. Checkmate.</p>
        </>
      ),
      visual: <Board fen="R5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1" marks={{ a8: RING, g8: { boxShadow: 'inset 0 0 0 100px var(--c-bad-soft)' } }} />,
    },
    {
      chapter: 'language',
      title: 'You build a phrase, one word at a time',
      body: (
        <>
          <p>At the top of every game is a phrase in English and its {L} version, word by word.</p>
          <p>Green words are ones you have found. The pulsing <strong>?</strong> is the word you need next, with its meaning underneath.</p>
          <p>Each move you make places one word.</p>
        </>
      ),
      visual: (
        <SentenceStrip
          label={`Say this in ${L}`}
          english="I would like a ticket."
          words={[
            { text: language.id === 'it' ? 'vorrei' : language.id === 'es' ? 'quisiera' : language.id === 'fr' ? 'je voudrais' : 'ich möchte', gloss: 'I would like', state: 'correct' },
            { text: '?', gloss: 'a', state: 'next' },
            { text: ' ', state: 'empty' },
          ]}
        />
      ),
    },
    {
      chapter: 'language',
      title: 'The words sit on the moves',
      body: (
        <>
          <p>Each turn, some of your possible moves carry a word in {L}. The word appears on the square the piece would move to, with a small icon of the piece that carries it.</p>
          <p><strong>A few sound moves carry a word that fits</strong> the phrase. <strong>The bad moves carry words that do not.</strong></p>
          <p>So there are two ways to find the answer. If you know the word, you can rule out the bad moves. If you can see the best move, you have found the word. Try it:</p>
        </>
      ),
      visual: <TryIt language={language} />,
    },
    {
      chapter: 'language',
      title: 'After every move, an explanation',
      body: (
        <>
          <p>Once you move, the panel beside the board tells you:</p>
          <ul>
            <li>whether the word was right, close or wrong;</li>
            <li>how good the move was, from Best down to Blunder, and what the best move was;</li>
            <li>what kind of word it is, with a link to its dictionary page.</li>
          </ul>
          <p>You can take a move back with the <strong>Take back</strong> button or the left arrow key and try again. Finished phrases are kept in a list with an explanation of the grammar.</p>
        </>
      ),
    },
    {
      chapter: 'site',
      title: 'Two ways to play',
      body: (
        <>
          <p>
            <strong>Classic chess</strong> is a normal game against the bot. Play a strong move and you are offered the
            next word of your sentence: answer a quick question to claim it. Claimed words earn tokens, which buy a
            hint, a look at the position, or a softer reply from the bot.
          </p>
          <p>
            <strong>Word hunt</strong> is a practice mode that puts the words on the board every turn, as in the step
            you just tried. You find the move that carries the word the sentence needs.
          </p>
          <p>Classic chess is what the main buttons on the Play page start. Word hunt has its own card beside them.</p>
        </>
      ),
    },
    {
      chapter: 'site',
      title: 'Where everything lives',
      body: (
        <>
          <ul>
            <li><strong>Play</strong>: pick a subject such as Travel or Food and build its phrases against the bot.</li>
            <li><strong>Review</strong>: words come back after 1, 2, 4, 8 days so they stick. Missed words are saved with their position so you can try again.</li>
            <li><strong>Daily puzzle</strong>: one sentence a day that ends in checkmate.</li>
            <li><strong>Time trial</strong>: a race to build sentences against the clock.</li>
            <li><strong>Progress</strong>: what you have learned so far.</li>
          </ul>
          <p>The daily puzzle and time trial are Italian-only for now.</p>
        </>
      ),
    },
    {
      chapter: 'site',
      title: 'Settings',
      body: (
        <>
          <ul>
            <li><strong>Language</strong> and <strong>light or dark</strong> are in the sidebar (the top bar on a phone), on every page.</li>
            <li><strong>Settings</strong>, beside them, has which colour you play, animations and more.</li>
          </ul>
          <p>You can reopen this tutorial any time from the Play page.</p>
        </>
      ),
    },
  ];
}

/** A first-visit walkthrough in three optional chapters. */
export function Tutorial({ language, onDone }: Props) {
  const [chosen, setChosen] = useState<Record<Chapter, boolean>>({ chess: true, language: true, site: true });
  const [index, setIndex] = useState(-1);
  const all = useMemo(() => steps(language), [language]);
  const list = all.filter((s) => chosen[s.chapter]);

  if (index < 0) {
    const any = Object.values(chosen).some(Boolean);
    return (
      <Frame>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">What would you like to see?</h1>
          <p className="text-muted mt-1">Tick what is useful. You can skip ahead or leave at any point.</p>
        </div>
        <div className="flex flex-col gap-2">
          {CHAPTERS.map((c) => (
            <label
              key={c.id}
              className={cn(
                'flex items-start gap-3 rounded-card border p-4 cursor-pointer transition-colors duration-(--t-fast)',
                chosen[c.id] ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:bg-raised',
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={chosen[c.id]}
                onChange={(e) => setChosen({ ...chosen, [c.id]: e.target.checked })}
              />
              <span
                aria-hidden
                className={cn(
                  'size-5 mt-0.5 shrink-0 rounded-md border grid place-items-center',
                  chosen[c.id] ? 'bg-accent border-accent text-accent-ink' : 'border-line-strong',
                )}
              >
                {chosen[c.id] && <Check size={14} strokeWidth={3} />}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">
                  {c.title} <span className="text-muted font-normal text-sm">· {c.minutes}</span>
                </span>
                <span className="block text-sm text-muted">{c.blurb}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="lg" disabled={!any} onClick={() => setIndex(0)}>
            Start
          </Button>
          <Button size="lg" variant="ghost" onClick={onDone}>
            Skip and go to the games
          </Button>
        </div>
      </Frame>
    );
  }

  const step = list[index];
  const last = index === list.length - 1;
  const chapter = CHAPTERS.find((c) => c.id === step.chapter)!;

  return (
    <Frame wide>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <Eyebrow>
            {chapter.title} · step {index + 1} of {list.length}
          </Eyebrow>
          {!last && (
            <Button size="sm" variant="ghost" onClick={onDone}>
              Skip the rest
            </Button>
          )}
        </div>
        <ProgressBar value={(index + 1) / list.length} />
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.18 }}
          className={cn('grid gap-6 items-start', step.visual && 'md:grid-cols-2')}
        >
          <div className={cn('lc-prose', !step.visual && 'max-w-2xl')}>
            <h1 className="text-2xl font-bold tracking-tight">{step.title}</h1>
            {step.body}
          </div>
          {step.visual && <div className="min-w-0">{step.visual}</div>}
        </motion.div>
      </AnimatePresence>
      <div className="flex gap-2">
        <Button size="lg" icon={<ArrowLeft size={17} />} onClick={() => setIndex(index - 1)}>
          Back
        </Button>
        <Button variant="primary" size="lg" onClick={() => (last ? onDone() : setIndex(index + 1))}>
          {last ? 'Finish and start playing' : 'Next'}
          {!last && <ArrowRight size={17} />}
        </Button>
      </div>
    </Frame>
  );
}

/** The centred column the welcome and tutorial screens sit in. */
function Frame({ wide, children }: { wide?: boolean; children: ReactNode }) {
  return (
    <div className={cn('mx-auto w-full px-4 md:px-8 py-8 md:py-14 flex flex-col gap-6', wide ? 'max-w-5xl' : 'max-w-2xl')}>
      {children}
    </div>
  );
}

/** The first thing a new visitor sees. */
export function Welcome({
  language,
  onNew,
  onReturning,
  onPlacement,
}: {
  language: Language;
  onNew: () => void;
  onReturning: () => void;
  /** Take the short level check first. Offered only for a language with subjects at several levels. */
  onPlacement?: () => void;
}) {
  const choice =
    'text-left rounded-card border p-5 cursor-pointer transition-[transform,background-color,border-color] duration-(--t-base) hover:-translate-y-0.5 active:scale-[0.99]';
  return (
    <Frame>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="flex flex-col gap-6">
        <span className="size-14 rounded-card bg-accent text-accent-ink grid place-items-center text-3xl shadow-2" aria-hidden>
          ♞
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome to LanguageChess</h1>
          <p className="text-lg text-ink-2 mt-2">
            Learn {language.name} by playing chess. The moves on the board carry words, and finding a good move teaches
            you one.
          </p>
        </div>
        <div>
          <h2 className="font-semibold mb-2">Have you been here before?</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <button type="button" className={cn(choice, 'border-accent bg-accent-soft')} onClick={onNew}>
              <span className="block font-bold text-lg">No, I'm new</span>
              <span className="block text-sm text-ink-2 mt-1">
                Show me how it works. About four minutes, and you choose which parts to see.
              </span>
            </button>
            <button type="button" className={cn(choice, 'border-line bg-surface hover:bg-raised')} onClick={onReturning}>
              <span className="block font-bold text-lg">Yes, I've been before</span>
              <span className="block text-sm text-ink-2 mt-1">Take me straight to the games.</span>
            </button>
          </div>
        </div>
        {onPlacement && language.categories.some((c) => c.level && c.level !== 'A1') && (
          <p className="text-sm text-ink-2">
            Already know some {language.name}?{' '}
            <button type="button" className="font-semibold text-accent underline underline-offset-2 cursor-pointer" onClick={onPlacement}>
              Find your level first
            </button>{' '}
            (about two minutes).
          </p>
        )}
        <p className="text-sm text-muted">You don't need to know chess or any {language.name} to start.</p>
      </motion.div>
    </Frame>
  );
}
