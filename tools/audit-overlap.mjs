// SayBon: looks for audio that can play on top of other audio, in every level. Reads only; changes nothing.
// Run from the project folder:  node .\tools\audit-overlap.mjs   -> report in C:\SayBon\dumps\overlap-audit-<date>.txt
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), pub = path.join(root, "public");
const out = [], P = s => out.push(s), found = new Map();
const add = (sev, msg, ex) => { const k = sev + "|" + msg; (found.get(k) || found.set(k, { sev, msg, ex: [] }).get(k)).ex.push(ex); };
function walk(d, f, acc = []) { let l = []; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch { return acc; } for (const e of l) { if (e.name === "node_modules" || e.name.startsWith(".")) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, f, acc); else if (f(p)) acc.push(p); } return acc; }
const rel = p => path.relative(pub, p).replace(/\\/g, "/"), rd = p => { try { return fs.readFileSync(p, "utf8"); } catch { return ""; } };
const ENG = /(lesson-engine[\w-]*|adult-engine|writing-engine|pairdrill|pro-ad|oral|sceneui|scene-ui|read-lp|write-lesson)\.js/g;
/* 1. pages that start more than one lesson player */
P("1. PAGES THAT LOAD TWO LESSON PLAYERS (both can speak at once)");
const pages = walk(pub, p => /\.html$/.test(p) && !/BACKUPS|\/dumps\//.test(p));
let n1 = 0;
for (const f of pages) { const h = rd(f); const eng = new Set([...h.matchAll(ENG)].map(m => m[1].replace(/^lesson-engine.*/, "lesson-engine"))); const hasDyn = /createElement\(["']script["']\)[\s\S]{0,200}?(lesson-engine|adult-engine)/.test(h) || /import\(["'][^"']*(lesson-engine|adult-engine)/.test(h);
  const c = eng.size + (hasDyn && eng.size ? 0 : 0); const eT = ["lesson-engine", "adult-engine"].filter(x => eng.has(x)); if (eT.length > 1) { add("A", "page loads both lesson-engine and adult-engine", rel(f)); n1++; }
  const dyn = (h.match(/lesson-engine-tp\.js/g) || []).length; if (dyn > 1) { add("B", "page asks for the same lesson player more than once (a second copy can start a second voice)", rel(f) + " x" + dyn); n1++; } }
P(n1 ? n1 + " found" : "none found");
/* 2. players that start audio without stopping the previous clip */
P("2. PLAYER CODE: audio started without stopping the one before");
for (const f of walk(pub, p => /\.js$/.test(p) && /(engine|pairdrill|read-lp|write|oral|sceneui|scene-ui|scenario|pro-|ad-)/.test(path.basename(p)) && !/BACKUPS|\.min\./.test(p))) {
  const t = rd(f), na = (t.match(/new Audio\(/g) || []).length, pl = (t.match(/\.play\(\)/g) || []).length, pa = (t.match(/\.pause\(\)/g) || []).length;
  if (na >= 3 && pa === 0) add("B", "file creates 3+ audio players and never pauses any", rel(f) + ` (new Audio x${na}, play x${pl}, pause x${pa})`);
  else if (na >= 2 && pa * 2 < na) add("C", "file creates many audio players but pauses few (check)", rel(f) + ` (new Audio x${na}, play x${pl}, pause x${pa})`);
  if (/setTimeout\([^)]*\.play\(\)/.test(t)) add("C", "audio started from a timer (can land on top of the next clip if the learner skips)", rel(f)); }
/* 3. recorded lesson steps */
P("3. LESSON STEP FILES (steps.json): same clip twice in a row, two clips at one step, missing pause");
const sj = walk(path.join(pub, "assets", "audio"), p => /steps\.json$/.test(p)); let ns = 0;
for (const f of sj) { let j; try { j = JSON.parse(rd(f)); } catch { add("A", "steps.json cannot be read", rel(f)); continue; } const st = j.steps || (Array.isArray(j) ? j : []); ns++;
  let prev = null; st.forEach((s, i) => { if (!s) return; const a = s.a || s.clip || s.src; if (a && prev && a === prev && s.k !== "rec") add("B", "the same clip plays twice in a row", rel(f) + " step " + (i + 1) + " " + a);
    if (Array.isArray(a)) add("C", "one step lists several clips at once (check they play in turn)", rel(f) + " step " + (i + 1));
    if (s.k === "listen" && s.a && s.k2 === "listen" && s.a2) add("C", "two listen clips in one step", rel(f) + " step " + (i + 1)); prev = a || prev; });
  const ids = st.map(s => s && s.a).filter(Boolean); const seen = new Set(), dup = new Set(); ids.forEach(x => seen.has(x) ? dup.add(x) : seen.add(x)); if (dup.size > 3) add("C", "many clips reused inside one lesson", rel(f) + " (" + dup.size + " clips)"); }
P(ns + " step files read");
/* 4. scripts that say the same line twice together */
P("4. SCRIPT FILES (manifest.json): the same teacher line twice in a row");
for (const f of walk(path.join(pub, "assets", "audio"), p => /manifest\.json$/.test(p))) { let j; try { j = JSON.parse(rd(f)); } catch { continue; } const L = j.lines || []; for (let i = 1; i < L.length; i++) if (L[i] && L[i - 1] && L[i].text && L[i].text === L[i - 1].text && L[i].speaker === L[i - 1].speaker && L[i].text.length > 8 && L[i].lang === "en") add("B", "same line twice in a row", rel(f) + " line " + (i + 1) + ": " + L[i].text.slice(0, 50)); }
/* 5. background music against speech */
P("5. BACKGROUND MUSIC: pages that start their own music besides the shared lesson music");
for (const f of pages) { const h = rd(f); if (/lesson-bed\.js/.test(h) && /(bg_music|app-wide-bg-music|Midnight_Brushwork|Late_Brush)/.test(h)) add("C", "page starts the shared lesson music and a second music file", rel(f)); }
const order = { A: 0, B: 1, C: 2 }, nm = { A: "[A  BROKEN]", B: "[B  WRONG ]", C: "[C  CHECK ]" };
const list = [...found.values()].sort((a, b) => order[a.sev] - order[b.sev] || b.ex.length - a.ex.length);
P(""); P("RESULT (ranked)"); if (!list.length) P("Nothing found by reading the files. Switch the live watcher on (see the note in the chat) and play the lesson that overlaps.");
for (const g of list) { P(`${nm[g.sev]} ${g.msg}  (${g.ex.length})`); P("      e.g. " + g.ex.slice(0, 8).join(" | ") + (g.ex.length > 8 ? " ..." : "")); }
P(""); P("ALL ITEMS IN FULL"); for (const g of list) { P(`${nm[g.sev]} ${g.msg}`); g.ex.forEach(e => P("  " + e)); P(""); }
const dd = path.join(root, "dumps"); fs.mkdirSync(dd, { recursive: true });
const full = path.join(dd, "overlap-audit-" + new Date().toISOString().slice(0, 10) + ".txt"); fs.writeFileSync(full, out.join("\n") + "\n");
console.log(out.slice(0, 60).join("\n")); console.log("\nThe audit is in: " + full);
