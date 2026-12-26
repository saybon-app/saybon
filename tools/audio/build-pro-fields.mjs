// Records every spoken line for the Professionals field lessons 1 to 5. Safe to run again: it only records what is missing.
// Use:  node tools/audio/build-pro-fields.mjs            (all)      or    node tools/audio/build-pro-fields.mjs a0 a1     (only those levels)
// Needs ELEVENLABS_API_KEY. If the credits run out it stops cleanly (exit 42); top up and run it again.
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, "..", "..");
const audio = path.join(repo, "public", "assets", "audio", "flow");
const GENERIC = ["welcome", "brief3", "end_good", "end_ok", "retry", "louder"];
const ok = f => fs.existsSync(f) && fs.statSync(f).size > 2000;
const LV = ["a0", "a1", "a2", "b1", "b2", "c1", "c2"];
const want = process.argv.slice(2).map(s => s.toLowerCase());
const order = LV.filter(l => !want.length || want.includes(l));
const all = fs.readdirSync(path.join(here, "flow")).map(d => /^pro-([a-z]+)-(a0|a1|a2|b1|b2|c1|c2)-(\d)$/.exec(d)).filter(Boolean);
let out = 0;
for (const lv of order) {
  const list = all.filter(m => m[2] === lv).sort((a, b) => (+a[3] - +b[3]) || a[1].localeCompare(b[1]));
  for (const m of list) {
    const d = m[0];
    for (const g of GENERIC) { const src = path.join(audio, "a0-l1", "scenario", g + ".mp3"), dst = path.join(audio, d, "scenario", g + ".mp3"); if (ok(src) && !ok(dst)) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); } }
    console.log("\n##### " + d);
    const r = spawnSync("node", [path.join(here, "build-flow.mjs"), d], { stdio: "inherit", env: process.env });
    if (r.status === 42) { console.log("\nOut of credits at " + d + ". Top up and run the same command again: it carries on from here."); out = 42; break; }
    if (r.status) { console.log("\nFAILED at " + d + ". Send me the lines above."); process.exit(1); }
  }
  if (out) break;
}
if (out) process.exit(42);
console.log("\nAll lines for the Professionals field lessons (" + order.join(", ").toUpperCase() + ") are recorded.");
