import { useMemo, useState } from 'react';
import { pointsFor, type Language } from '../../../content/languages';
import { Card, Chip, Eyebrow, cn } from '../../../ui';
import { lookup } from '../../game/lesson';
import { devInput } from '../bits';
import { contentHealth, type Health } from './health';

const MAX_SHOWN = 60;

/** Every subject, sentence, word tile and word fact, searchable, for proofreading without playing. */
function Browser({ language }: { language: Language }) {
  const [subject, setSubject] = useState(language.categories[0].id);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const found = useMemo(() => {
    const cats = q ? language.categories : language.categories.filter((c) => c.id === subject);
    return cats.flatMap((c) =>
      c.phrases
        .filter(
          (p) =>
            !q ||
            p.id === q ||
            p.it.toLowerCase().includes(q) ||
            p.en.toLowerCase().includes(q) ||
            p.words.some((w) => w.it === q || w.en.toLowerCase() === q),
        )
        .map((p) => ({ c, p })),
    );
  }, [language, subject, q]);
  const current = language.categories.find((c) => c.id === subject)!;

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <Eyebrow>Content browser</Eyebrow>
        <p className="text-sm text-muted mt-1">
          Everything a player can meet in {language.name}: each sentence, the meaning on each word tile, the word's
          grammar facts, its close words, and the notes the sentence shows. Search looks in every subject.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <select className={cn(devInput, 'max-w-72')} value={subject} aria-label="Subject" onChange={(e) => setSubject(e.target.value)} disabled={q !== ''}>
          {language.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.level ?? '—'} · {c.name} ({c.phrases.length})
            </option>
          ))}
        </select>
        <input className={cn(devInput, 'flex-1 min-w-48')} value={query} placeholder="Search a word, a sentence or an id (mai, never, tp-2)" aria-label="Search" onChange={(e) => setQuery(e.target.value)} />
      </div>
      {!q && (
        <div className="text-sm text-ink-2">
          <p>{current.description}</p>
          {current.outcome && <p className="text-muted mt-1">After it: {current.outcome}</p>}
          {current.tip && (
            <p className="mt-2 rounded-control border border-line bg-raised px-3 py-2">
              <span className="font-semibold">How to remember:</span> {current.tip}
            </p>
          )}
        </div>
      )}
      <p className="text-xs text-muted">
        {found.length} {found.length === 1 ? 'sentence' : 'sentences'}
        {found.length > MAX_SHOWN && `, showing the first ${MAX_SHOWN}`}
      </p>
      <ul className="list-none flex flex-col gap-3">
        {found.slice(0, MAX_SHOWN).map(({ c, p }) => {
          const points = pointsFor(language, p);
          return (
            <li key={p.id} className="rounded-control border border-line p-3 flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-mono text-xs text-faint">{p.id}</span>
                <span className="font-semibold">{p.it}</span>
                <span className="text-muted">{p.en}</span>
                {q && <span className="text-xs text-faint">· {c.name}</span>}
              </div>
              <div className="overflow-x-auto">
                <table className="text-sm w-full [&_td]:align-top [&_td]:py-1 [&_td]:pr-4 [&_tr]:border-t [&_tr]:border-line">
                  <tbody>
                    {p.words.map((w, i) => {
                      const info = language.wordInfo(p.id, w.it);
                      const e = lookup(language.lexicon, p.id, w.it);
                      const close = [
                        ...(e.syn ?? []).map((x) => `≈ ${x.it} (${x.en})`),
                        ...(e.ant ?? []).map((x) => `≠ ${x.it} (${x.en})`),
                        ...(e.forms ?? []).map((x) => `~ ${x.it} (${x.en})`),
                        ...(p.open?.[i] ?? []).map((x) => `or ${x.it} (${x.en})`),
                      ];
                      return (
                        <tr key={i}>
                          <td className="font-semibold whitespace-nowrap">{w.it}</td>
                          <td className="whitespace-nowrap">{w.en}</td>
                          <td className="text-muted min-w-56">
                            {info ? (
                              <>
                                <span className="text-ink-2">{info.pos}</span>
                                {info.detail && ` — ${info.detail}`}
                              </>
                            ) : (
                              <span className="text-faint">no word facts</span>
                            )}
                          </td>
                          <td className="text-muted">{close.join(', ')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {p.note && <p className="text-sm text-ink-2">{p.note}</p>}
              {points.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {points.map((pt) => (
                    <Chip key={pt.id} tone="hint">
                      {pt.title}
                    </Chip>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** For each "differs from English" note, the sentences that show it. */
function NoteFinder({ language }: { language: Language }) {
  const points = language.points ?? [];
  const all = useMemo(() => language.categories.flatMap((c) => c.phrases), [language]);
  if (points.length === 0)
    return (
      <Card>
        <Eyebrow>Note finder</Eyebrow>
        <p className="text-sm text-muted mt-1">{language.name} has no "differs from English" notes yet.</p>
      </Card>
    );
  return (
    <Card className="flex flex-col gap-3">
      <div>
        <Eyebrow>Note finder</Eyebrow>
        <p className="text-sm text-muted mt-1">
          All {points.length} notes on how {language.name} differs from English, each with the sentences that show it.
          Open one to check it sits on the right sentences.
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        {points.map((pt) => {
          const on = all.filter((p) => pointsFor(language, p).includes(pt));
          return (
            <details key={pt.id} className="rounded-control border border-line text-sm">
              <summary className="cursor-pointer px-3 py-2 flex items-baseline gap-2">
                <span className="flex-1 min-w-0">
                  <em className="font-semibold">{pt.example}</em> <span className="text-ink-2">— {pt.title}</span>
                </span>
                <span className={cn('tabular-nums text-xs', on.length ? 'text-muted' : 'text-bad')}>
                  {on.length} {on.length === 1 ? 'sentence' : 'sentences'}
                </span>
              </summary>
              <div className="px-3 pb-3 flex flex-col gap-2">
                <p className="text-ink-2">{pt.body}</p>
                <ul className="list-none text-muted">
                  {on.map((p) => (
                    <li key={p.id}>
                      <span className="font-mono text-xs text-faint">{p.id}</span> <span className="text-ink-2">{p.it}</span> — {p.en}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          );
        })}
      </div>
    </Card>
  );
}

function Row({ title, count, children }: { title: string; count: number; children?: React.ReactNode }) {
  return (
    <details className="rounded-control border border-line text-sm">
      <summary className="cursor-pointer px-3 py-2 flex items-baseline gap-2">
        <span className="flex-1">{title}</span>
        <Chip tone={count === 0 ? 'good' : 'neutral'}>{count === 0 ? 'none' : count}</Chip>
      </summary>
      {count > 0 && <div className="px-3 pb-3 text-muted">{children}</div>}
    </details>
  );
}

const groups = (list: Health['noNote']) =>
  list.map((g) => (
    <p key={g.name}>
      <span className="text-ink-2">{g.name}:</span> <span className="font-mono text-xs">{g.ids.join(' ')}</span>
    </p>
  ));
const total = (list: Health['noNote']) => list.reduce((n, g) => n + g.ids.length, 0);

/** Gaps in the content. None is an error; each is something that could be filled in. */
function HealthReport({ language }: { language: Language }) {
  const h = useMemo(() => contentHealth(language), [language]);
  return (
    <Card className="flex flex-col gap-3">
      <div>
        <Eyebrow>Content health</Eyebrow>
        <p className="text-sm text-muted mt-1">Gaps in {language.name}. None of these breaks the game; each is something that could be filled in.</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Row title="Grammar points in the level plan with no subject" count={h.unlinked.length}>
          {h.unlinked.map((u) => (
            <p key={u.level + u.name}>
              <span className="text-ink-2">{u.level}</span> {u.name}
            </p>
          ))}
        </Row>
        <Row title="Subjects with fewer than eight sentences" count={h.short.length}>
          {h.short.map((s) => `${s.name} (${s.count})`).join(', ')}
        </Row>
        <Row title="Sentences where no word has a close word, opposite or other form" count={total(h.noCloseWords)}>
          {groups(h.noCloseWords)}
        </Row>
        <Row title='Sentences that show no "differs from English" note' count={total(h.noNote)}>
          {groups(h.noNote)}
        </Row>
        <Row title="Grammar subjects with no memory tip" count={h.noTip.length}>
          {h.noTip.join(', ')}
        </Row>
        <Row title="Sentences with no explanation" count={h.noExplanation.length}>
          <span className="font-mono text-xs">{h.noExplanation.join(' ')}</span>
        </Row>
        <Row title="Subjects with no level" count={h.noLevel.length}>
          {h.noLevel.join(', ')}
        </Row>
        <Row title="Words with no grammar facts" count={h.noWordInfo.length}>
          <span className="font-mono text-xs">{h.noWordInfo.join(' ')}</span>
        </Row>
        <Row title="The same sentence in two places" count={h.duplicates.length}>
          {h.duplicates.map((d) => (
            <p key={d.it}>
              {d.it} <span className="font-mono text-xs">{d.ids.join(' ')}</span>
            </p>
          ))}
        </Row>
      </div>
    </Card>
  );
}

export function ContentTab({ language }: { language: Language }) {
  return (
    <>
      <Browser key={language.id} language={language} />
      <NoteFinder language={language} />
      <HealthReport language={language} />
    </>
  );
}
