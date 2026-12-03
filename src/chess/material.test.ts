import { describe, expect, it } from 'vitest';
import { material } from './material';

describe('material', () => {
  it('is level at the start', () => {
    expect(material('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toEqual({ taken: { w: [], b: [] }, lead: 0 });
  });

  it('lists what each side has taken, strongest first', () => {
    // White has lost a knight and a pawn; Black has lost the queen and a rook.
    const m = material('1nb1kbnr/pppppppp/8/8/8/8/PPPPPPP1/R1BQKBNR w KQk - 0 1');
    expect(m.taken.w).toEqual(['q', 'r']);
    expect(m.taken.b).toEqual(['n', 'p']);
    expect(m.lead).toBe(14 - 4);
  });

  it('does not count a promoted queen as a negative capture', () => {
    const m = material('4k3/8/8/8/8/8/8/QQ2K3 w - - 0 1');
    expect(m.taken.b).not.toContain('q');
    expect(m.lead).toBe(18);
  });
});
