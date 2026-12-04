import { phrase, type Category, type Lexicon, type Word } from '../types';

// A first set of French content: two subjects. Sentence builder, time trial and puzzles are Italian-only for now.

const basics: Category = {
  id: 'fr-basics',
  name: 'Greetings & basics',
  description: 'Saying hello, introducing yourself, asking for help.',
  phrases: [
    phrase('frb-1', 'Hello, how are you?', 'Bonjour, comment allez-vous ?', ['hello', 'how', 'go you'],
      'Literally "how go you?". Allez-vous is the polite form; to a friend, Comment vas-tu ? or Ça va ?'),
    phrase('frb-2', 'My name is Marie.', "Je m'appelle Marie.", ['I', 'call myself', 'Marie'],
      "S'appeler is reflexive: je m'appelle is \"I call myself\". Me becomes m' before a vowel."),
    phrase('frb-3', 'Delighted to meet you.', 'Enchanté de vous rencontrer.', ['delighted', 'to', 'you', 'meet'],
      'A woman writes enchantée, with an extra e. De links the adjective to the verb, and the pronoun vous goes before that verb.'),
    phrase('frb-4', 'Which country do you come from?', 'De quel pays venez-vous ?', ['from', 'which', 'country', 'do you come'],
      'Quel agrees with pays (masculine). Venez-vous is the polite form with the verb and pronoun swapped to make a question.'),
    phrase('frb-5', 'I do not understand.', 'Je ne comprends pas.', ['I', 'not', 'understand', 'not (closing)'],
      'French wraps the verb in two words to make it negative: ne … pas. In casual speech the ne is often dropped, though it is not correct in writing.'),
    phrase('frb-6', 'Can you repeat, please?', "Pouvez-vous répéter, s'il vous plaît ?", ['can you', 'repeat', 'if it', 'you', 'pleases'],
      "S'il vous plaît is literally \"if it pleases you\". To a friend: s'il te plaît."),
    phrase('frb-7', 'Thank you very much for everything.', 'Merci beaucoup pour tout.', ['thanks', 'a lot', 'for', 'everything'],
      'Beaucoup means "a lot" and never changes. Pour is "for".'),
    phrase('frb-8', 'See you tomorrow.', 'On se voit demain.', ['we', 'ourselves (each other)', 'see', 'tomorrow'],
      'On is the everyday word for "we", and takes the he/she verb form: on voit. The short version is À demain !'),
    phrase('frb-9', 'I am learning French.', "J'apprends le français.", ['I learn', 'the', 'French'],
      "French normally uses one present for both \"I learn\" and \"I am learning\": j'apprends. Languages take no capital letter, and usually le (apprendre le français), though not straight after parler: parler français."),
    phrase('frb-10', 'Do you speak English?', 'Est-ce que vous parlez anglais ?', ['is it', 'that', 'you', 'speak', 'English'],
      'Est-ce que — "is it that" — turns any statement into a question without changing the word order.'),
  ],
};

const travel: Category = {
  id: 'fr-travel',
  name: 'Travel & food',
  description: 'Finding places, ordering and paying.',
  phrases: [
    phrase('frt-1', 'Where are the toilets?', 'Où sont les toilettes ?', ['where', 'are', 'the', 'toilets'],
      'Les toilettes is plural in France. Où has an accent to tell it from ou, "or".'),
    phrase('frt-2', 'I would like a coffee, please.', "Je voudrais un café, s'il vous plaît.", ['I', 'would like', 'a', 'coffee', 'if it', 'you', 'pleases'],
      'Je voudrais is the conditional of vouloir: the polite "I would like". Je veux, "I want", is blunt.'),
    phrase('frt-3', 'How much does that cost?', 'Combien ça coûte ?', ['how much', 'that', 'costs'],
      'Ça is the everyday word for "that" or "it". A more formal version is Combien coûte… ?'),
    phrase('frt-4', 'The bill, please.', "L'addition, s'il vous plaît.", ['the bill', 'if it', 'you', 'pleases'],
      "L'addition is the bill in a restaurant. La becomes l' before a vowel."),
    phrase('frt-5', 'I have a reservation.', "J'ai une réservation.", ['I have', 'a', 'reservation'],
      "J'ai is je + ai, from avoir. Réservation is feminine, so une."),
    phrase('frt-6', 'Where is the train station?', 'Où est la gare ?', ['where', 'is', 'the', 'station'],
      'La gare is a train station; a metro station is une station.'),
    phrase('frt-7', 'I need a taxi.', "J'ai besoin d'un taxi.", ['I have', 'need', 'of a', 'taxi'],
      "Avoir besoin de — \"to have need of\" — is how French says \"to need\". De + un becomes d'un."),
    phrase('frt-8', 'A table for two, please.', "Une table pour deux, s'il vous plaît.", ['a', 'table', 'for', 'two', 'if it', 'you', 'pleases'],
      'Table is feminine, so une. Pour is "for".'),
    phrase('frt-9', 'I am very hungry.', "J'ai très faim.", ['I have', 'very', 'hunger'],
      'French "has" hunger: avoir faim. Très means "very".'),
    phrase('frt-10', 'It is very good.', "C'est très bon.", ['it is', 'very', 'good'],
      "C'est is ce + est, \"it is\". Bon describes food that tastes good; bien describes how something is done."),
  ],
};

export const frenchCategories: Category[] = [basics, travel];

const w = (it: string, en: string): Word => ({ it, en });

/** Close words (real synonyms that fit) and opposites. */
export const frenchLexicon: Lexicon = {
  voudrais: { syn: [w('aimerais', 'would like')] },
  demain: { ant: [w('hier', 'yesterday')] },
  tout: { ant: [w('rien', 'nothing')] },
  beaucoup: { ant: [w('peu', 'little')] },
  bon: { ant: [w('mauvais', 'bad')] },
};
