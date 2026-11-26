# Architecture

LanguageChess is a static web app. There is no server and no accounts: the chess rules, the chess engine, the Italian content and all saved progress live in the browser.

- **Build:** Vite + React + TypeScript
- **Chess rules:** [chess.js](https://github.com/jhlywa/chess.js)
- **Chess engine:** Stockfish (lite, single-threaded WASM) in a Web Worker
- **Board:** [react-chessboard](https://github.com/Clariity/react-chessboard), with our own overlay for the word chips
- **Storage:** `localStorage`
- **Tests:** Vitest, covering the pure logic (no browser needed)

## System diagram

```mermaid
flowchart TB
  subgraph UI["Screens and components (src/components)"]
    App["App.tsx<br/>screen switch, theme, version badge"]
    Home["Home.tsx<br/>mode and subject picker, settings"]
    Game["Game.tsx<br/>word game screen"]
    Story["StoryGame.tsx<br/>free build"]
    Quick["QuickModes.tsx<br/>time trial, daily puzzle"]
    Banner["SentenceBanner.tsx"]
    Panel["PhrasePanel.tsx<br/>feedback, finished phrases"]
    Overlay["WordOverlay.tsx<br/>word chips on the board"]
    Dev["DevPanel.tsx"]
    Summary["Summary.tsx"]
  end

  subgraph Logic["Game logic (src/game)"]
    useGame["useGame.ts<br/>word game state machine"]
    useStory["useStory.ts<br/>sentence-building state machine"]
    lesson["lesson.ts<br/>which move gets which word,<br/>move levels, phrase queue"]
    notes["chessNotes.ts<br/>why a move is good or bad"]
    book["book.ts<br/>opening book"]
    daily["daily.ts<br/>puzzle seeds, start positions,<br/>streak, best scores"]
  end

  subgraph Data["Italian content (src/data)"]
    langs["languages.ts<br/>Italian, Spanish, French"]
    phrases["italian/index.ts, more.ts, grammar.ts<br/>spanish/, french/<br/>subjects and phrases"]
    lexicon["italian/lexicon.ts<br/>close words, opposites, wrong forms"]
    info["italian/wordinfo.ts<br/>part of speech and features"]
    trees["italian/story.ts<br/>branching sentences"]
  end

  Engine["engine/stockfish.ts<br/>promise wrapper"]
  Worker[("Stockfish WASM<br/>Web Worker<br/>public/stockfish")]
  Store["storage/progress.ts<br/>settings, progress, dev config"]
  LS[("localStorage")]

  App --> Home & Game & Story & Quick & Summary
  Game --> Banner & Panel & Overlay & Dev
  Story --> Banner & Overlay
  Quick --> Banner & Overlay

  Game --> useGame
  Story --> useStory
  Quick --> useStory
  Quick --> daily

  useGame --> lesson & notes & book & Engine
  useStory --> Engine
  useGame --> langs
  langs --> phrases & lexicon & info
  useStory --> trees
  daily --> trees

  Engine <--> Worker
  useGame --> Store
  Home --> Store
  daily --> LS
  Store <--> LS
```

## What happens on one turn (word game)

```mermaid
sequenceDiagram
  participant P as Player
  participant G as Game.tsx
  participant H as useGame.ts
  participant E as Stockfish worker
  participant L as lesson.ts

  H->>E: analyse(position, every legal move, depth)
  E-->>H: each move with a score and its expected line
  H->>L: pickPhrase(situation) — only at the start of a phrase
  H->>L: assignLabels(moves, next word, lexicon entry)
  L-->>H: labels: move + word + relation + level
  H-->>G: labels, phase = "player"
  G-->>P: word chips on the board, sentence banner
  P->>G: plays a move
  G->>H: playerMove(from, to)
  H->>L: recordChoice(correct / close / missed)
  H->>H: build Feedback (word facts, move level, chess notes)
  H-->>G: feedback, updated phrase
  H->>E: botMove(position, strength)
  E-->>H: the bot's reply
  Note over H,E: then the next turn starts with a new analysis
```

## The two game engines

There are two state machines, and every mode uses one of them.

| Hook | Used by | Idea |
|---|---|---|
| `useGame` | The "Find the word" subjects | A fixed phrase is built one word at a time. Sound moves carry words that fit; bad moves carry words that do not. |
| `useStory` | Free build, time trial, daily puzzle, practice puzzles | A sentence is built from a branching tree. Options sit on the engine's top moves. A `StoryConfig` turns on restrictions, a clock-friendly pace, fixed start positions, or a target sentence. |

Both hooks follow the same phases: `loading` (engine is scoring moves) → `player` → `bot` → back to `loading`, ending in `over`.

## How a move gets its word (`lesson.ts → assignLabels`)

1. The engine scores every legal move. Each move's **loss** is how many centipawns it is behind the best move.
2. The best move gets the exact word.
3. Up to `validMoves − 1` other **sound** moves (loss within the good-move margin) also get a word that fits: another right answer of an open slot, a close word, or the exact word again.
4. **Bad** moves — blunders, mistakes and clear inaccuracies, taken in turn — get words that do not fit: an opposite, a wrong form, or an unrelated word.
5. Within each group, natural-looking moves come first (`naturalness`): opening-book moves, captures, checks, castling, development, central pawns.
6. Every label also gets a **level** (`moveLevel`): Brilliant, Best, Book, Excellent, Good, Inaccuracy, Mistake, Blunder.

A sound move never carries a wrong word, and a bad move never carries a fitting one.

## Data model in brief

| Type | File | Meaning |
|---|---|---|
| `Phrase` | `data/types.ts` | One sentence: English, Italian, one gloss per word, a note, optional open slots and game-moment tags. |
| `Category` | `data/types.ts` | A subject: name, icon, phrases, optional memory tip. `group: 'grammar'` puts it in the grammar section. |
| `Lexicon` | `data/types.ts` | Per word: `syn` (close words), `ant` (opposites), `forms` (wrong forms). A key `"phraseId:word"` applies to one phrase only. |
| `WordInfo` | `data/types.ts` | Part of speech and features for a word. |
| `Branch` / `StoryTree` | `data/italian/story.ts` | A piece of a sentence with its English, a grammar note, and what may follow it. |
| `Candidate` → `Label` | `game/lesson.ts` | A scored legal move → the same move with a word, a relation and a level. |
| `LessonState` | `game/lesson.ts` | The queue of phrases, the slots filled so far, and what has been completed. |
| `Feedback` | `game/useGame.ts` | Everything shown after a move. |
| `Settings`, `DevConfig` | `storage/progress.ts` | Saved choices and tuning knobs. |

## What is saved, and where

All in the visitor's own browser, under these `localStorage` keys:

| Key | Contents |
|---|---|
| `languagechess.settings.v1` | Bot strength, colour, word display, audio, theme, study mode, show-levels |
| `languagechess.progress.v1` | Per-word seen/correct counts and mastered phrases per subject |
| `languagechess.dev.v1` | Dev panel values |
| `languagechess.daily.v1` | Daily puzzle results by date |
| `languagechess.trial.v1` | Best time-trial score per length |
| `languagechess.mistakes.v1` | The last 100 missed words, each with its position |

Per-word progress also holds the spaced-repetition schedule (`interval`, `due`). Words from Spanish and French are stored with a language prefix (`es:`, `fr:`).

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`: `npm ci`, `npm test`, `npm run build`, then publishes `dist/` to GitHub Pages. The site is built with relative paths (`base: './'` in `vite.config.ts`), so it works from any sub-path. The single-threaded engine is used so no special server headers are needed.
