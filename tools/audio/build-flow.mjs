// SayBon new lesson format: records the teacher lines and the French pairs for one lesson (Eryn), fits the SayBon theme under the intro.
// Use:  node tools/audio/build-flow.mjs a0-l1      Needs ELEVENLABS_API_KEY. Exit 42 = out of credits. Safe to run again: it only records what is missing.
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
import { fitTheme } from "./fit-theme.mjs";
const here = path.dirname(fileURLToPath(import.meta.url));
let ffmpeg = "ffmpeg"; try { ffmpeg = (await import("ffmpeg-static")).default || "ffmpeg"; } catch { }
const lesson = process.argv[2]; if (!lesson) { console.log("use: node tools/audio/build-flow.mjs a0-l1"); process.exit(1); }
const root = path.join(here, "flow"), tmp = path.join(here, "flow-tmp"), audio = path.resolve(here, "..", "..", "public", "assets", "audio", "flow");
fs.mkdirSync(tmp, { recursive: true });
function run(args) { const r = spawnSync(ffmpeg, ["-y", "-loglevel", "error", ...args]); if (r.status) throw new Error("ffmpeg: " + r.stderr); }
function norm(src, dst) {
  const p = spawnSync(ffmpeg, ["-nostats", "-i", src, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]), s = String(p.stderr);
  const m = /\{[^{}]*"input_i"[^{}]*\}/.exec(s); let f = "loudnorm=I=-14:TP=-1.5:LRA=11";
  if (m) { const j = JSON.parse(m[0]); f += `:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`; }
  run(["-i", src, "-af", f, "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k", dst]);
}
const jobs = [];
function add(dir, out, skipNames = []) { if (!fs.existsSync(dir)) return; fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".txt")).sort()) { const n = f.slice(0, -4); if (!skipNames.includes(n)) jobs.push({ n, txt: path.join(dir, f), dst: path.join(out, n + ".mp3") }); } }
add(path.join(root, "common"), path.join(audio, "common"));
add(path.join(root, lesson, "en"), path.join(audio, lesson), ["intro"]);
add(path.join(root, lesson, "fr"), path.join(audio, lesson));
add(path.join(root, lesson, "scenario"), path.join(audio, lesson, "scenario"));
const ok = f => fs.existsSync(f) && fs.statSync(f).size > 2000;
let made = 0;
function record(name, txt, dst, doNorm = true) {
  console.log("\n=== recording: " + name);
  const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-tout-public", "--lesson", "1", "--name", "flow_" + name, "--script", txt, "--outdir", tmp, "--notag"], { stdio: "inherit", env: process.env });
  if (r.status === 42) { console.log("\nOut of credits. Top up and run it again: it carries on where it stopped."); process.exit(42); }
  if (r.status) { console.log("\nFAILED recording " + name + ". Send me the lines above."); process.exit(1); }
  const raw = path.join(tmp, "flow_" + name + ".mp3"); if (!fs.existsSync(raw)) { console.error("The recording for " + name + " is missing."); process.exit(1); }
  if (doNorm) norm(raw, dst); else fs.copyFileSync(raw, dst);
}
for (const j of jobs) { if (ok(j.dst)) continue; record(j.n, j.txt, j.dst); made++; }
/* the intro: voice first, then the SayBon theme fitted under it */
const introTxt = path.join(root, lesson, "en", "intro.txt"), introOut = path.join(audio, lesson, "intro.mp3");
if (fs.existsSync(introTxt)) {
  fs.mkdirSync(path.dirname(introOut), { recursive: true });
  if (!ok(introOut)) {
    const vo = path.join(tmp, "intro-voice.mp3"); record("intro", introTxt, vo); made++;
    const info = fitTheme(vo, introOut); console.log("Intro with music: " + Math.round(info.totalSeconds) + " s (voice " + Math.round(info.voiceSeconds) + " s)");
  }
}
const missing = [...jobs.map(j => j.dst), introOut].filter(f => fs.existsSync(path.dirname(f)) && !ok(f));
if (missing.length) { console.error("\nStill missing: " + missing.join(", ")); process.exit(1); }
console.log("\nAll lines for " + lesson + " are ready (" + made + " recorded now).");
