import { useEffect, useRef, useState } from 'react';
import {
  REPO,
  issueUrl,
  loadNotes,
  makeNote,
  notesMarkdown,
  saveNotes,
  type DevNote,
} from '../storage/devNotes';

interface Props {
  /** Where the app is right now, saved with each note. */
  screen: string;
  context: string;
  onClose: () => void;
}

/** A small pop-up for jotting down suggestions and filing them to the repository as an issue. */
export function DevNotes({ screen, context, onClose }: Props) {
  const [notes, setNotes] = useState<DevNote[]>(loadNotes);
  const [text, setText] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => box.current?.focus(), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const update = (next: DevNote[]) => {
    setNotes(next);
    saveNotes(next);
  };
  const waiting = notes.filter((n) => !n.sent);
  const sent = notes.filter((n) => n.sent);

  const add = () => {
    if (text.trim() === '') return;
    update([...notes, makeNote(text, { screen, version: __APP_VERSION__, context })]);
    setText('');
    setStatus('Saved in this browser. Send it to GitHub when you are ready.');
    box.current?.focus();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(notesMarkdown(waiting));
      setStatus('Copied. Paste it into a new issue, or straight into a chat.');
    } catch {
      setStatus('Could not copy from here.');
    }
  };
  const send = () => {
    const url = issueUrl(waiting);
    if (!url) {
      void copy();
      setStatus('Too long for a link, so the notes were copied instead. Paste them into a new issue.');
      window.open(`https://github.com/${REPO}/issues/new`, '_blank', 'noopener');
      return;
    }
    window.open(url, '_blank', 'noopener');
    setStatus('GitHub opened with the notes filled in. Press "Create" there (older GitHub: "Submit new issue"), then mark them sent here.');
  };

  return (
    <div className="devnotes-backdrop" onClick={onClose}>
      <section className="devnotes card" role="dialog" aria-label="Dev notes" onClick={(e) => e.stopPropagation()}>
        <div className="devnotes-head">
          <strong>
            Dev notes <span className="dev-tag">dev</span>
          </strong>
          <button className="link" onClick={onClose}>
            Close
          </button>
        </div>
        <textarea
          ref={box}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) add();
          }}
          rows={4}
          placeholder="A suggestion, a bug, something that felt off…"
          aria-label="New note"
        />
        <div className="devnotes-row">
          <span className="muted small">
            Saved with: {screen} · v{__APP_VERSION__}
          </span>
          <button className="primary small" onClick={add} disabled={text.trim() === ''} title="Ctrl / ⌘ + Enter">
            Save note
          </button>
        </div>

        {waiting.length > 0 && (
          <>
            <div className="eyebrow">Waiting to send ({waiting.length})</div>
            <ul className="devnotes-list">
              {waiting.map((n) => (
                <li key={n.id}>
                  <span>{n.text}</span>
                  <button
                    className="link"
                    onClick={() => update(notes.filter((x) => x.id !== n.id))}
                    aria-label="Delete this note"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
            <div className="devnotes-row">
              <button className="primary small" onClick={send}>
                Send to GitHub
              </button>
              <button className="secondary small" onClick={() => void copy()}>
                Copy
              </button>
              <button
                className="secondary small"
                onClick={() => {
                  update(notes.map((n) => ({ ...n, sent: true })));
                  setStatus('Marked as sent.');
                }}
              >
                Mark as sent
              </button>
            </div>
          </>
        )}
        {status && (
          <p className="muted small" role="status">
            {status}
          </p>
        )}
        <p className="muted small">
          Notes stay in this browser until you send them. Sending opens a new issue on the public repository, signed in
          as you, so anyone can read it.
          {sent.length > 0 && (
            <>
              {' '}
              <button className="link" onClick={() => update(waiting)}>
                Clear {sent.length} sent
              </button>
            </>
          )}
        </p>
      </section>
    </div>
  );
}
