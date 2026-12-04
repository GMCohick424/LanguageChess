import { ArrowLeft, FlaskConical, Monitor, Moon, Puzzle, Repeat, Settings as Gear, StickyNote,
  MessageSquare, Sun, Swords, Timer, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { LANGUAGES, type Language } from '../content/languages';
import type { Mode } from '../storage/settings';
import { Chip, IconButton, cn } from '../ui';
import { isFullScreen, isImmersive, navFor, type Route, type RouteName } from './routes';

interface NavItem {
  name: RouteName;
  label: string;
  icon: ReactNode;
}

const NAV: NavItem[] = [
  { name: 'play', label: 'Play', icon: <Swords size={20} /> },
  { name: 'review', label: 'Review', icon: <Repeat size={20} /> },
  { name: 'daily', label: 'Daily puzzle', icon: <Puzzle size={20} /> },
  { name: 'trial', label: 'Time trial', icon: <Timer size={20} /> },
  { name: 'progress', label: 'Progress', icon: <TrendingUp size={20} /> },
];

const MODE_NEXT: Record<Mode, Mode> = { dark: 'light', light: 'system', system: 'dark' };
const MODE_ICON: Record<Mode, ReactNode> = { dark: <Moon size={18} />, light: <Sun size={18} />, system: <Monitor size={18} /> };
const MODE_NAME: Record<Mode, string> = { dark: 'Dark', light: 'Light', system: 'System' };

interface Props {
  route: Route;
  onNavigate: (name: RouteName) => void;
  language: Language;
  onLanguage: (id: string) => void;
  mode: Mode;
  onMode: (mode: Mode) => void;
  onSettings: () => void;
  /** Words due for review, shown as a count on the Review item. */
  due: number;
  /** Dev mode: shows the sandbox, notes and the version. */
  dev: boolean;
  onNotes: () => void;
  onFeedback: () => void;
  children: ReactNode;
}

function Logo({ compact, narrow }: { compact?: boolean; narrow?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 font-bold text-base tracking-tight">
      <span className="size-9 rounded-control bg-accent text-accent-ink grid place-items-center text-xl leading-none shadow-1" aria-hidden>
        ♞
      </span>
      {!compact && <span className={cn(narrow && 'max-[430px]:hidden')}>LanguageChess</span>}
    </span>
  );
}

function LanguageSelect({ language, onLanguage, className }: { language: Language; onLanguage: (id: string) => void; className?: string }) {
  return (
    <select
      aria-label="Language to learn"
      value={language.id}
      onChange={(e) => onLanguage(e.target.value)}
      className={cn(
        'h-10 rounded-control bg-raised border border-line px-2.5 text-sm font-semibold cursor-pointer hover:border-line-strong transition-colors duration-(--t-fast)',
        className,
      )}
    >
      {LANGUAGES.map((l) => (
        <option key={l.id} value={l.id}>
          {l.flag} {l.name}
          {l.beta ? ` (preview: ${l.categories.length} ${l.categories.length === 1 ? 'subject' : 'subjects'}${l.unverified ? ', unchecked' : ''})` : ''}
        </option>
      ))}
    </select>
  );
}

/** The frame around every screen: a sidebar on wide windows, a header and tab bar on phones. */
export function Shell({ route, onNavigate, language, onLanguage, mode, onMode, onSettings, due, dev, onNotes, onFeedback, children }: Props) {
  const active = navFor(route);
  if (isFullScreen(route)) return <div className="lc min-h-dvh">{children}</div>;
  const immersive = isImmersive(route);

  const item = (n: NavItem, layoutId: string, vertical: boolean) => {
    const on = active === n.name;
    return (
      <button
        key={n.name}
        type="button"
        aria-current={on ? 'page' : undefined}
        title={n.label}
        onClick={() => onNavigate(n.name)}
        className={cn(
          'relative cursor-pointer font-semibold transition-colors duration-(--t-fast)',
          vertical
            ? 'flex items-center gap-3 h-11 px-3 rounded-control text-sm w-full max-xl:justify-center max-xl:px-0'
            : 'flex-1 flex flex-col items-center justify-center gap-0.5 h-full text-[0.68rem]',
          on ? 'text-ink' : 'text-muted hover:text-ink-2',
        )}
      >
        {on && (
          <motion.span
            layoutId={layoutId}
            className={cn('absolute', vertical ? 'inset-0 rounded-control bg-raised border border-line' : 'top-0 inset-x-5 h-0.5 rounded-full bg-accent')}
            transition={{ type: 'spring', stiffness: 480, damping: 38 }}
          />
        )}
        <span className={cn('relative', on && 'text-accent')}>{n.icon}</span>
        <span className={cn('relative', vertical && 'max-xl:hidden')}>{vertical ? n.label : n.label.split(' ')[0]}</span>
        {n.name === 'review' && due > 0 && (
          <span
            className={cn(
              'min-w-5 h-5 px-1 rounded-full bg-accent text-accent-ink text-xs font-bold grid place-items-center',
              vertical ? 'relative ml-auto max-xl:absolute max-xl:top-1 max-xl:right-2 max-xl:ml-0' : 'absolute top-1.5 left-[calc(50%+6px)]',
            )}
          >
            {due}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="lc min-h-dvh lg:pl-[72px] xl:pl-60">
      {/* Sidebar: wide windows */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[72px] xl:w-60 flex-col gap-1 p-3 border-r border-line bg-surface z-40">
        <button type="button" onClick={() => onNavigate('play')} className="h-12 px-1.5 mb-3 flex items-center cursor-pointer max-xl:justify-center" aria-label="LanguageChess home">
          <span className="xl:hidden"><Logo compact /></span>
          <span className="max-xl:hidden"><Logo /></span>
        </button>
        <nav className="flex flex-col gap-1" aria-label="Main">
          {NAV.map((n) => item(n, 'nav-side', true))}
        </nav>
        <div className="mt-auto flex flex-col gap-2">
          {dev && (
            <div className="flex flex-col gap-1 pb-2 mb-1 border-b border-line">
              <button type="button" onClick={() => onNavigate('sandbox')} title="Sandbox" className={cn('flex items-center gap-3 h-9 px-3 rounded-control text-sm font-semibold cursor-pointer hover:bg-hover max-xl:justify-center max-xl:px-0', route.name === 'sandbox' ? 'text-dev' : 'text-muted')}>
                <FlaskConical size={18} /> <span className="max-xl:hidden">Sandbox</span>
              </button>
              <button type="button" onClick={onNotes} title="Write a dev note" className="flex items-center gap-3 h-9 px-3 rounded-control text-sm font-semibold text-muted cursor-pointer hover:bg-hover max-xl:justify-center max-xl:px-0">
                <StickyNote size={18} /> <span className="max-xl:hidden">Dev note</span>
              </button>
              <span className="max-xl:hidden px-3 pt-1"><Chip tone="dev">v{__APP_VERSION__} · dev</Chip></span>
            </div>
          )}
          <button type="button" onClick={onFeedback} title="Send feedback" className="flex items-center gap-3 h-9 px-3 rounded-control text-sm font-semibold text-muted cursor-pointer hover:bg-hover hover:text-ink transition-colors duration-(--t-fast) max-xl:justify-center max-xl:px-0">
            <MessageSquare size={18} /> <span className="max-xl:hidden">Send feedback</span>
          </button>
          <LanguageSelect language={language} onLanguage={onLanguage} className="w-full max-xl:hidden" />
          <div className="flex gap-1 max-xl:flex-col max-xl:items-center">
            <button type="button" onClick={onSettings} title="Settings" className="flex-1 flex items-center gap-3 h-10 px-3 rounded-control text-sm font-semibold text-ink-2 cursor-pointer hover:bg-hover hover:text-ink transition-colors duration-(--t-fast) max-xl:flex-none max-xl:size-10 max-xl:justify-center max-xl:px-0">
              <Gear size={18} /> <span className="max-xl:hidden">Settings</span>
            </button>
            <IconButton label={`Appearance: ${MODE_NAME[mode]}. Click to change.`} onClick={() => onMode(MODE_NEXT[mode])}>
              {MODE_ICON[mode]}
            </IconButton>
          </div>
        </div>
      </aside>

      {/* Header: phones */}
      <header className="lg:hidden sticky top-0 z-40 h-14 px-3 flex items-center justify-between gap-2 border-b border-line bg-surface/90 backdrop-blur pt-[env(safe-area-inset-top)]">
        {immersive ? (
          <button type="button" onClick={() => onNavigate('play')} className="flex items-center gap-1.5 h-10 pr-3 text-sm font-semibold text-ink-2 cursor-pointer">
            <ArrowLeft size={18} /> Back
          </button>
        ) : (
          <Logo narrow />
        )}
        <div className="flex items-center gap-1 min-w-0">
          {dev && (
            <IconButton label="Write a dev note" onClick={onNotes} className="text-dev">
              <StickyNote size={18} />
            </IconButton>
          )}
          <IconButton label="Send feedback" onClick={onFeedback}>
            <MessageSquare size={18} />
          </IconButton>
          {!immersive && <LanguageSelect language={language} onLanguage={onLanguage} className="min-w-0 max-w-36" />}
          <IconButton label="Settings" onClick={onSettings}>
            <Gear size={18} />
          </IconButton>
        </div>
      </header>

      {/* Clipped sideways: a hidden tooltip near the right edge must not widen the page on a phone,
          which would also push fixed panels off the screen. */}
      <div className={cn('overflow-x-clip', !immersive && 'max-lg:pb-20')}>{children}</div>

      {/* Tab bar: phones */}
      {!immersive && (
        <nav aria-label="Main" className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 flex border-t border-line bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
          {NAV.map((n) => item(n, 'nav-tab', false))}
        </nav>
      )}
    </div>
  );
}
