# Changelog

Development versions. The number beside the logo comes from `"version"` in `package.json`;
bump it there when a new set of changes lands. Each entry below is one round of work.

## 1.0.21-alpha
Four features from the earlier list (backup, hearing words, a placement check, the chess side of the summary) and work on the lag when loading and scrolling.
- **Faster to load and to scroll.** Every screen other than Play now loads when it is first opened, so the main script fell from 977 kB to 616 kB (310 kB to 203 kB compressed). The game screen and the chess engine are fetched quietly while Play is open, so starting a game does not wait (skipped when the device asks to save data). The puzzle sentences load only with the puzzles. On Play, the level sections below the screen are not drawn until scrolled near, the large blurred glow behind the top card is a plain gradient, the phone header and tab bar are solid instead of blurring what is behind them, and only the first cards fade in.
- **Back up your progress.** Settings has a "Your progress" group: Download backup saves everything learned (words, sentences, review schedule, mistakes, streaks, settings, a game in progress) to a file, and Restore from a file shows what the file holds and asks before replacing what is on this device. Useful for moving to another device or browser.
- **Hear single words.** Tap a found word in the sentence strip (games, daily puzzle, time trial) or a tile in a lesson to hear it.
- **A listening question.** After the second right answer, a word may be asked by sound: it is spoken, and you pick the written word you heard. It replaces the second rung only where the browser has a voice for the language, and words that belong to an expression are asked in writing as before.
- **Find your level.** A short check, offered on the welcome screen and from Play ("Find my level"), asks what two sentences from each level mean, starting at A1, and stops at the first level with a miss. Play then starts at that level; "Start from the beginning" clears it. It can be taken again at any time.
- **The chess side of the summary.** The end-of-game summary has a "Your chess" card: moves played, accuracy, how many moves of each rank, the Brilliant and Great moves, and the turning point (the move that gave away the most winning chances, and what the engine preferred).

## 1.0.20-alpha
Fixes from a look at what fits the app's aims less well than it did, the owner's answers on audience and Word hunt, and help for words and sentences a player keeps missing.
- **Notes are met, not listed.** The "Show all" button on the Progress page's "How Italian differs from English" section is now dev mode only. Players see the notes they have met in play; listing the rest would spoil that.
- **The smaller languages say how small they are.** The language picker reads "Spanish (preview: 2 subjects)", and German adds "unchecked". Choosing one shows a notice at the top of Play with its subject and sentence count against Italian's 45, in place of the old line at the foot of the page.
- **Help with a word or sentence you keep missing.** Miss the same word twice in a row (a claim question, a practice question, or a move in Word hunt), or rebuild the same sentence wrong twice, and the next time it comes up you get a short lesson first. For a word: the word with a Hear button, its meaning, its grammar, a dictionary link, and the sentence it sits in with every word's meaning. For a sentence: the sentence, every word with its meaning, and its grammar notes. Then you are asked again in an easier form (pick the word from a list; rebuild from tiles, not typed). A right answer resets the count. In Word hunt the lesson appears in the move explanation. The Sandbox question previewer shows both lessons.
- **Word hunt is now a practice mode.** The "How to play" choice is gone from Play: the main buttons always start Classic chess, and Word hunt has its own card in the side column (a random subject at your level). A saved Word hunt game still resumes as Word hunt.
- **C1 and C2 are marked "stretch".** The app's audience is now beginner to advanced. The two top levels carry a "stretch" tag and a line saying they are for advanced learners and that the questions test the words more than the fine points of the grammar.
- The Sandbox question previewer's kind of question is a dropdown now; with eight kinds the switch wrapped and its highlight sat in the wrong place.
- **README brought up to date.** It described Word hunt as the main way to play and said Italian had 16 subjects. It now leads with Classic chess, gives 45 subjects from A1 to C2, and lists resuming a game and the phone panel.

## 1.0.19-alpha
For players on phones.
- **A game in progress is kept.** It is saved at the start of each of your turns: the position, your sentence so far, tokens, words claimed and the moves the rating estimate rests on. A refresh or a closed tab carries on from there, and Play shows a "Game in progress" card with Resume and Discard. One game is kept; starting another replaces it, and finishing or ending a game clears it. Not saved: take-backs from before the save, a question that was open (you get your turn back instead), replayed mistakes and review sets.
- **Pull-up panel on phones and tablets.** Below desktop width the side panel no longer sits under the board. A bar at the bottom shows the word you are after and how your last move was rated; tap it or swipe it up for the move explanation, phrases and options, and tap outside, swipe down or press Escape to close it. In Word hunt on a phone, the list of moves with words stays under the board.
- **Fixed:** on a phone a hidden tooltip near the right edge made every page slightly wider than the screen.
- Test accounts in the Sandbox set the saved game aside with the rest of your real progress.

## 1.0.18-alpha
Move ranks and the rating estimate, reworked after reading how chess.com does its own.
- **Ranks follow winning chances, not raw pawns.** chess.com ranks a move by the "expected points" it gives up: up to 0.02 is Excellent, 0.05 Good, 0.10 an Inaccuracy, 0.20 a Mistake, more a Blunder. The app now uses the same limits, with winning chances from the curve Lichess publishes. Dropping a pawn in a level game is an inaccuracy; dropping one when a queen ahead is not. One addition of ours: giving up three pawns or more is never better than an inaccuracy.
- **New rank: Great (!).** The engine's first choice when every other move would be a mistake, and it changes the game (level to winning, or losing to level). Stricter than chess.com's so it stays rare: not a forced reply, not mate on the spot, not simply taking a piece that was hanging.
- **Brilliant and Great look the part.** Brilliant is a filled teal chip with a glow and a light sweeping across it; Great is filled blue with a softer glow and no movement. Every other rank stays a quiet tinted chip. The sweep stops when motion is off.
- **Rating estimate led by bad moves.** It now rests mostly on how often the player errs (an inaccuracy is half an error, a mistake one, a blunder two), with average loss as the smaller part. A book move counts as a quarter of a move, since it shows memory rather than judgement. The estimate starts at 1200 and each counted move pulls it toward what the moves show, so a few clean moves no longer read as master play. The dev panel shows the error rate and the counted moves.
- Not from chess.com: its exact rules for Great and Brilliant and its rating-based adjustments are not published, and its "Miss" rank is not added. The rating curves are rules of thumb, not fitted to real games.

## 1.0.17-alpha
Tools for checking the app without playing through it. All of it is in dev mode only, except the first item.
- **See every note.** The Progress page's "How Italian differs from English" section has a "Show all" button; notes not met yet are marked.
- **The Sandbox is now six tabs:**
  - **Account and time.** *Test account*: switch to a new player, one who has finished the starters, or one who has finished everything in all four languages. Your real progress is kept aside and comes back with one button. *Time travel*: pretend it is up to 60 days later, to see words come due, the daily puzzle change and a streak break. *Force a situation*: set the tokens a game starts with, ask a practice question after every move that earns no word, and make every rebuild tiles or typed.
  - **Content.** *Content browser*: every sentence with the meaning on each tile, the word's grammar facts, its close words and the notes it shows, searchable by word, sentence or id. *Note finder*: each note with the sentences it sits on. *Content health*: gaps such as grammar points with no subject, short subjects, and sentences with no close words or no note.
  - **Questions.** Pick any sentence and word and try each kind of question on it: pick the meaning, pick the word, type the word, fill the gap, rebuild with tiles, rebuild typed.
  - **Moments.** The win, loss and draw sheets side by side; the end-of-game summary and recall check opened with a made-up game; the question popup after each kind of move; real positions one move from mate or stalemate.
  - **Components.** Every button, chip, card, switch, slider, progress bar, dialog, sheet and toast, plus the colours and type sizes, to check in dark and light.
  - **Words on moves.** The existing tool for how words are dealt, and the promotion position.
- Under the hood: the date now comes from one place (`storage/clock.ts`), and the game-over sheet's contents are their own component (`features/game/GameOver.tsx`), so the Sandbox shows the real thing.
- `docs/PROMPT.md` updated.

## 1.0.16-alpha
"How Italian differs from English" now covers the later levels: 31 new notes, 46 in all.
- **New notes** for the B1 to C2 subjects, each with the literal English in quotes and shown the first time a sentence that has it is finished: "than" is "of"; one word for "as … as"; "very" as an ending (-issimo); "to him" before the verb; *ne* that cannot be left out; two negatives are correct; "that" cannot be dropped; no preposition left at the end (*di cui*); *chi* as "whoever"; the future after "if" and "when"; the future as a guess; "am gone" rather than "have gone"; "said he would" as "would have"; "told me to" with *di*; *si* for people in general; pronouns glued to an order; "don't" as *non* + infinitive; "I make repair"; the present with *da*; "the phone", not "my phone"; "the" for things in general; the subjunctive after "I think that"; "I want that you come"; person first, then thing (*te lo do*); "by doing" as one word; "if I had"; "is been written"; the passive with "comes" and "goes"; the past tense of books; formal "you" as "her"; being "in agreement".
- **One of them also reaches the earlier subjects:** the "am gone" note now appears on *siamo andati* and *è arrivata* in the past-tense subject, which had no note for it.
- Each note was checked to fire only on the sentences it belongs to; no sentence shows more than four.
- `docs/PROMPT.md` updated.

## 1.0.15-alpha
A verification pass over all the grammar and vocabulary, in all four languages.
- **Mai** was shown as "ever" in two sentences. It means "never" or "ever" depending on the sentence; the tiles now say "never / ever" where it is paired with *non*, and its word note explains both.
- **Words with more than one meaning say so.** *A destra* and *a sinistra* are "on / to the right / left", *a letto* is "to bed / in bed", and the "each other" words in Spanish, French and German show their own meaning first ("us (each other)").
- **Italian, the 16 earlier subjects.** No wrong sentence or translation found. Three close words that did not fit their sentences were replaced or limited to the sentence they fit (*termine*, *accanto*, *serata*); *molto* is now described as an adjective in "ho molto freddo"; notes that said "only" or "every" too firmly were corrected (the time at noon and midnight, *buonanotte*, reflexive verbs taking essere, *ricordare*); *mille* notes its plural *mila*.
- **Italian, the 29 later subjects.** Every word tile and word fact was read. Seven words were described by the wrong role in one sentence (for example *telefono* as a noun in "le telefono") and now have their own entry; three part-of-speech labels and two glosses were corrected.
- **Grammar notes, expressions and the forms of "the" and "a"**, which had never been checked, now are. The article notes say which sounds each form goes before; four grammar notes that overstated a rule were reworded (questions, the two-word past, reflexive pronouns, telling the time).
- **Spanish, French and German.** No wrong sentence, translation or gloss found; German genders and cases were confirmed against Duden. A few notes were made more exact.
- What was looked up and what was only read is recorded in `docs/content-guide.md`. No teacher or native speaker has reviewed any of it.

## 1.0.14-alpha
Subjects for the later levels: 29 new Italian subjects, 174 sentences.
- **B1 (13 new):** comparing things, to me / to him / to her (indirect pronouns), ne, who / which / that (relative pronouns), real if-sentences, people in general (si), orders with a pronoun, having things done (fare and lasciare + infinitive), will have (future perfect), would have (past conditional), and three everyday subjects: work and interviews, the environment, complaints.
- **B2 (9 new):** present subjunctive, past subjunctive, had done (trapassato), two pronouns together, the gerund, reporting what was said, and three everyday subjects: technology, news and opinions, proverbs.
- **C1 (5 new):** imperfect subjunctive, unreal if-sentences, the passive, the historic past (passato remoto), formal writing.
- **C2 (2 new):** idioms, everyday speech.
- **The grammar tracker fills out.** 26 of the 52 grammar points in the level plan now have a subject (it was 6). Every B1 point is covered, six of eleven at B2, and all four at C1.
- **Each new subject** has a level, a line on what you will be able to do, tags, its own icon, a memory tip (grammar subjects), a note on every sentence, and a part-of-speech entry for every word. They have six sentences each; the earlier subjects have eight or more.
- **Checked against sources.** Every new sentence, gloss, note and tip was checked against Treccani, the Accademia della Crusca, university course pages and, for the proverbs, Wikiquote. No sentence was found wrong. About twenty notes and tips that overstated a rule ("always", "never", "only") were corrected, the interview question now uses the set phrase *punti di forza*, and one proverb uses its most common wording. What no source settled is listed in `docs/content-guide.md`. No teacher or native speaker has reviewed them.
- Still unsourced: the C1 and C2 lists of what belongs at those levels, and the level each subject is placed at.
- `docs/PROMPT.md` updated.

## 1.0.13-alpha
The Play page is rebuilt around language levels.
- **Subjects are placed on the CEFR scale** (A1 to C2). The page runs top to bottom: a "Start here" group of three subjects that teach the basics, then one section per level, each opened by a large divider with the level, its name, what a learner can do at that level and how many of its subjects are finished. Ten Italian subjects are A1, four A2 and two B1. B2, C1 and C2 have no subjects yet and say so.
- **Subject cards are easier to tell apart.** Each has its own icon, a label saying Vocabulary or Grammar and its level, one sentence on what you will be able to do, a sample sentence with its translation, tags for what it covers, and a progress bar. Grammar subjects have a tinted icon tile.
- **Random subject.** New players are led through the three starters first; after that the main button picks a random unfinished subject from the level you are working on. It is also offered beside the starter button.
- **Grammar and tenses can be tracked.** Each level lists every tense and grammar point that belongs to it. One with a subject shows its progress and can be played from the list; the rest are marked "not written yet". Six of 52 have a subject today.
- **Emojis removed.** Subjects no longer carry emoji; the "Book" move mark is a diamond. Chess pieces, move marks, language flags and the squares in a shared puzzle result stay.
- **Where the levels come from.** What a learner can do at each level is shortened from the Council of Europe's self-assessment grid. The grammar and themes for A1 to B2 follow the University of Genoa's *Sillabo della lingua italiana* (2020), placing each point where a learner is expected to produce it (so the future and conditional are B1, reflexive verbs A1). That syllabus stops at B2: the C1 and C2 lists are from general knowledge and are labelled. Which level each existing subject belongs to is my judgement from its sentences, not a teacher's.
- `docs/PROMPT.md`, the prompt for rebuilding the app, now describes all of this, and will be kept current with each round.

## 1.0.12-alpha
- **Enter checks a finished rebuild.** Once every word is in the sentence, the return key presses Check (and Continue after it), so a rebuild can be done without the mouse.
- **Accent slips are pointed out.** A missing, extra or wrong accent still counts as right, but the result now says so: "Counted as right, but watch the accents: it is written *città*, and you typed 'citta'." This applies to typed words and typed sentences.
- **Other forms of a typed word are recognised and explained.** When a word has more than one Italian form (the: il, lo, l', la, i, gli, le; a: un, uno, una, un'), the question names the sentence it is for. Type a different form and the answer says it is a real word for the same thing, what that form is for, and which one this sentence needs and why ("*il* also means 'the', but that one is masculine singular. This sentence needs *la* (feminine singular), to go with *stazione*"). A right answer gets the same reason. Other forms and close words from the word list (*vai* for *vado*, *stanza* for *camera*) are recognised too.
- The lists of forms for "the" and "a" are written from general knowledge, not yet checked against a grammar reference, and exist for Italian only.

## 1.0.11-alpha
- **Backspace no longer leaves the page.** Some browsers treat Backspace as "go back a page" whenever the cursor is not in a text box. In the sentence rebuild that happened after tapping a tile, or once every word was placed, because the typing box no longer had the cursor. Backspace now only ever edits text anywhere on the site, and in the rebuild it takes the last word out wherever the cursor is. Typing a letter there puts the cursor back in the box.

## 1.0.10-alpha
Three changes to the sentence rebuild in Classic chess.
- **Drag to reorder.** A word already in your sentence can be dragged onto another to take its place; the rest shuffle along. Tapping a word still takes it out.
- **Type to place.** Start typing a word and it drops into the sentence as soon as the letters fit only one of the words left ("t" is enough for *treno* if nothing else starts with t). Where one word starts another (*un*, *una*), type it in full and press space or Enter. Backspace on an empty box takes the last word out. On a computer the box is ready to type in straight away; on a phone tap the sentence box first.
- **Typing the whole sentence, later on.** The rebuild gets harder as it goes: with tiles at first, then with no tiles at all — the English is shown and you type the sentence from memory. That happens for a sentence you have rebuilt correctly before, and from the third sentence of a game on. Accents, capitals and punctuation are forgiven. Same two tokens.

## 1.0.9-alpha
- **Violet accent in place of gold.** The gold accent sat too close to the amber used for inaccuracies and dev tools. The accent (buttons, the selected item, the sentence slots, token badges, the last-move squares) is now violet, a colour nothing else on the site uses, so green, red, blue and amber stand out where they appear. Both dark and light modes.

## 1.0.8-alpha
- **The question pop-up says how good the move was.** The small grey line at the top ("Weak move · practise a word you know") is replaced by a banner: red with a warning sign and the move's grade (Inaccuracy, Mistake, Blunder) after a weak move, green with a thumbs-up and the grade (Good, Excellent, Best, Book, Brilliant) after a strong one, each with a line saying what it means for the question.
- A "type the missing word" question no longer ends in a question mark.

## 1.0.7-alpha
- **A practice question after a weak move.** In Classic chess a weak move (an inaccuracy, mistake or blunder) earns no word, so it used to leave nothing to do. Now it brings up a question about a word from earlier: one you claimed in this game, or failing that one you have answered before in this subject. With neither (the first moves of a first game) it is a first look at the word your sentence is waiting for. It is practice only: no token is won or lost and the sentence does not change, but the answer counts towards how well you know the word (except for a first look). It can be turned off in Settings, under Play.

## 1.0.6-alpha
- **Send feedback.** A "Send feedback" button in the sidebar (and at the top on a phone) is there for everyone, not only in dev mode. Write a note and it opens a new issue on the project's GitHub page with the text, the version and the screen filled in. It needs a GitHub account and what is sent is public; the pop-up says so. Feedback issues are titled `[feedback]…`, apart from the owner's `[suggestion]` dev notes.

## 1.0.5-alpha
- **Result cards over the board no longer look cut off.** On a wide screen the card that opens over the board (puzzle solved, time trial result, game over, promotion, word questions and the sentence rebuild) used to be joined to the board's bottom edge with no bottom border, so it looked sliced off. It is now a card with all four corners rounded and a full border, sitting a little inside the board. On a phone it is still a sheet that rises from the bottom of the screen.

## 1.0.4-alpha
Version numbers change shape here: the count that used to follow "alpha" is now the patch number, so 1.0.0-alpha.3 is followed by 1.0.4-alpha.
- **Wrong order explained.** When a rebuilt sentence comes out in the wrong order, the words that are out of place turn red, the right order is shown, and any note about word order opens again, even if you have seen it before.
- **Four notes about order** for Italian: exclamations with che ("che bella giornata": no "a", and the describing word stays beside its noun), describing words after the noun (vino rosso), the verb first in questions (parte il treno), and "me" before the verb. Fifteen notes in all.
- **Expressions are asked whole.** A word that only makes sense with its neighbour is no longer asked alone: the question is "What does *mi piace* mean?" with the answer "I like", not "What does *piace* mean?" with "is pleasing". On the harder rungs you fill in the missing word of the expression, and typing the whole expression counts. The answer still shows what the word means on its own. Twenty-eight Italian expressions so far (mi piace, ho bisogno di, per favore, ci vediamo, in ritardo, a che ora…).
- Like the notes, the expressions are written from general knowledge and not yet checked against a reference. Spanish, French and German have none.

## 1.0.0-alpha.3
- **Word for word.** After you check a rebuilt sentence, the popup shows it one word at a time in English ("I have · lost · the · my · passport"). It appears with the answer, not before, because it would give the order away.
- **Grammar notes.** Under that line, a short note on anything in the sentence that works differently from English: "the my" (il mio), the two-word past (ho perso), having hunger or years, "it pleases me" (mi piace), the polite "you", and more — twelve for Italian so far. A note opens by itself the first time you meet it (two at most per sentence), marked New; after that it stays folded until you tap it.
- The same line and notes are on each finished phrase in the Phrases tab and the summary.
- **Progress** has a new section, "How Italian differs from English", listing the notes you have met.
- Dev: the sandbox has a sample of the rebuild popup, with a link to forget which notes were seen.
- The notes are written from general knowledge of Italian grammar and are not yet checked against a grammar reference. Spanish, French and German have none yet.

## 1.0.0-alpha.2
The rest of the 1.0 revamp: every screen is now in the new design and the old stylesheet is gone. Not released; the live site stays on 0.25.2.
- **Summary rebuilt.** Result headline, three tiles that count up, the recall check as a card with a progress bar, the phrases you built, and words to review.
- **Mistakes list rebuilt** (Review, second tab): a card per missed word with its position, the move played in red and the best move in green, and a button to try it again. "Clear all" asks first, in place.
- **Daily puzzle and Time trial rebuilt** on the same board frame as the game. The clock, "mate in N" and tries are small readouts beside the sentence and under the board; the result is a sheet over the board; the share buttons say when the text was copied.
- **Welcome and Tutorial rebuilt** as a full-screen stepper with a progress bar. The tour chapter now describes Classic chess, Word hunt and the sidebar; mentions of free build and colour schemes are gone.
- **Settings** is grouped into Play, Display, Sound and About. Sound (say finished sentences aloud) is now here as well as in the game's Options tab.
- **Dev tools rebuilt:** the dev panel, the sandbox and dev notes (now a dialog).
- **Removed:** `src/styles.css` (4,008 lines) and the old components it styled (`PhrasePanel`, `QuizCard`, `SentenceBanner`, `WordOverlay`, `LegacySegmented`). Styling is Tailwind classes plus `src/styles/tokens.css`.
- With animations set to Off, nothing fades or moves anywhere.
- **Docs rewritten** for the new layout. `docs/NOTES.md` is new: the one place for planned work and ideas.
- **Held back:** the language content work (more Italian subjects; Spanish, French and German caught up and checked) is written up in `docs/NOTES.md` and not started.

## 1.0.0-alpha.1
The start of the 1.0 revamp: a new frame around the app and a reorganised codebase. Not released; the live site stays on 0.25.2 until 1.0 is ready. The summary, daily puzzle, time trial, welcome, tutorial and dev tools were still the old designs at this point; alpha.2 rebuilds them.
- **New shell.** A left sidebar (Play, Review, Daily puzzle, Time trial, Progress, language, Settings, light / dark) from 1024px wide; a header and a five-item tab bar below that. Dark by default.
- **Every screen has an address** (`#/play`, `#/game/travel`, `#/review`…), so back, forward and refresh work. Shared `#puzzle=` and `#trial=` links still open.
- **Home rebuilt** in the new design: a "continue" card for your next subject, your opponent's level, the two ways to play as selectable cards (Classic chess first), subjects as cards with progress rings, and your streak, words due and words learned at the side.
- **Game screen rebuilt.** The sentence sits above the board with a slot per word; a strip for each player shows the level, pieces taken and whose turn it is; tokens are a bar of three buttons with their costs; the side panel keeps its three tabs (This move, Phrases, Options). Claiming a word, the quiz and rebuilding a sentence all use one sheet that slides up over the board and turns green or red. The end of a game is a sheet over the board leading to the summary. On a phone the sheets come up from the bottom of the screen. The rules of play are unchanged.
- **Progress page** (new): words learned, due today, streak, mistakes, a ring per subject, time-trial bests.
- **Review page** (new): words due with a Start review button, and saved mistakes on a second tab.
- **Settings** is a dialog opened from the sidebar.
- **Removed:** the ten colour schemes (now Appearance: System / Light / Dark), the three study modes (the move explanation now always shows both the word and the chess reasons), and the free-build sentence builder. The daily puzzle and time trial are unchanged.
- **Classic chess is the default** way to play for new players. Anyone who played before keeps Word hunt until they change it. An old colour scheme carries over as light or dark.
- **Code:** Tailwind v4, `motion`, Inter and JetBrains Mono (self-hosted), shared interface pieces in `src/ui`. Files regrouped by feature (`app`, `ui`, `chess`, `content`, `features/*`, `storage`). `storage/progress.ts` split into settings, progress, mistakes, dev config and `chess/botLevels.ts`; the quick modes split into `DailyPuzzle`, `TimeTrial` and `shared`; chess logic both game hooks used moved to `chess/session.ts`. The old stylesheet stays, in its own layer, until the last old screen is replaced.

## 0.25.2
- Settings moved from the bottom of the home page into a "⚙ Settings" dropdown at the top left, beside the logo, so they can be reached from any screen. On a phone the button is the gear alone and the panel spans the screen.
- The "v… · dev" badge in the top bar now shows only in dev mode. Everyone else finds the version number at the bottom of the Settings panel. (From the owner's dev note, issue 2.)

## 0.25.1
- All dev features now need dev mode (`?dev=1`, or running locally): the in-game dev panel, the Elo readout at the top of the game panel, the sandbox link, and any saved dev tweaks such as move levels on the board. Ordinary visitors get the game as designed. An admin login is planned to replace the address switch. (From the owner's dev note, issue 1.)

## 0.25.0
- **Dev notes** (owner only): a "📝 Note" button beside the version badge opens a small pop-up for jotting down suggestions while using the site. Each note is saved in the browser with the screen, version and settings it was written on. "Send to GitHub" opens a new issue on the repository with all waiting notes filled in (title starts with `[suggestion]`); "Copy" puts them on the clipboard instead.
- The button only shows when running locally, or in a browser that has opened the site once with `?dev=1` on the address (`?dev=0` hides it again).

## 0.24.0
- **Bot level by rating.** A "Your opponent" slider at the top of the home page replaces Easy / Medium / Hard with thirteen named levels, from New to chess (Elo 400) through Club player (1500), Expert (2100), Master (2300), International Master (2450) and Grandmaster (2600) to the full engine.
- The rating bands are the published ones: US Chess rating classes (Class H 400–599 up to Class A 1800–1999, Expert 2000–2199, National Master 2200+) and the FIDE title thresholds (FIDE Master 2300, International Master 2400, Grandmaster 2500). The plain names below Expert (Beginner, Intermediate, Advanced…) are everyday labels, not official titles; each level shows the official band it sits in.
- From 1320 up the bot uses Stockfish's own rating limit. Below 1320, which the engine does not support, it plays its weakest setting with random moves mixed in, so those ratings are approximate and say so.
- Saved Easy / Medium / Hard settings become Novice (800), Club player (1500) and Expert (2100). The time trial still uses three fixed strengths (picked from your level) so shared challenges play the same for everyone.

## 0.23.1
- The accent buttons in typed questions follow the keyboard: they show and insert capital letters while Shift is held or Caps Lock is on.

## 0.23.0
Classic chess now gives a reason to learn the words and makes you produce them.
- **Claim the word.** A strong move no longer hands you the next word: it offers it, and you claim it by answering a question. Miss and the word stays open for your next strong move.
- **A ladder of questions.** The more often you have got a word right, the harder it is asked: pick its meaning → pick the word from close alternatives → type it → type it into a gap in a different sentence. Typed answers forgive accents, and there are accent buttons.
- **Tokens.** You start a game with 2. Each claimed word earns 1. They buy a hint arrow (1), a take-back (1), a peek at the evaluation and the bot's threat (1), or a weaker reply from the bot (2). These replace the old hint and take-back questions.
- **Rebuild the sentence.** When a sentence is complete you put it back together from shuffled words; getting it right earns 2 tokens.
- **Recall check.** The end-of-game summary asks you to produce the words you claimed (up to 8). Recalled words move further out on the review schedule; missed ones come back first.
- **Wrong-answer setting** (Settings → "Wrong answer in Classic chess"): Nothing (default), Lose a token, or Bot plays its best.
- **Key moments are rarer.** They now need a 2-pawn gap, at least four turns since the last one, a game that is not already decided, and they skip obvious recaptures. Before, late in a game the words came back nearly every turn.

## 0.22.0
- **Classic chess**, a second way to play the phrase subjects (choose it under "How to play" on the home page). You play an ordinary game: no words on the board most turns. Every strong move (Good or better) earns the next word of your sentence; a weaker move earns nothing and costs nothing.
- Key moments: when one move is clearly better than the rest (by 1.2 pawns or more), the words appear on the board as in Word hunt, and only the best move carries the right one.
- Hints and take-backs in Classic cost one quick word question ("What does … mean?"), drawn from the words you have earned so far. A right answer to a hint shows a blue arrow for a strong move; a wrong one shows the answer and names the piece to look at. A take-back goes through either way.
- The live Elo estimate now shows at the top of the game panel with a "dev" label (for the time being; it is still also in the dev panel).
- Word hunt (the original game) is unchanged and remains the default. Replays from the mistake list always use Word hunt.

## 0.21.0
- The green best-move arrow now clears after a few seconds. Setting: off, 4 seconds, 8 seconds, or until the next move.
- Animations with a setting: Off, Subtle (short fades) or Full (pops, slides, a shake on a miss, staggered lists). Pieces slide at a matching speed, and devices that ask for reduced motion get none.
- Word chips on the board restyled so they are hard to miss without being bigger: a light chip with a coloured edge and a brief pulse when new words are dealt.
- Dev panel: an experimental Elo estimate for the current game, with accuracy, average loss per move and a count of each move level. It follows take-backs and restarts with a new game.

## 0.20.0
- Welcome screen for first-time visitors ("Have you been here before?") leading to an optional tutorial in three parts: how chess works, how the language fits in, and a tour of the site.
- Home page rebuilt for readability: a hero with one suggested next step, three numbered sections, row-style tiles, and settings folded into one panel with a summary line.
- Game screen: the side panel is three tabs (This move, Phrases built, Options) instead of one long scroll; a "Now" card states the word to find; the explanation card opens shorter with detail folded away; End game sits beside Take back.
- Phone layout reworked: one-line top bar, compact sentence banner, full-width board, words listed under the board to tap (not drawn on the squares), stacked explanation rows, larger tap targets, and room for the notch and home bar.
- Colour schemes moved into Settings; the top bar has a small ☀️ / 🌙 switch between a light and a dark scheme (neutral Slate and Graphite until you pick others).
- Larger base text.

## 0.19.0
- Sandbox screen (link at the bottom of the home page): see how words are dealt to moves for any position, preview every colour scheme on sample elements, and open a promotion position.
- Promotion always asks which piece, so queen, rook, bishop and knight promotions carrying different words cannot be mixed up.

## 0.18.0
- German starter set (two subjects), matching Spanish and French. **Not yet verified against a dictionary** — it is flagged as such in the app and is there for testing.
- "Show each move's level on the board" moved into the dev panel.

## 0.17.0
- Spanish and French starter sets (two subjects each) with a language picker; dictionary links and speech follow the language.
- Spaced repetition: words come back after 1, 2, 4, 8… days; a Review card gathers the phrases with words due today.
- Mistake review: every missed word with its position, and "Try this position again".
- Shareable daily results and challenge links for puzzles and time trials.
- Brilliant follows chess.com's definition: a good piece sacrifice.
- "A word on every possible move" moved into the dev panel.

## 0.16.0
- Version number shown beside the logo.
- Less guessing in the word game: a few sound moves each carry a word that fits the sentence, and wrong words sit only on bad moves.
- Five more dark colour schemes: Forest night, Plum, Ember, Deep sea, Graphite.
- `docs/` folder with a system diagram, a where-to-change guide and a content guide; README rewritten for repository readers.

## 0.15.0
- A realistic mix of moves each turn, favouring moves a person would consider; small opening book.
- Move levels (Brilliant, Best, Book, Excellent, Good, Inaccuracy, Mistake, Blunder), optionally shown on the board.
- Higher-contrast feedback cards and word boxes.

## 0.14.0
- First public release: GitHub repository and GitHub Pages deploy on every push.
- Phone layout tidied.

## 0.13.0
- Every phrase, word, verb form and sentence-builder piece checked against dictionary sources; corrections applied.
- Study chess explains why the best move was good and what was wrong with yours.

## 0.12.0
- Study toggle: Balanced, Study Italian, Study chess.
- Dictionary links on every word; loose "close words" removed.

## 0.11.0
- Large sentence banner across the top; explanations as labelled rows.
- Five colour schemes.

## 0.10.0
- Daily and practice puzzles end in checkmate, with optional hints.

## 0.9.0
- Time trial and daily puzzle modes, from simplified positions, playing only moves that carry words.

## 0.8.0
- Sentence builder offers a piece on each of the engine's top eight moves.

## 0.7.0
- Sentence builder widened to up to six options per turn.

## 0.6.0
- New game type: sentence builder, where every option continues the sentence correctly.

## 0.5.0
- Open-choice phrases, phrases matched to the position, part-of-speech notes, four more subjects.

## 0.4.0
- Checkmate screen, grammar and tense subjects with memory tips, dev panel, take-back with arrow keys, a word on every move.

## 0.3.0
- Board sized to fill the desktop window.

## 0.2.0
- Finished phrases kept with explanations, clearer right/wrong feedback, close words and opposites, one-command start.

## 0.1.0
- First version: play a bot, find the Italian word on the best move, six subjects.
