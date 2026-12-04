import type { WordInfo } from '../types';
import { advancedInfo } from './wordinfo-advanced';

// Shorthand builders so each entry stays on one line.
const NM = 'noun; masculine singular';
const NF = 'noun; feminine singular';
const NMP = 'noun; masculine plural';
const NFP = 'noun; feminine plural';
const ADV = 'adverb; never changes its ending';
const PREP = 'preposition; links words, never changes';
const NUM = 'number; never changes its ending';
const NAME = 'proper name; a place or person';
const adj = (detail: string) => `adjective; ${detail}`;
const AMS = adj('masculine singular — matches the noun it describes');
const AFS = adj('feminine singular — matches the noun it describes');
const AE = adj('ends in -e: same for masculine and feminine');
/** verb(infinitive, meaning, tense, who) */
const v = (inf: string, en: string, tense: string, who: string) => `verb; ${inf} (${en}) — ${tense}, ${who}`;
const inf = (en: string) => `verb; infinitive (the dictionary form: ${en})`;
const pp = (infinitive: string, en: string, extra = '') =>
  `verb; past participle of ${infinitive} (${en})${extra ? ` — ${extra}` : ''}`;
const PRES = 'present tense';
const IMPF = 'imperfect tense';
const FUT = 'future tense';
const COND = 'conditional';
const IO = '"io" (I) form';
const TU = '"tu" (you, informal) form';
const LUI = '"lui/lei" (he/she/it) form';
const NOI = '"noi" (we) form';
const VOI = '"voi" (you all) form';
const LORO = '"loro" (they) form';
const FORMAL = 'formal "Lei" (you, polite) form';

/**
 * Part of speech and features for every word that appears in a phrase.
 * A key of the form "phraseId:word" describes the word in that phrase only.
 */
const raw: Record<string, string> = {
  // Articles and small words
  il: 'article; "the" — masculine singular',
  la: 'article; "the" — feminine singular',
  i: 'article; "the" — masculine plural',
  le: 'article; "the" — feminine plural',
  lo: 'pronoun; object "it" (masculine), placed before the verb',
  un: 'article; "a / an" — masculine',
  una: 'article; "a / an" — feminine',
  a: PREP + ' — "to / at / in" (used before cities and clock times)',
  di: PREP + ' — "of / from"',
  da: PREP + ' — "from / as"',
  in: PREP + ' — "in"',
  per: PREP + ' — "for"',
  con: PREP + ' — "with"',
  fino: 'preposition; fino a = "until / as far as"',
  dopo: 'preposition; "after" (also an adverb, "later")',
  al: 'preposition + article; a + il = "to the" (masculine singular)',
  alla: 'preposition + article; a + la = "to the" (feminine singular)',
  alle: 'preposition + article; a + le = "to the / at the" (feminine plural, used for clock times)',
  dei: 'preposition + article; di + i = "of the" (masculine plural)',
  dagli: 'preposition + article; da + gli = "from the" (masculine plural before a vowel or s+consonant)',
  e: 'conjunction; "and" (no accent — è with an accent is "is")',
  o: 'conjunction; "or"',
  non: 'adverb; makes the verb negative, always placed before it',
  che: 'question / exclamation word; "what", never changes',
  cosa: 'question word; "what" (literally the noun "thing", feminine)',
  come: 'question word; "how"',
  'pe-13:come': 'adverb; "as", used before a job or role',
  dove: 'question word; "where"',
  "dov'è": 'question word + verb; dove + è = "where is" (for one thing)',
  quanto: 'question word; "how much" (masculine singular)',
  quanti: 'question word; "how many" (masculine plural — agrees with the noun)',
  qual: 'question word; quale shortened before è — "which / what"',

  // Pronouns
  mi: 'pronoun; "me / to me / myself" — placed before the verb',
  ti: 'pronoun; "you / to you / yourself" (informal) — placed before the verb',
  si: 'pronoun; reflexive "himself / herself / themselves" — placed before the verb',
  ci: 'pronoun; "us / each other / ourselves" — placed before the verb',
  'co-3:ci': 'adverb; "there" — placed before the verb',
  me: 'pronoun; "me", the strong form used after a preposition',
  lei: 'pronoun; subject "she"',
  lui: 'pronoun; subject "he"',
  noi: 'pronoun; subject "we"',
  voi: 'pronoun; subject "you all"',
  loro: 'pronoun; subject "they"',
  tutti: 'pronoun; "everyone" (masculine plural of tutto)',
  tutto: 'pronoun / adjective; "everything / all" (masculine singular)',
  questo: 'demonstrative; "this" — masculine singular',
  questa: 'demonstrative; "this" — feminine singular',
  mio: 'possessive; "my" — masculine singular',
  mia: 'possessive; "my" — feminine singular',
  miei: 'possessive; "my" — masculine plural',
  mie: 'possessive; "my" — feminine plural',
  tuo: 'possessive; "your" (informal) — masculine singular',
  tua: 'possessive; "your" (informal) — feminine singular',

  // Essere, avere and other everyday verbs
  è: v('essere', 'to be', PRES, LUI),
  sono: v('essere', 'to be', PRES, 'the "io" (I) and "loro" (they) forms are identical'),
  'pp-6:sono': v('essere', 'to be', PRES, IO + ', here the helper for the past tense'),
  sei: v('essere', 'to be', PRES, TU),
  siamo: v('essere', 'to be', PRES, NOI),
  'pp-2:siamo': v('essere', 'to be', PRES, NOI + ', here the helper for the past tense'),
  era: v('essere', 'to be', IMPF, LUI + ' (irregular)'),
  sarà: v('essere', 'to be', FUT, LUI),
  sarebbe: v('essere', 'to be', COND, LUI),
  "c'è": 'verb; ci + è = "there is" (essere, present tense)',
  ho: v('avere', 'to have', PRES, IO),
  hai: v('avere', 'to have', PRES, TU),
  ha: v('avere', 'to have', PRES, LUI),
  abbiamo: v('avere', 'to have', PRES, NOI + ', here the helper for the past tense'),
  hanno: v('avere', 'to have', PRES, LORO + ', here the helper for the past tense'),
  avete: v('avere', 'to have', PRES, VOI),
  sto: v('stare', 'to be / stay', PRES, IO + ' — used with -ando / -endo for "I am doing"'),
  stai: v('stare', 'to be (feeling)', PRES, TU),
  sta: v('stare', 'to be (feeling)', PRES, LUI),
  va: v('andare', 'to go', PRES, LUI + ' (irregular)'),
  vado: v('andare', 'to go', PRES, IO + ' (irregular)'),
  vada: v('andare', 'to go', 'command (imperative)', FORMAL),
  vieni: v('venire', 'to come', PRES, TU + ' (irregular)'),
  vengo: v('venire', 'to come', PRES, IO + ' (irregular)'),
  fa: v('fare', 'to do / make', PRES, LUI + ' — used for weather'),
  fai: v('fare', 'to do / make', PRES, TU),
  faccio: v('fare', 'to do / make', PRES, IO + ' (irregular)'),
  facevi: v('fare', 'to do / make', IMPF, TU),
  farai: v('fare', 'to do / make', FUT, TU),
  faresti: v('fare', 'to do / make', COND, TU),
  fare: inf('to do / make'),
  posso: v('potere', 'can / to be able', PRES, IO),
  puoi: v('potere', 'can / to be able', PRES, TU),
  può: v('potere', 'can / to be able', PRES, FORMAL),
  potresti: v('potere', 'can / to be able', COND, TU),
  voglio: v('volere', 'to want', PRES, IO),
  vuoi: v('volere', 'to want', PRES, TU),
  vorrei: v('volere', 'to want', COND, IO + ' — the polite "I would like"'),
  vorremmo: v('volere', 'to want', COND, NOI + ' (double m)'),
  devo: v('dovere', 'must / to have to', PRES, IO),
  dovresti: v('dovere', 'must / to have to', COND, TU + ' — "you should"'),
  so: v('sapere', 'to know', PRES, IO + ' (irregular)'),
  piace: v('piacere', 'to be pleasing', PRES, LUI + ' — the thing liked is the subject'),
  dispiace: v('dispiacere', 'to displease', PRES, LUI + ' — mi dispiace = "I am sorry"'),

  // Present-tense verbs
  parte: v('partire', 'to leave', PRES, LUI),
  costa: v('costare', 'to cost', PRES, LUI),
  parli: v('parlare', 'to speak', PRES, TU),
  'ba-9:parli': v('parlare', 'to speak', 'command (imperative)', FORMAL),
  parlo: v('parlare', 'to speak', PRES, IO),
  chiami: v('chiamare', 'to call', PRES, TU),
  chiamo: v('chiamare', 'to call', PRES, IO),
  lavoro: NM + ' — "work / job"',
  'pe-13:lavoro': v('lavorare', 'to work', PRES, IO),
  lavora: v('lavorare', 'to work', PRES, LUI),
  abiti: v('abitare', 'to live (reside)', PRES, TU),
  abito: v('abitare', 'to live (reside)', PRES, IO),
  abita: v('abitare', 'to live (reside)', PRES, LUI),
  abitiamo: v('abitare', 'to live (reside)', PRES, NOI),
  mangio: v('mangiare', 'to eat', PRES, IO),
  mangi: v('mangiare', 'to eat', PRES, TU),
  consiglia: v('consigliare', 'to recommend', PRES, FORMAL),
  cerco: v('cercare', 'to look for', PRES, IO),
  chiudete: v('chiudere', 'to close', PRES, VOI),
  significa: v('significare', 'to mean', PRES, LUI),
  vediamo: v('vedere', 'to see', PRES, NOI),
  nevica: v('nevicare', 'to snow', PRES, 'used only in the "it" form'),
  alzo: v('alzarsi', 'to get up', PRES, IO + ' (reflexive, with mi)'),
  alzi: v('alzarsi', 'to get up', PRES, TU + ' (reflexive, with ti)'),
  cucina: NF + ' — "kitchen"',
  'fa-7:cucina': v('cucinare', 'to cook', PRES, LUI),
  sento: v('sentirsi', 'to feel', PRES, IO + ' (reflexive, with mi)'),
  guardo: v('guardare', 'to watch / look at', PRES, IO),
  dormono: v('dormire', 'to sleep', PRES, LORO),
  capite: v('capire', 'to understand', PRES, VOI),
  scrivo: v('scrivere', 'to write', PRES, IO),
  legge: v('leggere', 'to read', PRES, LUI),
  sveglio: v('svegliarsi', 'to wake up', PRES, IO + ' (reflexive, with mi)'),
  veste: v('vestirsi', 'to get dressed', PRES, LUI + ' (reflexive, with si)'),
  divertiamo: v('divertirsi', 'to enjoy oneself', PRES, NOI + ' (reflexive, with ci)'),
  riposano: v('riposarsi', 'to rest', PRES, LORO + ' (reflexive, with si)'),
  lavo: v('lavarsi', 'to wash oneself', PRES, IO + ' (reflexive, with mi)'),
  ricordi: v('ricordarsi', 'to remember', PRES, TU + ' (reflexive, with ti)'),

  // Commands
  scusa: v('scusare', 'to excuse', 'command (imperative)', TU),
  scusi: v('scusare', 'to excuse', 'command (imperative)', FORMAL),
  giri: v('girare', 'to turn', 'command (imperative)', FORMAL),
  prenda: v('prendere', 'to take', 'command (imperative)', FORMAL),

  // Other tenses
  giocavo: v('giocare', 'to play', IMPF, IO),
  pioveva: v('piovere', 'to rain', IMPF, 'used only in the "it" form'),
  andavamo: v('andare', 'to go', IMPF, NOI),
  abitavo: v('abitare', 'to live (reside)', IMPF, IO),
  parlavano: v('parlare', 'to speak', IMPF, LORO),
  andrò: v('andare', 'to go', FUT, IO + ' (short stem andr-)'),
  vedremo: v('vedere', 'to see', FUT, NOI + ' (one m)'),
  pioverà: v('piovere', 'to rain', FUT, 'used only in the "it" form'),
  chiamerai: v('chiamare', 'to call', FUT, TU),
  arriveranno: v('arrivare', 'to arrive', FUT, LORO),
  studierò: v('studiare', 'to study', FUT, IO),
  andrei: v('andare', 'to go', COND, IO),
  mangerei: v('mangiare', 'to eat', COND, IO),

  // Infinitives, participles and -ing forms
  aiutare: inf('to help'),
  conoscerti: 'verb; infinitive conoscere (to meet / know) with ti (you) attached',
  sedermi: 'verb; infinitive sedere (to sit) with mi (myself) attached',
  giocare: inf('to play'),
  vedere: inf('to see'),
  pagare: inf('to pay'),
  ripetere: inf('to repeat'),
  riposare: inf('to rest'),
  preoccupare: inf('to worry') + ' — used for a negative command to a friend',
  pulire: inf('to clean'),
  aprire: inf('to open'),
  dando: 'verb; gerund of dare (to give) — the "-ing" form, used after sto',
  "un'occhiata": "article + noun; un' (a, before a vowel) + occhiata (a look, a glance) — feminine singular",
  imparando: 'verb; gerund of imparare (to learn) — the "-ing" form, used after sto',
  guardando: 'verb; gerund of guardare (to look) — the "-ing" form, used after sto',
  perso: pp('perdere', 'to lose', 'irregular'),
  uscito: pp('uscire', 'to go out', 'masculine singular, agreeing with the subject because the helper is essere'),
  quando: 'conjunction; "when"',
  'im-2:sono': v('essere', 'to be', PRES, IO + ', here the helper for the past tense'),
  capito: pp('capire', 'to understand'),
  dormito: pp('dormire', 'to sleep'),
  mangiato: pp('mangiare', 'to eat', '-are verbs take -ato'),
  andati: pp('andare', 'to go', 'masculine plural, agreeing with the subject because the helper is essere'),
  visto: pp('vedere', 'to see', 'irregular'),
  arrivata: pp('arrivare', 'to arrive', 'feminine singular, agreeing with the subject because the helper is essere'),
  comprato: pp('comprare', 'to buy'),
  nato: pp('nascere', 'to be born', 'irregular; masculine singular, agreeing with the subject'),
  finito: pp('finire', 'to finish', '-ire verbs take -ito'),
  fatto: pp('fare', 'to do / make', 'irregular'),
  aperta: adj('feminine singular; really the past participle of aprire (to open)'),

  // Nouns
  stazione: NF, biglietto: NM, ora: NF + ' — "hour / time"', treno: NM, prenotazione: NF, passaporto: NM,
  "l'albergo": 'article + noun; l\' (the, before a vowel) + albergo — masculine singular',
  "l'ospedale": 'article + noun; l\' (the, before a vowel) + ospedale — masculine singular',
  "l'italiano": 'article + noun; l\' (the, before a vowel) + italiano — languages take the article',
  bisogno: NM + ' — used in avere bisogno di, "to need"', taxi: NM + ' (borrowed word, never changes)', volo: NM,
  ritardo: NM + ' — in ritardo = "late"', favore: NM + ' — per favore = "please"', bagno: NM, camera: NF, notti: NFP + ' (singular: notte)',
  piacere: NM + ' — "pleasure", said when meeting someone', giornata: NF + ' — the day as you live it', sera: NF, posto: NM,
  caffè: NM + ' (never changes in the plural)', anni: NMP + ' (singular: anno)', fratelli: NMP, sorelle: NFP, scacchi: NMP + ' — always plural',
  città: NF + ' (never changes in the plural)', cibo: NM, insegnante: 'noun; same for a man or a woman', tavolo: NM, menù: NM,
  pizza: NF, conto: NM, bicchiere: NM, vino: NM, carne: NF, noci: NFP + ' (singular: noce) — walnuts', acqua: NF, fame: NF + ' — used in avere fame, "to be hungry"',
  cornetto: NM, sinistra: NF + ' — a sinistra = "on / to the left"', destra: NF + ' — a destra = "on / to the right"', farmacia: NF, carta: NF,
  taglia: NF, museo: NM, supermercato: NM, parola: NF, aiuto: NM, sole: NM, montagna: NF, vento: NM, fine: 'noun; "end" — here masculine in fine settimana',
  settimana: NF, mattina: NF, ore: NFP + ' (singular: ora)', fratello: NM, sorella: NF, figli: NMP + ' (singular: figlio)', genitori: NMP,
  pensione: NF, amica: NF + ' (a male friend is amico)', famiglia: NF, nonna: NF, figlio: NM, mal: 'noun; male shortened — "ache"', testa: NF,
  medico: NM, paura: NF + ' — used in avere paura di, "to be afraid of"', cani: NMP + ' (singular: cane)', medicina: NF, appartamento: NM,
  colazione: NF, chiavi: NFP + ' (singular: chiave)', casa: NF, televisione: NF, finestra: NF, letto: NM, porta: NF, cena: NF, giorno: NM,
  pasta: NF, banca: NF, lezione: NF, lettera: NF, giornale: NM, mare: NM, film: NM + ' (borrowed word, never changes)', bambino: NM,
  calcio: NM, pranzo: NM, mani: NFP + ' (singular: la mano — feminine despite the -o)', stati: NMP, "po'": 'noun; poco shortened — un po\' = "a bit"',
  freddo: 'adjective / noun; "cold" — masculine singular', caldo: 'adjective / noun; "hot" — masculine singular', buio: 'adjective / noun; "dark" — masculine singular',

  // Names, days, months, numbers
  roma: NAME, marco: NAME, milano: NAME, uniti: adj('masculine plural, part of the name Stati Uniti'),
  lunedì: 'noun; day of the week — masculine, no capital letter', giugno: 'noun; month — masculine, no capital letter',
  "d'inverno": 'preposition + noun; di + inverno = "in winter"',
  due: NUM, tre: NUM, cinque: NUM, sette: NUM, otto: NUM, mille: 'number; "a thousand" — its plural is mila (duemila)',

  // Adjectives
  vicino: 'adjective / adverb; "near" — masculine singular', lontano: 'adjective / adverb; "far" — masculine singular',
  bella: AFS, bello: AMS, inglese: AE + ' — languages have no capital letter', italiano: 'noun / adjective; masculine singular — languages have no capital letter',
  piccola: AFS, preferito: AMS, margherita: 'noun used as an adjective; the name of the pizza, never changes', rosso: AMS,
  buono: AMS, buon: adj('buono shortened before a masculine noun'), bel: adj('bello shortened before a masculine noun'), allergico: AMS, naturale: AE, molta: adj('feminine singular — "much", agreeing with the noun'),
  troppa: adj('feminine singular — "too much", agreeing with the noun'), caro: AMS, grande: AE, gentile: AE, stanco: AMS, stanca: AFS,
  migliore: AE + '; "best / better"', numerosa: AFS, felice: AE, pronta: AFS, lunga: AFS, ogni: adj('"every" — never changes, always with a singular noun'),

  // Adverbs and greetings
  qui: ADV, oggi: ADV, spesso: ADV, molto: 'adverb; "very / a lot" — never changes before an adjective or after a verb',
  domani: ADV, adesso: ADV, davvero: ADV, sempre: ADV, dritto: ADV, troppo: ADV + ' — "too"', solo: ADV + ' — "only"', più: ADV + ' — "more"',
  presto: ADV + ' — "early / soon"', lentamente: 'adverb; lenta + -mente, like English "-ly"', velocemente: 'adverb; veloce + -mente, like English "-ly"',
  bene: ADV + ' — "well" (the adjective is buono)', male: ADV + ' — "badly" (the adjective is cattivo)', tardi: ADV, stasera: ADV + ' — questa sera in one word',
  stanotte: ADV + ' — questa notte in one word', ieri: ADV, volentieri: ADV, insieme: ADV,
  ciao: 'interjection; informal greeting, for hello and goodbye', grazie: 'interjection; "thanks"', buongiorno: 'interjection; the daytime greeting',
  buonanotte: 'interjection; said late at night, on parting or going to bed',
  'he-6:molto': adj('masculine singular — "much", agreeing with the noun'),
  'we-1:molto': adj('masculine singular — "much", agreeing with the noun'),
};

const parsed = new Map<string, WordInfo>(
  Object.entries({ ...raw, ...advancedInfo }).map(([key, text]) => {
    const [pos, ...rest] = text.split('; ');
    return [key, { pos, detail: rest.join('; ') || undefined }];
  }),
);

/** Grammar facts for a word, preferring an entry written for one phrase. */
export function wordInfo(phraseId: string, word: string): WordInfo | undefined {
  return parsed.get(`${phraseId}:${word}`) ?? parsed.get(word);
}
