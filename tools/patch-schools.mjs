// French for Schools: 100 lessons at every level A0 to B2. Updates the Schools home page (4 sets of 25 lessons open for A0) and gives each A0 writing lesson its own grammar point.
// Safe to run again. Run from the project folder:  node tools/patch-schools.mjs
import fs from "fs"; import path from "path";
const root = process.cwd(); let bad = 0;
const GRA0 = fs.readFileSync(path.join(root, "tools", "schools-grammar.json"), "utf8");
function edit(rel, pairs, marker) {
  const f = path.join(root, rel); if (!fs.existsSync(f)) { console.error("Missing file: " + rel); bad++; return; }
  let t = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n"); if (t.indexOf(marker) >= 0) { console.log("Already done: " + rel); return; }
  for (const [a, b] of pairs) { if (t.indexOf(a) < 0) { console.error("Could not find the right place in " + rel + ": " + a.slice(0, 70)); bad++; return; } t = t.split(a).join(b); }
  fs.writeFileSync(f, t); console.log("Updated: " + rel);
}
edit("public/schools/home.html", [
  ["async function render() {\n  const built = BUILT.includes(level), unlocked = canOpen(level), full = hasFull(level);", "const LESSONS_BY = { a0: 100, a1: 100, a2: 100, b1: 100, b2: 100 }; /*SBSCH100*/\nasync function render() {\n  const built = BUILT.includes(level), unlocked = canOpen(level), full = hasFull(level), LESSONS = LESSONS_BY[level] || 25;"],
  ['let total = 0; for (let i = 1; i <= 25; i++) if (done[level + "_" + i]) total++;', 'let total = 0; for (let i = 1; i <= LESSONS; i++) if (done[level + "_" + i]) total++;'],
  ['const next = (() => { for (let i = 1; i <= 25; i++) if (!done[level + "_" + i]) return i; return 0; })();', 'const next = (() => { for (let i = 1; i <= LESSONS; i++) if (!done[level + "_" + i]) return i; return 0; })();'],
  ["const real = built && setIdx === 0;", "const real = built && setIdx * 25 < LESSONS;"],
  ["total === 25", "total === LESSONS"],
  ["(k < 2 || staff)", "(k * 25 < LESSONS || staff)"],
  ['BUILT = ["a0", "a1", "a2"]', 'BUILT = ["a0", "a1", "a2", "b1", "b2"]'],
], "SBSCH100");
edit("public/schools/write-lesson.js", [
  ...["a0","a1","a2","b1","b2"].flatMap(l => [3,7,11,15,19,23].map(n => ['"' + l + ':' + n + '": ', '"' + l + 'x:' + n + '": '])),
  ["\nfunction norm(s) {", "\nObject.assign(GR, GRA0); /*SBSCH100*/\nfunction norm(s) {"],
  ["const GR = {", "const GRA0 = " + GRA0 + ";\nconst GR = {"],
], "SBSCH100");
if (bad) { console.error("\\nSchools A0 was not fully updated. Send me the lines above."); process.exit(1); }
console.log("French for Schools now has 100 lessons at every level (A0 to B2).");
