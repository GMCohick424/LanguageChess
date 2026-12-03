import { useEffect, useState } from 'react';
import { LANGUAGES, getLanguage } from './data/languages';
import type { Category } from './data/types';
import { Game, type GameSummaryData } from './components/Game';
import { DevNotes } from './components/DevNotes';
import { Home } from './components/Home';
import { Mistakes } from './components/Mistakes';
import { Sandbox } from './components/Sandbox';
import { SettingsMenu } from './components/SettingsMenu';
import { Tutorial, Welcome } from './components/Tutorial';
import { DailyPuzzle, TimeTrial } from './components/QuickModes';
import { StoryGame } from './components/StoryGame';
import { Summary } from './components/Summary';
import { parseChallenge, type Challenge } from './game/daily';
import { reviewCategory } from './game/review';
import { devEnabled } from './storage/devNotes';
import type { StartFrom } from './game/useGame';
import { isDark, loadProgress, loadSettings, saveSettings, type Mistake, type Settings } from './storage/progress';

type Screen =
  | { name: 'home' }
  | { name: 'game'; category: Category; key: number; start?: StartFrom }
  | { name: 'story'; key: number }
  | { name: 'trial'; key: number; challenge?: Extract<Challenge, { kind: 'trial' }> }
  | { name: 'daily'; key: number; challenge?: Extract<Challenge, { kind: 'puzzle' }> }
  | { name: 'mistakes' }
  | { name: 'sandbox' }
  | { name: 'welcome' }
  | { name: 'tutorial' }
  | { name: 'summary'; data: GameSummaryData };

/** A link such as …/#puzzle=abc123 opens straight into that challenge. */
function screenFromLink(): Screen {
  const challenge = parseChallenge(window.location.hash);
  if (!challenge) {
    // A first-time visitor is asked whether they have been before. Anyone with saved progress has.
    const isNew = !loadSettings().welcomed && Object.keys(loadProgress().words).length === 0;
    return isNew ? { name: 'welcome' } : { name: 'home' };
  }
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
  // Owner-only dev features (notes, dev panel, Elo readout, sandbox): on when running locally,
  // or after opening the site once with ?dev=1. An admin login is planned to replace this.
  const [devOn] = useState(() => devEnabled(window.location.search, import.meta.env.DEV));
  const [notesOpen, setNotesOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  useEffect(() => {
    document.documentElement.dataset.motion = settings.motion;
  }, [settings.motion]);

  const updateSettings = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    // Picking a scheme also makes it the one the light / dark switch returns to.
    if (patch.theme) {
      if (isDark(patch.theme)) next.darkTheme = patch.theme;
      else next.lightTheme = patch.theme;
    }
    setSettings(next);
    saveSettings(next);
  };
  const dark = isDark(settings.theme);
  /** Light ↔ dark. Starts from the neutral pair (Slate and Graphite) and remembers any scheme you choose. */
  const flipMode = () => {
    const current = dark ? { darkTheme: settings.theme } : { lightTheme: settings.theme };
    const merged = { ...settings, ...current };
    const theme = dark ? merged.lightTheme : merged.darkTheme;
    const next = { ...merged, theme };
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
          <SettingsMenu settings={settings} onSettings={updateSettings} language={language} />
          {devOn && (
            <span className="version" title="Development version — see CHANGELOG.md">
              v{__APP_VERSION__} · dev
            </span>
          )}
          {devOn && (
            <button className="notes-button" onClick={() => setNotesOpen(true)} title="Write a dev note">
              📝 Note
            </button>
          )}
        </div>
        <div className="topbar-right">
          <button
            className="mode-flip"
            role="switch"
            aria-checked={dark}
            aria-label="Dark mode"
            title={dark ? 'Switch to light' : 'Switch to dark'}
            onClick={flipMode}
          >
            <span className={dark ? '' : 'on'} aria-hidden>
              ☀️
            </span>
            <span className={dark ? 'on' : ''} aria-hidden>
              🌙
            </span>
          </button>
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
            onSandbox={devOn ? () => setScreen({ name: 'sandbox' }) : undefined}
            onTutorial={() => setScreen({ name: 'tutorial' })}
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
        {screen.name === 'welcome' && (
          <Welcome
            language={language}
            onNew={() => {
              updateSettings({ welcomed: true });
              setScreen({ name: 'tutorial' });
            }}
            onReturning={() => {
              updateSettings({ welcomed: true });
              home();
            }}
          />
        )}
        {screen.name === 'tutorial' && <Tutorial language={language} onDone={home} />}
        {screen.name === 'sandbox' && devOn && (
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
            settings={devOn ? settings : { ...settings, showLevels: false }}
            language={language}
            start={screen.start}
            classic={settings.playStyle === 'classic' && !screen.start}
            devMode={devOn}
            onSettings={updateSettings}
            onFinish={(data) => setScreen({ name: 'summary', data })}
            onHome={home}
          />
        )}
        {screen.name === 'summary' && (
          <Summary data={screen.data} language={language} onAgain={() => play(screen.data.category)} onHome={home} />
        )}
      </main>
      {notesOpen && (
        <DevNotes
          screen={screen.name === 'game' ? `game: ${screen.category.name}` : screen.name}
          context={`${language.name} · ${settings.playStyle} · bot ${settings.botElo} · ${window.innerWidth}px wide`}
          onClose={() => setNotesOpen(false)}
        />
      )}
    </div>
  );
}
