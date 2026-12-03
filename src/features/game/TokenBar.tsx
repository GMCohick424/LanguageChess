import { Coins, Eye, Feather, Lightbulb } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { IconButton, Tooltip } from '../../ui';

interface Help {
  cost: number;
  disabled: boolean;
  onUse: () => void;
}

interface Props {
  tokens: number;
  hint: Help;
  peek: Help;
  soft: Help;
  /** Lines shown under the bar: what a peek found, or what the bot will do next. */
  notes: ReactNode[];
}

/** Classic play: the tokens you hold and the help they buy. */
export function TokenBar({ tokens, hint, peek, soft, notes }: Props) {
  const help = [
    { ...hint, name: 'Hint', tip: 'Show a strong move', icon: <Lightbulb size={18} /> },
    { ...peek, name: 'Peek', tip: 'Who is ahead, and what the bot threatens', icon: <Eye size={18} /> },
    { ...soft, name: 'Soft reply', tip: "The bot's next reply is a weaker move", icon: <Feather size={18} /> },
  ];
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 rounded-card border border-line bg-surface px-3 py-2">
        <Tooltip text="Claim words to earn tokens. Rebuilding a sentence earns two.">
          <span className="flex items-center gap-2 pr-2" tabIndex={0}>
            <span className="size-8 rounded-full bg-accent-soft text-accent grid place-items-center">
              <Coins size={17} />
            </span>
            <span className="relative h-6 min-w-5 overflow-hidden font-mono text-lg font-bold tabular-nums">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={tokens}
                  className="block leading-6"
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                >
                  {tokens}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="text-sm text-muted max-sm:hidden">{tokens === 1 ? 'token' : 'tokens'}</span>
          </span>
        </Tooltip>
        <div className="ml-auto flex items-center gap-2.5">
          {help.map((h) => (
            <Tooltip key={h.name} text={`${h.tip} · costs ${h.cost}`}>
              <IconButton label={`${h.name} (costs ${h.cost})`} title="" variant="secondary" badge={h.cost} disabled={h.disabled} onClick={h.onUse}>
                {h.icon}
              </IconButton>
            </Tooltip>
          ))}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {notes.filter(Boolean).map((note, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden rounded-control bg-hint-soft text-sm text-ink-2 px-3"
          >
            <span className="block py-2">{note}</span>
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}
