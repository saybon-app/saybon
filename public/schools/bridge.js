// French for Schools: lets the real Les Petits / Tout Public lesson engines run inside a school.
// It does two things and nothing else: (1) the access check every school page has, (2) it listens for the engine's own
// pronunciation scores and, when the engine says the lesson is complete, saves the result for the school (not for the ordinary app).
import { schoolsReady } from "/schools/schools-guard.js";
import { api } from "/schools/schools-session.js";
const LV = (location.pathname.match(/\/schools\/(a0|a1|a2|b1|b2)\//) || [])[1] || "a0";
const N = parseInt((location.pathname.match(/lesson(\d+)\.html/) || [])[1] || "1", 10);
const scores = []; let saved = false;
const of = window.fetch;
async function save() {
  if (saved) return; saved = true;
  try {
    const ctx = await schoolsReady;
    if (!ctx || ctx.role !== "student") return;
    const m = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
    const stars = m == null ? 1 : m >= 80 ? 3 : m >= 55 ? 2 : 1;
    window.__schResult = { skills: { speaking: m }, stars: stars };
    await api("/api/schools/progress", { method: "POST", body: { level: LV, lesson: N, stars: stars, skills: { speaking: m } } });
  } catch (e) { saved = false; console.error("Could not save progress", e); }
}
window.fetch = function (u) {
  const url = String(u && u.url || u);
  if (url.indexOf("/api/levelProgressComplete") > -1) { save(); return Promise.resolve(new Response("{}", { status: 200, headers: { "Content-Type": "application/json" } })); }
  const r = of.apply(this, arguments);
  if (url.indexOf("/api/assessPronunciation") > -1) r.then(x => x.clone().json()).then(d => {
    const s = Math.round(d.finalScore ?? d.score ?? d.AccuracyScore ?? d.accuracyScore ?? 0); if (s > 0) scores.push(s);
  }).catch(() => {});
  return r;
};
// the real engines label the lesson with where it comes from ("Les Petits · Lesson 8"); inside a school it is this school lesson
const RE = /(Les Petits|Tout Public|A0|A1|A2|B1|B2)\s*\u00b7\s*Lesson\s*\d+/i, LAB = LV.toUpperCase() + " \u00b7 Lesson " + N;
const RE2 = /Le\u00e7on\s*\d+/i, LAB2 = "Le\u00e7on " + N;
function fixText(n) { let v = n.nodeValue, t = v; if (RE.test(t)) t = t.replace(RE, LAB); if (RE2.test(t)) t = t.replace(RE2, LAB2); if (t !== v) n.nodeValue = t; }
function relabel(root) {
  try { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) fixText(n); } catch (e) {}
}
new MutationObserver(ms => ms.forEach(m => {
  if (m.type === "characterData") return fixText(m.target);
  m.addedNodes.forEach(x => { if (x.nodeType === 1) relabel(x); else if (x.nodeType === 3) fixText(x); });
})).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
export {};
