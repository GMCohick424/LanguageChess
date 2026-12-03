# Where to change things

Find the feature in the left column; the right columns say which file to open and what to look for. Paths are relative to `src/` unless they start with another folder.

## Italian content

| I want to… | File | Look for |
|---|---|---|
| Add or edit a phrase in an everyday subject | `data/italian/index.ts` (first six subjects), `data/italian/more.ts` (weather, family, health, home) | `phrase(id, english, italian, [glosses], note)` — one gloss per Italian word |
| Add a whole new subject | `data/italian/more.ts` | Copy a `Category` block and add it to `moreCategories` |
| Add or edit a grammar/tense subject or its memory tip | `data/italian/grammar.ts` | The `tip` field and the `phrases` list of each category |
| Make a slot open-ended (several right words) | `data/italian/more.ts` | The last argument of `phrase(...)`: `{ slotIndex: [[italian, english], …] }`, or `openPatches` for phrases defined in `index.ts`. The English must contain `___` |
| Change close words or opposites | `data/italian/lexicon.ts` | `syn` and `ant` per word. A close word counts as a right answer, so it must fit the sentence |
| Change wrong verb forms used as near-misses | `data/italian/grammar.ts` | `grammarLexicon`; keys like `"pp-1:ho"` apply to one phrase |
| Change a word's part of speech or features | `data/italian/wordinfo.ts` | The `raw` map; every phrase word must have an entry (a test enforces it) |
| Decide which phrases suit which game moments | `data/italian/more.ts` | The `situations` map (check, capture, castle, winning, losing, opening, endgame) |
| Add or edit sentence-builder sentences | `data/italian/story.ts` | `b(italian, english, note, next)` pieces; the `add(...)` block near the end extends lists |
| Stop a wrong combination in the sentence builder | `data/italian/story.ts` | Give that parent its own list (see `haveEnd`, `whereIsEnd`, `preferEnd`, `without(...)`) |
| Change the dictionary link target | `components/PhrasePanel.tsx` | `lookupUrl` |

After any content change run `npm test`: the tests check that glosses line up, every word has grammar facts, open slots have a blank, and sentence-builder trees are well formed.

## Languages

| I want to… | File | Look for |
|---|---|---|
| Add a language | `data/languages.ts` | Add an entry to `LANGUAGES` (name, flag, speech voice, subjects, lexicon, dictionary link) and a `LanguageId` |
| Add Spanish, French or German phrases or subjects | `data/spanish/index.ts`, `data/french/index.ts`, `data/german/index.ts` | Same `phrase(...)` format as Italian; add new subjects to that language's categories list |
| Mark a language as verified (remove its warning) | `data/languages.ts` | The `unverified` flag |
| Give a starter language grammar facts | `data/languages.ts` | Replace `wordInfo: () => undefined` with a lookup like `data/italian/wordinfo.ts` |
| Turn on sentence modes for a language | `data/languages.ts` (`sentenceModes`) | The trees in `data/italian/story.ts` are Italian; a new language needs its own |
| Change how saved words are kept apart per language | `data/languages.ts` | `wordKey` |

## Review, mistakes and sharing

| I want to… | File | Look for |
|---|---|---|
| Change the review intervals | `storage/progress.ts` | `schedule`, `MAX_INTERVAL` |
| Change which phrases the Review card deals | `game/review.ts` | `reviewCategory`, `MAX_PHRASES` |
| Change what is saved for a mistake, or how many are kept | `storage/progress.ts` | `Mistake`, `addMistake`, `MAX_MISTAKES` |
| Change the mistake screen | `components/Mistakes.tsx` | |
| Change how a saved position is replayed | `game/useGame.ts` | `StartFrom` and the lesson set-up at the top of `useGame` |
| Change the shared daily text | `game/daily.ts` | `dailyShareText`, `patternSquares` |
| Change what a challenge link carries | `game/daily.ts` | `Challenge`, `challengeHash`, `parseChallenge`; links are opened in `App.tsx` (`screenFromLink`) |
| Change the share button behaviour | `components/QuickModes.tsx` | `ShareButton` |

## How the word game behaves

| I want to… | File | Look for |
|---|---|---|
| Change which moves carry right and wrong words | `game/lesson.ts` | `assignLabels` |
| Change how many moves carry a word, or how many are "right" | `storage/progress.ts` | `defaultDev.maxLabels`, `defaultDev.validMoves` (also sliders in the dev panel) |
| Change what counts as a good or a weak move | `storage/progress.ts` | `defaultDev.goodLoss`, `defaultDev.weakLoss` (centipawns) |
| Change which moves look "natural" | `game/lesson.ts` | `naturalness` |
| Change the level thresholds (Best, Mistake, Blunder…) or their names and symbols | `game/lesson.ts` | `moveLevel`, `LEVELS` |
| Change what makes a move "brilliant" | `game/chessNotes.ts` | `isBrilliant` (follows chess.com: a good piece sacrifice) |
| Add opening lines to the book | `game/book.ts` | `BOOK_LINES` (space-separated SAN) |
| Change how a phrase is chosen for the position | `game/lesson.ts` | `pickPhrase`, `situationTags`, `TAG_WEIGHT`, `TAG_REASON` |
| Change phrase order, retries, or what "mastered" means | `game/lesson.ts` | `createLesson`, `recordChoice` |
| Change what happens when the player moves | `game/useGame.ts` | `playerMove` |
| Change take-back / redo | `game/useGame.ts` | `snapshot`, `restore`, `undo`, `redo`; the key handler is in `components/Game.tsx` |
| Change the three study modes | `storage/progress.ts` (`STUDY_OPTIONS` text), `components/Game.tsx` (`hideWords`), `components/PhrasePanel.tsx` (`study === 'chess'` and `study === 'italian'` blocks) | |

## Classic chess (play style)

| I want to… | File | Look for |
|---|---|---|
| Change what counts as a key moment, or how often they come | `game/useGame.ts` | `KEY_GAP`, `KEY_COOLDOWN`, `KEY_DECIDED`, and `isKey` in `prepareTurn` |
| Change which moves offer a word | `game/useGame.ts` | `STRONG`, and the `quiet` / `strong` / `earns` lines in `playerMove` |
| Change what happens when a word is claimed or lost | `game/useGame.ts` (`resolveClaim`), `components/Game.tsx` (`settleClaim`) | |
| Change the question ladder (which rung when, how each is built) | `game/quiz.ts` | `rungFor`, `makeQuestion`, `normalize` (what a typed answer forgives) |
| Change how questions look, or the accent buttons | `components/Quiz.tsx` | `QuizCard`, `RebuildCard`, `ACCENTS` |
| Change token prices, starting tokens or rewards | `components/Game.tsx` | `START_TOKENS`, `COST`, `REBUILD_REWARD`, and the `token-bar` block |
| Change the peek text or the soft / strongest bot reply | `components/Game.tsx` (`peekNow`), `game/useGame.ts` (`botNextRef` in `botTurn`) | |
| Change the wrong-answer penalty options | `storage/progress.ts` | `PENALTY_OPTIONS`, `defaultSettings.quizPenalty`; applied in `settleClaim` |
| Change the end-of-game recall check | `components/Summary.tsx` | `Recall`, `MAX_RECALL` |
| Change the classic explanation card | `components/PhrasePanel.tsx` | `ClassicCard` |
| Change the play-style names or default | `storage/progress.ts` | `PLAY_STYLES`, `defaultSettings.playStyle`; the picker is in section 1 of `components/Home.tsx` |
| Move or remove the Elo readout at the top of the game panel | `components/Game.tsx` | `elo-chip` |

## Chess engine and explanations

| I want to… | File | Look for |
|---|---|---|
| Add, rename or re-rate a bot level | `storage/progress.ts` | `BOT_LEVELS` (name, Elo, official band, blurb), `defaultSettings.botElo`. The picker is `BotLevelPicker` in `components/Home.tsx` |
| Change how a rating becomes engine play | `engine/stockfish.ts` | `botMoveElo` (Stockfish's `UCI_Elo` from 1320 up), `slipChance` (random moves below 1320) |
| Change the three fixed strengths (time trial, dev override) | `game/useGame.ts` (`BOT`), `storage/progress.ts` (`strengthFor`) | |
| Change how deep moves are analysed | `storage/progress.ts` | `defaultDev.depth`; the sentence modes use `DEPTH` / `FAST_DEPTH` in `game/useStory.ts` |
| Swap the engine build | `engine/stockfish.ts` (`getEngine` URL) and `public/stockfish/` | |
| Change how the engine is talked to (UCI) | `engine/stockfish.ts` | `analyse`, `botMove` |
| Change the "why this move is good" reasons | `game/chessNotes.ts` | `describeMove`, `explainMove`, `clarity` |
| Change how evaluations are worded | `game/chessNotes.ts` | `evalText`, `evalMeaning` |

## Sentence builder, time trial and puzzles

| I want to… | File | Look for |
|---|---|---|
| Change how many options appear per turn | `game/useStory.ts` | `MAX_OPTIONS` |
| Change the rules shared by these modes | `game/useStory.ts` | `StoryConfig` and `playerMove` |
| Change time-trial lengths | `components/QuickModes.tsx` | `TRIAL_LENGTHS` |
| Change the simplified starting positions | `game/daily.ts` | `QUICK_POSITIONS` |
| Change or add checkmate puzzles | `game/daily.ts` | `MATE_POSITIONS` (keyed by moves to mate; each must be a verified forced mate) |
| Change how the daily puzzle is chosen | `game/daily.ts` | `makePuzzle`, `seededRng`, `dateKey` |
| Change tries allowed in a puzzle | `components/QuickModes.tsx` | `MAX_MISTAKES` |
| Change the puzzle hints | `components/QuickModes.tsx` | `showGoal` and `moveHint` blocks in `PuzzleRun` |
| Change streak or best-score rules | `game/daily.ts` | `dailyStreak`, `saveTrialBest` |

## Screens and appearance

| I want to… | File | Look for |
|---|---|---|
| Change the home page layout or add a mode card | `components/Home.tsx` | `Tile`, `Section`, and the hero's suggested next step (`next`) |
| Change the welcome question or the tutorial steps | `components/Tutorial.tsx` | `Welcome`, `CHAPTERS`, `steps`, and `TryIt` for the practice step |
| Change when the welcome screen appears | `App.tsx` | `screenFromLink` (shown when `settings.welcomed` is false and there is no saved progress) |
| Add a new screen | `App.tsx` | The `Screen` type and the render block |
| Change the big sentence banner | `components/SentenceBanner.tsx`; styles under "Large sentence banner" in `styles.css` | |
| Change the feedback card rows | `components/PhrasePanel.tsx` | `FeedbackCard` (the folded part is `details.more`) |
| Change the game panel's tabs or the "Now" card | `components/Game.tsx` (`tab` state and the `tabs` block), `components/PhrasePanel.tsx` (`view`) | |
| Change the word chips on the board | `components/WordOverlay.tsx`; `.word-chip` in `styles.css` | |
| Change the finished-phrase cards | `components/PhrasePanel.tsx` | `PhraseCard` |
| Change the end-of-game summary | `components/Summary.tsx` | |
| Change the checkmate / game-over box | `components/Game.tsx` | `game-over` block |
| Add or edit a colour scheme | `styles.css` (a `:root[data-theme='…']` block) and `storage/progress.ts` (`THEMES`, with its `dark` flag) | Every scheme sets the same variables as `:root`. The picker is in the Settings dropdown, `components/SettingsMenu.tsx` |
| Change the light / dark switch | `App.tsx` (`flipMode`) and `storage/progress.ts` (`lightTheme`, `darkTheme` defaults) | |
| Change the phone layout | `styles.css` (the "Phone layout" block, `max-width: 600px`) and `components/useNarrow.ts` | On phones words are listed under the board: `OptionList` in `components/QuickModes.tsx`, and the candidate list in `components/Game.tsx` |
| Change board colours | `styles.css` | `--sq-light`, `--sq-dark`, `--sq-last`, `--sq-selected` per scheme |
| Change level colours | `styles.css` | `--lvl-…` variables |
| Change the animations | `styles.css` (the "Animations" block, keyed on `data-motion`) and `storage/progress.ts` (`MOTION_OPTIONS`, `PIECE_MS`) | |
| Change how long the best-move arrow stays | `storage/progress.ts` (`ARROW_OPTIONS`, default `arrowSeconds`) and the `arrowOn` effect in `components/Game.tsx` | |
| Change desktop vs phone layout | `styles.css` | The `@media` blocks; `--board` sets the board size |
| Add something to the sandbox, or a preset position | `components/Sandbox.tsx` | `POSITIONS` and the three sections |
| Change the Elo estimate | `game/elo.ts` | `eloFromAcpl` (the curve), `LOSS_CAP`, `MIN_MOVES`, `moveAccuracy`; moves are recorded in `game/useGame.ts` (`movesRef`) and shown in `components/DevPanel.tsx` |
| Change the dev notes pop-up, or where notes are sent | `components/DevNotes.tsx`, `storage/devNotes.ts` | `REPO`, `ISSUE_PREFIX`, `issueUrl`, `devEnabled` (the `?dev=1` switch); the button is in the top bar in `App.tsx` |
| Add or change a setting in the Settings dropdown | `components/SettingsMenu.tsx` | One `.setting` block per option; the button sits in the top bar in `App.tsx`. Bot level and play style are on the home page itself (`components/Home.tsx`) |
| Add a dev-panel control | `components/DevPanel.tsx` and `DevConfig` in `storage/progress.ts` | |
| Change spoken audio | `components/PhrasePanel.tsx` | `speak` |

## Project plumbing

| I want to… | File |
|---|---|
| Bump the version shown beside the logo | `package.json` (`"version"`), and add an entry to `CHANGELOG.md` |
| Change the saved-settings defaults | `storage/progress.ts` (`defaultSettings`) |
| Change what gets deployed, or the Node version used | `.github/workflows/deploy.yml` |
| Change the base path or build options | `vite.config.ts` |
| Change the one-command start | `package.json` (`prestart`, `start`) |
