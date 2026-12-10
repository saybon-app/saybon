// Les Petits lesson 1: the greetings taught as question + reply pairs, in Mira's voice, with the approved voice recipes.
// Rebuilds lesson1_drill_bonjour / salut / aurevoir (the old ones are kept in tools/audio/backup-pairs).
// Usage: node build-lp-pairs.mjs   (needs ELEVENLABS_API_KEY). Exit 42 = out of credits.
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "..", "..", "public", "assets", "audio", "lp"), bak = path.join(here, "backup-pairs");
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(bak, { recursive: true });
let made = 0;
for (const w of ["bonjour", "salut", "aurevoir"]) {
  const name = "lesson1_drill_" + w;
  for (const ext of [".mp3", ".json"]) { const f = path.join(out, name + ext), b = path.join(bak, name + ext); if (fs.existsSync(f) && !fs.existsSync(b)) fs.copyFileSync(f, b); }
  console.log("\n=== " + name);
  const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-les-petits", "--lesson", "1", "--name", name, "--script", path.join(here, "scripts", "LP1_pair_" + w + ".txt"), "--outdir", out, "--notag"], { stdio: "inherit" });
  if (r.status === 42) { console.log("\nOut of credits. Top up and run it again: it carries on."); process.exit(42); }
  if (r.status) { console.log("\nFAILED on " + name + ". Send me the lines above."); process.exit(1); }
  made++;
}
console.log("\nDone. Rebuilt " + made + " clips.");
