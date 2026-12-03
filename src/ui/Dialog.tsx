import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { IconButton } from './Button';
import { cn } from './cn';

/** Escape closes; focus moves in on open and back to where it was on close. */
function useOverlay(open: boolean, onClose: () => void) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    panel.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  return panel;
}

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Shown under the scrolling body, for the main actions. */
  footer?: ReactNode;
  width?: 'sm' | 'md' | 'lg';
}

const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };

/** A centred dialog over a dimmed page. */
export function Dialog({ open, onClose, title, children, footer, width = 'md' }: DialogProps) {
  const panel = useOverlay(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="lc fixed inset-0 z-[200] grid place-items-center p-4 bg-scrim !bg-scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn(
              'w-full max-h-[min(86vh,820px)] flex flex-col rounded-sheet bg-surface border border-line shadow-2 outline-none',
              widths[width],
            )}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          >
            <header className="flex items-center justify-between gap-3 pl-6 pr-3 h-14 border-b border-line shrink-0">
              <h2 className="text-lg font-bold">{title}</h2>
              <IconButton label="Close" onClick={onClose}>
                <X size={18} />
              </IconButton>
            </header>
            <div className="p-6 overflow-y-auto">{children}</div>
            {footer && <footer className="flex justify-end gap-2 px-6 py-4 border-t border-line shrink-0">{footer}</footer>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface SheetProps {
  open: boolean;
  /** Omit for a sheet that must be answered (no scrim click, no Escape). */
  onClose?: () => void;
  /** What the sheet is about, for screen readers. */
  label: string;
  /** Colours the sheet: a right answer, a wrong one, or neutral. */
  tone?: 'neutral' | 'good' | 'bad';
  /** "container": slides up inside the nearest positioned parent (the board). "page": from the bottom of the window. */
  within?: 'container' | 'page';
  children: ReactNode;
}

const sheetTones = {
  neutral: 'bg-surface border-line',
  good: 'bg-surface border-good',
  bad: 'bg-surface border-bad',
};

/** A panel that springs up from the bottom: questions, results, game over. */
export function Sheet({ open, onClose, label, tone = 'neutral', within = 'page', children }: SheetProps) {
  const panel = useOverlay(open, onClose ?? (() => {}));
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={cn(
            'lc z-[150] flex items-end justify-center !bg-scrim',
            within === 'page' ? 'fixed inset-0' : 'absolute inset-0 rounded-[inherit] overflow-hidden p-2 sm:p-3',
          )}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
        >
          <motion.div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={cn(
              'w-full max-w-xl max-h-full overflow-y-auto border p-5 shadow-2 outline-none',
              // On the page it is a sheet joined to the bottom edge; over the board it is a
              // card that floats clear of the board's edges, so nothing looks cut off.
              within === 'page'
                ? 'rounded-t-sheet border-b-0 pb-[max(1.25rem,env(safe-area-inset-bottom))]'
                : 'rounded-sheet',
              sheetTones[tone],
            )}
            initial={{ y: within === 'page' ? '100%' : '115%' }}
            animate={{ y: 0 }}
            exit={{ y: within === 'page' ? '100%' : '115%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
