// SayBon: full audit of French for Professionals. Reads the project (nothing is changed, nothing is recorded) and writes one text file
// into C:\SayBon\dumps\ that you send me. Run from the project folder:  node .\tools\audit-pro.mjs
import fs from "fs"; import path from "path"; import vm from "vm"; import crypto from "crypto"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), pub = path.join(root, "public"), PRO = path.join(pub, "professional"), AUD = path.join(pub, "assets", "audio", "professional");
const out = []; const P = s => out.push(s); const H = s => { P(""); P("=".repeat(78)); P(s); P("=".repeat(78)); };
const sev = { A: "[A  BROKEN]", B: "[B  WRONG ]", C: "[C  CHECK ]", I: "[i  INFO  ]" }; const found = [];
function F(s, lv, msg, ex) { found.push({ s, lv, msg, ex }); }
const rd = f => { try { return fs.readFileSync(f, "utf8"); } catch { return null; } }, ex = f => fs.existsSync(f);
const jr = f => { try { return JSON.parse(rd(f)); } catch { return null; } };
const LV = ["a0", "a1", "a2", "b1", "b2", "b3", "c1", "c2"].filter((v, i, a) => v !== "b3");
const pageFor = (lv, n) => path.join(PRO, (lv === "a0" ? "" : lv) + "lesson" + n + ".html");
const lsDir = ex(AUD) ? fs.readdirSync(AUD) : [];
/* ---------- 1. inventory ---------- */
H("1. WHAT EXISTS (per level)");
const inv = {};
for (const lv of LV) {
  const pages = [], aud = [], noManifest = [], noSteps = [], emptyMp3 = [], missingMp3 = [];
  for (let n = 1; n <= 150; n++) if (ex(pageFor(lv, n))) pages.push(n);
  for (const d of lsDir) { const m = d.match(new RegExp("^" + lv + "-l(\\d+)$")); if (!m) continue; const n = +m[1]; aud.push(n); const dir = path.join(AUD, d);
    if (!ex(path.join(dir, "manifest.json"))) noManifest.push(n);
    const st = jr(path.join(dir, "steps.json")); if (!st) noSteps.push(n);
    else for (const s of st.steps || []) if (s.a) { const f = path.join(dir, "steps", s.a + ".mp3"); if (!ex(f)) missingMp3.push(n + ":" + s.a); else if (fs.statSync(f).size < 2000 && fs.statSync(f).size > 0) emptyMp3.push(n + ":" + s.a); } }
  aud.sort((a, b) => a - b); inv[lv] = { pages, aud };
  P(`${lv.toUpperCase()}: pages ${pages.length}${pages.length ? " (" + pages[0] + ".." + pages[pages.length - 1] + ")" : ""}, audio folders ${aud.length}${aud.length ? " (" + aud[0] + ".." + aud[aud.length - 1] + ")" : ""}`);
  const gaps = []; for (let i = 1; i <= Math.max(pages.length ? pages[pages.length - 1] : 0, aud.length ? aud[aud.length - 1] : 0); i++) if (pages.includes(i) !== aud.includes(i)) gaps.push(i + (pages.includes(i) ? "(page only)" : "(audio only)"));
  if (gaps.length) F("B", lv, "page and audio do not match for these lessons", gaps);
  if (noManifest.length) F("C", lv, "audio folder has no script file (manifest.json)", noManifest);
  if (noSteps.length) F("A", lv, "audio folder has no steps.json (lesson cannot play)", noSteps);
  if (missingMp3.length) F("A", lv, "steps.json lists audio clips that are not in the project", missingMp3);
  if (emptyMp3.length) F("A", lv, "audio clips that are empty or truncated (under 2 KB)", emptyMp3);
}
/* ---------- 2. page integrity ---------- */
H("2. LESSON PAGES (numbering, scripts, links)");
const idRe = /__PRO_ID\s*=\s*['"]([\w-]+)['"]/, dispRe = /__LS_DISPLAY_LESSON\s*=\s*(\d+)/, nRe = /var N=(\d+),ID=['"]([\w-]+)['"]/;
for (const lv of LV) for (const n of inv[lv].pages) {
  const h = rd(pageFor(lv, n)); if (!h) continue; const tag = lv.toUpperCase() + " " + n;
  const d = h.match(dispRe), i = h.match(idRe), nn = h.match(nRe);
  const shown = d ? +d[1] : nn ? +nn[1] : null, id = i ? i[1] : nn ? nn[2] : null;
  if (shown != null && shown !== n) F("A", lv, "page shows a different lesson number than its card", [`${tag}: page says ${shown}`]);
  if (id && id !== lv + "-l" + n && !(lv !== "a0" && id.startsWith(lv))) F("A", lv, "page loads a different lesson's audio than its number", [`${tag}: loads ${id}`]);
  const scripts = [...h.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type=["']module)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  scripts.forEach((s, k) => { try { new vm.Script(s); } catch (e) { F("A", lv, "script error on the page (page may be blank)", [`${tag}: ${String(e.message).slice(0, 80)}`]); } });
  for (const m of h.matchAll(/(?:src|href)=["'](\/[^"'?#]+)/g)) { const f = path.join(pub, m[1]); if (!ex(f) && !/^\/(dashboard|auth|partner|professional\/$|api)/.test(m[1])) F("B", lv, "page refers to a file that does not exist", [`${tag}: ${m[1]}`]); }
}
/* ---------- 3. the hub: which card opens which lesson ---------- */
H("3. THE HUB (card number -> page opened)");
const hub = rd(path.join(PRO, "hub.html"));
if (!hub) F("A", "all", "hub.html not found");
else {
  const seqSrc = hub.match(/var P5=[\s\S]*?var SEQ=\{[\s\S]*?\n\};/), lvSrc = hub.match(/var LEVELS=\[[\s\S]*?\n\];/);
  try {
    const ctx = {}; vm.createContext(ctx); vm.runInContext(lvSrc[0] + "\n" + seqSrc[0], ctx); const LEVELS = vm.runInContext("LEVELS", ctx), SEQ = vm.runInContext("SEQ", ctx);
    for (const l of LEVELS) { const lv = l.k.toLowerCase(), seq = SEQ[l.k] || []; P(`${l.k}: hub shows ${seq.length} real cards (the rest say coming soon); pages in project ${(inv[lv] || { pages: [] }).pages.length}`);
      seq.forEach((e, i) => { if (!e.r) return; const tgt = path.join(pub, l.base.replace(/^\//, ""), "pro", "lesson" + e.r[0] + ".html"); const hh = rd(tgt); let opens = "missing";
        if (hh) { const m = hh.match(/\/professional\/(a\d|b\d|c\d)?lesson(\d+)\.html/); const own = hh.match(dispRe) || hh.match(nRe); opens = m ? `redirects to ${(m[1] || "")}lesson${m[2]}` : (own ? "regular lesson page " + (e.r[0]) : "regular lesson page"); }
        if (i + 1 !== e.r[0] || e.r.length > 1) F("A", lv, "hub card number and the lesson it opens differ", [`${l.k} card ${i + 1} opens core lesson ${e.r.join("+")} (${opens})`]); });
      if ((inv[lv] || { pages: [] }).pages.length > seq.length) F("B", lv, "lessons exist but the hub only shows this many cards", [`${l.k}: ${(inv[lv].pages.length)} lessons exist, hub lists ${seq.length}`]); }
  } catch (e) { F("C", "all", "could not read the hub lesson order", [String(e.message)]); }
}
/* ---------- 4. scripts ---------- */
H("4. WHAT THE TEACHER SAYS (script rules)");
const EN = ["Lovely", "Perfect", "Wonderful"], nums = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
let words = []; const dupAudio = new Map();
for (const lv of LV) for (const n of inv[lv].aud) {
  const dir = path.join(AUD, lv + "-l" + n), m = jr(path.join(dir, "manifest.json")), st = jr(path.join(dir, "steps.json")), tag = lv.toUpperCase() + " " + n; if (!m) continue;
  const L = m.lines || [], en = L.filter(l => l.speaker === "teacher" && l.lang === "en").map(l => l.text), all = L.map(l => l.text).join(" ");
  const cnt = {}; en.forEach(t => cnt[t] = (cnt[t] || 0) + 1); const rep = Object.entries(cnt).filter(([t, k]) => k >= 3 && t.length > 12).map(([t, k]) => `"${t.slice(0, 50)}" x${k}`);
  if (rep.length) F("B", lv, "the same English sentence said 3 or more times", [`${tag}: ${rep[0]}`]);
  const stock = (all.match(/\b(Lovely|Wonderful|Perfect|Great job)\b/g) || []).length; if (stock >= 4) F("C", lv, "same stock praise word 4+ times in a lesson", [`${tag}: x${stock}`]);
  if (/most important|the best word/i.test(all)) F("B", lv, "claims a word is 'the most important'", [tag]);
  if (/\b(Madame|Monsieur|Mademoiselle|Mr\.?|Mrs\.?|Ms\.?)\b/.test(all)) F("B", lv, "gendered title in a lesson", [tag]);
  const nm = all.match(/\b(Ama|Kofi|Sacha|Camille|Alex|Marie|Jean|Pierre|Sam|Léa|Paul|Sophie)\b/); if (nm) F("B", lv, "a personal name in a lesson", [`${tag}: ${nm[1]}`]);
  if (/\bcouplet/i.test(all)) F("B", lv, "teacher says the word 'couplet'", [tag]);
  if (/\bcourage\b/i.test(en.join(" "))) F("B", lv, "teacher says 'Courage' inside English", [tag]);
  const role = all.match(/\b(the doctor|a doctor|the nurse|a nurse|the officer|the lawyer|the judge|the soldier|the teacher|the banker|the driver|le médecin|l'infirmière|l'avocat|le juge|le policier)\b/i); if (role) F("B", lv, "a line names or implies a job (professionals must work for every field)", [`${tag}: ${role[0]}`]);
  const firstSec = L.filter(l => l.section === (L[0] || {}).section && l.speaker === "teacher").map(l => l.text).join(" "), w = firstSec.split(/\s+/).length; words.push(w);
  if (w > 90) F("C", lv, "introduction is long (over 90 words)", [`${tag}: ${w} words`]);
  for (const mm of all.matchAll(/\blesson (\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/gi)) { const v = mm[1].toLowerCase(), vn = /^\d+$/.test(v) ? +v : nums.indexOf(v) + 1; const ctxs = all.slice(Math.max(0, mm.index - 25), mm.index); if (vn !== n && !/(in|from|last|previous|earlier|see you in the next|learned in) $/i.test(ctxs) && !/next $/i.test(ctxs)) F("C", lv, "teacher says a lesson number that is not this lesson", [`${tag}: says lesson ${v}`]); }
  if (!/pair|together|both/i.test(L.slice(0, 8).map(l => l.text).join(" ")) && lv === "a0" && n <= 2) F("C", lv, "introduction does not explain the question-and-answer pair", [tag]);
  const rest = L.slice(8).filter(l => l.speaker === "teacher").map(l => l.text).join(" "); if (n > 1 && /question, and its (reply|answer)|both together/i.test(rest) && (rest.match(/both parts together/gi) || []).length >= 2) F("B", lv, "pair explained again before each phrase (should only be in the intro)", [tag]);
  if (!(m.generated || "") || m.generated < "2026-12-10") F("C", lv, "recorded before 10 Dec (before your 22 Dec lesson rules)", [tag]);
  if (st) { if (!(st.steps || []).some(s => s.k === "dlg")) F("C", lv, "no conversation step", [tag]); if ((st.steps || []).filter(s => s.k === "rec").length === 0) F("C", lv, "no practice steps", [tag]); for (const s of st.steps || []) if (s.t && /(Au revoir|À bientôt|Merci)\s*\?/.test(s.t)) F("C", lv, "a farewell/thanks written as a question in the practice line (check how it sounds)", [`${tag}: ${s.t}`]); }
  if (st) for (const s of st.steps || []) if (s.a) { const f = path.join(dir, "steps", s.a + ".mp3"); if (ex(f)) { const sz = fs.statSync(f).size; if (sz > 0) { const hsh = crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex"); const k = dupAudio.get(hsh) || []; k.push(tag + ":" + s.a); dupAudio.set(hsh, k); } } }
}
const shared = [...dupAudio.values()].filter(k => new Set(k.map(x => x.split(":")[0])).size > 1);
if (shared.length) F("I", "all", `${shared.length} audio clips are identical in several different lessons (reused)`, shared.slice(0, 6).map(k => k.slice(0, 4).join(" = ")));
/* ---------- 5. look and rules ---------- */
H("5. LOOK RULES (no blur, no transcript while audio plays)");
for (const f of fs.readdirSync(PRO).filter(f => /\.(css|html|js)$/.test(f))) { const t = rd(path.join(PRO, f)) || ""; if (/(backdrop-filter|filter)\s*:\s*[^;]*blur\(/i.test(t) && !/^(index|hub|path|literacy|dialogue|company)/.test(f)) F("C", "all", "blur is used (you asked for none on lesson backgrounds)", [f]); }
const lc = rd(path.join(PRO, "lesson-scene.css")) || ""; if (/blur\(/.test(lc)) F("B", "all", "lesson-scene.css uses blur", ["lesson-scene.css"]);
/* ---------- 6. literacy ---------- */
H("6. LITERACY (reading and writing)");
const lit = jr(path.join(PRO, "pro-literacy.json")); if (!lit) F("B", "all", "pro-literacy.json missing or unreadable"); else P("pro-literacy.json keys: " + Object.keys(lit).slice(0, 12).join(", ") + " (" + JSON.stringify(lit).length + " characters)");
if (!ex(path.join(PRO, "literacy.html"))) F("B", "all", "literacy.html missing");
/* ---------- report ---------- */
H("RESULT: WHAT NEEDS FIXING (ranked)");
const grp = new Map(); for (const f of found) { const k = f.s + "|" + f.msg; const g = grp.get(k) || { s: f.s, msg: f.msg, ex: [], lv: new Set() }; g.lv.add(f.lv); (f.ex && f.ex.length ? f.ex : [f.lv]).forEach(e => g.ex.push(e)); grp.set(k, g); }
const order = { A: 0, B: 1, C: 2, I: 3 }; const list = [...grp.values()].sort((a, b) => order[a.s] - order[b.s] || b.ex.length - a.ex.length);
const count = { A: 0, B: 0, C: 0, I: 0 }; list.forEach(g => count[g.s]++);
P(`Broken ${count.A}   Wrong ${count.B}   To check ${count.C}   Info ${count.I}`); P("");
for (const g of list) { P(`${sev[g.s]} ${g.msg}  (${g.ex.length}; levels ${[...g.lv].join(",")})`); P("      e.g. " + g.ex.slice(0, 10).join(" | ") + (g.ex.length > 10 ? " ..." : "")); }
const date = new Date().toISOString().slice(0, 10), dd = path.join(root, "dumps"); fs.mkdirSync(dd, { recursive: true });
const full = path.join(dd, "pro-audit-" + date + ".txt"); const detail = list.map(g => `${sev[g.s]} ${g.msg} (${g.ex.length})\n  ` + g.ex.join("\n  ")).join("\n\n");
fs.writeFileSync(full, out.join("\n") + "\n\n\n" + "ALL ITEMS IN FULL\n" + "-".repeat(78) + "\n" + detail + "\n");
console.log(out.join("\n")); console.log("\nThe audit is in: " + full);
