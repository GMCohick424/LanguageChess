import { advancedCategories } from './advanced';
import { phrase, type Category, type Lexicon } from '../types';
import { grammarCategories, grammarLexicon } from './grammar';
import { lexicon as topicLexicon } from './lexicon';
import { moreCategories, openPatches, situations } from './more';
export { wordInfo } from './wordinfo';
export { families } from './families';
export { curriculum, placement } from './curriculum';

export const lexicon: Lexicon = { ...topicLexicon, ...grammarLexicon };

const travel: Category = {
  id: 'travel',
  name: 'Travel',
  description: 'Stations, tickets, hotels and getting around.',
  phrases: [
    phrase('tr-1', 'Where is the station?', "Dov'è la stazione?", ['where is', 'the', 'station'],
      "Dov'è is dove (where) + è (is) squeezed together. Use it for one thing; for several, say Dove sono."),
    phrase('tr-2', 'I would like a ticket to Rome.', 'Vorrei un biglietto per Roma.', ['I would like', 'a', 'ticket', 'for', 'Rome'],
      "Vorrei (I would like) is the polite way to ask for anything. Per means 'for', and is how you name a destination on a ticket."),
    phrase('tr-3', 'What time does the train leave?', 'A che ora parte il treno?', ['at', 'what', 'hour', 'leaves', 'the', 'train'],
      "A che ora literally means 'at what hour'. Italian puts the verb before the subject here: parte il treno."),
    phrase('tr-4', 'I have a reservation.', 'Ho una prenotazione.', ['I have', 'a', 'reservation'],
      "Ho is 'I have' — Italian drops 'io' because the verb ending already says who. Prenotazione is feminine, so it takes una."),
    phrase('tr-5', 'How much does the ticket cost?', 'Quanto costa il biglietto?', ['how much', 'costs', 'the', 'ticket'],
      "Quanto costa works for any single item. For several things, use Quanto costano."),
    phrase('tr-6', 'I lost my passport.', 'Ho perso il mio passaporto.', ['I have', 'lost', 'the', 'my', 'passport'],
      "Ho perso is the past tense: 'I have lost'. Italian says 'the my passport' — il mio — keeping the article before 'my'."),
    phrase('tr-7', 'Is the hotel near here?', "L'albergo è qui vicino?", ['the hotel', 'is', 'here', 'near'],
      "L' is the article before a vowel (lo/la shortened). A statement becomes a question just by raising your voice at the end."),
    phrase('tr-8', 'I need a taxi.', 'Ho bisogno di un taxi.', ['I have', 'need', 'of', 'a', 'taxi'],
      "Avere bisogno di — 'to have need of' — is how Italian says 'to need'. The di is required."),
    phrase('tr-9', 'The flight is delayed.', 'Il volo è in ritardo.', ['the', 'flight', 'is', 'in', 'delay'],
      "In ritardo means 'late' or 'delayed'; the opposite is in anticipo (early) and on time is in orario."),
    phrase('tr-10', 'Can you help me, please?', 'Mi può aiutare, per favore?', ['me', 'can you', 'help', 'for', 'favor'],
      "Può is the formal 'you can', right for strangers. With a friend you would say Mi puoi aiutare."),
    phrase('tr-11', 'Where is the bathroom?', "Dov'è il bagno?", ['where is', 'the', 'bathroom'],
      "Bagno is masculine, so it takes il. You will also see toilette and servizi on signs."),
    phrase('tr-12', 'A room for two nights.', 'Una camera per due notti.', ['a', 'room', 'for', 'two', 'nights'],
      "Camera is a room in a hotel (not a camera!). Notti is the plural of notte: -e becomes -i."),
  ],
};

const starters: Category = {
  id: 'starters',
  name: 'Conversation starters',
  description: 'Break the ice and keep a chat going.',
  phrases: [
    phrase('cs-1', 'Hi, how are you?', 'Ciao, come stai?', ['hi', 'how', 'are you'],
      "Stai is the informal 'you are' for how someone feels. To a stranger or elder, say Come sta."),
    phrase('cs-2', 'Nice to meet you.', 'Piacere di conoscerti.', ['pleasure', 'of', 'to meet you'],
      "Conoscerti is conoscere (to meet/know) with ti (you) attached to the end. Formal version: Piacere di conoscerla."),
    phrase('cs-3', 'What a beautiful day today!', 'Che bella giornata oggi!', ['what', 'beautiful', 'day', 'today'],
      "Che + adjective + noun makes an exclamation: Che bella giornata! Giornata is the day as lived, morning to evening; giorno is the neutral unit of time. The two overlap."),
    phrase('cs-4', 'Excuse me, do you speak English?', 'Scusa, parli inglese?', ['excuse me', 'do you speak', 'English'],
      "Scusa is informal; use Scusi with strangers. Languages are not capitalised in Italian: inglese, italiano."),
    phrase('cs-5', 'I am learning Italian.', "Sto imparando l'italiano.", ['I am', 'learning', 'Italian'],
      "Sto + -ando/-endo is 'I am doing' right now. Languages usually take the article (l'italiano), though it is often dropped after parlare: parli inglese."),
    phrase('cs-6', 'Can I sit here?', 'Posso sedermi qui?', ['can I', 'sit down', 'here'],
      "Posso is 'I can / may I'. Sedermi is sedere (to sit) with mi (myself) attached — 'to seat myself'."),
    phrase('cs-7', 'What are you doing this evening?', 'Cosa fai questa sera?', ['what', 'do you do', 'this', 'evening'],
      "Fai is the informal 'you do' from fare. Questa sera is often shortened to stasera."),
    phrase('cs-8', 'Do you come here often?', 'Vieni qui spesso?', ['do you come', 'here', 'often'],
      "No word for 'do' is needed: Vieni alone means 'do you come'. Spesso means 'often'."),
    phrase('cs-9', 'I really like this place.', 'Mi piace molto questo posto.', ['to me', 'is pleasing', 'a lot', 'this', 'place'],
      "Mi piace is literally 'it pleases me' — the thing liked is the subject. For plural things, use Mi piacciono."),
    phrase('cs-10', 'How is it going today?', 'Come va oggi?', ['how', 'it goes', 'today'],
      "Come va is the everyday, informal 'how's it going'. With a stranger, Come sta? is safer. A common reply is Tutto bene."),
    phrase('cs-11', 'Do you want a coffee?', 'Vuoi un caffè?', ['do you want', 'a', 'coffee'],
      "Vuoi is the informal 'you want'. Un caffè in Italy means an espresso unless you say otherwise."),
    phrase('cs-12', 'See you tomorrow!', 'Ci vediamo domani!', ['each other', 'we see', 'tomorrow'],
      "Ci vediamo is literally 'we see each other'. Swap the last word freely: Ci vediamo dopo, Ci vediamo stasera."),
  ],
};

const people: Category = {
  id: 'people',
  name: 'Getting to know someone',
  description: 'Names, home, work and what people like.',
  phrases: [
    phrase('pe-1', 'What is your name?', 'Come ti chiami?', ['how', 'yourself', 'you call'],
      "Literally 'How do you call yourself?' Ti is the informal 'yourself'; formal is Come si chiama."),
    phrase('pe-2', 'My name is Marco.', 'Mi chiamo Marco.', ['myself', 'I call', 'Marco'],
      "Literally 'I call myself Marco'. Mi chiamo is the standard way to give your name."),
    phrase('pe-3', 'Where are you from?', 'Di dove sei?', ['from', 'where', 'are you'],
      "Di dove sei — 'of where are you' — asks for your origin. Answer with Sono di + city."),
    phrase('pe-4', 'I come from the United States.', 'Vengo dagli Stati Uniti.', ['I come', 'from the', 'States', 'United'],
      "Dagli is da (from) + gli (the, plural). Adjectives usually follow the noun, so it is Stati Uniti: 'States United'."),
    phrase('pe-5', 'What work do you do?', 'Che lavoro fai?', ['what', 'work', 'do you do'],
      "Che lavoro fai is the natural way to ask someone's job — literally 'what work do you do'."),
    phrase('pe-6', 'How old are you?', 'Quanti anni hai?', ['how many', 'years', 'do you have'],
      "Italian 'has' years rather than 'being' old: Quanti anni hai — 'how many years do you have'. Answer: Ho ... anni."),
    phrase('pe-7', 'Do you have brothers or sisters?', 'Hai fratelli o sorelle?', ['do you have', 'brothers', 'or', 'sisters'],
      "Hai is the informal 'you have'. Fratelli can mean brothers or siblings in general."),
    phrase('pe-8', 'What do you like to do?', 'Cosa ti piace fare?', ['what', 'to you', 'is pleasing', 'to do'],
      "Ti piace is 'it pleases you'. Follow it with an infinitive (fare) to ask about activities."),
    phrase('pe-9', 'I like to play chess.', 'Mi piace giocare a scacchi.', ['to me', 'is pleasing', 'to play', 'at', 'chess'],
      "Giocare a is used for games and sports: giocare a scacchi, giocare a tennis. The game is always plural: scacchi."),
    phrase('pe-10', 'Where do you live now?', 'Dove abiti adesso?', ['where', 'do you live', 'now'],
      "Abitare is 'to live' in the sense of residing; vivere also works. Adesso and ora both mean 'now'."),
    phrase('pe-11', 'I live in a small city.', 'Abito in una piccola città.', ['I live', 'in', 'a', 'small', 'city'],
      "Piccola agrees with città (feminine). Città never changes in the plural: una città, due città."),
    phrase('pe-12', 'What is your favorite food?', 'Qual è il tuo cibo preferito?', ['which', 'is', 'the', 'your', 'food', 'favorite'],
      "Qual drops its final e before è. Note the article with possessives — il tuo — and the adjective after the noun."),
    phrase('pe-13', 'I work as a teacher.', 'Lavoro come insegnante.', ['I work', 'as', 'teacher'],
      "No article with professions after come: Lavoro come insegnante. You can also say Faccio l'insegnante."),
  ],
};

const food: Category = {
  id: 'food',
  name: 'Food & dining',
  description: 'Ordering, asking and paying at the table.',
  phrases: [
    phrase('fo-1', 'A table for two, please.', 'Un tavolo per due, per favore.', ['a', 'table', 'for', 'two', 'for', 'favor'],
      "Per appears twice with two jobs: 'for' two people, and in per favore (please — literally 'as a favour')."),
    phrase('fo-2', 'Can I see the menu?', 'Posso vedere il menù?', ['can I', 'see', 'the', 'menu'],
      "Posso + infinitive is 'may I ...'. Menù is stressed on the last syllable; it is also written menu, without the accent."),
    phrase('fo-3', 'I would like a margherita pizza.', 'Vorrei una pizza margherita.', ['I would like', 'a', 'pizza', 'margherita'],
      "Pizza is feminine, so una. Vorrei is softer than Voglio (I want), and is what you should use when ordering."),
    phrase('fo-4', 'The bill, please.', 'Il conto, per favore.', ['the', 'bill', 'for', 'favor'],
      "Il conto is the bill. In Italy you normally have to ask for it — it will not arrive on its own."),
    phrase('fo-5', 'A glass of red wine.', 'Un bicchiere di vino rosso.', ['a', 'glass', 'of', 'wine', 'red'],
      "Colour comes after the noun: vino rosso, 'wine red'. Di links the container to its contents."),
    phrase('fo-6', "I don't eat meat.", 'Non mangio carne.', ['not', 'I eat', 'meat'],
      "Non goes straight before the verb to make it negative. Non mangio la carne, with the article, is also heard."),
    phrase('fo-7', 'It is really very good!', 'È davvero molto buono!', ['it is', 'really', 'very', 'good'],
      "Buono describes food that tastes good; bene describes how something is done. Davvero means 'really'."),
    phrase('fo-8', 'What do you recommend for us?', 'Cosa ci consiglia?', ['what', 'to us', 'do you recommend'],
      "Consiglia is the formal 'you recommend', right for a waiter. Ci means 'to us'."),
    phrase('fo-9', 'I am allergic to walnuts.', 'Sono allergico alle noci.', ['I am', 'allergic', 'to the', 'walnuts'],
      "Noci are walnuts specifically; nuts in general are frutta a guscio. Alle is a (to) + le (the, feminine plural). A woman would say Sono allergica."),
    phrase('fo-10', 'Still water, please.', 'Acqua naturale, per favore.', ['water', 'still', 'for', 'favor'],
      "Naturale is still water; frizzante or gassata is sparkling. You will usually be asked which you want."),
    phrase('fo-11', 'I am very hungry.', 'Ho molta fame.', ['I have', 'much', 'hunger'],
      "Italian 'has' hunger rather than 'being' hungry: Ho fame. Molta agrees with fame, which is feminine."),
    phrase('fo-12', 'A coffee and a croissant.', 'Un caffè e un cornetto.', ['a', 'coffee', 'and', 'a', 'croissant'],
      "E is 'and' (è with an accent is 'is'). A cornetto is the Italian breakfast pastry, often called brioche in the north."),
  ],
};

const directions: Category = {
  id: 'directions',
  name: 'Directions & shopping',
  description: 'Finding places, prices and paying.',
  phrases: [
    phrase('di-1', 'How much does this cost?', 'Quanto costa questo?', ['how much', 'costs', 'this'],
      "Questo is 'this' for a masculine thing; questa for feminine. Pointing and saying Quanto costa? works too."),
    phrase('di-2', 'Turn left.', 'Giri a sinistra.', ['turn', 'to', 'left'],
      "Giri is the formal command 'turn'. A sinistra / a destra — Italian says 'to left', with no 'the'."),
    phrase('di-3', 'Go straight ahead.', 'Vada sempre dritto.', ['go', 'always', 'straight'],
      "Vada is the formal command 'go'. Sempre dritto is literally 'always straight' — keep going straight on."),
    phrase('di-4', 'Is it far from here?', 'È lontano da qui?', ['is it', 'far', 'from', 'here'],
      "Lontano da is 'far from'. The opposite is vicino a, 'near to'."),
    phrase('di-5', 'Where is the pharmacy?', "Dov'è la farmacia?", ['where is', 'the', 'pharmacy'],
      "Farmacia is feminine, so la. Look for the green cross sign."),
    phrase('di-6', 'Can I pay by card?', 'Posso pagare con la carta?', ['can I', 'pay', 'with', 'the', 'card'],
      "Con la carta is 'with the card'. For cash, say in contanti."),
    phrase('di-7', 'It is too expensive.', 'È troppo caro.', ['it is', 'too', 'expensive'],
      "Caro means expensive (and also 'dear'). Troppo is 'too much'; for a feminine thing, troppo cara."),
    phrase('di-8', 'I am just having a look, thanks.', "Sto solo dando un'occhiata, grazie.", ['I am', 'only', 'giving', 'a look', 'thanks'],
      "Dare un'occhiata — \"to give a look\" — is the usual phrase for browsing in a shop. Sto dando is \"I am giving\" right now."),
    phrase('di-9', 'Do you have a bigger size?', 'Avete una taglia più grande?', ['do you have', 'a', 'size', 'more', 'big'],
      "Avete is 'you have' to a shop or group. Più + adjective makes a comparison: più grande, 'bigger'."),
    phrase('di-10', 'The museum is on the right.', 'Il museo è a destra.', ['the', 'museum', 'is', 'to', 'right'],
      "A destra is 'on the right'. È (with accent) means 'is' — do not confuse it with e, 'and'."),
    phrase('di-11', 'I am looking for a supermarket.', 'Cerco un supermercato.', ['I look for', 'a', 'supermarket'],
      "Cercare already means 'to look for', so no extra word for 'for' is needed."),
    phrase('di-12', 'What time do you close?', 'A che ora chiudete?', ['at', 'what', 'hour', 'do you close'],
      "Chiudete is 'you close' to a shop or group. The opposite is aprite: A che ora aprite?"),
  ],
};

const basics: Category = {
  id: 'basics',
  name: 'Everyday basics',
  description: 'The phrases you reach for every day.',
  phrases: [
    phrase('ba-1', 'Thanks a lot, very kind.', 'Grazie mille, molto gentile.', ['thanks', 'a thousand', 'very', 'kind'],
      "Grazie mille is literally 'a thousand thanks'. Gentile does not change for masculine or feminine."),
    phrase('ba-2', "I didn't understand.", 'Non ho capito.', ['not', 'I have', 'understood'],
      "Non ho capito is the past — 'I did not get that'. Non capisco is the present, 'I don't understand'."),
    phrase('ba-3', 'Can you repeat, please?', 'Può ripetere, per favore?', ['can you', 'repeat', 'for', 'favor'],
      "Può is the formal 'you can'. Per favore goes anywhere in the sentence, as 'please' does."),
    phrase('ba-4', 'Excuse me, I am sorry.', 'Scusi, mi dispiace.', ['excuse me', 'to me', 'it displeases'],
      "Scusi is the formal 'excuse me'. Mi dispiace is literally 'it displeases me' — the standard 'I'm sorry'."),
    phrase('ba-5', 'Good morning, everyone.', 'Buongiorno a tutti.', ['good morning', 'to', 'everyone'],
      "Buongiorno is the daytime greeting; in the evening it is Buonasera. A tutti means 'to everyone'."),
    phrase('ba-6', 'Good night, see you soon.', 'Buonanotte, a presto.', ['good night', 'to', 'soon'],
      "Buonanotte is for parting late at night or going to bed. A presto is 'see you soon' — a + a time is how Italian says 'see you ...'."),
    phrase('ba-7', "I don't know.", 'Non lo so.', ['not', 'it', 'I know'],
      "Lo means 'it': 'I don't know it'. Italians usually include the lo here, though Non so is also heard."),
    phrase('ba-8', 'What does this word mean?', 'Cosa significa questa parola?', ['what', 'means', 'this', 'word'],
      "Questa agrees with parola (feminine). Swap in any word: Cosa significa ...?"),
    phrase('ba-9', 'Speak more slowly, please.', 'Parli più lentamente, per favore.', ['speak', 'more', 'slowly', 'for', 'favor'],
      "Parli is the formal command 'speak'. Adding -mente to an adjective makes an adverb, like '-ly': lenta → lentamente."),
    phrase('ba-10', 'Today I am very tired.', 'Oggi sono molto stanco.', ['today', 'I am', 'very', 'tired'],
      "Stanco is what a man says; a woman says stanca. Molto before an adjective means 'very' and never changes."),
    phrase('ba-11', 'Everything is going well.', 'Va tutto bene.', ['goes', 'everything', 'well'],
      "Va tutto bene — 'everything goes well'. Often shortened to Tutto bene, as both a question and an answer."),
    phrase('ba-12', 'I need help.', 'Ho bisogno di aiuto.', ['I have', 'need', 'of', 'help'],
      "Avere bisogno di again: 'to have need of'. In an emergency, just shout Aiuto!"),
  ],
};

export const categories: Category[] = [
  travel,
  starters,
  people,
  food,
  directions,
  basics,
  ...moreCategories,
  ...grammarCategories,
  ...advancedCategories,
];

for (const p of categories.flatMap((c) => c.phrases)) {
  const patch = openPatches[p.id];
  if (patch) {
    const [en, index, alts] = patch;
    p.en = en;
    p.open = { ...p.open, [index]: alts.map(([it, e]) => ({ it: it.toLowerCase(), en: e })) };
  }
  if (situations[p.id]) p.when = situations[p.id];
}
