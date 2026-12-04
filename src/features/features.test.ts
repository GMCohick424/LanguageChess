import { describe, expect, it } from 'vitest';
import { LANGUAGES, getLanguage, languageOf, wordKey } from '../content/languages';
import { dayKey, dueWords, schedule, type Progress } from '../storage/progress';
import { reach } from './onboarding/Tutorial';
import { isBrilliant, isGreat, markSpecial } from '../chess/chessNotes';
import { challengeHash, dailyShareText, parseChallenge, patternSquares } from './modes/daily';
import { createLesson } from './game/lesson';
import { dueCount, reviewCategory } from './review/review';

describe('languages', () => {
  it('offers Italian in full and Spanish, French and German as starter sets', () => {
    expect(LANGUAGES.map((l) => l.id)).toEqual(['it', 'es', 'fr', 'de']);
    // German is there for testing and is flagged as not yet checked; the others are not flagged.
    expect(LANGUAGES.filter((l) => l.unverified).map((l) => l.id)).toEqual(['de']);
    expect(getLanguage('it').beta).toBe(false);
    expect(getLanguage('nope').id).toBe('it');
    for (const id of ['es', 'fr', 'de']) {
      const lang = getLanguage(id);
      expect(lang.beta).toBe(true);
      expect(lang.sentenceModes).toBe(false);
      expect(lang.categories.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('has well-formed phrases in every language, with unique ids across all of them', () => {
    const ids = new Set<string>();
    for (const lang of LANGUAGES) {
      for (const cat of lang.categories) {
        expect(languageOf(cat.id).id).toBe(lang.id);
        for (const p of cat.phrases) {
          expect(ids.has(p.id), p.id).toBe(false);
          ids.add(p.id);
          expect(p.words.length, p.id).toBeGreaterThanOrEqual(3);
          expect(p.note.length, p.id).toBeGreaterThan(20);
          for (const w of p.words) {
            expect(w.it, p.id).toMatch(/\S/);
            expect(w.it, p.id).not.toMatch(/[¿¡?!.,]/);
            expect(w.en, p.id).toMatch(/\S/);
          }
        }
      }
    }
  });

  it('keeps lexicon entries tied to words that appear, and off the phrase they would replace', () => {
    for (const lang of LANGUAGES.filter((l) => l.beta)) {
      const all = new Set(lang.categories.flatMap((c) => c.phrases.flatMap((p) => p.words.map((w) => w.it))));
      for (const [word, entry] of Object.entries(lang.lexicon)) {
        expect(all.has(word), `${lang.id}:${word}`).toBe(true);
        for (const r of [...(entry.syn ?? []), ...(entry.ant ?? [])]) expect(r.it).not.toBe(word);
      }
    }
  });

  it('builds a dictionary link for each language and separates their saved words', () => {
    expect(getLanguage('it').lookupUrl("l'albergo")).toBe('https://www.wordreference.com/iten/albergo');
    expect(getLanguage('fr').lookupUrl("j'ai")).toBe('https://www.wordreference.com/fren/ai');
    expect(getLanguage('es').lookupUrl('baño')).toContain('spen=ba%C3%B1o');
    expect(wordKey('it', 'la')).toBe('la');
    expect(wordKey('es', 'la')).toBe('es:la');
    expect(getLanguage('de').lookupUrl('Bahnhof')).toBe('https://www.wordreference.com/deen/Bahnhof');
  });

  it('keeps German nouns capitalised and lower-cases only the first word', () => {
    const words = (id: string) =>
      getLanguage('de')
        .categories.flatMap((c) => c.phrases)
        .find((p) => p.id === id)!
        .words.map((w) => w.it);
    expect(words('det-6')).toEqual(['wo', 'ist', 'der', 'Bahnhof']);
    expect(words('det-4')).toEqual(['die', 'Rechnung', 'bitte']);
    expect(words('deb-2')).toEqual(['ich', 'heiße', 'Anna']);
    // Other languages are still fully lower-cased.
    expect(getLanguage('es').categories[0].phrases[2].words.map((w) => w.it)).toEqual(['me', 'llamo', 'ana']);
  });
});

describe('spaced repetition', () => {
  const today = new Date(2026, 10, 26);

  it('doubles the gap after each right answer and resets on a miss', () => {
    let s = schedule(undefined, true, today);
    expect(s).toMatchObject({ seen: 1, correct: 1, interval: 1, due: '2026-11-27' });
    s = schedule(s, true, today);
    expect(s.interval).toBe(2);
    s = schedule(s, true, today);
    expect(s).toMatchObject({ interval: 4, due: '2026-11-30' });
    s = schedule(s, false, today);
    expect(s).toMatchObject({ seen: 4, correct: 3, interval: 0, due: '2026-11-26' });
    let long = s;
    for (let i = 0; i < 12; i++) long = schedule(long, true, today);
    expect(long.interval).toBe(60);
    expect(dayKey(today, 5)).toBe('2026-12-01');
  });

  it('lists the words that are due, per language, most overdue first', () => {
    const progress: Progress = {
      mastered: {},
      words: {
        vorrei: { seen: 2, correct: 1, interval: 0, due: '2026-11-26' },
        grazie: { seen: 3, correct: 3, interval: 4, due: '2026-11-30' },
        treno: { seen: 1, correct: 1, interval: 1, due: '2026-11-20' },
        old: { seen: 1, correct: 1 },
        'es:baño': { seen: 1, correct: 0, interval: 0, due: '2026-11-25' },
      },
    };
    expect(dueWords(progress, today)).toEqual(['treno', 'es:baño', 'vorrei']);
    expect(dueCount(getLanguage('it'), progress, today)).toBe(2);
    expect(dueCount(getLanguage('es'), progress, today)).toBe(1);
    expect(dueCount(getLanguage('fr'), progress, today)).toBe(0);

    const review = reviewCategory(getLanguage('it'), progress, today)!;
    expect(review.id).toBe('it-review');
    expect(review.phrases.length).toBeGreaterThan(0);
    expect(review.phrases.length).toBeLessThanOrEqual(12);
    for (const p of review.phrases) expect(p.words.some((w) => ['vorrei', 'treno'].includes(w.it))).toBe(true);
    expect(reviewCategory(getLanguage('fr'), progress, today)).toBeNull();
    expect(reviewCategory(getLanguage('es'), progress, today)!.phrases[0].words.map((w) => w.it)).toContain('baño');
  });

  it('puts phrases with due words at the front of a lesson', () => {
    const phrases = getLanguage('it').categories[0].phrases;
    const target = phrases[5];
    const lesson = createLesson(phrases, Math.random, [], (word) => word === target.words[target.words.length - 1].it);
    expect(lesson.queue[0].words.some((w) => w.it === target.words[target.words.length - 1].it)).toBe(true);
    expect(lesson.queue).toHaveLength(phrases.length);
  });
});

describe('brilliant moves', () => {
  // White can play Bxh7+, giving a bishop for a pawn, in a position we tell it is fine for White.
  const sacFen = 'r4rk1/ppp2ppp/8/8/8/3B4/PPP2PPP/3Q2K1 w - - 0 1';
  const sac = { from: 'd3', to: 'h7' };
  const facts = { loss: 0, bestScore: 150, nextBestScore: 20 };

  it('is a sound piece sacrifice', () => {
    expect(isBrilliant(sacFen, sac, facts)).toBe(true);
  });

  it('is not given when the move is not close to best, the result is bad, or the game was already won', () => {
    expect(isBrilliant(sacFen, sac, { ...facts, loss: 60 })).toBe(false);
    expect(isBrilliant(sacFen, sac, { ...facts, bestScore: -200 })).toBe(false);
    expect(isBrilliant(sacFen, sac, { ...facts, nextBestScore: 700 })).toBe(false);
  });

  it('is not given for safe moves, pawn moves, even trades or checkmate', () => {
    // A quiet, safe bishop move.
    expect(isBrilliant(sacFen, { from: 'd3', to: 'e2' }, facts)).toBe(false);
    // A pawn push that can be taken is not a piece sacrifice.
    expect(isBrilliant('4k3/8/8/4p3/8/8/3P4/4K3 w - - 0 1', { from: 'd2', to: 'd4' }, facts)).toBe(false);
    // Knight takes knight and can be retaken: a trade.
    expect(isBrilliant('4k3/8/2p5/3n4/8/2N5/8/4K3 w - - 0 1', { from: 'c3', to: 'd5' }, facts)).toBe(false);
    // Mate is the best move, but nothing is sacrificed.
    expect(isBrilliant('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', { from: 'a1', to: 'a8' }, facts)).toBe(false);
  });
});

describe('sharing and challenge links', () => {
  it('writes a spoiler-free daily result', () => {
    const text = dailyShareText('2026-11-26', { solved: true, mistakes: 1, moves: 4, pattern: 'rwrr' }, 'https://x.test/#daily=1');
    expect(text).toBe('LanguageChess daily 2026-11-26\nSolved in 4 moves, 1 wrong word\n🟩🟥🟩🟩\nhttps://x.test/#daily=1');
    expect(patternSquares(undefined)).toBe('');
    expect(dailyShareText('d', { solved: false, mistakes: 3, moves: 2 }, 'u')).toContain('Not solved');
  });

  it('round-trips challenges through a link', () => {
    for (const c of [
      { kind: 'daily' } as const,
      { kind: 'puzzle', seed: 'abc123', moves: 3, wrong: 1 } as const,
      { kind: 'puzzle', seed: 'abc123', moves: undefined, wrong: undefined } as const,
      { kind: 'trial', seed: 'k9x2', seconds: 120, beat: 5 } as const,
    ]) {
      expect(parseChallenge(challengeHash(c))).toEqual(c);
    }
  });

  it('ignores links that are malformed or carry odd values', () => {
    expect(parseChallenge('')).toBeNull();
    expect(parseChallenge('#nothing')).toBeNull();
    expect(parseChallenge('#puzzle=<script>')).toBeNull();
    expect(parseChallenge('#trial=abc&s=999')).toBeNull();
    expect(parseChallenge('#trial=abc&s=60&beat=-4')).toEqual({ kind: 'trial', seed: 'abc', seconds: 60, beat: undefined });
    expect(parseChallenge('#puzzle=ok&moves=abc')).toEqual({ kind: 'puzzle', seed: 'ok', moves: undefined, wrong: undefined });
  });
});

describe('tutorial piece moves', () => {
  it('shows where each piece can go on an empty board', () => {
    expect(reach('p', 'd2').sort()).toEqual(['d3', 'd4']);
    expect(reach('p', 'd3')).toEqual(['d4']);
    expect(reach('n', 'd4').sort()).toEqual(['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5']);
    expect(reach('n', 'a1').sort()).toEqual(['b3', 'c2']);
    expect(reach('b', 'd4')).toHaveLength(13);
    expect(reach('r', 'd4')).toHaveLength(14);
    expect(reach('q', 'd4')).toHaveLength(27);
    expect(reach('k', 'd4')).toHaveLength(8);
    expect(reach('k', 'a1').sort()).toEqual(['a2', 'b1', 'b2']);
  });
});

describe('great moves', () => {
  // A quiet position with many legal moves; the scores are what we tell it.
  const fen = 'r4rk1/ppp2ppp/8/8/8/3B4/PPP2PPP/3Q2K1 w - - 0 1';
  const quiet = { from: 'd1', to: 'e2' };

  it('is the one move that changes the game', () => {
    expect(isGreat(fen, quiet, { bestScore: 250, nextBestScore: 0 })).toBe(true); // level → winning
    expect(isGreat(fen, quiet, { bestScore: 0, nextBestScore: -300 })).toBe(true); // losing → level
  });

  it('is not a move with a good alternative, one that changes nothing, or an obvious one', () => {
    expect(isGreat(fen, quiet, { bestScore: 60, nextBestScore: 40 })).toBe(false);
    expect(isGreat(fen, quiet, { bestScore: 900, nextBestScore: 500 })).toBe(false); // winning anyway
    expect(isGreat(fen, quiet, { bestScore: -400, nextBestScore: -900 })).toBe(false); // still lost
    expect(isGreat(fen, quiet, { bestScore: 250, nextBestScore: null })).toBe(false); // only legal move
    // Taking a queen that is simply hanging.
    expect(isGreat('3qk3/8/8/8/8/8/8/3QK3 w - - 0 1', { from: 'd1', to: 'd8' }, { bestScore: 0, nextBestScore: -900 })).toBe(false);
    // Checkmate on the spot.
    expect(isGreat('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', { from: 'a1', to: 'a8' }, { bestScore: 99900, nextBestScore: 0 })).toBe(false);
  });

  it('marks the best move only, and never a move that is already brilliant', () => {
    const cands = [
      { from: 'd3', to: 'h7', score: 250 },
      { from: 'd1', to: 'e2', score: 0 },
    ];
    markSpecial(fen, cands);
    expect(cands[0]).toMatchObject({ brilliant: true, great: false });
    expect(cands[1]).toMatchObject({ brilliant: false, great: false });
    const plain: { from: string; to: string; score: number; great?: boolean }[] = [
      { from: 'd1', to: 'e2', score: 250 },
      { from: 'd3', to: 'e4', score: 0 },
    ];
    markSpecial(fen, plain);
    expect(plain[0].great).toBe(true);
    expect(plain[1].great).toBe(false);
  });
});
