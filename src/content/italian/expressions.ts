import type { Expression } from '../types';

/*
 * Words that only make sense together. Asked on its own, piace is "is pleasing"; inside
 * mi piace it is simply "I like". When a word question lands on a word in one of these, the
 * question is about the whole expression.
 *
 * `words` must match the sentence's words exactly, in order and side by side.
 */
export const italianExpressions: Expression[] = [
  { words: ['mi', 'piace'], en: 'I like' },
  { words: ['ti', 'piace'], en: 'you like' },
  { words: ['mi', 'chiamo'], en: 'my name is' },
  { words: ['ti', 'chiami'], en: 'your name is' },
  { words: ['mi', 'dispiace'], en: 'I am sorry' },
  { words: ['mi', 'sento'], en: 'I feel' },
  { words: ['mi', 'alzo'], en: 'I get up' },
  { words: ['ci', 'vediamo'], en: 'see you' },
  { words: ['ho', 'bisogno', 'di'], en: 'I need' },
  { words: ['ho', 'paura'], en: 'I am afraid' },
  { words: ['ho', 'mal', 'di'], en: 'my … hurts' },
  { words: ['voglio', 'bene'], en: 'I love (family and friends)' },
  { words: ['faccio', 'colazione'], en: 'I have breakfast' },
  { words: ['per', 'favore'], en: 'please' },
  { words: ['grazie', 'mille'], en: 'thanks a lot' },
  { words: ['in', 'ritardo'], en: 'late' },
  { words: ['in', 'pensione'], en: 'retired' },
  { words: ['fine', 'settimana'], en: 'weekend' },
  { words: ['a', 'presto'], en: 'see you soon' },
  { words: ['a', 'destra'], en: 'on / to the right' },
  { words: ['a', 'sinistra'], en: 'on / to the left' },
  { words: ['a', 'letto'], en: 'to bed / in bed' },
  { words: ['sempre', 'dritto'], en: 'straight ahead' },
  { words: ['che', 'ore', 'sono'], en: 'what time is it' },
  { words: ['a', 'che', 'ora'], en: 'at what time' },
  { words: ['quanti', 'anni'], en: 'how old' },
  { words: ['di', 'dove'], en: 'where … from' },
  { words: ['fa', 'molto', 'caldo'], en: 'it is very hot' },
];
