/** Thin promise wrapper around the Stockfish WASM worker (UCI over postMessage). */

export interface EngineLine {
  /** Move in UCI form, e.g. "e2e4" or "e7e8q". */
  uci: string;
  /** The engine's expected continuation, starting with this move. */
  pv: string[];
  scoreCp: number | null;
  mate: number | null;
}

type LineHandler = (line: string) => void;

export class StockfishEngine {
  private worker: Worker;
  private handlers = new Set<LineHandler>();
  private chain: Promise<unknown> = Promise.resolve();
  private ready: Promise<void>;

  constructor(url: string) {
    this.worker = new Worker(url);
    this.worker.onmessage = (e: MessageEvent) => {
      const text = typeof e.data === 'string' ? e.data : String(e.data);
      for (const line of text.split('\n')) {
        for (const h of [...this.handlers]) h(line);
      }
    };
    this.ready = this.run(['uci'], (l) => l === 'uciok')
      .then(() => this.run(['isready'], (l) => l === 'readyok'))
      .then(() => undefined);
  }

  /** Send commands, resolve when `done` matches a line. */
  private run(commands: string[], done: (line: string) => boolean, onLine?: LineHandler): Promise<string> {
    return new Promise((resolve, reject) => {
      const handler: LineHandler = (line) => {
        onLine?.(line);
        if (done(line)) {
          this.handlers.delete(handler);
          resolve(line);
        }
      };
      this.handlers.add(handler);
      this.worker.onerror = (e) => {
        this.handlers.delete(handler);
        reject(new Error(e.message || 'Chess engine failed to load'));
      };
      for (const c of commands) this.worker.postMessage(c);
    });
  }

  /** Searches run one at a time so their output never interleaves. */
  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const result = this.chain.then(() => this.ready).then(job);
    this.chain = result.catch(() => undefined);
    return result;
  }

  /** Top `multiPv` moves at full strength, strongest first. */
  analyse(fen: string, multiPv: number, depth: number, fresh = false): Promise<EngineLine[]> {
    return this.enqueue(async () => {
      const lines = new Map<number, EngineLine>();
      await this.run(
        [
          // Forgetting earlier searches makes the result depend on the position alone.
          ...(fresh ? ['ucinewgame'] : []),
          'setoption name UCI_LimitStrength value false',
          'setoption name Skill Level value 20',
          `setoption name MultiPV value ${multiPv}`,
          `position fen ${fen}`,
          `go depth ${depth}`,
        ],
        (l) => l.startsWith('bestmove'),
        (l) => {
          if (!l.startsWith('info') || !l.includes(' pv ')) return;
          const idx = /\bmultipv (\d+)/.exec(l);
          const pv = / pv (.+)$/.exec(l);
          if (!idx || !pv) return;
          const cp = /\bscore cp (-?\d+)/.exec(l);
          const mate = /\bscore mate (-?\d+)/.exec(l);
          lines.set(Number(idx[1]), {
            uci: pv[1].split(' ')[0],
            pv: pv[1].trim().split(/\s+/),
            scoreCp: cp ? Number(cp[1]) : null,
            mate: mate ? Number(mate[1]) : null,
          });
        },
      );
      return [...lines.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);
    });
  }

  /** One move for the opponent at a limited strength. Null if there is no legal move. */
  botMove(fen: string, skillLevel: number, depth: number, fresh = false): Promise<string | null> {
    return this.enqueue(async () => {
      const line = await this.run(
        [
          ...(fresh ? ['ucinewgame'] : []),
          'setoption name UCI_LimitStrength value false',
          `setoption name Skill Level value ${skillLevel}`,
          'setoption name MultiPV value 1',
          `position fen ${fen}`,
          `go depth ${depth}`,
        ],
        (l) => l.startsWith('bestmove'),
      );
      const move = line.split(' ')[1];
      return !move || move === '(none)' ? null : move;
    });
  }

  /**
   * One move for the opponent at a target rating.
   * - 1320 and up: Stockfish's own strength limit (UCI_LimitStrength / UCI_Elo).
   * - below 1320: the weakest setting, with random moves mixed in more often the lower the rating.
   * - `full` and up: no limit at all.
   */
  async botMoveElo(fen: string, elo: number, full: number, fresh = false): Promise<string | null> {
    if (elo < UCI_ELO_MIN) {
      if (Math.random() < slipChance(elo)) {
        const lines = await this.analyse(fen, 120, 2, fresh);
        if (lines.length > 0) return lines[Math.floor(Math.random() * lines.length)].uci;
      }
      return this.botMove(fen, 0, 1, fresh);
    }
    if (elo >= full) return this.botMove(fen, 20, 14, fresh);
    return this.enqueue(async () => {
      const line = await this.run(
        [
          ...(fresh ? ['ucinewgame'] : []),
          'setoption name MultiPV value 1',
          'setoption name UCI_LimitStrength value true',
          `setoption name UCI_Elo value ${Math.min(UCI_ELO_MAX, Math.round(elo))}`,
          `position fen ${fen}`,
          // The limit is calibrated on thinking time, not depth, so the search is timed.
          'go movetime 400',
        ],
        (l) => l.startsWith('bestmove'),
      );
      const move = line.split(' ')[1];
      return !move || move === '(none)' ? null : move;
    });
  }
}

/** Stockfish's own rating limit covers this range (UCI_Elo). */
const UCI_ELO_MIN = 1320;
const UCI_ELO_MAX = 3190;

/**
 * Below the engine's own floor the bot is weakened by hand: its weakest setting, plus a chance
 * of playing a move picked at random. This share is a rule of thumb, not a calibration.
 */
export function slipChance(elo: number): number {
  return Math.max(0, Math.min(0.5, (UCI_ELO_MIN - elo) / 2000));
}

let shared: StockfishEngine | null = null;

export function getEngine(): StockfishEngine {
  shared ??= new StockfishEngine(`${import.meta.env.BASE_URL}stockfish/stockfish-19-lite-single.js`);
  return shared;
}
