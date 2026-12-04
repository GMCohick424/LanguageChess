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
  {
    id: 'it-no-subject',
    title: 'no “I”',
    example: 'ho',
    body: 'Italian usually leaves out I, you, we: the verb ending already says who. Ho is “I have”, hai is “you have”. Io is added mainly for emphasis or contrast.',
    test: (w) => FIRST_PERSON.includes(w[0]),
  },
];
