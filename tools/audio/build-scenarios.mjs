// Records the voices for the scenario practice scenes (version 2): the teacher sets the scene (Eryn), a boy, a girl, a woman and a man for the people in it.
// Usage: node build-scenarios.mjs [--force]   (needs ELEVENLABS_API_KEY). Clips that already exist are skipped unless --force. Exit 42 = out of credits.
import fs from "fs"; import os from "os"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), key = process.env.ELEVENLABS_API_KEY, force = process.argv.includes("--force");
const dir = path.join(here, "scripts-scenario"), out = path.resolve(here, "..", "..", "public", "assets", "audio", "lp", "scenario");
fs.mkdirSync(out, { recursive: true });
const vf = path.join(here, "scene-voices.json");
const V = JSON.parse(fs.readFileSync(fs.existsSync(vf) ? vf : path.join(here, "scene-voices.default.json"), "utf8"));
/* a voice that is not in the account would stop the build: fall back to Eryn (adult) or Mira (children) and say so */
for (const tok of Object.keys(V)) {
  try { const r = await fetch(`https://api.elevenlabs.io/v2/voices?search=${encodeURIComponent(V[tok])}&page_size=50`, { headers: { "xi-api-key": key } }); const j = await r.json();
    if (!(j.voices || []).some(v => v.name.toLowerCase().startsWith(V[tok].toLowerCase()))) { const fb = (tok === "BOY" || tok === "GIRL") ? "Mira" : "Eryn"; console.log(`Voice "${V[tok]}" (${tok}) is not in your account, using ${fb} instead.`); V[tok] = fb; } } catch (e) { }
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sbsc-")); let made = 0;
for (const f of fs.readdirSync(dir).filter(x => /_v2_.*\.txt$/.test(x)).sort()) {
  const name = f.replace(/\.txt$/, "");
  if (!force && fs.existsSync(path.join(out, name + ".mp3"))) { console.log("have " + name); continue; }
  let t = fs.readFileSync(path.join(dir, f), "utf8"); for (const tok of Object.keys(V)) t = t.split("{" + tok + "}").join(V[tok]);
  const sp = path.join(tmp, f); fs.writeFileSync(sp, t);
  console.log("\n=== " + name);
  const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-les-petits", "--lesson", "1", "--name", name, "--script", sp, "--outdir", out, "--notag"], { stdio: "inherit", env: process.env });
  if (r.status === 42) { console.log("\nOut of credits. Top up and run it again: it carries on."); process.exit(42); }
  if (r.status) { console.log("\nFAILED on " + name + ". Send me the lines above."); process.exit(1); }
  made++;
}
console.log("\nDone. Recorded " + made + " clips.");
