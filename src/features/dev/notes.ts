/**
 * Dev notes: suggestions the owner jots down while using the site. They are kept in this browser
 * and sent to the repository as one GitHub issue, which is where they are read at the next review.
 * Nothing is sent anywhere until the owner presses Send, and no token or password is involved:
 * the button opens GitHub's own "new issue" page with the notes filled in.
 */
export interface DevNote {
  id: string;
  /** ISO date and time the note was written. */
  date: string;
  text: string;
  /** Where in the app it was written, and on which version. */
  screen: string;
  version: string;
  /** Anything else worth knowing: language, play style, window width. */
  context: string;
  /** Set once the note has gone into an issue. */
  sent?: boolean;
}

export const REPO = 'GMCohick424/LanguageChess';
/** Issues made here start with this, so they are easy to find: gh issue list --search "[suggestion]". */
export const ISSUE_PREFIX = '[suggestion]';
/** GitHub rejects very long pre-filled links; past this the notes are copied instead. */
export const MAX_URL = 7000;

const NOTES_KEY = 'languagechess.devnotes.v1';
const DEV_KEY = 'languagechess.dev.v1';

export function loadNotes(): DevNote[] {
  try {
    const raw = JSON.parse(localStorage.getItem(NOTES_KEY) ?? '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveNotes(notes: DevNote[]) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Storage unavailable: the notes last until the page closes.
  }
}

export function makeNote(text: string, where: Pick<DevNote, 'screen' | 'version' | 'context'>, now = new Date()): DevNote {
  return { id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`, date: now.toISOString(), text: text.trim(), ...where };
}

/** The notes as Markdown: what gets filed, and what "Copy" puts on the clipboard. */
export function notesMarkdown(notes: readonly DevNote[]): string {
  return notes
    .map(
      (n, i) =>
        `### ${i + 1}. ${n.text.split('\n')[0].slice(0, 80)}\n\n${n.text}\n\n_${n.date.slice(0, 16).replace('T', ' ')} UTC · v${n.version} · ${n.screen} · ${n.context}_`,
    )
    .join('\n\n---\n\n');
}

export function issueTitle(notes: readonly DevNote[]): string {
  const first = notes[0]?.text.split('\n')[0].slice(0, 60) ?? '';
  return notes.length === 1 ? `${ISSUE_PREFIX} ${first}` : `${ISSUE_PREFIX} ${notes.length} notes: ${first}`;
}

/** GitHub's "new issue" page with the notes filled in, or null when they are too long for a link. */
export function issueUrl(notes: readonly DevNote[]): string | null {
  const url = `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(issueTitle(notes))}&body=${encodeURIComponent(notesMarkdown(notes))}`;
  return url.length > MAX_URL ? null : url;
}

/**
 * Whether the notes button is shown in this browser. Open the site once with ?dev=1 to turn it on
 * (and ?dev=0 to turn it off); it is always on when running locally.
 */
export function devEnabled(search: string, local: boolean): boolean {
  const flag = new URLSearchParams(search).get('dev');
  try {
    if (flag === '1') localStorage.setItem(DEV_KEY, '1');
    if (flag === '0') localStorage.removeItem(DEV_KEY);
    return local || localStorage.getItem(DEV_KEY) === '1';
  } catch {
    return local || flag === '1';
  }
}

/** Feedback from testers is filed the same way, under its own prefix: gh issue list --search "[feedback]". */
export const FEEDBACK_PREFIX = '[feedback]';

/** GitHub's "new issue" page with one piece of feedback filled in, or null when it is too long for a link. */
export function feedbackUrl(text: string, where: { screen: string; version: string; context: string }): string | null {
  const clean = text.trim();
  const title = `${FEEDBACK_PREFIX} ${clean.split('\n')[0].slice(0, 60)}`;
  const body = `${clean}\n\n_v${where.version} · ${where.screen} · ${where.context}_`;
  const url = `https://github.com/${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  return url.length > MAX_URL ? null : url;
}
