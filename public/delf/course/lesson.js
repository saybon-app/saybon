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
const S = { dv: {}, dp: {}, lesson: null, i: 0, user: null, answers: {}, checked: {}, audio: {}, spoken: {}, after: {}, afterSegs: {}, nAudio: {}, narr: null, bed: null, bedOk: true, narrOn: false, cur: -1 };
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
  try { const rr = await fetch("/delf/course/audio/ready.json?t=" + Date.now()); const rj = rr.ok ? await rr.json() : {}; S.ready = new Set(rj[VOICE_DIR] || []); } catch (e) { S.ready = new Set(); }
  try { const kk = await (await fetch("/delf/course/audio/lesson-keys.json?v=1")).json(); const need = kk[id] || []; if (need.some(k => !S.ready.has(k))) return fail("This lesson is still being recorded. It will open as soon as your teacher's voice is ready."); } catch (e) { return fail("This lesson is still being recorded. It will open as soon as your teacher's voice is ready."); }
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
const MIC = '<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round"><rect x="22" y="7" width="20" height="31" rx="10" fill="currentColor"/><path d="M22 17h20M22 22h20M22 27h20M22 32h20" stroke="#1c1612" stroke-opacity=".38" stroke-width="2"/><path d="M14 30a18 18 0 0 0 36 0" stroke="currentColor" stroke-width="3.2"/><path d="M32 48v8M23 56h18" stroke="currentColor" stroke-width="3.2"/></svg>';
function micHtml(big) { return '<div class="cs-mic' + (big ? " big" : "") + '"><span class="ring"></span><span class="ring2"></span>' + MIC + '</div>'; }
function speaking(on) { document.querySelectorAll(".cs-mic").forEach(e => e.classList.toggle("speaking", !!on)); }
function intro() {
  try { S.narr = new Audio(); } catch (e) { }
  try { S.bed = new Audio(MUSIC); S.bed.loop = true; S.bed.volume = 0.05; try { const t0 = parseFloat(sessionStorage.getItem("delf_bed_t") || "0"); S.bed.addEventListener("loadedmetadata", () => { if (t0 && t0 < S.bed.duration) S.bed.currentTime = t0; }); sessionStorage.setItem("delf_bed_on", S.music ? "1" : "0"); setInterval(() => { try { sessionStorage.setItem("delf_bed_t", String(S.bed.currentTime || 0)); } catch (e) { } }, 2000); } catch (e) { } S.bed.onerror = () => { S.bedOk = false; }; } catch (e) { S.bedOk = false; }
  if (!S.voice) { show(); return; }
  welcome();
}
/* spoken welcome: starts by itself, staged lines, no subtitles, music very low underneath; if the browser blocks sound, one click starts the teacher */
let CLIPS = null;
async function loadClips() { if (CLIPS !== null) return CLIPS; try { const r = await fetch("/delf/course/audio/clips.json?v=1"); CLIPS = r.ok ? await r.json() : false; } catch (e) { CLIPS = false; } return CLIPS; }
const clipUrl = (key, text) => narrAudio(text);
async function welcome() {
  const L = S.lesson, C = await loadClips(), tn = L.remedial ? (L.n % 4) + 1 : ((L.n || 1) - 1) % 4 + 1;
  const keys = L.remedial ? ["w-extra", "t-" + skill + "-" + tn, "c-" + skill] : [level === "f0" ? "w-f" + (L.n || 1) : "w-" + (L.n || 1), "f-" + skill, "t-" + skill + "-" + tn, "c-" + skill];
  const lines = C && C.clips ? keys.filter(k => C.clips[k]).map(k => [C.clips[k].mood, C.clips[k].text, k]) : [["happy", "Hi, and welcome to your DELF exam prep lesson!", "x"], ["calm", S.tip || "Let's begin.", "y"]];
  const ttl = L.remedial ? "Extra practice" : (level === "f0" ? "Foundations lesson " : "Exam prep lesson ") + L.n;
  root.innerHTML = '<section class="cs-wel"><p class="cs-eyebrow">' + (level === "f0" ? "Foundations" : "DELF") + (L.remedial ? "" : " · Lesson " + L.n) + '</p><h1 class="cs-wtitle">' + esc(ttl) + '</h1><i class="cs-rule"></i><p class="cs-wsub">' + esc(S.data.skillName) + '</p><p class="cs-whint">Listen, and answer as you go</p><p class="cs-whint2">headphones work best</p>' +
    micHtml(true) + '<button class="cs-btn cs-lt" id="lt" hidden>Click to listen to your teacher</button><button class="cs-skip" id="sk">Skip <span>»</span></button></section>';
  let done = false, k = 0;
  const go = () => { if (done) return; done = true; speaking(false); try { S.narr.pause(); } catch (e) { } S.narrOn = false; if (S.bed) S.bed.volume = 0.06; show(); };
  document.getElementById("sk").onclick = go;
  const lt = document.getElementById("lt");
  const urls = lines.map(l => clipUrl(l[2], l[1], l[0]));
  urls.forEach(u => u.catch(() => { }));
  const bed = () => { try { if (S.music && S.bed && S.bedOk) { S.bed.volume = 0.04; S.bed.play().catch(() => { }); } } catch (e) { } };
  const play = () => {
    if (done) return; if (k >= lines.length) { speaking(false); setTimeout(go, 600); return; }
    urls[k].then(url => {
      if (done) return; const a = S.narr; a.src = url;
      a.onended = () => { k++; speaking(false); setTimeout(play, 450); };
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
function setMusic(b) { if (!S.bed || !S.bedOk) return; if ((b.type === "listen" && !S.after[b.id]) || !S.music) { try { S.bed.pause(); } catch (e) { } } else { S.bed.volume = S.narrOn ? 0.04 : 0.06; S.bed.play().catch(() => { }); } }
const norm = t => String(t).replace(/«\s*/g, "").replace(/\s*»/g, "").replace(/\s+([.,;:!?])/g, "$1").replace(/\s+/g, " ").trim();
function clipKey(t) { t = norm(t); let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, "0"); }
const VOICE_DIR = level && (level.charAt(0) === "p" || level.charAt(0) === "j") ? "mira" : "eryn";
function narrAudio(text) {                                   // every teacher line is a pre-recorded clip; a missing clip means silence, the subtitles carry on
  const ck = norm(text); if (S.nAudio[ck]) return S.nAudio[ck];
  const p = (async () => { const r = await fetch("/delf/course/audio/" + VOICE_DIR + "/" + clipKey(text) + ".mp3"); if (!r.ok || !/audio|octet/i.test(r.headers.get("content-type") || "")) throw new Error("no clip"); return URL.createObjectURL(await r.blob()); })();
  S.nAudio[ck] = p; p.catch(() => { }); return p;
}
/* Several versions of the same reaction, so it never sounds the same twice. The question-specific teaching stays in the middle. */
const R_OPEN = ["Ah, yes! That's the one.", "Mm-hm, that's right. Nicely done.", "Well done, that's the right answer.", "Oh, lovely, you got it.", "Yes, exactly. That's it.", "Good, that's correct."];
const W_OPEN = ["Hmm, not quite, and that's perfectly fine. This is exactly why we practise.", "Ah, not this one. Don't worry, let's look at it together.", "Mm, that's not it, and that's okay. That's how we learn.", "Hmm, not quite. Don't worry, it happens to everyone.", "That's not it, and that's fine. Let's see what happened.", "Not this one. Let's work out why, together."];
function reactSegs(tpl, ok, ans, ex, noOpen) {
  const ss = sentences(tpl); let open = false, hadAns = false; const ex2 = [];
  ss.forEach((x, i) => {
    if (i === 0 && /^(Yes|Not quite)\.$/.test(x)) { open = true; return; }
    if (/\{pick\}|^Well done\.|^You chose \{ans\}|That (is not|isn't) the one|^But let(?: us|'s) make sure you know why|^This is exactly why we are here/.test(x)) { open = true; return; }
    if (/^The right answer is \{ans\}/.test(x)) { hadAns = true; return; }
    ex2.push(x);
  });
  const segs = [], pool = ok ? R_OPEN : W_OPEN;
  const avail = ex != null ? pool : pool.filter(t => S.ready && S.ready.has(clipKey(t)));
  if (open && !noOpen && avail.length) segs.push(ex != null ? avail[ex % avail.length] : avail[Math.floor(Math.random() * avail.length)]);
  if (!ok && hadAns && ans) segs.push("The right answer is " + ans + ".");
  if (ex2.length) segs.push(ex2.join(" ").replace(/\{ans\}/g, ans || ""));
  return segs.length ? segs : [tpl.replace(/\{ans\}/g, ans || "").replace(/\{pick\}/g, "")];
}
const FIXED = ["Yes, that's it. Well heard.", "That's okay. Look at what it says on the screen, and read it with me. Let's keep going.", "Not quite, and that's fine. Let me slow that down for you.", "Once more, even slower. Listen carefully.", "Yes, that's the sentence. Notice how it answers exactly what the question asked.", "Not that one, and that's fine. Look near the part that's glowing.", "It's this one. Read it slowly, and see how it matches the question. Then we'll go on.", "Lovely, you had that.", "That's okay. Now you know exactly what to add next time."];
window.__enum = function (L, forKeys) {                              // used by the recorder to list every line the teacher can say in a lesson
  S.lesson = L; const out = new Set(), add = t => { if (t && norm(t)) out.add(norm(t)); };
  const optT = (q, i) => q.type === "fill" ? (q.accepted && q.accepted[0]) : q.opts[i];
  L.blocks.forEach(b => {
    if (forKeys && b.type === "teach" && /x$/.test(b.id || "")) return;
    if (b.type === "dive") { diveSteps(b).forEach(st => add(st.say)); return; }
    add(b.say); add(b.sayAfter);
    if (b.questions && b.questions.length) {
      if (b.sayRight) reactSegs(b.sayRight, true, String(optT(b.questions[0], b.questions[0].ans) || ""), 0, !!forKeys).forEach(add);
      if (b.sayWrong) b.questions.forEach(q => reactSegs(b.sayWrong, false, String(optT(q, q.ans) || ""), 0, !!forKeys).forEach(add));
    }
  });
  return [...out];
};
window.__key = clipKey;
window.__pools = () => R_OPEN.concat(W_OPEN, FIXED);
function startTeacher(b, replay) {
  setMusic(b);
  const say = S.after[b.id] || b.say, skey = (b.skey || S.i) + (S.after[b.id] ? "a" : "");
  const subs = document.getElementById("subs"); if (!subs || !say) return;
  const showAll = () => { subs.hidden = false; subs.innerHTML = '<span class="cs-sub-line dim">' + (S.voice ? "Your teacher's voice isn't available right now. Press replay to try again." : "The voice is off. Turn it on to hear your teacher.") + '</span>'; };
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
  subs.innerHTML = "";
  try { S.narr.pause(); } catch (e) { }
  const mood = S.after[b.id] ? (S.checked[b.id] && S.checked[b.id].got < (b.questions || []).length ? "calm" : "happy") : "calm";
  const segs = (S.after[b.id] && S.afterSegs[b.id]) || [say]; let k = 0;
  const playSeg = () => {
    if (S.i !== idx) return; if (k >= segs.length) { S.narrOn = false; speaking(false); setMusic(b); return; }
    const seg = segs[k], ss2 = sentences(seg), tot = seg.length || 1;
    narrAudio(seg).then(url => {
      if (S.i !== idx) return; const a = S.narr; a.src = url; S.cur = -1;
      if (k + 1 < segs.length) narrAudio(segs[k + 1]).catch(() => { });
      a.ontimeupdate = null;
      a.onended = () => { k++; playSeg(); };
      a.play().then(() => { S.narrOn = true; speaking(true); setMusic(b); }).catch(() => { showAll(); });
    }).catch(() => { if (S.i === idx) showAll(); });
  };
  playSeg();
  const nb = S.lesson.blocks[idx + 1]; if (nb && nb.say) narrAudio(nb.say).catch(() => { });
}

function show() {
  const rb = S.lesson.blocks[S.i]; let b = rb;
  if (rb.type === "dive") { rb._st = rb._st || diveSteps(rb); const stp = rb._st[S.dv[rb.id] || 0]; b = Object.assign({}, rb, { say: stp.say, skey: rb.id + "#" + (S.dv[rb.id] || 0) + "#" + (S.dp[rb.id] || 0), _real: rb }); }
  let h = head() + teacherHtml(b);
  h += (b.tidbit ? '<div class="cs-tip"><b>Tidbit.</b> ' + esc(b.tidbit) + '</div>' : "");
  if (b.type === "teach") {
    h += '<div class="cs-card"><div class="cs-h">' + esc(b.title) + '</div>' + (b.paras || []).map(p => '<p class="cs-p">' + esc(p) + '</p>').join("") +
      (b.points ? '<ul class="cs-ul">' + b.points.map(p => '<li>' + esc(p) + '</li>').join("") + '</ul>' : "") +
      (b.tip ? '<div class="cs-tip"><b>Tip.</b> ' + esc(b.tip) + '</div>' : "") + '</div><button class="cs-btn" id="nx">Continue</button>';
  } else if (b.type === "vocab") {
    h += '<div class="cs-card"><div class="cs-h">' + esc(b.title) + '</div>' + b.items.map(x => '<div class="cs-voc"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>').join("") + (b.note ? '<p class="cs-note">' + esc(b.note) + '</p>' : "") + '</div><button class="cs-btn" id="nx">Continue</button>';
  } else if (b.type === "listen" || b.type === "read") { h += listenHtml(b); }
  else if (b.type === "write" || b.type === "speak") { h += writeHtml(b); }
  else if (b.type === "dive") { h += diveHtml(rb); }
  else if (b.type === "recap") {
    h += '<div class="cs-card"><div class="cs-h">' + esc(b.title) + '</div><ul class="cs-ul">' + b.points.map(p => '<li>' + esc(p) + '</li>').join("") + '</ul></div><button class="cs-btn" id="fin">Finish lesson</button>';
  }
  root.innerHTML = h;
  const nx = document.getElementById("nx"); if (nx) nx.onclick = next;
  const fin = document.getElementById("fin"); if (fin) fin.onclick = finish;
  if (b.type === "listen" || b.type === "read") bindListen(b);
  if (b.type === "write" || b.type === "speak") bindWrite(b);
  if (b.type === "dive") bindDive(rb);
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
  if (tpl) { const sg = reactSegs(tpl, !wq, String(optT(rq, rq.ans) || "")); S.afterSegs[b.id] = sg; S.after[b.id] = sg.join(" "); }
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


/* ---- the dive: after the student has answered, the teacher takes over and breaks the question down, one slide at a time ---- */
const STOP = new Set("les des une aux pour dans avec sur est sont que qui pas plus vous nous elle ils elles son ses mon mes ton tes".split(" "));
const toks = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").split(" ").filter(w => w.length > 2 && !STOP.has(w));
function clueTokens(src) { const q = src.questions[0]; return new Set(toks((q.opts && q.opts[q.ans] || "") + " " + (q.expl || "") + " " + (String(q.expl || "").match(/«[^»]+»/g) || []).join(" "))); }
function scoreOf(text, set) { let n = 0; toks(text).forEach(w => { if (set.has(w)) n++; }); return n; }
const AIMS = ["Number", "Time", "Place", "Reason", "Person"];
function aimOf(q) { const t = q.toLowerCase(); if (/combien|prix|coûte|euros|€/.test(t)) return 0; if (/quand|quel jour|heure|date/.test(t)) return 1; if (/où|lieu|endroit/.test(t)) return 2; if (/pourquoi|raison|parce/.test(t)) return 3; if (/qui|métier|profession/.test(t)) return 4; return -1; }
const splitSent = t => String(t || "").split(/\n+/).flatMap(p => p.split(/(?<=[.!?])\s+/)).map(x => x.trim()).filter(Boolean);
const shuf = (a, seed) => { a = a.slice(); let x = seed; for (let i = a.length - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lineCache = {};
function lineUrl(line, slow) {
  const k = line.v + "|" + line.t + "|" + slow;
  if (!lineCache[k]) lineCache[k] = (async () => { const r = await api("/api/delf/tts-lines", { method: "POST", body: JSON.stringify({ lines: [line], level, slow }) }); if (!r.ok) throw new Error(r.status); return URL.createObjectURL(await r.blob()); })();
  return lineCache[k];
}
function playUrl(url, done) { stopAudio(); try { S.narr.pause(); } catch (e) { } S.narrOn = false; speaking(false); const au = new Audio(url); S.el = au; au.onended = () => { S.el = null; if (done) done(); }; au.onerror = () => { S.el = null; if (done) done(); }; au.play().catch(() => { S.el = null; if (done) done(); }); }
function sayNow(text, mood, done) {
  if (!S.voice) { if (done) done(); return; }
  stopAudio(); const idx = S.i;
  narrAudio(text, mood || "calm").then(url => { if (S.i !== idx) return; const a = S.narr; a.src = url; a.onended = () => { S.narrOn = false; speaking(false); if (done) done(); }; a.play().then(() => { S.narrOn = true; speaking(true); }).catch(() => { if (done) done(); }); }).catch(() => { if (done) done(); });
}
function diveSteps(b) {
  const src = S.lesson.blocks.find(x => x.id === b.src); if (!src) return [];
  const q = src.questions && src.questions[0], aim = q ? aimOf(q.q) : -1, set = q ? clueTokens(src) : new Set(), st = [];
  const aimTxt = aim >= 0 ? "Here, it is asking for a " + AIMS[aim].toLowerCase() + "." : "Here, it wants one precise piece of information.";
  if (b.kind === "co") {
    st.push({ t: "intro", say: "All right, let's dive into this question. For DELF listening questions, there are a few things to know. First, ask yourself what the question is really looking for: a number, a time, a place, a reason, or a person. " + aimTxt + " Second, listen for exactly that, and let the rest go by. We'll break it down together. Ready?", aim });
    st.push({ t: "replay", say: "Let's listen again. I'm playing it at the real speed, because that's what the exam will do. Listen closely. It really helps to close your eyes. Press play when you're ready.", lines: src.lines });
    const real = src.lines.filter(l => l.v !== "N" && l.t.length > 12), sc = real.map((l, i) => [scoreOf(l.t, set), i]).sort((a, c) => c[0] - a[0] || a[1] - c[1]).slice(0, 3).map(x => x[1]).sort((a, c) => a - c);
    const pool = []; S.lesson.blocks.forEach(x => { if (x.type === "listen" && x.id !== src.id) x.lines.forEach(l => { if (l.v !== "N" && l.t.length > 12) pool.push(l.t); }); });
    const parts = sc.map((i, k) => { const l = real[i], others = real.filter((_, j) => j !== i).map(x => x.t).concat(pool).filter(t => t !== l.t); const ds = shuf(others, k + 7).slice(0, 2); return { line: l, opts: shuf([l.t].concat(ds), k + 3), ans: l.t }; }).filter(p => p.opts.length >= 2);
    if (parts.length) st.push({ t: "parts", say: "Now let's cut it into pieces, and I'll play one part at a time. Tell me what you hear.", parts });
    st.push({ t: "wrap", say: "There. That's how you stop a fast sentence from running away from you: you cut it into pieces. Next time, look for the clue first, and the rest will follow. You're doing really well." });
  } else if (b.kind === "ce") {
    st.push({ t: "intro", say: "All right, let's dive into this question. For DELF reading questions, there are a few things to know. First, look at what kind of text it is, and who is writing to whom, because that tells you what to expect. Second, read the question again, and name what it wants. " + aimTxt + " Then we'll find it together.", aim });
    const sents = []; (src.docs || []).forEach((d, di) => splitSent(d.body).forEach(x => sents.push({ d: di, t: x })));
    const sc = sents.map((x, i) => [scoreOf(x.t, set), i]).sort((a, c) => c[0] - a[0] || a[1] - c[1])[0];
    if (sents.length > 1 && sc && sc[0] > 0) st.push({ t: "find", say: "Now it's your turn to hunt. Tap the part of the text that holds the answer.", sents, target: sc[1] });
    st.push({ t: "wrap", say: "That's the routine. First, what kind of text. Second, what does the question want. Third, find the one sentence that holds it, and read that sentence slowly. Next time you'll spot it yourself." });
  } else if (b.kind === "pe") {
    st.push({ t: "intro", say: "All right, let's dive into this task. For DELF writing, the examiners look at a few things. Did you do the task? Is it the right type of text? Is it clear and in order? And is your French correct and polite? Let's check yours, piece by piece." });
    const parts = splitSent(src.model); const roles = ["The opening. A greeting, and your reason for writing.", "A task point. One thing the task asked you to say.", "Linking and detail. A small word like « et », « mais » or « parce que ».", "The closing. A polite goodbye."];
    const ps = parts.length > 4 ? [parts[0], parts[1], parts[Math.floor(parts.length / 2)], parts[parts.length - 1]] : parts;
    st.push({ t: "check", say: "Look at the model one piece at a time. Tell me honestly whether your own text had something like it.", parts: ps.map((x, i) => ({ text: x, role: i === 0 ? roles[0] : i === ps.length - 1 ? roles[3] : roles[1 + (i % 2)] })) });
    st.push({ t: "rewrite", say: "Now, take the part that was weakest in your text and rewrite it, using what you've just seen. Take your time. There's no wrong way to try." });
    st.push({ t: "wrap", say: "That's it. Next time, you can check your own text like this before you finish. You're doing great." });
  } else {
    st.push({ t: "intro", say: "All right, let's dive into this one. In the speaking exam, the examiner is listening for three things. Did you answer the question? Did you give a reason? And did you add a little detail? Let's build yours, piece by piece." });
    const real = String(src.model || "").indexOf("…") < 0 && String(src.model || "").indexOf("For example") < 0;
    const parts = real ? splitSent(src.model).slice(0, 4) : [];
    if (parts.length) st.push({ t: "repeat", say: "Now we'll build it together. Listen to each piece, then say it out loud after me, as if you were talking to the examiner.", parts });
    st.push({ t: "yours", say: "Now it's yours. Say your own answer out loud, with the three pieces: the answer, a reason, and a detail. Take a breath, and speak slowly. Press continue when you've said it." });
    st.push({ t: "wrap", say: "Lovely. That's the shape of a good answer, and you can use it every time. Keep going." });
  }
  return st;
}
function diveHtml(b) {
  const st = b._st || (b._st = diveSteps(b)), k = S.dv[b.id] || 0, s = st[k], bar = '<div class="cs-note" style="text-align:center">' + (k + 1) + ' / ' + st.length + '</div>';
  let h = '<div class="cs-card"><div class="cs-h">Let\'s dive in</div>';
  if (s.t === "intro") h += '<p class="cs-p">What is this question looking for?</p><div class="cs-aims">' + AIMS.map((a, i) => '<span class="cs-aim' + (i === s.aim ? " on" : "") + '">' + a + '</span>').join("") + '</div>';
  else if (s.t === "replay") h += '<p class="cs-p">Listen again, at real speed.</p><div class="cs-play"><button class="cs-pb" id="dpb">▶</button><div class="cs-wave"><i id="dpw"></i></div><span class="cs-pst" id="dps">Tap to play</span></div>';
  else if (s.t === "parts") { const p = s.parts[S.dp[b.id] || 0]; h += '<p class="cs-p">Part ' + ((S.dp[b.id] || 0) + 1) + ' of ' + s.parts.length + '. What did you hear?</p><div class="cs-play"><button class="cs-pb" id="dpb">▶</button><div class="cs-wave"><i id="dpw"></i></div><span class="cs-pst" id="dps">Tap to play</span></div><div id="dopts">' + p.opts.map((o, i) => '<button class="cs-opt" data-i="' + i + '">' + esc(o) + '</button>').join("") + '</div><div class="cs-ex" id="dfb" hidden></div>'; }
  else if (s.t === "find") h += '<p class="cs-p">Tap the sentence that holds the answer.</p><div class="cs-doc">' + (b._docs || (b._docs = S.lesson.blocks.find(x => x.id === b.src).docs)).map((d, di) => '<div class="dh">' + esc(d.title || "") + '</div>' + s.sents.map((x, i) => x.d === di ? '<span class="cs-sn" data-k="' + i + '">' + esc(x.t) + ' </span>' : "").join("")).join("") + '</div><div class="cs-ex" id="dfb" hidden></div>';
  else if (s.t === "check") { const p = s.parts[S.dp[b.id] || 0]; h += '<p class="cs-p">Piece ' + ((S.dp[b.id] || 0) + 1) + ' of ' + s.parts.length + '</p><div class="cs-doc">' + esc(p.text) + '</div><p class="cs-note">' + esc(p.role) + '</p><button class="cs-opt" data-y="1">Yes, I had something like that</button><button class="cs-opt" data-y="0">Not really</button><div class="cs-ex" id="dfb" hidden></div>'; }
  else if (s.t === "rewrite") h += '<p class="cs-p">Rewrite your weakest part here.</p><textarea class="cs-ta" rows="4" placeholder="Your new version"></textarea>';
  else if (s.t === "repeat") { const p = s.parts[S.dp[b.id] || 0]; h += '<p class="cs-p">Piece ' + ((S.dp[b.id] || 0) + 1) + ' of ' + s.parts.length + '. Listen, then say it out loud.</p><div class="cs-doc">' + esc(p) + '</div><button class="cs-btn ghost" id="dpl">▶ Listen</button><button class="cs-btn" id="ddn">I said it</button>'; }
  else if (s.t === "yours") h += '<p class="cs-p">Say your own answer out loud now.</p>';
  else h += '<p class="cs-p">Well done for staying with it.</p>';
  const inner = s.t === "parts" || s.t === "find" || s.t === "check" || s.t === "repeat";
  h += (inner ? "" : '<button class="cs-btn" id="dnx">Continue</button>') + bar + '</div>';
  return h;
}
function bindDive(b) {
  const st = b._st, k = S.dv[b.id] || 0, s = st[k];
  const adv = () => { if (k + 1 < st.length) { S.dv[b.id] = k + 1; S.dp[b.id] = 0; show(); } else next(); };
  const dn = document.getElementById("dnx"); if (dn) dn.onclick = () => { stopAudio(); adv(); };
  const sub = () => { };    // no on-screen transcripts of what the teacher says
  if (s.t === "replay") {
    const pb = document.getElementById("dpb"), ps = document.getElementById("dps");
    const rp = fetchAudio({ id: b.src, lines: s.lines }); rp.p.then(() => { if (rp.state === "error") ps.textContent = "Tap to retry"; });
    pb.onclick = () => { if (rp.state !== "ready") return; if (S.el) { stopAudio(); pb.textContent = "▶"; return; } pb.textContent = "❚❚"; ps.textContent = "Playing"; playUrl(rp.url, () => { pb.textContent = "▶"; ps.textContent = "Tap to replay"; }); };
  } else if (s.t === "parts") {
    const pi = S.dp[b.id] || 0, p = s.parts[pi], pb = document.getElementById("dpb"), ps = document.getElementById("dps"); let slow = 0, tries = 0;
    const play = () => { lineUrl(p.line, slow).then(u => { pb.textContent = "❚❚"; ps.textContent = slow ? "Slower" : "Playing"; playUrl(u, () => { pb.textContent = "▶"; ps.textContent = "Tap to replay"; }); }).catch(() => { ps.textContent = "Audio unavailable"; }); };
    pb.onclick = () => { if (S.el) { stopAudio(); pb.textContent = "▶"; } else play(); };
    lineUrl(p.line, 0).catch(() => { }); setTimeout(play, S.voice ? 3500 : 300);
    document.querySelectorAll("#dopts .cs-opt").forEach(o => o.onclick = () => {
      const v = p.opts[+o.dataset.i]; stopAudio();
      const nxt = () => { if (pi + 1 < s.parts.length) { S.dp[b.id] = pi + 1; show(); } else adv(); };
      if (v === p.ans) { o.classList.add("ok"); document.querySelectorAll("#dopts .cs-opt").forEach(x => x.disabled = true); sub("Yes, that's it."); sayNow("Yes, that's it. Well heard.", "happy", () => setTimeout(nxt, 700)); return; }
      tries++; o.classList.add("bad"); o.disabled = true;
      if (tries >= 3 || tries >= p.opts.length - 1) { document.querySelectorAll("#dopts .cs-opt").forEach(x => { x.disabled = true; if (p.opts[+x.dataset.i] === p.ans) x.classList.add("ok"); }); sub("It says: " + p.ans); sayNow("That's okay. Look at what it says on the screen, and read it with me. Let's keep going.", "calm", () => setTimeout(nxt, 900)); return; }
      slow = tries; sub(tries === 1 ? "Not quite. Let me slow it down." : "Once more, even slower."); sayNow(tries === 1 ? "Not quite, and that's fine. Let me slow that down for you." : "Once more, even slower. Listen carefully.", "calm", () => play());
    });
  } else if (s.t === "find") {
    let miss = 0; const sp = document.querySelectorAll(".cs-sn");
    sp.forEach(e => e.onclick = () => {
      if (+e.dataset.k === s.target) { sp.forEach(x => x.classList.remove("hint")); e.classList.add("ok"); sub("That's the one."); sayNow("Yes, that's the sentence. Notice how it answers exactly what the question asked.", "happy", () => setTimeout(adv, 900)); return; }
      miss++; e.classList.add("bad");
      if (miss === 1) { sp[s.target].classList.add("hint"); sub("Not that one. Look near the glowing part."); sayNow("Not that one, and that's fine. Look near the part that's glowing.", "calm"); }
      else { sp[s.target].classList.add("ok"); sub("It's this one."); sayNow("It's this one. Read it slowly, and see how it matches the question. Then we'll go on.", "calm", () => setTimeout(adv, 900)); }
    });
  } else if (s.t === "check") {
    const pi = S.dp[b.id] || 0;
    document.querySelectorAll(".cs-opt[data-y]").forEach(o => o.onclick = () => {
      document.querySelectorAll(".cs-opt[data-y]").forEach(x => x.disabled = true); const yes = o.dataset.y === "1";
      sub(yes ? "Lovely." : "That's okay. Now you know what to add."); let moved = false; const nxt = () => { if (moved) return; moved = true; setTimeout(() => { if (pi + 1 < s.parts.length) { S.dp[b.id] = pi + 1; show(); } else adv(); }, 700); }; setTimeout(nxt, 9000); sayNow(yes ? "Lovely, you had that." : "That's okay. Now you know exactly what to add next time.", yes ? "happy" : "calm", nxt);
    });
  } else if (s.t === "repeat") {
    const pi = S.dp[b.id] || 0, p = s.parts[pi];
    document.getElementById("dpl").onclick = () => lineUrl({ v: "F", t: p }, 0).then(u => playUrl(u)).catch(() => { });
    document.getElementById("ddn").onclick = () => { stopAudio(); if (pi + 1 < s.parts.length) { S.dp[b.id] = pi + 1; show(); } else adv(); };
  }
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
