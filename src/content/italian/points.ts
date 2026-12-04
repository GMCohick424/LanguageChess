import type { GrammarPoint } from '../types';

/*
 * Things about Italian that surprise an English speaker: a word that is there in Italian and
 * not in English, a different verb, a different order. Each is shown in full the first time a
 * sentence that has it is finished, and folded away after that.
 *
 * `test` gets the sentence's words in lower case. Keep each note to two short sentences, and
 * give the literal English in quotes.
 */

const ARTICLES = ['il', 'lo', 'la', 'i', 'gli', 'le', 'al', 'alla', 'ai', 'alle', 'del', 'della', 'dei', 'delle', 'nel', 'nella', 'dal', 'dalla'];
const POSSESSIVES = ['mio', 'mia', 'miei', 'mie', 'tuo', 'tua', 'tuoi', 'tue', 'suo', 'sua', 'suoi', 'sue', 'nostro', 'nostra', 'vostro', 'vostra'];
const RELATIVES = ['fratello', 'sorella', 'padre', 'madre', 'figlio', 'figlia', 'nonno', 'nonna', 'marito', 'moglie', 'zio', 'zia'];
const HAVE = ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'];
const IRREGULAR_PAST = ['perso', 'fatto', 'detto', 'visto', 'preso', 'messo', 'scritto', 'letto', 'chiesto', 'aperto', 'chiuso', 'bevuto', 'stato'];
const STATES = ['fame', 'sete', 'freddo', 'caldo', 'paura', 'sonno', 'bisogno', 'mal', 'fretta', 'ragione'];
const FIRST_PERSON = ['ho', 'sono', 'vorrei', 'abito', 'vengo', 'lavoro', 'cerco', 'devo', 'vado', 'faccio', 'posso', 'voglio', 'siamo'];
const BE = ['sono', 'sei', 'è', 'siamo', 'era', 'erano', 'sia', 'sarà', 'sarei', 'sarebbe', 'sarebbero', 'fosse', 'saremmo'];
const BE_PAST = ['arrivato', 'arrivata', 'partito', 'partita', 'andato', 'andata', 'andati', 'venuto', 'venuti', 'uscito', 'usciti', 'tornato', 'nato'];
const GLUED = ['dimmi', 'dammi', 'chiamalo', 'chiamami', 'aspettami', 'siediti', 'fammi', 'lascialo', 'dammelo', 'sbrigati'];
const POLITE = ['può', 'prenda', 'giri', 'vada', 'scusi', 'consiglia'];

/** Some word from `first` directly followed by some word from `second`. */
const pair = (w: string[], first: string[], second: string[] | ((word: string) => boolean)) =>
  w.some((x, i) => first.includes(x) && i + 1 < w.length && (typeof second === 'function' ? second(w[i + 1]) : second.includes(w[i + 1])));
const isPast = (word: string) => /(ato|uto|ito)$/.test(word) || IRREGULAR_PAST.includes(word);

export const italianPoints: GrammarPoint[] = [
  {
    id: 'it-article-possessive',
    title: '“the my”',
    example: 'il mio passaporto',
    order: true,
    body: 'Italian keeps “the” in front of my, your, his and her: il mio passaporto is “the my passport”. English drops it; Italian does not.',
    test: (w) => pair(w, ARTICLES, POSSESSIVES),
  },
  {
    id: 'it-possessive-relative',
    title: 'no “the” for one relative',
    example: 'mio fratello',
    body: 'One close relative is the exception to “the my”: mio fratello, mia nonna, with no article. More than one brings it back: i miei genitori. So does loro: il loro padre.',
    test: (w) => w.some((x, i) => POSSESSIVES.includes(x) && RELATIVES.includes(w[i + 1]) && !ARTICLES.includes(w[i - 1])),
  },
  {
    id: 'it-past-have',
    title: 'the past is “have” + done',
    example: 'ho perso',
    body: 'The everyday past takes two words: ho perso is “I have lost”. It covers both “I lost” and “I have lost”. Verbs of coming and going use “am” instead: sono andato.',
    test: (w) => pair(w, HAVE, isPast),
  },
  {
    id: 'it-have-states',
    title: 'you “have” hunger, cold, need',
    example: 'ho fame',
    body: 'Where English says “I am”, Italian often says “I have”: ho fame “I have hunger”, ho freddo “I have cold”, ho bisogno di “I have need of”.',
    test: (w) => w.some((x, i) => HAVE.includes(x) && (STATES.includes(w[i + 1]) || STATES.includes(w[i + 2]))),
  },
  {
    id: 'it-age',
    title: 'you “have” years',
    example: 'ha cinque anni',
    body: 'Age is something you have, not something you are: ha cinque anni is “has five years”.',
    test: (w) => w.includes('anni') && w.some((x) => HAVE.includes(x)),
  },
  {
    id: 'it-piacere',
    title: '“it pleases me”',
    example: 'mi piace',
    body: 'Mi piace is “it pleases me”, not “I like”. The thing you like does the pleasing, so the verb agrees with it: mi piace il posto, mi piacciono i posti.',
    test: (w) => w.includes('piace') || w.includes('piacciono'),
  },
  {
    id: 'it-reflexive',
    title: 'verbs done to yourself',
    example: 'mi chiamo',
    body: 'Some verbs carry a “myself”: mi chiamo is “I call myself”, mi alzo “I get myself up”, ci vediamo “we see each other”. The small word comes before the verb, but is attached to the end of an infinitive: alzarmi.',
    test: (w) => pair(w, ['mi', 'ti', 'si', 'ci'], ['chiamo', 'chiami', 'chiama', 'alzo', 'sento', 'vediamo']) || w.some((x) => /r(mi|ti|si)$/.test(x)),
  },
  {
    id: 'it-pronoun-before-verb',
    title: '“me” comes first',
    example: 'mi può aiutare',
    order: true,
    body: 'Small words like mi, ti and ci (“me, you, us”) go before a conjugated verb, not after it: mi può aiutare is “me can-you help”.',
    test: (w) => pair(w, ['mi', 'ti', 'ci'], ['può', 'puoi', 'consiglia', 'dispiace']),
  },
  {
    id: 'it-polite-you',
    title: 'the polite “you”',
    example: 'può',
    body: 'With strangers Italian uses the polite “you” (Lei), which borrows the he / she form of the verb: può, not puoi. Use it in shops, hotels and with anyone older.',
    test: (w) => w.some((x) => POLITE.includes(x)),
  },
  {
    id: 'it-weather-makes',
    title: 'weather “makes”',
    example: 'fa caldo',
    body: 'Weather uses fare, “to make”: fa caldo is “it makes hot”. There is no word for “it”.',
    test: (w) => w.some((x, i) => x === 'fa' && (['caldo', 'freddo'].includes(w[i + 1]) || ['caldo', 'freddo'].includes(w[i + 2]))),
  },
  {
    id: 'it-time-plural',
    title: 'the time is plural',
    example: 'che ore sono',
    body: 'Che ore sono is “what hours are they?”. Hours are counted, so the answer is plural: sono le tre, “they are the three”. Only one o’clock, noon and midnight are singular: è l’una, è mezzogiorno.',
    test: (w) => pair(w, ['ore'], ['sono']),
  },
  {
    id: 'it-che-exclamation',
    title: 'no “a”, and the pair stays together',
    example: 'che bella giornata',
    order: true,
    body: 'Exclamations with che take no “a”: che bella giornata is “what beautiful day”. The describing word and its noun stay side by side; extras like oggi go after them.',
    test: (w, phrase) => w[0] === 'che' && phrase.it.trim().endsWith('!'),
  },
  {
    id: 'it-adjective-after',
    title: 'the describing word comes second',
    example: 'vino rosso',
    order: true,
    body: 'Most describing words follow the noun: vino rosso is “wine red”. A few short, common ones (bello, buono, piccolo, grande) usually come first.',
    test: (w) => pair(w, ['vino', 'pizza', 'famiglia', 'vento', 'cibo', 'acqua'], ['rosso', 'margherita', 'numerosa', 'freddo', 'preferito', 'naturale']),
  },
  {
    id: 'it-question-order',
    title: 'after a question word the verb comes first',
    example: 'parte il treno',
    order: true,
    body: 'After a question word the verb comes before the thing doing it: a che ora parte il treno is “at what time leaves the train”. There is no “does”; a yes/no question keeps the normal order and only the voice rises.',
    test: (w) => pair(w, ['parte', 'costa', 'sta', 'significa', 'sono'], ['il', 'la', 'le', 'questo', 'questa']),
  },
  // ---- Notes for the later-level subjects (B1 to C2), added in 1.0.16-alpha ----
  {
    id: 'it-than-di',
    title: '“than” is “of”',
    example: 'più grande di Milano',
    body: 'A comparison is made with più or meno and di: più grande di Milano is “more big of Milan”. There is no -er ending, and “than” is di before the name, noun or pronoun compared.',
    test: (w) => w.some((x) => ['più', 'meno', 'meglio'].includes(x)) && w.some((x) => ['di', 'del', 'della'].includes(x)),
  },
  {
    id: 'it-as-come',
    title: 'one word for “as … as”',
    example: 'alta come me',
    body: 'English needs “as” twice; Italian needs come once, after the describing word: alta come me is “tall as me”.',
    test: (w) => pair(w, ['alta', 'alto', 'grande'], ['come']),
  },
  {
    id: 'it-issimo',
    title: '“very” is an ending',
    example: 'buonissimo',
    body: 'Instead of a separate word for “very”, Italian can add -issimo to the describing word: buonissimo is “very good”. It still agrees: buonissima, buonissimi.',
    test: (w) => w.some((x) => /issim[oaie]$/.test(x)),
  },
  {
    id: 'it-to-him-first',
    title: '“to him” is one word, and comes first',
    example: 'gli do il libro',
    order: true,
    body: 'English says “I give the book to him”. Italian packs “to him” into gli and puts it before the verb: gli do il libro is “to-him I-give the book”.',
    test: (w) => pair(w, ['gli', 'le'], ['do', 'telefono', 'hai']),
  },
  {
    id: 'it-ne-kept',
    title: '“of them” must be said',
    example: 'ne ho due',
    order: true,
    body: 'English says “I have two” and stops. Italian must add ne, “of them”, before the verb: ne ho due is “of-them I-have two”.',
    test: (w) => w.includes('ne') && !w.includes('vado'),
  },
  {
    id: 'it-double-negative',
    title: 'two negatives are correct',
    example: 'non so niente',
    body: 'English avoids “I don’t know nothing”; Italian requires it. Niente, mai and nessuno after the verb need non before it: non so niente is “not I-know nothing”.',
    test: (w) => w.includes('non') && w.some((x) => ['niente', 'mai', 'nessuno'].includes(x)),
  },
  {
    id: 'it-that-kept',
    title: '“that” stays in “the book that I read”',
    example: 'il libro che leggo',
    body: 'English can say “the book I am reading”. Italian keeps che: il libro che leggo is “the book that I-read”.',
    test: (w) => pair(w, ['libro', 'ragazza'], ['che']),
  },
  {
    id: 'it-preposition-front',
    title: 'no preposition left at the end',
    example: 'l’amico di cui ti ho parlato',
    order: true,
    body: 'English ends with the small word: “the friend I told you about”. Italian puts it first, before cui: l’amico di cui ti ho parlato is “the friend of whom to-you I-have spoken”.',
    test: (w) => w.includes('cui'),
  },
  {
    id: 'it-chi-whoever',
    title: '“who” alone means “whoever”',
    example: 'chi dorme',
    body: 'At the start of a statement chi is “whoever” or “he who”, with a singular verb: chi dorme non piglia pesci is “who sleeps not catches fish”, meaning catches no fish.',
    test: (w, phrase) => w[0] === 'chi' && !phrase.it.trim().endsWith('?'),
  },
  {
    id: 'it-future-after-if',
    title: 'the future after “if” and “when”',
    example: 'se avremo tempo',
    body: 'English says “if we have time” and “when I have finished”. Italian can use the future in both: se avremo tempo, “if we-will-have time”; quando avrò finito, “when I-will-have finished”.',
    test: (w) => pair(w, ['se', 'quando', 'che'], ['avremo', 'avrò']),
  },
  {
    id: 'it-future-guess',
    title: 'the future can be a guess',
    example: 'avrà perso il treno',
    body: 'Avrà perso il treno is word for word “he will have lost the train”, but it means “he must have missed the train”. Italian uses the future to guess.',
    test: (w) => ['avrà', 'avranno'].includes(w[0]) || (w[0] === 'dove' && w[1] === 'sarà'),
  },
  {
    id: 'it-be-past',
    title: 'some verbs say “am gone”, not “have gone”',
    example: 'sono arrivato',
    body: 'Verbs of coming, going and changing build their past with “to be”: sono arrivato is “I am arrived”. Then the last word agrees with the person: arrivata for a woman.',
    test: (w) =>
      w.some((x, i) => BE.includes(x) && (BE_PAST.includes(w[i + 1]) || (w[i + 1] === 'già' && BE_PAST.includes(w[i + 2])))),
  },
  {
    id: 'it-said-would-have',
    title: '“said he would” is “would have”',
    example: 'ha detto che sarebbe arrivato',
    body: 'After “he said”, English uses “would arrive”. Italian uses the longer form: ha detto che sarebbe arrivato is “he-has said that he-would-be arrived”.',
    test: (w) => w.includes('detto') && w.some((x) => ['sarebbe', 'sarebbero'].includes(x)),
  },
  {
    id: 'it-told-to',
    title: '“told me to” uses di',
    example: 'mi ha detto di aspettare',
    body: 'A reported order is di + the dictionary form of the verb: mi ha detto di aspettare is “to-me she-has said of to-wait”.',
    test: (w) => pair(w, ['detto'], ['di']),
  },
  {
    id: 'it-si-people',
    title: 'si for “people” or “you” in general',
    example: 'si mangia bene',
    body: 'For what people in general do, Italian puts si before the he / she form: si mangia bene is “one eats well”. With a plural thing the verb is plural: si vendono libri. English says “you” or “people”.',
    test: (w) => pair(w, ['si'], ['mangia', 'dice', 'parla', 'può', 'sa', 'vendono', 'impara']),
  },
  {
    id: 'it-order-glued',
    title: 'the pronoun is glued to an order',
    example: 'chiamalo',
    body: 'In an order to a friend, “me”, “him” and “it” are joined to the end of the verb as one word: chiamalo is “call-him”, dimmi is “tell-me”.',
    test: (w) => w.some((x) => GLUED.includes(x)),
  },
  {
    id: 'it-negative-order',
    title: '“don’t” is non + the dictionary form',
    example: 'non dirle niente',
    body: 'To tell a friend not to do something, Italian uses non and the infinitive: non dirle niente is “not to-tell-her nothing”.',
    test: (w) => w[0] === 'non' && w[1] === 'dirle',
  },
  {
    id: 'it-make-do',
    title: '“I make repair” = I have it repaired',
    example: 'faccio riparare la macchina',
    order: true,
    body: 'To have something done, Italian uses fare + the dictionary form, side by side: faccio riparare la macchina is “I-make repair the car”. Lasciare works the same way for “let”.',
    test: (w) => pair(w, ['faccio', 'fai', 'fa', 'fatto', 'fammi', 'lascialo', 'lascia'], (x) => /(are|ere|ire)$/.test(x)),
  },
  {
    id: 'it-present-da',
    title: '“I work since three years”',
    example: 'lavoro da tre anni',
    body: 'For something that began in the past and still goes on, English says “I have worked for”. Italian uses the present and da: lavoro da tre anni.',
    test: (w) => pair(w, ['da'], ['due', 'tre', 'cinque']) && w.includes('anni'),
  },
  {
    id: 'it-no-my',
    title: '“the phone”, not “my phone”',
    example: 'devo caricare il telefono',
    body: 'When it is obvious whose something is, Italian uses “the”: devo caricare il telefono is “I must charge the phone”. The same goes for parts of the body: i capelli.',
    test: (w) => pair(w, ['il', 'i'], ['telefono', 'curriculum', 'capelli']),
  },
  {
    id: 'it-the-in-general',
    title: '“the” for things in general',
    example: 'riciclo la carta',
    body: 'English says “I recycle paper” with no article. Italian keeps “the” when it means the thing in general: riciclo la carta e il vetro.',
    test: (w) => w.includes('vetro') || w.includes("l'ambiente"),
  },
  {
    id: 'it-subjunctive',
    title: 'a different verb form after “I think that”',
    example: 'penso che abbia ragione',
    body: 'After an opinion, hope or doubt + che, the verb changes form: penso che abbia ragione, not ha. English uses the ordinary form: “I think he is right”.',
    test: (w) => pair(w, ['che'], ['abbia', 'sia', 'siano', 'abbiano', 'tu', 'venisse', 'piovesse', 'fosse']),
  },
  {
    id: 'it-want-that',
    title: '“I want that you come”',
    example: 'voglio che tu venga',
    body: 'English says “I want you to come”. Italian cannot: it says voglio che tu venga, “I-want that you come”, with the changed verb form after che.',
    test: (w) => pair(w, ['voglio', 'volevo', 'vorrei'], ['che']),
  },
  {
    id: 'it-pronoun-pair',
    title: 'person first, then thing',
    example: 'te lo do',
    order: true,
    body: 'English says “I give it to you”. Italian reverses the two small words and puts both before the verb: te lo do is “to-you it I-give”. Ti becomes te.',
    test: (w) => pair(w, ['te', 'me', 'ce'], ['lo', 'la', 'ne']) || w.includes('glielo'),
  },
  {
    id: 'it-gerund-by',
    title: '“by doing” is one word',
    example: 'sbagliando si impara',
    body: 'The -ando / -endo form alone means “by doing” or “while doing”, with no word for “by”: sbagliando si impara is “making-mistakes one learns”.',
    test: (w) => w.some((x) => /(ando|endo)$/.test(x) && x !== 'quando') && !w.some((x) => ['sto', 'sta', 'stai'].includes(x)),
  },
  {
    id: 'it-if-unreal',
    title: '“if I had” has its own verb form',
    example: 'se avessi i soldi',
    body: 'For something imagined, se takes a special past (avessi, fossi) and the result takes “would”: se avessi i soldi, comprerei is “if I-had the money, I-would-buy”.',
    test: (w) => w[0] === 'se' && w.some((x) => ['avessi', 'fossi', 'fosse', 'potessimo'].includes(x)),
  },
  {
    id: 'it-passive-been',
    title: '“is been written”',
    example: 'è stato scritto',
    body: 'The passive in the past is “to be” + stato + the action: è stato scritto is “it-is been written”. Every part agrees: è stata costruita, sono stati arrestati.',
    test: (w) => pair(w, ['stato', 'stata', 'stati'], ['scritto', 'costruita', 'arrestati']),
  },
  {
    id: 'it-passive-comes-goes',
    title: 'passive with “comes” and “goes”',
    example: 'va pagato',
    body: 'Viene spedita, “comes sent”, is a passive in action. Va pagato, “goes paid”, means “must be paid”. English has neither.',
    test: (w) => pair(w, ['viene', 'va'], ['spedita', 'pagato']),
  },
  {
    id: 'it-remoto',
    title: 'a past tense for books',
    example: 'andò',
    body: 'Novels and history use a one-word past that everyday speech in the north avoids, though the south and Tuscany still say it: andò “he went”, disse “she said”. Recognise it rather than use it.',
    test: (w) => w.some((x) => ['nacque', 'andò', 'arrivarono', 'vidi', 'disse', 'finì'].includes(x)),
  },
  {
    id: 'it-formal-her',
    title: 'formal “you” is “her”',
    example: 'Le scrivo',
    body: 'In a letter to a stranger “you” is Lei, so “to you” is Le and “you” is La, the words for “to her” and “her”: Le scrivo is “to-her I-write”.',
    test: (w) => (w[0] === 'le' && ['scrivo', 'porgo', 'sarei'].includes(w[1])) || (w[0] === 'la' && w[1] === 'ringrazio'),
  },
  {
    id: 'it-agree-be',
    title: 'you “are of agreement”',
    example: 'sono d’accordo',
    body: 'English uses a verb, “I agree”. Italian says you “are of agreement”: sono d’accordo. Non sono d’accordo con te is “not I-am of agreement with you”.',
    test: (w) => w.includes("d'accordo"),
  },
  {
    id: 'it-no-subject',
    title: 'no “I”',
    example: 'ho',
    body: 'Italian usually leaves out I, you, we: the verb ending already says who. Ho is “I have”, hai is “you have”. Io is added mainly for emphasis or contrast.',
    test: (w) => FIRST_PERSON.includes(w[0]),
  },
];
