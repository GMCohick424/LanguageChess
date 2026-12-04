# Handoff — where things stand

Updated 4 December 2026, at version **1.0.21-alpha**. Read this first, then [NOTES.md](NOTES.md) for what is planned, [architecture.md](architecture.md) and [where-to-change.md](where-to-change.md).

## State

- **Live site:** https://gmcohick424.github.io/LanguageChess/ — serving **1.0.20-alpha** (pushed 4 December 2026 at the owner's request).
- **Working folder:** `/Users/grahamcohick/Documents/GitHub/LanguageChess`. **1.0.21-alpha is uncommitted** (speed work, progress backup, hearing words and the listening question, placement check, chess side of the summary); waiting for the owner to approve the push.
- **Repository:** https://github.com/GMCohick424/LanguageChess (public). Every push to `main` runs tests, builds and deploys via `.github/workflows/deploy.yml`.
- Run with `npm start`. Tests: `npm test` (156 passing). Build: `npm run build`.

## The 1.0 revamp (alpha.1 and alpha.2)

- New look: dark first with a light option, one gold accent, Tailwind v4 with tokens in `src/styles/tokens.css`, `motion` for animation. The old 4,008-line stylesheet is deleted.
- New frame: sidebar on wide screens, header and tab bar on phones; every screen has an address.
- Every screen rebuilt: Play, Game, Summary, Review and Mistakes, Progress (new), Daily puzzle, Time trial, Welcome and Tutorial, Settings, dev tools.
- Code regrouped by feature (see the layout in architecture.md).
- Removed on purpose: the ten colour schemes, the three study modes, the free sentence builder. Classic chess is the default for new players; existing players keep Word hunt. Old saved settings are carried over by `migrateSettings`.
- **Not started:** the language content work the owner asked for. It is written up at the top of [NOTES.md](NOTES.md).

### Seen working in the browser during the revamp

Classic: a move, typed and multiple-choice claims, the hint arrow, peek, checkmate, the game-over sheet, the summary. Word hunt: a move and its explanation card. Phone width: the game layout and the claim sheet. Light mode on the game. The first screens of the daily puzzle, time trial, tutorial (including the practice step), sandbox, settings dialog and dev notes.

### Not seen working since the rebuild

- A wrong answer and both penalties; the sentence rebuild; the promotion sheet; the Phrases tab with phrases in it; the recall check being answered.
- A daily puzzle or time trial played to the end (result sheets, sharing); the mistakes list with entries in it.
- Real touch input: phone layouts were checked at an emulated size, and moves there were made by script.
- Tablet widths (768–1023px) beyond a glance; keyboard-only use; a contrast audit of light mode.
- Old saved data from 0.25.2 loading into the new version in a real browser (the migration is covered by tests only).

## How the owner likes to work

- **Ask before pushing.** Commit and push only when told to; they have said "not yet" before. Once they say push, push and confirm the deploy.
- **No hosting changes** until they ask. They want to move to proper hosting later (steps are listed below) but said not to change anything yet.
- **Translations must be sourced.** Check new language content against real dictionaries (WordReference, Treccani, RAE, Larousse, TLFi), not from memory, and say plainly what could not be confirmed. Collins, Cambridge and Reverso block automated access.
- **Bump the version** in `package.json` for each round of work (`1.0.N-alpha`, N up by one each time) and add a `CHANGELOG.md` entry. The version shows in Settings, and in the sidebar in dev mode.
- **Future work goes in [NOTES.md](NOTES.md).**
- Dev-only options belong in the dev panel, not the main controls.

## Earlier history (0.20 – 0.25, file paths as they were then)

- **0.20.0** (1 December 2026): welcome screen and three-part tutorial, home page rebuilt, top bar fixed for narrow windows. Pushed and live. The owner also wants to keep improving layouts for readability; the home page, top bar, the word game's side panel (now three tabs) and the phone layout have been reworked, and colour schemes moved into Settings behind a light/dark switch. The end-of-game summary, the mistake list and the sentence-builder and puzzle side panels are the obvious next candidates. The phone layout was checked at an emulated iPhone size only, never on a real phone.

- **0.21.0**: experimental Elo estimate in the dev panel (word game only, per game, not saved). The curve in `game/elo.ts` is a rule of thumb and has not been calibrated against real ratings; the words on the board inflate it. Also in 0.21.0: the best-move arrow clears after a few seconds, animations have an Off / Subtle / Full setting, and the board's word chips were restyled. Pushed and live.

- **0.22.0**: "Classic chess" play style (home page, "How to play"): an ordinary game where each strong move earns the next word, words appear on the board only at key moments, and hints and take-backs cost a word question. Word hunt is still the default. The live Elo estimate is also shown at the top of the game panel with a "dev" label, at the owner's request "for the time being". Checked in the browser: earning a word, the hint question and the blue hint arrow. Not seen in a real session: a key moment, a wrong quiz answer, the quiz-gated take-back, and the phone layout of the four-button row. Not yet pushed when this was written.

- **0.23.0**: Classic chess reworked so words must be produced: strong moves offer a word that is claimed by a question (four-rung ladder up to typing it into another sentence), claimed words earn tokens that buy hints, take-backs, a peek and a softer bot reply, finished sentences are rebuilt from tiles, and the summary has a recall check. Key moments were made much rarer after the owner noticed words reappearing most turns late in a game. Tokens are per game and not saved. Seen working in the browser: a typed claim, the token count, Peek, Soft reply, a weak move offering nothing, and the recall check opening. Not seen: the "pick" and "different sentence" rungs, a wrong answer and both penalties, the sentence rebuild, a key moment under the new rules, and the phone layout of the token bar.

- **0.24.0**: bot level picker on the home page, thirteen named levels by Elo (US Chess classes and FIDE title thresholds, checked online on 2 December 2026). 1320 and up use Stockfish's `UCI_Elo`; below that the bot is weakened by hand (`slipChance`) and the ratings are uncalibrated guesses. Checked: the engine returns moves at 400, 1500, 2300 and full strength, and analysis still runs at full strength afterwards. Not checked: whether any level actually plays at its stated rating, and a full game at each level.

- **0.25.0**: dev notes pop-up. The owner writes suggestions in the app; they arrive as GitHub issues whose titles start with `[suggestion]`. **At the start of any review, read them:** `gh issue list --repo GMCohick424/LanguageChess --search "[suggestion] in:title" --state open`. Notes the owner has not sent yet exist only in their browser.

- **0.25.1**: every dev feature (dev panel, Elo readout, sandbox, saved dev tweaks, notes) is behind dev mode: `?dev=1` once per browser, or running locally (`devEnabled` in `storage/devNotes.ts`, passed down from `App.tsx` as `devOn` / `devMode`). The switch is not security, only tidiness: anyone who knows the address can turn it on. The owner plans an admin login later.

## Open items

1. **German is unverified.** `src/content/german/index.ts` was written for testing with no dictionary check. It is flagged `unverified: true` in `src/content/languages.ts` and shows a warning in the app. It needs the same check the other languages had (see "German — not yet verified" in [content-guide.md](content-guide.md)); then remove the flag.
2. **No native-speaker review** of any language. The dictionary checks caught real errors but most whole sentences were confirmed only piece by piece.
3. **Starter languages are thin.** Spanish, French and German have two subjects each, no part-of-speech notes (`wordInfo` returns nothing), and no time trial or daily puzzle. Challenge links always open an Italian puzzle.
4. **Things built but never seen working in a real session:**
   - a move rated Brilliant or Great (both rules are tested, but neither has come up in play);
   - the Share button itself (clipboard / phone share sheet);
   - a real iPhone — only an emulated phone size was checked;
   - drag-and-drop, spoken audio, a draw, and the bot checkmating the player;
5. **Known rough edges:**
   - A background browser tab pauses the engine, so the game sits on "Placing words…" until the tab is active again.
   - In a challenged time trial the length picker can still be changed, which no longer matches the friend's run.
   - The time trial's English is made by joining pieces, so some lines read stiffly ("a tea that is hot").
   - A few of its choice points offer four to seven options instead of eight, because the missing ones made wrong sentences.
6. **Licensing.** Stockfish (in `public/stockfish/`) is GPL v3, credited in the README. The project's own code has no licence file.

## Ideas discussed, not started

- **Two-player.** Same-device pass-and-play is small. Online play needs a realtime backend, a way for both devices to see identical words, reconnect handling and anti-cheating; the owner was only curious and asked for it not to be built.
- **Listening mode** (hear the word, find the move) and **more languages / more subjects** were suggested and not requested.

## Steps toward proper hosting (none done, by request)

1. Choose and buy a domain; check the name against existing trademarks.
2. Decide the host: stay on GitHub Pages with a custom domain, or move to Cloudflare Pages / Netlify for preview deploys.
3. Point DNS and turn on HTTPS.
4. Separate testing from live (a staging branch or preview deploys) — today every push goes straight to the public site.
5. Add a favicon and app icon, page title and description for link previews, a privacy note (progress is stored only in the browser), and a contact address.
6. Settle licensing (see open item 6).
7. Get a native-speaker review of the content.
8. Optional: make it installable and usable offline (manifest + service worker); add privacy-friendly analytics.
9. Only if accounts, synced progress or online play are added: a backend.

## Where the verification evidence is

The dictionary-check reports are summarised in [content-guide.md](content-guide.md). The fetched pages were in a temporary scratch folder and are not kept.
