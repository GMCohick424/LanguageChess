import type { Cefr } from './types';

/**
 * The six CEFR levels, in order, with a plain name and what a learner can do at each.
 *
 * Sources:
 * - "can" lines are shortened from the Council of Europe's self-assessment grid
 *   (© Council of Europe), read in its Italian edition.
 * - Which Italian grammar and subjects sit at A1 to B2 follows the University of Genoa's
 *   "Sillabo della lingua italiana, livelli A1, A2, B1, B2" (Centro Linguistico di Ateneo, 2020).
 *   That syllabus stops at B2; nothing here for C1 and C2 comes from a syllabus.
 */
export const CEFR: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const LEVEL_INFO: Record<Cefr, { name: string; band: string; can: string }> = {
  A1: {
    name: 'Beginner',
    band: 'Basic user',
    can: 'Understand and use familiar everyday expressions, introduce yourself, and ask and answer simple questions about where you live, people you know and things you need, when the other person speaks slowly.',
  },
  A2: {
    name: 'Elementary',
    band: 'Basic user',
    can: 'Handle short, routine exchanges about family, shopping, work and your surroundings, read menus and timetables, and describe your background and recent past in simple terms.',
  },
  B1: {
    name: 'Intermediate',
    band: 'Independent user',
    can: 'Deal with most situations while travelling, join unprepared conversations on familiar subjects, describe experiences, hopes and plans, and briefly give reasons for an opinion.',
  },
  B2: {
    name: 'Upper intermediate',
    band: 'Independent user',
    can: 'Talk with native speakers fluently enough that neither side strains, follow the news and most films, and argue a point of view, giving the advantages and disadvantages of each option.',
  },
  C1: {
    name: 'Advanced',
    band: 'Proficient user',
    can: 'Express yourself fluently without searching for words, use the language flexibly in social and professional life, and follow long or loosely structured speech and complex texts.',
  },
  C2: {
    name: 'Proficient',
    band: 'Proficient user',
    can: 'Understand practically everything heard or read, take part in any discussion with ease, and express fine shades of meaning precisely, including idiom and colloquial speech.',
  },
};

/** A grammar point or tense that belongs to a level, and the subject that practises it, if one exists. */
export interface CurriculumItem {
  /** English name, with the language's own term where it helps: "Past tense (passato prossimo)". */
  name: string;
  /** Id of the subject that teaches it. Without one it is listed as not yet written. */
  subject?: string;
}

export interface LevelPlan {
  /** Tenses and grammar a learner is expected to produce at this level. */
  grammar: CurriculumItem[];
  /** Everyday themes the level covers, for vocabulary. */
  themes: string[];
  /** Set when the list does not come from a syllabus. */
  unsourced?: boolean;
}

export type Curriculum = Partial<Record<Cefr, LevelPlan>>;
