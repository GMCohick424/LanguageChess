# LanguageChess

Learn Italian by playing chess against a bot. Each turn you are building a phrase one word at a time:

- the **best move** carries the exact word the phrase needs,
- other **good moves** may carry a close word (a near-synonym), which still counts,
- **weak moves** carry the opposite word, or an unrelated one.

Each word chip shows the piece that carries it, so two pieces heading for the same square are different answers.

There is a second game type, **Sentence builder**: every word on the board continues the sentence correctly and just says something different. The options sit on the engine's best moves, each move is explained afterwards along with what the other moves would have said, and a new sentence starts when one is finished.

Two quicker modes use the same sentences, start from simple positions with few pieces, and only let you play moves that carry words:

- **Daily puzzle** — one sentence a day that ends in checkmate: the position has a forced mate in three or four, and each piece of the sentence sits on the next mating move. Three wrong pieces ends it. Optional hints explain the goal and the next move. Includes a streak and unlimited practice puzzles.
- **Time trial** — build as many sentences as you can in one, two or three minutes.

Also in the game:

- **Grammar & tenses** subjects (present, past, imperfect, future, conditional, reflexive verbs), each with a memory tip. Their near-miss words are wrong forms of the same verb.
- **More subjects**: weather & time, family & friends, feelings & health, home & daily life.
- **Open choices**: some phrases have a blank ("This is my ___") where several words are right, so several good moves count.
- **Phrases that suit the position**: a help phrase when you are in check, an ordering phrase when the best move is a capture, an open phrase when many moves are good, and so on.
- **Word facts** after every move: part of speech, gender and number, or verb, tense and person.
- **Study toggle** (home page and in the word game): *Balanced* shows words and moves together; *Study Italian* hides the words until you move, so you find the move by chess alone and are then taught every word that was on the board; *Study chess* keeps the words as your guide and explains each move as chess (evaluation, what it does, the engine's line).
- **Dictionary links**: every word in the explanations has a link to its WordReference page.
- **Large sentence banner** across the top of every game, with the explanations in a panel on the right.
- **Colour schemes**: Classic, Midnight (dark), Ocean, Rose and Slate — the round swatches in the top bar.
- **Take back / redo** with the buttons under the board or the ← and → arrow keys.
- **Put a word on every possible move** — a checkbox beside the board.
- **Dev panel** at the bottom of the side panel: how many moves carry words, the good/weak thresholds, engine depth, bot strength, reveal toggles, and a box to load any position.

## Run it

```bash
cd LanguageChess
npm start
```

`npm start` installs what it needs the first time, starts the app and opens it in your browser. Requires Node.js 20 or newer.

## Hosting

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages (see `.github/workflows/deploy.yml`).

## Credits

The chess engine is [Stockfish](https://stockfishchess.org/), via [stockfish.js](https://github.com/nmrugg/stockfish.js), licensed under the GPL v3. The engine files in `public/stockfish/` are unmodified copies from that package.

## Other commands

- `npm test` — run the game-logic tests
- `npm run build` — build a static site into `dist/` that can be hosted anywhere

## Where things are

- `src/data/italian/index.ts` — subjects, phrases, word-by-word meanings and explanations
- `src/data/italian/grammar.ts` — grammar subjects, memory tips and wrong verb forms
- `src/data/italian/more.ts` — extra subjects, open choices, and which phrases suit which game moments
- `src/data/italian/wordinfo.ts` — part of speech and features for every word
- `src/data/italian/story.ts` — branching sentences for the sentence builder
- `src/data/italian/lexicon.ts` — close words and opposites
- `src/game/daily.ts` — daily puzzle seeds, quick start positions, streak and best scores
- `src/game/lesson.ts` — which moves get which words
- `src/engine/stockfish.ts` — the chess engine (Stockfish, running in the browser)
