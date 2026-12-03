import { Chess } from 'chess.js';
import { Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { getLanguage } from '../../content/languages';
import { clearMistakes, loadMistakes, removeMistake, type Mistake } from '../../storage/mistakes';
import { Button, Card, IconButton } from '../../ui';
import { DictionaryLink } from '../game/MoveCard';

interface Props {
  /** Only this language's mistakes are listed. */
  language: string;
  onReplay: (m: Mistake) => void;
}

/** Squares of a move written in SAN, played from a position — for drawing arrows. */
function squares(fen: string, san: string): { from: string; to: string } | null {
  try {
    const m = new Chess(fen).move(san);
    return { from: m.from, to: m.to };
  } catch {
    return null;
  }
}

const Dot = ({ className }: { className: string }) => <span className={`inline-block size-2 rounded-full ${className}`} />;

function MistakeCard({ m, onReplay, onRemove }: { m: Mistake; onReplay: () => void; onRemove: () => void }) {
  const language = getLanguage(m.language);
  const phrase = language.categories.flatMap((c) => c.phrases).find((p) => p.id === m.phraseId);
  const best = squares(m.fen, m.bestSan);
  const played = squares(m.fen, m.playedSan);
  const side = m.fen.split(' ')[1] === 'b' ? 'black' : 'white';

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="rounded-card border border-line bg-surface p-4 flex flex-col sm:flex-row gap-4 list-none"
    >
      <div className="w-full max-w-56 sm:w-44 shrink-0 self-center sm:self-start rounded-control overflow-hidden">
        <Chessboard
          options={{
            position: m.fen,
            boardOrientation: side,
            allowDragging: false,
            allowDrawingArrows: false,
            showAnimations: false,
            showNotation: false,
            darkSquareStyle: { backgroundColor: 'var(--c-sq-dark)' },
            lightSquareStyle: { backgroundColor: 'var(--c-sq-light)' },
            arrows: [
              ...(played ? [{ startSquare: played.from, endSquare: played.to, color: 'var(--c-bad)' }] : []),
              ...(best ? [{ startSquare: best.from, endSquare: best.to, color: 'var(--c-good)' }] : []),
            ],
          }}
        />
      </div>
      <div className="min-w-0 flex-1 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-lg font-bold leading-tight">
              {m.word.it} <span className="text-sm font-medium text-muted">— “{m.word.en}”</span>
            </div>
            <DictionaryLink word={m.word.it} language={language} />
          </div>
          <span className="text-xs text-faint font-mono shrink-0">{m.date}</span>
        </div>
        {phrase && (
          <p className="text-sm text-muted">
            in “{phrase.it}” ({phrase.en.replace('___', '…')})
          </p>
        )}
        <dl className="text-sm grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="text-muted flex items-center gap-1.5">
            <Dot className="bg-bad" /> You played
          </dt>
          <dd>
            <span className="font-mono">{m.playedSan}</span>
            {m.playedWord ? ` — ${m.playedWord.it} (“${m.playedWord.en}”)` : ' — a move with no word'}
          </dd>
          <dt className="text-muted flex items-center gap-1.5">
            <Dot className="bg-good" /> Best move
          </dt>
          <dd className="font-mono">{m.bestSan}</dd>
        </dl>
        <div className="flex items-center gap-2 mt-auto pt-1">
          <Button variant="primary" size="sm" onClick={onReplay} disabled={!phrase}>
            Try this position again
          </Button>
          <IconButton label="Remove from the list" size="sm" onClick={onRemove}>
            <Trash2 size={15} />
          </IconButton>
        </div>
      </div>
    </motion.li>
  );
}

/** Every word that was missed, with the position it happened in. */
export function Mistakes({ language, onReplay }: Props) {
  const [all, setAll] = useState(loadMistakes);
  const [confirming, setConfirming] = useState(false);
  const mine = all.filter((m) => m.language === language);

  if (mine.length === 0)
    return (
      <Card className="text-sm text-muted border-dashed">
        Nothing here yet. When you miss a word in Word hunt, the position is saved here so you can try it again.
      </Card>
    );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">Newest first. The list keeps your last 100.</p>
        {confirming ? (
          <span className="flex items-center gap-2 text-sm">
            Clear all?
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                clearMistakes();
                setAll([]);
              }}
            >
              Yes, clear
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
              Keep
            </Button>
          </span>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
            Clear all
          </Button>
        )}
      </div>
      <ul className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {mine.map((m) => (
            <MistakeCard
              key={m.id}
              m={m}
              onReplay={() => onReplay(m)}
              onRemove={() => {
                removeMistake(m.id);
                setAll(loadMistakes());
              }}
            />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
