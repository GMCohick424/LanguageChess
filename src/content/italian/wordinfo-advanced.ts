/**
 * Grammar facts for the words of the later-level subjects (content/italian/advanced.ts).
 * Same format as wordinfo.ts: "part of speech; detail". A key "phraseId:word" describes the word
 * in that phrase only, for words that do a different job there than in the earlier subjects.
 */
const NM = 'noun; masculine singular';
const NF = 'noun; feminine singular';
const NMP = 'noun; masculine plural';
const NFP = 'noun; feminine plural';
const ADV = 'adverb; never changes its ending';
const PREP = 'preposition; links words, never changes';
const AMS = 'adjective; masculine singular — matches the noun it describes';
const AFS = 'adjective; feminine singular — matches the noun it describes';
const AE = 'adjective; ends in -e: same for masculine and feminine';
const v = (inf: string, en: string, form: string) => `verb; ${inf} (${en}) — ${form}`;
const inf = (en: string) => `verb; infinitive (the dictionary form: ${en})`;
const pp = (infinitive: string, en: string, extra = '') =>
  `verb; past participle of ${infinitive} (${en})${extra ? ` — ${extra}` : ''}`;
const ger = (infinitive: string, en: string) => `verb; gerund of ${infinitive} (${en}) — never changes`;
const order = (parts: string, en: string) => `verb + pronoun; ${parts} — an informal order, "${en}", written as one word`;
const PRES = 'present tense';
const IO = '"io" (I) form';
const TU = '"tu" (you, informal) form';
const LUI = '"lui/lei" (he/she/it) form';
const NOI = '"noi" (we) form';
const LORO = '"loro" (they) form';
const SUBJ = 'present subjunctive';
const SUBJ_IMPF = 'imperfect subjunctive';
const REMOTO = 'passato remoto (historic past)';
const CONJ_THAT = 'conjunction; "that" — joins two clauses and is never left out';
const REL = 'relative pronoun; "who / which / that" — never changes';
const SI = 'pronoun; impersonal si — "one / people / you in general", with a verb in the he/she form';
const HELPER_E = 'helper for a compound tense (this verb takes essere)';

/** The same entry for one word in several phrases. */
const each = (ids: string[], word: string, text: string) => Object.fromEntries(ids.map((id) => [`${id}:${word}`, text]));

export const advancedInfo: Record<string, string> = {
  // Small words
  ne: 'pronoun; "of it / of them / about it" — replaces di + something already mentioned',
  gli: 'pronoun; indirect "to him" (in everyday Italian also "to them") — placed before the verb',
  'ca-5:gli': 'article; "the" — masculine plural before a vowel, s + consonant or z',
  'ind-2:le': 'pronoun; indirect "to her" — placed before the verb',
  ...each(['frm-1', 'frm-3', 'frm-4'], 'le', 'pronoun; indirect "to you", formal — written Le with a capital in letters'),
  'frm-6:la': 'pronoun; direct "you", formal — written La with a capital in letters',
  'tec-6:lo': 'article; "the" — masculine singular before s + consonant or z',
  'se-5:lo': 'pronoun; direct "him / it" (masculine), placed before the verb',
  ...each(['si-1', 'si-2', 'si-3', 'si-5', 'si-6', 'ger-3'], 'si', SI),
  'si-4:si': 'pronoun; passive si — with a plural thing the verb is plural: "are sold"',
  ...each(['cb-3', 'cb-5'], 'me', 'pronoun; mi becomes me before lo, la, li, le and ne'),
  'cb-1:te': 'pronoun; ti becomes te before lo, la, li, le and ne',
  te: 'pronoun; "you", the strong form used after a preposition',
  ce: 'pronoun; ci becomes ce before lo, la, li, le and ne',
  glielo: 'pronoun; gli or le + lo = "it to him / it to her", always one word',
  io: 'pronoun; "I" — only said for emphasis, since the verb ending already shows it',
  tu: 'pronoun; "you" (informal) — said aloud with the subjunctive, where the endings are identical',
  se: 'conjunction; "if" (also "whether" when reporting a question)',
  ma: 'conjunction; "but"',
  benché: 'conjunction; "although" — always followed by the subjunctive',
  magari: 'interjection; "if only" with the imperfect subjunctive (elsewhere "maybe")',
  pur: 'conjunction; pure shortened — pur + gerund = "even though"',
  chi: 'pronoun; "whoever / the person who" — takes a singular verb (also the question word "who")',
  cui: 'relative pronoun; replaces che after a preposition: di cui, in cui, con cui',
  quello: 'pronoun; "that" — quello che = "that which / what"',
  quel: 'pronoun; quello shortened — quel che = "that which / what"',
  quali: 'question word; "which / what", plural',
  niente: 'pronoun; "nothing" — used together with non',
  mai: 'adverb; "never" or "ever" — non … mai and mai on its own are "never"; in a question (sei mai stato…?) it is "ever"',
  già: ADV + ' — "already", placed between the helper and the participle',
  meno: ADV + ' — "less"',
  meglio: ADV + ' — "better" (the adjective is migliore)',
  abbastanza: ADV + ' — "enough"',
  via: ADV + ' — "away"',
  piano: ADV + ' — "slowly / quietly"',
  senza: PREP + ' — "without"; followed by an infinitive where English uses -ing',
  tra: PREP + ' — "between / among" (also "in" for time ahead)',
  secondo: 'preposition; "according to" — secondo me = "in my opinion"',
  del: 'preposition + article; di + il = "of the" (masculine singular) — also "than the" in a comparison',
  della: 'preposition + article; di + la = "of the" (feminine singular)',
  nel: 'preposition + article; in + il = "in the" (masculine singular)',
  dal: 'preposition + article; da + il = "from the / by the" (masculine singular)',
  "d'accordo": 'set phrase; di + accordo = "in agreement" — essere d\'accordo = to agree',
  ...each(['cmp-1', 'cmp-6'], 'di', PREP + ' — "than" in a comparison'),
  'ds-5:di': PREP + ' — di + infinitive reports an order: "to wait"',
  'cmp-3:come': 'adverb; "as / like" in a comparison',
  'job-2:da': PREP + ' — "for / since": present tense + da for something still going on',
  ...each(['pa-1'], 'da', PREP + ' — "by", naming who did it in a passive sentence'),
  'pv-1:che': 'conjunction; "than" — used instead of di when two adverbs or adjectives are compared',
  ...each(['rel-1', 'rel-2', 'rel-6', 'pv-5'], 'che', REL),
  ...each(
    ['cp-5', 'fan-4', 'cg-1', 'cg-2', 'cg-3', 'cg-4', 'cg-5', 'cgp-1', 'cgp-2', 'cgp-3', 'cgp-4', 'cgp-5', 'cgp-6', 'tp-5',
      'ds-1', 'ds-2', 'ds-4', 'ci-1', 'ci-2', 'ci-4', 'ci-5', 'ci-6'],
    'che', CONJ_THAT,
  ),

  // Words joined to their article
  "l'amico": 'article + noun; l\' + amico — "the friend", masculine singular',
  "l'esame": 'article + noun; l\' + esame — "the exam", masculine singular',
  "l'insegnante": 'article + noun; l\' + insegnante — "the teacher", masculine or feminine',
  "l'ambiente": 'article + noun; l\' + ambiente — "the environment", masculine singular',
  "l'aria": 'article + noun; l\' + aria — "the air", feminine singular',
  "l'appetito": 'article + noun; l\' + appetito — "the appetite", masculine singular',
  "l'anno": 'article + noun; l\' + anno — "the year", masculine singular',
  "l'attenzione": 'article + noun; l\' + attenzione — "the attention", feminine singular',
  "l'ho": 'pronoun + verb; la + ho — "her I have": la drops its vowel before ho',

  // Nouns
  libro: NM, ristorante: NM, telefono: NM, pacco: NM, tempo: NM + ' — "time" (also "weather")', colloquio: NM, ufficio: NM,
  curriculum: NM + ' — a Latin word, never changes', vetro: NM, clima: NM + ' — masculine although it ends in -a',
  reclamo: NM, riscaldamento: NM, errore: NM, rimborso: NM, responsabile: 'noun; masculine or feminine — the person in charge',
  schermo: NM, file: NM + ' — borrowed from English, never changes', governo: NM, lato: NM, mese: NM, mezzo: NM + ' — di mezzo = "in between"',
  oro: NM, nonno: NM, merito: NM + ' — in merito a = "regarding"', allegato: NM + ' — in allegato = "attached"', documento: NM,
  lupo: NM, occhio: NM, diavolo: NM, forte: NM + ' — the adjective "strong" used as a noun: a strong point',
  forza: NF + ' — punti di forza = "strengths"', penna: NF, ragazza: NF, verità: NF + ' — the accented ending never changes', macchina: NF, bicicletta: NF, ragione: NF + ' — avere ragione = to be right',
  musica: NF, connessione: NF, password: NF + ' — borrowed from English, never changes', applicazione: NF, notizia: NF, donna: NF,
  notte: NF, volta: NF + ' — "time" as an occasion', guerra: NF, primavera: NF, richiesta: NF, attesa: NF + ' — in attesa di = "waiting for"',
  risposta: NF, bocca: NF, pena: NF + ' — valere la pena = to be worth it', barba: NF,
  biglietti: NMP, studenti: NMP, capelli: NMP + ' — hair on the head is plural in Italian', punti: NMP, soldi: NMP + ' — "money" is plural in Italian',
  pesci: NMP, ladri: NMP, saluti: NMP, elezioni: NFP, catinelle: NFP + ' — a catinelle = "in bucketfuls"',
  italia: 'proper name; a country — takes in: in Italia', dante: 'proper name; Dante Alighieri, the poet',
  firenze: 'proper name; Florence — cities take a',
  ...each(['job-4', 'env-4', 'ger-2'], 'lavoro', NM),
  'job-2:lavoro': v('lavorare', 'to work', `${PRES}, ${IO}`),
  'nw-4:legge': NF + ' — "law" (the same spelling as "he reads")',
  'ger-5:letto': NM + ' — a letto = "to bed / in bed", with no article',

  // Adjectives
  interessante: AE, importante: AE, possibile: AE, lungo: AMS, pieno: AMS, contento: AMS, rotto: AMS + ' — also the past participle of rompere (to break)',
  prossimo: AMS + ' — "next"', sano: AMS, grato: AMS, alta: AFS, italiana: AFS, inquinata: AFS, sporca: AFS, lenta: AFS, nuova: AFS, prima: AFS + ' — "first"',
  buonissimo: 'adjective; buono + -issimo = "very good" — masculine singular', 
  cordiali: 'adjective; plural of cordiale', suoi: 'possessive; "his / her / your (formal)" — masculine plural', sua: 'possessive; "his / her / your (formal)" — feminine singular',

  // Verbs: present
  do: v('dare', 'to give', `${PRES}, ${IO} (irregular)`), presti: v('prestare', 'to lend', `${PRES}, ${TU}`), manda: v('mandare', 'to send', `${PRES}, ${LUI}`),
  parliamo: v('parlare', 'to speak', `${PRES}, ${NOI}`), restano: v('restare', 'to remain', `${PRES}, ${LORO}`), leggo: v('leggere', 'to read', `${PRES}, ${IO}`),
  studia: v('studiare', 'to study', `${PRES}, ${LUI}`), impara: v('imparare', 'to learn', `${PRES}, ${LUI}`), capisco: v('capire', 'to understand', `${PRES}, ${IO}`),
  dici: v('dire', 'to say', `${PRES}, ${TU} (irregular)`), piove: v('piovere', 'to rain', `${PRES} — weather verbs have only the "it" form`),
  resto: v('restare', 'to stay / remain', `${PRES}, ${IO}`), studi: v('studiare', 'to study', `${PRES}, ${TU}`), vedi: v('vedere', 'to see', `${PRES}, ${TU}`),
  dormo: v('dormire', 'to sleep', `${PRES}, ${IO}`), dorme: v('dormire', 'to sleep', `${PRES}, ${LUI}`), mangia: v('mangiare', 'to eat', `${PRES}, ${LUI}`),
  dice: v('dire', 'to say', `${PRES}, ${LUI} (irregular)`), parla: v('parlare', 'to speak', `${PRES}, ${LUI}`), vendono: v('vendere', 'to sell', `${PRES}, ${LORO}`),
  sa: v('sapere', 'to know', `${PRES}, ${LUI} (irregular)`), dobbiamo: v('dovere', 'to have to', `${PRES}, ${NOI} (irregular)`), riciclo: v('riciclare', 'to recycle', `${PRES}, ${IO}`),
  sprechiamo: v('sprecare', 'to waste', `${PRES}, ${NOI} — the h keeps the hard c`), funziona: v('funzionare', 'to work (of a machine)', `${PRES}, ${LUI}`),
  penso: v('pensare', 'to think', `${PRES}, ${IO}`), spero: v('sperare', 'to hope', `${PRES}, ${IO}`), credo: v('credere', 'to believe', `${PRES}, ${IO}`),
  esco: v('uscire', 'to go out', `${PRES}, ${IO} (irregular)`), dico: v('dire', 'to say', `${PRES}, ${IO} (irregular)`), imparo: v('imparare', 'to learn', `${PRES}, ${IO}`),
  piglia: v('pigliare', 'to catch / take, informal', `${PRES}, ${LUI}`), luccica: v('luccicare', 'to glitter', `${PRES}, ${LUI}`),
  vien: v('venire', 'to come', `${PRES}, ${LUI} — viene shortened, as in proverbs`), viene: v('venire', 'to come', `${PRES}, ${LUI} — with a participle it forms a passive`),
  trova: v('trovare', 'to find', `${PRES}, formal "Lei" form`), ringrazio: v('ringraziare', 'to thank', `${PRES}, ${IO}`), vale: v('valere', 'to be worth', `${PRES}, ${LUI}`),
  porgo: v('porgere', 'to offer / hand', `${PRES}, ${IO} — a formal word used in letters`), importa: v('importare', 'to matter', `${PRES}, ${LUI}`),
  lascia: v('lasciare', 'to let / leave', 'an informal order'), dai: v('dare', 'to give', 'an informal order, used as "come on!"'),
  'cg-4:studi': v('studiare', 'to study', `${SUBJ}, ${TU} — the same spelling as the present`),
  'ca-5:fa': v('fare', 'to make', `${PRES}, ${LUI} — fare + infinitive = to make someone do something`),
  'pa-4:va': v('andare', 'to go', `${PRES}, ${LUI} — andare + participle = "must be"`),
  'col-1:va': v('andare', 'to go', `${PRES}, ${LUI} — mi va = "I feel like it"`),

  // Verbs: imperfect, future, conditional
  stavo: v('stare', 'to be (feeling)', 'imperfect tense, ' + IO), avevo: v('avere', 'to have', 'imperfect tense, ' + IO + ' — helper for the trapassato'),
  aveva: v('avere', 'to have', 'imperfect tense, ' + LUI + ' — helper for the trapassato'), avevamo: v('avere', 'to have', 'imperfect tense, ' + NOI + ' — helper for the trapassato'),
  erano: v('essere', 'to be', 'imperfect tense, ' + LORO + ' — helper for the trapassato'), volevo: v('volere', 'to want', 'imperfect tense, ' + IO),
  pensavo: v('pensare', 'to think', 'imperfect tense, ' + IO), sembrava: v('sembrare', 'to seem', 'imperfect tense, ' + LUI), sapevo: v('sapere', 'to know', 'imperfect tense, ' + IO),
  passerai: v('passare', 'to pass', 'future tense, ' + TU), avremo: v('avere', 'to have', 'future tense, ' + NOI + ' (one m; avremmo is the conditional)'),
  verremo: v('venire', 'to come', 'future tense, ' + NOI + ' (irregular)'), avrò: v('avere', 'to have', 'future tense, ' + IO), chiamerò: v('chiamare', 'to call', 'future tense, ' + IO),
  avrà: v('avere', 'to have', 'future tense, ' + LUI), usciremo: v('uscire', 'to go out', 'future tense, ' + NOI), avranno: v('avere', 'to have', 'future tense, ' + LORO),
  sarei: v('essere', 'to be', 'conditional, ' + IO), avresti: v('avere', 'to have', 'conditional, ' + TU), avrebbe: v('avere', 'to have', 'conditional, ' + LUI),
  avremmo: v('avere', 'to have', 'conditional, ' + NOI + ' (double m)'), avrei: v('avere', 'to have', 'conditional, ' + IO), potrebbe: v('potere', 'to be able', 'conditional, formal "Lei" form'),
  sarebbero: v('essere', 'to be', 'conditional, ' + LORO), comprerei: v('comprare', 'to buy', 'conditional, ' + IO), aiuteremmo: v('aiutare', 'to help', 'conditional, ' + NOI),
  saremmo: v('essere', 'to be', 'conditional, ' + NOI),

  // Verbs: subjunctive
  abbia: v('avere', 'to have', `${SUBJ} — io, tu and lui/lei share this form`), sia: v('essere', 'to be', `${SUBJ} — io, tu and lui/lei share this form`),
  stia: v('stare', 'to be (feeling)', `${SUBJ} — io, tu and lui/lei share this form`), venga: v('venire', 'to come', `${SUBJ} — io, tu and lui/lei share this form`),
  siano: v('essere', 'to be', `${SUBJ}, ${LORO}`), abbiano: v('avere', 'to have', `${SUBJ}, ${LORO}`),
  fossi: v('essere', 'to be', `${SUBJ_IMPF} — io and tu share this form`), avessi: v('avere', 'to have', `${SUBJ_IMPF} — io and tu share this form`),
  fosse: v('essere', 'to be', `${SUBJ_IMPF}, ${LUI}`), venisse: v('venire', 'to come', `${SUBJ_IMPF}, ${LUI}`), piovesse: v('piovere', 'to rain', `${SUBJ_IMPF}`),
  restassi: v('restare', 'to stay', `${SUBJ_IMPF} — io and tu share this form`), potessimo: v('potere', 'to be able', `${SUBJ_IMPF}, ${NOI}`),
  potesse: v('potere', 'to be able', `${SUBJ_IMPF}, formal "Lei" form`),

  // Verbs: passato remoto
  nacque: v('nascere', 'to be born', `${REMOTO}, ${LUI} (irregular)`), andò: v('andare', 'to go', `${REMOTO}, ${LUI}`), arrivarono: v('arrivare', 'to arrive', `${REMOTO}, ${LORO}`),
  vidi: v('vedere', 'to see', `${REMOTO}, ${IO} (irregular)`), disse: v('dire', 'to say', `${REMOTO}, ${LUI} (irregular)`), finì: v('finire', 'to finish', `${REMOTO}, ${LUI}`),

  // Verbs: infinitives
  fumare: inf('to smoke'), riparare: inf('to repair'), ridere: inf('to laugh'), parlare: inf('to speak'), leggere: inf('to read'), tagliare: inf('to cut'),
  chiamare: inf('to call'), restare: inf('to stay'), iniziare: inf('to start'), proteggere: inf('to protect'), mandare: inf('to send'), aspettare: inf('to wait'),
  caricare: inf('to charge / load'), rispondere: inf('to reply'), perdere: inf('to lose'), dire: 'verb; infinitive (to say) — with il it becomes a noun: "saying"',

  // Verbs: participles
  detto: pp('dire', 'to say', 'irregular'), parlato: pp('parlare', 'to speak'), dimenticato: pp('dimenticare', 'to forget'), andata: pp('andare', 'to go', 'feminine singular, agreeing with the subject'),
  andato: pp('andare', 'to go', 'takes essere, so it agrees with the subject'), venuto: pp('venire', 'to come', 'takes essere, so it agrees with the subject'),
  venuti: pp('venire', 'to come', 'masculine plural, agreeing with the subject'), dovuto: pp('dovere', 'to have to'), voluto: pp('volere', 'to want'),
  arrivato: pp('arrivare', 'to arrive', 'takes essere, so it agrees with the subject'), mandato: pp('mandare', 'to send'), partito: pp('partire', 'to leave', 'takes essere, so it agrees with the subject'),
  partita: pp('partire', 'to leave', 'feminine singular, agreeing with the subject'), usciti: pp('uscire', 'to go out', 'masculine plural, agreeing with the subject'),
  spiegato: pp('spiegare', 'to explain'), tornato: pp('tornare', 'to return', 'takes essere, so it agrees with the subject'),
  incontrata: pp('incontrare', 'to meet', 'feminine, agreeing with the pronoun la before the verb'), chiesto: pp('chiedere', 'to ask', 'irregular'),
  scaricato: pp('scaricare', 'to download'), annunciato: pp('annunciare', 'to announce'), studiato: pp('studiare', 'to study'), passato: pp('passare', 'to pass'),
  chiamato: pp('chiamare', 'to call'), piovuto: pp('piovere', 'to rain'), stato: pp('essere', 'to be', 'used to build the passive in the past'),
  stata: pp('essere', 'to be', 'feminine singular, agreeing with the subject'), 'pa-6:stati': pp('essere', 'to be', 'masculine plural, agreeing with the subject'),
  scritto: pp('scrivere', 'to write', 'irregular'), costruita: pp('costruire', 'to build', 'feminine singular, agreeing with the subject'),
  spedita: pp('spedire', 'to send', 'feminine singular, agreeing with the subject'), pagato: pp('pagare', 'to pay'), aperto: pp('aprire', 'to open', 'irregular'),
  arrestati: pp('arrestare', 'to arrest', 'masculine plural, agreeing with the subject'), 'nw-1:letto': pp('leggere', 'to read', 'irregular'),

  // Verbs: gerunds
  cambiando: ger('cambiare', 'to change'), ascoltando: ger('ascoltare', 'to listen to'), avendo: ger('avere', 'to have') + '; avendo + participle = "having done"',
  sbagliando: ger('sbagliare', 'to make a mistake'), andando: ger('andare', 'to go'), essendo: ger('essere', 'to be'), mangiando: ger('mangiare', 'to eat'),
  sapendolo: 'verb + pronoun; sapendo (gerund of sapere, to know) + lo — "knowing it", written as one word',

  // Orders with a pronoun attached
  chiamami: order('chiama + mi', 'call me'), dimmi: order("di' (dire) + mi, with the m doubled", 'tell me'), dammi: order("da' (dare) + mi, with the m doubled", 'give me'),
  chiamalo: order('chiama + lo', 'call him'), dirle: 'verb + pronoun; dire + le — non + infinitive is the negative order: "do not tell her"',
  aspettami: order('aspetta + mi', 'wait for me'), siediti: order('siedi (sedersi) + ti', 'sit down'), fammi: order("fa' (fare) + mi, with the m doubled", 'let me'),
  lascialo: order('lascia + lo', 'let him'), dammelo: order("da' (dare) + me + lo, with the m doubled", 'give it to me'),
  sbrigati: order('sbriga (sbrigarsi) + ti', 'hurry up'), mandarmi: 'verb + pronoun; mandare + mi — "to send me": the infinitive drops its final e',

  // Words that do a different job here than their general entry says
  'ind-2:telefono': v('telefonare', 'to phone', `${PRES}, ${IO}`),
  'se-4:aiuto': v('aiutare', 'to help', `${PRES}, ${IO}`),
  'col-4:la': 'pronoun; "it" — a fixed part of farcela (to manage), not the article',
  'col-4:ce': 'pronoun; ci becomes ce before la — a fixed part of farcela, with no meaning of its own',
  'cb-5:ne': 'pronoun; "away / from here" — a fixed part of andarsene (to go away)',
  'si-5:può': v('potere', 'to be able', `${PRES}, ${LUI} — non si può = "one cannot"`),
  'env-3:sta': v('stare', 'to be', `${PRES}, ${LUI} — stare + gerund = "is doing"`),
  'job-5:quando': 'question word; "when"',
  'env-4:in': PREP + ' — "by" with a means of transport: in bicicletta, in treno',
  'idi-6:a': PREP + ' — a catinelle = "by the basinful"',
  'job-4:a': PREP + ' — a tempo pieno = "full-time"',
  'prm-3:di': PREP + ' — di notte = "at night"',
  ...each(['si-4', 'ip-5'], 'alla', 'preposition + article; a + la = "at the / to the" (feminine singular)'),
  'ind-5:ci': 'pronoun; indirect "to us" — placed before the verb',

  // Helpers seen in a new role
  ...each(['tp-1', 'ger-2', 'ger-5', 'ca-6', 'rel-4'], 'sono', v('essere', 'to be', `${PRES}, ${IO} — ${HELPER_E}`)),
  'tp-1:era': v('essere', 'to be', `imperfect tense, ${LUI} — helper for the trapassato`),
};
