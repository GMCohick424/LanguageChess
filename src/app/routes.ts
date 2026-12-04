/**
 * Where the app is. Each route has an address after the # so the back button, refresh and
 * the sidebar all agree. Routes that need data which is not in the address (a finished game's
 * summary, a mistake being replayed) fall back to Play when opened cold.
 */
export type Route =
  | { name: 'play' }
  | { name: 'game'; categoryId: string }
  | { name: 'replay' }
  | { name: 'summary' }
  | { name: 'review' }
  | { name: 'daily' }
  | { name: 'trial' }
  | { name: 'progress' }
  | { name: 'sandbox' }
  | { name: 'welcome' }
  | { name: 'tutorial' }
  | { name: 'placement' };

export type RouteName = Route['name'];

const SIMPLE: RouteName[] = ['play', 'review', 'daily', 'trial', 'progress', 'sandbox', 'welcome', 'tutorial', 'placement'];
/** Need data that only exists while the app is open. */
const TRANSIENT: RouteName[] = ['replay', 'summary'];

export function formatRoute(route: Route): string {
  return route.name === 'game' ? `#/game/${encodeURIComponent(route.categoryId)}` : `#/${route.name}`;
}

/** The route an address names, or null when it names none (including transient ones). */
export function parseRoute(hash: string): Route | null {
  const [, name, arg] = hash.replace(/^#/, '').split('/');
  if (name === 'game' && arg) return { name: 'game', categoryId: decodeURIComponent(arg) };
  if (SIMPLE.includes(name as RouteName)) return { name } as Route;
  return null;
}

export const isTransient = (route: Route) => TRANSIENT.includes(route.name);

/** Screens that take the whole window: no sidebar or tab bar. */
export const isFullScreen = (route: Route) => route.name === 'welcome' || route.name === 'tutorial';

/** Screens where a phone hides the tab bar to leave room for the board. */
export const isImmersive = (route: Route) =>
  ['game', 'replay', 'daily', 'trial', 'sandbox'].includes(route.name);

/** Which sidebar item is lit for a route. */
export function navFor(route: Route): RouteName {
  if (route.name === 'game' || route.name === 'replay' || route.name === 'summary') return 'play';
  return route.name;
}
