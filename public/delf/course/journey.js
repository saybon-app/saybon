import { auth } from "/js/firebase-core.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
const API = "https://saybonapp-server.onrender.com";
const root = document.getElementById("root");
const level = (new URLSearchParams(location.search).get("l") || "").toLowerCase();
const SK = { co: ["Listening", "Compréhension de l'oral"], ce: ["Reading", "Compréhension des écrits"], pe: ["Writing", "Production écrite"], po: ["Speaking", "Production orale"] };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12 10 17 19 7"/></svg>';
const NAMES = { a1: "DELF A1", a2: "DELF A2", b1: "DELF B1", b2: "DELF B2", c1: "DELF C1", pa11: "DELF Prim A1.1", pa1: "DELF Prim A1", pa2: "DELF Prim A2", ja1: "DELF Junior A1", ja2: "DELF Junior A2", jb1: "DELF Junior B1", jb2: "DELF Junior B2", f0: "Foundations" };
const FAMILY = { a1: "DELF Tout Public", a2: "DELF Tout Public", b1: "DELF Tout Public", b2: "DELF Tout Public", c1: "DELF Tout Public", f0: "Preparatory track" };
const ORDER = ["a1", "a2", "b1", "b2", "c1"];
let user = null, steps = [], content = {}, advice = null;
const chooseUrl = level.charAt(0) === "p" ? "/delf/les-petits/prim/" : level.charAt(0) === "j" ? "/delf/les-petits/junior/" : "/delf/tout-public/";
const lbl = l => (NAMES[l] || l.toUpperCase()).replace("DELF ", "");
function adviceHtml() {
  if (level === "f0") return '<div class="cs-card cs-rem">These are your preparatory lessons: basic sentences, the present tense and a little past tense. They are built like the mock exams, but gentler. When you finish, take the Foundations test at the bottom. A good mark means you are ready for DELF A1.</div>';
  if (!advice || ORDER.indexOf(level) < 0) return "";
  const rec = advice.recommended; if (!rec) return "";
  if (advice.foundations && level !== "f0") return '<div class="cs-card cs-rem">To prepare for even A1, you need a certain level of French already. From your placement result, we do not think you are there yet, and we want to be honest with you about that. We strongly recommend the <b>Foundations</b> track first. When you finish it, retake the placement test, and if you have reached the level, you move on to A1. You are free to continue with ' + lbl(level) + ' anyway, but it will be very hard, and it will not be the best use of your time.<button class="cs-btn ghost" onclick="location.href=\'/delf/journey.html?l=f0\'">Open Foundations</button></div>';
  if (ORDER.indexOf(level) > ORDER.indexOf(rec)) return '<div class="cs-card cs-rem">Your placement result recommends <b>' + lbl(rec) + '</b>. You are welcome to prepare for ' + lbl(level) + ', but you will need to study a lot, it will take time, and how quickly you get there depends on how regularly you work.</div>';
  return "";
}

function toast(t) { const e = document.createElement("div"); e.className = "cs-toast"; e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 2600); }
async function api(path, opt) { const t = await user.getIdToken(); return fetch(API + path, Object.assign({ headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" } }, opt || {})); }
async function loadContent() { await Promise.all(Object.keys(SK).map(async sk => { try { const r = await fetch("/delf/course/data/" + level + "-" + sk + ".json?v=2"); if (r.ok) { const d = await r.json(); content[sk] = {}; (d.lessons || []).forEach(l => { content[sk][l.id] = l; }); } } catch (e) { } })); }
let READY = null, KEYS = {};
async function loadReady() { try { const r = await fetch("/delf/course/audio/ready.json?t=" + Date.now()); const j = r.ok ? await r.json() : {}; READY = new Set(j[level.charAt(0) === "p" || level.charAt(0) === "j" ? "mira" : "eryn"] || []); KEYS = await (await fetch("/delf/course/audio/lesson-keys.json?v=1")).json(); } catch (e) { READY = new Set(); } }
const voiced = s => READY && (KEYS[s.id] || []).every(k => READY.has(k)) && (s.id in KEYS);
const has = s => s.kind === "lesson" || s.kind === "remedial" ? !!(content[s.skill] && content[s.skill][s.id]) && voiced(s) : true;
function hrefFor(s) {
  if (s.kind === "lesson" || s.kind === "remedial") return "/delf/lesson.html?id=" + s.id;
  if (s.kind === "skillmock") return "/delf/mock.html?id=" + s.mockId + "&only=" + s.skill + "&jl=" + level;
  return "/delf/mock.html?id=" + s.mockId + "&jl=" + level;
}
function go(s) {
  if (s.status === "locked") return toast("Finish the step before it to unlock this one.");
  if (!has(s)) return toast("This lesson is being prepared. It will be ready soon.");
  location.href = hrefFor(s);
}
function tile(s, label) {
  const soon = !has(s) && s.status !== "locked";
  return '<button class="cs-t ' + (s.kind === "skillmock" || s.kind === "full" ? "mock " : "") + s.status + (soon ? " soon" : "") + '" data-id="' + s.id + '">' + (s.status === "locked" ? LOCK : s.status === "done" ? TICK : esc(label)) + '</button>';
}
function nextStep() { return steps.filter(s => !s.hidden && s.status === "open" && s.kind !== "remedial")[0] || steps.filter(s => !s.hidden && s.status === "open")[0]; }
function titleOf(s) {
  if (s.kind === "full") return level === "f0" ? "Foundations test" : "Full mock exam " + s.id.slice(-1);
  if (s.kind === "skillmock") return SK[s.skill][0] + " mock exam";
  const c = content[s.skill] && content[s.skill][s.id]; return c ? c.title : (s.kind === "remedial" ? "Extra lesson " + s.n : "Lesson " + s.n);
}

function draw() {
  const main = steps.filter(s => s.kind !== "remedial" && !s.hidden), doneN = main.filter(s => s.status === "done").length, nx = nextStep();
  let h = '<p class="cs-eyebrow">' + (FAMILY[level] || (level.charAt(0) === "p" ? "DELF Prim" : "DELF Junior")) + '</p><h1 class="cs-title">' + (NAMES[level] || level.toUpperCase()) + ' journey</h1>' + adviceHtml();
  Object.keys(SK).forEach(sk => {
    const L = steps.filter(s => s.skill === sk && s.kind === "lesson"), M = steps.filter(s => s.skill === sk && s.kind === "skillmock")[0], R = steps.filter(s => s.skill === sk && s.kind === "remedial" && !s.hidden);
    h += '<div class="cs-card cs-sk"><div class="cs-skh"><span class="cs-skn">' + SK[sk][0] + '</span><span class="cs-skf">' + SK[sk][1] + '</span></div><div class="cs-tiles">' +
      L.map(s => tile(s, s.n)).join("") + '</div>';
    if (R.length) {
      const resolved = R.every(r => r.status === "done") || (M.status === "done" && nextAfter(sk));
      h += '<div class="cs-rem">You scored ' + M.pct + '%, under the 50% pass mark. We strongly recommend these two extra lessons. They go slowly and explain more. The choice is yours.' +
        '<div class="cs-tiles" style="margin-top:10px">' + R.map(r => tile(r, "+" + r.n)).join("") + '</div>' +
        (R.every(r => r.status === "done") ? "" : '<button class="cs-btn ghost" data-skip="' + sk + '">Skip the extra lessons and continue</button>') + '</div>';
    }
    h += '</div>';
  });
  const MK = steps.filter(s => s.kind === "skillmock");
  h += '<div class="cs-card cs-sk"><div class="cs-skh"><span class="cs-skn">Mock exams</span><span class="cs-skf">One paper at a time</span></div><div class="cs-tiles">' + MK.map(s => tile(s, SK[s.skill][0])).join("") + '</div>';
  MK.forEach(s => { if (s.score != null) h += '<p class="cs-note">' + SK[s.skill][0] + ': ' + s.score + ' / 25 (' + s.pct + '%). Pass mark 50%.</p>'; });
  h += '</div>';
  const F = steps.filter(s => s.kind === "full");
  h += '<div class="cs-card cs-sk"><div class="cs-skh"><span class="cs-skn">' + (level === "f0" ? "Foundations test" : "Full mock exams") + '</span><span class="cs-skf">' + (level === "f0" ? "Are you ready for A1?" : "All four papers") + '</span></div><div class="cs-tiles">' + F.map((s, i) => tile(s, level === "f0" ? "Test" : "Mock " + (i + 1))).join("") + '</div>';
  F.forEach(s => { if (s.score != null) h += '<p class="cs-note">' + titleOf(s) + ': ' + s.score + ' / 100 (' + (s.passed ? "pass" : "below the pass mark") + ')</p>'; });
  if (level !== "f0" && F.every(s => s.status === "done") && F.some(s => !s.passed)) h += '<p class="cs-note">A score under the pass mark means more practice will help. We strongly recommend the extra mock exams below, but the choice is yours.</p>';
  if (level === "f0" && F.every(s => s.status === "done")) h += '<p class="cs-note">' + (F[0].passed ? "Well done. Your mark is good, so we recommend moving on to DELF A1." : "Keep going. Repeat the lessons you found hard, then try the test again when you feel ready.") + '</p><button class="cs-btn" onclick="location.href=\'/delf/tout-public/\'">Go to DELF A1</button>';
  if (level === "f0" && F.every(s => s.status === "done")) h += '<button class="cs-btn ghost" onclick="location.href=\'/delf/placement.html\'">Retake the placement test</button>';
  else if (F.every(s => s.status === "done")) h += '<button class="cs-btn ghost" onclick="location.href=\'/delf/mocks.html?t=' + (level.charAt(0) === "p" ? "pr" : level.charAt(0) === "j" ? "jr" : "tp") + '&l=' + level + '\'">More practice mock exams</button>';
  h += '</div>';
  root.innerHTML = h;
  root.querySelectorAll(".cs-t").forEach(b => b.onclick = () => go(steps.filter(s => s.id === b.dataset.id)[0]));
  root.querySelectorAll("[data-skip]").forEach(b => b.onclick = async () => { b.disabled = true; try { const r = await api("/api/delf/journey/skip-remedial", { method: "POST", body: JSON.stringify({ level, skill: b.dataset.skip }) }); if (r.ok) return load(); } catch (e) { } b.disabled = false; toast("Could not save. Try again."); });
}
function nextAfter(sk) { const i = Object.keys(SK).indexOf(sk); const n = Object.keys(SK)[i + 1]; if (!n) return false; return steps.some(s => s.skill === n && s.kind === "lesson" && s.n === 1 && s.status !== "locked"); }

async function load() {
  let st = null, code = 0;
  for (let i = 0; i < 6 && !st; i++) {
    try { const r = await api("/api/delf/journey?level=" + level); code = r.status; if (r.ok) st = await r.json(); else if (r.status === 403 || r.status === 400) break; } catch (e) { }
    if (!st && code !== 403 && code !== 400) await new Promise(r => setTimeout(r, 4000));
  }
  if (code === 403) { root.innerHTML = '<p class="cs-msg">This level is not unlocked yet.</p><button class="cs-btn" onclick="location.href=\'' + chooseUrl + '\'">Choose a level</button>'; return; }
  if (!st) { root.innerHTML = '<p class="cs-msg">We could not load your journey just now. Please refresh in a moment.</p>'; return; }
  steps = st.steps; await Promise.all([loadContent(), loadReady()]);
  try { const ar = await api("/api/delf/state"); if (ar.ok) { const sd = await ar.json(); advice = sd.advice || null; } } catch (e) { }
  draw();
}
onAuthStateChanged(auth, u => {
  if (!/^(a1|a2|b1|b2|c1|pa11|pa1|pa2|ja1|ja2|jb1|jb2|f0)$/.test(level)) { root.innerHTML = '<p class="cs-msg">Choose a level first.</p><button class="cs-btn" onclick="location.href=\'/delf/tout-public/\'">Choose a level</button>'; return; }
  if (!u || (u.isAnonymous && !u.email)) { root.innerHTML = '<p class="cs-msg">Please log in to see your journey.</p><button class="cs-btn" onclick="location.href=\'/auth/login.html\'">Log In</button>'; return; }
  user = u; load();
});
