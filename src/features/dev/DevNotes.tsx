import { Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button, Dialog, Eyebrow, IconButton } from '../../ui';
import {
  REPO,
  issueUrl,
  loadNotes,
  makeNote,
  notesMarkdown,
  saveNotes,
  type DevNote,
} from './notes';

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
    <Dialog open onClose={onClose} title="Dev notes" width="md">
      <div className="flex flex-col gap-3 text-sm">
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
          className="w-full rounded-control border border-line bg-bg p-3 outline-none focus:border-accent resize-y"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted">
            Saved with: {screen} · v{__APP_VERSION__}
          </span>
          <Button variant="primary" size="sm" onClick={add} disabled={text.trim() === ''} title="Ctrl / ⌘ + Enter">
            Save note
          </Button>
        </div>

        {waiting.length > 0 && (
          <>
            <Eyebrow>Waiting to send ({waiting.length})</Eyebrow>
            <ul className="flex flex-col gap-1.5 list-none">
              {waiting.map((n) => (
                <li key={n.id} className="flex items-start gap-2 rounded-control border border-line bg-raised px-3 py-2">
                  <span className="flex-1 min-w-0 whitespace-pre-wrap break-words">{n.text}</span>
                  <IconButton label="Delete this note" size="sm" onClick={() => update(notes.filter((x) => x.id !== n.id))}>
                    <Trash2 size={14} />
                  </IconButton>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" onClick={send}>
                Send to GitHub
              </Button>
              <Button size="sm" onClick={() => void copy()}>
                Copy
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  update(notes.map((n) => ({ ...n, sent: true })));
                  setStatus('Marked as sent.');
                }}
              >
                Mark as sent
              </Button>
            </div>
          </>
        )}
        {status && (
          <p className="text-xs text-ink-2" role="status">
            {status}
          </p>
        )}
        <p className="text-xs text-muted">
          Notes stay in this browser until you send them. Sending opens a new issue on the public repository, signed in
          as you, so anyone can read it.
          {sent.length > 0 && (
            <>
              {' '}
              <button type="button" className="underline cursor-pointer" onClick={() => update(waiting)}>
                Clear {sent.length} sent
              </button>
            </>
          )}
        </p>
      </div>
    </Dialog>
  );
}
