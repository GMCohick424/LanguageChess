import { describe, expect, it } from 'vitest';
import { categories, lexicon, wordInfo } from '../data/italian';
import { countSentences, joinPieces, storyTrees, type Branch } from '../data/italian/story';
import { phrase, type Lexicon } from '../data/types';
import {
  assignLabels,
  builtSentence,
  pickPhrase,
  situationTags,
  type Situation,
  createLesson,
  currentPhrase,
  distractorPool,
  lookup,
  moveKey,
  nextWord,
  recordChoice,
  type Candidate,
} from './lesson';

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const c = (from: string, to: string, san: string, score: number, piece = 'p'): Candidate => ({
  from,
  to,
  san,
  score,
  piece,
});

// Strongest first: one best, two good alternatives, a middling move, two weak ones.
const cands: Candidate[] = [
  c('g1', 'f3', 'Nf3', 30, 'n'),
  c('e2', 'e4', 'e4', 25),
  c('d2', 'd4', 'd4', 10),
  c('c2', 'c3', 'c3', -15),
  c('f2', 'f3', 'f3', -60),
  c('g2', 'g4', 'g4', -120),
];

const lex: Lexicon = {
  vicino: { syn: [{ it: 'accanto', en: 'beside' }], ant: [{ it: 'lontano', en: 'far' }] },
};
const five = { maxLabels: 5, goodLoss: 35, weakLoss: 70 };
const vicino = { it: 'vicino', en: 'near' };

describe('content', () => {
  it('has well-formed categories', () => {
    expect(categories.length).toBeGreaterThanOrEqual(16);
    for (const g of categories.filter((x) => x.group === 'grammar')) expect(g.tip?.length, g.id).toBeGreaterThan(60);
    const ids = new Set<string>();
    for (const c of categories) {
      expect(c.phrases.length).toBeGreaterThanOrEqual(8);
      for (const p of c.phrases) {
        expect(ids.has(p.id)).toBe(false);
        ids.add(p.id);
        expect(p.words.length).toBeGreaterThanOrEqual(3);
        for (const w of p.words) {
          expect(w.it).toMatch(/\S/);
          expect(w.en).toMatch(/\S/);
        }
      }
    }
  });

  it('rejects mismatched glosses', () => {
    expect(() => phrase('x', 'Hi', 'Ciao a tutti', ['hi'])).toThrow();
  });

  it('leaves enough distractors for every phrase', () => {
    for (const c of categories) {
      for (const p of c.phrases) {
        expect(distractorPool(c.phrases, p).length).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

describe('assignLabels', () => {
  const cat = categories[0];
  const current = cat.phrases.find((p) => p.words.some((w) => w.it === 'vicino'))!;
  const pool = distractorPool(cat.phrases, current);

  it('puts the target on the best move, a close word on a good move, the opposite on a weak move', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const labels = assignLabels(cands, vicino, pool, lex.vicino, current.words, five, seeded(seed));
      const by = (r: string) => labels.filter((l) => l.relation === r);
      expect(by('target')).toHaveLength(1);
      expect(by('target')[0]).toMatchObject({ san: 'Nf3', loss: 0, word: vicino });
      expect(by('synonym')).toHaveLength(1);
      expect(by('synonym')[0]).toMatchObject({ san: 'e4', word: { it: 'accanto' } });
      expect(by('synonym')[0].loss).toBeLessThanOrEqual(five.goodLoss);
      expect(by('antonym')).toHaveLength(1);
      expect(by('antonym')[0]).toMatchObject({ san: 'g4', word: { it: 'lontano' } });
      expect(by('antonym')[0].loss).toBeGreaterThanOrEqual(five.weakLoss);
      expect(labels).toHaveLength(5);
      expect(new Set(labels.map((l) => l.word.it)).size).toBe(labels.length);
      expect(new Set(labels.map(moveKey)).size).toBe(labels.length);
    }
  });

  it('falls back to unrelated words on the worst moves when the word has no relatives', () => {
    const labels = assignLabels(cands, current.words[0], pool, {}, current.words, five, seeded(4));
    expect(labels.filter((l) => l.relation === 'target')).toHaveLength(1);
    const wrong = labels.filter((l) => l.relation !== 'target');
    expect(wrong.every((l) => l.relation === 'unrelated')).toBe(true);
    expect(wrong.map((l) => l.san)).toContain('g4');
  });

  it('never uses a word from the current phrase, or one with the same meaning, as a wrong answer', () => {
    const inPhrase = new Set(current.words.map((w) => w.it));
    for (let seed = 1; seed <= 25; seed++) {
      const labels = assignLabels(cands, current.words[0], pool, lookup(lexicon, current.id, current.words[0].it), current.words, five, seeded(seed));
      for (const l of labels.filter((x) => x.relation !== 'target')) {
        expect(inPhrase.has(l.word.it)).toBe(false);
        // A close word may share the meaning; an unrelated one must not.
        if (l.relation === 'unrelated') expect(l.word.en).not.toBe(current.words[0].en);
      }
    }
  });

  it('labels two different pieces heading for the same square separately', () => {
    const same = [c('g1', 'f3', 'Nf3', 30, 'n'), c('d1', 'f3', 'Qf3', 20, 'q'), c('a2', 'a3', 'a3', -100)];
    const labels = assignLabels(same, vicino, pool, lex.vicino, current.words, five, seeded(2));
    const onF3 = labels.filter((l) => l.to === 'f3');
    expect(onF3).toHaveLength(2);
    expect(onF3.find((l) => l.piece === 'n')!.relation).toBe('target');
    expect(onF3.find((l) => l.piece === 'q')!.relation).toBe('synonym');
  });

  it('labels as many moves as asked, from nearly-best down to the very worst', () => {
    const many = Array.from({ length: 30 }, (_, i) => c('a1', `x${i}`, `m${i}`, 30 - i * 20));
    for (const n of [2, 6, 12, 30]) {
      const labels = assignLabels(many, vicino, pool, lex.vicino, current.words, { ...five, maxLabels: n }, seeded(n));
      expect(labels).toHaveLength(n);
      expect(labels.some((l) => l.relation === 'target')).toBe(true);
      if (n > 2) expect(labels.some((l) => l.san === 'm29')).toBe(true);
    }
  });

  it('puts wrong forms on the least-bad moves and opposites on the worst', () => {
    const entry = {
      ant: [{ it: 'lontano', en: 'far' }],
      forms: [
        { it: 'vicina', en: 'near (fem.)' },
        { it: 'vicini', en: 'near (pl.)' },
      ],
    };
    const labels = assignLabels(cands, vicino, pool, entry, current.words, { ...five, maxLabels: 6 }, seeded(3));
    const forms = labels.filter((l) => l.relation === 'form');
    const antonym = labels.find((l) => l.relation === 'antonym')!;
    expect(forms).toHaveLength(2);
    expect(antonym.san).toBe('g4');
    for (const f of forms) expect(f.loss).toBeLessThan(antonym.loss);
    expect(forms.map((f) => f.san).sort()).toEqual(['d4', 'e4']);
  });

  it('prefers a lexicon entry written for one phrase', () => {
    const l: Lexicon = { ho: { syn: [{ it: 'possiedo', en: 'I own' }] }, 'pp-1:ho': { forms: [{ it: 'sono', en: 'I am' }] } };
    expect(lookup(l, 'pp-1', 'ho').forms).toHaveLength(1);
    expect(lookup(l, 'tr-4', 'ho').syn).toHaveLength(1);
    expect(lookup(l, 'tr-4', 'nope')).toEqual({});
  });

  it('handles forced moves and empty input', () => {
    expect(assignLabels([], vicino, pool)).toEqual([]);
    const one = assignLabels([cands[0]], vicino, pool, lex.vicino);
    expect(one).toHaveLength(1);
    expect(one[0].relation).toBe('target');
  });
});

describe('word info', () => {
  it('describes every word of every phrase', () => {
    const missing: string[] = [];
    for (const cat of categories)
      for (const p of cat.phrases) for (const w of p.words) if (!wordInfo(p.id, w.it)) missing.push(`${p.id}:${w.it}`);
    expect(missing).toEqual([]);
  });

  it('prefers the entry for one phrase', () => {
    expect(wordInfo('pe-13', 'lavoro')?.pos).toBe('verb');
    expect(wordInfo('pe-5', 'lavoro')?.pos).toBe('noun');
  });
});

describe('open choices', () => {
  const all = categories.flatMap((cat) => cat.phrases);
  const open = all.filter((p) => p.open);

  it('marks open phrases with a blank in the English', () => {
    expect(open.length).toBeGreaterThanOrEqual(15);
    for (const p of open) {
      expect(p.en, p.id).toContain('___');
      for (const [i, alts] of Object.entries(p.open!)) {
        expect(p.words[Number(i)], p.id).toBeDefined();
        expect(alts.length).toBeGreaterThan(0);
        expect(p.it.toLowerCase(), p.id).toContain(p.words[Number(i)].it);
      }
    }
    for (const p of all.filter((x) => !x.open)) expect(p.en, p.id).not.toContain('___');
  });

  it('puts the other right answers on the other good moves', () => {
    const p = all.find((x) => x.id === 'fa-1')!;
    const labels = assignLabels(cands, p.words[3], [], { options: p.open![3] }, p.words, { ...five, maxLabels: 6 }, seeded(5));
    const options = labels.filter((l) => l.relation === 'option');
    expect(options.length).toBeGreaterThanOrEqual(2);
    for (const o of options) expect(o.loss).toBeLessThanOrEqual(five.goodLoss * 2);
    expect(labels.find((l) => l.relation === 'target')!.san).toBe('Nf3');
  });

  it('builds the sentence with the chosen word', () => {
    const p = all.find((x) => x.id === 'tr-2')!;
    let s = createLesson([p], seeded(1));
    p.words.forEach((_, i) => {
      s = recordChoice(s, 'correct', undefined, seeded(1), i === 4 ? { it: 'milano', en: 'Milan' } : undefined).state;
    });
    const built = builtSentence(p, s.completed[0].slots);
    expect(built.it).toBe('Vorrei un biglietto per Milano.');
    expect(built.en).toBe('I would like a ticket to Milan.');
    expect(builtSentence(p, []).en).toBe('I would like a ticket to _____.');
  });
});

describe('picking a phrase for the position', () => {
  const quiet: Situation = {
    goodMoves: 1,
    inCheck: false,
    bestIsCapture: false,
    bestIsCastle: false,
    score: 20,
    moveNumber: 15,
    pieces: 28,
  };
  const basics = categories.find((cat) => cat.id === 'basics')!.phrases;
  const starters = categories.find((cat) => cat.id === 'starters')!.phrases;

  it('reads the position', () => {
    expect(situationTags(quiet)).toEqual([]);
    expect(situationTags({ ...quiet, inCheck: true, score: -300 })).toEqual(['check', 'losing']);
    expect(situationTags({ ...quiet, moveNumber: 2, pieces: 32 })).toEqual(['opening']);
  });

  it('deals a help phrase when in check', () => {
    const s = pickPhrase(createLesson(basics, seeded(2)), { ...quiet, inCheck: true });
    expect(currentPhrase(s).when).toContain('check');
    expect(s.reason).toBe('you are in check');
    expect(s.queue).toHaveLength(basics.length);
  });

  it('deals an open phrase when many moves are good, and avoids one when the move is forced', () => {
    const many = pickPhrase(createLesson(starters, seeded(2)), { ...quiet, goodMoves: 5 });
    expect(currentPhrase(many).open).toBeDefined();
    expect(many.reason).toContain('5 good moves');
    const first = createLesson(starters, seeded(2));
    expect(pickPhrase(first, quiet).queue[0].open).toBeUndefined();
  });

  it('never swaps a phrase that is already under way', () => {
    let s = createLesson(basics, seeded(2));
    s = recordChoice(s, 'correct').state;
    expect(pickPhrase(s, { ...quiet, inCheck: true })).toBe(s);
  });
});

describe('lexicon', () => {
  it('only has entries for words that appear in a phrase, and never lists a word as its own relative', () => {
    const all = new Set(categories.flatMap((cat) => cat.phrases.flatMap((p) => p.words.map((w) => w.it))));
    const byId = new Map(categories.flatMap((cat) => cat.phrases.map((p) => [p.id, p] as const)));
    for (const [key, entry] of Object.entries(lexicon)) {
      const [id, word] = key.includes(':') ? key.split(':') : [null, key];
      if (id) expect(byId.get(id)?.words.some((x) => x.it === word), key).toBe(true);
      else expect(all.has(word), key).toBe(true);
      for (const r of [...(entry.syn ?? []), ...(entry.ant ?? []), ...(entry.forms ?? [])]) expect(r.it).not.toBe(word);
    }
  });

  it('gives every phrase an explanation', () => {
    for (const cat of categories) for (const p of cat.phrases) expect(p.note.length, p.id).toBeGreaterThan(20);
  });
});

describe('lesson progression', () => {
  const phrases = categories[0].phrases.slice(0, 3);

  it('puts unmastered phrases first', () => {
    const s = createLesson(phrases, seeded(3), [phrases[0].id, phrases[1].id]);
    expect(currentPhrase(s).id).toBe(phrases[2].id);
  });

  it('fills slots then moves to the next phrase', () => {
    let s = createLesson(phrases, seeded(1));
    const first = currentPhrase(s);
    for (let i = 0; i < first.words.length; i++) {
      expect(nextWord(s)).toEqual(first.words[i]);
      const r = recordChoice(s, 'correct');
      s = r.state;
      if (i < first.words.length - 1) expect(r.finished).toBeNull();
      else expect(r.finished).toMatchObject({ perfect: true, phrase: first });
    }
    expect(s.slots).toEqual([]);
    expect(s.completed).toHaveLength(1);
    expect(currentPhrase(s).id).not.toBe(first.id);
    expect(s.queue).toHaveLength(2);
  });

  it('sends a phrase with a miss back once', () => {
    let s = createLesson(phrases, seeded(1));
    const first = currentPhrase(s);
    first.words.forEach((_, i) => (s = recordChoice(s, i !== 0 ? 'correct' : 'missed').state));
    expect(s.completed[0].perfect).toBe(false);
    expect(s.queue).toHaveLength(3);
    expect(s.queue[2].id).toBe(first.id);
    // Miss it again later: not re-queued a second time.
    while (currentPhrase(s).id !== first.id) s = recordChoice(s, 'correct').state;
    const before = s.queue.length;
    first.words.forEach(() => (s = recordChoice(s, 'missed').state));
    expect(s.queue.length === before - 1 || s.queue.length === phrases.length).toBe(true);
  });

  it('treats a close word as found, and remembers what was played', () => {
    let s = createLesson(phrases, seeded(1));
    const first = currentPhrase(s);
    const via = { it: 'accanto', en: 'beside' };
    let finished = null;
    first.words.forEach((_, i) => {
      const r = recordChoice(s, i === 0 ? 'close' : 'correct', i === 0 ? via : undefined);
      s = r.state;
      finished = r.finished;
    });
    expect(finished).toMatchObject({ perfect: true });
    expect(s.completed[0].slots[0]).toMatchObject({ status: 'close', via });
    expect(s.queue).toHaveLength(2);
  });

  it('refills the queue when everything is done', () => {
    let s = createLesson(phrases, seeded(1));
    const total = phrases.reduce((n, p) => n + p.words.length, 0);
    for (let i = 0; i < total; i++) s = recordChoice(s, 'correct').state;
    expect(s.completed).toHaveLength(3);
    expect(s.queue).toHaveLength(3);
  });
});

describe('sentence builder trees', () => {
  const walk = (branches: Branch[], path: Branch[], out: Branch[][]) => {
    for (const br of branches) {
      if (br.next) walk(br.next, [...path, br], out);
      else out.push([...path, br]);
    }
  };

  it('has many complete sentences, each with text, meaning and a note on every piece', () => {
    let total = 0;
    for (const tree of storyTrees) {
      const paths: Branch[][] = [];
      walk(tree.start, [], paths);
      expect(paths.length).toBe(countSentences(tree.start));
      expect(paths.length, tree.id).toBeGreaterThanOrEqual(12);
      total += paths.length;
      for (const path of paths) {
        expect(path.length).toBeGreaterThanOrEqual(3);
        for (const piece of path) {
          expect(piece.it).toMatch(/\S/);
          expect(piece.en).toMatch(/\S/);
          expect(piece.info.length).toBeGreaterThan(10);
        }
        expect(joinPieces(path, 'it', true)).toMatch(/^[A-ZÈ].*[.?!]$/);
      }
    }
    expect(total).toBeGreaterThanOrEqual(600);
  });

  it('never offers more choices than can fit on the board at once, or the same word twice', () => {
    let short = 0;
    const check = (branches: Branch[]) => {
      expect(branches.length).toBeLessThanOrEqual(8);
      // Most lists fill all eight top moves; a few are shorter where more options would make wrong sentences.
      expect(branches.length).toBeGreaterThanOrEqual(4);
      short += branches.length < 8 ? 1 : 0;
      expect(new Set(branches.map((x) => x.it)).size).toBe(branches.length);
      for (const br of branches) if (br.next) check(br.next);
    };
    for (const tree of storyTrees) check(tree.start);
    expect(short).toBeGreaterThan(0);
  });

  it('joins pieces into a sentence', () => {
    const cafe = storyTrees.find((t) => t.id === 'cafe')!;
    const path = [cafe.start[0], cafe.start[0].next![0], cafe.start[0].next![0].next![0], cafe.start[0].next![0].next![0].next![0]];
    expect(joinPieces(path, 'it', true)).toBe('Vorrei un caffè con zucchero per favore.');
    expect(joinPieces(path, 'en', true)).toBe('I would like a coffee with sugar please.');
    expect(joinPieces(path.slice(0, 2), 'it', false)).toBe('Vorrei un caffè …');
    const where = storyTrees.find((t) => t.id === 'directions')!.start[0];
    expect(joinPieces([where, where.next![0], where.next![0].next![0]], 'it', true)).toBe("Dov'è la stazione per favore?");
  });
});

describe('sentence builder: combinations that must not occur', () => {
  const sentences: string[] = [];
  const walk = (branches: Branch[], path: Branch[]) => {
    for (const br of branches) {
      if (br.next) walk(br.next, [...path, br]);
      else sentences.push(joinPieces([...path, br], 'it', true));
    }
  };
  for (const tree of storyTrees) walk(tree.start, []);

  it('never says "anche tu" or "come me" after "ti piace"', () => {
    for (const s of sentences.filter((x) => x.startsWith('Ti piace '))) {
      expect(s).not.toContain('anche tu');
      expect(s).not.toContain('come me');
    }
  });

  it('never pairs "this evening" or "now" with "all day" or "in the morning"', () => {
    for (const s of sentences.filter((x) => x.startsWith('Stasera ') || x.startsWith('Adesso '))) {
      expect(s, s).not.toContain('tutto il giorno');
      expect(s, s).not.toContain('la mattina');
    }
  });

  it('never ends a "Do you have…?" question with an ordering phrase', () => {
    const have = sentences.filter((x) => x.startsWith('Avete '));
    expect(have.length).toBeGreaterThan(50);
    for (const s of have) expect(s, s).not.toMatch(/quando può|subito|come sempre/);
  });

  it('never repeats "sono felice" in one sentence', () => {
    for (const s of sentences) expect(s.toLowerCase().split('sono felice').length - 1, s).toBeLessThanOrEqual(1);
  });
});
