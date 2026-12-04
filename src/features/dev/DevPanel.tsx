import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Button, Switch, cn } from '../../ui';
import { DevGroup, DevSlider as Slider, KIND_NAME, KIND_TEXT, devInput, devTable } from './bits';
import type { EloEstimate } from '../../chess/elo';
import { LEVELS, type Label, type Level } from '../game/lesson';
import { defaultDev, type DevConfig } from '../../storage/devConfig';

interface Props {
  dev: DevConfig;
  onChange: (patch: Partial<DevConfig>) => void;
  labels: Label[];
  canReroll: boolean;
  onReroll: () => void;
  onLoadFen: (fen: string) => boolean;
  fen: string;
  showLevels: boolean;
  onShowLevels: (on: boolean) => void;
  /** Rating estimate from this game's moves; null before the first move. */
  elo: EloEstimate | null;
}

const pawns = (cp: number) => `${(cp / 100).toFixed(2)} pawns`;

/** Mate scores are stored as huge numbers; show them as words instead. */
const lossLabel = (loss: number) => (loss > 5000 ? 'misses mate' : `−${(loss / 100).toFixed(2)}`);

export function DevPanel({
  dev,
  onChange,
  labels,
  canReroll,
  onReroll,
  onLoadFen,
  fen,
  showLevels,
  onShowLevels,
  elo,
}: Props) {
  const [fenText, setFenText] = useState('');
  const [fenError, setFenError] = useState(false);
  const sorted = [...labels].sort((a, b) => a.loss - b.loss);

  return (
    <details className="group rounded-card border border-dev/40 bg-surface">
      <summary className="list-none cursor-pointer flex items-center justify-between gap-2 px-4 h-11 text-sm font-semibold text-dev">
        Dev panel
        <ChevronDown size={16} className="transition-transform duration-(--t-base) group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-4 flex flex-col gap-4">

      <DevGroup title="Elo estimate (experimental)">
        {elo ? (
          <>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono">{elo.elo}</span>
              <span className="text-xs text-muted">
                likely {elo.low}–{elo.high} · {elo.moves} {elo.moves === 1 ? 'move' : 'moves'}
                {elo.provisional ? ' · provisional' : ''}
              </span>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm [&_dt]:text-muted">
              <dt>Accuracy</dt>
              <dd>{elo.accuracy.toFixed(1)}%</dd>
              <dt>Errors</dt>
              <dd>
                {elo.errorRate.toFixed(2)} per move (inaccuracy ½, mistake 1, blunder 2)
              </dd>
              <dt>Counted</dt>
              <dd>{elo.counted} moves (a book move counts as a quarter)</dd>
              <dt>Average loss</dt>
              <dd>{(elo.acpl / 100).toFixed(2)} pawns per move</dd>
              <dt>Moves</dt>
              <dd>
                {(Object.keys(LEVELS) as Level[])
                  .filter((l) => elo.levels[l])
                  .map((l) => `${elo.levels[l]} ${LEVELS[l].name.toLowerCase()}`)
                  .join(', ')}
              </dd>
            </dl>
          </>
        ) : (
          <span className="text-sm text-muted">Play a move to start the estimate.</span>
        )}
        <span className="text-xs text-muted">
          A rough guide only. It comes from how far each of your moves fell behind the engine's best, with one move
          capped at five pawns. The words on the board help you find good moves, so it will read higher than your
          real rating, and it means little before about eight moves.
        </span>
      </DevGroup>

      <DevGroup title="Words on the board">
        <Slider
          label="Moves that carry a word"
          help="More means more of the legal moves are simulated, down to the very worst."
          value={dev.maxLabels}
          min={2}
          max={30}
          disabled={dev.allMoves}
          onChange={(maxLabels) => onChange({ maxLabels })}
        />
        <Switch checked={dev.allMoves} onChange={(on) => {
              onChange({ allMoves: on });
              // Deal again straight away so the change is visible on this turn.
              setTimeout(onReroll, 0);
            }}>
          Put a word on every possible move (crowded; for testing)
        </Switch>
        <Slider
          label="Sound moves that carry a fitting word"
          help="The best move plus this many minus one other good moves. With 1, only the best move is right."
          value={dev.validMoves}
          min={1}
          max={6}
          disabled={dev.allMoves}
          onChange={(validMoves) => onChange({ validMoves })}
        />
        <Slider
          label="Good-move margin"
          help="Moves this close to the best can carry a close word and count as found."
          value={dev.goodLoss}
          min={0}
          max={150}
          step={5}
          format={pawns}
          onChange={(goodLoss) => onChange({ goodLoss })}
        />
        <Slider
          label="Weak-move margin"
          help="Moves at least this much worse can carry the opposite word."
          value={dev.weakLoss}
          min={20}
          max={400}
          step={10}
          format={pawns}
          onChange={(weakLoss) => onChange({ weakLoss })}
        />
        <Slider
          label="Engine depth"
          help="How far ahead moves are judged. Higher is more accurate and slower."
          value={dev.depth}
          min={4}
          max={16}
          onChange={(depth) => onChange({ depth })}
        />
        <Switch checked={dev.matchPhrases} onChange={(on) => onChange({ matchPhrases: on })}>
          Pick phrases to suit the position
        </Switch>
        <div>
          <Button size="sm" disabled={!canReroll} onClick={onReroll}>
            Apply now — deal new words
          </Button>
        </div>
        <span className="text-xs text-muted">Otherwise changes apply from your next turn.</span>
      </DevGroup>

      <DevGroup title="Bot">
        <Switch checked={dev.botOverride} onChange={(on) => onChange({ botOverride: on })}>
          Override the Easy / Medium / Hard setting
        </Switch>
        <Slider
          label="Bot skill"
          help="0 blunders often; 20 is full strength."
          value={dev.botSkill}
          min={0}
          max={20}
          disabled={!dev.botOverride}
          onChange={(botSkill) => onChange({ botSkill })}
        />
        <Slider
          label="Bot depth"
          help="How far ahead the bot looks."
          value={dev.botDepth}
          min={1}
          max={14}
          disabled={!dev.botOverride}
          onChange={(botDepth) => onChange({ botDepth })}
        />
      </DevGroup>

      <DevGroup title="Reveal">
        <Switch checked={showLevels} onChange={(on) => onShowLevels(on)}>
          Show each move's level on the board (brilliant, best, book, mistake…)
        </Switch>
        <Switch checked={dev.showScores} onChange={(on) => onChange({ showScores: on })}>
          Show pawns lost on each word
        </Switch>
        <Switch checked={dev.showKinds} onChange={(on) => onChange({ showKinds: on })}>
          Colour words by kind (gives away the answer)
        </Switch>
        {sorted.length > 0 && (
          <table className={devTable}>
            <thead>
              <tr>
                <th>Move</th>
                <th>Word</th>
                <th>Kind</th>
                <th>Lost</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((l) => (
                <tr key={l.san} className={KIND_TEXT[l.relation]}>
                  <td>{l.san}</td>
                  <td>{l.word.it}</td>
                  <td>{KIND_NAME[l.relation]}</td>
                  <td>{l.loss === 0 ? 'best' : lossLabel(l.loss)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </DevGroup>

      <DevGroup title="Position">
        <input
          className={cn(devInput, fenError && 'border-bad')}
          placeholder="Paste a FEN to jump to a position"
          value={fenText}
          onChange={(e) => {
            setFenText(e.target.value);
            setFenError(false);
          }}
        />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={!fenText.trim()} onClick={() => setFenError(!onLoadFen(fenText))}>
            Load position
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setFenText('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1')}>
            Mate-in-one example
          </Button>
        </div>
        {fenError && <span className="text-xs text-bad">That is not a valid position.</span>}
        <span className="text-xs text-muted font-mono break-all">Current: {fen}</span>
      </DevGroup>

      <div>
        <Button size="sm" variant="ghost" onClick={() => onChange(defaultDev)}>
          Reset dev settings
        </Button>
      </div>
      </div>
    </details>
  );
}

export { lossLabel };
