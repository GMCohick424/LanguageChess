import { phrase, type Category, type Lexicon, type Word } from '../types';

// A first set of Spanish content: two subjects. Sentence builder, time trial and puzzles are Italian-only for now.

const basics: Category = {
  id: 'es-basics',
  name: 'Greetings & basics',
  description: 'Saying hello, introducing yourself, asking for help.',
  icon: '👋',
  phrases: [
    phrase('esb-1', 'Hello, how are you?', 'Hola, ¿cómo estás?', ['hello', 'how', 'are you'],
      'Estás is the informal "you are" from estar, the verb used for how someone feels. Questions open with ¿ and close with ?.'),
    phrase('esb-2', 'It is a pleasure to meet you.', 'Es un placer conocerte.', ['it is', 'a', 'pleasure', 'to meet you'],
      'Conocerte is conocer (to meet, to know) with te (you) attached. To someone you address formally: conocerlo for a man, conocerla for a woman (conocerle is also used).'),
    phrase('esb-3', 'My name is Ana.', 'Me llamo Ana.', ['myself', 'I call', 'Ana'],
      'Literally "I call myself Ana". Llamarse is reflexive, so it needs me.'),
    phrase('esb-4', 'Where are you from?', '¿De dónde eres?', ['from', 'where', 'are you'],
      'Eres is from ser, the verb for origin and identity. Answer with Soy de + place.'),
    phrase('esb-5', 'I do not understand the question.', 'No entiendo la pregunta.', ['not', 'I understand', 'the', 'question'],
      'No goes straight before the verb. Entender changes its stem: entiendo, entiendes, but entendemos.'),
    phrase('esb-6', 'Can you repeat, please?', '¿Puedes repetir, por favor?', ['can you', 'repeat', 'for', 'favor'],
      'Puedes is the informal "you can"; the formal form is puede. A second verb stays in the infinitive.'),
    phrase('esb-7', 'Thank you very much for everything.', 'Muchas gracias por todo.', ['many', 'thanks', 'for', 'everything'],
      'Gracias is feminine plural, so muchas agrees with it. Por is used for the reason you are thankful.'),
    phrase('esb-8', 'See you tomorrow.', 'Nos vemos mañana.', ['each other', 'we see', 'tomorrow'],
      'Literally "we see each other tomorrow". Mañana means both "tomorrow" and "morning".'),
    phrase('esb-9', 'I am learning Spanish.', 'Estoy aprendiendo español.', ['I am', 'learning', 'Spanish'],
      'Estar + a verb ending in -ando or -iendo is "to be doing" right now. Languages are not capitalised.'),
    phrase('esb-10', 'Do you speak English or Spanish?', '¿Hablas inglés o español?', ['do you speak', 'English', 'or', 'Spanish'],
      'No word for "do" is needed: hablas alone means "do you speak". O means "or".'),
  ],
};

const travel: Category = {
  id: 'es-travel',
  name: 'Travel & food',
  description: 'Finding places, ordering and paying.',
  icon: '🧳',
  phrases: [
    phrase('est-1', 'Where is the bathroom?', '¿Dónde está el baño?', ['where', 'is', 'the', 'bathroom'],
      'Location uses estar, not ser: ¿Dónde está…? Dónde carries an accent in questions.'),
    phrase('est-2', 'I would like a coffee, please.', 'Quisiera un café, por favor.', ['I would like', 'a', 'coffee', 'for', 'favor'],
      'Quisiera is a polite form of querer (to want), softer than quiero.'),
    phrase('est-3', 'How much does this cost?', '¿Cuánto cuesta esto?', ['how much', 'costs', 'this'],
      'Costar changes its stem: cuesta. For several things, ¿Cuánto cuestan?'),
    phrase('est-4', 'The bill, please.', 'La cuenta, por favor.', ['the', 'bill', 'for', 'favor'],
      'La cuenta is the bill in a restaurant. Por favor is the fixed phrase for "please".'),
    phrase('est-5', 'I have a reservation.', 'Tengo una reserva.', ['I have', 'a', 'reservation'],
      'Tengo is the irregular "I have" from tener. Reserva is the usual word in Spain; reservación is common in Latin America.'),
    phrase('est-6', 'Where is the train station?', '¿Dónde está la estación de tren?', ['where', 'is', 'the', 'station', 'of', 'train'],
      'Spanish says "station of train": the describing noun follows with de.'),
    phrase('est-7', 'I need a taxi now.', 'Necesito un taxi ahora.', ['I need', 'a', 'taxi', 'now'],
      'Necesitar normally takes its object directly, with no preposition.'),
    phrase('est-8', 'A table for two, please.', 'Una mesa para dos, por favor.', ['a', 'table', 'for', 'two', 'for', 'favor'],
      'Two words for "for": para for who something is intended for, por in por favor.'),
    phrase('est-9', 'I am very hungry.', 'Tengo mucha hambre.', ['I have', 'much', 'hunger'],
      'Spanish "has" hunger: tener hambre. Hambre is feminine, so mucha — although it takes el in the singular: el hambre.'),
    phrase('est-10', 'The food is very good.', 'La comida está muy buena.', ['the', 'food', 'is', 'very', 'good'],
      'Estar with buena describes how this food tastes right now. Muy means "very" and never changes.'),
  ],
};

export const spanishCategories: Category[] = [basics, travel];

const w = (it: string, en: string): Word => ({ it, en });

/** Close words (real synonyms that fit) and opposites. */
export const spanishLexicon: Lexicon = {
  entiendo: { syn: [w('comprendo', 'I understand')] },
  cuesta: { syn: [w('vale', 'is worth / costs')] },
  reserva: { syn: [w('reservación', 'reservation (Latin America)')] },
  quisiera: { syn: [w('querría', 'I would like')] },
  mañana: { ant: [w('ayer', 'yesterday')] },
  todo: { ant: [w('nada', 'nothing')] },
  mucha: { ant: [w('poca', 'little')] },
  muchas: { ant: [w('pocas', 'few')] },
  buena: { ant: [w('mala', 'bad')] },
  aprendiendo: { ant: [w('enseñando', 'teaching')] },
  ahora: { ant: [w('después', 'later')] },
};
