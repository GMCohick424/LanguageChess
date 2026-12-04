import { motion } from 'motion/react';
import { cn } from '../../ui';
import { LEVELS, type Label, type Level } from './lesson';
import { PIECE_GLYPH } from '../../chess/pieces';

interface Props {
  labels: Label[];
  orientation: 'w' | 'b';
  /** Square of the piece the player has picked up, to highlight only its words. */
  selected: string | null;
  /** Dev: show pawns lost under each word. */
  showScores?: boolean;
  /** Dev: colour each chip by the kind of word it carries. */
  showKinds?: boolean;
  /** Dev: show each move's level. */
  showLevels?: boolean;
}

const KIND: Record<string, string> = {
  target: 'ring-2 ring-good',
  option: 'ring-2 ring-good',
  synonym: 'ring-2 ring-hint',
  antonym: 'ring-2 ring-bad',
  form: 'ring-2 ring-dev',
};

export const LEVEL_TEXT: Record<Level, string> = {
  brilliant: 'text-brilliant',
  great: 'text-hint',
  best: 'text-good',
  book: 'text-ink-2',
  excellent: 'text-good',
  good: 'text-good',
  inaccuracy: 'text-dev',
  mistake: 'text-bad',
  blunder: 'text-bad',
};

/**
 * Word chips drawn over the board. A chip belongs to one move, not one square:
 * it shows the moving piece, and two pieces heading for the same square get a chip each.
 */
export function WordChips({ labels, orientation, selected, showScores, showKinds, showLevels }: Props) {
  const bySquare = new Map<string, Label[]>();
  for (const l of labels) bySquare.set(l.to, [...(bySquare.get(l.to) ?? []), l]);
  let order = 0;

  return (
    <div className="absolute inset-0 pointer-events-none z-10" aria-hidden>
      {[...bySquare.entries()].map(([square, group]) => {
        const file = square.charCodeAt(0) - 97;
        const rank = Number(square[1]);
        const col = orientation === 'w' ? file : 7 - file;
        const row = orientation === 'w' ? 8 - rank : rank - 1;
        return (
          <div
            key={square}
            className={cn(
              'absolute size-[12.5%] flex flex-col gap-0.5 p-0.5',
              // Neighbouring columns sit at different heights so long words do not collide.
              col % 2 ? 'justify-start' : 'justify-end',
              col === 0 ? 'items-start' : col === 7 ? 'items-end' : 'items-center',
            )}
            style={{ left: `${col * 12.5}%`, top: `${row * 12.5}%` }}
          >
            {group.map((l) => (
              <motion.span
                key={l.from + l.to + (l.promotion ?? '')}
                initial={{ opacity: 0, scale: 0.6, y: 6 }}
                animate={{ opacity: selected && selected !== l.from ? 0.35 : 1, scale: selected === l.from ? 1.08 : 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 28, delay: Math.min(order++, 10) * 0.03 }}
                className={cn(
                  'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[clamp(0.62rem,1.25vw,0.8rem)] font-semibold leading-tight',
                  'bg-[#0c0e12]/92 text-white shadow-1 border border-white/15',
                  selected === l.from && 'border-accent',
                  showKinds && KIND[l.relation],
                )}
              >
                {showLevels && <span className={cn('font-mono text-[0.9em]', LEVEL_TEXT[l.level])}>{LEVELS[l.level].symbol}</span>}
                <span className="opacity-60 text-[0.95em]">{PIECE_GLYPH[l.piece]}</span>
                {l.word.it}
                {showScores && (
                  <span className="font-mono opacity-70">
                    {l.loss === 0 ? 'best' : l.loss > 5000 ? '−mate' : `−${(l.loss / 100).toFixed(1)}`}
                  </span>
                )}
              </motion.span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
