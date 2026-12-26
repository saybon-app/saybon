// Records every spoken line for the whole of A0 (lessons 2-56) and the reading lessons. Safe to run again: it only records what is missing.
// Use:  node tools/audio/build-a0-all.mjs      Needs ELEVENLABS_API_KEY. If the credits run out it stops cleanly (exit 42); top up and run it again.
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, "..", "..");
const audio = path.join(repo, "public", "assets", "audio", "flow"), lessonsDir = path.join(repo, "public", "assets", "audio", "lessons");
const GENERIC = ["welcome", "brief3", "end_good", "end_ok", "retry", "louder"];
const ok = f => fs.existsSync(f) && fs.statSync(f).size > 2000;
const only = process.argv[2] ? new Set(process.argv.slice(2).map(Number)) : null;
let out = 0;
const spoken = fs.readdirSync(path.join(here, "flow")).map(d => /^a0-l(\d+)$/.exec(d)).filter(Boolean).map(m => +m[1]).sort((a, b) => a - b);
for (const n of spoken) {
  if (only && !only.has(n)) continue;
  const d = "a0-l" + n;
  if (n !== 1) for (const g of GENERIC) { const src = path.join(audio, "a0-l1", "scenario", g + ".mp3"), dst = path.join(audio, d, "scenario", g + ".mp3"); if (ok(src) && !ok(dst)) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); } }
  console.log("\n##### Lesson " + n);
  const r = spawnSync("node", [path.join(here, "build-flow.mjs"), d], { stdio: "inherit", env: process.env });
  if (r.status === 42) { console.log("\nOut of credits at lesson " + n + ". Top up and run the same command again: it carries on from here."); out = 42; break; }
  if (r.status) { console.log("\nFAILED at lesson " + n + ". Send me the lines above."); process.exit(1); }
}
if (!out && !only) {
  const texts = JSON.parse(fs.readFileSync(path.join(here, "a0-reading-texts.json"), "utf8")), tmp = path.join(here, "flow-tmp"); fs.mkdirSync(tmp, { recursive: true }); fs.mkdirSync(lessonsDir, { recursive: true });
  console.log("\n##### Reading lessons");
  for (const [name, text] of texts) {
    const dst = path.join(lessonsDir, name + ".mp3"); if (ok(dst)) continue;
    const sc = path.join(tmp, name + ".txt"); fs.writeFileSync(sc, text + "\n");
    const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-tout-public", "--lesson", "1", "--name", name, "--script", sc, "--outdir", lessonsDir, "--notag"], { stdio: "inherit", env: process.env });
    if (r.status === 42) { console.log("\nOut of credits during the reading lessons. Top up and run the same command again."); out = 42; break; }
    if (r.status) { console.log("\nFAILED recording " + name + ". Send me the lines above."); process.exit(1); }
  }
}
if (out) process.exit(42);
console.log("\nAll A0 lines are recorded.");
