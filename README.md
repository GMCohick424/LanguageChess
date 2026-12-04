# LanguageChess

Learn a language by playing chess. Italian is the full course; Spanish, French and German are small previews (German not yet checked against sources). You play an ordinary game against a bot while a sentence in the language is built one word at a time: a strong move offers the next word, and you claim it by answering a quick question.

**Play it:** https://gmcohick424.github.io/LanguageChess/

It runs entirely in the browser — no account, no server. Progress is saved on your own device.

## How it works

You pick a subject and play. Each turn:

- the chess engine rates your move (Brilliant, Great, Best… down to Blunder);
- a **strong move** offers the next word of your sentence; answer a short question to claim it and earn a token;
- a **weak move** earns nothing, and may give you a practice question on a word you know;
- at **key moments**, when one move is clearly best, the words appear on the board and the best move carries the one you need.

Finish a sentence and you rebuild it from memory. Tokens buy help with the chess: a hint, a look at the position, a softer reply from the bot, or a take-back.

## Ways to play

| Mode | What you do |
|---|---|
| **Classic chess** | An ordinary game against the bot. A strong move offers the next word of your sentence; answer a question to claim it. Claimed words earn tokens for hints, a look at the position, or a softer reply. |
| **Word hunt** (practice) | The words sit on the moves. Find the move that carries the word the sentence needs. |
| **Time trial** | Build as many sentences as you can in one to three minutes, from simple positions. |
| **Daily puzzle** | One sentence a day that ends in checkmate, with optional hints and unlimited practice puzzles. |

Italian has 45 subjects arranged by level from A1 to C2 (C1 and C2 marked as stretch material): everyday topics (travel, food, family, health, work…) and grammar from the present tense to the subjunctive, the passive and idioms, with notes on how Italian differs from English. Spanish, French and German have two subjects each. The time trial and daily puzzle are Italian only.

## Features

- **Bot levels** — thirteen named levels by Elo, from new to chess up to the full engine.
- **Move levels** — Brilliant, Great, Best, Book, Excellent, Good, Inaccuracy, Mistake, Blunder, named after every move.
- **Explanations** — part of speech, gender and number, or verb, tense and person for every word, with a dictionary link, and the chess reasons behind the move.
- **Open choices** — some slots accept several right words.
- **Phrases that suit the position** — a "help" phrase when you are in check, an ordering phrase when the best move is a capture.
- **Review** — spaced repetition: words return after 1, 2, 4, 8… days, and a missed word is due again at once.
- **Mistakes** — every missed word with the position it happened in, replayable.
- **Progress** — words learned, words due, your streak, and a ring per subject.
- **Sharing** — a spoiler-free daily result to paste into a chat, and challenge links that give a friend the same puzzle or time trial.
- **Take back / redo** — buttons or the ← and → keys.
- **Help when you are stuck** — miss the same word or sentence twice in a row and you get a short lesson on it before it is asked again, in an easier form.
- **Pick up where you left off** — a game in progress is saved each turn and comes back after a refresh, or from Play.
- **Made for phones too** — on a small screen the game's details sit in a panel you pull up from the bottom.
- **Dark and light**, following your device if you like, and an animation setting (Off / Subtle / Full).
- **Spoken sentences and words**, using the browser's voice: tap a found word to hear it, and some questions ask you to pick the word you hear.
- **Find your level** — a short check that starts you at the right level.
- **Your chess, after the game** — accuracy, move ranks, best moments and the turning point.
- **Back up your progress** — download it to a file and restore it on another device.
- **Dev mode** (`?dev=1`) — a dev panel with sliders for how moves are chosen, a sandbox, and notes that file as GitHub issues.

## Run it locally

Requires Node.js 22 or newer.

```bash
git clone https://github.com/GMCohick424/LanguageChess.git
cd LanguageChess
npm start
```

`npm start` installs what it needs the first time, starts the app and opens it in your browser.

| Command | What it does |
|---|---|
| `npm start` | Install if needed, run the dev server, open the browser |
| `npm test` | Run the logic tests |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve the built site locally |

## Project layout

```
src/
  app/        the frame: App, sidebar and tab bar, the address of each screen
  ui/         shared pieces: buttons, cards, tabs, dialogs, sheets
  styles/     Tailwind entry and the colour and timing tokens
  chess/      Stockfish wrapper, bot levels, opening book, move explanations
  content/    languages, phrases, close words, grammar facts, sentence trees
  features/   one folder per screen: home, game, summary, review, progress, modes, onboarding, placement, settings, dev
  storage/    settings, progress and mistakes in localStorage
public/stockfish/   the chess engine (WASM)
docs/           handoff, notes for later, architecture, where-to-change guide, content guide
```

## Documentation

- [docs/NOTES.md](docs/NOTES.md) — planned work and ideas
- [docs/architecture.md](docs/architecture.md) — system diagram and how a turn works
- [docs/where-to-change.md](docs/where-to-change.md) — which file to open for each feature
- [docs/content-guide.md](docs/content-guide.md) — how the Italian content is written and what has been verified
- [CHANGELOG.md](CHANGELOG.md) — version history

## About the Italian

The content was written for this project and then checked against WordReference and Treccani: word meanings, noun genders, verb forms and close-word pairs were confirmed, and the corrections found were applied. Whole sentences were mostly confirmed piece by piece. It has not been reviewed by a native speaker; see the [content guide](docs/content-guide.md) for exactly what was and was not checked.

## Hosting

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages (see `.github/workflows/deploy.yml`). The build uses relative paths, so it can be hosted on any static host.

## Credits

- Chess engine: [Stockfish](https://stockfishchess.org/), via [stockfish.js](https://github.com/nmrugg/stockfish.js), licensed under the GPL v3. The engine files in `public/stockfish/` are unmodified copies from that package.
- Chess rules: [chess.js](https://github.com/jhlywa/chess.js). Board: [react-chessboard](https://github.com/Clariity/react-chessboard).
