// French for Schools: the writing lesson. Silent on purpose: no voice, no sounds. The learner types on a French keyboard.
// A game against the clock: each phrase is built word by word, then whole, then typed from memory. Run out of time and that step comes round again.
import { schoolsReady } from "/schools/schools-guard.js";
import { api } from "/schools/schools-session.js";

const LV = (location.pathname.match(/\/schools\/(a0|a1|a2|b1|b2)\//) || [])[1] || "a0";
const N = parseInt((location.pathname.match(/lesson(\d+)\.html/) || [])[1] || "1", 10);
const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const root = document.getElementById("w");
const pick = a => a[Math.floor(Math.random() * a.length)];
const SAY = {
  word: ["New word! Type it before the time runs out!", "Quick, type this word!", "Word by word. You've got this!"],
  again: ["Once more, a little faster!", "Again! Your fingers are warming up.", "One more time. Beat the clock!"],
  whole: ["Now the whole thing together!", "Put it all together!", "The whole phrase now. Go!"],
  hide: ["It's hiding! Type it from memory!", "No peeking. Beat the clock!", "From memory. You know this!"],
  final: ["Final round! Everything from memory!", "Last challenge. Show me what you know!"],
  late: ["Time's up! No worries. Again!", "Too slow this time. Try again, you've got this!", "The clock won! Round two!"],
  copy: ["Look closely, then type it!", "Type exactly what you see.", "Your turn. Copy it, letter by letter!", "Easy start: copy it!"],
  mem: ["It's hiding! Can you type it from memory?", "No peeking. Can you spell it?", "Now it's gone. Type it from memory!", "Show me what you remember!"],
  good: ["Nailed it!", "Magnifique!", "Yes! Perfect!", "Très bien!", "You're on fire!"],
  ok: ["Got it!", "That's the one!", "Bien joué!"],
  bad: ["So close! The green letters are right.", "Almost! Fix the pink ones.", "Nearly there! Try again."],
  show: ["Oops, there is a mistake! Type it correctly.", "Something is off. Fix it!"]
};
const keyRows = [
  "azertyuiopé".split(""), "qsdfghjklmèà".split(""), ["⇧"].concat("wxcvbnm".split(""), ["'", "ç", "⌫"])
];
const extra = "ê â î ô û ù ë ï œ , . ? !".split(" ");
let shift = false;


// One small grammar idea per writing lesson. rows: [fixed, changing, which part is gold (0 or 1)]; drills: typed with the clue; fix: find the mistake.
const GRA0 = {
"a0:7": {
"title": "Tu or vous?",
"rows": [
[
"Tu",
"t'appelles",
0
],
[
"Vous",
"vous appelez",
0
]
],
"note": "Tu is for a friend. Vous is the polite word, for a teacher or a grown-up.",
"drills": [
[
"Tu t'appelles Sacha ?",
"Ask a friend: are you called Sacha?"
],
[
"Vous vous appelez Sacha ?",
"Ask a grown-up: are you called Sacha?"
],
[
"Comment allez-vous ?",
"Ask politely: how are you?"
]
],
"fix": [
[
"Tu vous appelles Sacha ?",
"Tu t'appelles Sacha ?"
],
[
"Vous t'appelez Sacha ?",
"Vous vous appelez Sacha ?"
]
]
},
"a0:13": {
"title": "J'ai and je viens",
"rows": [
[
"J'ai",
"dix ans",
0
],
[
"Je viens",
"du Ghana",
0
]
],
"note": "In French you HAVE an age: j'ai dix ans. Du for countries that use le (du Ghana), de for the others (de France).",
"drills": [
[
"J'ai dix ans.",
"I am ten"
],
[
"Je viens du Ghana.",
"I come from Ghana"
],
[
"Je viens de France.",
"I come from France"
]
],
"fix": [
[
"Je suis dix ans",
"J'ai dix ans"
],
[
"Je viens de Ghana",
"Je viens du Ghana"
]
]
},
"a0:19": {
"title": "À or avec?",
"rows": [
[
"J'habite",
"à Accra",
1
],
[
"J'habite",
"avec ma mère",
1
]
],
"note": "À goes before a town. Avec goes before a person.",
"drills": [
[
"J'habite à Accra.",
"I live in Accra"
],
[
"J'habite avec ma famille.",
"I live with my family"
],
[
"Vous habitez où ?",
"Ask politely: where do you live?"
]
],
"fix": [
[
"J'habite en Accra",
"J'habite à Accra"
],
[
"J'habite à ma famille",
"J'habite avec ma famille"
]
]
},
"a0:25": {
"title": "Il and elle",
"rows": [
[
"Il",
"s'appelle Kofi",
0
],
[
"Elle",
"est médecin",
0
]
],
"note": "Il = he, elle = she. For a job, French says il est or elle est + the job, with no un or une.",
"drills": [
[
"Il s'appelle Kofi.",
"He is called Kofi"
],
[
"Elle est médecin.",
"She is a doctor"
],
[
"Il a deux ans.",
"He is two"
]
],
"fix": [
[
"Elle est un médecin",
"Elle est médecin"
],
[
"Il appelle Kofi",
"Il s'appelle Kofi"
]
]
},
"a0:31": {
"title": "Un or une?",
"rows": [
[
"un",
"chat",
0
],
[
"une",
"cuisine",
0
]
],
"note": "Un for a boy word, une for a girl word. Learn each word with its little word.",
"drills": [
[
"un chat",
"a cat"
],
[
"une chambre",
"a bedroom"
],
[
"Il y a une cuisine.",
"There is a kitchen"
]
],
"fix": [
[
"une chat",
"un chat"
],
[
"un cuisine",
"une cuisine"
]
]
},
"a0:37": {
"title": "J'ai faim, j'ai mal",
"rows": [
[
"J'ai",
"faim",
1
],
[
"J'ai mal",
"à la tête",
1
]
],
"note": "French says I HAVE hunger: j'ai faim, j'ai soif. For pain, j'ai mal à + the body part.",
"drills": [
[
"J'ai faim.",
"I am hungry"
],
[
"J'ai soif.",
"I am thirsty"
],
[
"J'ai mal à la tête.",
"My head hurts"
]
],
"fix": [
[
"Je suis faim",
"J'ai faim"
],
[
"J'ai mal la tête",
"J'ai mal à la tête"
]
]
},
"a0:43": {
"title": "Je vais à",
"rows": [
[
"Je vais",
"à l'école",
1
],
[
"J'ai",
"un livre",
1
]
],
"note": "Aller (to go): je vais. Use à before a place: à l'école.",
"drills": [
[
"Je vais à l'école.",
"I go to school"
],
[
"J'ai un livre.",
"I have a book"
],
[
"Vous allez à l'école ?",
"Ask politely: do you go to school?"
]
],
"fix": [
[
"Je va à l'école",
"Je vais à l'école"
],
[
"Je vais a l'école",
"Je vais à l'école"
]
]
},
"a0:49": {
"title": "Mon or ma?",
"rows": [
[
"mon",
"ami",
0
],
[
"ma",
"sœur",
0
]
],
"note": "My = mon for a boy word, ma for a girl word.",
"drills": [
[
"mon ami",
"my friend (boy)"
],
[
"ma sœur",
"my sister"
],
[
"mon sac",
"my bag"
]
],
"fix": [
[
"ma frère",
"mon frère"
],
[
"mon sœur",
"ma sœur"
]
]
},
"a0:55": {
"title": "J'aime, je voudrais",
"rows": [
[
"J'aime",
"le football",
0
],
[
"Je voudrais",
"un crayon",
0
]
],
"note": "J'aime = I like. Je voudrais = I would like. It sounds polite when you ask for something.",
"drills": [
[
"J'aime le football.",
"I like football"
],
[
"Je voudrais un crayon.",
"I would like a pencil"
],
[
"Je voudrais de l'eau.",
"I would like some water"
]
],
"fix": [
[
"Je voudrai un crayon",
"Je voudrais un crayon"
],
[
"J'aimes le football",
"J'aime le football"
]
]
},
"a0:61": {
"title": "Venir",
"rows": [
[
"Je",
"viens",
1
],
[
"Vous",
"venez",
1
]
],
"note": "Venir (to come): je viens, tu viens, vous venez.",
"drills": [
[
"Je viens à ta fête.",
"I am coming to your party"
],
[
"Tu viens ?",
"Ask a friend: are you coming?"
],
[
"Vous venez ?",
"Ask politely: are you coming?"
]
],
"fix": [
[
"Je venez à la fête",
"Je viens à la fête"
],
[
"Vous viens ?",
"Vous venez ?"
]
]
},
"a0:67": {
"title": "S'il te plaît, s'il vous plaît",
"rows": [
[
"S'il",
"te plaît",
1
],
[
"S'il",
"vous plaît",
1
]
],
"note": "Te plaît for a friend. Vous plaît for a teacher or a grown-up.",
"drills": [
[
"S'il te plaît.",
"Please (to a friend)"
],
[
"S'il vous plaît.",
"Please (to a teacher)"
],
[
"Pouvez-vous m'aider, s'il vous plaît ?",
"Ask the teacher politely for help"
]
],
"fix": [
[
"S'il te plaît, Madame",
"S'il vous plaît, Madame"
],
[
"S'il vous plaît, Sacha",
"S'il te plaît, Sacha"
]
]
},
"a0:73": {
"title": "Je peux, puis-je",
"rows": [
[
"Je peux",
"sortir ?",
0
],
[
"Puis-je",
"sortir ?",
0
]
],
"note": "Je peux and puis-je both mean can I or may I. Puis-je is the more polite one.",
"drills": [
[
"Je peux sortir ?",
"Can I go out?"
],
[
"Puis-je sortir ?",
"May I go out? (polite)"
],
[
"Merci beaucoup !",
"Thank you very much"
]
],
"fix": [
[
"Je peut sortir",
"Je peux sortir"
],
[
"Puis je sortir",
"Puis-je sortir"
]
]
},
"a0:79": {
"title": "Il est… heures",
"rows": [
[
"Il est",
"huit heures",
1
],
[
"On a",
"sport",
1
]
],
"note": "Il est + a number + heures tells the time. On a + a subject says which lesson you have.",
"drills": [
[
"Il est huit heures.",
"It is eight o'clock"
],
[
"On a maths.",
"We have maths"
],
[
"Quelle heure est-il ?",
"Ask: what time is it?"
]
],
"fix": [
[
"Il a huit heures",
"Il est huit heures"
],
[
"Il est huit heure",
"Il est huit heures"
]
]
},
"a0:85": {
"title": "Je joue, je mange",
"rows": [
[
"Je",
"joue",
1
],
[
"Je",
"mange",
1
]
],
"note": "With je, many verbs end in -e: je joue, je mange.",
"drills": [
[
"Je joue au ballon.",
"I play with the ball"
],
[
"Je mange du riz.",
"I eat rice"
],
[
"Vous mangez du riz ?",
"Ask politely: do you eat rice?"
]
],
"fix": [
[
"Je joues au ballon",
"Je joue au ballon"
],
[
"Je manges du riz",
"Je mange du riz"
]
]
},
"a0:91": {
"title": "On",
"rows": [
[
"On",
"marche",
1
],
[
"On",
"lève la main",
1
]
],
"note": "On = we. The verb is the same as with je: on marche, on lève la main.",
"drills": [
[
"On marche.",
"We walk"
],
[
"On lève la main.",
"We put up our hand"
],
[
"On joue au football.",
"We play football"
]
],
"fix": [
[
"On marches",
"On marche"
],
[
"On levent la main",
"On lève la main"
]
]
},
"a0:97": {
"title": "Nous",
"rows": [
[
"Je",
"fais mes devoirs",
1
],
[
"Nous",
"allons au musée",
1
]
],
"note": "Nous = we, and the verb changes: nous allons, nous partons.",
"drills": [
[
"Je fais mes devoirs.",
"I do my homework"
],
[
"Nous allons au musée.",
"We are going to the museum"
],
[
"Nous partons à huit heures.",
"We leave at eight o'clock"
]
],
"fix": [
[
"Nous allez au musée",
"Nous allons au musée"
],
[
"Nous partez à huit heures",
"Nous partons à huit heures"
]
]
},
"a1:7": {
"title": "Tu or vous?",
"rows": [
[
"Tu",
"as",
0
],
[
"Vous",
"avez",
0
]
],
"note": "Tu for a friend, vous for a teacher or a grown-up. The verb changes too.",
"drills": [
[
"Tu as douze ans.",
"You are twelve (friend)"
],
[
"Vous avez douze ans.",
"You are twelve (polite)"
],
[
"Tu t'appelles comment ?",
"What is your name? (friend)"
]
],
"fix": [
[
"Vous as un frère ?",
"Vous avez un frère ?"
],
[
"Tu avez un frère ?",
"Tu as un frère ?"
]
]
},
"a1:13": {
"title": "Mon, ma, mes",
"rows": [
[
"mon",
"père",
0
],
[
"ma",
"mère",
0
],
[
"mes",
"sœurs",
0
]
],
"note": "Mon for a boy word, ma for a girl word, mes for more than one.",
"drills": [
[
"mon frère",
"my brother"
],
[
"ma sœur",
"my sister"
],
[
"mes parents",
"my parents"
]
],
"fix": [
[
"ma frère",
"mon frère"
],
[
"mon sœur",
"ma sœur"
]
]
},
"a1:19": {
"title": "Il y a",
"rows": [
[
"Il y a",
"une cuisine",
1
],
[
"Il y a",
"trois chambres",
1
]
],
"note": "Il y a = there is or there are. It never changes.",
"drills": [
[
"Il y a un salon.",
"There is a living room"
],
[
"Il y a deux lits.",
"There are two beds"
],
[
"Il n'y a pas de jardin.",
"There is no garden"
]
],
"fix": [
[
"Il y a ont trois lits.",
"Il y a trois lits."
],
[
"Ils y a un salon.",
"Il y a un salon."
]
]
},
"a1:25": {
"title": "Verbs that go with me",
"rows": [
[
"Je me",
"lève",
0
],
[
"Il se",
"couche",
0
]
],
"note": "Some verbs use me, te, se: je me lève, tu te lèves, il se lève.",
"drills": [
[
"Je me lève à six heures.",
"I get up at six"
],
[
"Tu te couches tôt ?",
"Do you go to bed early?"
],
[
"Elle se lave.",
"She washes"
]
],
"fix": [
[
"Je lève à six heures.",
"Je me lève à six heures."
],
[
"Il se lèvent tôt.",
"Il se lève tôt."
]
]
},
"a1:31": {
"title": "On, tu, vous with être libre",
"rows": [
[
"Je suis",
"libre",
0
],
[
"Vous êtes",
"libre",
0
]
],
"note": "Être: je suis, tu es, il est, nous sommes, vous êtes.",
"drills": [
[
"Je suis libre samedi.",
"I am free on Saturday"
],
[
"Tu es libre ?",
"Are you free?"
],
[
"Vous êtes libre ?",
"Are you free? (polite)"
]
],
"fix": [
[
"Tu êtes libre ?",
"Tu es libre ?"
],
[
"Je es libre.",
"Je suis libre."
]
]
},
"a1:37": {
"title": "Du, de la, des",
"rows": [
[
"du",
"riz",
0
],
[
"de la",
"viande",
0
],
[
"des",
"tomates",
0
]
],
"note": "For food you can't count: du (boy word), de la (girl word), des (many).",
"drills": [
[
"Je voudrais du riz.",
"I would like some rice"
],
[
"Je voudrais de la viande.",
"I would like some meat"
],
[
"Je voudrais des tomates.",
"I would like some tomatoes"
]
],
"fix": [
[
"Je voudrais de riz.",
"Je voudrais du riz."
],
[
"Je voudrais du tomates.",
"Je voudrais des tomates."
]
]
},
"a1:43": {
"title": "Je voudrais, je prends",
"rows": [
[
"Je",
"voudrais",
0
],
[
"Je",
"prends",
0
]
],
"note": "Je voudrais is polite. Je prends = I will have.",
"drills": [
[
"Je voudrais un jus.",
"I would like a juice"
],
[
"Je prends du poulet.",
"I will have chicken"
],
[
"Vous prenez quoi ?",
"What will you have?"
]
],
"fix": [
[
"Je voudrais prends un jus.",
"Je prends un jus."
],
[
"Tu prend du riz ?",
"Tu prends du riz ?"
]
]
},
"a1:49": {
"title": "J'ai mal à",
"rows": [
[
"J'ai mal",
"à la tête",
1
],
[
"J'ai mal",
"au ventre",
1
]
],
"note": "À la (girl word), au (boy word), aux (many): j'ai mal à la tête, au ventre, aux dents.",
"drills": [
[
"J'ai mal à la tête.",
"I have a headache"
],
[
"J'ai mal au dos.",
"My back hurts"
],
[
"J'ai mal aux dents.",
"My teeth hurt"
]
],
"fix": [
[
"J'ai mal au tête.",
"J'ai mal à la tête."
],
[
"J'ai mal à le ventre.",
"J'ai mal au ventre."
]
]
},
"a1:55": {
"title": "Prendre",
"rows": [
[
"Je",
"prends",
0
],
[
"Nous",
"prenons",
0
]
],
"note": "Prendre: je prends, tu prends, il prend, nous prenons, vous prenez.",
"drills": [
[
"Je prends le bus.",
"I take the bus"
],
[
"Nous prenons le train.",
"We take the train"
],
[
"Vous prenez un billet ?",
"Are you taking a ticket?"
]
],
"fix": [
[
"Il prends le bus.",
"Il prend le bus."
],
[
"Nous prendons le train.",
"Nous prenons le train."
]
]
},
"a1:61": {
"title": "À gauche, à droite",
"rows": [
[
"Tournez",
"à gauche",
1
],
[
"Allez",
"tout droit",
1
]
],
"note": "For directions: tout droit, à gauche, à droite. With a friend: tourne, va. With vous: tournez, allez.",
"drills": [
[
"Va tout droit.",
"Go straight on (friend)"
],
[
"Tournez à gauche.",
"Turn left (polite)"
],
[
"Ce n'est pas loin.",
"It is not far"
]
],
"fix": [
[
"Tourne à gauche, madame.",
"Tournez à gauche, madame."
],
[
"Allez à droit.",
"Allez à droite."
]
]
},
"a1:67": {
"title": "Il fait",
"rows": [
[
"Il fait",
"chaud",
1
],
[
"Il",
"pleut",
1
]
],
"note": "For the weather, il fait + a word. Rain is different: il pleut.",
"drills": [
[
"Il fait beau.",
"It is nice weather"
],
[
"Il fait froid.",
"It is cold"
],
[
"Il pleut.",
"It is raining"
]
],
"fix": [
[
"Il est chaud.",
"Il fait chaud."
],
[
"Il fait pleut.",
"Il pleut."
]
]
},
"a1:73": {
"title": "Colours agree",
"rows": [
[
"une robe",
"rouge",
0
],
[
"des chaussures",
"noires",
0
]
],
"note": "Colours agree with the word: noir, noire, noirs, noires.",
"drills": [
[
"un pull noir",
"a black jumper"
],
[
"une jupe noire",
"a black skirt"
],
[
"des chaussures noires",
"black shoes"
]
],
"fix": [
[
"une robe noir",
"une robe noire"
],
[
"des pulls noire",
"des pulls noirs"
]
]
},
"a1:79": {
"title": "J'aime + verb",
"rows": [
[
"J'aime",
"jouer",
0
],
[
"Je préfère",
"danser",
0
]
],
"note": "After j'aime, je préfère, je déteste, the second verb stays as it is.",
"drills": [
[
"J'aime jouer au foot.",
"I like playing football"
],
[
"Je préfère danser.",
"I prefer dancing"
],
[
"Tu aimes chanter ?",
"Do you like singing?"
]
],
"fix": [
[
"J'aime joue au foot.",
"J'aime jouer au foot."
],
[
"Je préfère dansons.",
"Je préfère danser."
]
]
},
"a1:85": {
"title": "J'ai fait, je suis allé",
"rows": [
[
"J'ai",
"joué",
0
],
[
"Je suis",
"allé",
0
]
],
"note": "The past: j'ai + a word ending in é (j'ai joué). With aller: je suis allé.",
"drills": [
[
"J'ai joué au foot.",
"I played football"
],
[
"Je suis allé à l'église.",
"I went to church"
],
[
"Nous avons mangé.",
"We ate"
]
],
"fix": [
[
"Je suis joué.",
"J'ai joué."
],
[
"J'ai allé à l'église.",
"Je suis allé à l'église."
]
]
},
"a1:91": {
"title": "Aller + verb",
"rows": [
[
"Je vais",
"étudier",
0
],
[
"Nous allons",
"voyager",
0
]
],
"note": "Aller + a verb says what you are going to do: je vais étudier.",
"drills": [
[
"Je vais étudier.",
"I am going to study"
],
[
"Tu vas venir ?",
"Are you going to come?"
],
[
"Nous allons partir.",
"We are going to leave"
]
],
"fix": [
[
"Je vais étudie.",
"Je vais étudier."
],
[
"Tu va venir ?",
"Tu vas venir ?"
]
]
},
"a1:97": {
"title": "Pouvoir, vouloir",
"rows": [
[
"Je",
"peux",
0
],
[
"Je",
"veux",
0
]
],
"note": "Pouvoir (can) and vouloir (want): je peux, tu peux, je veux, tu veux.",
"drills": [
[
"Je peux venir.",
"I can come"
],
[
"Tu veux venir ?",
"Do you want to come?"
],
[
"Je ne peux pas.",
"I cannot"
]
],
"fix": [
[
"Je peut venir.",
"Je peux venir."
],
[
"Tu veut venir ?",
"Tu veux venir ?"
]
]
},
"a2:7": {
"title": "Passé composé with avoir",
"rows": [
[
"J'ai",
"mangé",
0
],
[
"Nous avons",
"visité",
0
]
],
"note": "The past: j'ai, tu as, il a + a word ending in é: j'ai mangé.",
"drills": [
[
"J'ai visité Paris.",
"I visited Paris"
],
[
"Tu as mangé ?",
"Did you eat?"
],
[
"Nous avons adoré.",
"We loved it"
]
],
"fix": [
[
"J'ai mange.",
"J'ai mangé."
],
[
"Il a visite Paris.",
"Il a visité Paris."
]
]
},
"a2:13": {
"title": "Plus, moins, aussi",
"rows": [
[
"plus",
"grand que",
0
],
[
"aussi",
"grand que",
0
]
],
"note": "Compare with plus ... que (more), moins ... que (less), aussi ... que (as).",
"drills": [
[
"Il est plus grand que moi.",
"He is taller than me"
],
[
"Elle est aussi gentille que toi.",
"She is as kind as you"
],
[
"C'est moins cher.",
"It is cheaper"
]
],
"fix": [
[
"Il est plus grand de moi.",
"Il est plus grand que moi."
],
[
"C'est plus bon.",
"C'est meilleur."
]
]
},
"a2:19": {
"title": "The future",
"rows": [
[
"Je",
"serai",
0
],
[
"J'",
"irai",
0
]
],
"note": "The future ends in -ai, -as, -a: je serai, j'irai, je ferai.",
"drills": [
[
"Je serai médecin.",
"I will be a doctor"
],
[
"J'irai au lycée.",
"I will go to high school"
],
[
"Tu feras quoi ?",
"What will you do?"
]
],
"fix": [
[
"Je serais médecin.",
"Je serai médecin."
],
[
"J'allerai au lycée.",
"J'irai au lycée."
]
]
},
"a2:25": {
"title": "Depuis",
"rows": [
[
"Depuis",
"deux ans",
0
],
[
"Depuis",
"septembre",
0
]
],
"note": "Depuis + time = since or for, with a present verb: j'étudie depuis deux ans.",
"drills": [
[
"J'étudie depuis deux ans.",
"I have studied for two years"
],
[
"Il habite ici depuis mai.",
"He has lived here since May"
],
[
"Depuis quand ?",
"Since when?"
]
],
"fix": [
[
"J'ai étudié depuis deux ans.",
"J'étudie depuis deux ans."
]
]
},
"a2:31": {
"title": "Devoir, il faut",
"rows": [
[
"Tu",
"devrais",
0
],
[
"Il",
"faut",
0
]
],
"note": "Tu devrais = you should. Il faut + verb = you must.",
"drills": [
[
"Tu devrais parler.",
"You should speak"
],
[
"Il faut se reposer.",
"You must rest"
],
[
"Je dois partir.",
"I must leave"
]
],
"fix": [
[
"Il faut reposes.",
"Il faut se reposer."
],
[
"Tu devrait venir.",
"Tu devrais venir."
]
]
},
"a2:37": {
"title": "Le, la, l', les with me and te",
"rows": [
[
"Je",
"le prends",
0
],
[
"Je",
"la mange",
0
]
],
"note": "Le, la, les replace a word you already said: je le prends.",
"drills": [
[
"Je le prends.",
"I take it"
],
[
"Je la mange.",
"I eat it"
],
[
"Je les aime.",
"I like them"
]
],
"fix": [
[
"Je prends le.",
"Je le prends."
],
[
"Je mange la.",
"Je la mange."
]
]
},
"a2:43": {
"title": "Aller and être, the station",
"rows": [
[
"Je",
"vais",
0
],
[
"Je",
"suis",
0
]
],
"note": "Aller: je vais, tu vas, il va. Être: je suis, tu es, il est.",
"drills": [
[
"Je vais à la gare.",
"I am going to the station"
],
[
"Il va à Kumasi.",
"He is going to Kumasi"
],
[
"Nous sommes en retard.",
"We are late"
]
],
"fix": [
[
"Je va à la gare.",
"Je vais à la gare."
],
[
"Il vas à Kumasi.",
"Il va à Kumasi."
]
]
},
"a2:49": {
"title": "Adjectives after the word",
"rows": [
[
"une ville",
"verte",
0
],
[
"un marché",
"animé",
0
]
],
"note": "In French most describing words come after: une ville verte.",
"drills": [
[
"une grande ville",
"a big city"
],
[
"un marché animé",
"a lively market"
],
[
"une rue étroite",
"a narrow street"
]
],
"fix": [
[
"une verte ville",
"une ville verte"
],
[
"un animé marché",
"un marché animé"
]
]
},
"a2:55": {
"title": "Souvent, toujours, jamais",
"rows": [
[
"Je",
"cours souvent",
0
],
[
"Je ne",
"mange jamais",
0
]
],
"note": "Souvent, toujours go after the verb. Ne ... jamais goes round it.",
"drills": [
[
"Je lis toujours.",
"I always read"
],
[
"Je cours souvent.",
"I often run"
],
[
"Je ne mange jamais ça.",
"I never eat that"
]
],
"fix": [
[
"Je jamais mange ça.",
"Je ne mange jamais ça."
],
[
"Je souvent cours.",
"Je cours souvent."
]
]
},
"a2:61": {
"title": "Je voudrais, je pourrais",
"rows": [
[
"Je",
"voudrais",
0
],
[
"Je",
"pourrais",
0
]
],
"note": "Voudrais and pourrais are polite: je voudrais, je pourrais, ce serait.",
"drills": [
[
"Je pourrais venir.",
"I could come"
],
[
"Ce serait super.",
"That would be great"
],
[
"Je voudrais voyager.",
"I would like to travel"
]
],
"fix": [
[
"Je pourrai venir si possible.",
"Je pourrais venir."
],
[
"Je voudrai voyager.",
"Je voudrais voyager."
]
]
},
"a2:67": {
"title": "Imparfait",
"rows": [
[
"Il",
"pleuvait",
0
],
[
"J'",
"étais",
0
]
],
"note": "The imperfect describes how things were: il pleuvait, j'étais, nous avions.",
"drills": [
[
"Il pleuvait.",
"It was raining"
],
[
"J'étais fatigué.",
"I was tired"
],
[
"Nous étions en retard.",
"We were late"
]
],
"fix": [
[
"Il pleut hier.",
"Il pleuvait hier."
],
[
"J'étaient fatigué.",
"J'étais fatigué."
]
]
},
"a2:73": {
"title": "Ne ... pas",
"rows": [
[
"Je ne",
"comprends pas",
0
],
[
"Il n'",
"est pas",
0
]
],
"note": "No: ne ... pas goes round the verb: je ne comprends pas.",
"drills": [
[
"Je ne comprends pas.",
"I do not understand"
],
[
"Il n'est pas content.",
"He is not happy"
],
[
"Ce n'est pas grave.",
"It does not matter"
]
],
"fix": [
[
"Je comprends ne pas.",
"Je ne comprends pas."
],
[
"Il est ne pas content.",
"Il n'est pas content."
]
]
},
"a2:79": {
"title": "Je me sens",
"rows": [
[
"Je me",
"sens",
0
],
[
"Je suis",
"triste",
0
]
],
"note": "Je me sens + a describing word: je me sens fatigué. It can also be je suis.",
"drills": [
[
"Je me sens bien.",
"I feel well"
],
[
"Je suis un peu triste.",
"I am a little sad"
],
[
"Il me manque.",
"I miss him"
]
],
"fix": [
[
"Je sens triste.",
"Je me sens triste."
],
[
"Je me suis triste.",
"Je suis triste."
]
]
},
"a2:85": {
"title": "Il est interdit de",
"rows": [
[
"Il est interdit de",
"courir",
0
],
[
"On peut",
"boire",
0
]
],
"note": "Il est interdit de + verb = it is forbidden to. On peut + verb = you can.",
"drills": [
[
"Il est interdit de courir.",
"It is forbidden to run"
],
[
"On peut boire de l'eau.",
"We can drink water"
],
[
"On a le droit de parler.",
"We may speak"
]
],
"fix": [
[
"Il est interdit courir.",
"Il est interdit de courir."
],
[
"On peut buvons.",
"On peut boire."
]
]
},
"a2:91": {
"title": "D'abord, ensuite, enfin",
"rows": [
[
"D'abord,",
"lis le texte",
0
],
[
"Ensuite,",
"réponds",
0
]
],
"note": "Use d'abord, ensuite, puis, enfin to give steps in order.",
"drills": [
[
"D'abord, lis le texte.",
"First, read the text"
],
[
"Ensuite, réponds.",
"Then answer"
],
[
"Enfin, relis.",
"Finally, read it again"
]
],
"fix": [
[
"Premier, lis le texte.",
"D'abord, lis le texte."
],
[
"Après, réponds.",
"Ensuite, réponds."
]
]
},
"a2:97": {
"title": "Pourquoi, parce que",
"rows": [
[
"Pourquoi",
"tu es triste ?",
0
],
[
"Parce que",
"mon ami est parti",
0
]
],
"note": "Pourquoi asks why. Parce que answers because.",
"drills": [
[
"Pourquoi tu viens ?",
"Why are you coming?"
],
[
"Parce que j'aime ça.",
"Because I like it"
],
[
"C'est pourquoi je reste.",
"That is why I stay"
]
],
"fix": [
[
"Pourquoi que tu viens ?",
"Pourquoi tu viens ?"
],
[
"Pour que j'aime ça.",
"Parce que j'aime ça."
]
]
},
"b1:7": {
"title": "The pronouns y and en",
"rows": [
[
"J'",
"y vais",
0
],
[
"J'",
"en veux",
0
]
],
"note": "Y replaces a place (j'y vais). En replaces a quantity (j'en veux).",
"drills": [
[
"J'y vais demain.",
"I am going there tomorrow"
],
[
"J'en veux deux.",
"I want two of them"
],
[
"Tu y penses ?",
"Do you think about it?"
]
],
"fix": [
[
"Je vais y.",
"J'y vais."
],
[
"Je veux en deux.",
"J'en veux deux."
]
]
},
"b1:13": {
"title": "Imparfait or passé composé",
"rows": [
[
"Je rentrais",
"quand j'ai vu",
0
],
[
"Il pleuvait",
"et j'ai couru",
0
]
],
"note": "Imperfect = the scene (je rentrais). Passé composé = the event (j'ai vu).",
"drills": [
[
"Je rentrais quand j'ai vu un accident.",
"I was going home when I saw an accident"
],
[
"Il pleuvait quand je suis parti.",
"It was raining when I left"
],
[
"Je dormais quand il a appelé.",
"I was sleeping when he called"
]
],
"fix": [
[
"Je rentrai quand j'ai vu.",
"Je rentrais quand j'ai vu."
],
[
"Il a plu quand je partais.",
"Il pleuvait quand je suis parti."
]
]
},
"b1:19": {
"title": "The future with quand",
"rows": [
[
"Quand",
"j'aurai fini",
0
],
[
"Dès que",
"je pourrai",
0
]
],
"note": "After quand and dès que, French uses the future if the action is in the future.",
"drills": [
[
"Quand j'aurai fini, je partirai.",
"When I have finished, I will leave"
],
[
"Dès que je pourrai, je viendrai.",
"As soon as I can, I will come"
],
[
"Je t'appellerai quand j'arriverai.",
"I will call you when I arrive"
]
],
"fix": [
[
"Quand je finis, je partirai.",
"Quand j'aurai fini, je partirai."
],
[
"Dès que je peux, je viendrai.",
"Dès que je pourrai, je viendrai."
]
]
},
"b1:25": {
"title": "Si + imparfait",
"rows": [
[
"Si j'avais",
"plus de temps",
0
],
[
"je lirais",
"tous les soirs",
0
]
],
"note": "Si + imperfect, then the polite ending: si j'avais le temps, je lirais.",
"drills": [
[
"Si j'avais le temps, je lirais.",
"If I had time, I would read"
],
[
"Si tu venais, ce serait bien.",
"If you came, it would be good"
],
[
"Si on pouvait, on partirait.",
"If we could, we would leave"
]
],
"fix": [
[
"Si j'aurais le temps.",
"Si j'avais le temps."
],
[
"Si je pouvais, je partirai.",
"Si je pouvais, je partirais."
]
]
},
"b1:31": {
"title": "Reported speech",
"rows": [
[
"Il a dit",
"que c'était lundi",
0
],
[
"Elle a demandé",
"si je venais",
0
]
],
"note": "After a past verb, the tense moves back: il a dit que c'était lundi.",
"drills": [
[
"Il a dit qu'il viendrait.",
"He said he would come"
],
[
"Elle a dit que c'était facile.",
"She said it was easy"
],
[
"Il a demandé si j'étais prêt.",
"He asked if I was ready"
]
],
"fix": [
[
"Il a dit qu'il viendra.",
"Il a dit qu'il viendrait."
],
[
"Il a dit est facile.",
"Il a dit que c'était facile."
]
]
},
"b1:37": {
"title": "Parce que, donc, à cause de",
"rows": [
[
"Parce que",
"j'étais en retard",
0
],
[
"À cause de",
"la pluie",
0
]
],
"note": "Parce que + a sentence. À cause de + a noun. Donc = so.",
"drills": [
[
"Je reste parce que je suis fatigué.",
"I stay because I am tired"
],
[
"À cause de la pluie, je reste.",
"Because of the rain, I stay"
],
[
"Il pleut, donc je reste.",
"It rains, so I stay"
]
],
"fix": [
[
"À cause que il pleut.",
"Parce qu'il pleut."
],
[
"Parce de la pluie.",
"À cause de la pluie."
]
]
},
"b1:43": {
"title": "Comparing with plus and moins",
"rows": [
[
"plus",
"de choix",
0
],
[
"moins",
"de temps",
0
]
],
"note": "Plus de, moins de + a noun: plus de choix, moins de temps.",
"drills": [
[
"Il y a plus de choix.",
"There is more choice"
],
[
"J'ai moins de temps.",
"I have less time"
],
[
"C'est le meilleur choix.",
"It is the best choice"
]
],
"fix": [
[
"Plus des choix.",
"Plus de choix."
],
[
"C'est le plus bon.",
"C'est le meilleur."
]
]
},
"b1:49": {
"title": "Le gouvernement and the news",
"rows": [
[
"Le gouvernement",
"devrait aider",
0
],
[
"Les prix",
"ont augmenté",
0
]
],
"note": "Devrait = should. Use it to say what someone ought to do.",
"drills": [
[
"Il devrait aider les familles.",
"It should help families"
],
[
"Nous devrions agir.",
"We should act"
],
[
"Les prix ont augmenté.",
"Prices have gone up"
]
],
"fix": [
[
"Il devrais aider.",
"Il devrait aider."
],
[
"Les prix a augmenté.",
"Les prix ont augmenté."
]
]
},
"b1:55": {
"title": "Polite requests",
"rows": [
[
"Je voudrais",
"un remboursement",
0
],
[
"Pourriez-vous",
"m'aider ?",
0
]
],
"note": "Je voudrais and pourriez-vous are polite. Use them with a stranger.",
"drills": [
[
"Je voudrais un échange.",
"I would like an exchange"
],
[
"Pourriez-vous m'aider ?",
"Could you help me?"
],
[
"Je préférerais un remboursement.",
"I would prefer a refund"
]
],
"fix": [
[
"Pouvez vous m'aider svp.",
"Pourriez-vous m'aider ?"
],
[
"Je veux un remboursement.",
"Je voudrais un remboursement."
]
]
},
"b1:61": {
"title": "Pour + verb, en + verb-ant",
"rows": [
[
"Pour",
"rester en forme",
0
],
[
"En",
"dormant bien",
0
]
],
"note": "Pour + verb = in order to. En + verb ending in -ant = by doing.",
"drills": [
[
"Pour réussir, je travaille.",
"To succeed, I work"
],
[
"En dormant, on récupère.",
"By sleeping, we recover"
],
[
"Il chante en marchant.",
"He sings while walking"
]
],
"fix": [
[
"Pour réussis, je travaille.",
"Pour réussir, je travaille."
],
[
"En dormir, on récupère.",
"En dormant, on récupère."
]
]
},
"b1:67": {
"title": "Describing a story",
"rows": [
[
"Il raconte",
"l'histoire de deux enfants",
0
],
[
"La fin",
"m'a surpris",
0
]
],
"note": "Use présent to tell what a book or film says: il raconte, elle montre.",
"drills": [
[
"Le livre raconte une amitié.",
"The book tells of a friendship"
],
[
"Le film montre un voyage.",
"The film shows a journey"
],
[
"La fin m'a surpris.",
"The ending surprised me"
]
],
"fix": [
[
"Le livre racontait une amitié maintenant.",
"Le livre raconte une amitié."
],
[
"La fin m'a surprise.",
"La fin m'a surpris."
]
]
},
"b1:73": {
"title": "The plan of a talk",
"rows": [
[
"Je commencerai par",
"expliquer",
0
],
[
"Pour finir,",
"je conclurai",
0
]
],
"note": "Use je commencerai par, ensuite, enfin, en conclusion.",
"drills": [
[
"Je commencerai par expliquer.",
"I will start by explaining"
],
[
"Ensuite, je montrerai.",
"Then I will show"
],
[
"En conclusion, c'est utile.",
"In conclusion, it is useful"
]
],
"fix": [
[
"Je commencerai à expliquer.",
"Je commencerai par expliquer."
],
[
"En fin, c'est utile.",
"En conclusion, c'est utile."
]
]
},
"b1:79": {
"title": "Subjunctive: il faut que",
"rows": [
[
"Il faut que",
"je parte",
0
],
[
"Je veux que",
"tu viennes",
0
]
],
"note": "After il faut que and je veux que, the verb changes: que je parte, que tu viennes.",
"drills": [
[
"Il faut que je parte.",
"I must leave"
],
[
"Je veux que tu viennes.",
"I want you to come"
],
[
"Il faut que nous étudiions.",
"We must study"
]
],
"fix": [
[
"Il faut que je pars.",
"Il faut que je parte."
],
[
"Je veux que tu viens.",
"Je veux que tu viennes."
]
]
},
"b1:85": {
"title": "Doubt and certainty",
"rows": [
[
"Je doute",
"qu'il vienne",
0
],
[
"Je suis sûr",
"qu'il viendra",
0
]
],
"note": "Doubt: je doute que + subjunctive. Certainty: je suis sûr que + indicative.",
"drills": [
[
"Je doute qu'il soit libre.",
"I doubt he is free"
],
[
"Je suis sûr qu'il viendra.",
"I am sure he will come"
],
[
"Il est possible qu'il pleuve.",
"It may rain"
]
],
"fix": [
[
"Je doute qu'il est libre.",
"Je doute qu'il soit libre."
],
[
"Je suis sûr qu'il vienne.",
"Je suis sûr qu'il viendra."
]
]
},
"b1:91": {
"title": "Il faut + verb for advice",
"rows": [
[
"Il faut",
"trier les déchets",
0
],
[
"On peut",
"planter des arbres",
0
]
],
"note": "Il faut + a verb, on peut + a verb: two easy ways to give advice.",
"drills": [
[
"Il faut trier les déchets.",
"We must sort waste"
],
[
"On peut planter des arbres.",
"We can plant trees"
],
[
"Il vaut mieux recycler.",
"It is better to recycle"
]
],
"fix": [
[
"Il faut triant.",
"Il faut trier."
],
[
"On peut plantons.",
"On peut planter."
]
]
},
"b1:97": {
"title": "Past habits with used to",
"rows": [
[
"Je",
"courais",
0
],
[
"Nous",
"jouions",
0
]
],
"note": "For things you did again and again: the imperfect. Je courais = I used to run.",
"drills": [
[
"Je courais dans les champs.",
"I used to run in the fields"
],
[
"Nous jouions ensemble.",
"We used to play together"
],
[
"Elle cuisinait chaque dimanche.",
"She cooked every Sunday"
]
],
"fix": [
[
"Je cours dans les champs hier.",
"Je courais dans les champs."
],
[
"Nous jouaient.",
"Nous jouions."
]
]
},
"b2:7": {
"title": "Selon, d'après",
"rows": [
[
"Selon",
"moi",
0
],
[
"D'après",
"les études",
0
]
],
"note": "Selon and d'après introduce a source or a view: selon moi, d'après les études.",
"drills": [
[
"Selon moi, c'est vrai.",
"In my view it is true"
],
[
"D'après les études, c'est utile.",
"According to studies it is useful"
],
[
"Selon elle, il viendra.",
"According to her he will come"
]
],
"fix": [
[
"Selon à moi, c'est vrai.",
"Selon moi, c'est vrai."
],
[
"D'après de les études.",
"D'après les études."
]
]
},
"b2:13": {
"title": "Concessions: bien que, même si",
"rows": [
[
"Bien que",
"ce soit difficile",
0
],
[
"Même si",
"c'est difficile",
0
]
],
"note": "Bien que + subjunctive. Même si + indicative. Both mean although or even if.",
"drills": [
[
"Bien que ce soit difficile, j'essaie.",
"Although it is hard, I try"
],
[
"Même si c'est difficile, j'essaie.",
"Even if it is hard, I try"
],
[
"Quoique fatigué, il vient.",
"Though tired, he comes"
]
],
"fix": [
[
"Bien que c'est difficile.",
"Bien que ce soit difficile."
],
[
"Même si ce soit difficile.",
"Même si c'est difficile."
]
]
},
"b2:19": {
"title": "Reported speech and tenses",
"rows": [
[
"Elle a affirmé",
"que ce serait",
0
],
[
"Il a précisé",
"que c'était",
0
]
],
"note": "After a past verb, the tense moves back: présent → imparfait, futur → conditionnel.",
"drills": [
[
"Elle a dit que ce serait possible.",
"She said it would be possible"
],
[
"Il a précisé qu'il viendrait.",
"He specified that he would come"
],
[
"Ils ont annoncé qu'ils partaient.",
"They announced they were leaving"
]
],
"fix": [
[
"Elle a dit que ce sera possible.",
"Elle a dit que ce serait possible."
],
[
"Il a précisé qu'il vient.",
"Il a précisé qu'il venait."
]
]
},
"b2:25": {
"title": "Regret: j'aurais dû",
"rows": [
[
"J'aurais",
"dû",
0
],
[
"Tu aurais",
"pu",
0
]
],
"note": "J'aurais dû + verb = I should have. Tu aurais pu = you could have.",
"drills": [
[
"J'aurais dû étudier.",
"I should have studied"
],
[
"Tu aurais pu m'appeler.",
"You could have called me"
],
[
"Nous aurions dû partir.",
"We should have left"
]
],
"fix": [
[
"J'aurais dû étudié.",
"J'aurais dû étudier."
],
[
"Tu aurais pouvoir.",
"Tu aurais pu."
]
]
},
"b2:31": {
"title": "Si + plus-que-parfait",
"rows": [
[
"Si j'avais",
"su",
0
],
[
"j'aurais",
"agi",
0
]
],
"note": "Si + had done, then would have done: si j'avais su, j'aurais agi.",
"drills": [
[
"Si j'avais su, j'aurais agi.",
"If I had known, I would have acted"
],
[
"Si on avait demandé, on aurait gagné du temps.",
"If we had asked, we would have saved time"
],
[
"Si tu étais venu, tu aurais vu.",
"If you had come, you would have seen"
]
],
"fix": [
[
"Si j'aurais su.",
"Si j'avais su."
],
[
"Si on avait demandé, on gagnerait du temps.",
"Si on avait demandé, on aurait gagné du temps."
]
]
},
"b2:37": {
"title": "Presenting a project",
"rows": [
[
"Notre projet",
"porte sur",
0
],
[
"Il vise à",
"réduire",
0
]
],
"note": "Useful phrases: porter sur (to be about), viser à (to aim to), permettre de (to make possible).",
"drills": [
[
"Notre projet porte sur l'eau.",
"Our project is about water"
],
[
"Il vise à réduire les déchets.",
"It aims to reduce waste"
],
[
"Il permet d'économiser.",
"It makes saving possible"
]
],
"fix": [
[
"Notre projet parle sur l'eau.",
"Notre projet porte sur l'eau."
],
[
"Il vise réduire.",
"Il vise à réduire."
]
]
},
"b2:43": {
"title": "Accepting criticism",
"rows": [
[
"Cette critique",
"est fondée",
0
],
[
"Je compte",
"y remédier",
0
]
],
"note": "Accept: cette critique est fondée. Plan: je compte + verb, j'ai l'intention de + verb.",
"drills": [
[
"Cette critique est fondée.",
"This criticism is justified"
],
[
"Je compte y remédier.",
"I intend to put it right"
],
[
"J'ai l'intention de m'améliorer.",
"I intend to improve"
]
],
"fix": [
[
"Cette critique est fondé.",
"Cette critique est fondée."
],
[
"Je compte à remédier.",
"Je compte remédier."
]
]
},
"b2:49": {
"title": "Passive voice",
"rows": [
[
"Les écoles",
"sont financées",
0
],
[
"Le projet",
"a été adopté",
0
]
],
"note": "The passive: être + a word like financé. It agrees: les écoles sont financées.",
"drills": [
[
"Les écoles sont financées.",
"Schools are funded"
],
[
"Le projet a été adopté.",
"The project was adopted"
],
[
"Les élèves seront informés.",
"The pupils will be informed"
]
],
"fix": [
[
"Les écoles est financées.",
"Les écoles sont financées."
],
[
"Le projet a été adoptés.",
"Le projet a été adopté."
]
]
},
"b2:55": {
"title": "Describing numbers and trends",
"rows": [
[
"Une hausse",
"de vingt pour cent",
0
],
[
"Il est passé",
"de quarante à cinquante",
0
]
],
"note": "Hausse = rise, baisse = fall. Passer de ... à ... = go from ... to ...",
"drills": [
[
"Une hausse de vingt pour cent.",
"A rise of twenty per cent"
],
[
"Une baisse de dix pour cent.",
"A fall of ten per cent"
],
[
"Il est passé de dix à vingt.",
"It went from ten to twenty"
]
],
"fix": [
[
"Une hausse en vingt pour cent.",
"Une hausse de vingt pour cent."
],
[
"Il est passé à dix de vingt.",
"Il est passé de dix à vingt."
]
]
},
"b2:61": {
"title": "Meetings: formal verbs",
"rows": [
[
"Je propose",
"que l'on vote",
0
],
[
"La proposition",
"est adoptée",
0
]
],
"note": "Je propose que + subjunctive: que l'on vote. Adopté = carried.",
"drills": [
[
"Je propose que l'on vote.",
"I propose that we vote"
],
[
"La proposition est adoptée.",
"The proposal is carried"
],
[
"Je demande la parole.",
"I ask to speak"
]
],
"fix": [
[
"Je propose que on vote.",
"Je propose que l'on vote."
],
[
"La proposition est adopter.",
"La proposition est adoptée."
]
]
},
"b2:67": {
"title": "Sources and facts",
"rows": [
[
"Il paraît",
"que",
0
],
[
"Selon",
"les sources",
0
]
],
"note": "Il paraît que = it seems that. Use selon les sources to show where you read it.",
"drills": [
[
"Il paraît que c'est faux.",
"It seems it is false"
],
[
"Selon les sources, c'est vrai.",
"According to sources it is true"
],
[
"Cette information est fiable.",
"This information is reliable"
]
],
"fix": [
[
"Il paraît c'est faux.",
"Il paraît que c'est faux."
],
[
"Cette information est fiables.",
"Cette information est fiable."
]
]
},
"b2:73": {
"title": "Persuading: imperative",
"rows": [
[
"Songez",
"à l'avenir",
0
],
[
"Rejoignez",
"-nous",
0
]
],
"note": "The command with vous: songez, rejoignez, venez. With tu: songe, rejoins, viens.",
"drills": [
[
"Rejoignez-nous.",
"Join us (polite)"
],
[
"Viens avec nous.",
"Come with us (friend)"
],
[
"Songez à l'avenir.",
"Think of the future"
]
],
"fix": [
[
"Rejoigniez-nous.",
"Rejoignez-nous."
],
[
"Vous venez avec nous !",
"Venez avec nous !"
]
]
},
"b2:79": {
"title": "Nuance: plutôt, certes, pourtant",
"rows": [
[
"C'est",
"plutôt vrai",
0
],
[
"Certes,",
"mais",
0
]
],
"note": "Plutôt = rather. Certes ... mais = admittedly ... but. Pourtant = yet.",
"drills": [
[
"C'est plutôt vrai.",
"It is rather true"
],
[
"Certes, mais pas toujours.",
"Admittedly, but not always"
],
[
"Pourtant, il a réussi.",
"Yet he succeeded"
]
],
"fix": [
[
"C'est plus tôt vrai.",
"C'est plutôt vrai."
],
[
"Certes, et mais.",
"Certes, mais."
]
]
},
"b2:85": {
"title": "Describing a process: on + verb",
"rows": [
[
"On",
"mélange",
0
],
[
"On",
"laisse durcir",
0
]
],
"note": "On + a verb says what is done in general: on mélange, on verse, on attend.",
"drills": [
[
"On mélange l'huile.",
"The oil is mixed"
],
[
"On verse dans un moule.",
"It is poured into a mould"
],
[
"On attend un mois.",
"You wait a month"
]
],
"fix": [
[
"On mélangent l'huile.",
"On mélange l'huile."
],
[
"On verser dans un moule.",
"On verse dans un moule."
]
]
},
"b2:91": {
"title": "Ethics: devoir and falloir",
"rows": [
[
"Il ne faut pas",
"tricher",
0
],
[
"On ne doit pas",
"mentir",
0
]
],
"note": "Il faut and on doit give a rule. Il ne faut pas + verb = you must not.",
"drills": [
[
"Il ne faut pas tricher.",
"You must not cheat"
],
[
"On doit dire la vérité.",
"We must tell the truth"
],
[
"Il vaut mieux demander.",
"It is better to ask"
]
],
"fix": [
[
"Il faut pas tricher.",
"Il ne faut pas tricher."
],
[
"On doit pas mentir.",
"On ne doit pas mentir."
]
]
},
"b2:97": {
"title": "Interviewing: questions with inversion",
"rows": [
[
"Pourriez-",
"vous ?",
0
],
[
"Qu'est-ce qui",
"vous a menée ?",
0
]
],
"note": "Polite questions can turn the verb around: pourriez-vous, avez-vous, qu'a-t-il dit.",
"drills": [
[
"Pourriez-vous expliquer ?",
"Could you explain?"
],
[
"Avez-vous déjà voyagé ?",
"Have you ever travelled?"
],
[
"Qu'a-t-elle répondu ?",
"What did she answer?"
]
],
"fix": [
[
"Vous pourriez expliquer ?",
"Pourriez-vous expliquer ?"
],
[
"A-t il répondu.",
"A-t-il répondu ?"
]
]
}
};
const GR = {
  "a0x:3": { title: "Je and Tu", rows: [["Je", "m'appelle", 1], ["Tu", "t'appelles", 1]], note: "Je = I, tu = you. The little word before the verb changes too: me / te.", drills: [["Je m'appelle Léa", "Say YOUR name: I am called Léa"], ["Tu t'appelles Max", "Ask a friend: you are called Max"]], fix: [["Je t'appelle Léa", "Je m'appelle Léa"], ["Tu m'appelles Max", "Tu t'appelles Max"]] },
  "a0x:7": { title: "C'est", rows: [["C'est", "rouge", 0], ["C'est", "bleu", 0]], note: "C'est = it is. Use it to name a colour: c'est + colour.", drills: [["C'est rouge", "It is red"], ["C'est bleu", "It is blue"], ["C'est vert", "It is green"]], fix: [["Ces rouge", "C'est rouge"], ["Cest bleu", "C'est bleu"]] },
  "a0x:11": { title: "One or more", rows: [["un", "chat", 1], ["deux", "chats", 1]], note: "From two onwards, add an -s at the end of the word.", drills: [["un chat", "One cat"], ["deux chats", "Two cats"], ["trois chats", "Three cats"]], fix: [["deux chat", "deux chats"], ["trois chat", "trois chats"]] },
  "a0x:15": { title: "Le, la, les", rows: [["le", "nez", 0], ["la", "bouche", 0], ["les", "mains", 0]], note: "The tiny word changes: le (a boy word), la (a girl word), les (more than one).", drills: [["le nez", "The nose"], ["la bouche", "The mouth"], ["les mains", "The hands"]], fix: [["la nez", "le nez"], ["le bouche", "la bouche"]] },
  "a0x:19": { title: "J'ai and Tu as", rows: [["J'ai", "un chat", 0], ["Tu as", "une sœur", 0]], note: "J'ai = I have, tu as = you have. Un for boy words, une for girl words.", drills: [["J'ai un chat", "I have a cat"], ["Tu as une sœur", "You have a sister"]], fix: [["Tu ai un chat", "Tu as un chat"], ["J'ai une chat", "J'ai un chat"]] },
  "a0x:23": { title: "J'aime / Je n'aime pas", rows: [["J'aime", "les pommes", 0], ["Je n'aime pas", "les pommes", 0]], note: "To say no, wrap the verb: je n'aime pas.", drills: [["J'aime les pommes", "I like apples"], ["Je n'aime pas les pommes", "I don't like apples"]], fix: [["Je n'aime les pommes", "Je n'aime pas les pommes"]] }
};

// A1 to B2: one idea each, matched to the lesson pair. g(title, rows, note, drills, fix)
const g = (title, rows, note, drills, fix) => ({ title, rows, note, drills, fix });
Object.assign(GR, {
  "a1x:3": g("Il fait...", [["Il fait", "beau", 1], ["Il fait", "chaud", 1]], "For the weather, French says il fait + a word. Rain is different: il pleut.", [["Il fait beau.", "It is nice weather"], ["Il fait chaud.", "It is hot"], ["Il pleut.", "It is raining"]], [["Il fais beau.", "Il fait beau."], ["Il fait pleut.", "Il pleut."]]),
  "a1x:7": g("Mon or ma?", [["mon", "pull", 0], ["ma", "robe", 0]], "My = mon (boy word) or ma (girl word).", [["mon pull", "my jumper"], ["ma robe", "my dress"], ["mon chapeau", "my hat"]], [["ma pull", "mon pull"], ["mon robe", "ma robe"]]),
  "a1x:11": g("Friend or grown-up?", [["S'il", "te plaît", 1], ["S'il", "vous plaît", 1]], "Te is for a friend. Vous is for a grown-up or for more than one person.", [["S'il te plaît", "To a friend: please"], ["S'il vous plaît", "To a teacher: please"], ["Merci beaucoup", "Thank you very much"]], [["S'il te vous plaît", "S'il vous plaît"], ["S'il vous plait", "S'il vous plaît"]]),
  "a1x:15": g("J'ai, tu as", [["J'ai", "cinq ans", 0], ["Tu as", "six ans", 0], ["Il a", "sept ans", 0]], "In French you HAVE an age: j'ai, tu as, il a.", [["J'ai cinq ans.", "I am five"], ["Tu as six ans.", "You are six"], ["Il a sept ans.", "He is seven"]], [["Je suis cinq ans.", "J'ai cinq ans."], ["Tu es six ans.", "Tu as six ans."]]),
  "a1x:19": g("Un or une?", [["un", "gâteau", 0], ["une", "carte", 0]], "Un for boy words, une for girl words. You have to learn each word with its little word.", [["un gâteau", "a cake"], ["un cadeau", "a present"], ["une carte", "a card"]], [["une gâteau", "un gâteau"], ["un carte", "une carte"]]),
  "a1x:23": g("De or du?", [["Je viens", "de France", 1], ["Je viens", "du Ghana", 1]], "De for most countries. Du for countries that use le: le Ghana, le Canada.", [["Je viens du Ghana.", "I come from Ghana"], ["Je viens de France.", "I come from France"], ["Je viens du Canada.", "I come from Canada"]], [["Je viens de Ghana.", "Je viens du Ghana."], ["Je viens du France.", "Je viens de France."]]),
  "a2x:3": g("C'est un, c'est une", [["C'est", "un téléphone", 1], ["C'est", "une clé", 1]], "Answer What is it? with c'est + un or une.", [["C'est un téléphone.", "It's a phone"], ["C'est une clé.", "It's a key"], ["C'est un livre.", "It's a book"]], [["C'est une téléphone.", "C'est un téléphone."], ["C'est un clé.", "C'est une clé."]]),
  "a2x:7": g("Il est... heures", [["Il est", "trois heures", 1], ["Il est", "quatre heures", 1]], "To tell the time, French says il est + number + heures.", [["Il est trois heures.", "It's three o'clock"], ["Il est deux heures.", "It's two o'clock"], ["Il est cinq heures.", "It's five o'clock"]], [["Il es trois heures.", "Il est trois heures."], ["Il est trois heure.", "Il est trois heures."]]),
  "a2x:11": g("Polite: je voudrais", [["Je veux", "un café", 0], ["Je voudrais", "un café", 0]], "Je veux = I want. Je voudrais = I would like. It sounds much more polite!", [["Je voudrais un café, s'il vous plaît.", "I'd like a coffee, please"], ["Un thé, s'il vous plaît.", "A tea, please"]], [["Je veux un café.", "Je voudrais un café, s'il vous plaît."]]),
  "a2x:15": g("A kilo OF apples", [["un kilo", "de pommes", 1], ["une bouteille", "d'eau", 1]], "After a quantity, use de (or d' before a vowel): un kilo de pommes.", [["Un kilo de pommes.", "A kilo of apples"], ["Une bouteille d'eau.", "A bottle of water"], ["Un kilo de riz.", "A kilo of rice"]], [["Un kilo des pommes.", "Un kilo de pommes."], ["Une bouteille de eau.", "Une bouteille d'eau."]]),
  "a2x:19": g("Où est...?", [["Où est", "la gare ?", 1], ["Où est", "le café ?", 1]], "Où est + le or la + the place. The answer: c'est + where.", [["Où est la gare ?", "Where is the station?"], ["Où est le café ?", "Where is the cafe?"], ["J'habite à Accra.", "I live in Accra"]], [["Où et la gare ?", "Où est la gare ?"], ["Où est le gare ?", "Où est la gare ?"]]),
  "a2x:23": g("Du, de la, des", [["du", "riz", 0], ["de la", "viande", 0], ["des", "légumes", 0]], "To say some of something: du (boy word), de la (girl word), des (many).", [["Je mange du riz.", "I eat rice"], ["Je mange de la viande.", "I eat meat"], ["Je mange des légumes.", "I eat vegetables"]], [["Je mange de riz.", "Je mange du riz."], ["Je mange du légumes.", "Je mange des légumes."]]),
  "b1x:3": g("Before the past: plus-que-parfait", [["j'avais", "mangé", 1], ["elle était", "arrivée", 1]], "Had done = avoir or être in the imparfait (avais, était) + a participle.", [["J'avais déjà mangé.", "I had already eaten"], ["Le train était déjà parti.", "The train had already left"]], [["J'étais déjà mangé.", "J'avais déjà mangé."], ["Le train avait déjà parti.", "Le train était déjà parti."]]),
  "b1x:7": g("After il faut que...", [["Il faut que", "je parte", 1], ["Je veux que", "tu viennes", 1]], "After il faut que and je veux que, the verb changes: this is the subjunctive.", [["Il faut que je parte.", "I must leave"], ["Je veux que tu viennes.", "I want you to come"]], [["Il faut que je pars.", "Il faut que je parte."], ["Je veux que tu viens.", "Je veux que tu viennes."]]),
  "b1x:11": g("Qui, que, où", [["L'ami", "qui habite à Paris", 0], ["Le film", "que j'ai vu", 0], ["La ville", "où je suis né", 0]], "Qui = does the action. Que = receives it. Où = a place.", [["L'ami qui habite à Paris", "the friend who lives in Paris"], ["Le film que j'ai vu", "the film I saw"], ["La ville où je suis né", "the city where I was born"]], [["Le film qui j'ai vu", "Le film que j'ai vu"], ["La ville que je suis né", "La ville où je suis né"]]),
  "b1x:15": g("Link your ideas", [["D'abord,", "c'est utile.", 0], ["De plus,", "c'est gratuit.", 0]], "Little linking words (d'abord, de plus, enfin) put your opinion in order.", [["D'abord, c'est utile.", "Firstly, it's useful"], ["De plus, c'est gratuit.", "Moreover, it's free"], ["Selon moi, c'est important.", "In my view it's important"]], [["Je suis pas de votre avis.", "Je ne suis pas de votre avis."], ["Selon moi c'est important", "Selon moi, c'est important."]]),
  "b1x:19": g("Il faut + infinitive", [["Il faut", "recycler.", 1], ["On pourrait", "planter des arbres.", 1]], "After il faut and on pourrait, the next verb stays in its basic form.", [["Il faut recycler.", "We must recycle"], ["On pourrait planter des arbres.", "We could plant trees"], ["Il faut vérifier les infos.", "We must check the news"]], [["Il faut recyclons.", "Il faut recycler."], ["On pourrait plantons des arbres.", "On pourrait planter des arbres."]]),
  "b1x:23": g("The passive", [["Mes bagages", "ont été perdus.", 1], ["Mon vol", "a été annulé.", 1]], "Passive = avoir + été + a participle. It agrees with the thing: perdus, annulé.", [["Mes bagages ont été perdus.", "My bags have been lost"], ["Mon vol a été annulé.", "My flight has been cancelled"]], [["Mes bagages a été perdus.", "Mes bagages ont été perdus."], ["Mon vol ont été annulé.", "Mon vol a été annulé."]]),
  "b2x:3": g("The future: -ai", [["Je", "commencerai", 1], ["Je", "finirai", 1]], "Future = the whole infinitive + ai: commencer + ai, finir + ai.", [["Je commencerai par...", "I will begin with..."], ["Pour finir, je résumerai.", "To finish, I will sum up"]], [["Je commencera par...", "Je commencerai par..."], ["Je finirais par...", "Je finirai par..."]]),
  "b2x:7": g("Bien que + subjunctive", [["Bien qu'", "il soit tard,", 1], ["Pour que", "tu comprennes,", 1]], "Bien que, pour que, avant que: the verb that follows goes into the subjunctive.", [["Bien qu'il soit tard,...", "Although it's late,..."], ["Pour que tu comprennes,...", "So that you understand,..."], ["Avant qu'il parte", "Before he leaves"]], [["Bien qu'il est tard,...", "Bien qu'il soit tard,..."], ["Avant qu'il part", "Avant qu'il parte"]]),
  "b2x:11": g("Passive agreement", [["La loi", "a été votée.", 1], ["La décision", "sera prise demain.", 1]], "In the passive, the participle agrees: loi (girl word) gives votée, prise.", [["La loi a été votée.", "The law was passed"], ["La décision sera prise demain.", "The decision will be made tomorrow"]], [["La loi a été voté.", "La loi a été votée."], ["La décision sera pris demain.", "La décision sera prise demain."]]),
  "b2x:15": g("Reporting the news", [["Selon", "les informations,", 1], ["On apprend", "que...", 1]], "Selon and on apprend que are ways to say where information comes from.", [["Selon les informations,...", "According to the news,..."], ["On apprend que...", "We learn that..."], ["Cela me semble préoccupant.", "This seems worrying to me"]], [["Selon des informations...", "Selon les informations,..."], ["On apprend de...", "On apprend que..."]]),
  "b2x:19": g("Nuance with adverbs", [["C'est", "plutôt cher.", 1], ["C'est", "assez cher.", 1]], "Little adverbs (plutôt, assez, très) go BEFORE the adjective.", [["C'est plutôt cher.", "It's rather expensive"], ["Il viendra sans doute.", "He will probably come"]], [["C'est cher plutôt.", "C'est plutôt cher."], ["Il viendra doute sans.", "Il viendra sans doute."]]),
  "b2x:23": g("Imparfait or passé composé?", [["L'air", "sentait la pluie.", 1], ["Tout à coup,", "j'ai entendu un bruit.", 0]], "The imparfait paints the scene (sentait). The passé composé is what suddenly happens (j'ai entendu).", [["Autrement dit...", "In other words..."], ["Tout à coup,...", "Suddenly,..."], ["Plus précisément...", "More precisely..."]], [["L'air a senti la pluie.", "L'air sentait la pluie."], ["Tout à coup, j'entendais un bruit.", "Tout à coup, j'ai entendu un bruit."]])
});

Object.assign(GR, GRA0); /*SBSCH100*/
function norm(s) { return String(s).replace(/[\u2019\u2018`]/g, "'").replace(/\s+/g, " ").trim(); }
function strip(s) { return norm(s).replace(/[\s?!.,;:\u2026]+$/, "").toLowerCase(); }
function ok(got, want) { return strip(got) === strip(want); }

let steps = [], i = 0, typed = "", tries = 0, timeouts = 0, scores = [], locked = false, S = null, started = false, music = null, who = "", streak = 0, best = 0, timerId = null, t0 = 0, tmax = 10;
// a soft, slow jazz bed (no singing) under the whole lesson; it starts when the learner taps "Let's write", which is also what lets phones play sound
function startMusic() {
  try {
    music = new Audio("/assets/audio/lesson-jazz.mp3"); music.loop = true; music.volume = 0;
    const p = music.play(); if (p && p.catch) p.catch(() => {});
    let v = 0; const t = setInterval(() => { v = Math.min(0.28, v + 0.02); try { music.volume = v; } catch (e) {} if (v >= 0.28) clearInterval(t); }, 120);
    document.addEventListener("visibilitychange", () => { try { document.hidden ? music.pause() : music.play().catch(() => {}); } catch (e) {} });
  } catch (e) {}
}
function fadeMusic(to) { if (!music) return; const t = setInterval(() => { const d = to - music.volume; if (Math.abs(d) < 0.02) { clearInterval(t); return; } music.volume = Math.max(0, Math.min(1, music.volume + (d > 0 ? 0.02 : -0.02))); }, 120); }
function welcome() {
  root.innerHTML =
    '<div class="card welcome"><div class="top"><span class="chip">' + LV.toUpperCase() + ' \u2022 WRITING</span></div>' +
    '<img class="art" src="/assets/schools/writing/welcome-art.webp" alt="Bonjour! Your French writing lesson. Read the word, type it, then type it from memory.">' +
    '<p class="ready">' + (who ? 'Ready, ' + E(who) + '? ' : '') + 'Take your time and have fun!</p><p class="tip">Tip: you can type with your own keyboard too. Use ours just for the French accents: \u00e9 \u00e8 \u00ea \u00e0 \u00e7 \u0153 and friends.</p>' +
    '<button class="lw" id="start" aria-label="Let\'s write"><img src="/assets/schools/writing/btn-letswrite.webp" alt="Let\'s write!"></button></div>';
  document.getElementById("start").onclick = begin;
  /*SBWA*/ try { import("/js/write-intro.js?v=1").then(function () { var b = document.createElement("button"); b.type = "button"; b.style.cssText = "display:none!important;margin:8px auto 0;padding:9px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.12);color:#fff;font:700 .9rem Nunito,sans-serif;cursor:pointer"; b.textContent = "Listen to the welcome"; var card = root.querySelector(".welcome"); if (card) card.appendChild(b); window.SBWI.start("W_sch_intro", b); }); } catch (e) { }
}
function begin() { try { window.SBWI && window.SBWI.stop(); } catch (e) { } if (started) return; started = true; startMusic(); draw("Tip: use your own keyboard too. Ours is for the accents!"); }

async function boot() {
  S = await schoolsReady;
  let data = null; try { const r = await fetch("/schools/data/lessons-" + LV + ".json?v=2"); if (r.ok) data = await r.json(); } catch (e) {}
  const L = data && data.lessons.find(x => x.n === N);
  document.title = "Lesson " + N + " - " + LV.toUpperCase() + " - French for Schools";
  if (!L || !(L.wr || []).length) { root.innerHTML = '<div class="card"><h1>Not ready yet</h1><button class="go" onclick="location.href=\'/schools/home.html\'">Back to lessons</button></div>'; return; }
  const items = []; (L.wr || []).forEach(w => { if (!items.some(x => x.fr === w.fr)) items.push(w); });
  const gr0 = GR[LV + ":" + N], words = items.filter(w => w.k === "copy").slice(0, gr0 ? 2 : 3), sents = items.filter(w => w.k !== "copy").slice(0, 2);
  const phrases = (words.length ? words : items.slice(0, 3)).concat(sents);
  steps = buildSteps(phrases, GR[LV + ":" + N]);
  // the artwork and the painting are loaded and decoded first, so the card appears complete instead of building up piece by piece
  const bgUrl = "/levels/scene-petits/img/p" + ((N % 9) + 1) + ".webp";
  const load = u => new Promise(res => { const im = new Image(); im.onload = () => (im.decode ? im.decode().catch(() => {}).then(res) : res()); im.onerror = res; im.src = u; });
  await Promise.race([Promise.all([bgUrl, "/assets/schools/writing/welcome-art.webp", "/assets/schools/writing/btn-letswrite.webp"].map(load)), new Promise(r => setTimeout(r, 6000))]);
  document.querySelector(".bg").style.backgroundImage = "url(" + bgUrl + ")";
  document.documentElement.style.visibility = "visible";
  who = String((S && S.name) || "").trim().split(/\s+/)[0] || "";
  welcome();
}


// split a phrase into the little pieces that get built up ("Je" / "m'appelle" / "Sacha."); a lone ? or ! stays with the word before it
function pieces(fr) {
  const raw = norm(fr).split(" "), out = [];
  raw.forEach(t => { if (/^[?!.,;:]+$/.test(t) && out.length) out[out.length - 1] += " " + t; else out.push(t); });
  if (out.length > 3) { const g = [], n = Math.ceil(out.length / 3); for (let k = 0; k < out.length; k += n) g.push(out.slice(k, k + n).join(" ")); return g; }   // never more than three pieces
  return out;
}
function seconds(text, f) { return Math.max(7, Math.round((6 + norm(text).length * 0.9) * f)); }
function buildSteps(phrases, g) {
  const st = [];
  phrases.forEach(w => {
    const p = pieces(w.fr);
    if (p.length > 1) p.forEach(t => { st.push({ w, text: t, m: "vis", say: "word", f: 1.25 }); st.push({ w, text: t, m: "vis", say: "again", f: 0.95 }); });
    st.push({ w, text: w.fr, m: "vis", say: p.length > 1 ? "whole" : "word", f: 1.2 });
    st.push({ w, text: w.fr, m: "vis", say: "again", f: 0.9 });
    st.push({ w, text: w.fr, m: "mem", say: "hide", f: 1.5 });
  });
  if (g) {
    st.push({ m: "note", g, w: { fr: "", en: "" } });
    const ds = g.drills.map(d => ({ fr: d[0], en: d[1] }));
    ds.forEach(d => { st.push({ w: d, text: d.fr, cue: d.en, m: "vis", say: "copy", f: 1.2 }); st.push({ w: d, text: d.fr, cue: d.en, m: "mem", say: "mem", f: 1.5 }); });
    g.fix.forEach(x => st.push({ w: { fr: x[1], en: "" }, text: x[1], show: x[0], cue: "Spot the mistake, then type it right!", m: "fix", say: "show", f: 1.4 }));
    ds.forEach(d => phrases = phrases.concat([d]));
  }
  // the last round: everything again, shuffled, all from memory
  phrases.slice().sort(() => Math.random() - 0.5).slice(0, 5).forEach(w => st.push({ w, text: w.fr, m: "mem", say: "final", f: 1.5 }));
  return st;
}
function bar() { return '<div class="prog"><i style="width:' + Math.round(100 * i / Math.max(1, steps.length)) + '%"></i></div>'; }
function slots(want, got, mark) {
  // the typed letters, one little tile each; after a check the right ones go green and the wrong ones pink
  const w = norm(want), t = got;
  let h = "";
  for (let k = 0; k < Math.max(t.length, 0); k++) {
    const c = t[k], cls = mark ? (c.toLowerCase() === (w[k] || "").toLowerCase() ? "r" : "x") : "";
    h += c === " " ? '<span class="t sp"></span>' : '<span class="t ' + cls + '">' + E(c) + '</span>';
  }
  return h + '<span class="cur"></span>';
}
function startTimer() {
  stopTimer(); const s = steps[i]; tmax = seconds(s.text, s.f) * (1 + 0.4 * Math.min(timeouts, 2)); t0 = performance.now();
  timerId = setInterval(() => {
    const left = Math.max(0, tmax - (performance.now() - t0) / 1000), el = document.getElementById("tfill"), tx = document.getElementById("ttxt");
    if (el) { el.style.width = (100 * left / tmax) + "%"; el.classList.toggle("low", left / tmax < 0.3); }
    if (tx) tx.textContent = Math.ceil(left) + "s";
    if (left <= 0 && !locked) late();
  }, 100);
}
function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
function late() {
  stopTimer(); locked = true; streak = 0; timeouts++; tries = 0;
  const say = document.getElementById("say"); if (say) say.innerHTML = "<span>" + E(pick(SAY.late)) + "</span>";
  const c = document.querySelector(".card"); if (c) c.classList.add("no");
  setTimeout(() => { typed = ""; locked = false; draw(); }, 1300);
}
function draw(msg, mark) {
  if (i >= steps.length) return done();
  if (steps[i].m === "note") return drawNote();
  const s = steps[i], mem = s.m === "mem", reveal = !mem || tries >= 3, pc = norm(s.text) !== norm(s.w.fr);
  root.innerHTML =
    '<div class="card">' +
      '<div class="top"><span class="chip">' + LV.toUpperCase() + ' \u2022 WRITING</span>' + bar() + '<span class="streak' + (streak > 1 ? " hot" : "") + '">' + (streak > 1 ? "Streak x" + streak : "Streak") + '</span></div>' +
      '<p class="say" id="say"><span>' + E(msg || pick(SAY[s.say])) + '</span></p>' +
      '<div class="stage">' +
        '<div class="word' + (reveal ? "" : " hid") + (norm(s.show || s.text).length > 14 ? " lg" : "") + (norm(s.show || s.text).length > 24 ? " xl" : "") + '">' + (reveal ? E(s.show || s.text) : '<span class="q">? ? ?</span>') + '</div>' +
        '<div class="mean">' + (s.cue ? E(s.cue) : (pc ? E(s.w.fr) + " \u00b7 " : "") + E(s.w.en || "")) + '</div>' +
      '</div>' +
      '<div class="clock"><div class="tbar"><i id="tfill"></i></div><span id="ttxt"></span></div>' +
      '<div class="line" id="line">' + slots(s.text, typed, mark) + '</div>' +
      '<div class="kb" id="kb">' + kbHtml() + '</div>' +
    '</div>';
  bind(); startTimer();
}
function drawNote() {
  stopTimer(); const g = steps[i].g;
  const rows = g.rows.map(r => '<div class="gr"><span' + (r[2] === 0 ? ' class="gold"' : '') + '>' + E(r[0]) + '</span> <span' + (r[2] === 1 ? ' class="gold"' : '') + '>' + E(r[1]) + '</span></div>').join("");
  root.innerHTML = '<div class="card"><div class="top"><span class="chip">' + LV.toUpperCase() + ' \u2022 GRAMMAR</span>' + bar() + '<span class="streak">Spotlight</span></div>' +
    '<p class="say"><span>' + E(g.title) + '</span></p><div class="stage">' + rows + '<div class="mean">Notice: ' + E(g.note) + '</div></div>' +
    '<div class="btns"><button class="go" id="gotit">Got it! Let\'s play</button></div></div>';
  document.getElementById("gotit").onclick = () => { i++; draw(); };
}
function kbHtml() {
  const k = c => '<button type="button" class="k' + (c === "\u21e7" ? " sh" + (shift ? " on" : "") : "") + '" data-k="' + E(c) + '">' + E(shift && c.length === 1 && c !== "\u21e7" ? c.toUpperCase() : c) + '</button>';
  return keyRows.map(r => '<div class="kr">' + r.map(k).join("") + '</div>').join("") +
    '<div class="kr acc">' + extra.map(k).join("") + '</div>' +
    '<div class="kr"><button type="button" class="k space" data-k=" " aria-label="Space"></button></div>' +
    '<div class="kr"><button type="button" class="k go2" data-k="\u21b5" aria-label="Check">Check \u2713</button></div>';
}
function press(c) {
  if (locked) return;
  if (steps[i] && steps[i].m === "note") { if (c === "\u21b5") { i++; draw(); } return; }
  if (c === "\u21e7") { shift = !shift; const kb = document.getElementById("kb"); if (kb) kb.innerHTML = kbHtml(); return; }
  if (c === "⌫") typed = typed.slice(0, -1);
  else if (c === "↵") return check();
  else if (typed.length < 60) { typed += shift && c.length === 1 ? c.toUpperCase() : c; if (shift) { shift = false; const kb = document.getElementById("kb"); if (kb) kb.innerHTML = kbHtml(); } }
  const l = document.getElementById("line"); if (l) l.innerHTML = slots(steps[i].text, typed, false);
}
function bind() {
  document.getElementById("kb").onclick = e => { const b = e.target.closest(".k"); if (b) press(b.dataset.k); };
}
document.addEventListener("keydown", e => {
  if (!started) { if (e.key === "Enter" && steps.length) { e.preventDefault(); begin(); } return; }
  if (!steps.length || i >= steps.length || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Backspace") { e.preventDefault(); press("⌫"); }
  else if (e.key === "Enter") { e.preventDefault(); press("↵"); }
  else if (e.key.length === 1) { e.preventDefault(); press(e.key); }
});
function check() {
  if (!typed.trim() || locked) return;
  const s = steps[i];
  tries++;
  if (ok(typed, s.text)) {
    stopTimer(); locked = true;
    const left = Math.max(0, tmax - (performance.now() - t0) / 1000), frac = left / tmax;
    const sc = Math.max(20, Math.min(100, 100 - 25 * timeouts - 15 * (tries - 1) - (frac < 0.15 ? 10 : 0)));
    scores.push(sc); streak++; best = Math.max(best, streak); timeouts = 0;
    const line = document.getElementById("line"); line.innerHTML = slots(s.text, typed, true).replace(/class="t x"/g, 'class="t r"');
    document.getElementById("say").innerHTML = "<span>" + E(pick(tries === 1 ? SAY.good : SAY.ok)) + "</span>";
    const sk = document.querySelector(".streak"); if (sk) { sk.textContent = streak > 1 ? "Streak x" + streak : "Streak"; sk.classList.toggle("hot", streak > 1); }
    document.querySelector(".card").classList.add("yes");
    setTimeout(() => { i++; typed = ""; tries = 0; locked = false; draw(); }, 900);
    return;
  }
  // not yet: the right letters go green, the wrong ones pink; the clock keeps running, so they try again straight away
  streak = 0; locked = true;
  document.getElementById("line").innerHTML = slots(s.text, typed, true);
  document.getElementById("say").innerHTML = "<span>" + E(pick(SAY.bad)) + "</span>";
  document.querySelector(".card").classList.add("no");
  setTimeout(() => { locked = false; typed = ""; const c = document.querySelector(".card"); if (c) c.classList.remove("no"); const l = document.getElementById("line"); if (l) l.innerHTML = slots(s.text, "", false); const sk = document.querySelector(".streak"); if (sk) { sk.textContent = "Streak"; sk.classList.remove("hot"); } if (tries >= 3 && s.m === "mem") { stopTimer(); draw(pick(SAY.bad)); } }, 1100);
}
async function done() {
  stopTimer();
  const m = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const stars = m >= 80 ? 3 : m >= 55 ? 2 : 1;
  window.__schResult = { skills: { writing: m }, stars }; fadeMusic(0.12);
  root.innerHTML =
    '<div class="card fin"><div class="top"><span class="chip">' + LV.toUpperCase() + ' \u2022 WRITING</span></div>' +
    '<div class="stars">' + [1, 2, 3].map(n => '<svg viewBox="0 0 24 24" class="' + (n <= stars ? "on" : "") + '"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>').join("") + '</div>' +
    '<h1>' + (stars === 3 ? "Bravo ! You can write it!" : stars === 2 ? "Bien jou\u00e9! Nearly all there." : "Good start! Keep practising.") + '</h1>' +
    '<p class="say"><span>Your score: ' + m + '% \u00b7 Best streak: ' + best + '</span></p>' +
    '<div class="btns"><button class="go" onclick="location.href=\'/schools/home.html\'">Back to lessons</button><button class="ghost" onclick="location.reload()">Redo lesson</button></div></div>';
  if (S && S.role === "student") { try { await api("/api/schools/progress", { method: "POST", body: { level: LV, lesson: N, stars, skills: { writing: m } } }); } catch (e) { console.error("Could not save progress", e); } }
}
boot();
