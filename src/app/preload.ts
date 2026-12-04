import { getEngine } from '../chess/stockfish';

/** The game screen's code, loaded on demand (and only once). */
export const loadGameScreen = () => import('../features/game/GameScreen').then((m) => ({ default: m.GameScreen }));

let warmed = false;

/**
 * Once Play has settled, fetch the game screen and start the chess engine in the background, so
 * the first game opens without a wait. Skipped when the browser asks to save data.
 */
export function warmUpGame() {
  if (warmed) return;
  warmed = true;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData) return;
  const run = () => {
    void loadGameScreen();
    try {
      getEngine();
    } catch {
      // The engine starts again when a game needs it.
    }
  };
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
  if (idle) idle(run, { timeout: 4000 });
  else setTimeout(run, 2000);
}
