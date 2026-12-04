# LanguageChess

Learn a language by playing chess — Italian in full, with starter sets for Spanish, French and German (the German is untested and not yet verified). You play a bot, and the moves on the board carry Italian words: knowing the word helps you find a good move, and finding the best move teaches you the word.

**Play it:** https://gmcohick424.github.io/LanguageChess/

It runs entirely in the browser — no account, no server. Progress is saved on your own device.

## How it works

Each turn you are building a sentence. The chess engine scores every legal move, and then:

- a few **sound moves** carry a word that fits the sentence — the best move always has the exact word;
- the **bad moves** carry words that do not fit: an opposite, a wrong form, or an unrelated word.

So Italian knowledge rules out the bad moves, and chess picks the best of the rest. After every move you see what you played, the best move, how good each was, and the grammar of the word.

## Ways to play

| Mode | What you do |
|---|---|
| **Classic chess** | An ordinary game against the bot. A strong move offers the next word of your sentence; answer a question to claim it. Claimed words earn tokens for hints, a look at the position, or a softer reply. |
| **Word hunt** | The words sit on the moves. Find the move that carries the word the sentence needs. |
| **Time trial** | Build as many sentences as you can in one to three minutes, from simple positions. |
| **Daily puzzle** | One sentence a day that ends in checkmate, with optional hints and unlimited practice puzzles. |

Italian has 16 subjects: everyday topics (travel, food, family, health…) and grammar (present, past, imperfect, future, conditional, reflexive verbs). Spanish, French and German have two subjects each. The time trial and daily puzzle are Italian only.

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
- **Dark and light**, following your device if you like, and an animation setting (Off / Subtle / Full).
- **Spoken sentences**, using the browser's voice.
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
  features/   one folder per screen: home, game, summary, review, progress, modes, onboarding, settings, dev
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
