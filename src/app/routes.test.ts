import { describe, expect, it } from 'vitest';
import { formatRoute, isTransient, navFor, parseRoute, type Route } from './routes';

describe('routes', () => {
  it('round-trips every addressable route', () => {
    const routes: Route[] = [
      { name: 'play' },
      { name: 'review' },
      { name: 'daily' },
      { name: 'trial' },
      { name: 'progress' },
      { name: 'game', categoryId: 'travel' },
      { name: 'game', categoryId: 'es:food & drink' },
    ];
    for (const r of routes) expect(parseRoute(formatRoute(r))).toEqual(r);
  });

  it('gives null for addresses that name nothing', () => {
    for (const h of ['', '#', '#/', '#/nope', '#/game', '#puzzle=abc', '#trial=xyz']) expect(parseRoute(h)).toBeNull();
  });

  it('never restores a route whose data is gone', () => {
    expect(parseRoute('#/summary')).toBeNull();
    expect(parseRoute('#/replay')).toBeNull();
    expect(isTransient({ name: 'summary' })).toBe(true);
    expect(isTransient({ name: 'play' })).toBe(false);
  });

  it('lights Play in the sidebar during a game and its summary', () => {
    expect(navFor({ name: 'game', categoryId: 'travel' })).toBe('play');
    expect(navFor({ name: 'summary' })).toBe('play');
    expect(navFor({ name: 'daily' })).toBe('daily');
  });
});
