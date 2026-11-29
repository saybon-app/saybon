// French for Schools: the writing lesson. Silent on purpose: no voice, no sounds. The learner types on a French keyboard.
// First a word is shown and they type it; then it hides and they type it from memory.
import { schoolsReady } from "/schools/schools-guard.js";
import { api } from "/schools/schools-session.js";

const LV = (location.pathname.match(/\/schools\/(a0|a1|a2|b1|b2)\//) || [])[1] || "a0";
const N = parseInt((location.pathname.match(/lesson(\d+)\.html/) || [])[1] || "1", 10);
const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const root = document.getElementById("w");
const pick = a => a[Math.floor(Math.random() * a.length)];
const SAY = {
  copy: ["Look closely, then type it!", "Type exactly what you see.", "Your turn. Copy it, letter by letter!", "Easy start: copy it!"],
  mem: ["It's hiding! Can you type it from memory?", "No peeking. Can you spell it?", "Now it's gone. Type it from memory!", "Show me what you remember!"],
  good: ["Nailed it!", "Magnifique!", "Yes! Perfect!", "Très bien!", "You're on fire!"],
  ok: ["Got it!", "That's the one!", "Bien joué!"],
  bad: ["So close! The green letters are right.", "Almost! Fix the pink ones.", "Nearly there! Try again."],
  show: ["Here it is. Look, then type it once more."]
};
const keyRows = [
  "azertyuiopé".split(""), "qsdfghjklmèà".split(""), ["⇧"].concat("wxcvbnm".split(""), ["'", "ç", "⌫"])
];
const extra = "ê â î ô û ù ë ï œ , . ? !".split(" ");
let shift = false;

function norm(s) { return String(s).replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim(); }
function strip(s) { return norm(s).replace(/\s*([?!.,;:])\s*$/, "").toLowerCase(); }
function ok(got, want) { return strip(got) === strip(want); }

let steps = [], i = 0, typed = "", tries = 0, scores = [], locked = false, S = null, started = false, music = null, who = "";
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
    '<p class="ready">' + (who ? 'Ready, ' + E(who) + '? ' : '') + 'Take your time and have fun!</p>' +
    '<button class="lw" id="start" aria-label="Let\'s write"><img src="/assets/schools/writing/btn-letswrite.webp" alt="Let\'s write!"></button></div>';
  document.getElementById("start").onclick = begin;
}
function begin() { if (started) return; started = true; startMusic(); draw(); }

async function boot() {
  S = await schoolsReady;
  let data = null; try { const r = await fetch("/schools/data/lessons-" + LV + ".json?v=2"); if (r.ok) data = await r.json(); } catch (e) {}
  const L = data && data.lessons.find(x => x.n === N);
  document.title = "Lesson " + N + " - " + LV.toUpperCase() + " - French for Schools";
  if (!L || !(L.wr || []).length) { root.innerHTML = '<div class="card"><h1>Not ready yet</h1><button class="go" onclick="location.href=\'/schools/home.html\'">Back to lessons</button></div>'; return; }
  const items = []; (L.wr || []).forEach(w => { if (!items.some(x => x.fr === w.fr)) items.push(w); });
  const words = items.filter(w => w.k === "copy").slice(0, 3), sents = items.filter(w => w.k !== "copy").slice(0, 2);
  const base = words.length ? words : items.slice(0, 3);
  steps = [];
  base.forEach(w => steps.push({ m: "copy", w }));
  base.forEach(w => steps.push({ m: "mem", w }));
  sents.forEach(w => { steps.push({ m: "copy", w }); steps.push({ m: "mem", w }); });
  // the artwork and the painting are loaded and decoded first, so the card appears complete instead of building up piece by piece
  const bgUrl = "/levels/scene-petits/img/p" + ((N % 9) + 1) + ".webp";
  const load = u => new Promise(res => { const im = new Image(); im.onload = () => (im.decode ? im.decode().catch(() => {}).then(res) : res()); im.onerror = res; im.src = u; });
  await Promise.race([Promise.all([bgUrl, "/assets/schools/writing/welcome-art.webp", "/assets/schools/writing/btn-letswrite.webp"].map(load)), new Promise(r => setTimeout(r, 6000))]);
  document.querySelector(".bg").style.backgroundImage = "url(" + bgUrl + ")";
  document.documentElement.style.visibility = "visible";
  who = String((S && S.name) || "").trim().split(/\s+/)[0] || "";
  welcome();
}

function dots() { return '<div class="dots">' + steps.map((s, k) => '<i class="' + (k < i ? "d" : k === i ? "c" : "") + '"></i>').join("") + '</div>'; }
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
function draw(msg, mark) {
  if (i >= steps.length) return done();
  const s = steps[i], w = s.w, mem = s.m === "mem", reveal = !mem || tries >= 3;
  root.innerHTML =
    '<div class="card">' +
      '<div class="top"><span class="chip">' + LV.toUpperCase() + ' \u2022 WRITING</span>' + dots() + '</div>' +
      '<p class="say" id="say"><span>' + E(msg || pick(SAY[s.m])) + '</span></p>' +
      '<div class="stage">' +
        '<div class="word' + (reveal ? "" : " hid") + '">' + (reveal ? E(w.fr) : '<span class="q">? ? ?</span>') + '</div>' +
        '<div class="mean">' + E(w.en || "") + '</div>' +
      '</div>' +
      '<div class="line" id="line">' + slots(w.fr, typed, mark) + '</div>' +
      '<div class="kb" id="kb">' + kbHtml() + '</div>' +
    '</div>';
  bind();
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
  if (c === "\u21e7") { shift = !shift; const kb = document.getElementById("kb"); if (kb) kb.innerHTML = kbHtml(); return; }
  if (c === "⌫") typed = typed.slice(0, -1);
  else if (c === "↵") return check();
  else if (typed.length < 60) { typed += shift && c.length === 1 ? c.toUpperCase() : c; if (shift) { shift = false; const kb = document.getElementById("kb"); if (kb) kb.innerHTML = kbHtml(); } }
  const l = document.getElementById("line"); if (l) l.innerHTML = slots(steps[i].w.fr, typed, false);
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
  if (!typed.trim()) return;
  const s = steps[i], w = s.w;
  tries++;
  if (ok(typed, w.fr)) {
    scores.push(s.m === "copy" ? (tries === 1 ? 100 : 85) : (tries === 1 ? 100 : tries === 2 ? 75 : tries === 3 ? 55 : 35));
    locked = true;
    const line = document.getElementById("line"); line.innerHTML = slots(w.fr, typed, true).replace(/class="t x"/g, 'class="t r"');
    document.getElementById("say").textContent = pick(tries === 1 ? SAY.good : SAY.ok);
    document.querySelector(".card").classList.add("yes");
    setTimeout(() => { i++; typed = ""; tries = 0; locked = false; draw(); }, 1100);
    return;
  }
  // not yet: show which letters are right and which are not, then let them try again
  if (tries >= 4 || (s.m === "copy" && tries >= 3)) {
    scores.push(s.m === "copy" ? 50 : 25); locked = true;
    document.getElementById("say").textContent = "Here it is. Look, then onto the next one!";
    document.querySelector(".word").classList.remove("hid"); document.querySelector(".word").textContent = w.fr;
    document.getElementById("line").innerHTML = slots(w.fr, w.fr, true);
    setTimeout(() => { i++; typed = ""; tries = 0; locked = false; draw(); }, 2200);
    return;
  }
  locked = true;
  document.getElementById("line").innerHTML = slots(w.fr, typed, true);
  document.getElementById("say").textContent = pick(SAY.bad);
  document.querySelector(".card").classList.add("no");
  setTimeout(() => { locked = false; typed = ""; const c = document.querySelector(".card"); if (c) c.classList.remove("no"); if (tries >= 2 && s.m === "mem") draw(pick(SAY.bad)); else { document.getElementById("line").innerHTML = slots(w.fr, "", false); } }, 1500);
}
async function done() {
  const m = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const stars = m >= 80 ? 3 : m >= 55 ? 2 : 1;
  window.__schResult = { skills: { writing: m }, stars }; fadeMusic(0.12);
  root.innerHTML =
    '<div class="card fin"><div class="top"><span class="chip">' + LV.toUpperCase() + ' · Writing</span></div>' +
    '<div class="stars">' + [1, 2, 3].map(n => '<svg viewBox="0 0 24 24" class="' + (n <= stars ? "on" : "") + '"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>').join("") + '</div>' +
    '<h1>' + (stars === 3 ? "Bravo ! You can write it!" : stars === 2 ? "Bien joué! Nearly all there." : "Good start! Keep practising.") + '</h1>' +
    '<p class="say">' + m + '% of the letters in the right place</p>' +
    '<div class="btns"><button class="go" onclick="location.href=\'/schools/home.html\'">Back to lessons</button><button class="ghost" onclick="location.reload()">Redo lesson</button></div></div>';
  if (S && S.role === "student") { try { await api("/api/schools/progress", { method: "POST", body: { level: LV, lesson: N, stars, skills: { writing: m } } }); } catch (e) { console.error("Could not save progress", e); } }
}
boot();
