// Les Petits lesson 1: records the new English teacher lines for the three-step greeting drill (repeat, answer, start).
// The French stays exactly as you approved it (already in the project). Needs ELEVENLABS_API_KEY. Exit 42 = out of credits. Safe to run again: it only records what is missing.
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
let ffmpeg = "ffmpeg"; try { ffmpeg = (await import("ffmpeg-static")).default || "ffmpeg"; } catch { }
const out = path.resolve(here, "..", "..", "public", "assets", "audio", "lp", "pd"), tmp = path.join(here, "pd-tmp"), scripts = path.join(here, "scripts-pd");
for (const d of [out, tmp]) fs.mkdirSync(d, { recursive: true });
const need = fs.readdirSync(scripts).filter(f => f.endsWith(".txt")).map(f => f.slice(0, -4)).sort();
function run(args) { const r = spawnSync(ffmpeg, ["-y", "-loglevel", "error", ...args]); if (r.status) throw new Error("ffmpeg: " + r.stderr); }
function norm(src, dst) {
  const p = spawnSync(ffmpeg, ["-nostats", "-i", src, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]), s = String(p.stderr);
  const m = /\{[^{}]*"input_i"[^{}]*\}/.exec(s); let f = "loudnorm=I=-14:TP=-1.5:LRA=11";
  if (m) { const j = JSON.parse(m[0]); f += `:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`; }
  run(["-i", src, "-af", f, "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k", dst]);
}
/* the lines were first recorded without an accent: re-record them once, in Mira with an American accent */
const stamp = path.join(out, ".voice-american-mira");
if (!fs.existsSync(stamp)) for (const n of need) { const f = path.join(out, n + ".mp3"); if (fs.existsSync(f)) fs.rmSync(f); }
let made = 0;
for (const name of need) {
  const dst = path.join(out, name + ".mp3");
  if (fs.existsSync(dst) && fs.statSync(dst).size > 2000) continue;
  console.log("\n=== recording: " + name);
  const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-les-petits", "--lesson", "1", "--name", "pd_" + name, "--script", path.join(scripts, name + ".txt"), "--outdir", tmp, "--notag"], { stdio: "inherit", env: process.env });
  if (r.status === 42) { console.log("\nOut of credits. Top up and run it again: it carries on where it stopped."); process.exit(42); }
  if (r.status) { console.log("\nFAILED recording " + name + ". Send me the lines above."); process.exit(1); }
  const raw = path.join(tmp, "pd_" + name + ".mp3");
  if (!fs.existsSync(raw)) { console.error("The recording for " + name + " is missing."); process.exit(1); }
  norm(raw, dst); made++;
}
const missing = need.filter(n => !fs.existsSync(path.join(out, n + ".mp3")) || fs.statSync(path.join(out, n + ".mp3")).size < 2000);
if (missing.length) { console.error("\nStill missing: " + missing.join(", ")); process.exit(1); }
for (const f of ["bonjour", "salut", "aurevoir"]) for (const x of ["_p1.mp3", "_p1.json", "_q.mp3", "_a.mp3"]) if (!fs.existsSync(path.join(out, f + x))) { console.error("The French part is missing: " + f + x); process.exit(1); }
fs.writeFileSync(stamp, "Mira, American accent\n");
console.log("\nAll " + need.length + " new teacher lines are ready (" + made + " recorded now).");
