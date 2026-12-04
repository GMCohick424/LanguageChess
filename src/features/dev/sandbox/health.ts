import { pointsFor, type Language } from '../../../content/languages';
import { CEFR } from '../../../content/levels';
import { lookup } from '../../game/lesson';

/** Gaps in a language's content, for the Sandbox's health report. Nothing here is an error. */
export interface Health {
  /** Subjects with fewer than eight sentences. */
  short: { name: string; count: number }[];
  /** Grammar subjects with no memory tip. */
  noTip: string[];
  /** Sentences with no explanation. */
  noExplanation: string[];
  /** Per subject: sentences in which no word has a close word, opposite or other form. */
  noCloseWords: { name: string; ids: string[] }[];
  /** Per subject: sentences that show no "differs from English" note. */
  noNote: { name: string; ids: string[] }[];
  /** Grammar points of the level plan that no subject teaches yet. */
  unlinked: { level: string; name: string }[];
  /** Subjects with no level. */
  noLevel: string[];
  /** The same sentence used in two places. */
  duplicates: { it: string; ids: string[] }[];
  /** Words with no part-of-speech entry (only languages that have them are checked). */
  noWordInfo: string[];
}

const FULL = 8;

export function contentHealth(language: Language): Health {
  const cats = language.categories;
  const all = cats.flatMap((c) => c.phrases);
  const perSubject = (keep: (id: string) => boolean) =>
    cats
      .map((c) => ({ name: c.name, ids: c.phrases.filter((p) => keep(p.id)).map((p) => p.id) }))
      .filter((x) => x.ids.length > 0);
  const byId = new Map(all.map((p) => [p.id, p]));
  const hasClose = (id: string) =>
    byId.get(id)!.words.some((w) => {
      const e = lookup(language.lexicon, id, w.it);
      return Boolean(e.syn?.length || e.ant?.length || e.forms?.length);
    });
  const sentences = new Map<string, string[]>();
  for (const p of all) sentences.set(p.it.toLowerCase(), [...(sentences.get(p.it.toLowerCase()) ?? []), p.id]);
  const hasInfo = all.some((p) => p.words.some((w) => language.wordInfo(p.id, w.it)));
  return {
    short: cats.filter((c) => c.phrases.length < FULL).map((c) => ({ name: c.name, count: c.phrases.length })),
    noTip: cats.filter((c) => c.group === 'grammar' && !c.tip).map((c) => c.name),
    noExplanation: all.filter((p) => !p.note).map((p) => p.id),
    noCloseWords: perSubject((id) => !hasClose(id)),
    noNote: language.points ? perSubject((id) => pointsFor(language, byId.get(id)!).length === 0) : [],
    unlinked: CEFR.flatMap((level) =>
      (language.curriculum?.[level]?.grammar ?? [])
        .filter((g) => !cats.some((c) => c.id === g.subject))
        .map((g) => ({ level, name: g.name })),
    ),
    noLevel: cats.filter((c) => !c.level).map((c) => c.name),
    duplicates: [...sentences].filter(([, ids]) => ids.length > 1).map(([it, ids]) => ({ it, ids })),
    noWordInfo: hasInfo
      ? [...new Set(all.flatMap((p) => p.words.filter((w) => !language.wordInfo(p.id, w.it)).map((w) => `${p.id}:${w.it}`)))]
      : [],
  };
}
