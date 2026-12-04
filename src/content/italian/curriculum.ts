import type { Category } from '../types';
import type { Curriculum } from '../levels';

/**
 * Where each Italian subject sits on the CEFR scale, and what belongs at each level.
 *
 * A1 to B2 follow the University of Genoa's "Sillabo della lingua italiana" (2020): a point is
 * placed at the level where the syllabus expects a learner to produce it, not merely to recognise
 * it. So the future and the conditional are B1 (they are met at A2 but produced at B1), and
 * reflexive verbs are A1. The syllabus does not cover C1 and C2; those two lists are written from
 * general knowledge and marked unsourced.
 *
 * The placement of our own subjects is a judgement made by comparing their sentences with that
 * syllabus. It has not been reviewed by a teacher.
 */
export const placement: Record<string, Pick<Category, 'level' | 'starter' | 'outcome' | 'covers'>> = {
  basics: {
    level: 'A1',
    starter: true,
    outcome: 'Say thank you and sorry, ask someone to repeat or slow down, and say you do not understand.',
    covers: ['politeness', 'asking for help', 'not understanding'],
  },
  starters: {
    level: 'A1',
    starter: true,
    outcome: 'Greet someone, say you are learning Italian, and keep a first chat going.',
    covers: ['greetings', 'small talk', 'invitations'],
  },
  presente: {
    level: 'A1',
    starter: true,
    outcome: 'Say what you and other people do now or regularly, with the endings for each person.',
    covers: ['-are, -ere, -ire verbs', 'io to loro'],
  },
  people: {
    level: 'A1',
    outcome: 'Ask and say names, ages, where someone is from, their work and what they like.',
    covers: ['names and ages', 'home and work', 'likes'],
  },
  family: {
    level: 'A1',
    outcome: 'Introduce your relatives and say who they are, where they live and how old they are.',
    covers: ['relatives', 'my and your', 'ages'],
  },
  food: {
    level: 'A1',
    outcome: 'Ask for a table, order food and drink, say what you cannot eat, and ask for the bill.',
    covers: ['ordering', 'food and drink', 'paying'],
  },
  directions: {
    level: 'A1',
    outcome: 'Ask the way and follow simple directions, ask prices and sizes, and pay.',
    covers: ['left and right', 'prices', 'shops'],
  },
  weather: {
    level: 'A1',
    outcome: 'Talk about the weather, tell the time, and name the days and seasons.',
    covers: ['weather', 'clock times', 'days'],
  },
  home: {
    level: 'A1',
    outcome: 'Describe where you live and what you do at home through the day.',
    covers: ['rooms', 'routines', 'household things'],
  },
  riflessivi: {
    level: 'A1',
    outcome: 'Talk about your routine with verbs like getting up, getting dressed and feeling well.',
    covers: ['mi, ti, si, ci, vi', 'daily routine'],
  },
  travel: {
    level: 'A2',
    outcome: 'Buy tickets, check in, ask about times and delays, and deal with a lost passport.',
    covers: ['stations and hotels', 'tickets', 'problems'],
  },
  health: {
    level: 'A2',
    outcome: 'Say what hurts and how you feel, ask for a doctor, and follow simple advice.',
    covers: ['the body', 'feelings', 'the doctor'],
  },
  passato: {
    level: 'A2',
    outcome: 'Say what you did and where you went, choosing between avere and essere.',
    covers: ['avere or essere', 'past participles'],
  },
  imperfetto: {
    level: 'A2',
    outcome: 'Describe how things were and what you used to do, and set the scene for a story.',
    covers: ['used to', 'was doing', 'descriptions'],
  },
  futuro: {
    level: 'B1',
    outcome: 'Talk about plans and make predictions about what will happen.',
    covers: ['will', 'plans', 'predictions'],
  },
  condizionale: {
    level: 'B1',
    outcome: 'Ask politely, give advice, and say what you would do.',
    covers: ['would, could, should', 'polite requests'],
  },
  comparativi: {
    level: 'B1',
    outcome: 'Compare people and things, and say which is the best.',
    covers: ['more and less than', 'as … as', 'the best', '-issimo'],
  },
  indiretti: {
    level: 'B1',
    outcome: 'Say who you give, tell, write or phone something to.',
    covers: ['gli and le', 'to me, to you', 'giving and telling'],
  },
  ne: {
    level: 'B1',
    outcome: 'Talk about amounts and topics without repeating the noun.',
    covers: ['of them', 'about it', 'quantities'],
  },
  relativi: {
    level: 'B1',
    outcome: 'Join two sentences with who, which, that and whoever.',
    covers: ['che', 'cui', 'chi'],
  },
  ipotetico: {
    level: 'B1',
    outcome: 'Say what happens, or will happen, if something else does.',
    covers: ['se + present', 'se + future', 'offers and orders'],
  },
  'si-impersonale': {
    level: 'B1',
    outcome: 'Say what people in general do, and what is or is not allowed.',
    covers: ['one / people', 'rules', 'are sold'],
  },
  'imperativo-pronomi': {
    level: 'B1',
    outcome: 'Give friendly orders with the pronoun attached: tell me, call him, sit down.',
    covers: ['dimmi, dammi', 'chiamalo', 'negative orders'],
  },
  causativi: {
    level: 'B1',
    outcome: 'Say that you make, have or let someone do something.',
    covers: ['fare + infinitive', 'lasciare + infinitive'],
  },
  'futuro-anteriore': {
    level: 'B1',
    outcome: 'Say what will be finished by a point in the future, and guess about the past.',
    covers: ['will have done', 'must have'],
  },
  'condizionale-passato': {
    level: 'B1',
    outcome: 'Say what you would or should have done, and report a past promise.',
    covers: ['would have', 'should have', 'said he would'],
  },
  colloquio: {
    level: 'B1',
    outcome: 'Talk about your work and get through the questions of a job interview.',
    covers: ['job interviews', 'experience', 'formal Lei'],
  },
  ambiente: {
    level: 'B1',
    outcome: 'Talk about the climate, recycling and getting around without a car.',
    covers: ['climate', 'recycling', 'transport'],
  },
  reclami: {
    level: 'B1',
    outcome: 'Say politely that something is wrong and ask for it to be put right.',
    covers: ['faults', 'refunds', 'the manager'],
  },
  congiuntivo: {
    level: 'B2',
    outcome: 'Give opinions, hopes and wishes with penso che, spero che and voglio che.',
    covers: ['penso che', 'spero che', 'benché'],
  },
  'congiuntivo-passato': {
    level: 'B2',
    outcome: 'Say what you think, hope or regret about something that has already happened.',
    covers: ['che sia partito', 'che abbia capito'],
  },
  trapassato: {
    level: 'B2',
    outcome: 'Say what had already happened before something else in the past.',
    covers: ['had done', 'already', 'never before'],
  },
  combinati: {
    level: 'B2',
    outcome: 'Use two pronouns together: give it to me, I will tell him.',
    covers: ['me lo, te lo', 'glielo', 'me ne vado'],
  },
  gerundio: {
    level: 'B2',
    outcome: 'Say how, when or why something happens with a single -ando or -endo word.',
    covers: ['by doing', 'having done', 'pur + gerund'],
  },
  'discorso-indiretto': {
    level: 'B2',
    outcome: 'Report what someone said, asked or told you to do.',
    covers: ['said that', 'asked if', 'told me to'],
  },
  tecnologia: {
    level: 'B2',
    outcome: 'Deal with phones, files and passwords, and say what is not working.',
    covers: ['devices', 'the internet', 'faults'],
  },
  notizie: {
    level: 'B2',
    outcome: 'Talk about the news, agree and disagree, and weigh two sides.',
    covers: ['opinions', 'agreeing', 'politics'],
  },
  proverbi: {
    level: 'B2',
    outcome: 'Recognise six sayings every Italian knows and see how each is built.',
    covers: ['sayings', 'chi + verb', 'word order'],
  },
  'congiuntivo-imperfetto': {
    level: 'C1',
    outcome: 'Report past opinions and wishes, and say what you wish were true.',
    covers: ['pensavo che', 'vorrei che', 'magari'],
  },
  'ipotetico-2': {
    level: 'C1',
    outcome: 'Imagine what you would do, and what would have happened if things had gone differently.',
    covers: ['if I had', 'if I had had', 'would have'],
  },
  passivo: {
    level: 'C1',
    outcome: 'Say what is, was or must be done, and by whom.',
    covers: ['essere + participle', 'venire', 'va pagato'],
  },
  remoto: {
    level: 'C1',
    outcome: 'Recognise the past tense of novels and history books.',
    covers: ['andò, finì', 'irregular forms', 'reading'],
  },
  formale: {
    level: 'C1',
    outcome: 'Open and close a formal letter or email in the expected phrases.',
    covers: ['formal Lei', 'set phrases', 'sign-offs'],
  },
  'modi-di-dire': {
    level: 'C2',
    outcome: 'Understand and use expressions that do not mean what their words say.',
    covers: ['idioms', 'literal meanings'],
  },
  colloquiale: {
    level: 'C2',
    outcome: 'Follow the short everyday phrases that textbooks leave out.',
    covers: ['mi va', 'ce la faccio', 'exclamations'],
  },
};

export const curriculum: Curriculum = {
  A1: {
    grammar: [
      { name: 'Present tense: essere, avere and regular verbs (presente)', subject: 'presente' },
      { name: 'Present of common irregular verbs (andare, fare, stare, venire…)' },
      { name: 'Modal verbs: dovere, potere, volere' },
      { name: 'Reflexive verbs (mi, ti, si, ci, vi)', subject: 'riflessivi' },
      { name: 'Articles: il, lo, la, i, gli, le and un, uno, una' },
      { name: 'Gender and number of nouns and adjectives' },
      { name: 'Subject pronouns, informal tu and formal Lei' },
      { name: 'Mi piace / mi piacciono' },
      { name: "C'è / ci sono" },
      { name: 'Stare + gerund, stare per + infinitive' },
      { name: 'Prepositions of place: in, a, da' },
      { name: 'Numbers, cardinal and ordinal' },
    ],
    themes: [
      'greetings and introductions', 'personal details', 'family', 'the body', 'colours and shapes', 'the home',
      'daily life and free time', 'telling the time', 'shopping', 'directions and transport', 'bar and restaurant',
      'clothes', 'weekend and holiday plans', 'weather',
    ],
  },
  A2: {
    grammar: [
      { name: 'Past tense (passato prossimo): avere or essere, participles', subject: 'passato' },
      { name: 'Imperfect (imperfetto)', subject: 'imperfetto' },
      { name: 'Passato prossimo or imperfetto: which to use' },
      { name: 'Direct object pronouns (mi, ti, lo, la, li, le)' },
      { name: 'Imperative, informal and formal' },
      { name: 'Possessives, and with family members' },
      { name: 'Prepositions joined to articles (al, della, nel…)' },
      { name: 'Demonstratives: questo, quello' },
      { name: 'Ci for a place; ci vuole / ci vogliono' },
      { name: 'Partitive article (del, della, dei…)' },
      { name: 'Indefinites: molto, tanto, poco, troppo, nessuno, niente' },
      { name: 'Position of adjectives and adverbs' },
    ],
    themes: [
      'the city', 'describing people', 'public offices', 'university life', 'parties and invitations', 'eating out',
      'sport', 'childhood and past habits', 'holidays', 'feelings', 'public transport', 'pharmacy and doctor',
      'the airport', 'cinema', 'renting a home', 'work', 'nature and animals',
    ],
  },
  B1: {
    grammar: [
      { name: 'Future (futuro semplice)', subject: 'futuro' },
      { name: 'Future perfect (futuro anteriore)', subject: 'futuro-anteriore' },
      { name: 'Conditional (condizionale presente)', subject: 'condizionale' },
      { name: 'Past conditional (condizionale passato)', subject: 'condizionale-passato' },
      { name: 'If-sentences, real (periodo ipotetico, 1st type)', subject: 'ipotetico' },
      { name: 'Indirect object pronouns (mi, ti, gli, le…)', subject: 'indiretti' },
      { name: 'Ne for quantity and topic', subject: 'ne' },
      { name: 'Impersonal and passive si', subject: 'si-impersonale' },
      { name: 'Comparatives and superlatives', subject: 'comparativi' },
      { name: 'Relative pronouns: che, cui, il quale, chi', subject: 'relativi' },
      { name: 'Imperative with a pronoun', subject: 'imperativo-pronomi' },
      { name: 'Fare and lasciare + infinitive (causatives)', subject: 'causativi' },
    ],
    themes: [
      'future plans', 'weather forecasts', 'diet, recipes and wine', 'character and relationships', 'gifts', 'music',
      'health and specialists', 'news and television', 'villages and traditions', 'job interviews', 'the environment',
      'complaints', 'books and biographies', 'the internet',
    ],
  },
  B2: {
    grammar: [
      { name: 'Present subjunctive (congiuntivo presente)', subject: 'congiuntivo' },
      { name: 'Past subjunctive (congiuntivo passato)', subject: 'congiuntivo-passato' },
      { name: 'Indicative or subjunctive: which to use' },
      { name: 'Pluperfect (trapassato prossimo)', subject: 'trapassato' },
      { name: 'Sequence of tenses (concordanza dei tempi)' },
      { name: 'Combined pronouns (me lo, glielo, ce ne…)', subject: 'combinati' },
      { name: 'Imperative with two pronouns' },
      { name: 'Gerund, present and past', subject: 'gerundio' },
      { name: 'Infinitive, present and past' },
      { name: 'Direct and reported speech', subject: 'discorso-indiretto' },
      { name: 'Conjunctions that take the indicative or the subjunctive' },
    ],
    themes: [
      'professions and the workplace', 'proverbs', 'advertising', 'technology', 'the health system', 'history',
      'crime and journalism', 'politics and institutions', 'art', 'economy and finance',
    ],
  },
  C1: {
    unsourced: true,
    grammar: [
      { name: 'Imperfect and pluperfect subjunctive', subject: 'congiuntivo-imperfetto' },
      { name: 'If-sentences, possible and impossible (2nd and 3rd type)', subject: 'ipotetico-2' },
      { name: 'Passive forms', subject: 'passivo' },
      { name: 'Historic past (passato remoto)', subject: 'remoto' },
    ],
    themes: ['academic and professional writing', 'literature', 'register and style'],
  },
  C2: {
    unsourced: true,
    grammar: [{ name: 'Fine points of style, register and idiom, with no new tenses' }],
    themes: ['idiom and colloquial speech', 'specialist texts'],
  },
};
