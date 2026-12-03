import { read, write } from './store';

const KEY = 'languagechess.rebuilds.v1';

/** How many times each sentence has been rebuilt correctly, by "language:phrase id". */
const load = () => read<{ right: Record<string, number> }>(KEY, { right: {} }).right;

export const rebuildCount = (key: string): number => load()[key] ?? 0;

export function recordRebuild(key: string) {
  const right = load();
  write(KEY, { right: { ...right, [key]: (right[key] ?? 0) + 1 } });
}
