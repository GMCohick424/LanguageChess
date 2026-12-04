import { Crown, Equal, Flag, Undo2 } from 'lucide-react';
import type { GameResult } from '../../chess/session';
import { Button, cn } from '../../ui';

/** What the sheet over the board says when a game ends: the result and where to go next. */
export function GameOver({
  result,
  built,
  onFinish,
  onUndo,
  onHome,
}: {
  result: GameResult;
  /** Sentences finished this game. */
  built: number;
  onFinish: () => void;
  /** Take the last move back; left out when there is nothing to take back. */
  onUndo?: () => void;
  onHome: () => void;
}) {
  const drawn = isDraw(result);
  return (
    <>
      <div className="flex items-start gap-3.5">
        <span
          className={cn(
            'size-12 shrink-0 rounded-full grid place-items-center',
            result.won ? 'bg-good-soft text-good' : drawn ? 'bg-raised text-ink-2' : 'bg-bad-soft text-bad',
          )}
        >
          {result.won ? <Crown size={24} /> : drawn ? <Equal size={24} /> : <Flag size={24} />}
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold leading-tight">{result.title}</h2>
          <p className="text-ink-2 mt-0.5">{result.detail}</p>
          <p className="text-sm text-muted mt-1">
            You built {built} {built === 1 ? 'phrase' : 'phrases'} this game.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-2 mt-4">
        <Button variant="primary" size="lg" block autoFocus onClick={onFinish}>
          See what you learned
        </Button>
        <div className="flex gap-2">
          {onUndo && (
            <Button block icon={<Undo2 size={16} />} onClick={onUndo}>
              Take back
            </Button>
          )}
          <Button variant="ghost" block onClick={onHome}>
            Back to Play
          </Button>
        </div>
      </div>
    </>
  );
}

export const isDraw = (result: GameResult | null) => result?.title === 'Draw';
