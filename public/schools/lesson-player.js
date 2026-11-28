// French for Schools lesson player. One lesson = Say it, Read it, Break it, Build it, Write it.
// Speaking and reading aloud are graded by the existing /api/assessPronunciation. Reading questions, sentence building and
// typed writing are checked here, in the browser. Tracing is checked by the handwriting pad.
import { schoolsReady } from "/schools/schools-guard.js";
import { api } from "/schools/schools-session.js";
import { SCHOOLS_API } from "/schools/schools-config.js";
import { createPad } from "/schools/writing-pad.js";

const LEVEL = (location.pathname.match(/\/schools\/(a0|a1|a2|b1|b2)\//) || [])[1] || "a0";
const N = parseInt((location.pathname.match(/lesson(\d+)\.html/) || [])[1] || "1", 10);
const root = document.getElementById("lp");
const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const $ = id => document.getElementById(id);
const STEPS = ["Say it", "Read it", "Break it", "Build it", "Write it"];

let ctx = null, L = null, step = 0, school = null;
const score = { say: [], read: [], build: [], write: [] };

// ---------------------------------------------------------------- audio: recorded clip, else the browser's French voice
function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
export function clipId(text) {
  const t = norm(text); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return t.replace(/ /g, "-").slice(0, 48) + "-" + h.toString(36);
}
let manifest = null, petits = null, current = null;
async function loadAudioMaps() {
  try { const r = await fetch("/schools/audio/manifest.json?v=" + Date.now()); manifest = r.ok ? new Set(await r.json()) : new Set(); } catch (e) { manifest = new Set(); }
  petits = {};
  if (LEVEL === "a0") {
    try {
      const c = new AbortController(); setTimeout(() => c.abort(), 2500);
      const r = await fetch(SCHOOLS_API + "/api/levelAssets?level=a0-les-petits&lesson=" + N, { signal: c.signal });
      (await r.json()).forEach(a => { if (a && a.url && a.expectedText) petits[norm(a.expectedText)] = a.url; });
    } catch (e) {}
  }
}
function stopAudio() { try { if (current) { current.pause(); current = null; } speechSynthesis.cancel(); } catch (e) {} }
function playUrl(u) { return new Promise((res, rej) => { const a = new Audio(u); current = a; a.onended = () => res(); a.onerror = () => rej(new Error("x")); a.play().catch(rej); }); }
function tts(text) {
  return new Promise(res => {
    try {
      const u = new SpeechSynthesisUtterance(text); u.lang = "fr-FR"; u.rate = 0.85;
      const v = speechSynthesis.getVoices().find(v => /^fr/i.test(v.lang)); if (v) u.voice = v;
      u.onend = res; u.onerror = res; speechSynthesis.speak(u);
    } catch (e) { res(); }
  });
}
export async function say(text) {
  stopAudio(); const k = norm(text);
  if (petits && petits[k]) { try { return await playUrl(petits[k]); } catch (e) {} }
  const id = clipId(text);
  if (manifest && manifest.has(id)) { try { return await playUrl("/schools/audio/" + id + ".mp3"); } catch (e) {} }
  return tts(text);
}
async function praise(kind) {   // wow | good | try | none  (existing recorded French reactions)
  const n = 1 + Math.floor(Math.random() * (kind === "none" ? 2 : 4));
  try { await playUrl("/audio/feedback/fr-" + kind + "-" + n + ".mp3"); } catch (e) {}
}

// ---------------------------------------------------------------- recording and grading
async function record(ms) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream), chunks = [];
  rec.ondataavailable = e => chunks.push(e.data);
  const done = new Promise(r => rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); r(new Blob(chunks, { type: "audio/webm" })); });
  rec.start(); const t = setTimeout(() => { if (rec.state !== "inactive") rec.stop(); }, ms || 7000);
  return { stop: () => { clearTimeout(t); if (rec.state !== "inactive") rec.stop(); }, done };
}
async function grade(blob, text) {
  const r = await fetch(SCHOOLS_API + "/api/assessPronunciation?referenceText=" + encodeURIComponent(text), { method: "POST", body: blob });
  const d = await r.json();
  return Math.round(d.finalScore ?? d.score ?? d.AccuracyScore ?? d.accuracyScore ?? 0);
}

// ---------------------------------------------------------------- shell
function shell(inner, opts) {
  opts = opts || {};
  const dots = STEPS.map((s, i) => '<i class="' + (i < step ? "on" : i === step ? "cur" : "") + '"></i>').join("");
  root.innerHTML = '<a class="lp-corner lp-cl" href="/schools/home.html" aria-label="Back to my lessons" title="My lessons"><svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg></a><a class="lp-corner lp-cr" href="/dashboard/" aria-label="SayBon dashboard" title="SayBon dashboard"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/></svg></a><div class="lp-top"><div class="lp-title"><small>' + LEVEL.toUpperCase() + " · Lesson " + N + "</small>" + E(L.title) + '</div><div class="lp-steps" title="' + STEPS[step] + '">' + dots + '</div></div><div class="lp-card">' + inner + "</div>";
}

// ---------------------------------------------------------------- 1 and 2: say it, read it aloud
function speakFlow(items, eyebrow, onDone, bucket) {
  let i = 0, tries = 0;
  const show = () => {
    const it = items[i];
    shell('<div class="lp-eyebrow">' + eyebrow + " · " + (i + 1) + " of " + items.length + '</div><div class="lp-mid"><div class="lp-fr">' + E(it.fr) + '</div>' + (it.en ? '<div class="lp-en">' + E(it.en) + "</div>" : "") +
      '<div class="lp-row"><button class="b alt" id="hear">Listen</button><button class="b" id="rec">Record</button></div><div class="lp-score" id="sc"></div><div class="lp-msg" id="msg">Listen first, then say it.</div>' +
      '<div class="lp-row"><button class="b ghost" id="skip">Skip</button><button class="b" id="next" disabled>Continue</button></div></div>');
    $("hear").onclick = () => say(it.fr);
    $("skip").onclick = () => advance(null);
    $("next").onclick = () => advance(true);
    let rec = null;
    $("rec").onclick = async () => {
      if (rec) { rec.stop(); return; }
      try {
        stopAudio(); rec = await record(7000); $("rec").textContent = "Stop"; $("rec").classList.add("rec"); $("msg").textContent = "Listening...";
        const blob = await rec.done; rec = null; $("rec").textContent = "Record"; $("rec").classList.remove("rec"); $("msg").textContent = "Checking...";
        let s; try { s = await grade(blob, it.fr); } catch (e) { $("msg").textContent = "Could not check this one. Try again."; $("msg").className = "lp-msg no"; return; }
        tries++; $("sc").innerHTML = "<b>" + s + "%</b>";
        const kind = s >= 85 ? "wow" : s >= 65 ? "good" : s <= 5 ? "none" : "try";
        $("msg").className = "lp-msg " + (s >= 65 ? "ok" : "no");
        $("msg").textContent = s >= 85 ? "Très bien !" : s >= 65 ? "Good. You can continue." : s <= 5 ? "I could not hear you. A little louder." : "Close. Listen again and try once more.";
        it.best = Math.max(it.best || 0, s); if (s >= 65 || tries >= 2) $("next").disabled = false;
        praise(kind);
      } catch (e) {
        rec = null; $("rec").textContent = "Record"; $("rec").classList.remove("rec");
        $("msg").className = "lp-msg no"; $("msg").textContent = "The microphone is not available. You can skip this one.";
      }
    };
    setTimeout(() => say(it.fr), 300);
  };
  const advance = v => { stopAudio(); if (v) bucket.push(items[i].best || 0); i++; tries = 0; if (i >= items.length) onDone(); else show(); };
  show();
}
function stepSay() { step = 0; speakFlow(L.say.map(s => ({ fr: s.fr, en: s.en })), "Say it", () => { stepRead(); }, score.say); }

// ---------------------------------------------------------------- 2: read it (sounds aloud, then a text with questions)
function stepRead() {
  step = 1;
  const afterSounds = () => { if (L.txt) readText(); else stepBreak(); };
  if (L.snd.length) speakFlow(L.snd.map(s => ({ fr: s })), "Read it aloud", afterSounds, score.read); else afterSounds();
}
function readText() {
  let qi = 0, answered = false;
  const showQ = () => {
    const q = L.q[qi];
    shell('<div class="lp-eyebrow">Read it · question ' + (qi + 1) + " of " + L.q.length + '</div><div class="lp-mid"><div class="lp-text">' + E(L.txt) + '</div><div class="lp-row"><button class="b alt" id="hear">Listen to the text</button></div>' +
      '<div class="lp-q"><h4>' + E(q.q) + "</h4>" + q.o.map((o, i) => '<button class="lp-opt" data-i="' + i + '">' + E(o) + "</button>").join("") + '</div><div class="lp-msg" id="msg"></div><div class="lp-row"><button class="b" id="next" disabled>Continue</button></div></div>');
    $("hear").onclick = () => say(L.txt); answered = false; let wrong = 0;
    root.querySelectorAll(".lp-opt").forEach(b => b.onclick = () => {
      if (answered) return; const i = +b.dataset.i;
      if (i === q.a) { b.classList.add("ok"); answered = true; score.read.push(wrong ? 50 : 100); $("msg").className = "lp-msg ok"; $("msg").textContent = wrong ? "Yes, that is right." : "Très bien !"; $("next").disabled = false; }
      else { b.classList.add("no"); b.disabled = true; wrong++; $("msg").className = "lp-msg no"; $("msg").textContent = "Not quite. Read the text again and try another answer."; }
    });
    $("next").onclick = () => { stopAudio(); qi++; if (qi >= L.q.length) stepBreak(); else showQ(); };
  };
  showQ();
}

// ---------------------------------------------------------------- 3: break it
function colourOf(tokens) { let w = 0; return tokens.map(t => /^[.,?!;:]$/.test(t) ? "p" : "c" + Math.min(w++, 2)); }
function stepBreak() {
  step = 2; const b = L.bld[0], cl = colourOf(b.blocks);
  shell('<div class="lp-eyebrow">Break it</div><div class="lp-mid"><div class="lp-fr">' + E(b.fr) + '</div><div class="lp-en">' + E(b.en) + '</div><div class="blocks">' +
    b.blocks.map((t, i) => '<button class="blk ' + (cl[i] === "p" ? "" : cl[i]) + '" data-i="' + i + '">' + E(t) + "</button>").join("") +
    '</div><div class="lp-msg">Tap a block to hear it.</div><div class="tip">' + E(L.tip) + '</div><div class="lp-row"><button class="b alt" id="hear">Listen to the sentence</button><button class="b" id="next">Build it</button></div></div>');
  root.querySelectorAll(".blk").forEach(el => el.onclick = () => say(b.blocks[+el.dataset.i].replace(/'$/, "")));
  $("hear").onclick = () => say(b.fr); $("next").onclick = () => { stopAudio(); stepBuild(0); };
  setTimeout(() => say(b.fr), 300);
}

// ---------------------------------------------------------------- 4: build it
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function stepBuild(k) {
  step = 3; if (k >= L.bld.length) return stepWrite(0);
  const b = L.bld[k], cl = colourOf(b.blocks);
  let bank = shuffle(b.blocks.map((t, i) => ({ t, c: "", id: i })).concat(b.extra.map((t, i) => ({ t, c: "", id: 100 + i })))), tray = [], wrong = 0, first = true;
  if (bank.length > 1 && bank.every((x, i) => x.id === i)) bank.reverse();
  const draw = () => {
    shell('<div class="lp-eyebrow">Build it · ' + (k + 1) + " of " + L.bld.length + '</div><div class="lp-mid"><div class="lp-en" style="font-size:20px;color:var(--ink)">' + E(b.en) + '</div><div class="tray" id="tray">' +
      tray.map((x, i) => '<button class="blk ' + x.c + '" data-t="' + i + '">' + E(x.t) + "</button>").join("") + '</div><div class="blocks" id="bank">' +
      bank.map((x, i) => '<button class="blk ' + x.c + '" data-b="' + i + '">' + E(x.t) + "</button>").join("") + '</div><div class="lp-msg" id="msg">Put the blocks in order.</div>' +
      '<div class="lp-row"><button class="b ghost" id="hear">Listen</button><button class="b" id="check">Check</button><button class="b" id="next" style="display:none">Continue</button></div></div>');
    root.querySelectorAll("[data-b]").forEach(el => el.onclick = () => { tray.push(bank.splice(+el.dataset.b, 1)[0]); draw(); });
    root.querySelectorAll("[data-t]").forEach(el => el.onclick = () => { bank.push(tray.splice(+el.dataset.t, 1)[0]); draw(); });
    $("hear").onclick = () => say(b.fr);
    $("check").onclick = () => {
      const got = tray.map(x => x.t), want = b.blocks;
      if (got.length === want.length && got.every((t, i) => t === want[i])) {
        $("msg").className = "lp-msg ok"; $("msg").textContent = "Très bien ! " + b.fr; score.build.push(first ? 100 : wrong < 2 ? 60 : 30);
        $("check").style.display = "none"; $("next").style.display = ""; say(b.fr); praise("good");
        root.querySelectorAll("[data-t],[data-b]").forEach(e => e.disabled = true);
      } else {
        first = false; wrong++; let bad = 0; while (bad < got.length && got[bad] === want[bad]) bad++;
        const sameSet = got.slice().sort().join("|") === want.slice().sort().join("|");
        $("msg").className = "lp-msg no";
        $("msg").textContent = !got.length ? "Tap the blocks to build the sentence." : got.length < want.length && bad === got.length ? "So far so good. Keep going." : sameSet ? "You have the right blocks. Check the order." : "One block does not belong. Look at block " + (bad + 1) + ".";
        const tr = $("tray").children; if (tr[bad] && bad < got.length && !(got.length < want.length && bad === got.length)) tr[bad].classList.add("bad");
        if (wrong >= 3) { $("msg").textContent = "Here it is: " + b.fr; score.build.push(30); $("check").style.display = "none"; $("next").style.display = ""; say(b.fr); }
      }
    };
    $("next").onclick = () => { stopAudio(); stepBuild(k + 1); };
  };
  draw();
}

// ---------------------------------------------------------------- 5: write it
const ACCENTS = ["é", "è", "ê", "ë", "à", "â", "î", "ï", "ô", "ù", "û", "ç", "œ", "É", "À", "Ç"];
export function compareWriting(got, want) {
  const clean = s => String(s).replace(/\s+/g, " ").trim();
  got = clean(got); want = clean(want);
  if (got === want) return { ok: true };
  const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (plain(got).toLowerCase() === plain(want).toLowerCase()) {
    return { ok: false, msg: got.toLowerCase().normalize("NFC") !== want.toLowerCase().normalize("NFC") ? "Almost. Check your accents (é è à ç)." : "Almost. Check the capital letters." };
  }
  const gw = got.split(" "), ww = want.split(" ");
  if (gw.slice().sort().join("|") === ww.slice().sort().join("|")) return { ok: false, msg: "You have the right words. Check the order." };
  if (/[.?!]$/.test(want) && !/[.?!]$/.test(got) && plain(got + want.slice(-1)).toLowerCase() === plain(want).toLowerCase()) return { ok: false, msg: "Almost. Do not forget the punctuation at the end." };
  let i = 0; while (i < gw.length && i < ww.length && gw[i] === ww[i]) i++;
  if (gw.length < ww.length && i === gw.length) return { ok: false, msg: "Good start. Something is missing at the end." };
  if (gw.length > ww.length && i === ww.length) return { ok: false, msg: "There is one word too many at the end." };
  return { ok: false, msg: "Look again at word " + (i + 1) + "." };
}
function stepWrite(k) {
  step = 4; if (k >= L.wr.length) return finish();
  const w = L.wr[k], head = '<div class="lp-eyebrow">Write it · ' + (k + 1) + " of " + L.wr.length + "</div>";
  const nextBtn = () => { $("next").onclick = () => { stopAudio(); stepWrite(k + 1); }; };
  if (w.k === "trace" || w.k === "copy") {
    const trace = w.k === "trace", host = "padhost";
    shell(head + '<div class="lp-mid"><div class="lp-en">' + (trace ? "Trace the letter with your finger." : "Write it by hand. Look at the model first.") + "</div>" + (trace ? "" : '<div class="model">' + E(w.fr) + "</div>") +
      '<div id="' + host + '" style="width:100%"></div><div class="lp-msg" id="msg"></div><div class="lp-row"><button class="b ghost" id="undo">Undo</button><button class="b ghost" id="clear">Clear</button><button class="b" id="check">' + (trace ? "Check" : "Done") + '</button><button class="b" id="next" style="display:none">Continue</button></div></div>');
    const pad = createPad($(host), { guide: w.fr, mode: trace ? "trace" : "free", font: "Nunito Sans, Nunito, sans-serif" });
    let tries = 0; $("undo").onclick = () => pad.undo(); $("clear").onclick = () => { pad.clear(); $("msg").textContent = ""; };
    $("check").onclick = () => {
      if (pad.isEmpty()) { $("msg").className = "lp-msg no"; $("msg").textContent = "Write on the pad first."; return; }
      if (!trace) { score.write.push(100); $("msg").className = "lp-msg ok"; $("msg").textContent = "Très bien !"; praise("good"); $("check").style.display = "none"; $("next").style.display = ""; return; }
      const r = pad.check(); tries++;
      if (r.pass) { score.write.push(tries === 1 ? 100 : 70); $("msg").className = "lp-msg ok"; $("msg").textContent = "Très bien !"; praise("good"); $("check").style.display = "none"; $("next").style.display = ""; }
      else if (tries >= 3) { score.write.push(40); $("msg").className = "lp-msg"; $("msg").textContent = "Good effort. Let us move on."; $("check").style.display = "none"; $("next").style.display = ""; }
      else { $("msg").className = "lp-msg no"; $("msg").textContent = r.coverage < 0.6 ? "Follow the whole grey letter." : "Stay close to the grey letter."; pad.clear(); }
    };
    nextBtn(); return;
  }
  // mem: type it from memory
  let tries = 0;
  shell(head + '<div class="lp-mid"><div class="lp-en" style="font-size:20px;color:var(--ink)">How do you write this in French?</div><div class="lp-fr" style="font-size:clamp(20px,4vw,30px)">' + E(w.en) + '</div>' +
    '<input id="ans" class="typebox" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="accents">' + ACCENTS.map(a => "<button data-a=\"" + a + '">' + a + "</button>").join("") + '</div><div class="lp-msg" id="msg"></div><div class="lp-row"><button class="b ghost" id="hear">Hear it</button><button class="b" id="check">Check</button><button class="b" id="next" style="display:none">Continue</button></div></div>');
  const inp = $("ans"); inp.focus();
  root.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { const s = inp.selectionStart || inp.value.length; inp.value = inp.value.slice(0, s) + b.dataset.a + inp.value.slice(inp.selectionEnd || s); inp.focus(); inp.setSelectionRange(s + 1, s + 1); });
  $("hear").onclick = () => say(w.fr);
  const check = () => {
    const r = compareWriting(inp.value, w.fr); tries++;
    if (r.ok) { score.write.push(tries === 1 ? 100 : tries === 2 ? 75 : 50); $("msg").className = "lp-msg ok"; $("msg").textContent = "Très bien ! " + w.fr; say(w.fr); praise("good"); $("check").style.display = "none"; $("next").style.display = ""; inp.disabled = true; }
    else if (tries >= 3) { score.write.push(30); $("msg").className = "lp-msg no"; $("msg").textContent = "The answer is: " + w.fr; $("check").style.display = "none"; $("next").style.display = ""; inp.disabled = true; say(w.fr); }
    else { $("msg").className = "lp-msg no"; $("msg").textContent = r.msg || "Try again."; }
  };
  $("check").onclick = check; inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
  nextBtn();
}

// ---------------------------------------------------------------- finish
const mean = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
async function finish() {
  step = 5;
  const sk = { speaking: mean(score.say), reading: mean(score.read), building: mean(score.build), writing: mean(score.write) };
  const vals = Object.values(sk).filter(v => v != null), avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  const stars = avg >= 85 ? 3 : avg >= 60 ? 2 : 1;
  let saved = "";
  if (ctx.role === "student") { try { await api("/api/schools/progress", { method: "POST", body: { level: LEVEL, lesson: N, stars: stars, skills: sk } }); saved = "Progress saved."; } catch (e) { saved = "Your progress could not be saved. Check your connection and finish the lesson again."; } }
  else saved = "Preview mode: progress is not saved for staff.";
  const label = { speaking: "Speaking", reading: "Reading", building: "Sentences", writing: "Writing" };
  shell('<div class="lp-mid"><div class="lp-eyebrow">Lesson complete</div><div class="lp-fr">Bravo' + (ctx.name ? ", " + E(ctx.name.split(" ")[0]) : "") + ' !</div><div class="stars">' + "★".repeat(stars) + '<span style="opacity:.25">' + "★".repeat(3 - stars) + '</span></div>' +
    '<div class="skills">' + Object.keys(sk).map(k => "<div>" + label[k] + (sk[k] == null ? " · skipped" : " · " + sk[k] + "%") + '<div class="bar"><i style="width:' + (sk[k] || 0) + '%"></i></div></div>').join("") + '</div><div class="lp-msg" id="msg">' + E(saved) + '</div>' +
    '<div class="lp-row"><a class="b ghost" style="text-decoration:none" href="/schools/home.html">My lessons</a>' + (N === 10 && ctx.role === "student" && ctx.access && ctx.access.unlocked.indexOf(LEVEL) < 0 ? '<span class="pill" style="align-self:center">Lessons 11 to 25 are locked. Your school unlocks them.</span>' : N < 25 ? '<a class="b" style="text-decoration:none" href="./lesson' + (N + 1) + '.html">Next lesson</a>' : '<a class="b" style="text-decoration:none" href="/schools/home.html?done=' + LEVEL + '">Finish this level</a>') + "</div></div>");
  praise(stars === 3 ? "wow" : "good");
  window.__lessonResult = { stars, skills: sk };
}

// ---------------------------------------------------------------- start
(async function () {
  ctx = await schoolsReady;
  document.title = "Lesson " + N + " - " + LEVEL.toUpperCase() + " - French for Schools";
  let data = null;
  try { const r = await fetch("/schools/data/lessons-" + LEVEL + ".json?v=1"); if (r.ok) data = await r.json(); } catch (e) {}
  L = data && data.lessons.find(x => x.n === N);
  if (!L) { L = { title: "In preparation" }; shell('<div class="lp-mid"><div class="lp-eyebrow">' + LEVEL.toUpperCase() + '</div><div class="lp-fr">This level is in preparation</div><div class="lp-en">The lessons for this level are being written. They will open in a coming term.</div><div class="lp-row"><a class="b" style="text-decoration:none" href="/schools/home.html">Back to my lessons</a></div></div>'); return; }
  await loadAudioMaps(); stepSay();
  window.__lesson = { L, score, goto: { say: stepSay, read: stepRead, brk: stepBreak, build: () => stepBuild(0), write: () => stepWrite(0), finish } };
})();
