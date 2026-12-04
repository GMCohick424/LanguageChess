# Prompt: rebuild LanguageChess from the ground up

Give this whole file to an agent working in a new, empty folder. It describes the product, what to
carry over from the first version, what to build differently, and how the owner likes to work.

Written 3 December 2026 and kept up to date with each round of work since. The first version is
now at 1.0.21-alpha.

---

## Your task

You are building **LanguageChess** again from nothing: a web app that teaches a language by having
the player play chess against a bot. The first version is a static site with no server, and every
player's progress lives only in their own browser. The owner now wants a real product: its own
domain, accounts, a database, and a codebase designed for that from the first commit rather than
adapted to it.

This is a rewrite, not a port. Keep what the first version got right (the idea, the content, the
rules of the game, the look), and do not copy its structure. Read the old code to learn what a
feature does and why, then write the new one cleanly.

Work in this new folder only. Do not change the old repository.

## Where the first version is

- Repository (public): `GMCohick424/LanguageChess` on GitHub
- Live: https://gmcohick424.github.io/LanguageChess/
- On the owner's machine: `/Users/grahamcohick/Documents/GitHub/LanguageChess`

Read these in the old repository before you plan anything:

| File | What it gives you |
|---|---|
| `docs/HANDOFF.md` | Current state, what has and has not been checked, the owner's working rules |
| `docs/NOTES.md` | Planned work, ideas and decisions already made |
| `docs/architecture.md` | How the first version fits together, with diagrams |
| `docs/content-guide.md` | How language content is written and what has been checked against sources |
| `CHANGELOG.md` | Every round of work and the reason for it. The best record of what the owner asked for |
| `src/content/` | The language content. This is the part to carry over almost as it is |
| `src/features/game/lesson.ts`, `quiz.ts` and their tests | The rules of the game as pure, tested functions |

Play the live site for a few games before writing code. Most of what follows will make more sense
once you have claimed a word, rebuilt a sentence and lost a game.

## The product in one paragraph

You pick a subject (Travel, Food and dining, Past tense…) and play a normal game of chess against
a bot at a strength you choose. A sentence in the language you are learning is built one word at a
time as you play. Play a strong move and the next word is offered; answer a short question about
it and it joins your sentence. Finish a sentence and you rebuild it from memory. Good language
answers earn tokens, and tokens buy help with the chess. The chess gives the player a reason to
keep going; the questions do the teaching.

## Who it is for

Adult and teenage learners from beginner to advanced, who already know how the chess pieces move.
The core is beginner to intermediate (A1 to B2); C1 and C2 are labelled "stretch" on the Play page,
for advanced learners (owner, 4 December 2026). English is the language of the interface. Players come on phones as much as
computers. Testers so far are friends of the owner, not the public.

## What exists today, feature by feature

Rebuild all of this unless a section below says otherwise. Names in backticks are files in the old
repository where the behaviour is defined.

### The main game, and Word hunt as practice

- **Classic chess** (the default). An ordinary game. Words are not on the board.
  - Each of the player's moves is graded against the engine: Brilliant, Great, Best, Book,
    Excellent, Good, Inaccuracy, Mistake, Blunder (`lesson.ts`, `LEVELS`, `moveLevel`).
    - The grade follows chess.com's published limits on "expected points" (winning chances, 0 to
      1) given up against the best move: 0.02 Excellent, 0.05 Good, 0.10 Inaccuracy, 0.20
      Mistake, more is a Blunder. Winning chances come from the Lichess curve (`elo.ts`,
      `winPercent`, `expectedLoss`). Losing three pawns or more is never better than an Inaccuracy.
    - Brilliant (`chessNotes.ts`, `isBrilliant`): a sound piece sacrifice that is best or nearly
      best, not in a bad position afterwards, not already winning without it.
    - Great (`isGreat`): the best move when every other move gives up at least 0.10, and it
      changes the game; not forced, not mate on the spot, not an obvious capture.
    - Brilliant is the flashiest chip (filled teal, glow, moving sheen); Great is filled blue with
      a softer glow and still; the rest are quiet tinted chips (`MoveCard.tsx`, `LevelChip`).
  - The dev panel's rating estimate (`elo.ts`, `estimateElo`) is led by bad moves: error rate
    (inaccuracy 0.5, mistake 1, blunder 2 per counted move) weighs 60%, average pawn loss 40%. A
    book move counts as a quarter of a move. The number starts at 1200 and is pulled toward the
    evidence as moves are counted. Rules of thumb, not fitted to real games.
  - A strong move (Good or better) offers the next word of the sentence. A pop-up over the board
    opens with a green banner giving the grade, then asks a question. Right: the word joins the
    sentence and the player earns a token. Wrong: the word stays open for the next strong move. A
    setting decides whether a wrong answer also costs a token or makes the bot play its strongest
    reply.
  - A weak move (Inaccuracy or worse) earns no word. The pop-up opens with a red banner and asks a
    practice question about a word from earlier: one claimed in this game, or one answered before
    in this subject, or failing both a first look at the word the sentence is waiting for. Nothing
    is won or lost. It can be turned off in Settings.
  - At "key moments" the words appear on the board as in Word hunt.
- **Word hunt** (a practice mode since 1.0.20-alpha, owner's decision: it has the player choose
  moves by word rather than by chess, the opposite of Classic). Started from its own card in the
  Play page's side column, on a random subject at the player's level; the main buttons always start
  Classic. The old `playStyle` setting is kept in saved settings but no longer read.
  Every turn, words sit on the squares that moves lead to. The best move carries the
  right word; other sound moves carry close words or other right answers; bad moves carry wrong
  words. Finding the right word finds a good move (`assignLabels` in `lesson.ts`).

### Word questions: a ladder of five rungs

A word climbs as it is answered correctly (`quiz.ts`, `rungFor`):

1. **Meaning.** The word is shown; pick what it means from four.
2. **Pick.** The meaning is shown; pick the word from close alternatives.
3. **Listen** (added in 1.0.21-alpha). The word is spoken; pick the written word heard. Only
   where the browser has a voice for the language, and never for a word inside an expression;
   otherwise this rung is **Type**.
4. **Type.** The meaning is shown; type the word.
5. **Cloze.** Type the word into a gap in a different sentence that uses it.

Details that took several rounds to get right, and must survive the rewrite:

- **Expressions are asked whole.** *Piace* alone is "is pleasing", which teaches nothing; the
  question is "What does *mi piace* mean?" with the answer "I like". The expression's own words
  are never offered as wrong answers. Typing the whole expression counts.
- **Accents are forgiven but pointed out.** A missing, extra or wrong accent counts as right, and
  the result says what the correct spelling is and what was typed. A missing apostrophe is not an
  accent slip (*dove* and *dov'è* are different words).
- **Other forms are recognised and explained.** "The" is il, lo, l', la, i, gli or le. When a
  typed word has several forms, the question names the sentence it is for. Typing another form is
  marked wrong but explained: that it is a real word for the same thing, what that form is for,
  and which form this sentence needs and why (it goes with the next word, which is feminine
  singular). A right answer gets the same reason.
- **Accent buttons** sit under every typing box, and follow Shift and Caps Lock.

### Stuck words and sentences

- `storage/stuck.ts` (key `languagechess.stuck.v1`) counts misses in a row for each word and each
  sentence; a right answer clears the count. Counted: claim questions, practice questions on known
  words (not a first look), Word hunt moves, and rebuilds.
- After two misses in a row (`STUCK_AFTER`), the next question on it opens with a short lesson
  (`features/game/Teach.tsx`) before the question: for a word, the word large with a Hear button,
  its meaning, part of speech and grammar, a dictionary link, and the sentence it sits in as tiles
  with each word's meaning; for a sentence, the sentence with a Hear button, tiles with meanings,
  and its grammar notes. Then "Ask me again" / "Rebuild it now".
- The question after a lesson is easier: a word is asked as "pick the word"; a sentence is rebuilt
  from tiles, never typed.
- Word hunt has no question, so a word missed twice running shows the same sentence-in-tiles
  lesson inside the move explanation.
- The Sandbox's question previewer shows both lessons for any sentence and word.

### Rebuilding a finished sentence

When a sentence is complete the player rebuilds it for two tokens.

- **With tiles first.** The words are shuffled. Tap a word to place it, tap again to take it out,
  drag a placed word onto another to reorder, or type the first letters of a word to place it
  (one letter is enough when only one remaining word starts with it). Backspace takes the last
  word out. Enter checks once every word is placed.
- **Typed later.** For a sentence rebuilt correctly before, and from the third sentence of a game
  on, there are no tiles: the English is shown and the whole sentence is typed.
- **A sentence missed twice running is taught first** (see "Stuck words and sentences" below) and
  goes back to tiles.
- **A wrong order is explained.** The misplaced words turn red and the right order is shown.
- **Word for word.** After checking, a line gives the literal meaning of each word in order
  ("I have lost · the · my · passport").
- **Grammar notes.** Short notes on how the language differs from English (the article before a
  possessive, describing words after the noun, the verb first in questions). A note opens in full
  the first time a player meets it and is folded after that. Notes about word order open again
  whenever a rebuild comes out in the wrong order.

### Tokens

The player starts a game with 2. A claimed word earns 1 and a rebuilt sentence 2. They buy: a hint
arrow for the best move (1), taking a move back (1), a peek (1), and a softer reply from the bot
(2).

### The bot

Thirteen levels from "New to chess" (rated about 400) to "Full engine", each with a rating, a
plain name and a one-line description (`chess/botLevels.ts`). Below the engine's own lowest
setting the bot is weakened by hand, and those ratings are approximate; the interface says so.
There is a small opening book, and a plain-language explanation of what the best move does and
what the played move risks (`chess/chessNotes.ts`).

### After each move

A card beside the board: the move played and its grade, the result for the sentence, the best
move, and why it was best. A green arrow shows the best move for a few seconds (a setting).

### Keeping a game

- The game in progress is saved at the start of each of the player's turns, once any question is
  settled (`storage/savedGame.ts`, key `languagechess.game.v1`): position, last move, the lesson
  (phrases by id), tokens, words claimed, rebuild count, move records and turns since the last key
  moment. One game is kept; a new game replaces it; game over and "End game" clear it.
- A refresh on the game's address carries on with it; Play shows a "Game in progress" card with
  Resume and Discard. Take-back history, an open question, replayed mistakes and review sets are
  not saved. With accounts this belongs on the server, so a game can move between devices.

### The game on a phone

- Below desktop width (1024px) the side panel is a pull-up panel: a bar at the bottom with the word
  being sought and the last move's rank; tap or swipe up to open (about 70% of the screen, the
  board dimmed behind), tap outside, swipe down or Escape to close. It closes when a question opens.
- In Word hunt on a phone the moves that carry words are listed under the board, not in the panel.

### Other screens

- **Play (home).** Laid out by language level, top to bottom:
  - **The main button.** A new player is led to the first unfinished starter subject. Once the
    starters are done the main button is **Random subject**, which picks an unfinished subject
    from the level the player is working on (the lowest level with something unfinished).
  - A "Game in progress" card when a game was left part-way (Resume, Discard), and for the smaller languages a notice saying how much they have.
  - **Start here:** three subjects that teach the basics (Everyday basics, Conversation starters,
    Present tense).
  - **Then one section per CEFR level, A1 to C2,** each opened by a large divider: the level code,
    its plain name (Beginner, Elementary, Intermediate, Upper intermediate, Advanced, Proficient),
    what a learner can do at that level, and how many of its subjects are finished.
  - **Subject cards that can be told apart.** Each has its own line-drawn icon, a label saying
    Vocabulary or Grammar and the level, one sentence on what the player will be able to do, a
    sample sentence with its translation, a few tags for what it covers, and a progress bar.
    Grammar subjects sit on a tinted icon tile and vocabulary subjects on a plain one.
  - **A grammar and tense tracker for each level.** Every tense and grammar point that belongs to
    the level is listed. One with a subject shows its progress and can be played from the list;
    one without says "not written yet". This is how a player sees the whole road, including what
    the app does not teach yet.
  - The everyday themes of each level, as a line of text.
  - Beside all this, a column with the bot level, words learned, words due, the day streak and
    the daily puzzle.
- **Summary** at the end of a game: three counts, a recall check on the game's words (never the
  easiest rung), the sentences built, words to review, and a "Your chess" card (moves, accuracy,
  how many moves of each rank, the Brilliant and Great moves, and the turning point: the move that
  gave away the most winning chances, with the engine's choice).
- **Placement check** (1.0.21-alpha). Offered on the welcome screen and from Play. Two sentences
  per level, starting at A1: what does this mean, from four English choices. It stops at the
  first level with a miss, and Play then starts at that level. It can be retaken or cleared.
- **Review.** Words due today by spaced repetition: a word answered right comes back after 1 day,
  then 2, 4, 8 and so on up to 60; a miss resets it.
- **Mistakes.** Positions where the player picked a wrong word, each replayable from that move.
- **Progress.** Words and sentences learned, and the grammar notes met so far.
- **Daily puzzle.** One position a day, the same for everyone, solved by building a sentence. It
  has a streak and a share button.
- **Time trial.** Build as many sentences as possible in 60, 120 or 180 seconds. Best scores are
  kept and a result can be shared as a challenge link.
- **Welcome and tutorial.** A first-visit question, then a short stepper.
- **Settings.** Play, Display (System, Light or Dark; animations Off, Subtle or Full), Sound
  (finished sentences read aloud with the device's voice), Your progress (download a backup file;
  restore one after a confirmation that says what it holds), About. Found words and lesson tiles
  can be tapped to hear them.
- **Send feedback**, for everyone.
- **Dev tools**, hidden from ordinary players: a panel of engine and labelling controls in the
  game, private notes, and a **Sandbox** for checking the app without playing through it. Keep
  all of these in the new app; they are how the owner tests. The Sandbox has six tabs:
  - **Account and time.** Switch to a test account (new player, starters finished, everything
    finished in all four languages) with the real progress kept aside and restored by one
    button. Move the app's date forward by up to 60 days, to see words come due, the daily puzzle
    change and a streak break. Force a situation for the next games: starting tokens, a practice
    question after every move that earns no word, rebuilds always with tiles or always typed.
  - **Content.** A searchable browser of every sentence with its word tiles, word facts, close
    words and notes; a list of every "differs from English" note with the sentences it sits on;
    and a health report of gaps (grammar points with no subject, short subjects, sentences with
    no close words or no note).
  - **Questions.** Any kind of question, for any word of any sentence.
  - **Moments.** The win, loss and draw sheets, the summary and recall check with a made-up
    game, the question popup after each kind of move, and positions one move from the end.
  - **Components.** Every interface building block, the colours and the type sizes.
  - **Words on moves.** How words are dealt to moves in a chosen position.
  To make this possible, "today" comes from one function that the Sandbox can shift, and a test
  account is just saved progress written from the content. With a database, test accounts should
  become seeded test users rather than changes to the owner's own account.
- **Notes are met in play:** the Progress page lists the notes met so far. A "Show all" button
  for the rest is dev mode only (owner, 4 December 2026: listing them all spoils meeting them).

### Content

- **Italian** is the main language: 45 subjects (18 everyday, 27 grammar), about 338 sentences,
  a lexicon of close words, opposites and wrong forms, a part-of-speech entry for every word, 46
  notes on how Italian differs from English (15 for the early levels, 31 for B1 to C2), 28 expressions, and the forms of "the" and "a".
- **Every subject has a CEFR level,** and Italian has a plan of what belongs at each level
  (`src/content/levels.ts`, `src/content/italian/curriculum.ts`). Ten subjects are A1, four are A2,
  fifteen B1, nine B2, five C1 and two C2. Of 52 grammar points in the plan, 26 have a subject:
  every B1 and C1 point, six of eleven at B2, and few at A1 and A2. Filling those gaps is the
  content work still to do. The subjects from B1 up have six sentences each, the earlier ones
  eight or more; six is the minimum the tests allow.
  - **Sources.** The "can do" line for each level is shortened from the Council of Europe's
    self-assessment grid. The grammar and themes for A1 to B2 follow the University of Genoa's
    *Sillabo della lingua italiana* (2020). A point is placed where that syllabus expects a
    learner to produce it, so the future and the conditional are B1 and reflexive verbs are A1.
  - **What is not sourced.** The syllabus stops at B2, so the C1 and C2 lists are from general
    knowledge and the page says so. Which level each of our own subjects belongs to is a judgement
    made by comparing its sentences with the syllabus; no teacher has reviewed it.
- **Spanish, French and German** are previews: two subjects each, no grammar facts, no daily puzzle
  or time trial. The picker says "preview: 2 subjects" (German adds "unchecked") and Play opens
  with a notice giving their size against Italian's, so nobody picks one expecting a full course.
- **What has been checked.** The Italian, Spanish and French sentences and lexicons were checked
  against dictionaries in November 2026, mostly piece by piece; none has been reviewed by a native
  speaker. See `docs/content-guide.md` for exactly what was and was not covered. A second pass in
  December 2026 read every sentence, word tile, word fact, close word, grammar note, expression
  and article form in all four languages and looked the doubtful ones up; German was checked
  against Duden. The 29 later-level subjects (B1 to C2) were checked in December 2026, sentence by
  sentence and note by note, against Treccani, the Accademia della Crusca, university course
  pages and Wikiquote; the content guide lists the few points no source settled. Three rules came out of it and must hold in
  the new app: a word tile shows what the word itself means, with a slash when it has more than
  one meaning (*mai*: never / ever); a close word must fit every sentence its word appears in;
  and a word fact must describe the word's job in that sentence. Keep these labels honest in the new app;
  do not present unchecked material as checked.

## What to build differently

These are the reasons for starting again. None of them is optional.

### 1. Accounts and a database

- Sign-in by **email link and by Google**. The owner chose both. No passwords.
- **Playing without an account must still work**, with progress kept on the device as today. On
  first sign-in, progress on the device is merged into the account.
- Everything now in the browser moves to the database per account: settings, word progress,
  mastered sentences, rebuild counts, mistakes, seen grammar notes, daily puzzle streak and time
  trial bests.
- The game must stay playable with a poor connection. Save locally first and sync after.
- Each player can read and write only their own rows. Write the access rules before any screen
  that depends on them, and test them as an anonymous visitor, as the owner of the data, and as a
  different signed-in player.

### 2. A real domain and separate environments

- The domain is **languagechess.com**. At the time of writing the owner had not yet bought it, so
  confirm it exists before configuring anything.
- The first version publishes every push straight to the public site. The new one needs a place to
  test first: a production site, a staging site with its own database, and a preview for each
  change.
- The old address should forward to the new one.

### 3. Content that can change without a release

Sentences, lexicon, notes and expressions are TypeScript files today. Decide early, with the
owner, whether content lives in the database with an admin page for editing, or stays in files.
Whichever is chosen, keep the checks that exist now as tests: one gloss per word, an info entry
for every word, expressions that match their sentences.

### 4. One game engine, not two

The first version has two hooks that each run their own turn loop (`useGame.ts` for the main game,
`useStory.ts` for the daily puzzle and time trial). Design one session model that all modes use.

### 5. A real admin role

Dev tools are switched on today by adding `?dev=1` to the address. Replace that with an admin role
on the account.

### 6. Feedback that reaches the owner directly

Today feedback opens a public GitHub issue and needs a GitHub account. In the new app it is saved
to the database with the version and screen attached, and the owner is told about it. The address
the owner gave for feedback is `graham.cohick+feedback@gmail.com`; keep it out of the public code.

### 7. Things the first version never fixed

- (Fixed in 1.0.21-alpha.) The built script was one file of about 800 kB, and the page felt slow
  to load and scroll. Every screen but Play now loads on demand, the game screen and engine are
  fetched while Play is idle, and Play avoids large blurs, backdrop blurs and drawing sections
  that are off screen. Keep it that way.
- Nothing was ever tested on a real phone, with real touch, or at tablet widths. Dragging tiles in
  particular has only been tried with a mouse.

## Suggested stack

The owner has agreed to the direction but not to every product named here. Confirm before
committing to one, and say what each costs.

| Part | Suggestion | Why |
|---|---|---|
| App | React, TypeScript, Vite | Same as the first version, so game logic and content carry over |
| Styling | Tailwind v4 with every colour and timing as a token | Worked well; one place to change a colour |
| Chess rules | chess.js | Carries over |
| Engine | Stockfish (lite WASM) in a Web Worker | Carries over |
| Board | react-chessboard, with our own overlay for words | Carries over |
| Backend | Supabase: Postgres, sign-in, row-level security | Database, accounts and rules in one, and the app can talk to it directly |
| Hosting | Cloudflare Pages (or Vercel or Netlify) | Free tier, preview links for each change, simple domain setup |
| Sign-in email | An email service with the domain's own sender address | Supabase's built-in sender is for testing only |
| Tests | Vitest for logic, Playwright for a few full journeys | The first version had no test that played a game from start to finish |

Two things to raise with the owner before launch:

- **Stockfish is licensed under the GPL.** The first version's source is public. If the new
  repository is private, or the app is ever sold, check what the licence requires before shipping
  the engine with it.
- **Personal data.** Once there are accounts the site needs a privacy policy, a way to delete an
  account and its data, and a decision about players under 13.

## Design

Carry the look over; it was arrived at over many rounds and the owner likes it.

- Dark first, with a light option and a System setting.
- **One accent colour, violet** (`#9d8cff` on dark, `#5b45d6` on light). The owner chose it over
  gold so that it is used nowhere else and the meaning colours stand out.
- **Colours with fixed meanings:** green for right, red for wrong, blue for a hint, amber for
  inaccuracies and dev tools. Never use them decoratively.
- Inter for text, a mono face for ratings and chess notation, both served from the site itself.
- **No decorative emojis.** The owner asked for them to be removed. Subjects use line-drawn icons
  (lucide), not emoji. Symbols that carry meaning stay: chess pieces, the move marks (★ ✓ ? ??),
  the language flags, and the green and red squares in a shared daily puzzle result.
- A left sidebar on wide screens; a header and a bottom tab bar on phones.
- Over the board, pop-ups are floating cards with a full border and rounded corners, clear of the
  board's edges. On a phone they are sheets that rise from the bottom of the screen. The owner
  specifically disliked a card that looked cut off by the board's bottom edge.
- Motion: sliding indicators, springing sheets, counts that tick up. Off, Subtle and Full must all
  work, and the device's reduced-motion setting must be honoured.
- The owner uses Mobbin for reference when a screen looks wrong. Check it before redesigning
  something, and say what you took from it.

## Rules learned the hard way

Each of these was a bug or a complaint in the first version.

- **Backspace must never leave the page.** Some browsers treat it as "back" when no text box has
  the cursor, which threw players out of a game.
- **Every screen has an address,** so back, forward and refresh work. A refresh in the middle of a
  game should not lose it; in the first version it does.
- **A question's wrong answers must not reshuffle** while it is on screen.
- **Taking a move back must not ask the same question again.**
- **Never grade a word in isolation when it only makes sense in company.**
- **Grammar claims stay modest.** Several early notes overstated a rule and had to be corrected.
- **Say what is approximate.** Bot ratings below the engine's range and the live rating estimate
  are rules of thumb, and the interface says so.

## Ideas the owner has recorded for later

Do not build these in the first pass, but do not design them out.

- **Conversation mode.** The player talks with an AI in the language they are learning; how well
  they speak decides how good their chess moves are, and the moves are made for them. It needs an
  AI service key held on a server, which the new backend makes possible. Open questions are in
  `docs/NOTES.md`.
- Leaderboards for the daily puzzle and time trial, streaks that cannot be faked, challenges
  between friends.
- Emails when words are due for review.
- Paid plans.
- The language content phase: subjects for the grammar points and themes the level plan lists as
  not written yet, starting with A1 and A2 and the five remaining B2 points; more everyday
  subjects at B2 and above; Spanish, French and German
  brought up to Italian's depth with level plans of their own; every translation and note checked
  against proper sources.

## How the owner works

- **Ask before pushing or deploying.** Show what changed, then wait for a yes. A yes covers that
  push only.
- **Do not change hosting, the domain or any account without being asked.** Buying things and
  creating accounts are the owner's to do; tell them exactly what to click.
- **Small rounds.** One request, one patch, a version bump and a changelog entry written for a
  reader who was not there.
- **Check your work in a browser** and say plainly what you checked and what you did not.
- **Plain English.** The owner is not a professional developer. Explain choices by what they do
  for the player, and give a recommendation rather than a list of options.
- **Keep one notes file** for planned work, ideas and decisions, and one handoff file that says
  what is live and what is not.
- **Be sparing.** The owner pays for usage; do not spend it on work nobody asked for.

## Order of work

Stop for the owner's look at the end of each phase.

1. **Plan.** Read the old repository's documents and play the live site. Write a short plan: the
   stack with costs, the data model, the folder layout, and anything in this file you would do
   differently and why. Wait for approval before writing code.
2. **Foundation.** Project, design tokens, shared interface pieces, the shell and routes, tests and
   checks running on every change, a preview link for each change. Nothing playable yet.
3. **Content and rules.** Bring the content across with its tests. Rewrite the game rules (move
   grades, which move gets which word, the question ladder, judging typed answers, spaced
   repetition) as pure functions with tests, using the old tests as the specification.
4. **The game, signed out.** One session model, Classic chess first, then Word hunt, the question
   pop-ups, the rebuild, tokens and the summary. Progress saved on the device. This phase should
   end with something as good as the first version's main game.
5. **Accounts and sync.** Sign-in by email and Google, the database tables and their access rules,
   merging device progress on first sign-in, working with a poor connection.
6. **The rest of the screens.** Review, Mistakes, Progress, Daily puzzle, Time trial, Welcome and
   tutorial, Settings, feedback.
7. **Admin.** The admin role, the dev tools behind it, reading feedback, and content editing if
   the owner chose the database for content.
8. **Launch.** The domain, production and staging, the privacy policy and account deletion, the
   old address forwarding, a pass on real phones, and a way for existing testers to bring their
   progress across.

## What done looks like

- A new player on a phone can open languagechess.com, play a Classic game in Italian without
  signing in, claim words, rebuild a sentence and reach the summary.
- The same player can sign in with Google or an email link and find that progress on another
  device.
- A signed-in player cannot read or change another player's data. There is a test that proves it.
- A change can be seen on a preview link before it reaches the public site.
- The owner can read feedback and switch on dev tools from their own account, with no secret
  address.
- Every rule in "Rules learned the hard way" has a test or a recorded check.
- The handoff file says what is live, what has been checked, and what has not.
