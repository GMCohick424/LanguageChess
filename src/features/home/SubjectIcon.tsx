import {
  CloudSun,
  Compass,
  FastForward,
  GitBranch,
  Hand,
  Handshake,
  HeartPulse,
  History,
  House,
  Hourglass,
  Luggage,
  MessagesSquare,
  RefreshCcw,
  Shapes,
  Clock,
  ArrowLeftRight, AtSign, BookOpen, Briefcase, CircleHelp, Combine, CornerDownRight, Feather, Globe, Hash, Landmark, Leaf, Link2,
  Megaphone, MessageCircle, Newspaper, Quote, Repeat2, Rewind, Scale, ScrollText, Smartphone, Sparkles, Split, Timer, TriangleAlert, Undo2, Wrench, Zap,
  TrainFront,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import type { Category } from '../../content/types';
import { cn } from '../../ui';

/** One line-drawn icon per subject, by id. Subjects without one get a neutral shape. */
const ICONS: Record<string, LucideIcon> = {
  basics: Hand,
  starters: MessagesSquare,
  people: Handshake,
  family: Users,
  food: UtensilsCrossed,
  directions: Compass,
  weather: CloudSun,
  home: House,
  travel: TrainFront,
  health: HeartPulse,
  presente: Clock,
  passato: History,
  imperfetto: Hourglass,
  futuro: FastForward,
  condizionale: GitBranch,
  riflessivi: RefreshCcw,
  comparativi: Scale,
  indiretti: CornerDownRight,
  ne: Hash,
  relativi: Link2,
  ipotetico: Split,
  'si-impersonale': Globe,
  'imperativo-pronomi': Megaphone,
  causativi: Wrench,
  'futuro-anteriore': Timer,
  'condizionale-passato': Undo2,
  colloquio: Briefcase,
  ambiente: Leaf,
  reclami: TriangleAlert,
  congiuntivo: CircleHelp,
  'congiuntivo-passato': Rewind,
  trapassato: Repeat2,
  combinati: Combine,
  gerundio: Zap,
  'discorso-indiretto': Quote,
  tecnologia: Smartphone,
  notizie: Newspaper,
  proverbi: ScrollText,
  'congiuntivo-imperfetto': Sparkles,
  'ipotetico-2': ArrowLeftRight,
  passivo: BookOpen,
  remoto: Landmark,
  formale: Feather,
  'modi-di-dire': MessageCircle,
  colloquiale: AtSign,
};
// The starter languages name their subjects "es-basics", "fr-travel"…
const iconFor = (id: string): LucideIcon =>
  ICONS[id] ?? (id.endsWith('-basics') ? Hand : id.endsWith('-travel') ? Luggage : Shapes);

/** "Vocabulary" for everyday subjects, "Grammar" for tenses and grammar points. */
export const kindOf = (c: Category) => (c.group === 'grammar' ? 'Grammar' : 'Vocabulary');

/**
 * A subject's icon in a small tile. The two kinds look different at a glance: everyday subjects
 * sit on a plain tile, grammar and tenses on a tinted one.
 */
export function SubjectIcon({ category, size = 'md', className }: { category: Category; size?: 'sm' | 'md'; className?: string }) {
  const Icon = iconFor(category.id);
  const grammar = category.group === 'grammar';
  return (
    <span
      aria-hidden
      className={cn(
        'shrink-0 grid place-items-center rounded-control border',
        size === 'md' ? 'size-11' : 'size-6 rounded-md',
        grammar ? 'bg-accent-soft border-accent/40 text-accent' : 'bg-raised border-line-strong text-ink',
        className,
      )}
    >
      <Icon size={size === 'md' ? 21 : 14} strokeWidth={size === 'md' ? 1.9 : 2.1} />
    </span>
  );
}
