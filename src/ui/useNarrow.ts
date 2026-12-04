import { useEffect, useState } from 'react';

const QUERY = '(max-width: 600px)';

/** True on phone-width screens, where words are listed under the board instead of drawn on it. */
export function useNarrow(): boolean {
  return useMedia(QUERY);
}

/** True while a media query matches. */
export function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}
