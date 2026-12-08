#!/usr/bin/env node
// SayBon overhaul - step 2: brings the French for Professionals scripts (A0 + A1) in line with the new rules.
//   node tools/overhaul/convert-pro.mjs --dry     shows what would change, writes nothing
//   node tools/overhaul/convert-pro.mjs           converts, after saving every original in BACKUPS\overhaul-scripts
// What it changes (only what is safe to do by machine):
//   1. no line repeats more than 3 times (*4 -> *3)
//   2. long introductions (over 45 words) become a short, warm one that points at HOW things are said
//   3. every French QUESTION line (Eryn, F / S / A) gets the approved question voice: [cheerful, questioning, rising intonation]
// What it leaves for you (listed in pairs-to-review.txt): question lines that sit right before an answer line, which may be real
// question-and-reply pairs. Whether two lines are a true pair is a teaching decision, so nothing is paired automatically.
// A script that has been converted carries the line "// FORMAT: overhaul-v1" and is skipped next time. A0 lesson 1 is already in the new format.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "..", "..");
const DIR = path.join(ROOT, "tools", "pro-audio"), DRY = process.argv.includes("--dry");
const BAK = path.join(ROOT, "BACKUPS", "overhaul-scripts");
const QTAG = "[cheerful, questioning, rising intonation]";
const MARK = "// FORMAT: overhaul-v1";
const words = (s) => s.replace(/\[[^\]]*\]/g, "").trim().split(/\s+/).filter(Boolean).length;
const LINE = /^(T|F|S|A|B|Q)(\*(\d+))?(\+{0,3}):\s*(.*)$/;
const files = fs.readdirSync(DIR).filter((f) => /^a[01]-l\d+\.script\.txt$/.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const T = { files: 0, done: 0, skipped: 0, caps: 0, intros: 0, qtags: 0, chars: 0 };
const review = [];
const newClips = new Set();
for (const f of files) {
  const id = f.replace(".script.txt", ""); T.files++;
  const src = fs.readFileSync(path.join(DIR, f), "utf8");
  if (src.includes(MARK) || id === "a0-l1") { T.skipped++; continue; }
  const lines = src.split(/\r?\n/); const out = [];
  const head = (lines.find((l) => /^\/\/\s*SayBon/i.test(l)) || "").replace(/^\/\/\s*SayBon\s*-\s*/i, "");
  const title = (head.match(/Lesson\s+\d+\s*-\s*(.+)$/i) || [, ""])[1].trim();
  let inIntro = false, introLines = [], marked = false, caps = 0, qt = 0;
  const flush = () => {
    if (!introLines.length) return;
    const w = introLines.reduce((n, l) => n + words(l.replace(/^T[^:]*:/, "")), 0);
    if (w > 45) {
      out.push("T: [warm] Welcome back!");
      out.push(`T: Today: ${title || "a new set of phrases"}. Listen to HOW I say each one. The sound matters as much as the words, so copy it exactly.`);
      out.push("T: [excited] Let's begin!"); T.intros++;
    } else introLines.forEach((l) => out.push(l));
    introLines = [];
  };
  for (let i = 0; i < lines.length; i++) {
    let l = lines[i];
    if (!marked && !l.startsWith("//") && l.trim() !== "") { out.push(MARK); marked = true; }
    if (/^#\s*introduction/i.test(l.trim())) { out.push(l); inIntro = true; continue; }
    if (l.trim().startsWith("#")) { flush(); inIntro = false; out.push(l); continue; }
    if (inIntro && /^T/.test(l.trim())) { introLines.push(l); continue; }
    const m = l.trim().match(LINE);
    if (m) {
      let [, who, rep, n, plus, text] = m;
      if (n && +n > 3) { rep = "*3"; caps++; }
      let t = text;
      const isQ = t.replace(/\[[^\]]*\]/g, "").trim().endsWith("?");
      if (isQ && (who === "F" || who === "S" || who === "A")) {
        const bare = t.replace(/^\s*(\[[^\]]*\]\s*)+/, "");
        t = QTAG + " " + bare; qt++; newClips.add(bare);
        const nx = (lines[i + 1] || "").trim().match(LINE);
        if (nx && (nx[1] === "F") && !nx[5].replace(/\[[^\]]*\]/g, "").trim().endsWith("?") && who !== "A") review.push(`${id}: ${bare}   ->   ${nx[5].replace(/^\s*(\[[^\]]*\]\s*)+/, "")}`);
      }
      l = `${who}${rep || ""}${plus}: ${t}`;
    }
    out.push(l);
  }
  flush();
  T.caps += caps; T.qtags += qt;
  if (!DRY) {
    fs.mkdirSync(BAK, { recursive: true });
    if (!fs.existsSync(path.join(BAK, f))) fs.copyFileSync(path.join(DIR, f), path.join(BAK, f));
    fs.writeFileSync(path.join(DIR, f), out.join("\n").replace(/\n*$/, "\n"));
  }
  T.done++;
}
T.chars = [...newClips].reduce((n, s) => n + s.length, 0);
console.log(`\nScripts found: ${T.files}   converted: ${T.done}   already done / skipped: ${T.skipped}`);
console.log(`  repeats capped at 3: ${T.caps}   long intros shortened: ${T.intros}   question lines given the rising voice: ${T.qtags}`);
console.log(`  new question clips to record: about ${newClips.size} (${T.chars.toLocaleString()} characters), plus the new intros`);
console.log(`  possible question-and-reply pairs left for you to review: ${review.length}`);
if (!DRY) { fs.writeFileSync(path.join(HERE, "pairs-to-review.txt"), "Question line -> the line right after it. Real pair? Then it should be taught as a pair (Q: line, then F+: line).\n\n" + review.join("\n") + "\n"); console.log(`  originals saved in BACKUPS\\overhaul-scripts ; review list: tools\\overhaul\\pairs-to-review.txt`); }
else console.log("  (dry run: nothing was written)");
