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
const GR = {
  "a0:3": { title: "Je and Tu", rows: [["Je", "m'appelle", 1], ["Tu", "t'appelles", 1]], note: "Je = I, tu = you. The little word before the verb changes too: me / te.", drills: [["Je m'appelle Léa", "Say YOUR name: I am called Léa"], ["Tu t'appelles Max", "Ask a friend: you are called Max"]], fix: [["Je t'appelle Léa", "Je m'appelle Léa"], ["Tu m'appelles Max", "Tu t'appelles Max"]] },
  "a0:7": { title: "C'est", rows: [["C'est", "rouge", 0], ["C'est", "bleu", 0]], note: "C'est = it is. Use it to name a colour: c'est + colour.", drills: [["C'est rouge", "It is red"], ["C'est bleu", "It is blue"], ["C'est vert", "It is green"]], fix: [["Ces rouge", "C'est rouge"], ["Cest bleu", "C'est bleu"]] },
  "a0:11": { title: "One or more", rows: [["un", "chat", 1], ["deux", "chats", 1]], note: "From two onwards, add an -s at the end of the word.", drills: [["un chat", "One cat"], ["deux chats", "Two cats"], ["trois chats", "Three cats"]], fix: [["deux chat", "deux chats"], ["trois chat", "trois chats"]] },
  "a0:15": { title: "Le, la, les", rows: [["le", "nez", 0], ["la", "bouche", 0], ["les", "mains", 0]], note: "The tiny word changes: le (a boy word), la (a girl word), les (more than one).", drills: [["le nez", "The nose"], ["la bouche", "The mouth"], ["les mains", "The hands"]], fix: [["la nez", "le nez"], ["le bouche", "la bouche"]] },
  "a0:19": { title: "J'ai and Tu as", rows: [["J'ai", "un chat", 0], ["Tu as", "une sœur", 0]], note: "J'ai = I have, tu as = you have. Un for boy words, une for girl words.", drills: [["J'ai un chat", "I have a cat"], ["Tu as une sœur", "You have a sister"]], fix: [["Tu ai un chat", "Tu as un chat"], ["J'ai une chat", "J'ai un chat"]] },
  "a0:23": { title: "J'aime / Je n'aime pas", rows: [["J'aime", "les pommes", 0], ["Je n'aime pas", "les pommes", 0]], note: "To say no, wrap the verb: je n'aime pas.", drills: [["J'aime les pommes", "I like apples"], ["Je n'aime pas les pommes", "I don't like apples"]], fix: [["Je n'aime les pommes", "Je n'aime pas les pommes"]] }
};

// A1 to B2: one idea each, matched to the lesson pair. g(title, rows, note, drills, fix)
const g = (title, rows, note, drills, fix) => ({ title, rows, note, drills, fix });
Object.assign(GR, {
  "a1:3": g("Il fait...", [["Il fait", "beau", 1], ["Il fait", "chaud", 1]], "For the weather, French says il fait + a word. Rain is different: il pleut.", [["Il fait beau.", "It is nice weather"], ["Il fait chaud.", "It is hot"], ["Il pleut.", "It is raining"]], [["Il fais beau.", "Il fait beau."], ["Il fait pleut.", "Il pleut."]]),
  "a1:7": g("Mon or ma?", [["mon", "pull", 0], ["ma", "robe", 0]], "My = mon (boy word) or ma (girl word).", [["mon pull", "my jumper"], ["ma robe", "my dress"], ["mon chapeau", "my hat"]], [["ma pull", "mon pull"], ["mon robe", "ma robe"]]),
  "a1:11": g("Friend or grown-up?", [["S'il", "te plaît", 1], ["S'il", "vous plaît", 1]], "Te is for a friend. Vous is for a grown-up or for more than one person.", [["S'il te plaît", "To a friend: please"], ["S'il vous plaît", "To a teacher: please"], ["Merci beaucoup", "Thank you very much"]], [["S'il te vous plaît", "S'il vous plaît"], ["S'il vous plait", "S'il vous plaît"]]),
  "a1:15": g("J'ai, tu as", [["J'ai", "cinq ans", 0], ["Tu as", "six ans", 0], ["Il a", "sept ans", 0]], "In French you HAVE an age: j'ai, tu as, il a.", [["J'ai cinq ans.", "I am five"], ["Tu as six ans.", "You are six"], ["Il a sept ans.", "He is seven"]], [["Je suis cinq ans.", "J'ai cinq ans."], ["Tu es six ans.", "Tu as six ans."]]),
  "a1:19": g("Un or une?", [["un", "gâteau", 0], ["une", "carte", 0]], "Un for boy words, une for girl words. You have to learn each word with its little word.", [["un gâteau", "a cake"], ["un cadeau", "a present"], ["une carte", "a card"]], [["une gâteau", "un gâteau"], ["un carte", "une carte"]]),
  "a1:23": g("De or du?", [["Je viens", "de France", 1], ["Je viens", "du Ghana", 1]], "De for most countries. Du for countries that use le: le Ghana, le Canada.", [["Je viens du Ghana.", "I come from Ghana"], ["Je viens de France.", "I come from France"], ["Je viens du Canada.", "I come from Canada"]], [["Je viens de Ghana.", "Je viens du Ghana."], ["Je viens du France.", "Je viens de France."]]),
  "a2:3": g("C'est un, c'est une", [["C'est", "un téléphone", 1], ["C'est", "une clé", 1]], "Answer What is it? with c'est + un or une.", [["C'est un téléphone.", "It's a phone"], ["C'est une clé.", "It's a key"], ["C'est un livre.", "It's a book"]], [["C'est une téléphone.", "C'est un téléphone."], ["C'est un clé.", "C'est une clé."]]),
  "a2:7": g("Il est... heures", [["Il est", "trois heures", 1], ["Il est", "quatre heures", 1]], "To tell the time, French says il est + number + heures.", [["Il est trois heures.", "It's three o'clock"], ["Il est deux heures.", "It's two o'clock"], ["Il est cinq heures.", "It's five o'clock"]], [["Il es trois heures.", "Il est trois heures."], ["Il est trois heure.", "Il est trois heures."]]),
  "a2:11": g("Polite: je voudrais", [["Je veux", "un café", 0], ["Je voudrais", "un café", 0]], "Je veux = I want. Je voudrais = I would like. It sounds much more polite!", [["Je voudrais un café, s'il vous plaît.", "I'd like a coffee, please"], ["Un thé, s'il vous plaît.", "A tea, please"]], [["Je veux un café.", "Je voudrais un café, s'il vous plaît."]]),
  "a2:15": g("A kilo OF apples", [["un kilo", "de pommes", 1], ["une bouteille", "d'eau", 1]], "After a quantity, use de (or d' before a vowel): un kilo de pommes.", [["Un kilo de pommes.", "A kilo of apples"], ["Une bouteille d'eau.", "A bottle of water"], ["Un kilo de riz.", "A kilo of rice"]], [["Un kilo des pommes.", "Un kilo de pommes."], ["Une bouteille de eau.", "Une bouteille d'eau."]]),
  "a2:19": g("Où est...?", [["Où est", "la gare ?", 1], ["Où est", "le café ?", 1]], "Où est + le or la + the place. The answer: c'est + where.", [["Où est la gare ?", "Where is the station?"], ["Où est le café ?", "Where is the cafe?"], ["J'habite à Accra.", "I live in Accra"]], [["Où et la gare ?", "Où est la gare ?"], ["Où est le gare ?", "Où est la gare ?"]]),
  "a2:23": g("Du, de la, des", [["du", "riz", 0], ["de la", "viande", 0], ["des", "légumes", 0]], "To say some of something: du (boy word), de la (girl word), des (many).", [["Je mange du riz.", "I eat rice"], ["Je mange de la viande.", "I eat meat"], ["Je mange des légumes.", "I eat vegetables"]], [["Je mange de riz.", "Je mange du riz."], ["Je mange du légumes.", "Je mange des légumes."]]),
  "b1:3": g("Before the past: plus-que-parfait", [["j'avais", "mangé", 1], ["elle était", "arrivée", 1]], "Had done = avoir or être in the imparfait (avais, était) + a participle.", [["J'avais déjà mangé.", "I had already eaten"], ["Le train était déjà parti.", "The train had already left"]], [["J'étais déjà mangé.", "J'avais déjà mangé."], ["Le train avait déjà parti.", "Le train était déjà parti."]]),
  "b1:7": g("After il faut que...", [["Il faut que", "je parte", 1], ["Je veux que", "tu viennes", 1]], "After il faut que and je veux que, the verb changes: this is the subjunctive.", [["Il faut que je parte.", "I must leave"], ["Je veux que tu viennes.", "I want you to come"]], [["Il faut que je pars.", "Il faut que je parte."], ["Je veux que tu viens.", "Je veux que tu viennes."]]),
  "b1:11": g("Qui, que, où", [["L'ami", "qui habite à Paris", 0], ["Le film", "que j'ai vu", 0], ["La ville", "où je suis né", 0]], "Qui = does the action. Que = receives it. Où = a place.", [["L'ami qui habite à Paris", "the friend who lives in Paris"], ["Le film que j'ai vu", "the film I saw"], ["La ville où je suis né", "the city where I was born"]], [["Le film qui j'ai vu", "Le film que j'ai vu"], ["La ville que je suis né", "La ville où je suis né"]]),
  "b1:15": g("Link your ideas", [["D'abord,", "c'est utile.", 0], ["De plus,", "c'est gratuit.", 0]], "Little linking words (d'abord, de plus, enfin) put your opinion in order.", [["D'abord, c'est utile.", "Firstly, it's useful"], ["De plus, c'est gratuit.", "Moreover, it's free"], ["Selon moi, c'est important.", "In my view it's important"]], [["Je suis pas de votre avis.", "Je ne suis pas de votre avis."], ["Selon moi c'est important", "Selon moi, c'est important."]]),
  "b1:19": g("Il faut + infinitive", [["Il faut", "recycler.", 1], ["On pourrait", "planter des arbres.", 1]], "After il faut and on pourrait, the next verb stays in its basic form.", [["Il faut recycler.", "We must recycle"], ["On pourrait planter des arbres.", "We could plant trees"], ["Il faut vérifier les infos.", "We must check the news"]], [["Il faut recyclons.", "Il faut recycler."], ["On pourrait plantons des arbres.", "On pourrait planter des arbres."]]),
  "b1:23": g("The passive", [["Mes bagages", "ont été perdus.", 1], ["Mon vol", "a été annulé.", 1]], "Passive = avoir + été + a participle. It agrees with the thing: perdus, annulé.", [["Mes bagages ont été perdus.", "My bags have been lost"], ["Mon vol a été annulé.", "My flight has been cancelled"]], [["Mes bagages a été perdus.", "Mes bagages ont été perdus."], ["Mon vol ont été annulé.", "Mon vol a été annulé."]]),
  "b2:3": g("The future: -ai", [["Je", "commencerai", 1], ["Je", "finirai", 1]], "Future = the whole infinitive + ai: commencer + ai, finir + ai.", [["Je commencerai par...", "I will begin with..."], ["Pour finir, je résumerai.", "To finish, I will sum up"]], [["Je commencera par...", "Je commencerai par..."], ["Je finirais par...", "Je finirai par..."]]),
  "b2:7": g("Bien que + subjunctive", [["Bien qu'", "il soit tard,", 1], ["Pour que", "tu comprennes,", 1]], "Bien que, pour que, avant que: the verb that follows goes into the subjunctive.", [["Bien qu'il soit tard,...", "Although it's late,..."], ["Pour que tu comprennes,...", "So that you understand,..."], ["Avant qu'il parte", "Before he leaves"]], [["Bien qu'il est tard,...", "Bien qu'il soit tard,..."], ["Avant qu'il part", "Avant qu'il parte"]]),
  "b2:11": g("Passive agreement", [["La loi", "a été votée.", 1], ["La décision", "sera prise demain.", 1]], "In the passive, the participle agrees: loi (girl word) gives votée, prise.", [["La loi a été votée.", "The law was passed"], ["La décision sera prise demain.", "The decision will be made tomorrow"]], [["La loi a été voté.", "La loi a été votée."], ["La décision sera pris demain.", "La décision sera prise demain."]]),
  "b2:15": g("Reporting the news", [["Selon", "les informations,", 1], ["On apprend", "que...", 1]], "Selon and on apprend que are ways to say where information comes from.", [["Selon les informations,...", "According to the news,..."], ["On apprend que...", "We learn that..."], ["Cela me semble préoccupant.", "This seems worrying to me"]], [["Selon des informations...", "Selon les informations,..."], ["On apprend de...", "On apprend que..."]]),
  "b2:19": g("Nuance with adverbs", [["C'est", "plutôt cher.", 1], ["C'est", "assez cher.", 1]], "Little adverbs (plutôt, assez, très) go BEFORE the adjective.", [["C'est plutôt cher.", "It's rather expensive"], ["Il viendra sans doute.", "He will probably come"]], [["C'est cher plutôt.", "C'est plutôt cher."], ["Il viendra doute sans.", "Il viendra sans doute."]]),
  "b2:23": g("Imparfait or passé composé?", [["L'air", "sentait la pluie.", 1], ["Tout à coup,", "j'ai entendu un bruit.", 0]], "The imparfait paints the scene (sentait). The passé composé is what suddenly happens (j'ai entendu).", [["Autrement dit...", "In other words..."], ["Tout à coup,...", "Suddenly,..."], ["Plus précisément...", "More precisely..."]], [["L'air a senti la pluie.", "L'air sentait la pluie."], ["Tout à coup, j'entendais un bruit.", "Tout à coup, j'ai entendu un bruit."]])
});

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
}
function begin() { if (started) return; started = true; startMusic(); draw("Tip: use your own keyboard too. Ours is for the accents!"); }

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
