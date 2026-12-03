import { useEffect, useRef, useState } from 'react';
import { Button, Dialog } from '../../ui';
import { REPO, feedbackUrl } from './notes';

interface Props {
  /** Where the app is right now, sent with the feedback. */
  screen: string;
  context: string;
  onClose: () => void;
}

/** Feedback from anyone using the site: opens a new issue on the public repository, filled in. */
export function Feedback({ screen, context, onClose }: Props) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => box.current?.focus(), []);

  const send = async () => {
    if (text.trim() === '') return;
    const url = feedbackUrl(text, { screen, version: __APP_VERSION__, context });
    if (url) {
      window.open(url, '_blank', 'noopener');
      setStatus('GitHub opened with your feedback filled in. Press "Create" there to send it.');
      return;
    }
    try {
      await navigator.clipboard.writeText(text.trim());
      setStatus('Too long for a link, so it was copied instead. Paste it into the page that opened.');
    } catch {
      setStatus('Too long for a link. Copy your text and paste it into the page that opened.');
    }
    window.open(`https://github.com/${REPO}/issues/new`, '_blank', 'noopener');
  };

  return (
    <Dialog open onClose={onClose} title="Send feedback" width="md">
      <div className="flex flex-col gap-3 text-sm">
        <textarea
          ref={box}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void send();
          }}
          rows={5}
          placeholder="A bug, a wrong translation, something confusing, an idea…"
          aria-label="Your feedback"
          className="w-full rounded-control border border-line bg-bg p-3 outline-none focus:border-accent resize-y"
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted">
            Sent with: {screen} · v{__APP_VERSION__}
          </span>
          <Button variant="primary" size="sm" onClick={() => void send()} disabled={text.trim() === ''} title="Ctrl / ⌘ + Enter">
            Send on GitHub
          </Button>
        </div>
        {status && (
          <p className="text-xs text-ink-2" role="status">
            {status}
          </p>
        )}
        <p className="text-xs text-muted">
          Sending opens a new issue on the project's public GitHub page with your text filled in. You need a GitHub
          account, and anyone can read what you send. Nothing leaves this page until you press Create there.
        </p>
      </div>
    </Dialog>
  );
}
