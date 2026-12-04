# Content guide

How the Italian content is written, and what has and has not been checked.

## A phrase

```ts
phrase('tr-2', 'I would like a ticket to ___.', 'Vorrei un biglietto per Roma.',
  ['I would like', 'a', 'ticket', 'for', 'Rome'],
  'Vorrei (I would like) is the polite way to ask for anything.',
  { 4: [['Milano', 'Milan'], ['Napoli', 'Naples']] })
```

- **id** — unique, with the subject's prefix (`tr-`, `cs-`, `fo-`…).
- **English** — what the player sees. Use `___` where a slot is open.
- **Italian** — the full sentence with punctuation. It is split on spaces into words; punctuation is stripped and words are lower-cased for the chips.
- **Glosses** — exactly one English gloss per Italian word, in order. These are literal, word-by-word meanings, so `per` in "un biglietto per Roma" is glossed "for".
- **Note** — one or two sentences of grammar or usage. Keep claims modest: several early notes were corrected for overstating a rule.
- **Open slots** (optional) — word index → other words that make an equally correct sentence. Check gender, number and article agreement for each alternative.

Every word must also have an entry in `wordinfo.ts`. If the same spelling plays two roles (noun *lavoro* / verb *lavoro*), add a phrase-specific key such as `'pe-13:lavoro'`.

## Close words, opposites and wrong forms

In `lexicon.ts` and `grammarLexicon`:

- **`syn`** — a close word is accepted as a right answer, so it must be a real synonym that fits the sentence it replaces. Words that are regional, dated, formal-only or broader in meaning were removed.
- **`ant`** — a true opposite. It is placed on bad moves.
- **`forms`** — wrong forms of the same word (another person or tense), used as near-misses in the grammar subjects.

## Sentence-builder pieces

```ts
b('un caffè', 'a coffee', 'Article + masculine noun.', [ …what can follow… ])
```

Every path from a tree's `start` list to a piece with no `next` must be a correct sentence, and the English pieces must read correctly when joined in the same order. Shared ending lists are the usual source of mistakes: an ending that suits one parent may be wrong after another. When that happens, give the parent its own list.

## Spanish and French

These are starter sets: two subjects of ten phrases each, plus a handful of close words and opposites. They use the same `phrase(...)` format. They have no part-of-speech entries yet, so the explanation shows the meaning and a dictionary link only, and the sentence builder, time trial and puzzles remain Italian-only.

Both were checked the same way as the Italian. Spanish used WordReference and the Real Academia Española (DLE and the Diccionario panhispánico de dudas); French used WordReference, Larousse and the TLFi. Word meanings and every verb form were confirmed, nothing came back wrong, and the doubtful items — a few notes that overstated a rule, and close words that were really the same verb in a blunter form — were corrected. About a third of the sentences were confirmed only piece by piece.

## German — not yet verified

`data/german/index.ts` holds a German starter set of the same size as the Spanish and French ones. **It has not been checked against any dictionary.** It was added for testing only, the language picker marks it "unchecked" and Play says so when German is selected, and the language is flagged `unverified: true` in `data/languages.ts`.

Before that flag is removed, it needs the same check the other languages had: every word gloss, every sentence, every note, every close word and opposite, and every verb form, against sources such as WordReference (German–English), Duden and DWDS. Points worth particular attention: noun genders and the article each one takes, the accusative forms (*einen Kaffee*, *einen Tisch*, *großen Hunger*), word order with *nicht* and with modal verbs, and whether *begreife* and *benötige* are fair close words for *verstehe* and *brauche*.

German keeps the capital letters on nouns (the chips show *Bahnhof*, not *bahnhof*); only the first word of each sentence is lower-cased. That is the `keepCase` argument of `phrase(...)`.

## Levels (CEFR)

Each subject has a level in `src/content/italian/curriculum.ts` (`placement`), and the same file lists the grammar and everyday themes of each level (`curriculum`). Level names and "can do" lines are in `src/content/levels.ts`.

- **"Can do" lines** are shortened from the Council of Europe's self-assessment grid (Italian edition, as published by the European University Institute's language centre).
- **Grammar and themes for A1 to B2** follow the University of Genoa's *Sillabo della lingua italiana, livelli A1, A2, B1, B2* (Centro Linguistico di Ateneo, 2020). The syllabus separates what a learner should produce from what they should only recognise; a point is listed at the level where it is produced. That is why the future and the conditional are B1 (recognised at A2) and reflexive verbs are A1.
- **C1 and C2** are not covered by that syllabus. Their lists were written from general knowledge and are flagged `unsourced`, which the Play page shows.
- **The level of each of our subjects** is a judgement from its sentences: Travel is A2 because it includes a past tense and a delayed flight; Feelings and health is A2 for the same kind of reason. No teacher has reviewed the placement.

When a subject is added, give it a level, an `outcome` (one sentence on what the player will be able to do) and two or three `covers` tags, and link it from the level's grammar list if it teaches one of those points.

## Later levels (B1 to C2)

The 29 subjects in `src/content/italian/advanced.ts` (added in 1.0.14-alpha) have six sentences each; their word facts are in `wordinfo-advanced.ts`. On 3 December 2026 every sentence, gloss, note and tip was checked by looking the rule and any doubtful form up in published sources:

- **Treccani** (Vocabolario, Enciclopedia dell'Italiano, La grammatica italiana): congiuntivo, concordanza dei tempi, periodo ipotetico, gerundio, passato remoto, discorso indiretto, pronomi relativi, and the entries for lavorare, punto, reclamo, passare, andare, pigliare, barba, catinella.
- **Accademia della Crusca**: the origin of *in bocca al lupo* and the reply *Crepi!*.
- **University course pages**: North Carolina (comparatives, relative pronouns), Iowa *D'accordo* (indirect and combined pronouns, impersonal si), Haverford (imperative with pronouns), LibreTexts *D'accordo* (fare + infinitive), Warwick (passive with venire).
- **Wikiquote, "Proverbi italiani"**: the wording of the proverbs.

Result: no sentence, translation or gloss was found wrong. About twenty notes and tips that overstated a rule were reworded, *punti forti* became the set phrase *punti di forza*, and one proverb took its commonest wording (*quel che luccica*).

Not settled by a source, and left as written:
- *Avrebbe voluto restare* (cp-3): whether a modal before an essere verb must itself take essere. Both are believed accepted.
- The sentences in Technology and in News and opinions, three in Formal writing, and several in Idioms and Everyday speech were judged correct but not found in a source as written.
- *Dai* as coming from dare, and *costa un occhio della testa* (Treccani lists only *costa un occhio*).
- Sentences added after the check by lengthening a checked one (ip-3, ip-5, ca-3, ca-4, fan-5, cb-6, col-2, col-5, col-6) reuse checked words but were not looked up again.

No teacher or native speaker has reviewed any of it. When adding to these subjects, check the new sentence the same way and add to this list.

## Verification pass, 3 December 2026 (1.0.15-alpha)

Four independent checks read every item in their area and looked up whatever was doubtful. "Read" means judged against knowledge of the language; "looked up" means opened in a source.

| Area | Read | Looked up | Result |
|---|---|---|---|
| Italian, 16 earlier subjects, `wordinfo.ts`, lexicons | all (about 150 sentences, 250 word facts, 155 close words and forms) | 18 items, Treccani and Wiktionary | No wrong sentence or translation. Three close words, one part of speech, six overstated notes and one gloss corrected |
| Italian, 29 later subjects: word tiles and `wordinfo-advanced.ts` | all 174 sentences word by word | about 20 items, Treccani, Wiktionary, WordReference | Seven words described by the wrong role, three labels, two glosses corrected |
| `points.ts`, `expressions.ts`, `families.ts`, `story.ts`, level plan names | all | Wikipedia (Italian grammar, Articolo), Wiktionary, Treccani where it loaded | Article notes completed; four grammar notes reworded; level plan names all correct |
| Spanish, French, German | all 60 sentences | about 31 items, Duden, Wiktionary, Larousse | No wrong sentence, translation or gloss; a few notes made more exact |

Rules that came out of it:
- **A tile shows what the word means, not what makes the literal English read smoothly.** If a word has more than one meaning (*mai*: never / ever), show them with a slash and explain in the word note.
- **A close word must fit every sentence its word appears in.** If it fits only one, key it to that sentence (`'tr-7:vicino'`).
- **A word fact must fit the word's job in that sentence.** If the general entry does not, add a `phraseId:word` entry.

Left as they are, knowingly: *Domani c'è un bel sole* (colloquial present for tomorrow); the sentence builder can produce *Ti piace … anche a te?*, a doubled pronoun that is normal in speech and avoided in writing; C1 and C2 level lists and the level of each subject remain a judgement. Treccani's grammar pages, the Spanish academy and several dictionaries refused automated access, so those rules rest on university pages, Wikipedia and Wiktionary.

## Later-level grammar notes (1.0.16-alpha)

The 31 notes added to `points.ts` for B1 to C2 restate rules already checked for the subjects' tips. A separate check on 3 December 2026 read all 31, looked five up (passato remoto in speech, future in the past, impersonal si, comparisons, dropping che) on university course pages, and judged the other 26 from knowledge. Six were corrected: four literal renderings that were not word for word, the claim that most of Italy avoids the passato remoto in speech (it is the north; the south and Tuscany use it), and two titles.

## What was verified, and how

In November 2026 the content was checked against WordReference (dictionary and conjugator) and Treccani. Cambridge, Collins and Reverso blocked automated access.

| Checked | Result |
|---|---|
| Word meanings in all phrases | Confirmed almost throughout; one error fixed (*noci* means walnuts, not nuts in general) |
| Noun genders and verb tense/person in `wordinfo.ts` | All confirmed |
| Verb forms in the grammar subjects | All 184 matched the conjugation tables |
| Close-word and opposite pairs | Most confirmed; loose, regional and dated ones removed |
| Whole sentences | A minority appear in a source as written or as a close parallel; most were confirmed piece by piece |
| Sentence-builder combinations | Read through list by list; wrong combinations were fixed. None could be confirmed by finding the sentence in a source |

**Not source-checked:** cultural remarks in notes (for example about ordering in a bar), a few grammar generalisations that only teaching materials state, and the small function words, which were not looked up individually.

Treat the content as carefully reviewed but not as reviewed by a native speaker. The "dictionary ↗" link beside each word opens its WordReference page.
