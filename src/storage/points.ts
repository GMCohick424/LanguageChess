import { read, write } from './store';

const KEY = 'languagechess.points.v1';

/** Ids of the grammar notes the player has already been shown in full. */
export const loadSeenPoints = (): string[] => read<{ seen: string[] }>(KEY, { seen: [] }).seen;

export function markPointsSeen(ids: string[]) {
  if (ids.length === 0) return;
  write(KEY, { seen: [...new Set([...loadSeenPoints(), ...ids])] });
}

/** Forget what has been shown, so every note appears in full again. */
export const resetSeenPoints = () => write(KEY, { seen: [] });
