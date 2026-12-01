import { auth } from "/js/firebase-core.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
const API = "https://saybonapp-server.onrender.com";
const root = document.getElementById("root");
const id = (new URLSearchParams(location.search).get("id") || "").toLowerCase();
const m = /^(a1|a2|b1|b2|c1|pa11|pa1|pa2|ja1|ja2|jb1|jb2|f0)-(co|ce|pe|po)-(\d|r\d)$/.exec(id);
const level = m && m[1], skill = m && m[2];
const back = level ? "/delf/journey.html?l=" + level : "/delf/";
document.getElementById("csBack").onclick = () => { location.href = back; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const nf = s => String(s || "").toLowerCase().replace(/:/g, "h").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\b(euros?|centimes?)\b|€/g, " ").replace(/[^a-z0-9]+/g, "");
const S = { lesson: null, i: 0, user: null, answers: {}, checked: {}, audio: {}, spoken: {}, after: {}, nAudio: {}, narr: null, bed: null, bedOk: true, narrOn: false, cur: -1 };
const MUSIC = "/assets/audio/lesson-jazz.mp3";
const SILENT = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAALAAABOAALCwxMTY2Ozs7QEBERElJTk5OU1NYWF1dYmJiZ2dsbHFxcXZ2e3uAgISEhImJjo6Tk5iYmJ2doqKnp6esrLGxtra7u7vAwMTEycnOzs7T09jY3d3d4uLn5+zs8fHx9vb7+///AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDAAAAAAAAAATgj9zrGgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//MUxAAAAANIAAAAAExBTUUzLjEwMExB//MUxAsAAANIAAAAAE1FMy4xMDBVVUxB//MUxBYAAANIAAAAAE1FMy4xMDBVVUxB//MUxCEAAANIAAAAAE1FMy4xMDBVVUxB//MUxCwAAANIAAAAAE1FMy4xMDBVVUxB//MUxDcAAANIAAAAAE1FMy4xMDBVVUxB//MUxEIAAANIAAAAAE1FMy4xMDBVVUxB//MUxE0AAANIAAAAAE1FMy4xMDBVVUxB//MUxFgAAANIAAAAAE1FMy4xMDBVVUxB//MUxGMAAANIAAAAAE1FMy4xMDBVVUxB//MUxG4AAANIAAAAAE1FMy4xMDBVVUxB//MUxHkAAANIAAAAAE1FMy4xMDBVVUxB//MUxIQAAANIAAAAAE1FMy4xMDBVVUxB//MUxI8AAANIAAAAAE1FMy4xMDBVVUxB//MUxJoAAANIAAAAAE1FMy4xMDBVVUxB//MUxKUAAANIAAAAAE1FMy4xMDBVVUxB//MUxLAAAANIAAAAAE1FMy4xMDBVVUxB//MUxLsAAANIAAAAAE1FMy4xMDBVVUxB//MUxMYAAANIAAAAAE1FMy4xMDBVVUxB//MUxNEAAANIAAAAAE1FMy4xMDBVVUxB//MUxNwAAANIAAAAAE1FMy4xMDBVVUxB//MUxOcAAANIAAAAAE1FMy4xMDBVVVVV//MUxPIAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV";
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; }
S.voice = ls("saybon_voice") !== "off"; S.music = ls("saybon_music") !== "off";
const ICON = {
  co: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
  ce: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
  pe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg>',
  po: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>' };

function fail(msg, link) { root.innerHTML = '<p class="cs-msg">' + esc(msg) + '</p><button class="cs-btn" onclick="location.href=\'' + (link || back) + '\'">Back to my journey</button>'; }
async function tok() { return S.user ? await S.user.getIdToken() : null; }
async function api(path, opt) { const t = await tok(); const r = await fetch(API + path, Object.assign({ headers: Object.assign({ Authorization: "Bearer " + t, "Content-Type": "application/json" }, (opt && opt.headers) || {}) }, opt || {})); return r; }

async function start(user) {
  S.user = user;
  if (!m) return fail("This lesson link is not valid.", "/delf/");
  let state = null;
  for (let i = 0; i < 6 && !state; i++) {
    try { const r = await api("/api/delf/journey?level=" + level); if (r.status === 403) return fail("This level is not unlocked yet.", level.charAt(0) === "p" ? "/delf/les-petits/prim/" : level.charAt(0) === "j" ? "/delf/les-petits/junior/" : "/delf/tout-public/"); if (r.ok) state = await r.json(); } catch (e) { }
    if (!state) await new Promise(r => setTimeout(r, 4000));
  }
  if (!state) return fail("We could not reach the server. Please try again in a moment.");
  const st = state.steps.filter(x => x.id === id)[0];
  if (!st) return fail("This lesson does not exist.");
  if (st.status === "locked") return fail("This lesson opens after you finish the step before it.");
  let data; try { const r = await fetch("/delf/course/data/" + level + "-" + skill + ".json?v=2"); if (!r.ok) throw 0; data = await r.json(); } catch (e) { return fail("This lesson is being prepared and will be ready soon."); }
  S.lesson = (data.lessons || []).filter(x => x.id === id)[0];
  if (!S.lesson) return fail("This lesson is being prepared and will be ready soon.");
  S.tip = ""; S.lesson.blocks = S.lesson.blocks.filter(x => { if (x.type === "teach" && /x$/.test(x.id || "")) { S.tip = x.say || ""; return false; } return true; });
  S.data = data; S.done = st.status === "done"; intro();
}

function prog() { return '<div class="cs-prog">' + S.lesson.blocks.map((b, i) => '<i class="' + (i <= S.i ? "on" : "") + '"></i>').join("") + '</div>'; }
function head() {
  const L = S.lesson, rem = L.remedial;
  return '<p class="cs-eyebrow">' + esc(S.data.skillName) + (rem ? " · Extra lesson" : " · Lesson " + L.n + " of " + (level === "f0" ? 2 : 4)) + '</p><h1 class="cs-title">' + (rem ? "Extra practice" : (level === "f0" ? "Foundations lesson " : "Exam prep lesson ") + L.n) + '</h1>' + prog();
}
function next() { S.i++; stopAudio(); if (S.narr) { try { S.narr.pause(); } catch (e) { } } S.narrOn = false; S.cur = -1; show(); window.scrollTo(0, 0); }

/* ---- teacher voice, subtitles, jazz bed ---- */
function micHtml(big) { return '<div class="cs-mic' + (big ? " big" : "") + '"><span class="ring"></span>' + ICON.po + '</div>'; }
function speaking(on) { document.querySelectorAll(".cs-mic").forEach(e => e.classList.toggle("speaking", !!on)); }
function intro() {
  try { S.narr = new Audio(); } catch (e) { }
  try { S.bed = new Audio(MUSIC); S.bed.loop = true; S.bed.volume = 0.04; S.bed.onerror = () => { S.bedOk = false; }; } catch (e) { S.bedOk = false; }
  if (!S.voice) { show(); return; }
  welcome();
}
/* spoken welcome: starts by itself, staged lines, no subtitles, music very low underneath; if the browser blocks sound, one click starts the teacher */
function welcome() {
  const L = S.lesson, ord = ["first", "second", "third", "fourth"][(L.n || 1) - 1] || "next";
  const act = { co: ["listening", "Open your ears and listen closely.", "Click play and listen to the audio as many times as you like. When you are ready, answer the question."], ce: ["reading", "Read carefully and look for the key words.", "Read the text as many times as you like. When you are ready, answer the question."], pe: ["writing", "Take your time and write in your own words.", "Read the task, then write your answer in the box. When you are done, we will look at a model together."], po: ["speaking", "Get ready to speak out loud.", "Read the task, then say your answer out loud. When you are done, we will listen to a model together."] }[skill] || ["exam", "", ""];
  const lines = L.remedial ? [
    ["happy", "Hello, and welcome to an extra practice lesson. We will go back over the parts that were hard, one step at a time."]
  ] : [
    ["happy", "Hello, and welcome to your " + ord + (level === "f0" ? " Foundations lesson! Here we build the basics, step by step, so that exam practice feels easy." : " DELF exam prep lesson!")],
    ["happy", "This lesson focuses on your " + act[0] + ". " + act[1] + " We will guide you through every step of the way."]
  ];
  if (S.tip) lines.push(["calm", S.tip]);
  lines.push(["calm", act[2] + " Don't worry about being right or wrong. We will talk about it together after. Ready? Let's begin."]);
  root.innerHTML = '<p class="cs-eyebrow">' + esc(S.data.skillName) + (L.remedial ? " · Extra lesson" : " · Lesson " + L.n + " of " + (level === "f0" ? 2 : 4)) + '</p><h1 class="cs-title">' + (L.remedial ? "Extra practice" : (level === "f0" ? "Foundations lesson " : "Exam prep lesson ") + L.n) + '</h1>' +
    '<div class="cs-intro">' + micHtml(true) + '<button class="cs-btn" id="lt" hidden>Click to listen to your teacher</button></div><button class="cs-chip cs-skip" id="sk">Skip</button>';
  let done = false, k = 0;
  const go = () => { if (done) return; done = true; speaking(false); try { S.narr.pause(); } catch (e) { } S.narrOn = false; if (S.bed) S.bed.volume = 0.12; show(); };
  document.getElementById("sk").onclick = go;
  const lt = document.getElementById("lt");
  lines.forEach(l => narrAudio(l[1], l[0]).catch(() => { }));
  const bed = () => { try { if (S.music && S.bed && S.bedOk) { S.bed.volume = 0.04; S.bed.play().catch(() => { }); } } catch (e) { } };
  const play = () => {
    if (done) return; if (k >= lines.length) { speaking(false); setTimeout(go, 600); return; }
    const l = lines[k];
    narrAudio(l[1], l[0]).then(url => {
      if (done) return; const a = S.narr; a.src = url;
      a.onended = () => { k++; speaking(false); setTimeout(play, 500); };
      a.play().then(() => { lt.hidden = true; S.narrOn = true; speaking(true); bed(); }).catch(() => { lt.hidden = false; speaking(false); });
    }).catch(go);
  };
  lt.onclick = () => { lt.hidden = true; bed(); play(); };
  play();
}
function teacherHtml(b) {
  if (!b.say && !S.after[b.id]) return "";
  const slot = b.video ? '<video class="cs-vid" src="' + esc(b.video) + '" muted loop autoplay playsinline></video>' : micHtml(false);
  const quiet = ["listen", "read", "write", "speak"].indexOf(b.type) >= 0 && !S.after[b.id];   // the question slide stays clean: only the mic, no subtitles
  return '<div class="cs-teach' + (quiet ? " quiet" : "") + '"><div class="cs-slot">' + slot + '</div><div class="cs-subs" id="subs"' + (quiet ? " hidden" : "") + '></div><div class="cs-ctl"><button class="cs-chip" id="rp">↻ Replay</button><button class="cs-chip" id="vt">Voice: ' + (S.voice ? "on" : "off") + '</button><button class="cs-chip" id="mt"' + (S.bedOk ? "" : ' style="display:none"') + '>Music: ' + (S.music ? "on" : "off") + '</button></div></div>';
}
const sentences = t => (t.match(/[^.?!]+[.?!]*\s*/g) || [t]).map(x => x.trim()).filter(Boolean);
const subHtml = t => esc(t).replace(/«([^»]+)»/g, "<i>«$1»</i>");
function setMusic(b) { if (!S.bed || !S.bedOk) return; if (b.type === "listen" || !S.music) { try { S.bed.pause(); } catch (e) { } } else { S.bed.volume = S.narrOn ? 0.06 : 0.12; S.bed.play().catch(() => { }); } }
function narrAudio(text, mood) {
  mood = mood || "calm"; const ck = mood + "|" + text;
  if (S.nAudio[ck]) return S.nAudio[ck];
  const p = (async () => { const r = await api("/api/delf/narrate", { method: "POST", body: JSON.stringify({ text, mood }) }); if (!r.ok) throw new Error(r.status); return URL.createObjectURL(await r.blob()); })();
  S.nAudio[ck] = p; p.catch(() => { delete S.nAudio[ck]; }); return p;
}
function startTeacher(b, replay) {
  setMusic(b);
  const say = S.after[b.id] || b.say, skey = S.i + (S.after[b.id] ? "a" : "");
  const subs = document.getElementById("subs"); if (!subs || !say) return;
  const showAll = () => { subs.innerHTML = '<span class="cs-sub-line">' + subHtml(say) + '</span>'; };
  const bind = () => {
    const rp = document.getElementById("rp"), vt = document.getElementById("vt"), mt = document.getElementById("mt");
    if (rp) rp.onclick = () => startTeacher(b, true);
    if (vt) vt.onclick = () => { S.voice = !S.voice; ls("saybon_voice", S.voice ? "on" : "off"); vt.textContent = "Voice: " + (S.voice ? "on" : "off"); if (S.voice) startTeacher(b, true); else { try { S.narr.pause(); } catch (e) { } S.narrOn = false; setMusic(b); showAll(); } };
    if (mt) mt.onclick = () => { S.music = !S.music; ls("saybon_music", S.music ? "on" : "off"); mt.textContent = "Music: " + (S.music ? "on" : "off"); setMusic(b); };
  };
  bind();
  if (!S.voice) { showAll(); return; }
  if (S.spoken[skey] && !replay) { showAll(); return; }
  S.spoken[skey] = true;
  const idx = S.i, sents = sentences(say), total = say.length;
  subs.innerHTML = '<span class="cs-sub-line dim">Your teacher is getting ready...</span>';
  try { S.narr.pause(); } catch (e) { }
  const mood = S.after[b.id] ? (S.checked[b.id] && S.checked[b.id].got < (b.questions || []).length ? "calm" : "happy") : "calm";
  narrAudio(say, mood).then(url => {
    if (S.i !== idx) return;
    const a = S.narr; a.src = url; S.cur = -1;
    a.ontimeupdate = () => { if (!a.duration) return; const f = a.currentTime / a.duration; let acc = 0; for (let k = 0; k < sents.length; k++) { acc += sents[k].length / total; if (f <= acc || k === sents.length - 1) { if (S.cur !== k) { S.cur = k; const el = document.getElementById("subs"); if (el) el.innerHTML = '<span class="cs-sub-line">' + subHtml(sents[k]) + '</span>'; } break; } } };
    a.onended = () => { S.narrOn = false; speaking(false); setMusic(b); };
    a.play().then(() => { S.narrOn = true; speaking(true); setMusic(b); }).catch(() => { showAll(); });
  }).catch(() => { if (S.i === idx) showAll(); });
  const nb = S.lesson.blocks[idx + 1]; if (nb && nb.say) narrAudio(nb.say, "calm").catch(() => { });
}

function show() {
  const b = S.lesson.blocks[S.i]; let h = head() + teacherHtml(b);
  h += (b.tidbit ? '<div class="cs-tip"><b>Tidbit.</b> ' + esc(b.tidbit) + '</div>' : "");
  if (b.type === "teach") {
    h += '<div class="cs-card"><div class="cs-h">' + esc(b.title) + '</div>' + (b.paras || []).map(p => '<p class="cs-p">' + esc(p) + '</p>').join("") +
      (b.points ? '<ul class="cs-ul">' + b.points.map(p => '<li>' + esc(p) + '</li>').join("") + '</ul>' : "") +
      (b.tip ? '<div class="cs-tip"><b>Tip.</b> ' + esc(b.tip) + '</div>' : "") + '</div><button class="cs-btn" id="nx">Continue</button>';
  } else if (b.type === "vocab") {
    h += '<div class="cs-card"><div class="cs-h">' + esc(b.title) + '</div>' + b.items.map(x => '<div class="cs-voc"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>').join("") + (b.note ? '<p class="cs-note">' + esc(b.note) + '</p>' : "") + '</div><button class="cs-btn" id="nx">Continue</button>';
  } else if (b.type === "listen" || b.type === "read") { h += listenHtml(b); }
  else if (b.type === "write" || b.type === "speak") { h += writeHtml(b); }
  else if (b.type === "recap") {
    h += '<div class="cs-card"><div class="cs-h">' + esc(b.title) + '</div><ul class="cs-ul">' + b.points.map(p => '<li>' + esc(p) + '</li>').join("") + '</ul></div><button class="cs-btn" id="fin">Finish lesson</button>';
  }
  root.innerHTML = h;
  const nx = document.getElementById("nx"); if (nx) nx.onclick = next;
  const fin = document.getElementById("fin"); if (fin) fin.onclick = finish;
  if (b.type === "listen" || b.type === "read") bindListen(b);
  if (b.type === "write" || b.type === "speak") bindWrite(b);
  startTeacher(b);
}

/* ---- listening block ---- */
function transcript(b) { return '<div class="cs-tr">' + b.lines.map(l => '<b>' + (l.v === "F" ? "Woman" : l.v === "H" ? "Man" : "Announcer") + '</b>' + esc(l.t)).join("") + '</div>'; }
function listenHtml(b) {
  const chk = S.checked[b.id];
  let h = '<div class="cs-card">' + (b.tag ? '<p class="cs-tag">' + esc(b.tag) + '</p>' : "") + '<div class="cs-h">' + esc(b.title) + '</div><p class="cs-p">' + esc(String(b.instr || "").replace(/\s*\([^)]*\)\s*$/, "")) + '</p>' +
    (b.type === "read" ? (b.docs || []).map(d => '<div class="cs-doc"><div class="dh">' + esc(d.title || "") + '</div>' + esc(d.body) + '</div>').join("") : '<div class="cs-play"><button class="cs-pb" id="pb" disabled>▶</button><div class="cs-wave"><i id="pw"></i></div><span class="cs-pst" id="ps">Preparing audio...</span></div>') +
    (b.transcript === "before" ? transcript(b) : "") + (b.transcript === "after" && chk ? transcript(b) : "");
  b.questions.forEach((q, qi) => {
    const a = S.answers[b.id + q.id], r = chk && chk.res[q.id];
    h += '<div class="cs-q">' + (qi + 1) + '. ' + esc(q.q) + '</div>';
    if (q.type === "fill") h += '<input class="cs-fill ' + (chk ? (r.ok ? "ok" : "bad") : "") + '" data-q="' + q.id + '" value="' + esc(a || "") + '" ' + (chk ? "disabled" : "") + ' placeholder="Your answer" autocomplete="off">';
    else q.opts.forEach((o, oi) => { let c = "cs-opt"; if (chk) { if (oi === q.ans) c += " ok"; else if (a === oi) c += " bad"; } else if (a === oi) c += " sel"; h += '<button class="' + c + '" data-q="' + q.id + '" data-o="' + oi + '"' + (chk ? " disabled" : "") + '>' + esc(o) + '</button>'; });
    if (chk) h += '<div class="cs-ex">' + (q.type === "fill" ? '<b>' + (r.ok ? "Correct. " : "The answer is " + esc(q.accepted[0]) + ". ") + '</b>' : "") + esc(q.expl) + '</div>';
  });
  if (chk) h += '<div class="cs-score">' + chk.got + ' / ' + b.questions.length + ' correct</div><button class="cs-btn" id="nx">Continue</button>';
  else h += '<button class="cs-btn" id="ck" disabled>Check my answers</button>';
  return h + '</div>';
}
function bindListen(b) {
  const chk = S.checked[b.id];
  root.querySelectorAll(".cs-opt").forEach(o => o.onclick = () => { if (chk) return; S.answers[b.id + o.dataset.q] = +o.dataset.o; root.querySelectorAll('.cs-opt[data-q="' + o.dataset.q + '"]').forEach(x => x.classList.remove("sel")); o.classList.add("sel"); ready(b); });
  root.querySelectorAll(".cs-fill").forEach(f => f.oninput = () => { S.answers[b.id + f.dataset.q] = f.value; ready(b); });
  const ck = document.getElementById("ck"); if (ck) { ready(b); ck.onclick = () => check(b); }
  const nx = document.getElementById("nx"); if (nx) nx.onclick = next;
  if (b.type === "listen") setupAudio(b);
}
function ready(b) { const ck = document.getElementById("ck"); if (!ck) return; ck.disabled = !b.questions.every(q => { const a = S.answers[b.id + q.id]; return q.type === "fill" ? String(a || "").trim() : a != null; }); }
function check(b) {
  const res = {}; let got = 0;
  b.questions.forEach(q => { const a = S.answers[b.id + q.id]; const ok = q.type === "fill" ? q.accepted.some(x => nf(x) === nf(a)) : a === q.ans; res[q.id] = { ok }; if (ok) got++; });
  S.checked[b.id] = { res, got };
  const wq = b.questions.find(q => !res[q.id].ok), rq = wq || b.questions[0];
  const optT = (q, i) => q.type === "fill" ? (q.accepted && q.accepted[0]) : q.opts[i];
  const tpl = wq ? b.sayWrong : b.sayRight;
  if (tpl) S.after[b.id] = tpl.replace(/\{pick\}/g, wq ? String(optT(wq, S.answers[b.id + wq.id]) || "nothing") : "").replace(/\{ans\}/g, String(optT(rq, rq.ans) || ""));
  show();
}

/* ---- write / speak blocks: the student answers, then sees the model answer and why it works ---- */
function writeHtml(b) {
  const chk = S.checked[b.id], a = S.answers[b.id] || "";
  let h = '<div class="cs-card">' + (b.tag ? '<p class="cs-tag">' + esc(b.tag) + '</p>' : "") + '<div class="cs-h">' + esc(b.title) + '</div><p class="cs-p">' + esc(String(b.instr || "").replace(/\s*\([^)]*\)\s*$/, "")) + '</p>' +
    (b.docs || []).map(d => '<div class="cs-doc"><div class="dh">' + esc(d.title || "") + '</div>' + esc(d.body) + '</div>').join("") +
    (b.prompt ? '<div class="cs-q">' + esc(b.prompt) + '</div>' : "");
  h += '<textarea class="cs-ta" id="wta" rows="' + (b.rows || 5) + '" placeholder="' + (b.type === "speak" ? "Say your answer out loud first. Then type what you said." : "Écrivez ici…") + '"' + (chk ? " disabled" : "") + '>' + esc(a) + '</textarea>';
  if (chk) {
    h += '<div class="cs-ex"><b>Model answer.</b> ' + esc(b.model).replace(/\n/g, "<br>") + '</div>' +
      (b.why ? '<ul class="cs-ul">' + b.why.map(p => '<li>' + esc(p) + '</li>').join("") + '</ul>' : "") +
      (b.check ? '<div class="cs-tip"><b>Check your answer.</b> ' + b.check.map(esc).join(" · ") + '</div>' : "") +
      '<button class="cs-btn" id="nx">Continue</button>';
  } else h += '<button class="cs-btn" id="wsh" disabled>Show the model answer</button>';
  return h + '</div>';
}
function bindWrite(b) {
  const chk = S.checked[b.id], ta = document.getElementById("wta"), bt = document.getElementById("wsh");
  if (ta && !chk) ta.oninput = () => { S.answers[b.id] = ta.value; bt.disabled = ta.value.trim().length < (b.min || 3); };
  if (bt) { bt.disabled = !(S.answers[b.id] || "").trim(); bt.onclick = () => { S.checked[b.id] = { shown: true }; if (b.sayAfter) S.after[b.id] = b.sayAfter; show(); }; }
  const nx = document.getElementById("nx"); if (nx) nx.onclick = next;
}

/* ---- audio: fetched ahead and played from a blob so it also works on iPhone ---- */
function stopAudio() { if (S.el) { try { S.el.pause(); } catch (e) { } S.el = null; } }
function fetchAudio(b, force) {
  let a = S.audio[b.id]; if (a && !force) return a; a = S.audio[b.id] = { state: "loading", url: null };
  a.p = (async () => { const r = await api("/api/delf/tts-lines", { method: "POST", body: JSON.stringify({ lines: b.lines, level }) }); if (!r.ok) throw new Error(r.status); a.url = URL.createObjectURL(await r.blob()); a.state = "ready"; })().catch(() => { a.state = "error"; });
  return a;
}
function setupAudio(b) {
  const a = fetchAudio(b); const pb = document.getElementById("pb"), ps = document.getElementById("ps"), pw = document.getElementById("pw");
  const paint = () => { if (!document.getElementById("pb")) return; if (a.state === "loading") { pb.disabled = true; ps.textContent = "Preparing audio..."; } else if (a.state === "error") { pb.disabled = false; pb.textContent = "↻"; ps.textContent = "Tap to retry"; } else { pb.disabled = false; pb.textContent = S.el ? "❚❚" : "▶"; ps.textContent = S.el ? "Playing" : "Tap to play"; } };
  paint(); a.p.then(paint);
  pb.onclick = () => {
    if (a.state === "error") { fetchAudio(b, true).p.then(() => setupAudio(b)); setupAudio(b); return; }
    if (a.state !== "ready") return;
    try { S.narr.pause(); } catch (e) { } S.narrOn = false;
    if (S.el) { stopAudio(); pw.style.width = "0"; paint(); return; }
    const au = new Audio(a.url); S.el = au;
    au.ontimeupdate = () => { if (au.duration) pw.style.width = Math.round(au.currentTime / au.duration * 100) + "%"; };
    au.onended = () => { S.el = null; pw.style.width = "100%"; paint(); ps.textContent = "Tap to replay"; };
    au.onerror = () => { S.el = null; paint(); };
    au.play().then(paint).catch(() => { S.el = null; paint(); });
  };
}

async function finish() {
  const b = document.getElementById("fin"); b.disabled = true; b.textContent = "Saving...";
  try { const r = await api("/api/delf/journey/lesson", { method: "POST", body: JSON.stringify({ level, step: id }) }); if (!r.ok) throw 0; location.href = back; }
  catch (e) { b.disabled = false; b.textContent = "Could not save. Tap to try again"; }
}

onAuthStateChanged(auth, u => { if (!u || (u.isAnonymous && !u.email)) { root.innerHTML = '<p class="cs-msg">Please log in to continue your lesson.</p><button class="cs-btn" onclick="location.href=\'/auth/login.html\'">Log In</button>'; return; } start(u); });
