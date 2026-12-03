import { useState } from 'react';
import type React from 'react';
import type { Language } from '../data/languages';
import { countSentences, storyTrees } from '../data/italian/story';
import type { Category } from '../data/types';
import { dailyStreak, dateKey, loadDaily, loadTrialBest } from '../game/daily';
import { dueCount } from '../game/review';
import {
  ARROW_OPTIONS,
  BOT_LEVELS,
  ENGINE_MIN_ELO,
  FULL_STRENGTH_ELO,
  MOTION_OPTIONS,
  botLevel,
  PENALTY_OPTIONS,
  PLAY_STYLES,
  STUDY_OPTIONS,
  THEMES,
  loadProgress,
  loadMistakes,
  resetProgress,
  type Motion,
  type PlayStyle,
  type QuizPenalty,
  type Settings,
  type Study,
} from '../storage/progress';

interface Props {
  settings: Settings;
  onSettings: (patch: Partial<Settings>) => void;
  onPlay: (category: Category) => void;
  onStory: () => void;
  onTrial: () => void;
  onDaily: () => void;
  onReview: () => void;
  onMistakes: () => void;
  /** Dev mode only: without it the sandbox link is not shown. */
  onSandbox?: () => void;
  onTutorial: () => void;
  language: Language;
}

/** The opponent's level: a named step for each rating, from New to chess up to the full engine. */
export function BotLevelPicker({ elo, onChange }: { elo: number; onChange: (elo: number) => void }) {
  const level = botLevel(elo);
  const index = BOT_LEVELS.indexOf(level);
  const step = (by: number) => onChange(BOT_LEVELS[Math.max(0, Math.min(BOT_LEVELS.length - 1, index + by))].elo);
  return (
    <section className="card bot-level" aria-label="Bot level">
      <div className="bot-level-head">
        <span className="eyebrow">Your opponent</span>
        <span className="bot-level-name">
          {level.name}
          <span className="bot-level-elo">{level.elo >= FULL_STRENGTH_ELO ? 'no limit' : `Elo ${level.elo}`}</span>
        </span>
      </div>
      <div className="bot-level-slider">
        <button className="secondary small" onClick={() => step(-1)} disabled={index === 0} aria-label="Easier bot">
          −
        </button>
        <input
          type="range"
          min={0}
          max={BOT_LEVELS.length - 1}
          step={1}
          value={index}
          onChange={(e) => onChange(BOT_LEVELS[Number(e.target.value)].elo)}
          aria-label="Bot level"
          aria-valuetext={`${level.name}, Elo ${level.elo}`}
        />
        <button
          className="secondary small"
          onClick={() => step(1)}
          disabled={index === BOT_LEVELS.length - 1}
          aria-label="Harder bot"
        >
          +
        </button>
      </div>
      <span className="muted">
        {level.blurb} <span className="bot-level-band">{level.band}.</span>
        {level.elo < ENGINE_MIN_ELO && ' Ratings this low are approximate.'}
      </span>
    </section>
  );
}

export function Segmented<T extends string>(props: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label={props.label}>
      <span className="segmented-label">{props.label}</span>
      <div className="segmented-buttons">
        {props.options.map((o) => (
          <button
            key={o.value}
            className={o.value === props.value ? 'active' : ''}
            aria-pressed={o.value === props.value}
            onClick={() => props.onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** One tile on the home page: an icon, a name, one line of what it is, and a status line. */
function Tile(props: {
  icon: string;
  name: string;
  desc: string;
  meta?: string;
  progress?: number;
  onClick: () => void;
  disabled?: boolean;
  tone?: 'plain' | 'accent';
}) {
  return (
    <button className={`tile ${props.tone === 'accent' ? 'accent' : ''}`} onClick={props.onClick} disabled={props.disabled}>
      <span className="tile-icon" aria-hidden>
        {props.icon}
      </span>
      <span className="tile-text">
        <span className="tile-name">{props.name}</span>
        <span className="tile-desc">{props.desc}</span>
        {props.progress !== undefined && (
          <span className="progress-track" aria-hidden>
            <span className="progress-fill" style={{ width: `${props.progress}%` }} />
          </span>
        )}
        {props.meta && <span className="tile-meta">{props.meta}</span>}
      </span>
    </button>
  );
}

function Section(props: { step?: string; title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="home-section">
      <header className="home-section-head">
        {props.step && <span className="home-step">{props.step}</span>}
        <div>
          <h2>{props.title}</h2>
          <p>{props.hint}</p>
        </div>
      </header>
      {props.children}
    </section>
  );
}

export function Home({
  settings,
  onSettings,
  onPlay,
  onStory,
  onTrial,
  onDaily,
  onReview,
  onMistakes,
  onSandbox,
  onTutorial,
  language,
}: Props) {
  const categories = language.categories;
  const [progress, setProgress] = useState(loadProgress);
  const due = dueCount(language, progress);
  const mistakeCount = loadMistakes().filter((m) => m.language === language.id).length;
  const daily = loadDaily();
  const today = dateKey();
  const streak = dailyStreak(daily);
  const trialBest = loadTrialBest();
  const wordsLearned = Object.values(progress.words).filter((w) => w.correct > 0).length;

  const masteredIn = (c: Category) =>
    (progress.mastered[c.id] ?? []).filter((id) => c.phrases.some((p) => p.id === id)).length;
  // The suggested next step: the first subject that is not finished yet.
  const next = categories.find((c) => masteredIn(c) < c.phrases.length) ?? categories[0];
  const started = masteredIn(next) > 0;
  const study = STUDY_OPTIONS.find((o) => o.value === settings.study)!;
  const studyLabel = (o: (typeof STUDY_OPTIONS)[number]) => (o.value === 'italian' ? `Study ${language.name}` : o.label);
  const subjectTiles = (group: 'topic' | 'grammar') =>
    categories
      .filter((c) => (c.group ?? 'topic') === group)
      .map((c) => {
        const done = masteredIn(c);
        return (
          <Tile
            key={c.id}
            icon={c.icon}
            name={c.name}
            desc={c.description}
            progress={Math.round((done / c.phrases.length) * 100)}
            meta={`${done} of ${c.phrases.length} phrases mastered`}
            onClick={() => onPlay(c)}
          />
        );
      });
  const hasGrammar = categories.some((c) => c.group === 'grammar');

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-text">
          <h1>Learn {language.name} one move at a time</h1>
          <p>
            Play chess against a bot. The good moves carry {language.name} words that fit your phrase, and the bad
            moves carry words that don’t.
          </p>
          <div className="hero-actions">
            <button className="primary big" onClick={() => (due > 0 ? onReview() : onPlay(next))}>
              {due > 0
                ? `▶ Review ${due} ${due === 1 ? 'word' : 'words'} due today`
                : `▶ ${started ? 'Continue' : 'Start with'} ${next.name}`}
            </button>
            <button className="secondary big" onClick={onTutorial}>
              How it works
            </button>
          </div>
        </div>
        <dl className="hero-stats" aria-label="Your progress">
          <div>
            <dt>Words found</dt>
            <dd>{wordsLearned}</dd>
          </div>
          <div>
            <dt>Due today</dt>
            <dd>{due}</dd>
          </div>
          <div>
            <dt>Daily streak</dt>
            <dd>{streak}</dd>
          </div>
        </dl>
      </section>

      {language.unverified && (
        <p className="card unverified-note">
          <strong>{language.name} has not been verified.</strong> It was written for testing and has not been checked
          against a dictionary, unlike the Italian, Spanish and French. Expect mistakes, and do not rely on it yet.
        </p>
      )}

      <BotLevelPicker elo={settings.botElo} onChange={(botElo) => onSettings({ botElo })} />

      <Section step="1" title="Learn phrases" hint="The main game. Pick a subject and build its phrases, one word per move.">
        <div className="play-style card">
          <Segmented<PlayStyle>
            label="How to play"
            value={settings.playStyle}
            options={PLAY_STYLES.map((o) => ({ value: o.value, label: o.label }))}
            onChange={(playStyle) => onSettings({ playStyle })}
          />
          <span className="muted">{PLAY_STYLES.find((o) => o.value === settings.playStyle)!.blurb}</span>
        </div>
        <div className="tile-grid">{subjectTiles('topic')}</div>
        {hasGrammar && (
          <>
            <h3 className="home-subtitle">Grammar and tenses</h3>
            <div className="tile-grid">{subjectTiles('grammar')}</div>
          </>
        )}
      </Section>

      <Section step="2" title="Keep what you learn" hint="Short sessions that bring back the words you need most.">
        <div className="tile-grid">
          <Tile
            icon="🔁"
            name="Review"
            desc="Words return after 1, 2, 4, 8 days. A missed word is due again at once."
            meta={due === 0 ? 'Nothing due today' : `${due} ${due === 1 ? 'word' : 'words'} due today`}
            onClick={onReview}
            disabled={due === 0}
          />
          <Tile
            icon="📝"
            name="Mistake review"
            desc="Every word you missed, with its position, ready to try again."
            meta={mistakeCount === 0 ? 'No mistakes saved' : `${mistakeCount} saved`}
            onClick={onMistakes}
          />
        </div>
      </Section>

      {language.sentenceModes ? (
        <Section step="3" title="Other ways to play" hint="Build whole sentences: a daily puzzle, a race against the clock, or a free game.">
          <div className="tile-grid">
            <Tile
              tone="accent"
              icon="📅"
              name="Daily puzzle"
              desc="One sentence a day that ends in checkmate. Hints and unlimited practice inside."
              meta={`${daily[today] ? (daily[today].solved ? '✓ Solved today' : '✗ Played today') : 'Not played yet today'} · ${streak} ${streak === 1 ? 'day' : 'days'} in a row`}
              onClick={onDaily}
            />
            <Tile
              tone="accent"
              icon="⏱️"
              name="Time trial"
              desc="Build as many sentences as you can in one to three minutes."
              meta={`Best: ${Object.keys(trialBest).length === 0 ? 'no games yet' : Object.entries(trialBest).map(([sec, n]) => `${n} in ${Number(sec) / 60} min`).join(' · ')}`}
              onClick={onTrial}
            />
            <Tile
              tone="accent"
              icon="🧩"
              name="Free build"
              desc="No clock and no wrong answers: every word makes a correct sentence."
              meta={`${storyTrees.length} themes · ${storyTrees.reduce((n, t) => n + countSentences(t.start), 0)} possible sentences`}
              onClick={onStory}
            />
          </div>
        </Section>
      ) : (
        <p className="muted beta-note">
          {language.name} is a starter set: two subjects for the main game. The daily puzzle, time trial and free
          build are Italian-only for now.
        </p>
      )}

      <details className="card home-settings">
        <summary>
          <span className="home-settings-title">Settings</span>
          <span className="muted">
            Playing{' '}
            {settings.color === 'w' ? 'White' : 'Black'} · words {settings.labelMode === 'board' ? 'on the board' : 'in a list'} ·{' '}
            {studyLabel(study)}
          </span>
        </summary>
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
      </details>

      <footer className="home-footer">
        <button className="link" onClick={onTutorial}>
          Tutorial
        </button>
        {onSandbox && (
          <button className="link" onClick={onSandbox}>
            Sandbox (for testing)
          </button>
        )}
        {wordsLearned > 0 && (
          <button
            className="link"
            onClick={() => {
              if (confirm('Clear all saved progress?')) {
                resetProgress();
                setProgress(loadProgress());
              }
            }}
          >
            Reset progress
          </button>
        )}
      </footer>
    </div>
  );
}
