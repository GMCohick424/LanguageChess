import { useState } from 'react';
import type { Language } from '../data/languages';
import { countSentences, storyTrees } from '../data/italian/story';
import type { Category } from '../data/types';
import { dailyStreak, dateKey, loadDaily, loadTrialBest } from '../game/daily';
import { dueCount } from '../game/review';
import {
  STUDY_OPTIONS,
  loadProgress,
  loadMistakes,
  resetProgress,
  type Settings,
  type Strength,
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
  onSandbox: () => void;
  language: Language;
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

  return (
    <div className="home">
      <section className="hero">
        <h1>Learn {language.name} one move at a time</h1>
        <p>
          You get a phrase in English. Each turn, a few sound moves carry {language.name} words that fit it and the
          bad moves carry words that don’t. Know the word and you avoid the bad moves; find the best move
          and you have found the word.
        </p>
      </section>

      <section className="settings-row">
        <Segmented<Strength>
          label="Bot"
          value={settings.strength}
          options={[
            { value: 'easy', label: 'Easy' },
            { value: 'medium', label: 'Medium' },
            { value: 'hard', label: 'Hard' },
          ]}
          onChange={(strength) => onSettings({ strength })}
        />
        <Segmented<'w' | 'b'>
          label="Play as"
          value={settings.color}
          options={[
            { value: 'w', label: 'White' },
            { value: 'b', label: 'Black' },
          ]}
          onChange={(color) => onSettings({ color })}
        />
        <Segmented<'board' | 'list'>
          label="Words"
          value={settings.labelMode}
          options={[
            { value: 'board', label: 'On board' },
            { value: 'list', label: 'Notation list' },
          ]}
          onChange={(labelMode) => onSettings({ labelMode })}
        />
      </section>

      <div className="study-row card">
        <span className="study-title">What do you want to study?</span>
        <Segmented<Study>
          label="Study"
          value={settings.study}
          options={STUDY_OPTIONS.map((o) => ({
            value: o.value,
            label: o.value === 'italian' ? `Study ${language.name}` : o.label,
          }))}
          onChange={(study) => onSettings({ study })}
        />
        <span className="muted study-blurb">{STUDY_OPTIONS.find((o) => o.value === settings.study)!.blurb}</span>
        <span className="muted study-note">Applies to the “Find the word” subjects below.</span>
      </div>

      <h2 className="section-title">Keep what you learn</h2>
      <section className="category-grid mode-grid">
        <button className="category-card" onClick={onReview} disabled={due === 0}>
          <span className="category-icon" aria-hidden>
            🔁
          </span>
          <span className="category-name">Review</span>
          <span className="category-desc">
            Words come back after one day, then two, four, eight… A word you miss is due again straight away.
          </span>
          <span className="category-meta">
            {due === 0 ? 'Nothing due today' : `${due} ${due === 1 ? 'word' : 'words'} due today`}
          </span>
        </button>
        <button className="category-card" onClick={onMistakes}>
          <span className="category-icon" aria-hidden>
            📝
          </span>
          <span className="category-name">Mistake review</span>
          <span className="category-desc">
            Every word you missed, with the position it happened in. Look at what you played, then try it again.
          </span>
          <span className="category-meta">
            {mistakeCount === 0 ? 'No mistakes saved' : `${mistakeCount} saved`}
          </span>
        </button>
      </section>

      {language.unverified && (
        <p className="card unverified-note">
          <strong>{language.name} has not been verified.</strong> It was written for testing and has not been checked
          against a dictionary, unlike the Italian, Spanish and French. Expect mistakes, and do not rely on it yet.
        </p>
      )}
      {!language.sentenceModes && (
        <p className="muted beta-note">
          {language.name} is a starter set: two subjects for the “Find the word” game. The sentence builder, time
          trial and daily puzzle are Italian-only for now.
        </p>
      )}
      {language.sentenceModes && <h2 className="section-title">Build sentences</h2>}
      <section className="category-grid mode-grid" hidden={!language.sentenceModes}>
        <button className="category-card story-card" onClick={onDaily}>
          <span className="category-icon" aria-hidden>
            📅
          </span>
          <span className="category-name">Daily puzzle</span>
          <span className="category-desc">
            One sentence a day that ends in checkmate: each piece of the sentence sits on a move of a forced mate.
            Three wrong pieces ends it. Optional hints and unlimited practice puzzles are inside.
          </span>
          <span className="category-meta">
            {daily[today]
              ? daily[today].solved
                ? '✓ Solved today'
                : '✗ Played today'
              : 'Not played yet today'}{' '}
            · {streak} {streak === 1 ? 'day' : 'days'} in a row
          </span>
        </button>
        <button className="category-card story-card" onClick={onTrial}>
          <span className="category-icon" aria-hidden>
            ⏱️
          </span>
          <span className="category-name">Time trial</span>
          <span className="category-desc">
            Build as many sentences as you can in one to three minutes. Simple positions, instant replies, and only
            moves with words can be played.
          </span>
          <span className="category-meta">
            Best: {Object.keys(trialBest).length === 0 ? 'no games yet' : Object.entries(trialBest).map(([s, n]) => `${n} in ${Number(s) / 60} min`).join(' · ')}
          </span>
        </button>
        <button className="category-card story-card" onClick={onStory}>
          <span className="category-icon" aria-hidden>
            🧩
          </span>
          <span className="category-name">Free build</span>
          <span className="category-desc">
            A full game with no clock and no wrong answers: every word continues the sentence correctly, and each move
            is explained along with what the others would have said.
          </span>
          <span className="category-meta">
            {storyTrees.length} themes · {storyTrees.reduce((n, t) => n + countSentences(t.start), 0)} possible
            sentences
          </span>
        </button>
      </section>

      {(
        [
          ['topic', 'Find the word — pick a subject'],
          ['grammar', 'Grammar & tenses'],
        ] as const
      ).map(([group, title]) => (
        <div key={group}>
          <h2 className="section-title">{title}</h2>
          <section className="category-grid">
            {categories
              .filter((c) => (c.group ?? 'topic') === group)
              .map((c) => {
                const done = (progress.mastered[c.id] ?? []).filter((id) => c.phrases.some((p) => p.id === id)).length;
                const pct = Math.round((done / c.phrases.length) * 100);
                return (
                  <button key={c.id} className="category-card" onClick={() => onPlay(c)}>
                    <span className="category-icon" aria-hidden>
                      {c.icon}
                    </span>
                    <span className="category-name">{c.name}</span>
                    <span className="category-desc">{c.description}</span>
                    <span className="progress-track" aria-hidden>
                      <span className="progress-fill" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="category-meta">
                      {done} of {c.phrases.length} phrases mastered
                    </span>
                  </button>
                );
              })}
          </section>
        </div>
      ))}

      <footer className="home-footer">
        <button className="link" onClick={onSandbox}>
          🧪 Sandbox (for testing)
        </button>
        <span>
          {wordsLearned} {wordsLearned === 1 ? 'word' : 'words'} found so far
        </span>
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
