import { phrase, type Category, type Lexicon, type Phrase, type Word } from '../types';

/*
 * A first set of German content: two subjects, matching the Spanish and French starters.
 *
 * NOT YET VERIFIED. Unlike the Italian, Spanish and French content, none of this has been
 * checked against a dictionary. It is here for testing and needs a proper review before
 * anyone relies on it.
 */

/** German nouns keep their capital letter; only the sentence's first word is lower-cased. */
const de = (id: string, en: string, german: string, glosses: string[], note: string): Phrase =>
  phrase(id, en, german, glosses, note, undefined, true);

const basics: Category = {
  id: 'de-basics',
  name: 'Greetings & basics',
  description: 'Saying hello, introducing yourself, asking for help.',
  phrases: [
    de('deb-1', 'Hello, how are you?', 'Hallo, wie geht es dir?', ['hello', 'how', 'goes', 'it', 'to you'],
      'Literally "how goes it to you?". Dir is the informal "to you"; to a stranger, Wie geht es Ihnen?'),
    de('deb-2', 'My name is Anna.', 'Ich heiße Anna.', ['I', 'am called', 'Anna'],
      'Heißen means "to be called". The letter ß is a sharp s.'),
    de('deb-3', 'Nice to meet you.', 'Freut mich, dich kennenzulernen.', ['pleases', 'me', 'you', 'to get to know'],
      'Short for Es freut mich, "it pleases me". Kennenzulernen is kennenlernen with zu ("to") inserted in the middle.'),
    de('deb-4', 'Where do you come from?', 'Woher kommst du?', ['from where', 'come', 'you'],
      'Woher is "from where". In a question the verb comes before the subject: kommst du.'),
    de('deb-5', 'I do not understand that.', 'Ich verstehe das nicht.', ['I', 'understand', 'that', 'not'],
      'Nicht usually comes after the verb and its object, so it lands at the end here.'),
    de('deb-6', 'Can you repeat that, please?', 'Kannst du das bitte wiederholen?', ['can', 'you', 'that', 'please', 'repeat'],
      'With kannst ("can"), the second verb goes to the very end of the sentence in its dictionary form.'),
    de('deb-7', 'Thank you very much for everything.', 'Vielen Dank für alles.', ['many', 'thanks', 'for', 'everything'],
      'Literally "many thanks". Für means "for".'),
    de('deb-8', 'See you tomorrow.', 'Wir sehen uns morgen.', ['we', 'see', 'us (each other)', 'tomorrow'],
      'Literally "we see each other tomorrow". The short version is Bis morgen!'),
    de('deb-9', 'I am learning German right now.', 'Ich lerne gerade Deutsch.', ['I', 'learn', 'right now', 'German'],
      'German has one present tense for "I learn" and "I am learning". Gerade adds "right now". Language names are capitalised when used as nouns.'),
    de('deb-10', 'Do you also speak English?', 'Sprichst du auch Englisch?', ['speak', 'you', 'also', 'English'],
      'Sprechen changes its vowel for du: sprichst. No word for "do" is needed.'),
  ],
};

const travel: Category = {
  id: 'de-travel',
  name: 'Travel & food',
  description: 'Finding places, ordering and paying.',
  phrases: [
    de('det-1', 'Where is the toilet?', 'Wo ist die Toilette?', ['where', 'is', 'the', 'toilet'],
      'Wo is "where" for a location. Toilette is feminine, so die.'),
    de('det-2', 'I would like a coffee, please.', 'Ich möchte einen Kaffee, bitte.', ['I', 'would like', 'a', 'coffee', 'please'],
      'Möchte is the polite "would like". Kaffee is masculine, and as the thing you want it takes einen, not ein.'),
    de('det-3', 'How much does that cost?', 'Wie viel kostet das?', ['how', 'much', 'costs', 'that'],
      'Wie viel is "how much", written as two words.'),
    de('det-4', 'The bill, please.', 'Die Rechnung, bitte.', ['the', 'bill', 'please'],
      'Rechnung is feminine. Bitte means "please" and also "you are welcome".'),
    de('det-5', 'I have a reservation.', 'Ich habe eine Reservierung.', ['I', 'have', 'a', 'reservation'],
      'Nouns ending in -ung are feminine, so eine.'),
    de('det-6', 'Where is the train station?', 'Wo ist der Bahnhof?', ['where', 'is', 'the', 'train station'],
      'Bahnhof is one word built from Bahn (railway) and Hof (yard). It is masculine, so der.'),
    de('det-7', 'I need a taxi.', 'Ich brauche ein Taxi.', ['I', 'need', 'a', 'taxi'],
      'Taxi is neuter, so ein stays as it is even as the thing you need.'),
    de('det-8', 'A table for two, please.', 'Einen Tisch für zwei, bitte.', ['a', 'table', 'for', 'two', 'please'],
      'Short for "I would like a table", which is why it is einen: Tisch is masculine and is the thing wanted.'),
    de('det-9', 'I am very hungry.', 'Ich habe großen Hunger.', ['I', 'have', 'great', 'hunger'],
      'German "has" hunger: Hunger haben. Großen agrees with Hunger, which is masculine.'),
    de('det-10', 'The food tastes very good.', 'Das Essen schmeckt sehr gut.', ['the', 'food', 'tastes', 'very', 'good'],
      'Schmecken is "to taste". Essen is neuter, so das. Sehr means "very".'),
  ],
};

export const germanCategories: Category[] = [basics, travel];

const w = (it: string, en: string): Word => ({ it, en });

/** Close words and opposites. Unverified, like the rest of the German. */
export const germanLexicon: Lexicon = {
  verstehe: { syn: [w('begreife', 'grasp')] },
  brauche: { syn: [w('benötige', 'require')] },
  morgen: { ant: [w('gestern', 'yesterday')] },
  alles: { ant: [w('nichts', 'nothing')] },
  gut: { ant: [w('schlecht', 'bad')] },
  viel: { ant: [w('wenig', 'little')] },
  großen: { ant: [w('kleinen', 'small')] },
};
