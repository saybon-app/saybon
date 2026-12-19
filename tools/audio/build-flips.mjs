// Regular lessons (A0 Tout Public, A1-C2): records the "flip" practice (question, answer, then you ask and I answer) from tools/audio/scripts-new/L<N>_<level>_flip.txt.
// Output: public/assets/audio/lessons/L<N>_<level>_flip.mp3 and .json (the .json marks the learner's turns). Existing clips are skipped, nothing old is touched.
// It works in order (lesson 1 first, across the levels) and STOPS BEFORE the next clip would pass the credit budget, so it never half-records a lesson.
// Usage: node tools/audio/build-flips.mjs [--budget 7000] [--dry]      Exit 42 = out of credits (finished clips are kept).
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..", "..");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const BUDGET = parseInt(arg("--budget", "7000")), DRY = process.argv.includes("--dry");
const out = path.join(root, "public", "assets", "audio", "lessons"), dir = path.join(here, "scripts-new");
fs.mkdirSync(out, { recursive: true });
const order = ["a0", "a1", "a2", "b1", "b2", "c1", "c2"];
const jobs = fs.readdirSync(dir).map(f => f.match(/^L(\d+)_([a-c]\d)_flip\.txt$/)).filter(Boolean)
  .map(m => ({ n: +m[1], l: m[2], file: m[0], name: `L${m[1]}_${m[2]}_flip` }))
  .sort((x, y) => x.n - y.n || order.indexOf(x.l) - order.indexOf(y.l));
const cost = t => t.replace(/\[turn:[^\]]*\]/gi, "").replace(/\s+/g, " ").trim().length;
let used = 0, made = 0, kept = 0, left = 0;
for (const j of jobs) {
  if (fs.existsSync(path.join(out, j.name + ".mp3")) && fs.existsSync(path.join(out, j.name + ".json"))) { kept++; continue; }
  const c = cost(fs.readFileSync(path.join(dir, j.file), "utf8"));
  if (used + c > BUDGET) { left++; continue; }
  console.log(`\n=== ${j.name} (about ${c} credits)`);
  const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", j.l, "--lesson", String(j.n), "--name", j.name, "--script", path.join(dir, j.file), "--outdir", out, ...(DRY ? ["--dry"] : [])], { stdio: "inherit" });
  if (r.status === 42) { console.log("\n*** OUT OF CREDITS. Finished clips are kept. Top up and run again. ***"); process.exit(42); }
  if (r.status) { console.log(`\nFAILED on ${j.name}. Send me the lines above.`); process.exit(1); }
  used += c; made++;
}
console.log(`\nDone. Recorded ${made} (about ${used} credits), already there ${kept}, still waiting ${left} (over this budget).`);
