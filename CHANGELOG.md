# Changelog

Development versions. The number beside the logo comes from `"version"` in `package.json`;
bump it there when a new set of changes lands. Each entry below is one round of work.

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
