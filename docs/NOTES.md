# Notes for later

The one place for work that is planned but not started, and for ideas worth keeping.
Add to the top of a section; move an item to `CHANGELOG.md` when it is done.
Dev notes written inside the app still arrive as GitHub issues titled `[suggestion]…`; copy anything worth keeping here.

## Next up

### Language content (held back from the 1.0 revamp, 2 December 2026)

Asked for by the owner during the revamp and deliberately postponed. Nothing below has been started.

1. **More subjects for Italian.** New categories beside the current ones.
2. **Catch the other three languages up** to the same subjects and depth as Italian: Spanish, French, German.
3. **Check every translation against proper sources** (a dictionary per language; see `docs/content-guide.md`). Anything unchecked is labelled as such. German is currently unverified throughout.
4. **Teach the best sentences possible.** Prefer sentences that are natural and not confusing.
5. **Explain the confusing ones, briefly.** Where a word means something different from its usual sense, is used slightly differently, or the word order differs from English, add a short note that is minimal but obvious.

Where it goes: `src/content/<language>/`. How to add content: `docs/content-guide.md`.

## Left over from the revamp

- The two game hooks (`features/game/useGame.ts`, `features/modes/useStory.ts`) still each run their own turn loop. The shared pieces are in `chess/session.ts`; merging the loops themselves into one hook is not done.
- On a phone the game's side panel stacks under the board. A pull-up panel was planned.
- The built script is one 790 kB file. Splitting the dev tools and the tutorial into their own chunks would shrink the first load.
- An admin login to replace the `?dev=1` switch (from 0.25.1).

## Ideas

_(nothing yet)_

## Decisions

- **1.0 revamp:** dark first with a light option; one accent colour; Classic chess is the default way to play; colour schemes, study modes and the free sentence builder were removed.
- **Versioning:** the revamp is `1.0.0-alpha.N` on disk only. The live site stays on 0.25.2 until the owner decides to release.
