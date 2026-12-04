import { MotionConfig } from 'motion/react';
import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Shell } from './Shell';
import { formatRoute, parseRoute, type Route, type RouteName } from './routes';
import type { GameSummaryData } from '../features/game/GameScreen';
import { HomePage } from '../features/home/HomePage';
import { SettingsList } from '../features/settings/SettingsList';

import { getLanguage, languageOf } from '../content/languages';
import type { Category } from '../content/types';
import { parseChallenge, type Challenge } from '../features/modes/daily';
import { dueCount, reviewCategory } from '../features/review/review';
import type { StartFrom } from '../features/game/useGame';
import { devEnabled } from '../features/dev/notes';
import { type Mistake } from '../storage/mistakes';
import { loadProgress } from '../storage/progress';
import { loadSavedGame, type SavedGame } from '../storage/savedGame';
import { loadSettings, saveSettings, type Settings } from '../storage/settings';
import { Dialog, ToastProvider } from '../ui';
import { loadGameScreen } from './preload';

// Every screen but Play loads its own code the first time it is opened, so the first visit
// downloads and starts less. The game (the biggest) is fetched quietly once Play is showing.
const DevNotes = lazy(() => import('../features/dev/DevNotes').then((m) => ({ default: m.DevNotes })));
const Feedback = lazy(() => import('../features/dev/Feedback').then((m) => ({ default: m.Feedback })));
const DailyPuzzle = lazy(() =>
  import('../features/modes/DailyPuzzle').then((m) => ({
    default: m.DailyPuzzle,
  })),
);
const TimeTrial = lazy(() => import('../features/modes/TimeTrial').then((m) => ({ default: m.TimeTrial })));
const Sandbox = lazy(() => import('../features/dev/Sandbox').then((m) => ({ default: m.Sandbox })));
const Summary = lazy(() => import('../features/summary/Summary').then((m) => ({ default: m.Summary })));
const ProgressPage = lazy(() =>
  import('../features/progress/ProgressPage').then((m) => ({
    default: m.ProgressPage,
  })),
);
const ReviewPage = lazy(() =>
  import('../features/review/ReviewPage').then((m) => ({
    default: m.ReviewPage,
  })),
);
const GameScreen = lazy(loadGameScreen);
const Placement = lazy(() => import('../features/placement/Placement').then((m) => ({ default: m.Placement })));
const Tutorial = lazy(() =>
  import('../features/onboarding/Tutorial').then((m) => ({
    default: m.Tutorial,
  })),
);
const Welcome = lazy(() =>
  import('../features/onboarding/Tutorial').then((m) => ({
    default: m.Welcome,
  })),
);

/** What a screen needs that is not in its address. Lost on refresh, by design. */
interface Carried {
  summary?: GameSummaryData;
  replay?: { category: Category; start: StartFrom };
  challenge?: Challenge;
  /** A game saved part-way through, to carry on with. */
  resume?: SavedGame;
  /** Play this game as Word hunt, the practice mode, rather than Classic chess. */
  hunt?: boolean;
}

/** Where to open: a shared challenge link, the address, the welcome question, or Play. */
function firstRoute(carried: Carried, dev: boolean): Route {
  const challenge = parseChallenge(window.location.hash);
  if (challenge) {
    carried.challenge = challenge;
    const route: Route = {
      name: challenge.kind === 'trial' ? 'trial' : 'daily',
    };
    // Swap the shared link for the plain address, so a refresh starts that mode afresh.
    window.history.replaceState(null, '', formatRoute(route));
    return route;
  }
  const route = parseRoute(window.location.hash);
  // A refresh in the middle of a game carries on with it.
  const saved = loadSavedGame();
  if (route?.name === 'game' && saved?.categoryId === route.categoryId) carried.resume = saved;
  if (route && (route.name !== 'sandbox' || dev)) return route;
  // A first-time visitor is asked whether they have been before. Anyone with saved progress has.
  const isNew = !loadSettings().welcomed && Object.keys(loadProgress().words).length === 0;
  // An address that names nothing (an old link, a screen that has been removed) is cleared.
  if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  return { name: isNew ? 'welcome' : 'play' };
}

/** Shown for the moment a screen's code is loading. */
function ScreenLoading() {
  return (
    <div role="status" className="grid place-items-center py-24 text-sm text-muted">
      Loading…
    </div>
  );
}

const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

export function App() {
  // Owner-only dev features (notes, dev panel, Elo readout, sandbox): on when running locally,
  // or after opening the site once with ?dev=1. An admin login is planned to replace this.
  const [devOn] = useState(() => devEnabled(window.location.search, import.meta.env.DEV));
  const carried = useRef<Carried>({});
  const [route, setRoute] = useState<Route>(() => firstRoute(carried.current, devOn));
  /** Changes on every navigation, so going to the same screen again starts it afresh. */
  const [visit, setVisit] = useState(0);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Some browsers treat Backspace as "go back a page" when no text box has the cursor, which
  // would throw the player out of a game. Backspace only ever edits text here.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Backspace') return;
      const el = e.target as HTMLElement | null;
      if (el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable)) return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [notesOpen, setNotesOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [systemDark, setSystemDark] = useState(prefersDark);
  const language = getLanguage(settings.language);
  const dark = settings.mode === 'system' ? systemDark : settings.mode === 'dark';

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystemDark(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // Before the first paint, so a light-mode page never flashes dark.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = dark ? 'dark' : 'light';
  }, [dark]);

  useEffect(() => {
    document.documentElement.dataset.motion = settings.motion;
  }, [settings.motion]);

  // The back and forward buttons.
  useEffect(() => {
    const onPop = () => {
      const next = parseRoute(window.location.hash);
      setRoute(next && (next.name !== 'sandbox' || devOn) ? next : { name: 'play' });
      setVisit((v) => v + 1);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [devOn]);

  const go = (next: Route, carry: Carried = {}) => {
    carried.current = carry;
    window.history.pushState(null, '', formatRoute(next));
    setRoute(next);
    setVisit((v) => v + 1);
    window.scrollTo(0, 0);
  };
  const navigate = (name: RouteName) => go({ name } as Route);

  const updateSettings = (patch: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      saveSettings(next);
      return next;
    });
  };
  const play = (category: Category, asHunt = false) =>
    go({ name: 'game', categoryId: category.id }, asHunt ? { hunt: true } : {});
  const home = () => navigate('play');
  const replay = (m: Mistake) => {
    // Find the phrase's real subject, in whichever language it belongs to.
    const lang = getLanguage(m.language);
    const category = lang.categories.find((c) => c.phrases.some((p) => p.id === m.phraseId));
    if (!category) return;
    if (lang.id !== settings.language) updateSettings({ language: lang.id });
    go(
      { name: 'replay' },
      {
        replay: {
          category,
          start: { fen: m.fen, phraseId: m.phraseId, slot: m.slot },
        },
      },
    );
  };

  // The subject a game address names: a real subject, or today's review set.
  const gameCategory = (() => {
    if (route.name !== 'game') return null;
    if (route.categoryId === `${language.id}-review`) return reviewCategory(language, loadProgress());
    return languageOf(route.categoryId).categories.find((c) => c.id === route.categoryId) ?? null;
  })();
  // An address for another language's subject switches to that language.
  useEffect(() => {
    if (route.name !== 'game' || !gameCategory || route.categoryId.endsWith('-review')) return;
    const owner = languageOf(route.categoryId);
    if (owner.id !== settings.language) updateSettings({ language: owner.id });
  });
  // Addresses that cannot be shown (a finished review, a summary after a refresh) fall back to Play.
  const lost =
    (route.name === 'game' && !gameCategory) ||
    (route.name === 'summary' && !carried.current.summary) ||
    (route.name === 'replay' && !carried.current.replay);
  useEffect(() => {
    if (!lost) return;
    window.history.replaceState(null, '', formatRoute({ name: 'play' }));
    setRoute({ name: 'play' });
  }, [lost]);

  const gameSettings = devOn ? settings : { ...settings, showLevels: false };
  const { summary, replay: replaying, challenge, resume, hunt } = carried.current;
  const game = (category: Category, start?: StartFrom) => (
    <GameScreen
      key={visit}
      resume={!start && resume?.categoryId === category.id ? resume : undefined}
      category={category}
      settings={gameSettings}
      language={language}
      start={start}
      classic={!start && resume?.categoryId === category.id ? resume.classic : !start && !hunt}
      devMode={devOn}
      onSettings={updateSettings}
      onFinish={(data) => go({ name: 'summary' }, { summary: data })}
      onHome={home}
    />
  );

  return (
    <MotionConfig reducedMotion={settings.motion === 'off' ? 'always' : 'user'}>
      <ToastProvider>
        <Shell
          route={route}
          onNavigate={navigate}
          language={language}
          onLanguage={(id) => {
            updateSettings({ language: id });
            if (['game', 'replay', 'summary'].includes(route.name)) home();
          }}
          mode={settings.mode}
          onMode={(mode) => updateSettings({ mode })}
          onSettings={() => setSettingsOpen(true)}
          due={dueCount(language, loadProgress())}
          dev={devOn}
          onNotes={() => setNotesOpen(true)}
          onFeedback={() => setFeedbackOpen(true)}
        >
          <Suspense fallback={<ScreenLoading />}>
            {route.name === 'progress' && (
              <ProgressPage language={language} devMode={devOn} onPlay={(id) => go({ name: 'game', categoryId: id })} />
            )}
            {route.name === 'review' && (
              <ReviewPage
                language={language}
                onStart={() => go({ name: 'game', categoryId: `${language.id}-review` })}
                onReplay={replay}
                onHome={home}
              />
            )}
            {route.name === 'play' && (
              <HomePage
                settings={settings}
                onSettings={updateSettings}
                language={language}
                onPlay={(c) => play(c)}
                onHunt={(c) => play(c, true)}
                onReview={() => go({ name: 'game', categoryId: `${language.id}-review` })}
                onDaily={() => navigate('daily')}
                onTutorial={() => navigate('tutorial')}
                onPlacement={() => navigate('placement')}
                onResume={(saved) => {
                  const owner = languageOf(saved.categoryId);
                  if (owner.id !== settings.language) updateSettings({ language: owner.id });
                  go({ name: 'game', categoryId: saved.categoryId }, { resume: saved });
                }}
              />
            )}
            {route.name === 'game' && gameCategory && game(gameCategory)}
            {route.name === 'replay' && replaying && game(replaying.category, replaying.start)}
            {route.name === 'trial' && (
              <TimeTrial
                key={visit}
                settings={settings}
                onHome={home}
                challenge={challenge?.kind === 'trial' ? challenge : undefined}
              />
            )}
            {route.name === 'daily' && (
              <DailyPuzzle
                key={visit}
                settings={settings}
                onHome={home}
                challenge={challenge?.kind === 'puzzle' ? challenge : undefined}
              />
            )}
            {route.name === 'welcome' && (
              <Welcome
                language={language}
                onNew={() => {
                  updateSettings({ welcomed: true });
                  navigate('tutorial');
                }}
                onReturning={() => {
                  updateSettings({ welcomed: true });
                  home();
                }}
                onPlacement={() => {
                  updateSettings({ welcomed: true });
                  navigate('placement');
                }}
              />
            )}
          {route.name === 'placement' && <Placement key={language.id} language={language} onDone={home} />}
          {route.name === 'tutorial' && <Tutorial language={language} onDone={home} />}
            {route.name === 'sandbox' && devOn && (
              <Sandbox
                language={language}
                onHome={home}
                onPlay={() => play(language.categories[0])}
                onSummary={(data) => go({ name: 'summary' }, { summary: data })}
                onPlayPosition={(fen) => {
                  const category = language.categories[0];
                  go(
                    { name: 'replay' },
                    {
                      replay: {
                        category,
                        start: {
                          fen,
                          phraseId: category.phrases[0].id,
                          slot: 0,
                        },
                      },
                    },
                  );
                }}
              />
            )}
            {route.name === 'summary' && summary && (
              <Summary data={summary} language={language} onAgain={() => play(summary.category)} onHome={home} />
            )}
          </Suspense>
        </Shell>
        <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Settings" width="lg">
          <SettingsList settings={settings} onSettings={updateSettings} />
        </Dialog>
        <Suspense fallback={null}>
          {notesOpen && (
            <DevNotes
              screen={route.name === 'game' ? `game: ${gameCategory?.name ?? route.categoryId}` : route.name}
              context={`${language.name} · bot ${settings.botElo} · ${window.innerWidth}px wide`}
              onClose={() => setNotesOpen(false)}
            />
          )}
          {feedbackOpen && (
            <Feedback
              screen={route.name === 'game' ? `game: ${gameCategory?.name ?? route.categoryId}` : route.name}
              context={`${language.name} · bot ${settings.botElo} · ${window.innerWidth}px wide`}
              onClose={() => setFeedbackOpen(false)}
            />
          )}
        </Suspense>
      </ToastProvider>
    </MotionConfig>
  );
}
