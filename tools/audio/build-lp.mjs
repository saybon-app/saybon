// Les Petits: records the teacher and French lines for the new three-step lessons, one lesson at a time in order.
// If the credits run out it stops cleanly, keeps what is finished, and only switches on the lessons that are complete.
// Needs ELEVENLABS_API_KEY. Exit 0 = finished or stopped cleanly (see the summary lines). Safe to run again.
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..", "..");
let ffmpeg = "ffmpeg"; try { ffmpeg = (await import("ffmpeg-static")).default || "ffmpeg"; } catch { }
const pd = path.join(root, "public", "assets", "audio", "lp", "pd"), lp = path.join(root, "public", "assets", "audio", "lp"), tmp = path.join(here, "pd-tmp"), scripts = path.join(here, "scripts-pd");
for (const d of [pd, tmp]) fs.mkdirSync(d, { recursive: true });
spawnSync("node", [path.join(here, "gen-pd.mjs")], { stdio: "inherit" });
const M = JSON.parse(fs.readFileSync(path.join(here, "lp-words.full.json"), "utf8"));
const scd = path.join(root, "public", "assets", "audio", "lp", "scenario"); fs.mkdirSync(scd, { recursive: true });
const dir = n => n.startsWith("sc") ? scd : pd;
const ok = n => { const f = path.join(dir(n), n + ".mp3"); return fs.existsSync(f) && fs.statSync(f).size > 2000; };
function run(args) { const r = spawnSync(ffmpeg, ["-y", "-loglevel", "error", ...args]); if (r.status) throw new Error("ffmpeg: " + r.stderr); }
function norm(src, dst) {
  const p = spawnSync(ffmpeg, ["-nostats", "-i", src, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]), s = String(p.stderr);
  const m = /\{[^{}]*"input_i"[^{}]*\}/.exec(s); let f = "loudnorm=I=-14:TP=-1.5:LRA=11";
  if (m) { const j = JSON.parse(m[0]); f += `:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`; }
  run(["-i", src, "-af", f, "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k", dst]);
}
/* the shared English lines (listen again, sorry, go ...) must already be in place from lesson 1 */
const shared = ["rep_intro", "rp_1", "rp_2", "rp_3", "again", "last", "ok_1", "ok_2", "ok_3", "ok_4", "go", "sorry", "louder", "listen_again", "try_again", "p3_again", "move_on"];
const scShared = ["sc_end_good", "sc_end_ok", "sc_retry", "sc_louder"];
for (const n of scShared) { if (ok(n)) continue; console.log("\n=== shared scenario line: " + n); const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-les-petits", "--lesson", "1", "--name", "pd_" + n, "--script", path.join(scripts, n + ".txt"), "--outdir", tmp, "--notag"], { stdio: "inherit", env: process.env }); if (r.status === 42) { console.log("Credits ran out before the shared scenario lines."); process.exit(0); } if (r.status) break; const raw = path.join(tmp, "pd_" + n + ".mp3"); if (fs.existsSync(raw)) norm(raw, path.join(dir(n), n + ".mp3")); }
const lack = shared.filter(n => !ok(n)); if (lack.length) { console.error("Shared lines missing: " + lack.join(", ")); process.exit(1); }
let stopped = false, made = 0, chars = 0;
for (const ln of Object.keys(M.files).sort((a, b) => a - b)) {
  if (stopped) break;
  for (const name of M.files[ln]) {
    if (ok(name)) continue;
    console.log("\n=== lesson " + ln + ": recording " + name);
    const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-les-petits", "--lesson", "1", "--name", "pd_" + name, "--script", path.join(scripts, name + ".txt"), "--outdir", tmp, "--notag"], { stdio: "inherit", env: process.env });
    if (r.status === 42) { stopped = true; break; }
    if (r.status) { console.log("\nA recording failed (" + name + "). Skipping this lesson for now."); break; }
    const raw = path.join(tmp, "pd_" + name + ".mp3");
    if (!fs.existsSync(raw)) { console.log("Recording missing for " + name); break; }
    norm(raw, path.join(dir(name), name + ".mp3")); made++;
  }
}
/* switch on only the lessons that are complete */
const ready = scShared.every(ok) ? Object.keys(M.files).filter(ln => M.files[ln].every(ok)) : [];
const W = {}, NEW = {}, T = {}, I = {}, SC = {};
for (const ln of ready) {
  for (const k of Object.keys(M.NEWMAP)) if (k.startsWith(ln + "-")) NEW[k] = M.NEWMAP[k];
  for (const w of Object.keys(M.W)) if (M.NEWMAP[ln + "-2"] === w || M.NEWMAP[ln + "-3"] === w || M.NEWMAP[ln + "-4"] === w) { W[w] = M.W[w]; T[w] = M.titles[w]; }
  fs.copyFileSync(path.join(pd, M.INTRO[ln] + ".mp3"), path.join(lp, "lesson" + ln + "_part1.mp3"));
  I[ln] = M.INTRO[ln]; SC[ln] = M.SCN[ln];
}
fs.writeFileSync(path.join(root, "public", "levels", "scene-petits", "lp-words.js"), "/* Les Petits: new three-step lessons that are fully recorded. Written by tools/audio/build-lp.mjs */\nwindow.SBPD_WORDS=" + JSON.stringify(W) + ";\nwindow.SBPD_NEW=" + JSON.stringify(NEW) + ";\nwindow.SBPD_TITLES=" + JSON.stringify(T) + ";\nwindow.SBPD_READY=" + JSON.stringify(ready.map(Number)) + ";\nwindow.SBPD_SCN=" + JSON.stringify(SC) + ";\n");
const waiting = Object.keys(M.files).filter(l => !ready.includes(l));
const status = "Les Petits new lessons ready: " + (ready.join(", ") || "none") + "\nStill waiting for credits: " + (waiting.join(", ") || "none") + "\n";
fs.writeFileSync(path.join(root, "tools", "audio", "LP-STATUS.txt"), status);
console.log("\n" + (stopped ? "Credits ran out. " : "") + made + " lines recorded now.\n" + status);
