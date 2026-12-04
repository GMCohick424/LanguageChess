# Where to change things

Find the feature in the left column; the right columns say which file to open and what to look for. Paths are relative to `src/` unless they start with another folder.

## Italian content

| I want to… | File | Look for |
|---|---|---|
| Add or edit a phrase in an everyday subject | `content/italian/index.ts` (first six subjects), `content/italian/more.ts` (weather, family, health, home) | `phrase(id, english, italian, [glosses], note)` — one gloss per Italian word |
| Add a whole new subject | `content/italian/more.ts` | Copy a `Category` block and add it to `moreCategories` |
| Add or edit a grammar/tense subject or its memory tip | `content/italian/grammar.ts` | The `tip` field and the `phrases` list of each category |
| Make a slot open-ended (several right words) | `content/italian/more.ts` | The last argument of `phrase(...)`: `{ slotIndex: [[italian, english], …] }`, or `openPatches` for phrases defined in `index.ts`. The English must contain `___` |
| Add or edit a note on how Italian differs from English | `content/italian/points.ts` | `italianPoints`: `title`, `example`, `body`, and `test` (which sentences show it). Shown by `features/game/GrammarNotes.tsx`; what has been seen is in `storage/points.ts` |
| Make words be asked about together (mi piace), or change what an expression means | `content/italian/expressions.ts` | `italianExpressions`; found per sentence by `expressionOf` in `content/languages.ts`, used by `makeQuestion` in `features/game/quiz.ts` |
| Change close words or opposites | `content/italian/lexicon.ts` | `syn` and `ant` per word. A close word counts as a right answer, so it must fit the sentence |
| Change wrong verb forms used as near-misses | `content/italian/grammar.ts` | `grammarLexicon`; keys like `"pp-1:ho"` apply to one phrase |
| Change a word's part of speech or features | `content/italian/wordinfo.ts` | The `raw` map; every phrase word must have an entry (a test enforces it) |
| Decide which phrases suit which game moments | `content/italian/more.ts` | The `situations` map (check, capture, castle, winning, losing, opening, endgame) |
| Add or edit the sentences the time trial and puzzles build | `content/italian/story.ts` | `b(italian, english, note, next)` pieces; the `add(...)` block near the end extends lists |
| Stop a wrong combination in those sentences | `content/italian/story.ts` | Give that parent its own list (see `haveEnd`, `whereIsEnd`, `preferEnd`, `without(...)`) |
| Change the dictionary link target | `features/game/MoveCard.tsx` | `DictionaryLink` |

After any content change run `npm test`: the tests check that glosses line up, every word has grammar facts, open slots have a blank, and sentence-builder trees are well formed.

## Languages

| I want to… | File | Look for |
|---|---|---|
| Add a language | `content/languages.ts` | Add an entry to `LANGUAGES` (name, flag, speech voice, subjects, lexicon, dictionary link) and a `LanguageId` |
| Add Spanish, French or German phrases or subjects | `content/spanish/index.ts`, `content/french/index.ts`, `content/german/index.ts` | Same `phrase(...)` format as Italian; add new subjects to that language's categories list |
| Mark a language as verified (remove its warning) | `content/languages.ts` | The `unverified` flag |
| Give a starter language grammar facts | `content/languages.ts` | Replace `wordInfo: () => undefined` with a lookup like `content/italian/wordinfo.ts` |
| Turn on sentence modes for a language | `content/languages.ts` (`sentenceModes`) | The trees in `content/italian/story.ts` are Italian; a new language needs its own |
| Change how saved words are kept apart per language | `content/languages.ts` | `wordKey` |

## Review, mistakes and sharing

| I want to… | File | Look for |
|---|---|---|
| Change the review intervals | `storage/progress.ts` | `schedule`, `MAX_INTERVAL` |
| Change which phrases the Review card deals | `features/review/review.ts` | `reviewCategory`, `MAX_PHRASES` |
| Change what is saved for a mistake, or how many are kept | `storage/mistakes.ts` | `Mistake`, `addMistake`, `MAX_MISTAKES` |
| Change the mistake screen | `features/review/Mistakes.tsx` | |
| Change how a saved position is replayed | `features/game/useGame.ts` | `StartFrom` and the lesson set-up at the top of `useGame` |
| Change the shared daily text | `features/modes/daily.ts` | `dailyShareText`, `patternSquares` |
| Change what a challenge link carries | `features/modes/daily.ts` | `Challenge`, `challengeHash`, `parseChallenge`; links are opened in `app/App.tsx` (`firstRoute`) |
| Change the share button behaviour | `features/modes/shared.tsx` | `ShareButton` |

## How the word game behaves

| I want to… | File | Look for |
|---|---|---|
| Change which moves carry right and wrong words | `features/game/lesson.ts` | `assignLabels` |
| Change how many moves carry a word, or how many are "right" | `storage/devConfig.ts` | `defaultDev.maxLabels`, `storage/devConfig.ts` → `defaultDev.validMoves` (also sliders in the dev panel) |
| Change what counts as a good or a weak move | `storage/devConfig.ts` | `defaultDev.goodLoss`, `storage/devConfig.ts` → `defaultDev.weakLoss` (centipawns) |
| Change which moves look "natural" | `features/game/lesson.ts` | `naturalness` |
| Change the level thresholds (Best, Mistake, Blunder…) or their names and symbols | `features/game/lesson.ts` | `moveLevel`, `LEVELS` |
| Change what makes a move "brilliant" | `chess/chessNotes.ts` | `isBrilliant` (follows chess.com: a good piece sacrifice) |
| Change what makes a move "great" | `chess/chessNotes.ts` | `isGreat` (the only good move, and it changes the game) |
| Change where one rank ends and the next begins | `features/game/lesson.ts` | `LEVEL_LIMITS` (expected points given up), `moveLevel` |
| Change how Brilliant and Great look | `styles/index.css` | `.lc-brilliant`, `.lc-great`; colours `--c-brilliant` in `styles/tokens.css` |
| Add opening lines to the book | `chess/book.ts` | `BOOK_LINES` (space-separated SAN) |
| Change how a phrase is chosen for the position | `features/game/lesson.ts` | `pickPhrase`, `situationTags`, `TAG_WEIGHT`, `TAG_REASON` |
| Change phrase order, retries, or what "mastered" means | `features/game/lesson.ts` | `createLesson`, `recordChoice` |
| Change what happens when the player moves | `features/game/useGame.ts` | `playerMove` |
| Change take-back / redo | `features/game/useGame.ts` | `snapshot`, `restore`, `undo`, `redo`; the key handler is in `features/game/GameScreen.tsx` |

## Classic chess (play style)

| I want to… | File | Look for |
|---|---|---|
| Change what counts as a key moment, or how often they come | `features/game/useGame.ts` | `KEY_GAP`, `KEY_COOLDOWN`, `KEY_DECIDED`, and `isKey` in `prepareTurn` |
| Change which moves offer a word | `features/game/useGame.ts` | `STRONG`, and the `quiet` / `strong` / `earns` lines in `playerMove` |
| Change what happens when a word is claimed or lost | `features/game/useGame.ts` (`resolveClaim`), `features/game/GameScreen.tsx` (`settleClaim`) | |
| Change the question ladder (which rung when, how each is built) | `features/game/quiz.ts` | `rungFor`, `makeQuestion`, `normalize` (what a typed answer forgives) |
| Change how questions look, or the accent buttons | `features/game/QuizSheet.tsx` | `QuizBody`, `RebuildBody`, `QuizSheet`, `ACCENTS` |
| Change token prices, starting tokens or rewards | `features/game/GameScreen.tsx` | `START_TOKENS`, `COST`, `REBUILD_REWARD`, and `features/game/TokenBar.tsx` |
| Change the peek text or the soft / strongest bot reply | `features/game/GameScreen.tsx` (`peekNow`), `features/game/useGame.ts` (`botNextRef` in `botTurn`) | |
| Change the wrong-answer penalty options | `storage/settings.ts` | `PENALTY_OPTIONS`, `defaultSettings.quizPenalty`; applied in `settleClaim` |
| Change the end-of-game recall check | `features/summary/Summary.tsx` | `Recall`, `MAX_RECALL` |
| Change the classic explanation card | `features/game/MoveCard.tsx` | `ClassicCard` |
| Change the play-style names or default | `storage/settings.ts` | `PLAY_STYLES`, `defaultSettings.playStyle`; the picker is the play-style cards in `features/home/HomePage.tsx` |
| Move or remove the Elo readout at the top of the game panel | `features/game/GameScreen.tsx` | The dev `Chip` beside the subject name |

## Chess engine and explanations

| I want to… | File | Look for |
|---|---|---|
| Add, rename or re-rate a bot level | `chess/botLevels.ts` | `BOT_LEVELS` (name, Elo, official band, blurb); the default is `defaultSettings.botElo` in `storage/settings.ts`. The picker is the Opponent card in `features/home/HomePage.tsx` |
| Change how a rating becomes engine play | `chess/stockfish.ts` | `botMoveElo` (Stockfish's `UCI_Elo` from 1320 up), `slipChance` (random moves below 1320) |
| Change the three fixed strengths (time trial, dev override) | `chess/session.ts` (`BOT`), `chess/botLevels.ts` (`strengthFor`) | |
| Change how deep moves are analysed | `storage/devConfig.ts` | `defaultDev.depth`; the sentence modes use `DEPTH` / `FAST_DEPTH` in `features/modes/useStory.ts` |
| Swap the engine build | `chess/stockfish.ts` (`getEngine` URL) and `public/stockfish/` | |
| Change how the engine is talked to (UCI) | `chess/stockfish.ts` | `analyse`, `botMove` |
| Change the "why this move is good" reasons | `chess/chessNotes.ts` | `describeMove`, `explainMove`, `clarity` |
| Change how evaluations are worded | `chess/chessNotes.ts` | `evalText`, `evalMeaning` |

## Time trial and puzzles

| I want to… | File | Look for |
|---|---|---|
| Change how many options appear per turn | `features/modes/useStory.ts` | `MAX_OPTIONS` |
| Change the rules shared by these modes | `features/modes/useStory.ts` | `StoryConfig` and `playerMove` |
| Change time-trial lengths | `features/modes/TimeTrial.tsx` | `TRIAL_LENGTHS` |
| Change the simplified starting positions | `features/modes/daily.ts` | `QUICK_POSITIONS` |
| Change or add checkmate puzzles | `features/modes/daily.ts` | `MATE_POSITIONS` (keyed by moves to mate; each must be a verified forced mate) |
| Change how the daily puzzle is chosen | `features/modes/daily.ts` | `makePuzzle`, `seededRng`, `dateKey` |
| Change tries allowed in a puzzle | `features/modes/DailyPuzzle.tsx` | `MAX_MISTAKES` |
| Change the puzzle hints | `features/modes/DailyPuzzle.tsx` | `showGoal` and `moveHint` blocks in `PuzzleRun` |
| Change streak or best-score rules | `features/modes/daily.ts` | `dailyStreak`, `saveTrialBest` |

## Screens and appearance

| I want to… | File | Look for |
|---|---|---|
| Change a colour, radius, shadow or timing everywhere | `styles/tokens.css` | `--c-*` under `:root` (dark) and `:root[data-mode='light']`; `--t-*` timings |
| Change fonts, the type scale, or add a Tailwind colour name | `styles/index.css` | The `@theme inline` block |
| Change a shared piece (button, card, tabs, dialog, sheet, chip, slider, switch, progress ring) | `ui/` | One file per piece; all exported from `ui/index.ts` |
| Change the sidebar, phone header or tab bar | `app/Shell.tsx` | `NAV`, and the dev items at the bottom |
| Add a new screen | `app/routes.ts` (the `Route` type, `parseRoute`, `formatRoute`) and the render block in `app/App.tsx` | Add it to `NAV` in `app/Shell.tsx` if it belongs in the sidebar |
| Change which screens hide the tab bar or the whole shell | `app/routes.ts` | `isImmersive`, `isFullScreen` |
| Change the Play page | `features/home/HomePage.tsx` | The continue hero (`next`), play-style cards, subject cards, side column |
| Change the Progress page | `features/progress/ProgressPage.tsx` | |
| Change the game screen layout, tabs or "Now" card | `features/game/GameScreen.tsx` | The grid at the top of the render; `tab` state; `--chrome` sets how much room the strips take |
| Change the sentence strip above the board | `features/game/SentenceStrip.tsx` | `slotLook`; `lessonBanner` turns a lesson into slots |
| Change the player strips (name, level, pieces taken) | `features/game/PlayerStrip.tsx`, `chess/material.ts` | |
| Change the word chips on the board | `features/game/WordChips.tsx` | |
| Change the explanation card after a move | `features/game/MoveCard.tsx` | `ClassicCard`, `MoveCard`, the folded `More` parts |
| Change the finished-phrase cards | `features/game/PhraseList.tsx` | `PhraseItem` |
| Change the checkmate / game-over sheet | `features/game/GameScreen.tsx` | The `Sheet` shown when `g.phase === 'over'` |
| Change the end-of-game summary | `features/summary/Summary.tsx` | `Tile`, `Recall` |
| Change the welcome question or the tutorial steps | `features/onboarding/Tutorial.tsx` | `Welcome`, `CHAPTERS`, `steps`, and `TryIt` for the practice step |
| Change when the welcome screen appears | `app/App.tsx` | `firstRoute` (shown when `settings.welcomed` is false and there is no saved progress) |
| Change the light / dark / system switch | `app/App.tsx` (the `dark` value and the layout effect), `storage/settings.ts` (`MODE_OPTIONS`) | |
| Change the phone layout | Tailwind `lg:` / `max-lg:` classes in each screen; `ui/useNarrow.ts` (`useNarrow`, `useMedia`) | On phones words are listed under the board: `OptionList` in `features/modes/shared.tsx`, and `wordList` in `features/game/GameScreen.tsx` |
| Change the game's pull-up panel | `features/game/GameScreen.tsx` | `pullUp` (when it applies), `panelOpen`, the bar inside `<aside aria-label="Game panel">` |
| Change what a saved game keeps, or when it is saved | `storage/savedGame.ts`; `features/game/GameScreen.tsx` | `SavedGame`; the save effect after `saving`; restoring is `resume` in `useGame.ts` |
| Change when a stuck word or sentence is taught | `storage/stuck.ts` | `STUCK_AFTER` (misses in a row); counting is in `features/game/GameScreen.tsx` (`recordWordTry`, `recordSentenceTry`) and `useGame.ts` for Word hunt |
| Change the lesson on a stuck word or sentence | `features/game/Teach.tsx` | `TeachPanel`; shown by `QuizSheet` when a question has `teach` |
| Change the Word hunt card, or the "stretch" levels | `features/home/HomePage.tsx` | the card with `onHunt`; `LevelHeading` |
| Change the "Game in progress" card | `features/home/HomePage.tsx` | `ResumeCard` |
| Change board colours | `styles/tokens.css` | `--c-sq-light`, `--c-sq-dark`, `--c-sq-last`, `--c-sq-selected` |
| Change level colours | `features/game/MoveCard.tsx` (`LEVEL_TONE`), `features/game/WordChips.tsx` (`LEVEL_TEXT`) | |
| Change the animations | `motion` props in each component; `storage/settings.ts` (`MOTION_OPTIONS`, `PIECE_MS`); `styles/tokens.css` and `styles/index.css` (the `data-motion` rules) | |
| Change how long the best-move arrow stays | `storage/settings.ts` (`ARROW_OPTIONS`, default `arrowSeconds`) and the `arrowOn` effect in `features/game/GameScreen.tsx` | |
| Add something to the sandbox, or a preset position | `features/dev/Sandbox.tsx` | `TABS`, `POSITIONS`; each tab is a file in `features/dev/sandbox/` |
| Change a test account, or what it fills in | `storage/simulate.ts` | `accountData` |
| Change what depends on today's date | `storage/clock.ts` | `now()`; never call `new Date()` for "today" elsewhere |
| Add a check to the content health report | `features/dev/sandbox/health.ts` | `contentHealth` |
| Change the Elo estimate | `chess/elo.ts` | `ERROR_COST` (what each bad move costs), `BOOK_WEIGHT`, `START_ELO` / `START_WEIGHT`, `eloFromErrors` and `eloFromAcpl` (the curves), the 60/40 blend in `estimateElo`, `LOSS_CAP`, `MIN_MOVES`; moves are recorded in `features/game/useGame.ts` (`movesRef`) and shown in `features/dev/DevPanel.tsx` |
| Change the dev notes dialog, or where notes are sent | `features/dev/DevNotes.tsx`, `features/dev/notes.ts` | `REPO`, `ISSUE_PREFIX`, `issueUrl`, `devEnabled` (the `?dev=1` switch); the button is in `app/Shell.tsx` |
| Add or change a setting | `features/settings/SettingsList.tsx` | One `Row` per option, inside a `Group`. Bot level and play style are on the Play page |
| Add a dev-panel control | `features/dev/DevPanel.tsx`, shared pieces in `features/dev/bits.tsx`, and `DevConfig` in `storage/devConfig.ts` | |
| Change spoken audio | `features/game/speech.ts` | `speak` |

## Backup, placement, listening and the chess recap

| I want to… | File | Look for |
|---|---|---|
| Change what a backup holds or how it is checked | `storage/backup.ts` | `makeBackup`, `readBackup`, `restoreBackup`, the skipped keys; the buttons are `BackupRows` in `features/settings/SettingsList.tsx` |
| Change the placement check | `features/placement/levelCheck.ts` (`PER_LEVEL`, `placementQuestions`, `placedAt`), `features/placement/Placement.tsx` (the screen) | Saved by `storage/placement.ts`; Play reads it in `features/home/HomePage.tsx` (`placed`) |
| Change when the listening question is asked | `features/game/quiz.ts` | `rungFor`, `RUNGS`; the screen part is in `features/game/QuizSheet.tsx`; `canSpeak` in `features/game/speech.ts` |
| Change the chess card on the summary | `chess/recap.ts` (`chessRecap`), `features/summary/Summary.tsx` (`ChessPart`) | Moves are recorded with SAN and the engine's move in `features/game/useGame.ts` |
| Change which screens load on demand, or what is fetched early | `app/App.tsx` (`lazy(...)`), `app/preload.ts` (`warmUpGame`) | |

## Project plumbing

| I want to… | File |
|---|---|
| Bump the version (shown in Settings, and in the sidebar in dev mode) | `package.json` (`"version"`), and add an entry to `CHANGELOG.md` |
| Change the saved-settings defaults, or carry an old setting over | `storage/settings.ts` (`defaultSettings`, `migrateSettings`) |
| Change what gets deployed, or the Node version used | `.github/workflows/deploy.yml` |
| Change the base path or build options | `vite.config.ts` |
| Change the one-command start | `package.json` (`prestart`, `start`) |
