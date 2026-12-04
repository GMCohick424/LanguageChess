/**
 * Branching sentences for the sentence-builder game.
 * Every path from a starting piece to a piece with no `next` is a correct Italian sentence.
 * Pieces are written so the English reads correctly when the pieces are simply joined in order.
 */
export interface Branch {
  it: string;
  en: string;
  /** What kind of word or phrase this is, and why it has this form. */
  info: string;
  next?: Branch[];
  /** On a starting piece: how sentences that begin with it end. Defaults to a full stop. */
  end?: '.' | '?' | '!';
}

export interface StoryTree {
  id: string;
  title: string;
  start: Branch[];
}

const b = (it: string, en: string, info: string, next?: Branch[]): Branch => ({ it, en, info, next });
const q = (branch: Branch): Branch => ({ ...branch, end: '?' });

// ───────────── At the café ─────────────

const politeEnd = [
  b('per favore', 'please', 'Fixed phrase: literally "for favour". Goes anywhere in the sentence.'),
  b('grazie', 'thank you', 'Interjection. Adding it to an order is the everyday way to be polite.'),
  b('subito', 'right away', 'Adverb of time: "immediately". Never changes its ending.'),
  b('se possibile', 'if possible', 'Se = "if". Possibile ends in -e, so it never changes for gender.'),
  b('quando può', 'when you can', 'Quando = "when". Può: potere, present, formal "you".'),
];
const cafeObjects = [
  b('un caffè', 'a coffee', 'Article + masculine noun. In Italy un caffè is an espresso.', [
    b('con zucchero', 'with sugar', 'Preposition con + noun, no article needed.', politeEnd),
    b('senza zucchero', 'without sugar', 'Senza is the opposite of con. No article after it.', politeEnd),
    b('macchiato', 'with a dash of milk', 'Adjective after the noun: literally "stained" (with milk). Agrees with caffè, masculine.', politeEnd),
    b('doppio', 'that is double', 'Adjective after the noun, masculine singular to agree with caffè.', politeEnd),
    b('da portare via', 'to take away', 'Da + infinitive describes what something is for: "for carrying away".', politeEnd),
  ]),
  b('un tè', 'a tea', 'Article + masculine noun. Tè has an accent to tell it from te ("you").', [
    b('con limone', 'with lemon', 'Preposition con + noun.', politeEnd),
    b('con ghiaccio', 'with ice', 'Preposition con + noun. Ghiaccio: the gh keeps the g hard.', politeEnd),
    b('caldo', 'that is hot', 'Adjective after the noun, masculine singular to agree with tè.', politeEnd),
    b('senza zucchero', 'without sugar', 'Senza + noun, no article.', politeEnd),
    b('con latte', 'with milk', 'Preposition con + noun. Latte on its own just means milk.', politeEnd),
  ]),
  b('una pizza', 'a pizza', 'Article + feminine noun, so una (not un).', [
    b('margherita', 'margherita', 'The name of the pizza, used like an adjective after the noun. Never changes.', politeEnd),
    b('senza formaggio', 'without cheese', 'Senza + noun, no article.', politeEnd),
    b('da portare via', 'to take away', 'Da + infinitive describes what something is for.', politeEnd),
    b('con funghi', 'with mushrooms', 'Con + plural noun. Funghi: the h keeps the g hard before i.', politeEnd),
    b('con olive', 'with olives', 'Con + plural noun. Olive is the plural of oliva.', politeEnd),
  ]),
  b("un'acqua", 'a water', "Acqua is feminine and starts with a vowel, so una shortens to un'.", [
    b('naturale', 'that is still', 'Adjective ending in -e: same for masculine and feminine.', politeEnd),
    b('frizzante', 'that is sparkling', 'Adjective ending in -e: same for masculine and feminine.', politeEnd),
    b('fredda', 'that is cold', 'Adjective, feminine singular (-a) to agree with acqua.', politeEnd),
    b('grande', 'that is large', 'Adjective ending in -e: same for masculine and feminine.', politeEnd),
  ]),
  b('un cornetto', 'a croissant', 'Article + masculine noun. The Italian breakfast pastry.', [
    b('alla crema', 'with custard', 'A + la = alla. Flavours and fillings use a + article.', politeEnd),
    b('al cioccolato', 'with chocolate', 'A + il = al. Cioccolato is masculine.', politeEnd),
    b('piccolo', 'that is small', 'Adjective after the noun, masculine singular to agree with cornetto.', politeEnd),
    b('caldo', 'that is warm', 'Adjective after the noun, masculine singular.', politeEnd),
  ]),
  b('un panino', 'a sandwich', 'Article + masculine noun. One panino, two panini.', [
    b('con prosciutto', 'with ham', 'Con + noun, no article.', politeEnd),
    b('con formaggio', 'with cheese', 'Con + noun, no article.', politeEnd),
    b('caldo', 'that is hot', 'Adjective after the noun, masculine singular.', politeEnd),
    b('senza pomodoro', 'without tomato', 'Senza + noun, no article.', politeEnd),
  ]),
];
const cafe: StoryTree = {
  id: 'cafe',
  title: 'At the café',
  start: [
    b('vorrei', 'I would like', 'Verb volere, conditional, io. The polite way to ask for anything.', cafeObjects),
    b('prendo', "I'll have", 'Verb prendere ("to take"), present, io. Italians say "I take" when ordering.', cafeObjects),
    b('per me', 'for me', 'Preposition per + me, the strong form of "me" used after prepositions. No verb needed when ordering.', cafeObjects),
    q(b('posso avere', 'can I have', 'Posso (potere, present, io) + the infinitive avere. After posso the second verb stays in the infinitive.', cafeObjects)),
    q(b('mi porta', 'could you bring me', 'Mi ("to me") + porta: portare, present, formal "you". A polite request in the present tense.', cafeObjects)),
  ],
};

// ───────────── Finding your way ─────────────

const whereEnd = [
  b('qui vicino', 'near here', 'Two adverbs together: qui ("here") + vicino ("near").'),
  b('in centro', 'in the centre', 'Preposition in + noun with no article — a fixed pattern for places in town.'),
  b('per favore', 'please', 'Fixed phrase: literally "for favour".'),
  b('da queste parti', 'around here', 'Da + queste parti: literally "from these parts". Queste is feminine plural.'),
  b('vicino al centro', 'near the centre', 'Vicino a + il = vicino al.'),
];
const lookFor = [
  b('la stazione', 'the station', 'Definite article la + feminine noun.', whereEnd),
  b('una farmacia', 'a pharmacy', 'Indefinite article una + feminine noun: any pharmacy, not a particular one.', whereEnd),
  b('un bancomat', 'a cash machine', 'Indefinite article un + masculine noun. A trademark name (banco + automatico) used as an ordinary noun.', whereEnd),
  b('un albergo', 'a hotel', 'Indefinite article un + masculine noun.', whereEnd),
  b('un supermercato', 'a supermarket', 'Indefinite article un + masculine noun.', whereEnd),
];
const directions: StoryTree = {
  id: 'directions',
  title: 'Finding your way',
  start: [
    q(b("dov'è", 'where is', 'Dove ("where") + è ("is") joined. Used for one thing; takes "the".', [
      b('la stazione', 'the station', 'Definite article la + feminine noun.', whereEnd),
      b('il bagno', 'the bathroom', 'Definite article il + masculine noun.', whereEnd),
      b("l'albergo", 'the hotel', "L' is the article before a vowel. Albergo is masculine.", whereEnd),
      b('la fermata', 'the bus stop', 'Definite article la + feminine noun.', whereEnd),
      b('il museo', 'the museum', 'Definite article il + masculine noun.', whereEnd),
    ])),
    b('cerco', 'I am looking for', 'Verb cercare, present, io. It already includes "for", so no preposition follows.', lookFor),
    b('devo trovare', 'I need to find', 'Devo (dovere, present, io) + the infinitive trovare.', lookFor),
    q(b("scusi, c'è", 'excuse me, is there', "Scusi is the formal \"excuse me\"; c'è (ci + è) means \"there is\". It takes \"a\", not \"the\".", [
      b('una farmacia', 'a pharmacy', 'Indefinite article una + feminine noun.', whereEnd),
      b('un ristorante', 'a restaurant', 'Indefinite article un + masculine noun.', whereEnd),
      b('un bancomat', 'a cash machine', 'Indefinite article un + masculine noun.', whereEnd),
      b('un supermercato', 'a supermarket', 'Indefinite article un + masculine noun.', whereEnd),
      b('una banca', 'a bank', 'Indefinite article una + feminine noun.', whereEnd),
    ])),
  ],
};

// ───────────── Yesterday, today, tomorrow ─────────────

const goPlaces = [
  b('al mare', 'to the sea', 'A + il = al. Italian uses a with mare.'),
  b('in ufficio', 'to the office', 'In + noun with no article, a fixed pattern for workplaces and rooms.'),
  b('al cinema', 'to the cinema', 'A + il = al. Cinema is masculine despite ending in -a.'),
  b('in palestra', 'to the gym', 'In + noun with no article.'),
  b('a scuola', 'to school', 'A scuola: no article, like a casa.'),
  b('da mia madre', "to my mother's", 'Da + a person means "to / at that person\'s place".'),
];
const workHow = [
  b('fino a tardi', 'until late', 'Fino a = "until". Tardi is an adverb and never changes.'),
  b('da casa', 'from home', 'Da = "from". Casa takes no article in this expression.'),
  b('con Marco', 'with Marco', 'Preposition con + a name.'),
  b('tutto il giorno', 'all day', 'Tutto + article + noun: "all the day".'),
  b('senza sosta', 'without stopping', 'Senza + noun, no article. Sosta is a stop or a break.'),
];
const stayHow = [
  b('tutto il giorno', 'all day', 'Tutto + article + noun: "all the day".'),
  b('con la famiglia', 'with the family', 'Con + article + noun. Italian keeps the article where English says "my".'),
  b('a riposare', 'to rest', 'A + infinitive after a verb of staying or going: "to rest".'),
  b('a guardare un film', 'to watch a film', 'A + infinitive. Guardare already includes "at".'),
  b('a studiare', 'to study', 'A + infinitive after a verb of staying.'),
];
const studyHow = [
  b('italiano', 'Italian', 'Languages have no capital letter. After studiare the article is often dropped.'),
  b('in biblioteca', 'at the library', 'In + noun with no article. Biblioteca is a library; libreria is a bookshop.'),
  b('con un amico', 'with a friend', 'Con + un + masculine noun starting with a vowel.'),
  b("per l'esame", 'for the exam', "Per + l' (the article before a vowel) + esame."),
];
const cookWhat = [
  b('la pasta', 'pasta', 'Italian keeps the article: la pasta.'),
  b('per tutti', 'for everyone', 'Per + tutti, "all (people)".'),
  b('qualcosa di buono', 'something good', 'Qualcosa di + adjective: "something (of) good". The di is required.'),
];
const present = [
  b('vado', 'I am going', 'Verb andare, present, io (irregular).', goPlaces),
  b('lavoro', 'I am working', 'Verb lavorare, present, io: the -o ending.', workHow),
  b('resto a casa', 'I am staying at home', 'Verb restare, present, io. A casa has no article.', stayHow),
  b('studio', 'I am studying', 'Verb studiare, present, io.', studyHow),
  b('cucino', 'I am cooking', 'Verb cucinare, present, io.', cookWhat),
];
const futureVerbs = [
  b('andrò', 'I will go', 'Verb andare, future, io: short stem andr- plus -ò.', goPlaces),
  b('lavorerò', 'I will work', 'Verb lavorare, future, io: the a of -are becomes e, plus -ò.', workHow),
  b('resterò a casa', 'I will stay at home', 'Verb restare, future, io: rester- plus -ò.', stayHow),
  b('studierò', 'I will study', 'Verb studiare, future, io: studier- plus -ò.', studyHow),
  b('cucinerò', 'I will cook', 'Verb cucinare, future, io: the a becomes e, plus -ò.', cookWhat),
];
const plans: StoryTree = {
  id: 'plans',
  title: 'Yesterday, today, tomorrow',
  start: [
    b('oggi', 'today', 'Adverb of time. Here it goes with the present tense.', present),
    b('stasera', 'this evening', 'Questa sera in one word. The present tense is normal for plans this close.', present),
    b('domani', 'tomorrow', 'Adverb of time. Here it goes with the future tense.', futureVerbs),
    b('sabato', 'on Saturday', 'Days take no word for "on" and no capital letter. Here a future day goes with the future tense.', futureVerbs),
    b('ieri', 'yesterday', 'Adverb of time. Here it goes with the past tense (passato prossimo).', [
      b('sono andato', 'I went', 'Passato prossimo of andare. Like most verbs of coming and going it takes essere, and the participle agrees: andato (a man), andata (a woman).', goPlaces),
      b('ho lavorato', 'I worked', 'Passato prossimo of lavorare: avere + participle in -ato.', workHow),
      b('sono rimasto a casa', 'I stayed at home', 'Passato prossimo of rimanere (irregular participle rimasto). It takes essere, so a woman says rimasta.', stayHow),
      b('ho studiato', 'I studied', 'Passato prossimo of studiare: avere + studiato.', studyHow),
      b('ho cucinato', 'I cooked', 'Passato prossimo of cucinare: avere + cucinato.', cookWhat),
    ]),
  ],
};

// ───────────── People you know ─────────────

const singularEnd = [
  b('e molto gentile', 'and very kind', 'Gentile ends in -e: same for a man or a woman. Molto before an adjective never changes.'),
  b('e sempre felice', 'and always happy', 'Felice ends in -e: same for a man or a woman.'),
  b("ma un po' triste", 'but a bit sad', "Ma = \"but\". Un po' is un poco shortened."),
  b('e molto intelligente', 'and very intelligent', 'Intelligente ends in -e: same for a man or a woman.'),
  b('e parla tre lingue', 'and speaks three languages', 'Parla: parlare, present, lui/lei. Lingue is the plural of lingua.'),
];
const pluralEnd = [
  b('e molto gentili', 'and very kind', 'Plural of gentile: adjectives in -e take -i in the plural.'),
  b('e sempre felici', 'and always happy', 'Plural of felice: -e becomes -i.'),
  b("ma un po' tristi", 'but a bit sad', 'Plural of triste: -e becomes -i.'),
  b('e molto intelligenti', 'and very intelligent', 'Plural of intelligente: -e becomes -i.'),
  b('e parlano tre lingue', 'and speak three languages', 'Parlano: parlare, present, loro.'),
];
const livesWhere = [
  b('a Roma', 'in Rome', 'A before the name of a city.'),
  b('in campagna', 'in the countryside', 'In + noun with no article.'),
  b('vicino a me', 'near me', 'Vicino a + me, the strong form of "me" used after prepositions.'),
  b('in Italia', 'in Italy', 'In before the name of a country (a before a city).'),
  b('lontano da qui', 'far from here', 'Lontano da = "far from".'),
];
const heIs = [
  b('è alto', 'is tall', 'Essere, present, lui + adjective in -o to agree with a man.', singularEnd),
  b('è simpatico', 'is nice', 'Essere + adjective in -o. Simpatico means pleasant, likeable.', singularEnd),
  b('è sposato', 'is married', 'Essere + sposato, masculine singular.', singularEnd),
  b('lavora', 'works', 'Verb lavorare, present, lui/lei: -are verbs end in -a.', livesWhere),
  b('abita', 'lives', 'Verb abitare, present, lui/lei.', livesWhere),
];
const sheIs = [
  b('è alta', 'is tall', 'The adjective ends in -a to agree with a woman.', singularEnd),
  b('è simpatica', 'is nice', 'Adjective in -a to agree with a woman.', singularEnd),
  b('è sposata', 'is married', 'Essere + sposata, feminine singular.', singularEnd),
  b('studia', 'studies', 'Verb studiare, present, lui/lei: ends in -a.', livesWhere),
  b('abita', 'lives', 'Verb abitare, present, lui/lei.', livesWhere),
];
const people: StoryTree = {
  id: 'people',
  title: 'People you know',
  start: [
    b('mio fratello', 'my brother', 'Possessive mio + masculine noun. No article with one family member.', heIs),
    b('mia sorella', 'my sister', 'Possessive mia agrees with sorella (feminine), not with the speaker.', sheIs),
    b('mio padre', 'my father', 'Possessive mio + masculine noun, no article.', heIs),
    b('mia madre', 'my mother', 'Possessive mia + feminine noun, no article.', sheIs),
    b('i miei amici', 'my friends', 'Plural, so the article comes back: i miei. Amici is the plural of amico.', [
      b('sono alti', 'are tall', 'Essere, present, loro + adjective in -i for masculine plural.', pluralEnd),
      b('sono simpatici', 'are nice', 'Masculine plural: simpatico → simpatici.', pluralEnd),
      b('sono sposati', 'are married', 'Masculine plural: sposato → sposati.', pluralEnd),
      b('abitano', 'live', 'Verb abitare, present, loro: -are verbs end in -ano.', livesWhere),
      b('lavorano', 'work', 'Verb lavorare, present, loro.', livesWhere),
    ]),
    b('le mie amiche', 'my (female) friends', 'Feminine plural: le mie. Amiche keeps the hard c with an h.', [
      b('sono alte', 'are tall', 'Feminine plural adjective: -a becomes -e.', pluralEnd),
      b('sono simpatiche', 'are nice', 'Feminine plural: simpatica → simpatiche (h keeps the c hard).', pluralEnd),
      b('sono sposate', 'are married', 'Feminine plural: sposata → sposate.', pluralEnd),
      b('abitano', 'live', 'Verb abitare, present, loro.', livesWhere),
      b('lavorano', 'work', 'Verb lavorare, present, loro.', livesWhere),
    ]),
  ],
};

// ───────────── Asking a friend ─────────────

const likeEnd = [
  b('anche a te', 'too', 'With piacere the person is "to you", so "you too" is anche a te, not anche tu.'),
  b('così tanto', 'so much', 'Così ("so") + tanto ("much"): an adverb phrase.'),
  b('molto', 'a lot', 'Adverb after a verb: "a lot". Never changes.'),
  b('la sera', 'in the evening', 'Article + noun with no preposition means "in the evening" as a habit.'),
  b('ancora', 'still', 'Adverb: "still" (it can also mean "again").'),
];
const wantEnd = [
  b('adesso', 'now', 'Adverb of time. Ora means the same.'),
  b('più tardi', 'later', 'Più ("more") + tardi ("late") = "later".'),
  b('con me', 'with me', 'Con + me, the strong form of "me" used after prepositions.'),
  b('stasera', 'this evening', 'Questa sera in one word.'),
  b('domani', 'tomorrow', 'Adverb of time.'),
];
const canEnd = [
  b('per favore', 'please', 'Fixed phrase: literally "for favour".'),
  b('un momento', 'one moment', 'Article + noun used as a time expression; no word for "for" is needed.'),
  b('adesso', 'now', 'Adverb of time.'),
  b('più tardi', 'later', 'Più ("more") + tardi ("late") = "later".'),
  b('con calma', 'without rushing', 'Con + calma: literally "with calm".'),
];
const knowEnd = [
  b('bene', 'well', 'Adverb. The adjective is buono; the adverb is bene.'),
  b("un po'", 'a bit', "Un poco shortened. The apostrophe marks the missing letters."),
  b('come me', 'like me', 'Come ("like") + me, the strong form of "me".'),
];
const asking: StoryTree = {
  id: 'asking',
  title: 'Asking a friend',
  start: [
    q(b('ti piace', 'do you like', 'Piacere works backwards: "does it please you". Ti = "to you" (informal).', [
      b('la musica', 'music', 'Italian keeps the article when talking about things in general.', likeEnd),
      b('il calcio', 'football', 'Article + masculine noun. General things take "the" in Italian.', likeEnd),
      b('viaggiare', 'travelling', 'Infinitive used as a noun: "to travel" = "travelling".', likeEnd),
      b('cucinare', 'cooking', 'Infinitive used as a noun: "to cook" = "cooking".', likeEnd),
      b('leggere', 'reading', 'Infinitive used as a noun: "to read" = "reading".', likeEnd),
      b('il mare', 'the sea', 'Article + masculine noun.', likeEnd),
    ])),
    q(b('vuoi', 'do you want', 'Verb volere, present, tu (irregular). No word for "do" is needed.', [
      b('un caffè', 'a coffee', 'Article + masculine noun.', wantEnd),
      b('mangiare qualcosa', 'to eat something', 'Infinitive + qualcosa ("something"), which never changes.', wantEnd),
      b('uscire', 'to go out', 'Infinitive after the verb: the second verb stays in the infinitive.', wantEnd),
      b('un gelato', 'an ice cream', 'Article + masculine noun.', wantEnd),
      b('venire', 'to come', 'Infinitive after the verb.', wantEnd),
      b('giocare a scacchi', 'to play chess', 'Giocare a + the game. The game is always plural: scacchi.', wantEnd),
    ])),
    q(b('puoi', 'can you', 'Verb potere, present, tu (irregular). Followed by an infinitive.', [
      b('aiutarmi', 'help me', 'Infinitive aiutare with mi ("me") attached to the end.', canEnd),
      b('parlare lentamente', 'speak slowly', 'Infinitive + adverb in -mente (like English "-ly").', canEnd),
      b('aspettare', 'wait', 'Infinitive after puoi.', canEnd),
      b('ripetere', 'repeat', 'Infinitive after puoi.', canEnd),
      b('venire qui', 'come here', 'Infinitive + qui ("here").', canEnd),
      b('chiamarmi', 'call me', 'Infinitive chiamare with mi ("me") attached to the end.', canEnd),
    ])),
    q(b('hai voglia di', 'do you feel like', 'Avere voglia di: "to have desire of". Hai is avere, present, tu.', [
      b('un caffè', 'a coffee', 'Article + masculine noun.', wantEnd),
      b('uscire', 'going out', 'After di Italian uses the infinitive where English uses "-ing".', wantEnd),
      b('mangiare qualcosa', 'eating something', 'Infinitive + qualcosa ("something").', wantEnd),
      b('un gelato', 'an ice cream', 'Article + masculine noun.', wantEnd),
    ])),
    q(b('sai', 'do you know how to', 'Verb sapere, present, tu. Sapere + infinitive means "to know how to".', [
      b('cucinare', 'cook', 'Infinitive after sai.', knowEnd),
      b('nuotare', 'swim', 'Infinitive after sai.', knowEnd),
      b('guidare', 'drive', 'Infinitive after sai.', knowEnd),
      b('giocare a scacchi', 'play chess', 'Giocare a + the game.', knowEnd),
    ])),
  ],
};

// ───────────── How you feel ─────────────

const tiredWhy = [
  b('perché lavoro troppo', 'because I work too much', 'Perché = "because" (and also "why"). Troppo after a verb is an adverb.'),
  b('perché ho dormito poco', 'because I slept little', 'Passato prossimo of dormire: ho + dormito. Poco = "little".'),
  b('ma va tutto bene', 'but everything is fine', 'Va tutto bene: literally "everything goes well".'),
  b('ma sono contento', 'but I am glad', 'Ma = "but". Contento agrees with the speaker; a woman says contenta.'),
  b('e vado a letto', 'and I am going to bed', 'Vado: andare, present, io. A letto takes no article.'),
];
const hungryWhy = [
  b('perché non ho mangiato', "because I haven't eaten", 'Non goes before the helper verb: non ho mangiato.'),
  b('e voglio una pizza', 'and I want a pizza', 'E = "and". Voglio: volere, present, io.'),
  b('ma non ho tempo', "but I don't have time", 'Ma = "but". Non + verb makes it negative. Tempo takes no article here.'),
  b('e cucino qualcosa', 'and I am cooking something', 'Cucino: cucinare, present, io. Qualcosa never changes.'),
];
const goodWhy = [
  b('perché sono in vacanza', 'because I am on holiday', 'In vacanza: "on holiday", no article.'),
  b('e sono felice', 'and I am happy', 'Felice ends in -e: same for a man or a woman.'),
  b('dopo una settimana difficile', 'after a difficult week', 'Dopo = "after". Difficile ends in -e and follows the noun.'),
  b('perché è sabato', 'because it is Saturday', 'No word for "it": è alone means "it is". Days have no capital.'),
  b('e voglio festeggiare', 'and I want to celebrate', 'Voglio + infinitive: the second verb is not conjugated.'),
];
const when = (why: Branch[], extra?: Branch) => [
  b('oggi', 'today', 'Adverb of time.', why),
  b('adesso', 'now', 'Adverb of time.', why),
  b('come sempre', 'as always', 'Come ("as") + sempre ("always").', why),
  b('stasera', 'this evening', 'Questa sera in one word.', why),
  b('di nuovo', 'again', 'Fixed phrase: literally "of new".', why),
  b('anche oggi', 'today too', 'Anche ("also") goes before the word it adds.', why),
  b('ora', 'right now', 'Adverb of time: ora and adesso both mean "now".', why),
  extra ?? b('in questo momento', 'right now', 'In + questo momento: literally "in this moment".', why),
];
const atLast = b('finalmente', 'at last', 'Adverb made from finale + -mente.', goodWhy);
const feelings: StoryTree = {
  id: 'feelings',
  title: 'How you feel',
  start: [
    b('sono stanco', 'I am tired', 'Essere, present, io + adjective. A woman says stanca.', when(tiredWhy)),
    b('ho sonno', 'I am sleepy', 'Italian "has" sleepiness: avere, present, io + the noun sonno.', when(tiredWhy)),
    b('ho fame', 'I am hungry', 'Italian "has" hunger: avere, present, io + the noun fame.', when(hungryWhy)),
    b('mi sento bene', 'I feel well', 'Reflexive verb sentirsi: mi + sento. Bene is the adverb "well".', when(goodWhy, atLast)),
    b('sono felice', 'I am happy', 'Essere, present, io + felice, which is the same for a man or a woman.', when(goodWhy.filter((x) => x.it !== 'e sono felice'), atLast)),
  ],
};

// ───────────── More choices: enough for the engine's top eight moves ─────────────

const add = (list: Branch[] | undefined, ...items: Branch[]) => list!.push(...items);
const TAKE_AWAY = 'Da + infinitive describes what something is for: "for carrying away".';
const ALL_DAY = 'Tutto + article + noun: "all the day".';
const ALONE = 'Da solo = "on my own". A woman says da sola.';

add(politeEnd,
  b('adesso', 'now', 'Adverb of time. Ora means the same.'),
  b('come sempre', 'as always', 'Come ("as") + sempre ("always").'),
  b('anche oggi', 'today too', 'Anche ("also") goes before the word it adds.'));
add(cafeObjects[0].next,
  b('lungo', 'that is long', 'Adjective after the noun: an espresso made with more water. Masculine singular.', politeEnd),
  b('con latte freddo', 'with cold milk', 'Con + noun + adjective: the adjective follows the noun.', politeEnd),
  b('decaffeinato', 'that is decaf', 'Adjective after the noun, masculine singular.', politeEnd));
add(cafeObjects[1].next,
  b('freddo', 'that is iced', 'Adjective after the noun, masculine singular to agree with tè.', politeEnd),
  b('verde', 'that is green', 'Adjective ending in -e: same for masculine and feminine.', politeEnd),
  b('con miele', 'with honey', 'Con + noun, no article.', politeEnd));
add(cafeObjects[2].next,
  b('con salame', 'with salami', 'Con + noun, no article.', politeEnd),
  b('senza glutine', 'without gluten', 'Senza + noun, no article.', politeEnd),
  b('grande', 'that is large', 'Adjective ending in -e: same for masculine and feminine.', politeEnd));
add(cafeObjects[3].next,
  b('con ghiaccio', 'with ice', 'Con + noun, no article.', politeEnd),
  b('con limone', 'with lemon', 'Con + noun, no article.', politeEnd),
  b('in bottiglia', 'in a bottle', 'In + noun with no article.', politeEnd),
  b('piccola', 'that is small', 'Adjective, feminine singular to agree with acqua.', politeEnd));
add(cafeObjects[4].next,
  b('alla marmellata', 'with jam', 'A + la = alla. Marmellata is any jam, not only marmalade.', politeEnd),
  b('integrale', 'that is wholemeal', 'Adjective ending in -e: same for masculine and feminine.', politeEnd),
  b('da portare via', 'to take away', TAKE_AWAY, politeEnd),
  b('al pistacchio', 'with pistachio', 'A + il = al. The ch is a hard k sound.', politeEnd));
add(cafeObjects[5].next,
  b('con mozzarella', 'with mozzarella', 'Con + noun, no article.', politeEnd),
  b('vegetariano', 'that is vegetarian', 'Adjective after the noun, masculine singular to agree with panino.', politeEnd),
  b('da portare via', 'to take away', TAKE_AWAY, politeEnd),
  b('con verdure', 'with vegetables', 'Con + plural noun. Verdure is the plural of verdura.', politeEnd));
add(cafeObjects,
  b('un gelato', 'an ice cream', 'Article + masculine noun.', [
    b('alla fragola', 'in strawberry flavour', 'A + la = alla. Flavours use a + article: gelato alla fragola is strawberry ice cream.', politeEnd),
    b('al limone', 'in lemon flavour', 'A + il = al, naming the flavour.', politeEnd),
    b('al cioccolato', 'in chocolate flavour', 'A + il = al, naming the flavour.', politeEnd),
    b('con panna', 'with cream', 'Con + noun, no article. Panna is cream; on an ice cream it means whipped cream (panna montata).', politeEnd),
    b('in coppetta', 'in a cup', 'In + noun with no article. The other choice is in cono, "in a cone".', politeEnd),
    b('piccolo', 'that is small', 'Adjective after the noun, masculine singular.', politeEnd),
    b('grande', 'that is large', 'Adjective ending in -e: same for masculine and feminine.', politeEnd),
    b('da portare via', 'to take away', TAKE_AWAY, politeEnd),
  ]),
  b('una birra', 'a beer', 'Article + feminine noun.', [
    b('piccola', 'that is small', 'Adjective, feminine singular to agree with birra.', politeEnd),
    b('media', 'that is medium', 'Adjective, feminine singular. Una media is a standard order.', politeEnd),
    b('fredda', 'that is cold', 'Adjective, feminine singular.', politeEnd),
    b('alla spina', 'on tap', 'A + la = alla. Literally "at the tap".', politeEnd),
    b('in bottiglia', 'in a bottle', 'In + noun with no article.', politeEnd),
    b('chiara', 'that is light', 'Adjective, feminine singular: a lager.', politeEnd),
    b('scura', 'that is dark', 'Adjective, feminine singular.', politeEnd),
    b('senza alcol', 'without alcohol', 'Senza + noun, no article.', politeEnd),
  ]));
add(cafe.start,
  b('prendiamo', "we'll have", 'Verb prendere, present, noi: every present-tense noi form ends in -iamo.', cafeObjects),
  b('vorremmo', 'we would like', 'Verb volere, conditional, noi. Note the double m.', cafeObjects),
  q(b('avete', 'do you have', 'Verb avere, present, voi: used when speaking to a shop or bar.', cafeObjects)));

const haveEnd = [
  b('per favore', 'please', 'Fixed phrase: literally "for favour".'),
  b('oggi', 'today', 'Adverb of time.'),
  b('per caso', 'by any chance', 'Fixed phrase: literally "by chance".'),
  b('qui', 'here', 'Adverb of place.'),
  b('stasera', 'this evening', 'Questa sera in one word.'),
  b('di solito', 'usually', 'Fixed phrase: literally "of usual".'),
];
// "Do you have …?" asks what is available, so it gets endings that suit a question, not an order.
const haveObjects = cafeObjects.map((o) => ({ ...o, next: o.next!.map((extra) => ({ ...extra, next: haveEnd })) }));
const haveStart = cafe.start[cafe.start.length - 1];
cafe.start[cafe.start.length - 1] = { ...haveStart, next: haveObjects };

add(whereEnd,
  b('in questa zona', 'in this area', 'In + questa + feminine noun.'),
  b('in questo quartiere', 'in this neighbourhood', 'In + questo + masculine noun.'),
  b('in città', 'in town', 'In + noun with no article. Città never changes in the plural.'));
add(lookFor,
  b('un ristorante', 'a restaurant', 'Indefinite article un + masculine noun.', whereEnd),
  b('una banca', 'a bank', 'Indefinite article una + feminine noun.', whereEnd),
  b('la fermata', 'the bus stop', 'Definite article la + feminine noun.', whereEnd));
add(directions.start[0].next,
  b('la farmacia', 'the pharmacy', 'Definite article la + feminine noun.', whereEnd),
  b('il ristorante', 'the restaurant', 'Definite article il + masculine noun.', whereEnd),
  b('la banca', 'the bank', 'Definite article la + feminine noun.', whereEnd));
const isThere = directions.start[3].next!;
add(isThere,
  b('un albergo', 'a hotel', 'Indefinite article un + masculine noun.', whereEnd),
  b('una fermata', 'a bus stop', 'Indefinite article una + feminine noun.', whereEnd),
  b('un bar', 'a café', 'In Italy un bar is a café. A borrowed word that never changes.', whereEnd));
add(directions.start,
  b('voglio trovare', 'I want to find', 'Voglio (volere, present, io) + the infinitive trovare.', lookFor),
  b('stiamo cercando', 'we are looking for', 'Stare + gerund (-ando) = "to be doing" right now. Stiamo is the noi form.', lookFor),
  q(b('dove trovo', 'where do I find', 'Dove ("where") + trovo: trovare, present, io.', lookFor)),
  q(b("c'è", 'is there', 'Ci + è = "there is". As a question only the voice changes.', isThere)));

add(goPlaces,
  b('in centro', 'to the centre', 'In + noun with no article.'),
  b('al parco', 'to the park', 'A + il = al.'));
add(workHow,
  b('in ufficio', 'at the office', 'In + noun with no article.'),
  b('molto', 'a lot', 'Adverb after a verb. Never changes.'),
  b('la mattina', 'in the morning', 'Article + noun with no preposition means "in the morning".'));
add(stayHow,
  b('a leggere', 'to read', 'A + infinitive after a verb of staying.'),
  b('con gli amici', 'with friends', 'Con + gli (the article before a vowel, masculine plural) + amici.'),
  b('a cucinare', 'to cook', 'A + infinitive after a verb of staying.'));
add(studyHow,
  b('tutto il giorno', 'all day', ALL_DAY),
  b('da solo', 'on my own', ALONE),
  b('a casa', 'at home', 'A casa takes no article.'),
  b('la grammatica', 'grammar', 'Italian keeps the article for subjects in general.'));
add(cookWhat,
  b('un risotto', 'a risotto', 'Indefinite article un + masculine noun.'),
  b('la cena', 'dinner', 'Meals take the article: la cena.'),
  b('con mia madre', 'with my mother', 'Con + mia madre: no article with one family member.'),
  b('il pesce', 'fish', 'Italian keeps the article for food in general.'),
  b('a casa', 'at home', 'A casa takes no article.'));
const outHow = [
  b('con gli amici', 'with friends', 'Con + gli + amici.'),
  b('a cena', 'for dinner', 'A cena: "to dinner", no article.'),
  b('presto', 'early', 'Adverb. Never changes.'),
  b('tardi', 'late', 'Adverb. Never changes.'),
  b('con Marco', 'with Marco', 'Preposition con + a name.'),
  b('a piedi', 'on foot', 'A piedi: literally "at feet".'),
  b('da solo', 'on my own', ALONE),
  b('a ballare', 'to dance', 'A + infinitive after a verb of movement.'),
];
const readWhat = [
  b('un libro', 'a book', 'Indefinite article un + masculine noun.'),
  b('il giornale', 'the newspaper', 'Definite article il + masculine noun.'),
  b('in giardino', 'in the garden', 'In + noun with no article.'),
  b('a letto', 'in bed', 'A letto takes no article.'),
  b('tutto il giorno', 'all day', ALL_DAY),
  b('un romanzo', 'a novel', 'Indefinite article un + masculine noun.'),
  b('in italiano', 'in Italian', 'In + language, no article and no capital letter.'),
  b("per l'esame", 'for the exam', "Per + l' + esame."),
];
const sleepHow = [
  b('fino a tardi', 'until late', 'Fino a = "until".'),
  b('poco', 'little', 'Adverb after a verb. Never changes.'),
  b('molto', 'a lot', 'Adverb after a verb. Never changes.'),
  b('a casa', 'at home', 'A casa takes no article.'),
  b('sul divano', 'on the sofa', 'Su + il = sul.'),
  b('tutto il giorno', 'all day', ALL_DAY),
  b('bene', 'well', 'Adverb. The adjective is buono.'),
  b('da mia madre', "at my mother's", 'Da + a person means "at that person\'s place".'),
];
const pastVerbs = plans.start[4].next!;
add(present,
  b('esco', 'I am going out', 'Verb uscire, present, io (irregular: esc-).', outHow),
  b('leggo', 'I am reading', 'Verb leggere, present, io.', readWhat),
  b('dormo', 'I am sleeping', 'Verb dormire, present, io.', sleepHow));
add(futureVerbs,
  b('uscirò', 'I will go out', 'Verb uscire, future, io: uscir- plus -ò.', outHow),
  b('leggerò', 'I will read', 'Verb leggere, future, io: legger- plus -ò.', readWhat),
  b('dormirò', 'I will sleep', 'Verb dormire, future, io: dormir- plus -ò.', sleepHow));
add(pastVerbs,
  b('sono uscito', 'I went out', 'Passato prossimo of uscire. It takes essere, so a woman says uscita.', outHow),
  b('ho letto', 'I read', 'Passato prossimo of leggere: irregular participle letto.', readWhat),
  b('ho dormito', 'I slept', 'Passato prossimo of dormire: avere + dormito.', sleepHow));
add(plans.start,
  b('adesso', 'now', 'Adverb of time. Here it goes with the present tense.', present),
  b('la settimana prossima', 'next week', 'The adjective follows the noun: "the week next". Here it goes with the future.', futureVerbs),
  b('la settimana scorsa', 'last week', 'The adjective follows the noun: "the week last". Here it goes with the past.', pastVerbs));

add(singularEnd,
  b('e ha due figli', 'and has two children', 'Ha: avere, present, lui/lei.'),
  b('e ama il calcio', 'and loves football', 'Ama: amare, present, lui/lei. Italian keeps the article: il calcio.'),
  b('e viaggia molto', 'and travels a lot', 'Viaggia: viaggiare, present, lui/lei.'));
add(pluralEnd,
  b('e hanno due figli', 'and have two children', 'Hanno: avere, present, loro.'),
  b('e amano il calcio', 'and love football', 'Amano: amare, present, loro.'),
  b('e viaggiano molto', 'and travel a lot', 'Viaggiano: viaggiare, present, loro.'));
add(livesWhere,
  b('in centro', 'in the centre', 'In + noun with no article.'),
  b('con me', 'with me', 'Con + me, the strong form of "me".'),
  b('a Milano', 'in Milan', 'A before the name of a city.'));
add(heIs,
  b('è stanco', 'is tired', 'Essere + adjective in -o for a man.', singularEnd),
  b('è italiano', 'is Italian', 'Nationalities have no capital letter. Masculine singular.', singularEnd),
  b('studia', 'studies', 'Verb studiare, present, lui/lei.', livesWhere));
add(sheIs,
  b('è stanca', 'is tired', 'Essere + adjective in -a for a woman.', singularEnd),
  b('è italiana', 'is Italian', 'Nationalities have no capital letter. Feminine singular.', singularEnd),
  b('lavora', 'works', 'Verb lavorare, present, lui/lei.', livesWhere));
add(people.start[4].next,
  b('sono stanchi', 'are tired', 'Masculine plural: stanco → stanchi (h keeps the c hard).', pluralEnd),
  b('sono italiani', 'are Italian', 'Masculine plural: italiano → italiani.', pluralEnd),
  b('studiano', 'study', 'Verb studiare, present, loro.', livesWhere));
add(people.start[5].next,
  b('sono stanche', 'are tired', 'Feminine plural: stanca → stanche.', pluralEnd),
  b('sono italiane', 'are Italian', 'Feminine plural: italiana → italiane.', pluralEnd),
  b('studiano', 'study', 'Verb studiare, present, loro.', livesWhere));
add(people.start,
  b('mio figlio', 'my son', 'Possessive mio + masculine noun, no article.', heIs),
  b('mia figlia', 'my daughter', 'Possessive mia + feminine noun, no article.', sheIs));

add(likeEnd,
  b('come prima', 'like before', 'Come ("like") + prima ("before").'),
  b('in estate', 'in summer', 'In + season, no article.'),
  b('adesso', 'now', 'Adverb of time.'));
add(wantEnd,
  b('con noi', 'with us', 'Con + noi, the pronoun "us" after a preposition.'),
  b('dopo', 'afterwards', 'Adverb of time: "later, afterwards".'),
  b('oggi', 'today', 'Adverb of time.'));
add(canEnd,
  b('domani', 'tomorrow', 'Adverb of time.'),
  b('oggi', 'today', 'Adverb of time.'),
  b('stasera', 'this evening', 'Questa sera in one word.'));
add(knowEnd,
  b('molto bene', 'very well', 'Molto before an adverb means "very" and never changes.'),
  b('anche tu', 'too', 'Anche tu = "you too".'),
  b('ancora', 'still', 'Adverb: "still".'),
  b('come tua madre', 'like your mother', 'Come + tua madre: no article with one family member.'),
  b('meglio di me', 'better than me', 'Meglio = "better" (adverb). Di means "than" in comparisons.'));
const likeThings = asking.start[0].next!;
const wantThings = asking.start[1].next!;
add(likeThings,
  b('ballare', 'dancing', 'Infinitive used as a noun.', likeEnd),
  b('la pizza', 'pizza', 'Italian keeps the article for things in general.', likeEnd));
add(wantThings,
  b('una pizza', 'a pizza', 'Article + feminine noun.', wantEnd),
  b('riposare', 'to rest', 'Infinitive after the verb.', wantEnd));
add(asking.start[2].next,
  b('restare', 'stay', 'Infinitive after puoi.', canEnd),
  b('guidare', 'drive', 'Infinitive after puoi.', canEnd));
add(asking.start[3].next,
  b('una pizza', 'a pizza', 'Article + feminine noun.', wantEnd),
  b('ballare', 'dancing', 'After di Italian uses the infinitive where English uses "-ing".', wantEnd),
  b('venire', 'coming', 'Infinitive after di.', wantEnd),
  b('giocare a scacchi', 'playing chess', 'Giocare a + the game.', wantEnd));
add(asking.start[4].next,
  b('ballare', 'dance', 'Infinitive after sai.', knowEnd),
  b('sciare', 'ski', 'Infinitive after sai. Sci- sounds like "shee".', knowEnd),
  b('cantare', 'sing', 'Infinitive after sai.', knowEnd),
  b('suonare', 'play music', 'Infinitive after sai. Suonare is to play an instrument; giocare is to play a game.', knowEnd));
const preferEnd = [
  b('anche tu', 'too', 'Anche tu = "you too". The pronoun tu is added only for emphasis.'),
  b('come me', 'like me', 'Come ("like") + me, the strong form of "me".'),
  b('in estate', 'in summer', 'In + season, no article.'),
  b('adesso', 'now', 'Adverb of time.'),
  b('la sera', 'in the evening', 'Article + noun with no preposition means "in the evening" as a habit.'),
  b('di solito', 'usually', 'Fixed phrase: literally "of usual".'),
  b('in vacanza', 'on holiday', 'In vacanza: no article.'),
  b('oggi', 'today', 'Adverb of time.'),
];
// The same things to like, but followed by endings that suit "prefer".
const preferThings = likeThings.map((thing) => ({ ...thing, next: preferEnd }));
add(asking.start,
  q(b('devi', 'do you have to', 'Verb dovere, present, tu. Followed by an infinitive.', [
    b('uscire', 'go out', 'Infinitive after devi.', wantEnd),
    b('lavorare', 'work', 'Infinitive after devi.', wantEnd),
    b('studiare', 'study', 'Infinitive after devi.', wantEnd),
    b('cucinare', 'cook', 'Infinitive after devi.', wantEnd),
    b('aspettare', 'wait', 'Infinitive after devi.', wantEnd),
    b('guidare', 'drive', 'Infinitive after devi.', wantEnd),
    b('venire', 'come', 'Infinitive after devi.', wantEnd),
    b('restare', 'stay', 'Infinitive after devi.', wantEnd),
  ])),
  q(b('preferisci', 'do you prefer', 'Verb preferire, present, tu: one of the -ire verbs that add -isc-.', preferThings)),
  q(b('ti piacerebbe', 'would you like', 'Piacere in the conditional: "would it please you". Softer than vuoi.', wantThings)));

// "Where is the station?" is about one known place, so "in town" or "near the centre" do not fit after it.
const whereIsEnd = [
  b('per favore', 'please', 'Fixed phrase: literally "for favour".'),
  b('esattamente', 'exactly', 'Adverb made from esatta + -mente.'),
  b('da qui', 'from here', 'Da = "from".'),
  b('scusi', 'excuse me', 'The formal "excuse me", here added at the end of the question.'),
];
directions.start[0] = { ...directions.start[0], next: directions.start[0].next!.map((place) => ({ ...place, next: whereIsEnd })) };

// "This evening" and "now" cannot be followed by "all day" or "in the morning".
const without = (verbs: Branch[], banned: string[]) =>
  verbs.map((v) => ({ ...v, next: v.next!.filter((x) => !banned.includes(x.it)) }));
plans.start = plans.start.map((time) => {
  if (time.it === 'stasera') return { ...time, next: without(present, ['tutto il giorno', 'la mattina']) };
  if (time.it === 'adesso') {
    return { ...time, next: without(present, ['tutto il giorno', 'la mattina', 'fino a tardi', 'presto', 'tardi']) };
  }
  return time;
});

const AFTER_WORK = 'Dopo = "after". Il lavoro here is the noun "work".';
add(tiredWhy,
  b('ma sto bene', 'but I am fine', 'Sto: stare, present, io — used for how you are.'),
  b('e voglio dormire', 'and I want to sleep', 'Voglio + infinitive: the second verb is not conjugated.'),
  b('dopo il lavoro', 'after work', AFTER_WORK));
add(hungryWhy,
  b('e ordino una pizza', 'and I am ordering a pizza', 'Ordino: ordinare, present, io.'),
  b('ma aspetto la cena', 'but I am waiting for dinner', 'Aspettare already includes "for".'),
  b('dopo il lavoro', 'after work', AFTER_WORK),
  b('e mangio un panino', 'and I am eating a sandwich', 'Mangio: mangiare, present, io.'));
add(goodWhy,
  b('con i miei amici', 'with my friends', 'Plural, so the article is kept: i miei amici.'),
  b("perché c'è un bel sole", 'because it is lovely and sunny', "C'è un bel sole: literally \"there is a lovely sun\"."),
  b('dopo il lavoro', 'after work', AFTER_WORK));
const thirstWhy = [
  b('perché fa caldo', 'because it is hot', 'Weather uses fare: fa caldo, "it makes hot".'),
  b("e voglio un'acqua", 'and I want a water', "Un' before a feminine noun starting with a vowel."),
  b('dopo il lavoro', 'after work', AFTER_WORK),
  b('ma non ho tempo', "but I don't have time", 'Non + verb makes it negative.'),
  b('e prendo un tè', "and I'll have a tea", 'Prendo: prendere, present, io.'),
  b('perché ho corso', 'because I ran', 'Passato prossimo of correre: irregular participle corso.'),
  b('dopo la palestra', 'after the gym', 'Dopo + article + noun.'),
  b('e bevo qualcosa', 'and I am drinking something', 'Bevo: bere, present, io (irregular).'),
];
const nervousWhy = [
  b('perché ho un esame', 'because I have an exam', 'Un before a masculine noun starting with a vowel.'),
  b('perché lavoro troppo', 'because I work too much', 'Troppo after a verb is an adverb.'),
  b('ma va tutto bene', 'but everything is fine', 'Va tutto bene: literally "everything goes well".'),
  b('perché ho dormito poco', 'because I slept little', 'Passato prossimo of dormire.'),
  b('prima del colloquio', 'before the interview', 'Prima di + il = prima del.'),
  b('e non so perché', "and I don't know why", 'So: sapere, present, io. Perché means both "why" and "because".'),
  b('ma sto bene', 'but I am fine', 'Sto: stare, present, io.'),
  b('per il lavoro', 'because of work', 'Per can give a reason: "on account of".'),
];
// "I am happy … and I am happy" would repeat itself, so that start has its own list of reasons.
add(feelings.start[4].next![0].next,
  b('con i miei amici', 'with my friends', 'Plural, so the article is kept: i miei amici.'),
  b("perché c'è un bel sole", 'because it is lovely and sunny', "C'è un bel sole: literally \"there is a lovely sun\"."),
  b('dopo il lavoro', 'after work', AFTER_WORK),
  b('e canto', 'and I am singing', 'Canto: cantare, present, io.'));
// After "I am happy", "at last" must lead to the same repeat-free list of reasons.
const happyTimes = feelings.start[4].next!;
happyTimes[happyTimes.length - 1] = { ...happyTimes[happyTimes.length - 1], next: happyTimes[0].next };
add(feelings.start,
  b('ho sete', 'I am thirsty', 'Italian "has" thirst: avere, present, io + the noun sete.', when(thirstWhy)),
  b('sono nervoso', 'I am nervous', 'Essere, present, io + adjective. Nervoso covers nervous, tense and also irritable. A woman says nervosa.', when(nervousWhy)),
  b('sto bene', 'I am fine', 'Stare, present, io: used for how you are doing.', when(goodWhy, atLast)));

export const storyTrees: StoryTree[] = [cafe, directions, plans, people, asking, feelings];

/** How many different sentences a set of branches can make. */
export function countSentences(branches: readonly Branch[]): number {
  return branches.reduce((n, br) => n + (br.next ? countSentences(br.next) : 1), 0);
}

/** Join chosen pieces into a sentence, with a capital letter and closing punctuation when finished. */
export function joinPieces(path: readonly Branch[], lang: 'it' | 'en', finished: boolean): string {
  if (path.length === 0) return '';
  const text = path.map((p) => p[lang]).join(' ');
  const capital = text[0].toUpperCase() + text.slice(1);
  return finished ? capital + (path[0].end ?? '.') : capital + ' …';
}
