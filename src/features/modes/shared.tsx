import { Check, Copy, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Chessboard } from 'react-chessboard';
import { PIECE_GLYPH } from '../../chess/pieces';
import { type Branch } from '../../content/italian/story';
import { Button, Eyebrow, cn } from '../../ui';
import { useNarrow } from '../../ui/useNarrow';
import { moveLevel, type Label } from '../game/lesson';
import { type BannerWord } from '../game/SentenceStrip';
import { speak } from '../game/speech';
import { WordChips } from '../game/WordChips';
import { challengeHash, type Challenge } from './daily';
import { useStory, type BuiltSentence } from './useStory';

export type Story = ReturnType<typeof useStory>;

/** The address of this site with a challenge attached. */
export const linkTo = (c: Challenge) => `${window.location.origin}${window.location.pathname}${challengeHash(c)}`;

/** Hands text to the phone's share sheet where there is one, otherwise copies it. */
export function ShareButton({ label, text, primary, block }: { label: string; text: () => string; primary?: boolean; block?: boolean }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const share = async () => {
    const value = text();
    try {
      if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
        await navigator.share({ text: value });
        return;
      }
      await navigator.clipboard.writeText(value);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2500);
  };
  return (
    <Button
      variant={primary ? 'primary' : 'secondary'}
      block={block}
      icon={state === 'copied' ? <Check size={16} /> : <Copy size={16} />}
      onClick={share}
    >
      {state === 'copied' ? 'Copied — paste it anywhere' : state === 'failed' ? 'Could not copy' : label}
    </Button>
  );
}

/** The frame the quick modes share with the game: the board column, and a panel beside or under it. */
export function ModeLayout({ strip, board, children }: { strip: ReactNode; board: ReactNode; children: ReactNode }) {
  return (
    <div
      className="mx-auto max-w-[1240px] px-3 lg:px-6 py-3 lg:py-5 grid gap-4 lg:gap-6 lg:grid-cols-[minmax(300px,calc(100dvh-var(--chrome)))_minmax(320px,420px)] lg:justify-center lg:items-start"
      style={{ '--chrome': '14rem' } as CSSProperties}
    >
      <div className="min-w-0 mx-auto w-full max-lg:max-w-[max(300px,min(100%,calc(100dvh-var(--chrome))))] flex flex-col gap-2">
        {strip}
        {board}
      </div>
      <aside className="min-w-0 flex flex-col gap-3">{children}</aside>
    </div>
  );
}

/** A titled block in a quick mode's side panel. */
export function Panel({ title, tone, children }: { title?: string; tone?: 'good' | 'bad'; children: ReactNode }) {
  return (
    <section
      className={cn(
        'rounded-card border bg-surface p-4 flex flex-col gap-2 text-sm',
        tone === 'good' ? 'border-good/50' : tone === 'bad' ? 'border-bad/50' : 'border-line',
      )}
    >
      {title && <Eyebrow>{title}</Eyebrow>}
      {children}
    </section>
  );
}

/** The board for the quick modes: only moves that carry words can be played. */
export function StoryBoard({ g, overlay, foot }: { g: Story; overlay?: ReactNode; foot?: ReactNode }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const narrow = useNarrow();

  useEffect(() => {
    if (g.refused === 0) return;
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 1600);
    return () => clearTimeout(t);
  }, [g.refused]);

  const labels: Label[] = useMemo(
    () => g.options.map((o) => ({ ...o, word: { it: o.branch.it, en: o.branch.en }, relation: 'option' as const, level: moveLevel(o.loss, { best: o.rank === 1 }), best: o.rank === 1 })),
    [g.options],
  );
  // Only squares that a word-carrying move can reach are offered.
  const targets = selected ? g.options.filter((o) => o.from === selected).map((o) => o.to) : [];
  const movable = new Set(g.options.map((o) => o.from));

  const onSquare = (square: string | null) => {
    if (!square || g.phase !== 'player') return;
    if (selected && selected !== square && targets.includes(square)) {
      g.playerMove(selected, square);
      setSelected(null);
    } else if (movable.has(square)) setSelected(square === selected ? null : square);
    else {
      if (g.isOwnPiece(square)) g.playerMove(square, square); // refused: flashes the reminder
      setSelected(null);
    }
  };

  const squareStyles: Record<string, CSSProperties> = {};
  if (g.lastMove) {
    squareStyles[g.lastMove.from] = { boxShadow: 'inset 0 0 0 100px var(--c-sq-last)' };
    squareStyles[g.lastMove.to] = { boxShadow: 'inset 0 0 0 100px var(--c-sq-last)' };
  }
  for (const o of g.options) squareStyles[o.to] = { ...squareStyles[o.to], outline: '3px solid var(--c-accent)', outlineOffset: '-3px' };
  if (selected) {
    squareStyles[selected] = { ...squareStyles[selected], boxShadow: 'inset 0 0 0 100px var(--c-sq-selected)' };
    for (const t of targets) {
      squareStyles[t] = {
        ...squareStyles[t],
        backgroundImage: 'radial-gradient(circle, rgba(12,14,18,.34) 22%, transparent 24%)',
      };
    }
  }

  const status = flash
    ? 'Only moves that carry words can be played here.'
    : g.phase === 'bot'
      ? 'The bot is replying…'
      : g.phase === 'loading'
        ? 'Finding the best moves…'
        : g.phase === 'player'
          ? 'Your move — pick a word.'
          : '';

  return (
    <>
      <div className="relative aspect-square w-full rounded-control">
        <div className="rounded-control overflow-hidden shadow-2">
          <Chessboard
            options={{
              position: g.fen,
              boardOrientation: 'white',
              allowDragging: g.phase === 'player',
              allowDrawingArrows: false,
              animationDurationInMs: 150,
              darkSquareStyle: { backgroundColor: 'var(--c-sq-dark)' },
              lightSquareStyle: { backgroundColor: 'var(--c-sq-light)' },
              squareStyles,
              onPieceDrop: ({ sourceSquare, targetSquare }) => {
                setSelected(null);
                return targetSquare ? g.playerMove(sourceSquare, targetSquare) : false;
              },
              onSquareClick: ({ square }) => onSquare(square),
            }}
          />
        </div>
        {!narrow && <WordChips key={g.fen} labels={labels} orientation="w" selected={selected} />}
        {overlay}
      </div>
      <div className="flex items-center justify-between gap-3 min-h-9 px-1">
        <div role="status" className={cn('text-sm font-semibold', flash ? 'text-bad' : 'text-muted')}>
          {status}
        </div>
        {foot}
      </div>
      {narrow && g.options.length > 0 && <OptionList options={g.options} onPlay={(o) => g.playerMove(o.from, o.to)} />}
    </>
  );
}

/** On a phone: the pieces on offer as a list to tap, since they do not fit on the squares. */
export function OptionList(props: {
  options: { san: string; piece: string; from: string; to: string; branch: { it: string } }[];
  onPlay: (o: { from: string; to: string }) => void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-1.5 list-none">
      {props.options.map((o) => (
        <li key={o.san}>
          <button
            type="button"
            onClick={() => props.onPlay(o)}
            className="w-full min-h-12 rounded-control border border-line bg-surface px-3 py-2 text-left cursor-pointer hover:bg-hover active:scale-[0.98] transition-[background-color,transform] duration-(--t-fast)"
          >
            <span className="block font-semibold leading-tight">{o.branch.it}</span>
            <span className="block font-mono text-xs text-muted">
              {PIECE_GLYPH[o.piece]} {o.san}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The sentences built so far, newest first, each with its pieces explained. */
export function BuiltList({ built, title }: { built: BuiltSentence[]; title: string }) {
  if (built.length === 0) return null;
  return (
    <section className="flex flex-col gap-2">
      <Eyebrow>
        {title} ({built.length})
      </Eyebrow>
      {[...built].reverse().map((s, i) => (
        <details key={built.length - i} className="group rounded-card border border-line bg-surface p-4" open={i === 0}>
          <summary className="cursor-pointer list-none">
            <span className="block font-semibold leading-snug">{s.it}</span>
            <span className="block text-sm text-muted mt-0.5">{s.en}</span>
          </summary>
          <div className="mt-3 flex flex-col gap-2">
            <Pieces pieces={s.pieces} />
            <div className="flex items-center justify-between gap-2">
              <Button size="sm" variant="ghost" icon={<Volume2 size={15} />} onClick={() => speak(s.it)}>
                Hear it
              </Button>
              <span className="text-xs text-muted">{s.theme}</span>
            </div>
          </div>
        </details>
      ))}
    </section>
  );
}

/** Each piece of a sentence: the Italian, its meaning, and the note on its grammar. */
export function Pieces({ pieces }: { pieces: Branch[] }) {
  return (
    <ul className="flex flex-col gap-1.5 list-none text-sm">
      {pieces.map((p, i) => (
        <li key={i} className="border-l-2 border-line-strong pl-3">
          <span className="font-semibold">{p.it}</span> <span className="text-ink-2">— “{p.en}”.</span>{' '}
          <span className="text-muted">{p.info}</span>
        </li>
      ))}
    </ul>
  );
}

/** The pieces placed so far, plus a marker for the next one, for the large banner. */
export function storyBanner(path: readonly { it: string; en: string }[], waiting = true): BannerWord[] {
  const words: BannerWord[] = path.map((p, i) => ({
    text: i === 0 ? p.it[0].toUpperCase() + p.it.slice(1) : p.it,
    gloss: p.en,
    state: 'correct',
  }));
  if (waiting && words.length > 0) words.push({ text: '?', state: 'next' });
  return words;
}
