// Writes the recording scripts and word lists for every regular level (Tout Public, A1 to C2) from ad-data/*.txt. Safe to run again.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
const META = JSON.parse(fs.readFileSync(path.join(here, "ad-meta.json"), "utf8"));
export const TRACKS = ["sa0", "sa1", "sa2", "sb1", "sb2", "pc0", "pc1", "p0med", "p0mil", "p0bor", "p0ban", "p0hos", "p0leg", "p0pol", "p0log", "p0bus", "p0edu", "p1med", "p1mil", "p1bor", "p1ban", "p1hos", "p1leg", "p1pol", "p1log", "p1bus", "p1edu", "c2", "c1", "b2", "b1", "a2", "a1", "tp", "pca2", "pa2med", "pa2mil", "pa2bor", "pa2ban", "pa2hos", "pa2leg", "pa2pol", "pa2log", "pa2bus", "pa2edu", "pcb1", "pb1med", "pb1mil", "pb1bor", "pb1ban", "pb1hos", "pb1leg", "pb1pol", "pb1log", "pb1bus", "pb1edu", "pcb2", "pb2med", "pb2mil", "pb2bor", "pb2ban", "pb2hos", "pb2leg", "pb2pol", "pb2log", "pb2bus", "pb2edu", "pcc1", "pc1med", "pc1mil", "pc1bor", "pc1ban", "pc1hos", "pc1leg", "pc1pol", "pc1log", "pc1bus", "pc1edu", "pcc2", "pc2med", "pc2mil", "pc2bor", "pc2ban", "pc2hos", "pc2leg", "pc2pol", "pc2log", "pc2bus", "pc2edu"]; // recording order: Schools, then Professionals, then the regular levels // recording order: Schools, then Professionals, then the regular levels // recording order: Schools, then Professionals, then the regular levels // recording order: Schools, then Professionals, then the regular levels // recording order: emptiest first
export const TOTAL = Object.fromEntries(Object.entries(META).map(([k, v]) => [k, Object.keys(v).length]));
const A = "[American accent] ", BGS = ["classroom", "library", "paris-square", "school-entrance"];
const PLACE = { "paris-square": "a sunny square in Paris", library: "a quiet library", classroom: "a classroom", "school-entrance": "the school entrance" };
const pad = n => String(n).padStart(2, "0");
const praise = ["Well done!", "Très bien!", "Excellent, you did it!"];
export function load(t) {
  const L = {};
  for (const line of fs.readFileSync(path.join(here, "ad-data", t + ".txt"), "utf8").split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [n, qFr, aFr, qEn, aEn] = line.split("|");
    if (!aEn) throw new Error("Bad line in " + t + ": " + line);
    (L[+n] = L[+n] || []).push({ qFr, aFr, qEn, aEn });
  }
  for (const [n, m] of Object.entries(META[t])) {
    const have = (L[n] || []).length;
    if (m.silent && have) throw new Error(t + " lesson " + n + " is silent but has pairs");
    if (!m.silent && have !== 3) throw new Error(t + " lesson " + n + " needs 3 pairs, has " + have);
  }
  return L;
}
/* Long sentences are taught in pieces: a sentence of eight words or more is cut at a comma or a joining word into two or three short pieces. */
const JOIN = new Set(["et", "mais", "puis", "car", "parce", "quand", "si", "que", "qui", "où", "pour", "avec", "donc", "alors", "ensuite", "sauf"]);
export function chunks(s) {
  const w = s.trim().split(/\s+/); if (w.length < 8) return [s.trim()];
  const n = w.length >= 13 ? 3 : 2, ok = [];
  for (let i = 3; i <= w.length - 3; i++) if (/[,;:]$/.test(w[i - 1]) || JOIN.has(w[i].toLowerCase().replace(/[^a-zéèêàâîôûç]/g, ""))) ok.push(i);
  const cuts = [];
  for (let k = 1; k < n; k++) {
    const ideal = Math.round(w.length * k / n); let best = ideal, bd = 99;
    for (const i of ok) { const d = Math.abs(i - ideal); if (d < bd && (!cuts.length || i - cuts[cuts.length - 1] >= 3) && w.length - i >= 3) { best = i; bd = d; } }
    if (!cuts.length || best - cuts[cuts.length - 1] >= 3) cuts.push(best);
  }
  const out = []; let a = 0; for (const c of cuts.concat([w.length])) { out.push(w.slice(a, c).join(" ").replace(/[,;:]+$/, "")); a = c; }
  return out.filter(Boolean);
}
export function gen(t, outRoot) {
  const L = load(t), sd = path.join(outRoot, "scripts-ad", t); fs.mkdirSync(sd, { recursive: true });
  const put = (n, s) => fs.writeFileSync(path.join(sd, n + ".txt"), s + "\n");
  const W = {}, NEWMAP = {}, INTRO = {}, titles = {}, files = {}, extra = {}, SCN = {};
  for (const [ns, words] of Object.entries(L)) {
    const n = +ns, nn = pad(n), m = META[t][n], reg = m.reg.startsWith("Inf") ? "tu" : m.reg.startsWith("For") ? "vous" : "mix";
    const bg = BGS[(n - 1) % 4], f = [], ex = [];
    const regLine = reg === "tu" ? "This is the friendly way, with tu." : reg === "vous" ? "This is the polite, formal way, with vous." : "";
    put("intro_l" + nn, A + "[warm] [cheerful] Hello, and welcome to lesson " + n + ". Today's goal: " + m.goal.toLowerCase() + ". You will hear three short exchanges. Listen, repeat, and then try them yourself. At the end, we will use them in a real conversation, so listen well, and don't worry if it sounds fast. Ready? Let's go!"); f.push("intro_l" + nn);
    words.forEach((w, i) => {
      const id = "w" + nn + "_" + (i + 1), last = i === 2, long = w.aFr.split(/\s+/).length >= 8 || w.qFr.split(/\s+/).length >= 8;
      put(id + "_q", "[cheerful, questioning, rising intonation] " + w.qFr);
      put(id + "_a", "[softly, lightly, sing-song, the voice lifts then glides down] " + w.aFr);
      put("open_" + id, A + "[warm] [cheerful] " + (i === 0 ? "Here is our first exchange! It means, " : i === 1 ? "Now the next exchange! It means, " : "And now the last exchange! It means, ") + w.qEn + " " + w.aEn + " " + (i === 0 ? (regLine + " ") : "") + (long ? "It is a long one, so listen to all of it first. " : "") + (i === 0 ? "I say both together, so wait until I finish. Then say both with me!" : "Just like before, listen to both, then say them with me!"));
      put("p2_intro_" + id, A + "[warm] [cheerful] " + (i === 0 ? "Now you answer me! I will say the first part, and you give me the answer. Ready?" : "Just like before, you answer me! I say the first part, and you give me the answer."));
      put("p3_intro_" + id, A + "[cheerful] " + (i === 0 ? "Now it is your turn to start! You say it to me, and I will answer. I will count down. When it ends, go ahead!" : "Just like before, it is your turn to start! Wait for the countdown, then go ahead!"));
      put("end_" + id, A + "[proud] [warm] " + praise[i]);
      f.push(id + "_q", id + "_a", "open_" + id, "p2_intro_" + id, "p3_intro_" + id, "end_" + id);
      const qp = chunks(w.qFr), ap = chunks(w.aFr), pieces = { q: qp.length > 1 ? qp.length : 0, a: ap.length > 1 ? ap.length : 0 };
      if (pieces.q) qp.forEach((x, k) => { put(id + "_q_p" + (k + 1), "[cheerful, questioning] " + x); ex.push(id + "_q_p" + (k + 1)); });
      if (pieces.a) ap.forEach((x, k) => { put(id + "_a_p" + (k + 1), "[softly, lightly, sing-song] " + x); ex.push(id + "_a_p" + (k + 1)); });
      W[id] = { qEn: w.qEn, ref: w.aFr, refA: w.aFr, refQ: w.qFr, end: "end_" + id, last, say3: "Ask me!", names: { open: "open_" + id, p2: "p2_intro_" + id, p3: "p3_intro_" + id } };
      if (pieces.q || pieces.a) W[id].pieces = pieces;
      NEWMAP[n + "-" + (i + 2)] = id; titles[id] = w.qEn.replace(/[?!.]+$/, "");
    });
    NEWMAP[n + "-5"] = "skip"; INTRO[n] = "intro_l" + nn;
    const who = reg === "tu" ? ["friend", "friend", "friend"] : reg === "vous" ? ["teacher", "teacher", "teacher"] : ["friend", "teacher", "friend"];
    const capt = w => w === "friend" ? "A friend is coming!" : "Someone is coming. Speak politely!";
    const nar = w => w === "friend" ? "A friend is coming over to talk to you!" : "Someone you must address politely is coming to talk to you. Remember: vous!";
    put("sc" + nn + "_welcome", A + "[warm] [cheerful] Welcome to " + PLACE[bg] + ". This is the conversation we have been working towards. Listen first, and don't worry if it sounds fast.");
    put("sc" + nn + "_brief1", A + "[warm] [cheerful] You will meet people who talk to you in French. Answer them, just like we practised.");
    put("sc" + nn + "_brief2", A + "[warm] [cheerful] Here is your mission. First, answer: " + words[0].qEn + " Then, answer: " + words[1].qEn + " And last, answer: " + words[2].qEn);
    put("sc" + nn + "_brief3", A + "[warm] [cheerful] Listen carefully, and answer in French. Ready? Let's go!");
    who.forEach((w, i) => put("sc" + nn + "_n" + (i + 1), A + "[warm] [cheerful] " + nar(w)));
    f.push("sc" + nn + "_welcome", "sc" + nn + "_brief1", "sc" + nn + "_brief2", "sc" + nn + "_brief3", "sc" + nn + "_n1", "sc" + nn + "_n2", "sc" + nn + "_n3");
    files[n] = f; extra[n] = ex;
    SCN[n] = { bg, who, friend: n % 2 ? "AX3-2" : "AX1-2", tasks: words.map(w => "Answer: " + w.qEn), chips: ["Question 1", "Question 2", "Question 3"], capt: who.map(capt) };
  }
  return { W, NEWMAP, titles, INTRO, files, extra, SCN, spoken: Object.keys(L).map(Number) };
}
if (process.argv[1] && process.argv[1].endsWith("ad-gen.mjs")) { for (const t of TRACKS) { const r = gen(t, here); console.log(t + ": " + r.spoken.length + " spoken lessons, " + Object.keys(r.W).length + " exchanges"); } }
