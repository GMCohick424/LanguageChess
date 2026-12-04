import { useState } from 'react';
import type { GameResult } from '../../../chess/session';
import type { Language } from '../../../content/languages';
import { Button, Card, Eyebrow, cn } from '../../../ui';
import { GameOver, isDraw } from '../../game/GameOver';
import type { GameSummaryData } from '../../game/GameScreen';
import { LEVELS, type Level, type SlotStatus } from '../../game/lesson';
import { QuizBody, type Verdict } from '../../game/QuizSheet';
import { makeQuestion } from '../../game/quiz';

const RESULTS: { name: string; result: GameResult }[] = [
  { name: 'Win', result: { title: 'Checkmate — you win!', detail: 'You mated the bot. Sample text.', won: true } },
  { name: 'Loss', result: { title: 'Checkmate', detail: 'The bot mated you. Sample text.', won: false } },
  { name: 'Draw', result: { title: 'Draw', detail: 'Stalemate: no legal moves and no check. Sample text.', won: false } },
];

const MOVES: Level[] = ['brilliant', 'great', 'best', 'good', 'inaccuracy', 'mistake', 'blunder'];
const GOOD: Level[] = ['brilliant', 'great', 'best', 'excellent', 'good', 'book'];

/** A made-up finished game: three sentences built, a fourth half done, some words missed. */
function sampleSummary(language: Language, result: string | null): GameSummaryData {
  const category = language.categories[0];
  const marks: SlotStatus[] = ['correct', 'correct', 'close', 'correct', 'missed', 'correct'];
  const slots = (i: number) => category.phrases[i].words.map((word, j) => ({ word, status: marks[(i * 2 + j) % marks.length] }));
  const completed = [0, 1, 2].map((i) => {
    const s = slots(i);
    return { phrase: category.phrases[i], slots: s, perfect: s.every((x) => x.status === 'correct') };
  });
  return {
    category,
    result,
    completed,
    inProgress: slots(3).slice(0, 2),
    recall: [0, 1, 2].flatMap((i) => category.phrases[i].words.slice(0, 2).map((word) => ({ word, phraseId: category.phrases[i].id }))),
    // A made-up game, for the chess part of the summary.
    moves: (
      [
        ['book', 0, 1, 'e4', 'e4'],
        ['book', 0, 2, 'Nf3', 'Nf3'],
        ['best', 0, 3, 'Bc4', 'Bc4'],
        ['good', 25, 4, 'd3', 'O-O'],
        ['great', 0, 9, 'Nxe5', 'Nxe5'],
        ['inaccuracy', 60, 12, 'h3', 'Re1'],
        ['mistake', 150, 15, 'Qd2', 'Bg5'],
        ['excellent', 8, 16, 'Rfe1', 'Rfe1'],
        ['brilliant', 0, 20, 'Bxh7+', 'Bxh7+'],
      ] as const
    ).map(([level, loss, moveNo, san, bestSan]) => ({ bestScore: 30, playedScore: 30 - loss, level, moveNo, san, bestSan })),
  };
}

export function MomentsTab({
  language,
  onSummary,
  onPlayPosition,
}: {
  language: Language;
  onSummary: (data: GameSummaryData) => void;
  onPlayPosition: (fen: string) => void;
}) {
  const [level, setLevel] = useState<Level>('mistake');
  const [run, setRun] = useState(0);
  const category = language.categories[0];
  const phrase = category.phrases[1];
  const word = phrase.words[0];
  const good = GOOD.includes(level);
  const verdict: Verdict = {
    good,
    title: LEVELS[level].name,
    symbol: LEVELS[level].symbol,
    detail: good ? 'Answer to claim the word and earn a token.' : 'No word this move. Practise one you know instead.',
  };

  return (
    <>
      <Card className="flex flex-col gap-4">
        <div>
          <Eyebrow>Game over</Eyebrow>
          <p className="text-sm text-muted mt-1">
            The three sheets that close a game, with sample text. The buttons here go nowhere except "See what you
            learned", which opens the sample summary below.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {RESULTS.map(({ name, result }) => (
            <div
              key={name}
              className={cn(
                'rounded-sheet border p-4 bg-surface',
                result.won ? 'border-good' : isDraw(result) ? 'border-line-strong' : 'border-bad',
              )}
            >
              <GameOver result={result} built={3} onFinish={() => onSummary(sampleSummary(language, result.title))} onUndo={name === 'Loss' ? () => {} : undefined} onHome={() => {}} />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" onClick={() => onPlayPosition('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1')}>
            Play a real mate in one (Ra8)
          </Button>
          <Button size="sm" onClick={() => onPlayPosition('7k/5Q2/5K2/8/8/8/8/8 w - - 0 1')}>
            Play a position one move from stalemate or mate
          </Button>
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <Eyebrow>Summary and recall check</Eyebrow>
        <p className="text-sm text-muted">
          Opens the real end-of-game screen with a made-up game in {category.name}: three sentences built, a fourth
          half done, a few words close or missed, and six words for the recall check. Answering the recall check does
          record those words in your progress, so use a test account if that matters.
        </p>
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="primary" onClick={() => onSummary(sampleSummary(language, 'Checkmate — you win!'))}>
            Open after a win
          </Button>
          <Button size="sm" onClick={() => onSummary(sampleSummary(language, 'Checkmate'))}>
            Open after a loss
          </Button>
          <Button size="sm" onClick={() => onSummary({ ...sampleSummary(language, null), completed: [], recall: [] })}>
            Open with nothing built
          </Button>
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <Eyebrow>The popup after a move</Eyebrow>
        <p className="text-sm text-muted">
          How the question popup announces the move that led to it. Pick the kind of move; good moves offer a word to
          claim, weak ones a practice question.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {MOVES.map((l) => (
            <Button
              key={l}
              size="sm"
              variant={l === level ? 'primary' : 'secondary'}
              onClick={() => {
                setLevel(l);
                setRun(run + 1);
              }}
            >
              {LEVELS[l].symbol} {LEVELS[l].name}
            </Button>
          ))}
        </div>
        <div className={cn('max-w-xl rounded-sheet border p-4 bg-surface', good ? 'border-good' : 'border-bad')}>
          <QuizBody
            key={`${level}-${run}`}
            q={makeQuestion({ word, rung: good ? 'meaning' : 'pick', pool: category.phrases.flatMap((p) => p.words), phrases: category.phrases, fromPhraseId: phrase.id })}
            language={language}
            verdict={verdict}
            eyebrow="Sample"
            reward={good ? 1 : undefined}
            onDone={() => setRun(run + 1)}
          />
        </div>
      </Card>
    </>
  );
}
