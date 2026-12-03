import { Bot, User } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../../ui';
import { PIECE_GLYPH } from '../../chess/pieces';

interface Props {
  who: 'bot' | 'you';
  name: string;
  detail?: string;
  /** Pieces this side has taken, as piece letters. */
  taken: string[];
  /** Points ahead; shown only when positive. */
  lead: number;
  /** It is this side's turn. */
  active: boolean;
  thinking?: boolean;
  /** Pinned to the right: status text or a readout. */
  side?: ReactNode;
}

/** One side of the board: who it is, what they have taken, and whose turn it is. */
export function PlayerStrip({ who, name, detail, taken, lead, active, thinking, side }: Props) {
  return (
    <div className="flex items-center gap-2.5 h-10 px-1">
      <span
        className={cn(
          'size-8 shrink-0 rounded-control grid place-items-center border transition-colors duration-(--t-base)',
          active ? 'bg-accent-soft border-accent text-accent' : 'bg-raised border-line text-muted',
        )}
      >
        {who === 'bot' ? <Bot size={17} /> : <User size={17} />}
      </span>
      <div className="min-w-0 leading-tight">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold truncate">{name}</span>
          {detail && <span className="font-mono text-[0.7rem] text-muted">{detail}</span>}
          {thinking && (
            <span className="flex gap-0.5" aria-label="thinking">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="size-1 rounded-full bg-accent"
                  animate={{ opacity: [0.25, 1, 0.25] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 h-4 text-muted min-w-0">
          <span className="text-sm tracking-[-0.12em] leading-none truncate" aria-label={`Taken: ${taken.length} pieces`}>
            {taken.map((p) => PIECE_GLYPH[p]).join('')}
          </span>
          {lead > 0 && <span className="text-[0.7rem] font-semibold tabular-nums">+{lead}</span>}
        </div>
      </div>
      {side && <div className="ml-auto min-w-0 text-right">{side}</div>}
    </div>
  );
}
