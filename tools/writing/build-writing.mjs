// Builds public/levels/writing-data.json: the typed writing practice that comes with each reading lesson.
//   node tools/writing/build-writing.mjs            build / refresh, report what changed
//   node tools/writing/build-writing.mjs --status   only report (no write)
// RULE: a writing set only uses what the lessons right before it teach (the five lessons since the last reading lesson,
// plus nothing newer). The sets are rebuilt from the lesson content, and every set stores a fingerprint of the phrases
// it came from. When you change an oral lesson, the next run shows that set as STALE and rebuilds it.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
const ROOT = process.cwd(), PUB = path.join(ROOT, "public"), IMP = path.join(PUB, "levels", "import-data");
const OUT = path.join(PUB, "levels", "writing-data.json"), STATUS = process.argv.includes("--status");
const txt = (h) => String(h || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const hash = (o) => crypto.createHash("sha1").update(JSON.stringify(o)).digest("hex").slice(0, 10);
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const STOP = new Set("le la les un une des de du d l et ou a à au aux en est es suis sont je tu il elle on nous vous ils elles ce c cet cette ces mon ma mes ton ta tes son sa ses ne pas que qu y the a an and or of to in is are am it i you he she we they my your his her this that not for on at with".split(" "));
const keys = (s) => [...new Set(s.toLowerCase().replace(/[^a-zàâäçéèêëîïôöùûüœæ'\s-]/g, " ").split(/[\s']+/).filter((w) => w.length > 3 && !STOP.has(w)))];
function load(file) { const p = path.join(IMP, file); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null; }
function byLesson(rows) {
  const L = {};
  for (const r of rows) {
    const o = (L[r.lesson] ||= { say: [], conv: [], turn: [], free: null, emoji: "" });
    const t = r.partTitle || "";
    if (/^(say it|répétez)/i.test(t) && r.expectedText) {
      const ps = [...String(r.content).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => txt(m[1]));
      const fr = txt(r.expectedText), en = ps.length > 1 ? ps[1] : "";
      const em = (String(r.content).match(/(\p{Extended_Pictographic}️?)/u) || [])[1] || "";
      o.say.push({ fr, en, em });
    } else if (/^(your turn|à vous)/i.test(t) && r.expectedText) {
      const ps = [...String(r.content).matchAll(/<b[^>]*>([\s\S]*?)<\/b>/gi)].map((m) => txt(m[1]));
      o.turn.push({ q: ps[0] || "", fr: txt(r.expectedText) });
    } else if (/^(speak freely|parlez librement|expression libre)/i.test(t) && r.expectedText) {
      const ps = [...String(r.content).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => txt(m[1]));
      const en = (x) => /\b(the|your|you|with|and|describe|say|tell|give|what|how)\b/i.test(x); const isFr = (x) => /[àâçéèêëîïôùûüœ]|\b(le|la|les|vous|votre|vos|des|un|une|de|du|et|pour|avec|qui|que|dans|sur|je|il|elle)\b/i.test(x) && !en(x); const fr = ps.filter(isFr), eng = ps.filter((x) => !isFr(x));
      o.free = { prompt: fr[0] || ps[0] || "", promptEn: eng[0] || "", hint: fr[1] || "", hintEn: eng[1] || "", model: txt(r.expectedText) };
    }
  }
  return L;
}
const pickN = (arr, n) => { if (arr.length <= n) return arr.slice(); const out = []; for (let i = 0; i < n; i++) out.push(arr[Math.floor(i * arr.length / n)]); return out; };
const uniq = (arr) => { const s = new Set(); return arr.filter((x) => { const k = x.fr.toLowerCase(); if (s.has(k)) return false; s.add(k); return true; }); };
// one phrase per lesson first (earliest to latest), then a second round, so the set follows the order of teaching
function spread(lessons, L, n, pred, skip = new Set()) {
  const out = []; const pools = lessons.map((l) => (L[l]?.say || []).filter((x) => pred(x) && !skip.has(x.fr)));
  for (let round = 0; out.length < n && round < 6; round++) for (let i = 0; i < pools.length && out.length < n; i++) { const x = pools[i][round]; if (x) { out.push(x); skip.add(x.fr); } }
  return out;
}
function gaps(fr) { // hide up to 3 content words of a sentence for the "complete it" step
  const toks = fr.split(/\s+/); const idx = []; toks.forEach((w, i) => { const b = w.replace(/[^\p{L}'-]/gu, ""); if (b.length >= 4 && !STOP.has(b.toLowerCase())) idx.push(i); });
  if (!idx.length) return null; const pick = idx.length <= 2 ? idx : [idx[0], idx[Math.floor(idx.length / 2)], idx[idx.length - 1]].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
  return { text: fr, hide: pick };
}
function regular(lv, fr, n) {
  const rows = load(lv + ".json"); if (!rows) return null; const L = byLesson(rows); const from = [n - 5, n - 4, n - 3, n - 2, n - 1].filter((x) => x >= 1 && L[x]);
  if (!from.length) return null;
  const short = (x) => words(x.fr) <= (fr ? 14 : 8) && x.fr.length > 2;
  const used = new Set();
  const copy = spread(from, L, fr ? 4 : 5, short, used);
  const rest = fr ? spread(from, L, 4, (x) => words(x.fr) >= 4 && words(x.fr) <= 22, used) : spread(from, L, 5, (x) => short(x) && x.en, used);
  const set = { lang: fr ? "fr" : "en", from, copy: copy.map(({ fr, en }) => ({ fr, en })) };
  if (fr) set.cloze = rest.map((x) => gaps(x.fr)).filter(Boolean).map((g, i) => ({ ...g, en: "" }));
  else set.recall = rest.map(({ fr, en }) => ({ fr, en }));
  for (let i = from.length - 1; i >= 0; i--) { const f = L[from[i]].free; if (f) { set.free = fr ? { prompt: f.prompt, hint: f.hint, model: f.model, keys: keys(f.model) } : { prompt: f.promptEn || f.prompt, hint: f.hintEn || "", model: f.model, keys: keys(f.model) }; break; } }
  set.fp = hash({ from, c: set.copy, r: set.recall, k: set.cloze, f: set.free });
  return set;
}
function petits(n) { // Les Petits: letter and word tiles from the words of the five lessons before the reading day
  const rows = load("a0-les-petits.json"); if (!rows) return null; const L = byLesson(rows);
  const from = [];
  for (let i = n - 1; i >= 1 && from.length < 5; i--) if (L[i]?.say?.length) from.unshift(i);
  const items = uniq(from.flatMap((l) => L[l].say.map((x) => ({ ...x, l })))); if (!items.length) return null;
  const single = items.filter((x) => words(x.fr) <= 2 && x.fr.length <= 14), phr = items.filter((x) => words(x.fr) >= 3);
  const tiles = [...pickN(single, 6), ...pickN(phr, 2)].map((x) => ({ fr: x.fr, en: x.en, em: x.em, k: words(x.fr) >= 3 ? "words" : "letters" }));
  const set = { lang: "en", kids: true, from, tiles }; set.fp = hash({ from, tiles }); return set;
}
function c2(n) { // C2 has no lesson content yet, so the set follows the text the learner has just read in the reading lesson
  const rd = JSON.parse(fs.readFileSync(path.join(PUB, "levels", "reading-data.json"), "utf8"))["c2-" + n]; if (!rd) return null;
  const s = (rd.sents || (rd.passages || []).flatMap((p) => p.sents)).map((x) => x.t); if (!s.length) return null;
  const byLen = [...s].sort((a, b) => a.length - b.length);
  const set = { lang: "fr", from: ["text"], textBased: true, copy: byLen.slice(0, 3).map((fr) => ({ fr, en: "" })), cloze: s.filter((x) => words(x) >= 6).slice(0, 4).map(gaps).filter(Boolean),
    free: { prompt: "Résumez le texte en deux ou trois phrases, avec vos mots.", hint: "", model: s.join(" "), keys: keys(s.join(" ")).slice(0, 12), summary: true } };
  set.fp = hash({ s }); return set;
}
const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {}; const data = {}; const rep = [];
const LV = { a1: false, a2: false, b1: true, b2: true, c1: true }; // true = French-only instructions
for (const lv of Object.keys(LV)) for (const n of [6, 12, 18, 24]) { const k = lv + "-" + n; const s = regular(lv, LV[lv], n); if (s) data[k] = s; else rep.push([k, "NO SOURCE"]); }
for (const n of [6, 12, 18, 24]) { const s = c2(n); if (s) data["c2-" + n] = s; else rep.push(["c2-" + n, "NO SOURCE"]); }
for (const n of [13, 19, 25]) { const s = petits(n); if (s) data["a0lp-" + n] = s; else rep.push(["a0lp-" + n, "NO SOURCE"]); }
// A0 adult track: held until its first five lessons are final (lessons 1-3 are done, 4 is decided, 5 is not yet)
const FINAL_A0 = Number(process.env.A0_FINAL_LESSONS || 4);
for (const n of [6, 12, 18, 24]) { if (n - 1 > FINAL_A0) rep.push(["a0-" + n, "WAITING: needs oral lessons " + (n - 5) + "-" + (n - 1) + " to be final (final so far: 1-" + FINAL_A0 + ")"]); else { /* generated once the lessons are final */ } }
/* ---- French for Professionals: the unnumbered "Literacy" card after every fifth numbered lesson (A0 and A1 so far) ---- */
const PROD = path.join(ROOT, "tools", "pro-audio"), RD = path.join(PUB, "levels", "reading-data.json");
function proPool(lvl, n) {
  const f = path.join(PROD, lvl + "-l" + n + ".script.txt"); if (!fs.existsSync(f)) return null; const out = [], seen = new Set();
  for (const raw of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = raw.trim().match(/^(F|A|B|Q)(?:\*(\d+))?\+{0,3}:\s*(.+)$/); if (!m) continue;
    let t = m[3].replace(/\[[^\]]*\]\s*/g, "").replace(/\s+/g, " ").trim(); if (!t || /[{}|]/.test(t) || /\b[A-Z],\s*[A-Z]\b/.test(t) || /\d/.test(t)) continue; // no spelling-out lines, no digits
    const w = words(t); if (w < 2 || w > 9 || !/[.!?]$/.test(t)) continue;
    if (/(^|[\s'’])[A-ZÀ-Ý][a-zà-ÿ]+/.test(t.replace(/^\S+\s*/, ""))) continue; // no names, no place names
    const k = t.toLowerCase(); if (seen.has(k)) continue; seen.add(k); out.push(t);
  }
  return out;
}
const proReading = {}, proAudio = [];
for (const lvl of ["a0", "a1"]) for (let set = 1; set <= 20; set++) {
  const lessons = [0, 1, 2, 3, 4].map((i) => set * 5 - 4 + i), pools = lessons.map((n) => proPool(lvl, n) || []);
  if (pools.filter((p) => p.length).length < 3) { rep.push(["pro-" + lvl + "-" + set, "NO SOURCE (scripts for lessons " + lessons[0] + "-" + lessons[4] + " not found)"]); continue; }
  const all = []; pools.forEach((p) => p.forEach((x) => { if (!all.includes(x)) all.push(x); }));
  const key = "pro-" + lvl + "-" + set;
  const copy = pickN(all.filter((x) => words(x) <= 6), 5).map((fr) => ({ fr, en: "" })), cl = pickN(all.filter((x) => words(x) >= 4), 5).map((x) => { const g = gaps(x); if (g && g.hide.length > 1) g.hide = [g.hide[Math.floor(g.hide.length / 2)]]; return g; }).filter(Boolean);
  data[key] = { lang: "en", from: lessons, copy, cloze: cl, fp: hash({ lessons, all }) };
  /* each short text comes from one lesson, so it stays on one topic: the earliest, a middle and the latest lesson with enough lines */
  const elig = lessons.map((n, i) => i).filter((i) => pools[i].length >= 4), pick3 = elig.length <= 3 ? elig : [elig[0], elig[Math.floor(elig.length / 2)], elig[elig.length - 1]];
  const passages = []; for (const i of pick3) { const pid = "RP_" + lvl + "_s" + set + "_p" + (passages.length + 1), sents = pools[i].slice(0, 4).map((t, j) => ({ t, a: pid + "_s" + (j + 1) })); passages.push({ audio: pid, sents }); proAudio.push({ id: pid, text: sents.map((x) => x.t).join(" ") }); sents.forEach((x) => proAudio.push({ id: x.a, text: x.t })); }
  if (passages.length) proReading[key] = { mode: "guided", passages, title: "Literacy: read it out loud", sub: "Short texts, built from the lessons just before this card.", fp: data[key].fp };
}
for (const k of Object.keys(data)) { const o = old[k]; rep.push([k, !o ? "NEW" : o.fp !== data[k].fp ? "CHANGED (lesson content changed, rebuilt)" : "ok"]); }
for (const k of Object.keys(old)) if (!data[k] && !k.startsWith("a0-")) rep.push([k, "REMOVED"]);
if (!STATUS) {
  fs.writeFileSync(OUT, JSON.stringify(data));
  if (fs.existsSync(RD)) { const rd = JSON.parse(fs.readFileSync(RD, "utf8")); for (const k of Object.keys(rd)) if (k.startsWith("pro-")) delete rd[k]; Object.assign(rd, proReading); fs.writeFileSync(RD, JSON.stringify(rd)); }
  fs.writeFileSync(path.join(ROOT, "tools", "writing", "literacy-audio.json"), JSON.stringify(proAudio));
}
const tr = (pre, ks) => ks.map((k) => (pre + k)); const have = (k) => !!data[k];
const line = (name, keys, extra) => "| " + name + " | " + (keys.filter(have).length === keys.length ? "DONE" : keys.some(have) ? "PARTLY" : "NOT YET") + " | " + keys.filter(have).length + " of " + keys.length + " | " + extra + " |";
const md = ["# Writing and reading status", "", "Written by build-writing.mjs. Rules: every set uses only the five lessons before it; sets are rebuilt from the lesson content and flagged when it changes.", "",
  "| Track | Writing (typed) | Sets | Note |", "|---|---|---|---|",
  line("A1", tr("a1-", [6, 12, 18, 24]), "after the reading lesson, same page"), line("A2", tr("a2-", [6, 12, 18, 24]), "after the reading lesson, same page"),
  line("B1", tr("b1-", [6, 12, 18, 24]), "French only"), line("B2", tr("b2-", [6, 12, 18, 24]), "French only"), line("C1", tr("c1-", [6, 12, 18, 24]), "French only"),
  line("C2", tr("c2-", [6, 12, 18, 24]), "built from the text just read (no C2 oral lessons exist yet); rebuild when they do"),
  line("Les Petits", tr("a0lp-", [13, 19, 25]), "letter and word tiles, after the reading day"),
  "| A0 (adult) | WAITING | 0 of 4 | needs oral lessons 5 onward to be final (final so far: 1-" + FINAL_A0 + "). Reading lessons 6, 12, 18, 24 need recorded audio too |",
  line("Professionals A0", tr("pro-a0-", Array.from({ length: 20 }, (_, i) => i + 1)), "unnumbered Literacy card after every fifth lesson; reading needs its recordings (node tools/writing/generate-literacy-audio.mjs)"),
  line("Professionals A1", tr("pro-a1-", Array.from({ length: 20 }, (_, i) => i + 1)), "same"),
  "| Professionals A2 to C2 | NOT YET | 0 | these levels have one to eight core lessons plus field scenarios, so there is no run of five lessons to build on yet |",
  "| French for Schools | DONE | 5 levels x 6 writing + 6 reading | writing is typed; A0 reading 16, 20, 24 rebuilt from the lessons before them |", "",
  "## Held or changed", ...rep.filter((r) => r[1] !== "ok").map((r) => "- " + r[0] + ": " + r[1]), ""].join("\n");
if (!STATUS) fs.writeFileSync(path.join(ROOT, "tools", "writing", "STATUS.md"), md);
console.log((STATUS ? "Status only. " : "Wrote " + path.relative(ROOT, OUT) + ". ") + Object.keys(data).length + " writing sets.");
for (const [k, v] of rep) if (v !== "ok") console.log("  " + k.padEnd(10) + v); console.log("  " + rep.filter((r) => r[1] === "ok").length + " unchanged.");
