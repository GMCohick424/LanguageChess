import { AnimatePresence, motion } from 'motion/react';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { cn } from './cn';

type Tone = 'neutral' | 'good' | 'bad';
interface Toast {
  id: number;
  text: string;
  tone: Tone;
}

const ToastContext = createContext<(text: string, tone?: Tone) => void>(() => {});

/** Show a short message at the bottom of the screen: `const toast = useToast(); toast('Saved')`. */
export const useToast = () => useContext(ToastContext);

const tones: Record<Tone, string> = {
  neutral: 'border-line',
  good: 'border-good text-good',
  bad: 'border-bad text-bad',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);
  const show = useCallback((text: string, tone: Tone = 'neutral') => {
    const id = next.current++;
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="lc !bg-transparent fixed z-[300] left-1/2 -translate-x-1/2 bottom-[max(5.5rem,env(safe-area-inset-bottom))] md:bottom-6 flex flex-col items-center gap-2 pointer-events-none" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={cn('px-4 h-10 grid place-items-center rounded-full bg-raised border shadow-2 text-sm font-semibold', tones[t.tone])}
            >
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
