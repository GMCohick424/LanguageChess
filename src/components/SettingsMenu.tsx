import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import type { Language } from '../data/languages';
import {
  ARROW_OPTIONS,
  MOTION_OPTIONS,
  PENALTY_OPTIONS,
  STUDY_OPTIONS,
  THEMES,
  type Motion,
  type QuizPenalty,
  type Settings,
  type Study,
} from '../storage/progress';
import { Segmented } from './Home';

interface Props {
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
  language: Language;
}

/** The Settings button in the top bar, and the panel that drops down from it. */
export function SettingsMenu({ settings, onSettings, language }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  // Close on a click anywhere else, or on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const study = STUDY_OPTIONS.find((o) => o.value === settings.study)!;
  const studyLabel = (o: (typeof STUDY_OPTIONS)[number]) => (o.value === 'italian' ? `Study ${language.name}` : o.label);

  return (
    <div className="settings-menu" ref={root}>
      <button
        className="settings-button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Settings"
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden>⚙</span> <span className="settings-label">Settings</span>
      </button>
      {open && (
        <div className="settings-drop card" role="dialog" aria-label="Settings">
          <div className="settings-drop-head">
            <strong>Settings</strong>
            <button className="link" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
      <div className="settings-list">
        <div className="setting">
          <Segmented<'w' | 'b'>
            label="You play"
            value={settings.color}
            options={[
              { value: 'w', label: 'White' },
              { value: 'b', label: 'Black' },
            ]}
            onChange={(color) => onSettings({ color })}
          />
          <span className="muted">White moves first.</span>
        </div>
        <div className="setting">
          <Segmented<'board' | 'list'>
            label="Show words"
            value={settings.labelMode}
            options={[
              { value: 'board', label: 'On the board' },
              { value: 'list', label: 'In a list' },
            ]}
            onChange={(labelMode) => onSettings({ labelMode })}
          />
          <span className="muted">The list is easier to read on a phone.</span>
        </div>
        <div className="setting">
          <Segmented<Study>
            label="Study mode"
            value={settings.study}
            options={STUDY_OPTIONS.map((o) => ({ value: o.value, label: studyLabel(o) }))}
            onChange={(mode) => onSettings({ study: mode })}
          />
          <span className="muted">{study.blurb} Applies to “Learn phrases”.</span>
        </div>
        <div className="setting">
          <Segmented<QuizPenalty>
            label="Wrong answer in Classic chess"
            value={settings.quizPenalty}
            options={PENALTY_OPTIONS}
            onChange={(quizPenalty) => onSettings({ quizPenalty })}
          />
          <span className="muted">
            What it costs to get a word question wrong. With "Nothing", the word simply stays unclaimed.
          </span>
        </div>
        <div className="setting">
          <Segmented<Motion>
            label="Animations"
            value={settings.motion}
            options={MOTION_OPTIONS}
            onChange={(motion) => onSettings({ motion })}
          />
          <span className="muted">
            Subtle keeps short fades. Full adds pops and slides. Off stops all movement, including the pieces sliding.
          </span>
        </div>
        <div className="setting">
          <Segmented<string>
            label="Best-move arrow"
            value={String(settings.arrowSeconds)}
            options={ARROW_OPTIONS}
            onChange={(v) => onSettings({ arrowSeconds: Number(v) })}
          />
          <span className="muted">How long the green arrow for the best move stays on the board after you move.</span>
        </div>
        <div className="setting">
          <span className="segmented-label">Colour scheme</span>
          <div className="scheme-grid">
            {THEMES.map((t) => (
              <button
                key={t.id}
                className={`scheme ${settings.theme === t.id ? 'chosen' : ''}`}
                aria-pressed={settings.theme === t.id}
                onClick={() => onSettings({ theme: t.id })}
              >
                <span className="theme-swatch" style={{ '--a': t.a, '--b': t.b } as React.CSSProperties} />
                {t.name}
              </button>
            ))}
          </div>
          <span className="muted">
            The ☀️ / 🌙 switch in the top bar flips between a light and a dark scheme, and remembers the ones you pick
            here.
          </span>
        </div>
      </div>
          <p className="muted small settings-version">
            LanguageChess version {__APP_VERSION__}. Changes to colour or study mode apply from your next game.
          </p>
        </div>
      )}
    </div>
  );
}
