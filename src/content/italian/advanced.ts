import { phrase, type Category } from '../types';

/**
 * Subjects for the later levels: B1, B2, C1 and C2.
 *
 * Every sentence, gloss, note and tip here was checked on 2026-12-03 against published sources
 * (Treccani, Accademia della Crusca, university course pages, Wikiquote for the proverbs) and
 * corrected where they disagreed. It has not been reviewed by a teacher or a native speaker.
 * docs/content-guide.md ("Later levels") lists the sources and the few points no source settled.
 */

// ---------------------------------------------------------------- B1 grammar

const comparativi: Category = {
  id: 'comparativi',
  group: 'grammar',
  name: 'Comparing things',
  description: 'Comparativi e superlativi: more, less, as, the most.',
  tip: 'Più … di is "more … than", meno … di is "less … than", and come is "as". When two qualities or two amounts of the same thing are compared, "than" is che: più pasta che carne. For "the most", put the article in front: il più grande. Four words have their own short forms worth learning as a set: migliore (better, adjective), meglio (better, adverb), peggiore and peggio. Adding -issimo to an adjective means "very": buono → buonissimo.',
  phrases: [
    phrase('cmp-1', 'Rome is bigger than Milan.', 'Roma è più grande di Milano.', ['Rome', 'is', 'more', 'big', 'than', 'Milan'],
      'Più + adjective + di: "more big than". Before a name or a noun, "than" is di.'),
    phrase('cmp-2', 'This film is less interesting than the book.', 'Questo film è meno interessante del libro.', ['this', 'film', 'is', 'less', 'interesting', 'than the', 'book'],
      'Meno is the opposite of più. Di joins the article: di + il = del.'),
    phrase('cmp-3', 'My sister is as tall as me.', 'Mia sorella è alta come me.', ['my', 'sister', 'is', 'tall', 'as', 'me'],
      'For "as … as", Italian needs only come after the adjective. Alta agrees with sorella.'),
    phrase('cmp-4', 'It is the best restaurant in the city.', 'È il ristorante migliore della città.', ['it is', 'the', 'restaurant', 'best', 'of the', 'city'],
      'With the article, migliore means "the best". Italian says "of the city", not "in".'),
    phrase('cmp-5', 'This wine is really good.', 'Questo vino è buonissimo.', ['this', 'wine', 'is', 'very good'],
      'The ending -issimo means "very": buono → buonissimo. It agrees like any adjective.'),
    phrase('cmp-6', 'Today I feel better than yesterday.', 'Oggi sto meglio di ieri.', ['today', 'I am', 'better', 'than', 'yesterday'],
      'Meglio is the adverb (how you feel or do something); migliore is the adjective.'),
  ],
};

const indiretti: Category = {
  id: 'indiretti',
  group: 'grammar',
  name: 'To me, to him, to her',
  description: 'Pronomi indiretti: mi, ti, gli, le, ci, vi.',
  tip: 'These answer "to whom?". Mi, ti, ci and vi look the same as the direct ones, so only the third person is new: gli is "to him" (and, in everyday Italian, "to them"), le is "to her". They go before a conjugated verb: gli scrivo, "I write to him". Verbs of giving and telling — dare, dire, scrivere, telefonare, mandare — are where you will meet them most.',
  phrases: [
    phrase('ind-1', 'I give him the book.', 'Gli do il libro.', ['to him', 'I give', 'the', 'book'],
      'Gli is "to him". The pronoun stands before the verb, not after it as in English.'),
    phrase('ind-2', 'I am phoning her this evening.', 'Le telefono stasera.', ['to her', 'I phone', 'this evening'],
      'Telefonare takes a: you phone "to" someone. So "her" is le, not la.'),
    phrase('ind-3', 'Can you lend me a pen?', 'Mi presti una penna?', ['to me', 'you lend', 'a', 'pen'],
      'Mi is "to me". Prestare is to lend; the present is enough for a friendly request.'),
    phrase('ind-4', 'I will write to you tomorrow.', 'Ti scrivo domani.', ['to you', 'I write', 'tomorrow'],
      'Ti is "to you". The present with domani often stands in for the future.'),
    phrase('ind-5', 'Grandmother sends us a parcel.', 'La nonna ci manda un pacco.', ['the', 'grandmother', 'to us', 'sends', 'a', 'parcel'],
      'Ci is "to us". Family words keep the article when there is no possessive.'),
    phrase('ind-6', 'What did you say to them?', 'Cosa gli hai detto?', ['what', 'to them', 'you have', 'said'],
      'In everyday Italian gli also means "to them". Detto is the irregular participle of dire.'),
  ],
};

const ne: Category = {
  id: 'ne',
  group: 'grammar',
  name: 'Ne: of it, of them',
  description: 'The small word ne, for quantities and for "about it".',
  tip: 'Ne replaces di (sometimes da) + something already mentioned. With a number or a quantity it means "of them": ne ho due, "I have two (of them)" — English drops it, Italian cannot. With verbs that take di, such as parlare di, it means "about it": ne parliamo. Like the other small pronouns, it sits before a conjugated verb.',
  phrases: [
    phrase('ne-1', 'I have two of them.', 'Ne ho due.', ['of them', 'I have', 'two'],
      'Answering "how many brothers?", Italian must say ne: "of them I have two".'),
    phrase('ne-2', 'I would like a little of it.', "Ne vorrei un po'.", ['of it', 'I would like', 'a', 'little'],
      "Un po' is short for un poco, \"a little\". Ne says what the little is of."),
    phrase('ne-3', 'We will talk about it tomorrow.', 'Ne parliamo domani.', ['about it', 'we talk', 'tomorrow'],
      'Parlare di → ne. Here ne means "about it", not a quantity.'),
    phrase('ne-4', 'How many do you want?', 'Quanti ne vuoi?', ['how many', 'of them', 'you want'],
      'Quanti agrees with the thing counted. Ne is still needed even after quanti.'),
    phrase('ne-5', 'I know nothing about it.', 'Non ne so niente.', ['not', 'about it', 'I know', 'nothing'],
      'Non … niente is the normal double negative. Ne slips in between non and the verb.'),
    phrase('ne-6', 'There are three left.', 'Ne restano tre.', ['of them', 'remain', 'three'],
      'Restano is plural because three things remain: the number is the subject.'),
  ],
};

const relativi: Category = {
  id: 'relativi',
  group: 'grammar',
  name: 'Who, which, that',
  description: 'Pronomi relativi: che, cui, chi.',
  tip: 'Che does most of the work: it is "who", "which" and "that", for people and things, and never changes. After a preposition che becomes cui: di cui, in cui, con cui. Chi means "whoever, the person who" and takes a singular verb. English can drop "that" ("the book I read"); Italian never drops che.',
  phrases: [
    phrase('rel-1', 'The book I am reading is long.', 'Il libro che leggo è lungo.', ['the', 'book', 'that', 'I read', 'is', 'long'],
      'English can leave out "that"; Italian must keep che.'),
    phrase('rel-2', 'The girl who lives here is Italian.', 'La ragazza che abita qui è italiana.', ['the', 'girl', 'who', 'lives', 'here', 'is', 'Italian'],
      'Che is "who" as well as "that". Italiana agrees with ragazza.'),
    phrase('rel-3', 'This is the friend I told you about.', "Questo è l'amico di cui ti ho parlato.", ['this', 'is', 'the friend', 'of', 'whom', 'to you', 'I have', 'spoken'],
      'After a preposition che turns into cui: parlare di → di cui, "of whom".'),
    phrase('rel-4', 'The city where I was born is small.', 'La città in cui sono nato è piccola.', ['the', 'city', 'in', 'which', 'I am', 'born', 'is', 'small'],
      'In cui is "in which", often used where English says "where". A woman says nata.'),
    phrase('rel-5', 'Whoever studies learns.', 'Chi studia impara.', ['whoever', 'studies', 'learns'],
      'Chi means "the person who" and always takes a singular verb.'),
    phrase('rel-6', 'I do not understand what you are saying.', 'Non capisco quello che dici.', ['not', 'I understand', 'that', 'which', 'you say'],
      'Quello che, "that which", is how Italian says "what" in the middle of a sentence.'),
  ],
};

const ipotetico: Category = {
  id: 'ipotetico',
  group: 'grammar',
  name: 'If… (real)',
  description: 'Periodo ipotetico della realtà: if this happens, that happens.',
  tip: 'When the condition is real or likely, Italian keeps the ordinary tenses: se + present with the present, the future or an order. Unlike English, the future can follow se: se avremo tempo, "if we (will) have time". When se means "if", never put the conditional straight after it.',
  phrases: [
    phrase('se-1', 'If it rains, I stay at home.', 'Se piove, resto a casa.', ['if', 'it rains', 'I stay', 'at', 'home'],
      'Present + present for something that is generally true.'),
    phrase('se-2', 'If you study, you will pass the exam.', "Se studi, passerai l'esame.", ['if', 'you study', 'you will pass', 'the exam'],
      'Present after se, future for the result — the same pattern as English.'),
    phrase('se-3', 'If we have time, we will come.', 'Se avremo tempo, verremo.', ['if', 'we will have', 'time', 'we will come'],
      'Italian can put the future on both sides. Verremo is the irregular future of venire.'),
    phrase('se-4', 'If you want, I will help you.', 'Se vuoi, ti aiuto.', ['if', 'you want', 'you', 'I help'],
      'An offer: the present does the job of "I will". Ti is "you" as the object.'),
    phrase('se-5', 'If you see him, call me.', 'Se lo vedi, chiamami.', ['if', 'him', 'you see', 'call me'],
      'Se + present, then an order. In chiamami the pronoun mi is joined to the verb.'),
    phrase('se-6', 'If I do not sleep, I am tired.', 'Se non dormo, sono stanco.', ['if', 'not', 'I sleep', 'I am', 'tired'],
      'Non goes straight before the verb, also after se. A woman says stanca.'),
  ],
};

const condizionalePassato: Category = {
  id: 'condizionale-passato',
  group: 'grammar',
  name: 'Would have',
  description: 'Condizionale passato: what would have happened.',
  tip: 'Take the conditional of avere or essere (avrei, sarei…) and add the past participle: avrei mangiato, sarei andato. The helper is the same one the verb uses in the passato prossimo, and with essere the participle agrees. Italian also uses this tense for "the future seen from the past": ha detto che sarebbe venuto, "he said he would come".',
  phrases: [
    phrase('cp-1', 'I would have come, but I was ill.', 'Sarei venuto, ma stavo male.', ['I would be', 'come', 'but', 'I was', 'badly'],
      'Venire takes essere, so "would have come" is sarei venuto. A woman says venuta.'),
    phrase('cp-2', 'You should have called.', 'Avresti dovuto chiamare.', ['you would have', 'had to', 'call'],
      '"Should have" is the past conditional of dovere + infinitive.'),
    phrase('cp-3', 'She would have liked to stay.', 'Avrebbe voluto restare.', ['she would have', 'wanted', 'to stay'],
      'Avrebbe voluto, "would have wanted", is the usual way to say "would have liked to".'),
    phrase('cp-4', 'We would have bought the house.', 'Avremmo comprato la casa.', ['we would have', 'bought', 'the', 'house'],
      'Avremmo has a double m. With one m, avremo is the future, "we will have".'),
    phrase('cp-5', 'He said he would arrive early.', 'Ha detto che sarebbe arrivato presto.', ['he has', 'said', 'that', 'he would be', 'arrived', 'early'],
      'After a past verb of saying, Italian uses the past conditional where English says "would".'),
    phrase('cp-6', 'I would have eaten everything.', 'Avrei mangiato tutto.', ['I would have', 'eaten', 'everything'],
      'Avrei + participle. Mangiare takes avere, so the participle does not change.'),
  ],
};

const futuroAnteriore: Category = {
  id: 'futuro-anteriore',
  group: 'grammar',
  name: 'Will have',
  description: 'Futuro anteriore: done by a point in the future, and guesses about the past.',
  tip: 'Future of avere or essere (avrò, sarò…) plus the past participle. It marks the action that finishes first: quando avrò finito, ti chiamerò. Italians also use it to guess about the past — avrà perso il treno, "he must have missed the train" — where English uses "must have".',
  phrases: [
    phrase('fan-1', 'When I have finished, I will call you.', 'Quando avrò finito, ti chiamerò.', ['when', 'I will have', 'finished', 'you', 'I will call'],
      'English uses "have finished" after "when"; careful Italian uses the future: avrò finito.'),
    phrase('fan-2', 'By eight she will already have arrived.', 'Alle otto sarà già arrivata.', ['at the', 'eight', 'she will be', 'already', 'arrived'],
      'Arrivare takes essere, and arrivata agrees with "she". Già sits between the two parts.'),
    phrase('fan-3', 'He must have missed the train.', 'Avrà perso il treno.', ['he will have', 'missed', 'the', 'train'],
      'A guess about the past: the future perfect stands for "must have" or "has probably".'),
    phrase('fan-4', 'After we have eaten, we will go out.', 'Dopo che avremo mangiato, usciremo.', ['after', 'that', 'we will have', 'eaten', 'we will go out'],
      'Dopo che + future perfect for the first action, simple future for the second.'),
    phrase('fan-5', 'They must have forgotten the keys.', 'Avranno dimenticato le chiavi.', ['they will have', 'forgotten', 'the', 'keys'],
      'Again a guess. The tone alone tells you it is a supposition, not a prediction.'),
    phrase('fan-6', 'Where can she have gone?', 'Dove sarà andata?', ['where', 'will she be', 'gone'],
      'Wondering aloud about the past. Andare takes essere, so andata agrees.'),
  ],
};

const siImpersonale: Category = {
  id: 'si-impersonale',
  group: 'grammar',
  name: 'One, people, you',
  description: 'Si impersonale e passivante: what people in general do.',
  tip: 'Si + the he/she form means "one", "people" or general "you": si mangia bene. If a plural thing follows, the verb turns plural and the meaning is passive: si vendono biglietti, "tickets are sold". With può and deve it gives rules: non si può fumare.',
  phrases: [
    phrase('si-1', 'People eat well in Italy.', 'In Italia si mangia bene.', ['in', 'Italy', 'one', 'eats', 'well'],
      'Si + third person singular: nobody in particular is doing it.'),
    phrase('si-2', 'How do you say it in Italian?', 'Come si dice in italiano?', ['how', 'one', 'says', 'in', 'Italian'],
      'The question every learner needs. Literally "how does one say".'),
    phrase('si-3', 'Italian is spoken here.', 'Qui si parla italiano.', ['here', 'one', 'speaks', 'Italian'],
      'English uses a passive; Italian uses si with the ordinary verb.'),
    phrase('si-4', 'Tickets are sold at the station.', 'I biglietti si vendono alla stazione.', ['the', 'tickets', 'themselves', 'sell', 'at the', 'station'],
      'The thing sold is plural, so the verb is plural: si vendono. Think "tickets sell themselves".'),
    phrase('si-5', 'You cannot smoke here.', 'Qui non si può fumare.', ['here', 'not', 'one', 'can', 'smoke'],
      'Non si può + infinitive is how signs and rules say "not allowed".'),
    phrase('si-6', 'You never know.', 'Non si sa mai.', ['not', 'one', 'knows', 'never / ever'],
      'A fixed saying. Mai is "never" or "ever": with non, wrapped around the verb, the pair means "never".'),
  ],
};

const imperativoPronomi: Category = {
  id: 'imperativo-pronomi',
  group: 'grammar',
  name: 'Orders with a pronoun',
  description: 'Imperativo con i pronomi: tell me, call him, sit down.',
  tip: 'In an informal order the pronoun is glued to the end of the verb: chiamalo, aspettami. The five one-syllable orders — da\', di\', fa\', sta\', va\' — double the consonant: dammi, dimmi, fammi (but not before gli: dagli, digli). A negative tu order uses non + infinitive, and the pronoun can still be attached: non dirle.',
  phrases: [
    phrase('ip-1', 'Tell me the truth.', 'Dimmi la verità.', ['tell me', 'the', 'truth'],
      "Di' (from dire) + mi doubles the m: dimmi."),
    phrase('ip-2', 'Give me the book.', 'Dammi il libro.', ['give me', 'the', 'book'],
      "Da' (from dare) + mi = dammi, with the same doubling."),
    phrase('ip-3', 'Call him tomorrow morning.', 'Chiamalo domani mattina.', ['call him', 'tomorrow', 'morning'],
      'Chiama + lo, written as one word. The stress stays where it was: CHIAmalo.'),
    phrase('ip-4', 'Do not tell her anything.', 'Non dirle niente.', ['not', 'tell her', 'nothing'],
      'A negative tu order is non + infinitive. Dire drops its e before the pronoun: dirle.'),
    phrase('ip-5', 'Wait for me at the station.', 'Aspettami alla stazione.', ['wait for me', 'at the', 'station'],
      'Aspettare needs no word for "for": aspettami is simply "await me".'),
    phrase('ip-6', 'Sit down, please.', 'Siediti, per favore.', ['sit yourself', 'for', 'favour'],
      'Sedersi is reflexive, so the order carries ti: siediti.'),
  ],
};

const causativi: Category = {
  id: 'causativi',
  group: 'grammar',
  name: 'Having things done',
  description: 'Fare e lasciare + infinito: make, have, let.',
  tip: 'Fare + infinitive means to make someone do something, or to have something done: faccio riparare la macchina. Lasciare + infinitive means to let: lascialo parlare. The two verbs stay side by side, and any pronoun goes with fare or lasciare, not with the infinitive.',
  phrases: [
    phrase('ca-1', 'I am having the car repaired.', 'Faccio riparare la macchina.', ['I make', 'repair', 'the', 'car'],
      'Fare + infinitive: someone else does the repairing.'),
    phrase('ca-2', 'You make me laugh.', 'Mi fai ridere.', ['me', 'you make', 'laugh'],
      'The pronoun goes before fare, not before ridere.'),
    phrase('ca-3', 'Let me see the book.', 'Fammi vedere il libro.', ['let me', 'see', 'the', 'book'],
      "Fa' + mi = fammi. Fare can mean \"let\" as well as \"make\"."),
    phrase('ca-4', 'Let him speak, please.', 'Lascialo parlare, per favore.', ['let him', 'speak', 'for', 'favour'],
      'Lasciare + infinitive is "to let". The pronoun is attached to the order: lascialo.'),
    phrase('ca-5', 'The teacher has the students read.', "L'insegnante fa leggere gli studenti.", ['the teacher', 'makes', 'read', 'the', 'students'],
      'The person made to act comes after the infinitive.'),
    phrase('ca-6', 'I had my hair cut.', 'Mi sono fatto tagliare i capelli.', ['to myself', 'I am', 'made', 'cut', 'the', 'hair'],
      'Farsi + infinitive: to have something done to yourself. A woman says fatta.'),
  ],
};

// ----------------------------------------------------------------- B1 topics

const colloquio: Category = {
  id: 'colloquio',
  name: 'Work and interviews',
  description: 'Looking for a job and answering questions about your work.',
  phrases: [
    phrase('job-1', 'I have an interview tomorrow morning.', 'Ho un colloquio domani mattina.', ['I have', 'an', 'interview', 'tomorrow', 'morning'],
      'Colloquio (di lavoro) is a job interview. Domani mattina needs no word for "in the".'),
    phrase('job-2', 'I have worked in an office for three years.', 'Lavoro in ufficio da tre anni.', ['I work', 'in', 'office', 'for', 'three', 'years'],
      'Something that started in the past and still goes on: present tense + da.'),
    phrase('job-3', 'What are your strengths?', 'Quali sono i suoi punti di forza?', ['which', 'are', 'the', 'your', 'points', 'of', 'strength'],
      'In an interview you are addressed as Lei, so "your" is suo. Punti di forza is the set phrase for strengths.'),
    phrase('job-4', 'I am looking for a full-time job.', 'Cerco un lavoro a tempo pieno.', ['I look for', 'a', 'job', 'at', 'time', 'full'],
      'A tempo pieno is "full-time"; part-time is a tempo parziale, or simply part-time. Cercare needs no "for".'),
    phrase('job-5', 'When could you start?', 'Quando potrebbe iniziare?', ['when', 'could you', 'start'],
      'Potrebbe is the polite Lei form of the conditional of potere.'),
    phrase('job-6', 'I have sent my CV.', 'Ho mandato il curriculum.', ['I have', 'sent', 'the', 'CV'],
      'Italian says il curriculum where English says "my CV": the owner is obvious.'),
  ],
};

const ambiente: Category = {
  id: 'ambiente',
  name: 'The environment',
  description: 'Climate, recycling and everyday green choices.',
  phrases: [
    phrase('env-1', 'We must protect the environment.', "Dobbiamo proteggere l'ambiente.", ['we must', 'protect', 'the environment'],
      "Dovere + infinitive. L' is the article before a vowel."),
    phrase('env-2', 'I recycle paper and glass.', 'Riciclo la carta e il vetro.', ['I recycle', 'the', 'paper', 'and', 'the', 'glass'],
      'Things in general take the article in Italian: la carta, il vetro.'),
    phrase('env-3', 'The climate is changing.', 'Il clima sta cambiando.', ['the', 'climate', 'is', 'changing'],
      'Clima ends in -a but is masculine: il clima. Stare + gerund for something in progress.'),
    phrase('env-4', 'I go to work by bicycle.', 'Vado al lavoro in bicicletta.', ['I go', 'to the', 'work', 'by', 'bicycle'],
      'Most means of transport take in: in bicicletta, in treno, in macchina (but a piedi, on foot).'),
    phrase('env-5', 'The air in the city is polluted.', "In città l'aria è inquinata.", ['in', 'city', 'the air', 'is', 'polluted'],
      'In città needs no article. Inquinata agrees with aria, which is feminine.'),
    phrase('env-6', 'We waste too much water.', 'Sprechiamo troppa acqua.', ['we waste', 'too much', 'water'],
      'Troppa agrees with acqua. Sprecare adds an h to keep its hard sound: sprechiamo.'),
  ],
};

const reclami: Category = {
  id: 'reclami',
  name: 'Complaints',
  description: 'Saying that something is wrong and asking for it to be put right.',
  phrases: [
    phrase('rec-1', 'I would like to make a complaint.', 'Vorrei fare un reclamo.', ['I would like', 'to make', 'a', 'complaint'],
      'Vorrei keeps even a complaint polite. Fare un reclamo is the set phrase.'),
    phrase('rec-2', 'The heating does not work.', 'Il riscaldamento non funziona.', ['the', 'heating', 'not', 'works'],
      'Funzionare is the normal "to work" for machines and devices; lavorare is mainly for people.'),
    phrase('rec-3', 'There is a mistake in the bill.', "C'è un errore nel conto.", ['there is', 'a', 'mistake', 'in the', 'bill'],
      'In + il = nel. C\'è is "there is".'),
    phrase('rec-4', 'I would like a refund.', 'Vorrei un rimborso.', ['I would like', 'a', 'refund'],
      'Rimborso is the money back; the verb is rimborsare.'),
    phrase('rec-5', 'Can I speak to the manager?', 'Posso parlare con il responsabile?', ['I can', 'speak', 'with', 'the', 'manager'],
      'Italian speaks "with" someone: parlare con. Il responsabile is the person in charge.'),
    phrase('rec-6', 'The room is dirty.', 'La camera è sporca.', ['the', 'room', 'is', 'dirty'],
      'In a hotel a room is a camera. Sporca agrees with it.'),
  ],
};

// ---------------------------------------------------------------- B2 grammar

const congiuntivo: Category = {
  id: 'congiuntivo',
  group: 'grammar',
  name: 'Subjunctive: present',
  description: 'Congiuntivo presente: opinions, hopes, wishes and doubts.',
  tip: 'After che, when the first verb gives an opinion, a hope, a wish or a doubt — penso che, spero che, voglio che, è importante che — the second verb goes into the subjunctive. The three singular forms are identical (che io sia, che tu sia, che lui sia), which is why tu is usually said aloud. Regular -are verbs take -i; -ere and -ire verbs take -a: the endings swap over.',
  phrases: [
    phrase('cg-1', 'I think he is right.', 'Penso che abbia ragione.', ['I think', 'that', 'he has', 'reason'],
      'Pensare che is an opinion, so avere becomes abbia. Avere ragione is "to be right".'),
    phrase('cg-2', 'I hope you are well.', 'Spero che tu stia bene.', ['I hope', 'that', 'you', 'are', 'well'],
      'Sperare che takes the subjunctive: stai becomes stia. Tu is said to make the person clear.'),
    phrase('cg-3', 'I want you to come.', 'Voglio che tu venga.', ['I want', 'that', 'you', 'come'],
      'English says "want you to come"; Italian says "want that you come", with the subjunctive.'),
    phrase('cg-4', 'It is important that you study.', 'È importante che tu studi.', ['it is', 'important', 'that', 'you', 'study'],
      'È importante che, è necessario che, è meglio che all take the subjunctive.'),
    phrase('cg-5', 'I believe they are at home.', 'Credo che siano a casa.', ['I believe', 'that', 'they are', 'at', 'home'],
      'Siano is the loro form of essere. Sono is heard in casual speech, but after credo che siano is the standard choice.'),
    phrase('cg-6', 'Although it is late, I am going out.', 'Benché sia tardi, esco.', ['although', 'it is', 'late', 'I go out'],
      'Some linking words always take the subjunctive: benché, sebbene, affinché, prima che.'),
  ],
};

const congiuntivoPassato: Category = {
  id: 'congiuntivo-passato',
  group: 'grammar',
  name: 'Subjunctive: past',
  description: 'Congiuntivo passato: an opinion now about something that already happened.',
  tip: 'Subjunctive of avere or essere (abbia, sia…) + past participle. Use it when the main verb is in the present but the thing you think, hope or regret is already over: penso che sia partito, "I think he has left". Helper and agreement follow the same rules as the passato prossimo.',
  phrases: [
    phrase('cgp-1', 'I think he has already left.', 'Penso che sia già partito.', ['I think', 'that', 'he is', 'already', 'left'],
      'Partire takes essere, so "has left" is sia partito after penso che.'),
    phrase('cgp-2', 'I hope you have understood.', 'Spero che tu abbia capito.', ['I hope', 'that', 'you', 'have', 'understood'],
      'Abbia + participle. Without tu, abbia could be I, you or he.'),
    phrase('cgp-3', 'I am glad you came.', 'Sono contento che tu sia venuto.', ['I am', 'glad', 'that', 'you', 'are', 'come'],
      'Feelings about a fact — glad, sorry, surprised — also take the subjunctive.'),
    phrase('cgp-4', 'I do not think they have eaten.', 'Non credo che abbiano mangiato.', ['not', 'I believe', 'that', 'they have', 'eaten'],
      'Abbiano is the loro form of avere in the subjunctive.'),
    phrase('cgp-5', 'It is possible that she has forgotten.', 'È possibile che abbia dimenticato.', ['it is', 'possible', 'that', 'she has', 'forgotten'],
      'È possibile che expresses doubt, so the subjunctive follows.'),
    phrase('cgp-6', 'I am sorry you missed the train.', 'Mi dispiace che tu abbia perso il treno.', ['to me', 'it displeases', 'that', 'you', 'have', 'missed', 'the', 'train'],
      'Mi dispiace che + subjunctive. Perso is the irregular participle of perdere.'),
  ],
};

const trapassato: Category = {
  id: 'trapassato',
  group: 'grammar',
  name: 'Had done',
  description: 'Trapassato prossimo: the past before the past.',
  tip: 'Imperfect of avere or essere (avevo, ero…) + past participle: avevo mangiato, ero andato. It is the English "had done": it marks what was already finished when something else happened. The helper and the agreement are those of the passato prossimo.',
  phrases: [
    phrase('tp-1', 'When I arrived, the train had already left.', 'Quando sono arrivato, il treno era già partito.', ['when', 'I am', 'arrived', 'the', 'train', 'was', 'already', 'left'],
      'Two past moments: the earlier one takes the trapassato, era partito.'),
    phrase('tp-2', 'I had never seen the sea.', 'Non avevo mai visto il mare.', ['not', 'I had', 'never / ever', 'seen', 'the', 'sea'],
      'Non … mai wraps around avevo; the participle comes after mai.'),
    phrase('tp-3', 'She had forgotten the keys.', 'Aveva dimenticato le chiavi.', ['she had', 'forgotten', 'the', 'keys'],
      'Aveva + participle. With avere the participle does not agree with the subject.'),
    phrase('tp-4', 'We had already eaten.', 'Avevamo già mangiato.', ['we had', 'already', 'eaten'],
      'Già goes between the helper and the participle.'),
    phrase('tp-5', 'He told me he had finished.', 'Mi ha detto che aveva finito.', ['to me', 'he has', 'said', 'that', 'he had', 'finished'],
      'Reporting something already done at the time of speaking: aveva finito.'),
    phrase('tp-6', 'They had gone out early.', 'Erano usciti presto.', ['they were', 'gone out', 'early'],
      'Uscire takes essere, so the participle agrees: usciti for a group.'),
  ],
};

const combinati: Category = {
  id: 'combinati',
  group: 'grammar',
  name: 'Two pronouns together',
  description: 'Pronomi combinati: me lo, te la, glielo, ce ne.',
  tip: 'When "to someone" and "it" meet, the person comes first and changes its i to e: mi + lo = me lo, ti + lo = te lo, ci + lo = ce lo. Gli and le both become glie- and join on: glielo, gliela. The pair sits before the verb, or is glued to an order: dammelo.',
  phrases: [
    phrase('cb-1', 'I will give it to you tomorrow.', 'Te lo do domani.', ['to you', 'it', 'I give', 'tomorrow'],
      'Ti + lo = te lo. Person first, thing second — the reverse of English.'),
    phrase('cb-2', 'I will tell him myself.', 'Glielo dico io.', ['it to him', 'I say', 'I'],
      'Gli + lo = glielo, one word. Io at the end means "I am the one who will".'),
    phrase('cb-3', 'Can you send it to me?', 'Me lo puoi mandare?', ['to me', 'it', 'you can', 'send'],
      'Mi + lo = me lo. With potere the pair may also be attached: puoi mandarmelo.'),
    phrase('cb-4', 'She explained it to us.', 'Ce lo ha spiegato.', ['to us', 'it', 'she has', 'explained'],
      'Ci + lo = ce lo. The pair stays before the helper ha.'),
    phrase('cb-5', 'I am leaving.', 'Me ne vado.', ['myself', 'from here', 'I go'],
      'Andarsene, "to go away", carries two pronouns everywhere: me ne vado, te ne vai.'),
    phrase('cb-6', 'Give it to me, please.', 'Dammelo, per favore.', ['give it to me', 'for', 'favour'],
      "Da' + me + lo: three words in one, with the m doubled."),
  ],
};

const gerundio: Category = {
  id: 'gerundio',
  group: 'grammar',
  name: 'Doing and having done',
  description: 'Gerundio presente e passato: while, by, because.',
  tip: 'The gerund ends in -ando (-are) or -endo (-ere, -ire) and never changes. Alone it means "while doing", "by doing" or "because of doing", and its subject is normally the subject of the main verb. The past gerund is avendo or essendo + participle: avendo finito, "having finished". A pronoun is attached to the end: sapendolo.',
  phrases: [
    phrase('ger-1', 'I learn by listening to music.', 'Imparo ascoltando la musica.', ['I learn', 'listening', 'the', 'music'],
      'The gerund alone means "by doing". Ascoltare needs no "to".'),
    phrase('ger-2', 'Having finished work, I went home.', 'Avendo finito il lavoro, sono tornato a casa.', ['having', 'finished', 'the', 'work', 'I am', 'returned', 'to', 'home'],
      'Past gerund: avendo + participle, for what was done first.'),
    phrase('ger-3', 'You learn by making mistakes.', 'Sbagliando si impara.', ['making mistakes', 'one', 'learns'],
      'A well-known saying: the gerund plus the impersonal si.'),
    phrase('ger-4', 'I met her on my way to the station.', "L'ho incontrata andando alla stazione.", ['her I have', 'met', 'going', 'to the', 'station'],
      'The gerund belongs to the subject: I was going. Incontrata agrees with la, "her".'),
    phrase('ger-5', 'Being tired, I went to bed.', 'Essendo stanco, sono andato a letto.', ['being', 'tired', 'I am', 'gone', 'to', 'bed'],
      'Here the gerund gives the reason. A letto needs no article.'),
    phrase('ger-6', 'Even knowing it, I would go.', 'Pur sapendolo, andrei.', ['even', 'knowing it', 'I would go'],
      'Pur + gerund means "even though". The pronoun lo is attached: sapendolo.'),
  ],
};

const discorsoIndiretto: Category = {
  id: 'discorso-indiretto',
  group: 'grammar',
  name: 'Reporting what was said',
  description: 'Discorso indiretto: he says that, she said that, they asked whether.',
  tip: 'After a present verb of saying, nothing changes: dice che è stanco. After a past one, the tenses step back, as in English: present → imperfect, past → trapassato, future → past conditional. An order becomes di + infinitive, and a question is carried by se or by its question word.',
  phrases: [
    phrase('ds-1', 'He says he is tired.', 'Dice che è stanco.', ['he says', 'that', 'he is', 'tired'],
      'With dice in the present, the tense of the original words is kept.'),
    phrase('ds-2', 'She said she was tired.', 'Ha detto che era stanca.', ['she has', 'said', 'that', 'she was', 'tired'],
      'After a past verb, "I am" steps back to the imperfect: era.'),
    phrase('ds-3', 'He asked me if I wanted a coffee.', 'Mi ha chiesto se volevo un caffè.', ['to me', 'he has', 'asked', 'if', 'I wanted', 'a', 'coffee'],
      'A yes/no question is reported with se. Chiesto is the participle of chiedere.'),
    phrase('ds-4', 'They said they would come.', 'Hanno detto che sarebbero venuti.', ['they have', 'said', 'that', 'they would be', 'come'],
      'A future in the original words becomes the past conditional, not the simple one.'),
    phrase('ds-5', 'She told me to wait.', 'Mi ha detto di aspettare.', ['to me', 'she has', 'said', 'to', 'wait'],
      'A reported order is di + infinitive.'),
    phrase('ds-6', 'He asked where I lived.', 'Ha chiesto dove abitavo.', ['he has', 'asked', 'where', 'I lived'],
      'The question word stays, and the verb moves back to the imperfect.'),
  ],
};

// ----------------------------------------------------------------- B2 topics

const tecnologia: Category = {
  id: 'tecnologia',
  name: 'Technology',
  description: 'Phones, files, passwords and things that stop working.',
  phrases: [
    phrase('tec-1', 'I have to charge my phone.', 'Devo caricare il telefono.', ['I must', 'charge', 'the', 'phone'],
      'Italian says il telefono, not "my": whose it is goes without saying.'),
    phrase('tec-2', 'The connection is very slow.', 'La connessione è molto lenta.', ['the', 'connection', 'is', 'very', 'slow'],
      'Nouns in -zione and -sione are feminine. Lenta agrees; molto before an adjective never changes.'),
    phrase('tec-3', 'I have forgotten the password.', 'Ho dimenticato la password.', ['I have', 'forgotten', 'the', 'password'],
      'Many computing words are borrowed from English and never change in the plural.'),
    phrase('tec-4', 'Can you send me the file?', 'Puoi mandarmi il file?', ['you can', 'send me', 'the', 'file'],
      'With potere the pronoun can be attached to the infinitive: mandarmi.'),
    phrase('tec-5', 'I downloaded a new application.', 'Ho scaricato una nuova applicazione.', ['I have', 'downloaded', 'a', 'new', 'application'],
      'Scaricare is literally "to unload". Nuova may stand before its noun.'),
    phrase('tec-6', 'The screen is broken.', 'Lo schermo è rotto.', ['the', 'screen', 'is', 'broken'],
      'Before s + consonant the article is lo. Rotto is the participle of rompere.'),
  ],
};

const notizie: Category = {
  id: 'notizie',
  name: 'News and opinions',
  description: 'Talking about what is in the news and saying what you think.',
  phrases: [
    phrase('nw-1', 'Have you read the news?', 'Hai letto la notizia?', ['you have', 'read', 'the', 'news'],
      'Una notizia is one piece of news; letto here is the participle of leggere, not "bed".'),
    phrase('nw-2', 'In my opinion, it is a mistake.', 'Secondo me, è un errore.', ['according to', 'me', 'it is', 'a', 'mistake'],
      'Secondo me gives an opinion without needing the subjunctive.'),
    phrase('nw-3', 'I do not agree with you.', "Non sono d'accordo con te.", ['not', 'I am', 'in agreement', 'with', 'you'],
      "Essere d'accordo: Italian \"is\" in agreement. After con, \"you\" is te."),
    phrase('nw-4', 'The government has announced a new law.', 'Il governo ha annunciato una nuova legge.', ['the', 'government', 'has', 'announced', 'a', 'new', 'law'],
      'Legge as a noun is "law" (feminine); it is also "he reads".'),
    phrase('nw-5', 'On the one hand you are right.', 'Da un lato hai ragione.', ['from', 'one', 'side', 'you have', 'reason'],
      'Da un lato … dall\'altro, "on one hand … on the other", sets up a balanced view.'),
    phrase('nw-6', 'The elections are next month.', 'Le elezioni sono il mese prossimo.', ['the', 'elections', 'are', 'the', 'month', 'next'],
      'Il mese prossimo takes the article and no preposition.'),
  ],
};

const proverbi: Category = {
  id: 'proverbi',
  name: 'Proverbs',
  description: 'Sayings every Italian knows, word by word.',
  phrases: [
    phrase('pv-1', 'Better late than never.', 'Meglio tardi che mai.', ['better', 'late', 'than', 'never'],
      'When two adverbs are compared, "than" is che, not di.'),
    phrase('pv-2', 'Slow and steady wins the race.', 'Chi va piano va sano e va lontano.', ['whoever', 'goes', 'slowly', 'goes', 'healthy', 'and', 'goes', 'far'],
      'Chi + singular verb, "he who". The rhyme sano / lontano makes it stick.'),
    phrase('pv-3', 'Easier said than done.', "Tra il dire e il fare c'è di mezzo il mare.", ['between', 'the', 'saying', 'and', 'the', 'doing', 'there is', 'of', 'middle', 'the', 'sea'],
      'An infinitive with il becomes a noun: il dire, "saying". Literally the sea lies in between.'),
    phrase('pv-4', 'You snooze, you lose.', 'Chi dorme non piglia pesci.', ['whoever', 'sleeps', 'not', 'catches', 'fish'],
      'Pigliare is an informal word for prendere. He who sleeps catches no fish.'),
    phrase('pv-5', 'All that glitters is not gold.', 'Non è tutto oro quel che luccica.', ['not', 'is', 'all', 'gold', 'that', 'which', 'glitters'],
      'Quel che is quello che shortened, "that which". Some say riluce instead of luccica.'),
    phrase('pv-6', 'Appetite comes with eating.', "L'appetito vien mangiando.", ['the appetite', 'comes', 'eating'],
      'Vien is viene shortened, as proverbs like to do. The gerund means "by eating".'),
  ],
};

// ------------------------------------------------------------------------ C1

const congiuntivoImperfetto: Category = {
  id: 'congiuntivo-imperfetto',
  group: 'grammar',
  name: 'Subjunctive: imperfect',
  description: 'Congiuntivo imperfetto: opinions and wishes seen from the past.',
  tip: 'When the main verb is in the past or the conditional — pensavo che, volevo che, vorrei che — the subjunctive moves to the imperfect: -assi, -essi, -issi for io and tu, -asse, -esse, -isse for lui. Essere is irregular: fossi, fossi, fosse. With essere or avere in this tense plus a participle you get the pluperfect: fosse partita.',
  phrases: [
    phrase('ci-1', 'I thought you were at home.', 'Pensavo che tu fossi a casa.', ['I thought', 'that', 'you', 'were', 'at', 'home'],
      'Pensavo is past, so the subjunctive is imperfect: fossi, not sia.'),
    phrase('ci-2', 'I wanted him to come.', 'Volevo che venisse.', ['I wanted', 'that', 'he came'],
      'Volere che always takes the subjunctive; a past volevo calls for venisse.'),
    phrase('ci-3', 'If only I had more time!', 'Magari avessi più tempo!', ['if only', 'I had', 'more', 'time'],
      'Magari + imperfect subjunctive is a wish that is not true now.'),
    phrase('ci-4', 'It seemed to be raining.', 'Sembrava che piovesse.', ['it seemed', 'that', 'it rained'],
      'Sembrare che takes the subjunctive; the past sembrava makes it piovesse.'),
    phrase('ci-5', 'I did not know she had left.', 'Non sapevo che fosse partita.', ['not', 'I knew', 'that', 'she was', 'left'],
      'Fosse + participle is the pluperfect subjunctive: "had left". Partita agrees with her.'),
    phrase('ci-6', 'I would like you to stay.', 'Vorrei che tu restassi.', ['I would like', 'that', 'you', 'stayed'],
      'After vorrei che Italian normally uses the imperfect subjunctive, not the present.'),
  ],
};

const ipotetico2: Category = {
  id: 'ipotetico-2',
  group: 'grammar',
  name: 'If… (unreal)',
  description: 'Periodo ipotetico della possibilità e dell’irrealtà: if I had, if I had had.',
  tip: 'For something imagined now: se + imperfect subjunctive, then the conditional — se avessi i soldi, comprerei. For something that can no longer happen: se + pluperfect subjunctive, then the past conditional — se avessi studiato, avrei passato. In an if-clause, se is never followed by the conditional.',
  phrases: [
    phrase('se2-1', 'If I had the money, I would buy a house.', 'Se avessi i soldi, comprerei una casa.', ['if', 'I had', 'the', 'money', 'I would buy', 'a', 'house'],
      'Imagined now: avessi (imperfect subjunctive) + comprerei (conditional).'),
    phrase('se2-2', 'If I were you, I would go.', 'Se fossi in te, andrei.', ['if', 'I were', 'in', 'you', 'I would go'],
      'Italian says "if I were in you". Fossi is the imperfect subjunctive of essere.'),
    phrase('se2-3', 'If I had studied, I would have passed the exam.', "Se avessi studiato, avrei passato l'esame.", ['if', 'I had', 'studied', 'I would have', 'passed', 'the exam'],
      'Too late now: pluperfect subjunctive, then past conditional.'),
    phrase('se2-4', 'If you had called, I would have come.', 'Se mi avessi chiamato, sarei venuto.', ['if', 'me', 'you had', 'called', 'I would be', 'come'],
      'Avessi is both "I had" and "you had"; here mi shows that it was you who did not call.'),
    phrase('se2-5', 'If we could, we would help you.', 'Se potessimo, ti aiuteremmo.', ['if', 'we could', 'you', 'we would help'],
      'Potessimo: the noi form of the imperfect subjunctive ends in -ssimo.'),
    phrase('se2-6', 'If it had not rained, we would have gone out.', 'Se non fosse piovuto, saremmo usciti.', ['if', 'not', 'it were', 'rained', 'we would be', 'gone out'],
      'Weather verbs may take essere: fosse piovuto. Uscire takes essere too: saremmo usciti.'),
  ],
};

const passivo: Category = {
  id: 'passivo',
  group: 'grammar',
  name: 'Passive',
  description: 'La forma passiva: what was done, and by whom.',
  tip: 'Essere + past participle, with the participle agreeing with the subject, and da for "by": il libro è stato scritto da una donna. Venire can replace essere in simple tenses to stress the action — la lettera viene spedita — and andare + participle means "must be": il conto va pagato.',
  phrases: [
    phrase('pa-1', 'The book was written by a woman.', 'Il libro è stato scritto da una donna.', ['the', 'book', 'is', 'been', 'written', 'by', 'a', 'woman'],
      'Passive in the past: è stato + participle. "By" is da.'),
    phrase('pa-2', 'The house was built by grandfather.', 'La casa è stata costruita dal nonno.', ['the', 'house', 'is', 'been', 'built', 'by the', 'grandfather'],
      'Both participles agree with casa: stata costruita. Da + il = dal.'),
    phrase('pa-3', 'The letter is being sent tomorrow.', 'La lettera viene spedita domani.', ['the', 'letter', 'comes', 'sent', 'tomorrow'],
      'Venire + participle is a passive that stresses the action rather than the result.'),
    phrase('pa-4', 'The bill must be paid today.', 'Il conto va pagato oggi.', ['the', 'bill', 'goes', 'paid', 'today'],
      'Andare + participle means "has to be": va pagato = deve essere pagato.'),
    phrase('pa-5', 'The museum will be opened next year.', "Il museo sarà aperto l'anno prossimo.", ['the', 'museum', 'will be', 'opened', 'the year', 'next'],
      'Future passive: sarà + participle. Aperto is the irregular participle of aprire.'),
    phrase('pa-6', 'The thieves were arrested.', 'I ladri sono stati arrestati.', ['the', 'thieves', 'are', 'been', 'arrested'],
      'No "by" is needed when who did it is unknown or obvious. Everything is plural.'),
  ],
};

const remoto: Category = {
  id: 'remoto',
  group: 'grammar',
  name: 'Historic past',
  description: 'Passato remoto: the past tense of novels, history and the South.',
  tip: 'In speech most Italians use the passato prossimo, but books, history and much of southern Italy use the passato remoto for finished events. Regular he/she forms end in an accented vowel — andò, finì — and they forms in -rono (-ere verbs also have forms in -ette: credette). Many common verbs are irregular in io, lui and loro: vidi, disse, nacque. Learn to recognise it before you try to use it.',
  phrases: [
    phrase('prm-1', 'Dante was born in Florence.', 'Dante nacque a Firenze.', ['Dante', 'was born', 'in', 'Florence'],
      'Nacque is the irregular passato remoto of nascere, usual for people from history.'),
    phrase('prm-2', 'He went away without speaking.', 'Andò via senza parlare.', ['he went', 'away', 'without', 'speaking'],
      'Regular -are verbs end in -ò for he/she. Senza takes the infinitive.'),
    phrase('prm-3', 'They arrived at night.', 'Arrivarono di notte.', ['they arrived', 'of', 'night'],
      'The loro form ends in -rono. Di notte is "at night".'),
    phrase('prm-4', 'I saw the sea for the first time.', 'Vidi il mare per la prima volta.', ['I saw', 'the', 'sea', 'for', 'the', 'first', 'time'],
      'Vidi is the irregular io form of vedere. Volta is "time" as an occasion.'),
    phrase('prm-5', 'She said nothing.', 'Non disse niente.', ['not', 'she said', 'nothing'],
      'Disse is from dire. The double negative non … niente is normal Italian.'),
    phrase('prm-6', 'The war ended in the spring.', 'La guerra finì in primavera.', ['the', 'war', 'ended', 'in', 'spring'],
      'Regular -ire verbs end in -ì. Seasons take in with no article.'),
  ],
};

const formale: Category = {
  id: 'formale',
  name: 'Formal writing',
  description: 'The set phrases of letters and emails to people you do not know.',
  phrases: [
    phrase('frm-1', 'I am writing to you about your request.', 'Le scrivo in merito alla sua richiesta.', ['to you', 'I write', 'in', 'merit', 'to the', 'your', 'request'],
      'Formal letters use Lei: Le is "to you", sua is "your". In merito a is "regarding".'),
    phrase('frm-2', 'I look forward to your reply.', 'Resto in attesa di una sua risposta.', ['I remain', 'in', 'waiting', 'of', 'a', 'your', 'reply'],
      'A standard closing line: literally "I remain in waiting of a reply of yours".'),
    phrase('frm-3', 'Kind regards.', 'Le porgo cordiali saluti.', ['to you', 'I offer', 'cordial', 'greetings'],
      'The full form of the sign-off; Cordiali saluti alone is just as common. Distinti saluti is more formal.'),
    phrase('frm-4', 'I would be grateful if you could reply.', 'Le sarei grato se potesse rispondere.', ['to you', 'I would be', 'grateful', 'if', 'you could', 'reply'],
      'Se + imperfect subjunctive (potesse) with the conditional. A woman writes grata.'),
    phrase('frm-5', 'Please find the document attached.', 'In allegato trova il documento.', ['in', 'attachment', 'you find', 'the', 'document'],
      'Trova is the Lei form: "you (will) find". In allegato is "attached".'),
    phrase('frm-6', 'Thank you for your attention.', "La ringrazio per l'attenzione.", ['you', 'I thank', 'for', 'the attention'],
      'Ringraziare takes a direct object, so formal "you" is La, not Le.'),
  ],
};

// ------------------------------------------------------------------------ C2

const modiDiDire: Category = {
  id: 'modi-di-dire',
  name: 'Idioms',
  description: 'Expressions that mean something other than their words.',
  phrases: [
    phrase('idi-1', 'Good luck!', 'In bocca al lupo!', ['in', 'mouth', 'to the', 'wolf'],
      'Literally "into the wolf\'s mouth". The traditional answer is Crepi! — "may it die".'),
    phrase('idi-2', 'It is not my strong point.', 'Non è il mio forte.', ['not', 'is', 'the', 'my', 'strong point'],
      'Forte used as a noun: the thing you are good at.'),
    phrase('idi-3', 'It costs an arm and a leg.', 'Costa un occhio della testa.', ['it costs', 'an', 'eye', 'of the', 'head'],
      'Italians pay with "an eye of the head".'),
    phrase('idi-4', 'I have had enough.', 'Ne ho abbastanza.', ['of it', 'I have', 'enough'],
      'Ne stands for whatever you are tired of. Abbastanza never changes.'),
    phrase('idi-5', 'Speak of the devil.', 'Parli del diavolo.', ['you speak', 'of the', 'devil'],
      'The full saying goes on: e spuntano le corna, "and the horns appear".'),
    phrase('idi-6', 'It is pouring down.', 'Piove a catinelle.', ['it rains', 'by', 'basins'],
      'A catinella is a washbasin: it rains "by the basinful".'),
  ],
};

const colloquiale: Category = {
  id: 'colloquiale',
  name: 'Everyday speech',
  description: 'Short things Italians say all day that textbooks leave out.',
  phrases: [
    phrase('col-1', 'I do not feel like it.', 'Non mi va.', ['not', 'to me', 'it goes'],
      'Mi va, "it goes for me", means "I feel like it". Add di + infinitive to say what.'),
    phrase('col-2', 'Forget it, it does not matter.', 'Lascia perdere, non importa.', ['let', 'lose', 'not', 'it matters'],
      'Lasciare + infinitive again: "let it be lost". Said to end an argument.'),
    phrase('col-3', 'It is not worth it.', 'Non ne vale la pena.', ['not', 'of it', 'is worth', 'the', 'trouble'],
      'Valere la pena is "to be worth the trouble". Ne is "of it".'),
    phrase('col-4', 'I cannot take any more.', 'Non ce la faccio più.', ['not', 'there', 'it', 'I make', 'more'],
      'Farcela, "to manage", always carries ce la. Non … più is "no longer".'),
    phrase('col-5', 'What a bore this film is!', 'Che barba questo film!', ['what', 'beard', 'this', 'film'],
      'Literally "what a beard". Che + noun makes an exclamation.'),
    phrase('col-6', 'Come on, hurry up, it is late!', 'Dai, sbrigati, è tardi!', ['come on', 'hurry yourself', 'it is', 'late'],
      'Dai (from dare) is the all-purpose "come on". Sbrigarsi is reflexive: sbrigati.'),
  ],
};

export const advancedCategories: Category[] = [
  // B1
  comparativi, indiretti, ne, relativi, ipotetico, siImpersonale, imperativoPronomi, causativi, futuroAnteriore,
  condizionalePassato, colloquio, ambiente, reclami,
  // B2
  congiuntivo, congiuntivoPassato, trapassato, combinati, gerundio, discorsoIndiretto, tecnologia, notizie, proverbi,
  // C1
  congiuntivoImperfetto, ipotetico2, passivo, remoto, formale,
  // C2
  modiDiDire, colloquiale,
];
