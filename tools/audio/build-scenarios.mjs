// Records the voices for the scenario practice scenes (friend = Mira, teacher = Eryn, narrator = Mira).
// Usage: node build-scenarios.mjs   (needs ELEVENLABS_API_KEY). Clips that already exist are skipped. Exit 42 = out of credits.
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, "scripts-scenario"), out = path.resolve(here, "..", "..", "public", "assets", "audio", "lp", "scenario");
fs.mkdirSync(out, { recursive: true });
let made = 0;
for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".txt")).sort()) {
  const name = f.replace(/\.txt$/, "");
  if (fs.existsSync(path.join(out, name + ".mp3"))) { console.log("have " + name); continue; }
  console.log("\n=== " + name);
  const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-les-petits", "--lesson", "1", "--name", name, "--script", path.join(dir, f), "--outdir", out, "--notag"], { stdio: "inherit", env: process.env });
  if (r.status === 42) { console.log("\nOut of credits. Top up and run it again: it carries on."); process.exit(42); }
  if (r.status) { console.log("\nFAILED on " + name + ". Send me the lines above."); process.exit(1); }
  made++;
}
console.log("\nDone. Recorded " + made + " clips.");
