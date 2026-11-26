import { useEffect, useState, type CSSProperties } from 'react';
import type { Category } from './data/types';
import { Game, type GameSummaryData } from './components/Game';
import { Home } from './components/Home';
import { DailyPuzzle, TimeTrial } from './components/QuickModes';
import { StoryGame } from './components/StoryGame';
import { Summary } from './components/Summary';
import { THEMES, loadSettings, saveSettings, type Settings } from './storage/progress';

type Screen =
  | { name: 'home' }
  | { name: 'game'; category: Category; key: number }
  | { name: 'story'; key: number }
  | { name: 'trial'; key: number }
  | { name: 'daily'; key: number }
  | { name: 'summary'; data: GameSummaryData };

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [settings, setSettings] = useState<Settings>(loadSettings);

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
          <span className="topbar-note">Italian · from English</span>
        </div>
      </header>
      <main>
        {screen.name === 'home' && (
          <Home
            settings={settings}
            onSettings={updateSettings}
            onPlay={play}
            onStory={() => setScreen({ name: 'story', key: Date.now() })}
            onTrial={() => setScreen({ name: 'trial', key: Date.now() })}
            onDaily={() => setScreen({ name: 'daily', key: Date.now() })}
          />
        )}
        {screen.name === 'trial' && <TimeTrial key={screen.key} settings={settings} onHome={home} />}
        {screen.name === 'daily' && <DailyPuzzle key={screen.key} settings={settings} onHome={home} />}
        {screen.name === 'story' && (
          <StoryGame key={screen.key} settings={settings} onSettings={updateSettings} onHome={home} />
        )}
        {screen.name === 'game' && (
          <Game
            key={screen.key}
            category={screen.category}
            settings={settings}
            onSettings={updateSettings}
            onFinish={(data) => setScreen({ name: 'summary', data })}
            onHome={home}
          />
        )}
        {screen.name === 'summary' && (
          <Summary data={screen.data} onAgain={() => play(screen.data.category)} onHome={home} />
        )}
      </main>
    </div>
  );
}
