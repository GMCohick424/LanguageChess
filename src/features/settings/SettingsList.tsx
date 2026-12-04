import { useRef, useState, type ReactNode } from 'react';
import { Download, Upload } from 'lucide-react';
import { makeBackup, readBackup, restoreBackup, wordsIn, type Backup } from '../../storage/backup';
import {
  ARROW_OPTIONS,
  MODE_OPTIONS,
  MOTION_OPTIONS,
  PENALTY_OPTIONS,
  type Mode,
  type Motion,
  type QuizPenalty,
  type Settings,
} from '../../storage/settings';
import { Button, Eyebrow, Segmented, Switch } from '../../ui';

interface Props {
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col">
      <Eyebrow className="mb-1">{title}</Eyebrow>
      <div className="divide-y divide-line">{children}</div>
    </section>
  );
}

function Row({ label, help, children }: { label: string; help: string; children: ReactNode }) {
  return (
    <div className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-6">
      <div className="min-w-0">
        <div className="font-semibold text-sm">{label}</div>
        <div className="text-xs text-muted mt-0.5">{help}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

/** Save progress to a file, and bring it back from one (on this device or another). */
function BackupRows() {
  const file = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const download = () => {
    const backup = makeBackup(__APP_VERSION__);
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `languagechess-progress-${backup.savedAt.slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const choose = async (f: File | undefined) => {
    setError(null);
    setPending(null);
    if (!f) return;
    const read = readBackup(await f.text());
    if ('error' in read) setError(read.error);
    else setPending(read.backup);
  };
  return (
    <>
      <Row label="Back up your progress" help="Saves everything you have learned to a file. Keep it safe, or use it to move to another device or browser.">
        <Button size="sm" icon={<Download size={15} />} onClick={download}>
          Download backup
        </Button>
      </Row>
      <Row label="Restore from a backup" help="Replaces the progress in this browser with the progress in a backup file.">
        <Button size="sm" icon={<Upload size={15} />} onClick={() => file.current?.click()}>
          Choose file
        </Button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            void choose(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </Row>
      {error && <p className="py-3 text-sm text-bad">{error}</p>}
      {pending && (
        <div className="py-3 flex flex-col gap-2 text-sm">
          <p>
            Backup from <strong>{pending.savedAt ? new Date(pending.savedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'an unknown date'}</strong>
            {pending.version ? ` (version ${pending.version})` : ''}: {wordsIn(pending)} {wordsIn(pending) === 1 ? 'word' : 'words'} learned. Restoring replaces everything
            saved in this browser, and cannot be undone unless you download a backup first.
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                restoreBackup(pending);
                window.location.reload();
              }}
            >
              Replace and restore
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPending(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

/** Every setting, in sections. Shown inside the Settings dialog. */
export function SettingsList({ settings, onSettings }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <Group title="Play">
        <Row label="You play" help="White moves first.">
          <Segmented<'w' | 'b'>
            label="You play"
            size="sm"
            value={settings.color}
            options={[
              { value: 'w', label: 'White' },
              { value: 'b', label: 'Black' },
            ]}
            onChange={(color) => onSettings({ color })}
          />
        </Row>
        <Row
          label="Wrong answer in Classic chess"
          help="What it costs to get a word question wrong. With “Nothing”, the word simply stays unclaimed."
        >
          <Segmented<QuizPenalty>
            label="Wrong answer in Classic chess"
            size="sm"
            value={settings.quizPenalty}
            options={PENALTY_OPTIONS}
            onChange={(quizPenalty) => onSettings({ quizPenalty })}
          />
        </Row>
        <Row
          label="Practice question after a weak move"
          help="In Classic chess. A weak move earns no word, so you get a question about a word from earlier instead. Nothing is won or lost."
        >
          <Switch checked={settings.practiceOnWeak} onChange={(practiceOnWeak) => onSettings({ practiceOnWeak })}>
            <span className="sr-only">Practice question after a weak move</span>
          </Switch>
        </Row>
        <Row label="Show words" help="In Word hunt. The list is easier to read on a phone.">
          <Segmented<'board' | 'list'>
            label="Show words"
            size="sm"
            value={settings.labelMode}
            options={[
              { value: 'board', label: 'On the board' },
              { value: 'list', label: 'In a list' },
            ]}
            onChange={(labelMode) => onSettings({ labelMode })}
          />
        </Row>
      </Group>
      <Group title="Display">
        <Row label="Appearance" help="System follows your device's light or dark setting.">
          <Segmented<Mode> label="Appearance" size="sm" value={settings.mode} options={MODE_OPTIONS} onChange={(mode) => onSettings({ mode })} />
        </Row>
        <Row
          label="Animations"
          help="Subtle keeps short fades. Full adds pops and slides. Off stops all movement, including the pieces sliding."
        >
          <Segmented<Motion>
            label="Animations"
            size="sm"
            value={settings.motion}
            options={MOTION_OPTIONS}
            onChange={(motion) => onSettings({ motion })}
          />
        </Row>
        <Row label="Best-move arrow" help="How long the green arrow for the best move stays on the board after you move.">
          <Segmented<string>
            label="Best-move arrow"
            size="sm"
            value={String(settings.arrowSeconds)}
            options={ARROW_OPTIONS}
            onChange={(v) => onSettings({ arrowSeconds: Number(v) })}
          />
        </Row>
      </Group>
      <Group title="Sound">
        <Row label="Say finished sentences aloud" help="Uses your device's own voice for the language.">
          <Switch checked={settings.audio} onChange={(audio) => onSettings({ audio })}>
            <span className="sr-only">Say finished sentences aloud</span>
          </Switch>
        </Row>
      </Group>
      <Group title="Your progress">
        <BackupRows />
      </Group>
      <Group title="About">
        <p className="py-3 text-sm text-muted">
          LanguageChess version <span className="font-mono text-ink-2">{__APP_VERSION__}</span>. Your progress is saved in
          this browser only; download a backup to keep a copy.
        </p>
      </Group>
    </div>
  );
}
