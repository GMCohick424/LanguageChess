import { phrase, type Category, type Lexicon, type Word } from '../types';

const present: Category = {
  id: 'presente',
  group: 'grammar',
  name: 'Present tense',
  description: 'Presente: what happens now or regularly.',
  tip: 'Three endings never change, whatever the verb: io ends in -o, tu ends in -i, noi ends in -iamo. For the rest, -are verbs keep their a (parla, parlate, parlano) while -ere and -ire verbs use e (legge, dorme) and -ono for loro. Chant one verb aloud — parlo, parli, parla, parliamo, parlate, parlano — and every regular -are verb follows it.',
  phrases: [
    phrase('pr-1', 'I speak Italian every day.', 'Parlo italiano ogni giorno.', ['I speak', 'Italian', 'every', 'day'],
      'Parlo is parlare with -o for "I". The ending already says who, so io is left out.'),
    phrase('pr-2', 'You eat too much pasta.', 'Mangi troppa pasta.', ['you eat', 'too much', 'pasta'],
      'Mangi is the tu form: every tu form in the present ends in -i. Troppa agrees with pasta (feminine).'),
    phrase('pr-3', 'She works in a bank.', 'Lei lavora in banca.', ['she', 'works', 'in', 'bank'],
      'Lavora is the he/she form of an -are verb: it ends in -a. In banca needs no article.'),
    phrase('pr-4', 'We live in Milan.', 'Noi abitiamo a Milano.', ['we', 'live', 'in', 'Milan'],
      'Every noi form ends in -iamo. Use a (not in) before the name of a city.'),
    phrase('pr-5', 'They sleep until late.', 'Loro dormono fino a tardi.', ['they', 'sleep', 'until', 'to', 'late'],
      'Dormire is an -ire verb, so loro takes -ono (not -ano). Fino a means "until".'),
    phrase('pr-6', 'Do you all understand the lesson?', 'Voi capite la lezione?', ['you all', 'understand', 'the', 'lesson'],
      'Voi forms end in -ate, -ete or -ite, matching the verb family: capire → capite.'),
    phrase('pr-7', 'I write a long letter.', 'Scrivo una lettera lunga.', ['I write', 'a', 'letter', 'long'],
      'Scrivere → scrivo. The adjective follows the noun and agrees with it: lettera lunga.'),
    phrase('pr-8', 'He reads the newspaper.', 'Lui legge il giornale.', ['he', 'reads', 'the', 'newspaper'],
      'Leggere is an -ere verb, so he/she ends in -e: legge. Compare parla for an -are verb.'),
  ],
};

const past: Category = {
  id: 'passato',
  group: 'grammar',
  name: 'Past tense',
  description: 'Passato prossimo: finished events.',
  tip: 'Two parts: a helper (avere or essere) plus a past participle ending in -ato, -uto or -ito. Verbs with a direct object take avere — except reflexive verbs, which always take essere (mi sono lavato le mani). Picture a house: most verbs for going in, coming out, going up, coming down, arriving, leaving, staying, being born and dying there take essere (a few movement verbs, like camminare, take avere) — and with essere the participle agrees with the person (andato, andata, andati, andate).',
  phrases: [
    phrase('pp-1', 'Yesterday I ate a pizza.', 'Ieri ho mangiato una pizza.', ['yesterday', 'I have', 'eaten', 'a', 'pizza'],
      'Ho mangiato: helper avere + participle. Mangiare → mangiato (-are verbs take -ato).'),
    phrase('pp-2', 'We went to the sea.', 'Siamo andati al mare.', ['we are', 'gone', 'to the', 'sea'],
      'Andare is a movement verb, so the helper is essere, and the participle agrees: andati for a group.'),
    phrase('pp-3', 'Did you see the film?', 'Hai visto il film?', ['you have', 'seen', 'the', 'film'],
      'Visto is an irregular participle of vedere — worth learning by heart alongside fatto, detto, letto, scritto.'),
    phrase('pp-4', 'She arrived late.', 'Lei è arrivata tardi.', ['she', 'is', 'arrived', 'late'],
      'Arrivare takes essere, so the participle agrees with lei: arrivata. A man would be arrivato.'),
    phrase('pp-5', 'They bought a house.', 'Hanno comprato una casa.', ['they have', 'bought', 'a', 'house'],
      'With avere the participle does not change for who did it: hanno comprato, ho comprato.'),
    phrase('pp-6', 'I was born in June.', 'Sono nato a giugno.', ['I am', 'born', 'in', 'June'],
      'Nascere takes essere. A woman says Sono nata. Months are not capitalised and take a or in: a giugno, in giugno.'),
    phrase('pp-7', 'We finished the work.', 'Abbiamo finito il lavoro.', ['we have', 'finished', 'the', 'work'],
      'Finire → finito: -ire verbs take -ito. Here lavoro is the noun "work".'),
    phrase('pp-8', 'What did you do?', 'Che cosa hai fatto?', ['what', 'thing', 'you have', 'done'],
      'Fatto is the irregular participle of fare. Che cosa, cosa and che all mean "what".'),
  ],
};

const imperfect: Category = {
  id: 'imperfetto',
  group: 'grammar',
  name: 'Imperfect',
  description: 'Imperfetto: used to, was doing, how things were.',
  tip: 'Look for the V. Drop -re from the infinitive and add -vo, -vi, -va, -vamo, -vate, -vano: parlare → parlavo, vedere → vedevo, dormire → dormivo. It is the most regular tense in Italian. Use it for the background (weather, age, habits, what was going on) and the passato prossimo for the single event that happened. Essere is the main rebel: ero, eri, era.',
  phrases: [
    phrase('im-1', 'As a child I used to play football.', 'Da bambino giocavo a calcio.', ['as', 'child', 'I used to play', 'at', 'football'],
      'Giocavo: giocare minus -re, plus -vo. Da bambino means "as a child" — a classic imperfect trigger.'),
    phrase('im-2', 'It was raining when I went out.', 'Pioveva quando sono uscito.', ['it was raining', 'when', 'I am', 'gone out'],
      'The imperfect sets the scene (pioveva) and the passato prossimo gives the event that happened in it (sono uscito). A woman says sono uscita.'),
    phrase('im-3', 'We always used to go to the sea.', 'Andavamo sempre al mare.', ['we used to go', 'always', 'to the', 'sea'],
      'Sempre (always) signals a habit, so imperfect. Andare → andavamo; compare siamo andati for one trip.'),
    phrase('im-4', 'She was very tired.', 'Lei era molto stanca.', ['she', 'was', 'very', 'tired'],
      'Era is the imperfect of essere, the most irregular one: ero, eri, era, eravamo, eravate, erano. Fare, dire and bere also change their stem (facevo, dicevo, bevevo).'),
    phrase('im-5', 'I used to live in Rome.', 'Abitavo a Roma.', ['I used to live', 'in', 'Rome'],
      'Abitavo covers "I lived", "I used to live" and "I was living". English has three ways; Italian has one.'),
    phrase('im-6', 'They used to talk for hours.', 'Parlavano per ore.', ['they used to talk', 'for', 'hours'],
      'On its own the imperfect reads as a habit: they used to. The loro form ends in -vano.'),
    phrase('im-7', 'The house was big.', 'La casa era grande.', ['the', 'house', 'was', 'big'],
      'Descriptions in the past take the imperfect. Grande is the same for masculine and feminine.'),
    phrase('im-8', 'What were you doing?', 'Che cosa facevi?', ['what', 'thing', 'were you doing'],
      'Fare builds its imperfect on fac-: facevo, facevi, faceva. The -vi ending is tu.'),
  ],
};

const future: Category = {
  id: 'futuro',
  group: 'grammar',
  name: 'Future',
  description: 'Futuro: what will happen.',
  tip: 'Keep the whole infinitive, drop the final -e, and add -ò, -ai, -à, -emo, -ete, -anno. Those endings are just the present of avere with an accent: ho, hai, ha → -ò, -ai, -à. One catch: -are verbs swap a for e (parlare → parlerò, not parlarò). Short stems to memorise: andrò, sarò, farò, avrò, vedrò, potrò.',
  phrases: [
    phrase('fu-1', 'Tomorrow I will go to Rome.', 'Domani andrò a Roma.', ['tomorrow', 'I will go', 'to', 'Rome'],
      'Andrò is andare with a shortened stem (andr-) plus -ò. The accent is stressed: an-DRÒ.'),
    phrase('fu-2', 'We will see each other soon.', 'Ci vedremo presto.', ['each other', 'we will see', 'soon'],
      'Vedremo has one m. With two — vedremmo — it becomes the conditional, "we would see".'),
    phrase('fu-3', 'It will rain this evening.', 'Pioverà questa sera.', ['it will rain', 'this', 'evening'],
      'Piovere → pioverà. The he/she/it form always ends in an accented -à.'),
    phrase('fu-4', 'Will you call me later?', 'Mi chiamerai più tardi?', ['me', 'you will call', 'more', 'late'],
      'Chiamare → chiamerai: the a of -are becomes e. Più tardi is "later", literally "more late".'),
    phrase('fu-5', 'They will arrive on Monday morning.', 'Arriveranno lunedì mattina.', ['they will arrive', 'Monday', 'morning'],
      'The loro form ends in -anno, like hanno. Days of the week take no "on" and no capital.'),
    phrase('fu-6', 'I will study a lot tomorrow.', 'Studierò molto domani.', ['I will study', 'a lot', 'tomorrow'],
      'Studiare → studierò. Italians often use the plain present for near plans too: Domani studio.'),
    phrase('fu-7', 'She will be happy.', 'Lei sarà felice.', ['she', 'will be', 'happy'],
      'Essere has the stem sar-: sarò, sarai, sarà. Felice is the same for masculine and feminine.'),
    phrase('fu-8', 'What will you do?', 'Che cosa farai?', ['what', 'thing', 'will you do'],
      'Fare keeps its a: farò, farai, farà. The -ai ending is tu, like hai.'),
  ],
};

const conditional: Category = {
  id: 'condizionale',
  group: 'grammar',
  name: 'Conditional',
  description: 'Condizionale: would, could, should — and being polite.',
  tip: 'If you know the future, you know the conditional: same stem, new endings -ei, -esti, -ebbe, -emmo, -este, -ebbero. Parlerò → parlerei, andrò → andrei, sarò → sarei. The double letters are the giveaway — bb in -ebbe and -ebbero, mm in -emmo (vorremo = we will want; vorremmo = we would like). It is also the polite tense: vorrei, potresti, dovresti.',
  phrases: [
    phrase('co-1', 'I would like a coffee.', 'Vorrei un caffè.', ['I would like', 'a', 'coffee'],
      'Vorrei is the conditional of volere. It is the polite "I would like"; voglio ("I want") sounds blunt.'),
    phrase('co-2', 'Could you help me?', 'Mi potresti aiutare?', ['me', 'could you', 'help'],
      'Potresti is the tu conditional of potere: softer than puoi ("can you"). The -esti ending is tu.'),
    phrase('co-3', 'I would go there very gladly.', 'Ci andrei molto volentieri.', ['there', 'I would go', 'very', 'gladly'],
      'Andrei uses the future stem andr- with -ei. Ci here means "there".'),
    phrase('co-4', 'It would be very nice.', 'Sarebbe molto bello.', ['it would be', 'very', 'nice'],
      'Sarebbe: stem sar- plus -ebbe. Spot the double b — that marks the he/she/it conditional.'),
    phrase('co-5', 'We would like to pay now.', 'Vorremmo pagare adesso.', ['we would like', 'to pay', 'now'],
      'Vorremmo has a double m. With one m — vorremo — it means "we will want". A famous trap.'),
    phrase('co-6', 'You should rest a bit.', "Dovresti riposare un po'.", ['you should', 'rest', 'a', 'bit'],
      "Dovresti is the conditional of dovere: \"you should\", gentler than devi (\"you must\"). Po' is short for poco."),
    phrase('co-7', 'I would eat a pizza.', 'Mangerei una pizza.', ['I would eat', 'a', 'pizza'],
      'Mangiare → mangerei: the i of the stem drops and a becomes e, exactly as in the future mangerò.'),
    phrase('co-8', 'What would you do?', 'Che cosa faresti?', ['what', 'thing', 'would you do'],
      'Faresti: stem far- plus -esti. Compare farai ("you will do") in the future.'),
  ],
};

const reflexive: Category = {
  id: 'riflessivi',
  group: 'grammar',
  name: 'Reflexive verbs',
  description: 'Riflessivi: things you do to yourself.',
  tip: 'A small word before the verb says who it happens to: mi, ti, si, ci, vi, si — lined up with io, tu, lui/lei, noi, voi, loro. Four of them are just the first letter plus i (Mi for Me, Ti for Tu, Ci for "Chi? Noi!", Vi for Voi) and si covers everyone else. In the dictionary these verbs end in -si: alzarsi, lavarsi, svegliarsi. The verb itself conjugates as normal.',
  phrases: [
    phrase('rf-1', 'I wake up at seven.', 'Mi sveglio alle sette.', ['myself', 'I wake', 'at the', 'seven'],
      'Svegliarsi: mi + sveglio. Clock times take alle ("at the"), except all\'una, a mezzogiorno and a mezzanotte.'),
    phrase('rf-2', 'She gets dressed quickly.', 'Lei si veste velocemente.', ['she', 'herself', 'dresses', 'quickly'],
      'Si is the reflexive word for he, she and they. Vestirsi → si veste.'),
    phrase('rf-3', 'We have fun together.', 'Ci divertiamo insieme.', ['ourselves', 'we enjoy', 'together'],
      'Divertirsi is "to enjoy oneself". Ci goes with noi; the verb still ends in -iamo.'),
    phrase('rf-4', 'What time do you get up?', 'A che ora ti alzi?', ['at', 'what', 'hour', 'yourself', 'you get up'],
      'Alzarsi: ti + alzi. Without ti, alzi would mean you lift something else.'),
    phrase('rf-5', 'They rest after lunch.', 'Si riposano dopo pranzo.', ['themselves', 'they rest', 'after', 'lunch'],
      'Si again, now for loro — the verb ending (-ano) tells you it is "they".'),
    phrase('rf-6', 'I wash my hands.', 'Mi lavo le mani.', ['myself', 'I wash', 'the', 'hands'],
      'Italian says "I wash myself the hands" — no "my" for body parts. Mano is feminine despite the -o: le mani.'),
    phrase('rf-7', 'I feel good today.', 'Mi sento bene oggi.', ['myself', 'I feel', 'well', 'today'],
      'Sentirsi is how you say how you feel: Mi sento bene, Mi sento male.'),
    phrase('rf-8', 'Do you remember me?', 'Ti ricordi di me?', ['yourself', 'you remember', 'of', 'me'],
      'Ricordarsi di: "to remember" is often reflexive in Italian, and then usually takes di before the thing remembered. Plain ricordare also works: Mi ricordi?'),
  ],
};

export const grammarCategories: Category[] = [present, past, imperfect, future, conditional, reflexive];

const w = (it: string, en: string): Word => ({ it, en });
const forms = (...pairs: [string, string][]) => ({ forms: pairs.map(([it, en]) => w(it, en)) });

/**
 * Wrong forms of the same word — other persons or other tenses — used as near-misses.
 * Keys of the form "phraseId:word" apply to that phrase only and win over plain keys.
 */
export const grammarLexicon: Lexicon = {
  // Subject pronouns
  lei: forms(['lui', 'he'], ['loro', 'they'], ['noi', 'we']),
  lui: forms(['lei', 'she'], ['loro', 'they'], ['io', 'I']),
  noi: forms(['voi', 'you all'], ['loro', 'they'], ['io', 'I']),
  voi: forms(['noi', 'we'], ['loro', 'they'], ['tu', 'you']),
  loro: forms(['noi', 'we'], ['voi', 'you all'], ['lui', 'he']),

  // Present
  parlo: forms(['parli', 'you speak'], ['parla', 'he speaks'], ['parlavo', 'I used to speak']),
  mangi: forms(['mangio', 'I eat'], ['mangia', 'he eats'], ['mangiamo', 'we eat']),
  lavora: forms(['lavoro', 'I work'], ['lavori', 'you work'], ['lavorano', 'they work']),
  abitiamo: forms(['abito', 'I live'], ['abitate', 'you all live'], ['abitano', 'they live']),
  dormono: forms(['dormo', 'I sleep'], ['dorme', 'he sleeps'], ['dormiamo', 'we sleep']),
  capite: forms(['capisco', 'I understand'], ['capisci', 'you understand'], ['capiamo', 'we understand']),
  scrivo: forms(['scrivi', 'you write'], ['scrive', 'he writes'], ['scritto', 'written']),
  legge: forms(['leggo', 'I read'], ['leggi', 'you read'], ['letto', 'read (past)']),

  // Past: helpers (essere or avere?) and participles
  'pp-1:ho': forms(['sono', 'I am'], ['hai', 'you have'], ['avevo', 'I had']),
  'pp-2:siamo': forms(['abbiamo', 'we have'], ['sono', 'they are'], ['eravamo', 'we were']),
  'pp-3:hai': forms(['sei', 'you are'], ['ho', 'I have'], ['avevi', 'you had']),
  'pp-4:è': forms(['ha', 'has'], ['era', 'was'], ['sono', 'I am']),
  'pp-5:hanno': forms(['sono', 'they are'], ['abbiamo', 'we have'], ['avevano', 'they had']),
  'pp-6:sono': forms(['ho', 'I have'], ['sei', 'you are'], ['ero', 'I was']),
  'pp-7:abbiamo': forms(['siamo', 'we are'], ['hanno', 'they have'], ['avevamo', 'we had']),
  'pp-8:hai': forms(['sei', 'you are'], ['ho', 'I have'], ['avevi', 'you had']),
  mangiato: forms(['mangiare', 'to eat'], ['mangiavo', 'I used to eat'], ['mangiando', 'eating']),
  andati: forms(['andato', 'gone (one man)'], ['andare', 'to go'], ['andavamo', 'we used to go']),
  visto: forms(['vedere', 'to see'], ['vedevo', 'I used to see'], ['vedendo', 'seeing']),
  arrivata: forms(['arrivato', 'arrived (a man)'], ['arrivare', 'to arrive'], ['arrivava', 'was arriving']),
  comprato: forms(['comprare', 'to buy'], ['comprava', 'was buying'], ['comprando', 'buying']),
  nato: forms(['nata', 'born (a woman)'], ['nascere', 'to be born'], ['nati', 'born (several)']),
  finito: forms(['finire', 'to finish'], ['finiva', 'was finishing'], ['finendo', 'finishing']),
  fatto: forms(['fare', 'to do'], ['facevo', 'I was doing'], ['facendo', 'doing']),

  // Imperfect
  giocavo: forms(['gioco', 'I play'], ['giocava', 'he used to play'], ['giocherò', 'I will play']),
  pioveva: forms(['piove', 'it rains'], ['pioverà', 'it will rain'], ['piovuto', 'rained']),
  andavamo: forms(['andiamo', 'we go'], ['andremo', 'we will go'], ['andavano', 'they used to go']),
  'im-4:era': forms(['è', 'is'], ['sarà', 'will be'], ['ero', 'I was']),
  'im-7:era': forms(['è', 'is'], ['sarà', 'will be'], ['erano', 'they were']),
  abitavo: forms(['abito', 'I live'], ['abitava', 'he used to live'], ['abiterò', 'I will live']),
  parlavano: forms(['parlano', 'they talk'], ['parlavamo', 'we were talking'], ['parleranno', 'they will talk']),
  facevi: forms(['fai', 'you do'], ['facevo', 'I was doing'], ['farai', 'you will do']),

  // Future
  andrò: forms(['vado', 'I go'], ['andavo', 'I used to go'], ['andrei', 'I would go']),
  vedremo: forms(['vediamo', 'we see'], ['vedevamo', 'we used to see'], ['vedremmo', 'we would see']),
  pioverà: forms(['piove', 'it rains'], ['pioveva', 'it was raining'], ['pioverebbe', 'it would rain']),
  chiamerai: forms(['chiami', 'you call'], ['chiamavi', 'you used to call'], ['chiameresti', 'you would call']),
  arriveranno: forms(['arrivano', 'they arrive'], ['arrivavano', 'they were arriving'], ['arriverebbero', 'they would arrive']),
  studierò: forms(['studio', 'I study'], ['studiavo', 'I used to study'], ['studierei', 'I would study']),
  sarà: forms(['è', 'is'], ['era', 'was'], ['sarebbe', 'would be']),
  farai: forms(['fai', 'you do'], ['facevi', 'you were doing'], ['faresti', 'you would do']),

  // Conditional
  'co-1:vorrei': forms(['voglio', 'I want'], ['vorrò', 'I will want'], ['volevo', 'I wanted']),
  potresti: forms(['puoi', 'you can'], ['potrai', 'you will be able'], ['potevi', 'you could (past)']),
  andrei: forms(['vado', 'I go'], ['andrò', 'I will go'], ['andavo', 'I used to go']),
  sarebbe: forms(['è', 'is'], ['sarà', 'will be'], ['era', 'was']),
  vorremmo: forms(['vogliamo', 'we want'], ['vorremo', 'we will want'], ['volevamo', 'we wanted']),
  dovresti: forms(['devi', 'you must'], ['dovrai', 'you will have to'], ['dovevi', 'you had to']),
  mangerei: forms(['mangio', 'I eat'], ['mangerò', 'I will eat'], ['mangiavo', 'I used to eat']),
  faresti: forms(['fai', 'you do'], ['farai', 'you will do'], ['facevi', 'you were doing']),

  // Reflexive: the little words, and the verb endings
  'rf-1:mi': forms(['ti', 'yourself'], ['si', 'himself'], ['ci', 'ourselves']),
  'rf-6:mi': forms(['ti', 'yourself'], ['si', 'himself'], ['ci', 'ourselves']),
  'rf-7:mi': forms(['ti', 'yourself'], ['si', 'himself'], ['ci', 'ourselves']),
  'rf-2:si': forms(['mi', 'myself'], ['ti', 'yourself'], ['ci', 'ourselves']),
  'rf-5:si': forms(['mi', 'myself'], ['ci', 'ourselves'], ['vi', 'yourselves']),
  'rf-3:ci': forms(['mi', 'myself'], ['vi', 'yourselves'], ['si', 'themselves']),
  'rf-4:ti': forms(['mi', 'myself'], ['si', 'himself'], ['vi', 'yourselves']),
  'rf-8:ti': forms(['mi', 'myself'], ['si', 'himself'], ['vi', 'yourselves']),
  sveglio: forms(['svegli', 'you wake'], ['sveglia', 'he wakes'], ['svegliamo', 'we wake']),
  veste: forms(['vesto', 'I dress'], ['vesti', 'you dress'], ['vestono', 'they dress']),
  divertiamo: forms(['diverto', 'I amuse'], ['divertite', 'you all amuse'], ['divertono', 'they amuse']),
  alzi: forms(['alzo', 'I lift (mi alzo: I get up)'], ['alza', 'he lifts (si alza: he gets up)'], ['alzano', 'they lift (si alzano: they get up)']),
  riposano: forms(['riposo', 'I rest'], ['riposa', 'he rests'], ['riposiamo', 'we rest']),
  lavo: forms(['lavi', 'you wash'], ['lava', 'he washes'], ['laviamo', 'we wash']),
  sento: forms(['senti', 'you feel'], ['sente', 'he feels'], ['sentiamo', 'we feel']),
  ricordi: forms(['ricordo', 'I remember'], ['ricorda', 'he remembers'], ['ricordano', 'they remember']),
};
