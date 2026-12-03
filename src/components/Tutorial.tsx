import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Chessboard } from 'react-chessboard';
import type { Language } from '../data/languages';
import type { Label } from '../game/lesson';
import { SentenceBanner } from './SentenceBanner';
import { WordOverlay } from './WordOverlay';

interface Props {
  language: Language;
  onDone: () => void;
}

type Chapter = 'chess' | 'language' | 'site';

const CHAPTERS: { id: Chapter; title: string; blurb: string; minutes: string }[] = [
  { id: 'chess', title: 'How chess works', blurb: 'The board, how each piece moves, and how a game is won.', minutes: '2 min' },
  { id: 'language', title: 'How the language fits in', blurb: 'Where the words come from and how a move teaches you one.', minutes: '1 min' },
  { id: 'site', title: 'A tour of the site', blurb: 'What each part of the home page is for.', minutes: '1 min' },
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

const DOT: CSSProperties = { backgroundImage: 'radial-gradient(circle, var(--accent) 24%, transparent 26%)' };
const RING: CSSProperties = { boxShadow: 'inset 0 0 0 4px var(--accent)' };

function Board(props: { fen: string; marks?: Record<string, CSSProperties>; children?: ReactNode }) {
  return (
    <div className="tutorial-board">
      <Chessboard
        options={{
          position: props.fen,
          allowDragging: false,
          allowDrawingArrows: false,
          showAnimations: false,
          darkSquareStyle: { backgroundColor: 'var(--sq-dark)' },
          lightSquareStyle: { backgroundColor: 'var(--sq-light)' },
          squareStyles: props.marks ?? {},
        }}
      />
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
    <div className="tutorial-try">
      <Board fen={START}>
        <WordOverlay labels={labels} orientation="w" selected={null} />
      </Board>
      <div className="tutorial-choices">
        <p>
          The phrase needs the word for <strong>“{sample.en}”</strong>. Which move would you play?
        </p>
        {options.map((o) => (
          <button
            key={o.id}
            className={`choice ${picked === o.id ? (o.good ? 'good' : 'bad') : ''}`}
            onClick={() => setPicked(o.id)}
          >
            {o.text}
          </button>
        ))}
        {chosen && (
          <p className={`choice-note ${chosen.good ? 'good' : 'bad'}`} role="status">
            {chosen.good ? '✓ ' : '✗ '}
            {chosen.note}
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
      visual: <Board fen="R5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1" marks={{ a8: RING, g8: { background: 'var(--red-soft)' } }} />,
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
        <SentenceBanner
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
          <p>Once you move, a panel on the right tells you:</p>
          <ul>
            <li>whether the word was right, close or wrong;</li>
            <li>how good the move was, from Best down to Blunder, and what the best move was;</li>
            <li>what kind of word it is, with a link to its dictionary page.</li>
          </ul>
          <p>You can take a move back with the <strong>← Take back</strong> button or the left arrow key and try again. Finished phrases are kept in a list with an explanation of the grammar.</p>
        </>
      ),
    },
    {
      chapter: 'site',
      title: 'Learn phrases',
      body: (
        <>
          <p>The main game. Pick a subject such as Travel or Food, and build its phrases against the bot. Each subject shows how many phrases you have mastered.</p>
          <p>Italian also has grammar subjects (present, past, future and more), each with a memory tip.</p>
        </>
      ),
    },
    {
      chapter: 'site',
      title: 'Practise and other ways to play',
      body: (
        <>
          <ul>
            <li><strong>Review</strong> brings words back after 1, 2, 4, 8 days so they stick.</li>
            <li><strong>Mistake review</strong> lists every word you missed, with the position, so you can try it again.</li>
            <li><strong>Daily puzzle</strong> is one sentence a day that ends in checkmate.</li>
            <li><strong>Time trial</strong> is a race to build sentences against the clock.</li>
            <li><strong>Free build</strong> has no wrong answers: every word makes a correct sentence.</li>
          </ul>
          <p>The last three are Italian-only for now.</p>
        </>
      ),
    },
    {
      chapter: 'site',
      title: 'Settings',
      body: (
        <>
          <ul>
            <li><strong>Language</strong> and <strong>colour scheme</strong> are in the top bar, on every page.</li>
            <li><strong>Bot level</strong> (from New to chess up to Grandmaster) is at the top of the home page, and <strong>which colour you play</strong> is under ⚙ Settings in the top bar.</li>
            <li><strong>Study mode</strong> changes what the game leans on: <em>Balanced</em>, <em>Study {L}</em> (words stay hidden until you move) or <em>Study chess</em> (each move is explained as chess).</li>
          </ul>
          <p>You can reopen this tutorial any time from the home page.</p>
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
      <div className="tutorial">
        <h1>What would you like to see?</h1>
        <p className="muted">Tick what is useful. You can skip ahead or leave at any point.</p>
        <div className="chapter-list">
          {CHAPTERS.map((c) => (
            <label key={c.id} className={`chapter ${chosen[c.id] ? 'on' : ''}`}>
              <input
                type="checkbox"
                checked={chosen[c.id]}
                onChange={(e) => setChosen({ ...chosen, [c.id]: e.target.checked })}
              />
              <span>
                <span className="chapter-title">
                  {c.title} <span className="muted">· {c.minutes}</span>
                </span>
                <span className="muted">{c.blurb}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="tutorial-nav">
          <button className="primary big" disabled={!any} onClick={() => setIndex(0)}>
            Start
          </button>
          <button className="secondary" onClick={onDone}>
            Skip and go to the games
          </button>
        </div>
      </div>
    );
  }

  const step = list[index];
  const last = index === list.length - 1;
  const chapter = CHAPTERS.find((c) => c.id === step.chapter)!;

  return (
    <div className="tutorial">
      <div className="tutorial-progress">
        <span className="eyebrow">
          {chapter.title} · step {index + 1} of {list.length}
        </span>
        <span className="progress-track" aria-hidden>
          <span className="progress-fill" style={{ width: `${((index + 1) / list.length) * 100}%` }} />
        </span>
      </div>
      <div className={`tutorial-step ${step.visual ? '' : 'text-only'}`}>
        <div className="tutorial-text">
          <h1>{step.title}</h1>
          {step.body}
        </div>
        {step.visual && <div className="tutorial-visual">{step.visual}</div>}
      </div>
      <div className="tutorial-nav">
        <button className="secondary" onClick={() => setIndex(index - 1)}>
          ← Back
        </button>
        <button className="primary big" onClick={() => (last ? onDone() : setIndex(index + 1))}>
          {last ? 'Finish and start playing' : 'Next →'}
        </button>
        {!last && (
          <button className="link" onClick={onDone}>
            Skip the rest
          </button>
        )}
      </div>
    </div>
  );
}

/** The first thing a new visitor sees. */
export function Welcome({ language, onNew, onReturning }: { language: Language; onNew: () => void; onReturning: () => void }) {
  return (
    <div className="welcome">
      <div className="welcome-mark" aria-hidden>
        ♞
      </div>
      <h1>Welcome to LanguageChess</h1>
      <p className="welcome-pitch">
        Learn {language.name} by playing chess. The moves on the board carry words, and finding a good move teaches
        you one.
      </p>
      <h2>Have you been here before?</h2>
      <div className="welcome-choices">
        <button className="welcome-choice primary-choice" onClick={onNew}>
          <span className="welcome-choice-title">No, I'm new</span>
          <span>Show me how it works. About four minutes, and you choose which parts to see.</span>
        </button>
        <button className="welcome-choice" onClick={onReturning}>
          <span className="welcome-choice-title">Yes, I've been before</span>
          <span>Take me straight to the games.</span>
        </button>
      </div>
      <p className="muted">You don't need to know chess or any {language.name} to start.</p>
    </div>
  );
}
