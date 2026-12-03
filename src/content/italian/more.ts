import { phrase, type Category, type Tag } from '../types';

/*
 * Open phrases have "___" in the English and an `open` map: slot index → other words that
 * fit just as well. Any of them is a right answer, so several good moves can all be correct.
 */

const weather: Category = {
  id: 'weather',
  name: 'Weather & time',
  description: 'Hot, cold, days of the week and the clock.',
  icon: '🌤️',
  phrases: [
    phrase('we-1', 'Today it is very ___.', 'Oggi fa molto caldo.', ['today', 'it makes', 'very', 'hot'],
      'Weather uses fare: fa caldo, fa freddo — literally "it makes hot". No word for "it" is needed.',
      { 3: [['freddo', 'cold'], ['fresco', 'cool']] }),
    phrase('we-2', 'What time is it now?', 'Che ore sono adesso?', ['what', 'hours', 'are', 'now'],
      'Italian asks "what hours are they?" — plural. Che ora è? (singular) is also correct.'),
    phrase('we-3', 'It is ___ o\'clock.', 'Sono le tre.', ['they are', 'the', 'three'],
      'Hours are feminine plural (le ore), so: Sono le tre. Only one o\'clock is singular: È l\'una.',
      { 2: [['quattro', 'four'], ['cinque', 'five'], ['sei', 'six']] }),
    phrase('we-4', 'Tomorrow it is lovely and sunny.', "Domani c'è un bel sole.", ['tomorrow', 'there is', 'a', 'lovely', 'sun'],
      "C'è (ci + è) means \"there is\". Italian says \"there is a lovely sun\" for a fine sunny day. Bel is bello shortened before the noun."),
    phrase('we-5', 'It is snowing in the mountains.', 'Nevica in montagna.', ['it snows', 'in', 'mountain'],
      'Weather verbs stand alone with no subject: nevica, piove. In montagna takes no article.'),
    phrase('we-6', 'See you on ___.', 'Ci vediamo lunedì.', ['each other', 'we see', 'Monday'],
      'Days of the week take no "on" and no capital letter. Ci vediamo is "we see each other".',
      { 2: [['martedì', 'Tuesday'], ['sabato', 'Saturday'], ['domenica', 'Sunday']] }),
    phrase('we-7', 'I am always late.', 'Sono sempre in ritardo.', ['I am', 'always', 'in', 'delay'],
      'In ritardo is a fixed phrase for "late". Adverbs like sempre usually sit right after the verb.'),
    phrase('we-8', 'What a cold wind!', 'Che vento freddo!', ['what', 'wind', 'cold'],
      'Che + noun + adjective makes an exclamation. The adjective follows the noun and agrees: vento freddo.'),
    phrase('we-9', 'In winter it gets dark early.', "D'inverno si fa buio presto.", ['in winter', 'itself', 'it makes', 'dark', 'early'],
      "D'inverno, d'estate: di + season means \"in (the) winter / summer\". Farsi buio — \"to make itself dark\" — is how Italian says \"to get dark\"."),
    phrase('we-10', 'Have a good weekend!', 'Buon fine settimana!', ['good', 'end', 'week'],
      'Buon is buono shortened before a noun. Fine settimana — "end (of the) week" — is masculine.'),
    phrase('we-11', 'In the morning I get up early.', 'La mattina mi alzo presto.', ['the', 'morning', 'myself', 'I get up', 'early'],
      'La mattina with no preposition means "in the morning" as a habit. Alzarsi is reflexive: mi alzo.'),
  ],
};

const family: Category = {
  id: 'family',
  name: 'Family & friends',
  description: 'Relatives, ages and the people close to you.',
  icon: '👨‍👩‍👧',
  phrases: [
    phrase('fa-1', 'This is my ___.', 'Questo è mio fratello.', ['this', 'is', 'my', 'brother'],
      'Single family members take no article with "my": mio fratello, not il mio fratello.',
      { 3: [['padre', 'father'], ['marito', 'husband'], ['cugino', 'cousin'], ['nonno', 'grandfather']] }),
    phrase('fa-2', 'My sister lives in ___.', 'Mia sorella abita a Roma.', ['my', 'sister', 'lives', 'in', 'Rome'],
      'Mia agrees with sorella, not with the speaker. Cities take a: a Roma, a Milano.',
      { 4: [['Milano', 'Milan'], ['Napoli', 'Naples'], ['Firenze', 'Florence']] }),
    phrase('fa-3', 'I have ___ children.', 'Ho due figli.', ['I have', 'two', 'children'],
      'Figli is the plural of figlio and covers sons, or sons and daughters together.',
      { 1: [['tre', 'three'], ['quattro', 'four']] }),
    phrase('fa-4', 'My parents are retired.', 'I miei genitori sono in pensione.', ['the', 'my', 'parents', 'are', 'in', 'retirement'],
      'In the plural the article comes back: i miei genitori. Genitori means parents; parenti means relatives.'),
    phrase('fa-5', 'She is my best friend.', 'Lei è la mia migliore amica.', ['she', 'is', 'the', 'my', 'best', 'friend'],
      'Amica is a female friend (amico for a man). Migliore is the same for masculine and feminine.'),
    phrase('fa-6', 'How is your family?', 'Come sta la tua famiglia?', ['how', 'is', 'the', 'your', 'family'],
      'Stare, not essere, is used for how someone is doing: Come sta? La tua keeps its article.'),
    phrase('fa-7', 'My grandmother cooks very well.', 'Mia nonna cucina molto bene.', ['my', 'grandmother', 'cooks', 'very', 'well'],
      'Cucina here is the verb "cooks" (it is also the noun "kitchen"). Bene is the adverb; buono is the adjective.'),
    phrase('fa-8', 'We are a big family.', 'Siamo una famiglia numerosa.', ['we are', 'a', 'family', 'large'],
      'Numerosa — "numerous" — is the natural word for a large family. It follows the noun and agrees with it.'),
    phrase('fa-9', 'My son is ___ years old.', 'Mio figlio ha cinque anni.', ['my', 'son', 'has', 'five', 'years'],
      'Age uses avere: he "has" five years. Never essere for age.',
      { 3: [['sei', 'six'], ['sette', 'seven'], ['dieci', 'ten']] }),
    phrase('fa-10', 'I love my family.', 'Voglio bene alla mia famiglia.', ['I want', 'well', 'to the', 'my', 'family'],
      'Voler bene a — "to want well to" — is love for family and friends. Ti amo is kept for romantic love.'),
  ],
};

const health: Category = {
  id: 'health',
  name: 'Feelings & health',
  description: 'How you feel, aches and seeing a doctor.',
  icon: '🩺',
  phrases: [
    phrase('he-1', 'My ___ hurts.', 'Ho mal di testa.', ['I have', 'ache', 'of', 'head'],
      'Avere mal di + body part: "to have ache of head". Mal is male shortened.',
      { 3: [['gola', 'throat'], ['stomaco', 'stomach'], ['schiena', 'back'], ['pancia', 'belly']] }),
    phrase('he-2', 'I feel sick.', 'Mi sento male.', ['myself', 'I feel', 'bad'],
      'Sentirsi is reflexive: mi sento. Male is the adverb "badly"; the opposite is Mi sento bene.'),
    phrase('he-3', 'Today I am very ___.', 'Oggi sono molto felice.', ['today', 'I am', 'very', 'happy'],
      'Adjectives ending in -e are the same for men and women: felice, triste.',
      { 3: [['triste', 'sad'], ['impaziente', 'impatient'], ['forte', 'strong']] }),
    phrase('he-4', 'I need a doctor.', 'Ho bisogno di un medico.', ['I have', 'need', 'of', 'a', 'doctor'],
      'Avere bisogno di: "to have need of". Medico and dottore both mean doctor.'),
    phrase('he-5', 'Where is the nearest hospital?', "Dov'è l'ospedale più vicino?", ['where is', 'the hospital', 'more', 'near'],
      'Più + adjective after a noun with "the" gives the superlative: l\'ospedale più vicino, "the nearest hospital".'),
    phrase('he-6', 'I am very ___ this evening.', 'Ho molto freddo stasera.', ['I have', 'much', 'cold', 'this evening'],
      'Italian "has" cold, heat, hunger, thirst and sleepiness: ho freddo, ho caldo, ho sonno.',
      { 2: [['caldo', 'hot'], ['sonno', 'sleepy']] }),
    phrase('he-7', "Don't worry!", 'Non ti preoccupare!', ['not', 'yourself', 'worry'],
      'A negative command to one friend uses non + the infinitive: non ti preoccupare.'),
    phrase('he-8', 'I am afraid of ___.', 'Ho paura dei cani.', ['I have', 'fear', 'of the', 'dogs'],
      'Avere paura di: "to have fear of". Dei is di + i, used before most masculine plural nouns (degli before a vowel, s + consonant or z).',
      { 3: [['ragni', 'spiders'], ['serpenti', 'snakes'], ['topi', 'mice']] }),
    phrase('he-9', 'Take this medicine.', 'Prenda questa medicina.', ['take', 'this', 'medicine'],
      'Prenda is the formal command of prendere — what a doctor or pharmacist would say to you.'),
    phrase('he-10', 'I slept badly last night.', 'Ho dormito male stanotte.', ['I have', 'slept', 'badly', 'last night'],
      'Ho dormito: passato prossimo with avere. Stanotte is "tonight" or "last night" depending on the tense.'),
  ],
};

const home: Category = {
  id: 'home',
  name: 'Home & daily life',
  description: 'Rooms, routines and things around the house.',
  icon: '🏠',
  phrases: [
    phrase('ho-1', 'I live in an apartment.', 'Abito in un appartamento.', ['I live', 'in', 'an', 'apartment'],
      'Abitare in for the kind of place; abitare a for the city. Un before a vowel stays un.'),
    phrase('ho-2', 'The kitchen is ___.', 'La cucina è piccola.', ['the', 'kitchen', 'is', 'small'],
      'The adjective agrees with cucina (feminine singular), so it ends in -a.',
      { 3: [['grande', 'big'], ['luminosa', 'bright'], ['moderna', 'modern'], ['pulita', 'clean']] }),
    phrase('ho-3', 'I have breakfast at ___.', 'Faccio colazione alle otto.', ['I make', 'breakfast', 'at the', 'eight'],
      'Fare colazione — "to make breakfast" — means to have it. Clock times take alle.',
      { 3: [['sette', 'seven'], ['nove', 'nine'], ['dieci', 'ten']] }),
    phrase('ho-4', 'Where are my keys?', 'Dove sono le mie chiavi?', ['where', 'are', 'the', 'my', 'keys'],
      'Dove sono for plural things (Dov\'è for one). Le mie agrees with chiavi, feminine plural.'),
    phrase('ho-5', 'I have to ___ the house.', 'Devo pulire la casa.', ['I must', 'clean', 'the', 'house'],
      'Devo + infinitive is "I have to". The second verb never changes: devo pulire, devo andare.',
      { 1: [['vendere', 'sell'], ['dipingere', 'paint'], ['riordinare', 'tidy']] }),
    phrase('ho-6', 'In the evening I watch television.', 'La sera guardo la televisione.', ['the', 'evening', 'I watch', 'the', 'television'],
      'La sera with no preposition means "in the evenings". Guardare already includes "at".'),
    phrase('ho-7', 'The window is ___.', 'La finestra è aperta.', ['the', 'window', 'is', 'open'],
      'Aperta is the past participle of aprire used as an adjective, agreeing with finestra.',
      { 3: [['chiusa', 'closed'], ['rotta', 'broken'], ['sporca', 'dirty']] }),
    phrase('ho-8', 'I go to bed ___.', 'Vado a letto tardi.', ['I go', 'to', 'bed', 'late'],
      'A letto takes no article. Vado is the irregular "I go" from andare.',
      { 3: [['presto', 'early']] }),
    phrase('ho-9', 'Can you ___ the door?', 'Puoi aprire la porta?', ['can you', 'open', 'the', 'door'],
      'Puoi + infinitive asks a friend to do something. Formal: Può aprire la porta?',
      { 1: [['chiudere', 'close']] }),
    phrase('ho-10', 'Dinner is ready!', 'La cena è pronta!', ['the', 'dinner', 'is', 'ready'],
      'Pronta agrees with cena. The three meals: colazione, pranzo, cena.'),
  ],
};

export const moreCategories: Category[] = [weather, family, health, home];

/** Extra open choices added to phrases defined elsewhere: [English with ___, slot index, alternatives]. */
export const openPatches: Record<string, [string, number, [string, string][]]> = {
  'cs-11': ['Do you want a ___?', 2, [['tè', 'tea'], ['gelato', 'ice cream'], ['panino', 'sandwich']]],
  'tr-2': ['I would like a ticket to ___.', 4, [['Milano', 'Milan'], ['Napoli', 'Naples'], ['Venezia', 'Venice']]],
  'fo-5': ['A glass of ___ wine.', 4, [['bianco', 'white']]],
  'fo-3': ['I would like a ___ pizza.', 3, [['napoletana', 'Neapolitan'], ['vegetariana', 'vegetarian']]],
};

/** Moments in a game that a phrase suits, so it can be dealt when that moment arrives. */
export const situations: Record<string, Tag[]> = {
  // In check: ask for help or apologise.
  'ba-12': ['check'], 'tr-10': ['check'], 'ba-4': ['check'], 'he-4': ['check'], 'he-7': ['check'], 'ba-3': ['check'],
  // The best move takes something: ordering, buying and paying.
  'fo-3': ['capture'], 'di-1': ['capture'], 'tr-5': ['capture'], 'fo-4': ['capture'], 'di-6': ['capture'],
  'co-7': ['capture'], 'he-9': ['capture'], 'pp-1': ['capture'], 'co-5': ['capture'],
  // Castling is best: home, hotels and shelter.
  'tr-7': ['castle'], 'tr-12': ['castle'], 'pe-11': ['castle'], 'ho-1': ['castle'], 'ho-9': ['castle'], 'ho-8': ['castle'],
  // Well ahead: things are going nicely.
  'ba-11': ['winning'], 'fo-7': ['winning'], 'cs-9': ['winning'], 'cs-3': ['winning'], 'he-3': ['winning'],
  'co-4': ['winning'], 'fu-7': ['winning'], 'rf-3': ['winning'], 'rf-7': ['winning'],
  // Behind: confusion, tiredness and trouble.
  'ba-2': ['losing'], 'ba-10': ['losing'], 'ba-7': ['losing'], 'tr-6': ['losing'], 'di-7': ['losing'],
  'he-2': ['losing'], 'he-10': ['losing'], 'im-4': ['losing'], 'co-6': ['losing'], 'we-7': ['losing'],
  // First moves: greetings and introductions.
  'cs-1': ['opening'], 'cs-2': ['opening'], 'pe-1': ['opening'], 'pe-2': ['opening'], 'ba-5': ['opening'],
  'rf-1': ['opening'], 'we-11': ['opening'], 'pr-1': ['opening'], 'fa-1': ['opening'],
  // Few pieces left: goodbyes and winding down.
  'ba-6': ['endgame'], 'cs-12': ['endgame'], 'we-6': ['endgame'], 'we-10': ['endgame'], 'fu-2': ['endgame'],
  'pp-7': ['endgame'], 'ho-10': ['endgame'],
};
