# Notes for later

The one place for work that is planned but not started, and for ideas worth keeping.
Add to the top of a section; move an item to `CHANGELOG.md` when it is done.
Dev notes written inside the app still arrive as GitHub issues titled `[suggestion]…`; copy anything worth keeping here.
Feedback from testers (the "Send feedback" button, 1.0.6-alpha) arrives the same way, titled `[feedback]…`.

## Next up

### Language content (held back from the 1.0 revamp, 2 December 2026)

Asked for by the owner during the revamp and deliberately postponed. Nothing below has been started.

1. **More subjects for Italian.** New categories beside the current ones.
2. **Catch the other three languages up** to the same subjects and depth as Italian: Spanish, French, German.
3. **Check every translation against proper sources** (a dictionary per language; see `docs/content-guide.md`). Anything unchecked is labelled as such. German is currently unverified throughout.
4. **Teach the best sentences possible.** Prefer sentences that are natural and not confusing.
5. **Explain the confusing ones, briefly.** Where a word means something different from its usual sense, is used slightly differently, or the word order differs from English, add a short note that is minimal but obvious.

6. **Grammar notes** (started in 1.0.0-alpha.3): `src/content/italian/points.ts` has 46 notes on how Italian differs from English (fifteen for the early subjects, 31 added in 1.0.16-alpha for B1 to C2), shown once in the rebuild popup and then folded (notes about word order open again after a wrong rebuild). `src/content/italian/expressions.ts` has twenty-eight expressions that are asked whole (mi piace = "I like"). They were written from general knowledge and still need checking against a grammar reference. Spanish, French and German need their own (`points` and `expressions` on the language in `src/content/languages.ts`). New sentences should get a note wherever a word, usage or word order would surprise an English speaker.

7. **Form families** (started in 1.0.12-alpha): `src/content/italian/families.ts` lists the forms of "the" and "a" with what each is for, used to explain a typed answer that is another form. Written from general knowledge; needs a source check, more families (this/that, my/your, of the, to the), and the other three languages.

8. **Level plan** (started in 1.0.13-alpha): `src/content/italian/curriculum.ts` places every subject on the CEFR scale and lists the grammar and themes of each level; the Play page shows the ones with no subject as "not written yet" (26 of 52 grammar points since 1.0.14-alpha, which added 29 subjects for B1 to C2 in `src/content/italian/advanced.ts`; what is left is mostly A1 and A2, plus five B2 points). That list is the to-do list for new subjects: A1 first (irregular present, modal verbs, articles, mi piace, c'è / ci sono), then A2. C1 and C2 need a syllabus source; the Genoa one stops at B2. The other three languages have no plan.

Where it goes: `src/content/<language>/`. How to add content: `docs/content-guide.md`.

## Left over from the revamp

- The two game hooks (`features/game/useGame.ts`, `features/modes/useStory.ts`) still each run their own turn loop. The shared pieces are in `chess/session.ts`; merging the loops themselves into one hook is not done.
- The main script is still 616 kB, most of it the Italian content. Loading each language's content on demand would cut it further.
- An admin login to replace the `?dev=1` switch (from 0.25.1).

## Ideas

- **Conversation mode** (owner, 2 December 2026). The player has a conversation with an AI in the language they are learning. How well they speak decides how good their chess moves are, and the moves are made for them. Not serious chess: a fun and, hopefully, useful way to practise speaking, with feedback that is easy to understand (a good reply plays a strong move, a weak one a blunder). Not started. Things to settle first: it needs an AI service, and so a backend or a key the player supplies, which the app does not have today (it is a static site with no server); typed, spoken, or both; how a reply is scored (grammar, vocabulary, staying on topic) and how that maps to move quality; what it costs per conversation.

## Decisions

- **Audience** (owner, 4 December 2026): beginner to advanced. Keep every level; C1 and C2 are labelled "stretch" on Play.
- **Word hunt** (owner, 4 December 2026): a practice mode with its own card on Play, not a choice of how to play. Classic chess is the only main game.
- **Stuck words** (owner, 4 December 2026): a word or sentence the player keeps getting wrong is taught before it is asked again. Two misses in a row is the trigger (`STUCK_AFTER` in `storage/stuck.ts`); the owner may want it tuned.
- **1.0 revamp:** dark first with a light option; one accent colour; Classic chess is the default way to play; colour schemes, study modes and the free sentence builder were removed.
- **Accent colour** (owner, 3 December 2026): violet, not gold. The accent should be a colour used nowhere else, so the meaning colours (green, red, blue, amber) stand out.
- **Emojis** (owner, 3 December 2026): no decorative emojis; subjects use line-drawn icons. Symbols with a meaning stay (chess pieces, move marks, flags, the shared puzzle squares).
- **Rebuild prompt** (owner, 3 December 2026): every round of work is also written into `docs/PROMPT.md`, in the section it belongs to.
- **Versioning** (owner, 2 December 2026): `1.0.N-alpha`, where N goes up by one for each round of work. No number after "alpha". The earlier `1.0.0-alpha.1` to `.3` count as patches 1 to 3.
