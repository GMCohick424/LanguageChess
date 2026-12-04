# Architecture

LanguageChess is a static web app. There is no server and no accounts: the chess rules, the chess engine, the language content and all saved progress live in the browser.

- **Build:** Vite + React + TypeScript
- **Styling:** Tailwind v4, with every colour, radius and timing defined once in `src/styles/tokens.css`
- **Animation:** [motion](https://motion.dev); icons from lucide-react; Inter and JetBrains Mono, self-hosted
- **Chess rules:** [chess.js](https://github.com/jhlywa/chess.js)
- **Chess engine:** Stockfish (lite, single-threaded WASM) in a Web Worker
- **Board:** [react-chessboard](https://github.com/Clariity/react-chessboard), with our own overlay for the word chips
- **Storage:** `localStorage`
- **Tests:** Vitest, covering the pure logic (no browser needed)

## Layout of `src/`

```
app/        App.tsx (settings, navigation, which screen), Shell.tsx (sidebar, phone header and tab bar),
            routes.ts (the address of every screen)
ui/         shared pieces every screen is built from: Button, Card, Tabs, Segmented, Dialog, Sheet,
            Chip, Slider, Switch, Progress, Toast
styles/     index.css (Tailwind entry, base rules), tokens.css (colours, timings; dark and light)
chess/      stockfish.ts (engine wrapper), session.ts (what both game hooks share), botLevels.ts,
            book.ts, chessNotes.ts, elo.ts, material.ts, pieces.ts
content/    types.ts, languages.ts, italian/, spanish/, french/, german/
features/
  home/       HomePage.tsx — the Play page
  game/       GameScreen.tsx and its parts (SentenceStrip, PlayerStrip, WordChips, MoveCard, TokenBar,
              PhraseList, QuizSheet), useGame.ts, lesson.ts, quiz.ts, speech.ts
  summary/    Summary.tsx — end of game, with the recall check
  review/     ReviewPage.tsx, Mistakes.tsx, review.ts
  progress/   ProgressPage.tsx
  modes/      DailyPuzzle.tsx, TimeTrial.tsx, shared.tsx (board and panels they share), useStory.ts, daily.ts
  onboarding/ Tutorial.tsx — welcome question and tutorial
  placement/  Placement.tsx, levelCheck.ts — the "find your level" check
  settings/   SettingsList.tsx — the Settings dialog's contents
  dev/        DevPanel.tsx, Sandbox.tsx (six tabs, one file each in sandbox/), DevNotes.tsx, notes.ts, bits.tsx (dev mode only)
storage/    store.ts (read / write), settings.ts, progress.ts, mistakes.ts, devConfig.ts
```

Tests sit beside the code they test (`*.test.ts`).

Only Play is in the main script. Every other screen is loaded with `React.lazy` in `App.tsx` when first opened; `app/preload.ts` fetches the game screen and the engine while Play is idle.

## System diagram

```mermaid
flowchart TB
  subgraph App["Frame (src/app)"]
    AppTsx["App.tsx<br/>settings, navigation, dev mode"]
    Shell["Shell.tsx<br/>sidebar, tab bar"]
    Routes["routes.ts<br/>#/play, #/game/travel …"]
  end

  subgraph Screens["Screens (src/features)"]
    Home["home/HomePage"]
    Game["game/GameScreen<br/>Classic chess and Word hunt"]
    Summary["summary/Summary"]
    Review["review/ReviewPage, Mistakes"]
    Modes["modes/DailyPuzzle, TimeTrial"]
    Other["progress, onboarding, settings, dev"]
  end

  UI["src/ui<br/>shared pieces"]

  subgraph Logic["Game logic"]
    useGame["game/useGame.ts<br/>word game state machine"]
    useStory["modes/useStory.ts<br/>sentence-building state machine"]
    lesson["game/lesson.ts<br/>which move gets which word,<br/>move levels, phrase queue"]
    quiz["game/quiz.ts<br/>word questions"]
    daily["modes/daily.ts<br/>puzzle seeds, positions, streak"]
  end

  subgraph Chess["src/chess"]
    session["session.ts<br/>bot move, candidates, results"]
    notes["chessNotes.ts, book.ts, elo.ts"]
    Engine["stockfish.ts<br/>promise wrapper"]
  end

  Content["src/content<br/>languages, phrases, lexicon,<br/>word facts, sentence trees"]
  Worker[("Stockfish WASM<br/>Web Worker<br/>public/stockfish")]
  Store["src/storage<br/>settings, progress, mistakes, dev config"]
  LS[("localStorage")]

  AppTsx --> Shell & Routes
  AppTsx --> Home & Game & Summary & Review & Modes & Other
  Screens --> UI

  Game --> useGame
  Modes --> useStory & daily
  useGame --> lesson & quiz & session & notes
  useStory --> session
  session --> Engine
  useGame --> Content
  useStory --> Content
  daily --> Content

  Engine <--> Worker
  AppTsx --> Store
  useGame --> Store
  daily --> LS
  Store <--> LS
```

## Navigation

Every screen has an address in the hash (`#/play`, `#/game/travel`, `#/review`, `#/daily`, `#/trial`, `#/progress`, `#/tutorial`…), defined in `app/routes.ts`, so back, forward and refresh work. `App.tsx` holds the current route and pushes history entries. The summary and a replayed mistake carry data that is not in the address; after a refresh they fall back to Play. Shared `#puzzle=` and `#trial=` links are read once on load (`firstRoute`) and replaced by the plain address.

## Look and feel

- `styles/tokens.css` defines `--c-*` colours for dark (`:root`) and light (`:root[data-mode='light']`), plus shadows and three timings. `styles/index.css` maps them to Tailwind names (`bg-surface`, `text-muted`, `border-line`, `text-accent`…). Components use only those names, so a colour is changed in one place.
- One accent (violet, chosen to stay clear of the meaning colours). Fixed meanings: green right, red wrong, blue hint, amber dev.
- `html[data-mode]` is set from the Appearance setting (System / Light / Dark); `html[data-motion]` from the Animations setting. Off zeroes every transition and animation; `MotionConfig` in `App.tsx` does the same for `motion` components and honours the device's reduced-motion setting.
- Layout switches at Tailwind's `lg` (1024px): sidebar and side-by-side game above it, header, tab bar and stacked game below.

## What happens on one turn (word game)

```mermaid
sequenceDiagram
  participant P as Player
  participant G as GameScreen.tsx
  participant H as useGame.ts
  participant E as Stockfish worker
  participant L as lesson.ts

  H->>E: analyse(position, every legal move, depth)
  E-->>H: each move with a score and its expected line
  H->>L: pickPhrase(situation) — only at the start of a phrase
  H->>L: assignLabels(moves, next word, lexicon entry)
  L-->>H: labels: move + word + relation + level
  H-->>G: labels, phase = "player"
  G-->>P: word chips on the board, sentence strip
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
| `useGame` | Every subject, in both play styles | A fixed phrase is built one word at a time. In Word hunt, sound moves carry words that fit and bad moves carry words that do not. In Classic chess the game is ordinary chess: a strong move offers the next word, claimed by a question (`quiz.ts`), and words appear on the board only at key moments. |
| `useStory` | Time trial, daily puzzle, practice puzzles | A sentence is built from a branching tree. Options sit on the engine's top moves. A `StoryConfig` turns on restrictions, a clock-friendly pace, fixed start positions, or a target sentence. |

Both hooks follow the same phases: `loading` (engine is scoring moves) → `player` → `bot` → back to `loading`, ending in `over`. What they share (picking the bot's move, turning engine lines into candidates, describing the result) is in `chess/session.ts`; each still runs its own turn loop.

## How a move gets its word (`lesson.ts → assignLabels`)

1. The engine scores every legal move. Each move's **loss** is how many centipawns it is behind the best move.
2. The best move gets the exact word.
3. Up to `validMoves − 1` other **sound** moves (loss within the good-move margin) also get a word that fits: another right answer of an open slot, a close word, or the exact word again.
4. **Bad** moves — blunders, mistakes and clear inaccuracies, taken in turn — get words that do not fit: an opposite, a wrong form, or an unrelated word.
5. Within each group, natural-looking moves come first (`naturalness`): opening-book moves, captures, checks, castling, development, central pawns.
6. Every label also gets a **level** (`moveLevel`): Brilliant, Great, Best, Book, Excellent, Good, Inaccuracy, Mistake, Blunder. The level comes from the winning chances the move gives up (`expectedLoss` in `chess/elo.ts`), using the limits chess.com publishes; `markSpecial` in `chess/chessNotes.ts` sets Brilliant and Great.

A sound move never carries a wrong word, and a bad move never carries a fitting one.

## Data model in brief

| Type | File | Meaning |
|---|---|---|
| `Phrase` | `content/types.ts` | One sentence: English, Italian, one gloss per word, a note, optional open slots and game-moment tags. |
| `Category` | `content/types.ts` | A subject: name, icon, phrases, optional memory tip. `group: 'grammar'` puts it in the grammar section. |
| `Lexicon` | `content/types.ts` | Per word: `syn` (close words), `ant` (opposites), `forms` (wrong forms). A key `"phraseId:word"` applies to one phrase only. |
| `WordInfo` | `content/types.ts` | Part of speech and features for a word. |
| `Branch` / `StoryTree` | `content/italian/story.ts` | A piece of a sentence with its English, a grammar note, and what may follow it. |
| `Candidate` → `Label` | `chess/session.ts`, `features/game/lesson.ts` | A scored legal move → the same move with a word, a relation and a level. |
| `LessonState` | `features/game/lesson.ts` | The queue of phrases, the slots filled so far, and what has been completed. |
| `Feedback` | `features/game/useGame.ts` | Everything shown after a move. |
| `Settings`, `DevConfig` | `storage/settings.ts`, `storage/devConfig.ts` | Saved choices and tuning knobs. `migrateSettings` carries settings saved by older versions forward. |
| `Route` | `app/routes.ts` | Which screen is showing, and its address. |

## What is saved, and where

All in the visitor's own browser, under these `localStorage` keys:

| Key | Contents |
|---|---|
| `languagechess.settings.v1` | Bot level, colour, play style, word display, audio, appearance, animations, language |
| `languagechess.progress.v1` | Per-word seen/correct counts and mastered phrases per subject |
| `languagechess.dev.v1` | Dev panel values |
| `languagechess.daily.v1` | Daily puzzle results by date |
| `languagechess.trial.v1` | Best time-trial score per length |
| `languagechess.mistakes.v1` | The last 100 missed words, each with its position |
| `languagechess.stuck.v1` | Misses in a row per word and per sentence, for the lessons on stuck words (`storage/stuck.ts`) |
| `languagechess.game.v1` | The game in progress, saved each turn so it can be resumed (`storage/savedGame.ts`) |
| `languagechess.placement.v1` | The level found by the placement check, per language (`storage/placement.ts`) |

Settings → Your progress downloads every `languagechess.` key except the dev ones as one JSON file, and restores it (`storage/backup.ts`).

Per-word progress also holds the spaced-repetition schedule (`interval`, `due`). Words from Spanish, French and German are stored with a language prefix (`es:`, `fr:`).

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`: `npm ci`, `npm test`, `npm run build`, then publishes `dist/` to GitHub Pages. The site is built with relative paths (`base: './'` in `vite.config.ts`), so it works from any sub-path. The single-threaded engine is used so no special server headers are needed.
