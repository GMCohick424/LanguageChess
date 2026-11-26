import { useEffect, useState, type CSSProperties } from 'react';
import { LANGUAGES, getLanguage } from './data/languages';
import type { Category } from './data/types';
import { Game, type GameSummaryData } from './components/Game';
import { Home } from './components/Home';
import { Mistakes } from './components/Mistakes';
import { Sandbox } from './components/Sandbox';
import { DailyPuzzle, TimeTrial } from './components/QuickModes';
import { StoryGame } from './components/StoryGame';
import { Summary } from './components/Summary';
import { parseChallenge, type Challenge } from './game/daily';
import { reviewCategory } from './game/review';
import type { StartFrom } from './game/useGame';
import { THEMES, loadProgress, loadSettings, saveSettings, type Mistake, type Settings } from './storage/progress';

type Screen =
  | { name: 'home' }
  | { name: 'game'; category: Category; key: number; start?: StartFrom }
  | { name: 'story'; key: number }
  | { name: 'trial'; key: number; challenge?: Extract<Challenge, { kind: 'trial' }> }
  | { name: 'daily'; key: number; challenge?: Extract<Challenge, { kind: 'puzzle' }> }
  | { name: 'mistakes' }
  | { name: 'sandbox' }
  | { name: 'summary'; data: GameSummaryData };

/** A link such as …/#puzzle=abc123 opens straight into that challenge. */
function screenFromLink(): Screen {
  const challenge = parseChallenge(window.location.hash);
  if (!challenge) return { name: 'home' };
  // Clear the address so a refresh or a later visit starts from the home page.
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  if (challenge.kind === 'trial') return { name: 'trial', key: Date.now(), challenge };
  if (challenge.kind === 'puzzle') return { name: 'daily', key: Date.now(), challenge };
  return { name: 'daily', key: Date.now() };
}

export function App() {
  const [screen, setScreen] = useState<Screen>(screenFromLink);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const language = getLanguage(settings.language);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  const updateSettings = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
  };
  const play = (category: Category) => setScreen({ name: 'game', category, key: Date.now() });
  const home = () => setScreen({ name: 'home' });
  const review = () => {
    const category = reviewCategory(language, loadProgress());
    if (category) play(category);
  };
  const replay = (m: Mistake) => {
    // Find the phrase's real subject, in whichever language it belongs to.
    const lang = getLanguage(m.language);
    const category = lang.categories.find((c) => c.phrases.some((p) => p.id === m.phraseId));
    if (!category) return;
    if (lang.id !== settings.language) updateSettings({ language: lang.id });
    setScreen({ name: 'game', category, key: Date.now(), start: { fen: m.fen, phraseId: m.phraseId, slot: m.slot } });
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand-group">
          <button className="brand" onClick={home}>
            <span className="brand-mark">♞</span> LanguageChess
          </button>
          <span className="version" title="Development version — see CHANGELOG.md">
            v{__APP_VERSION__} · dev
          </span>
        </div>
        <div className="topbar-right">
          <div className="theme-picker" role="group" aria-label="Colour scheme">
            {THEMES.map((t) => (
              <button
                key={t.id}
                className={`theme-swatch ${settings.theme === t.id ? 'active' : ''}`}
                style={{ '--a': t.a, '--b': t.b } as CSSProperties}
                title={`${t.name} colours`}
                aria-label={`${t.name} colour scheme`}
                aria-pressed={settings.theme === t.id}
                onClick={() => updateSettings({ theme: t.id })}
              />
            ))}
          </div>
          <select
            className="language-select"
            aria-label="Language to learn"
            value={language.id}
            onChange={(e) => {
              updateSettings({ language: e.target.value });
              home();
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.flag} {l.name}
                {l.unverified ? ' (test, unchecked)' : l.beta ? ' (beta)' : ''}
              </option>
            ))}
          </select>
        </div>
      </header>
      <main>
        {screen.name === 'home' && (
          <Home
            settings={settings}
            language={language}
            onSettings={updateSettings}
            onPlay={play}
            onStory={() => setScreen({ name: 'story', key: Date.now() })}
            onTrial={() => setScreen({ name: 'trial', key: Date.now() })}
            onDaily={() => setScreen({ name: 'daily', key: Date.now() })}
            onReview={review}
            onMistakes={() => setScreen({ name: 'mistakes' })}
            onSandbox={() => setScreen({ name: 'sandbox' })}
          />
        )}
        {screen.name === 'trial' && (
          <TimeTrial key={screen.key} settings={settings} onHome={home} challenge={screen.challenge} />
        )}
        {screen.name === 'daily' && (
          <DailyPuzzle key={screen.key} settings={settings} onHome={home} challenge={screen.challenge} />
        )}
        {screen.name === 'story' && (
          <StoryGame key={screen.key} settings={settings} onSettings={updateSettings} onHome={home} />
        )}
        {screen.name === 'sandbox' && (
          <Sandbox
            language={language}
            settings={settings}
            onSettings={updateSettings}
            onHome={home}
            onPlayPosition={(fen) => {
              const category = language.categories[0];
              setScreen({
                name: 'game',
                category,
                key: Date.now(),
                start: { fen, phraseId: category.phrases[0].id, slot: 0 },
              });
            }}
          />
        )}
        {screen.name === 'mistakes' && <Mistakes language={language.id} onReplay={replay} onHome={home} />}
        {screen.name === 'game' && (
          <Game
            key={screen.key}
            category={screen.category}
            settings={settings}
            language={language}
            start={screen.start}
            onSettings={updateSettings}
            onFinish={(data) => setScreen({ name: 'summary', data })}
            onHome={home}
          />
        )}
        {screen.name === 'summary' && (
          <Summary data={screen.data} language={language} onAgain={() => play(screen.data.category)} onHome={home} />
        )}
      </main>
    </div>
  );
}
