import { useState } from 'react';
import type { EloEstimate } from '../game/elo';
import { LEVELS, type Label, type Level } from '../game/lesson';
import { defaultDev, type DevConfig } from '../storage/progress';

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

function Slider(props: {
  label: string;
  help: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  disabled?: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <label className={`dev-slider ${props.disabled ? 'disabled' : ''}`}>
      <span className="dev-slider-head">
        <span>{props.label}</span>
        <output>{props.format ? props.format(props.value) : props.value}</output>
      </span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        disabled={props.disabled}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
      <span className="dev-help">{props.help}</span>
    </label>
  );
}

const pawns = (cp: number) => `${(cp / 100).toFixed(2)} pawns`;

const KIND: Record<Label['relation'], string> = {
  target: 'exact word',
  option: 'also right',
  synonym: 'close word',
  form: 'wrong form',
  antonym: 'opposite',
  unrelated: 'unrelated',
};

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
    <details className="card dev-panel">
      <summary>Dev panel</summary>

      <div className="dev-group">
        <div className="eyebrow">Elo estimate (experimental)</div>
        {elo ? (
          <>
            <div className="elo-line">
              <span className="elo-value">{elo.elo}</span>
              <span className="muted">
                likely {elo.low}–{elo.high} · {elo.moves} {elo.moves === 1 ? 'move' : 'moves'}
                {elo.provisional ? ' · provisional' : ''}
              </span>
            </div>
            <dl className="rows">
              <dt>Accuracy</dt>
              <dd>{elo.accuracy.toFixed(1)}%</dd>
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
          <span className="muted">Play a move to start the estimate.</span>
        )}
        <span className="dev-help">
          A rough guide only. It comes from how far each of your moves fell behind the engine's best, with one move
          capped at five pawns. The words on the board help you find good moves, so it will read higher than your
          real rating, and it means little before about eight moves.
        </span>
      </div>

      <div className="dev-group">
        <div className="eyebrow">Words on the board</div>
        <Slider
          label="Moves that carry a word"
          help="More means more of the legal moves are simulated, down to the very worst."
          value={dev.maxLabels}
          min={2}
          max={30}
          disabled={dev.allMoves}
          onChange={(maxLabels) => onChange({ maxLabels })}
        />
        <label className="check">
          <input
            type="checkbox"
            checked={dev.allMoves}
            onChange={(e) => {
              onChange({ allMoves: e.target.checked });
              // Deal again straight away so the change is visible on this turn.
              setTimeout(onReroll, 0);
            }}
          />
          Put a word on every possible move (crowded; for testing)
        </label>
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
        <label className="check">
          <input
            type="checkbox"
            checked={dev.matchPhrases}
            onChange={(e) => onChange({ matchPhrases: e.target.checked })}
          />
          Pick phrases to suit the position
        </label>
        <button className="secondary small" disabled={!canReroll} onClick={onReroll}>
          Apply now — deal new words
        </button>
        <span className="dev-help">Otherwise changes apply from your next turn.</span>
      </div>

      <div className="dev-group">
        <div className="eyebrow">Bot</div>
        <label className="check">
          <input
            type="checkbox"
            checked={dev.botOverride}
            onChange={(e) => onChange({ botOverride: e.target.checked })}
          />
          Override the Easy / Medium / Hard setting
        </label>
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
      </div>

      <div className="dev-group">
        <div className="eyebrow">Reveal</div>
        <label className="check">
          <input type="checkbox" checked={showLevels} onChange={(e) => onShowLevels(e.target.checked)} />
          Show each move's level on the board (brilliant, best, book, mistake…)
        </label>
        <label className="check">
          <input type="checkbox" checked={dev.showScores} onChange={(e) => onChange({ showScores: e.target.checked })} />
          Show pawns lost on each word
        </label>
        <label className="check">
          <input type="checkbox" checked={dev.showKinds} onChange={(e) => onChange({ showKinds: e.target.checked })} />
          Colour words by kind (gives away the answer)
        </label>
        {sorted.length > 0 && (
          <table className="dev-table">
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
                <tr key={l.san} className={`kind-${l.relation}`}>
                  <td className="san">{l.san}</td>
                  <td>{l.word.it}</td>
                  <td>{KIND[l.relation]}</td>
                  <td>{l.loss === 0 ? 'best' : lossLabel(l.loss)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="dev-group">
        <div className="eyebrow">Position</div>
        <input
          className={`dev-fen ${fenError ? 'error' : ''}`}
          placeholder="Paste a FEN to jump to a position"
          value={fenText}
          onChange={(e) => {
            setFenText(e.target.value);
            setFenError(false);
          }}
        />
        <div className="dev-row">
          <button
            className="secondary small"
            disabled={!fenText.trim()}
            onClick={() => setFenError(!onLoadFen(fenText))}
          >
            Load position
          </button>
          <button className="secondary small" onClick={() => setFenText('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1')}>
            Mate-in-one example
          </button>
        </div>
        {fenError && <span className="dev-help error">That is not a valid position.</span>}
        <span className="dev-help">Current: {fen}</span>
      </div>

      <button className="link" onClick={() => onChange(defaultDev)}>
        Reset dev settings
      </button>
    </details>
  );
}

export { lossLabel };
