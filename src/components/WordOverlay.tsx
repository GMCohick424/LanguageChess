import { LEVELS, type Label } from '../game/lesson';

export const PIECE_GLYPH: Record<string, string> = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
export const PIECE_NAME: Record<string, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

interface Props {
  labels: Label[];
  orientation: 'w' | 'b';
  /** Square of the piece the player has picked up, to highlight only its words. */
  selected: string | null;
  /** Dev: show pawns lost under each word. */
  showScores?: boolean;
  /** Dev: colour each chip by the kind of word it carries. */
  showKinds?: boolean;
  /** Study Italian: show that a move carries a word, but not which word. */
  hideWords?: boolean;
  /** Show a badge with each move's level: brilliant, best, book, mistake and so on. */
  showLevels?: boolean;
}

/**
 * Word chips drawn over the board. A chip belongs to one move, not one square:
 * it shows the moving piece, and two pieces heading for the same square get a chip each.
 */
export function WordOverlay({ labels, orientation, selected, showScores, showKinds, hideWords, showLevels }: Props) {
  const bySquare = new Map<string, Label[]>();
  for (const l of labels) bySquare.set(l.to, [...(bySquare.get(l.to) ?? []), l]);

  return (
    <div className="word-overlay" aria-hidden>
      {[...bySquare.entries()].map(([square, group]) => {
        const file = square.charCodeAt(0) - 97;
        const rank = Number(square[1]);
        const col = orientation === 'w' ? file : 7 - file;
        const row = orientation === 'w' ? 8 - rank : rank - 1;
        return (
          <div
            key={square}
            className={`word-cell ${col % 2 ? 'high' : ''} ${col === 0 ? 'edge-left' : col === 7 ? 'edge-right' : ''}`}
            style={{ left: `${col * 12.5}%`, top: `${row * 12.5}%` }}
          >
            {group.map((l) => (
              <span
                key={l.from + l.to + (l.promotion ?? '')}
                className={`word-chip ${selected && selected !== l.from ? 'dim' : ''} ${selected === l.from ? 'lit' : ''} ${showKinds ? `kind-${l.relation}` : ''} ${showLevels ? `lvl lvl-${l.level}` : ''}`}
              >
                {showLevels && (
                  <span className="chip-level" title={LEVELS[l.level].name}>
                    {LEVELS[l.level].symbol}
                  </span>
                )}
                <span className="chip-piece">{PIECE_GLYPH[l.piece]}</span>
                {hideWords ? '• • •' : l.word.it}
                {showScores && (
                  <span className="chip-score">{l.loss === 0 ? 'best' : l.loss > 5000 ? '−mate' : `−${(l.loss / 100).toFixed(1)}`}</span>
                )}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}
