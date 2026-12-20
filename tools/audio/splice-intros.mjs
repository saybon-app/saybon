// Les Petits lesson 1: gives Salut and Au revoir a new spoken introduction ("Now we move on to ...") and keeps EVERYTHING ELSE in those two recordings exactly as you approved it.
// The approved recordings are copied once to tools/audio/backup-drills and always used as the source, so running this again is safe.
// Needs ELEVENLABS_API_KEY. Exit 42 = out of credits.
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
let ffmpeg = "ffmpeg"; try { ffmpeg = (await import("ffmpeg-static")).default || "ffmpeg"; } catch { }
const out = path.resolve(here, "..", "..", "public", "assets", "audio", "lp"), bak = path.join(here, "backup-drills"), tmp = path.join(here, "intro-tmp");
for (const d of [bak, tmp]) fs.mkdirSync(d, { recursive: true });
const dry = process.argv.includes("--dry");
const probe = (f) => { const r = spawnSync(ffmpeg, ["-i", f]); const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(String(r.stderr)); return m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : 0; };
function run(args) { const r = spawnSync(ffmpeg, ["-y", "-loglevel", "error", ...args]); if (r.status) throw new Error("ffmpeg: " + r.stderr); }
function silences(f) { const r = spawnSync(ffmpeg, ["-i", f, "-af", "silencedetect=noise=-45dB:d=0.25", "-f", "null", "-"]); const s = String(r.stderr), a = [], re = /silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g; let m; while ((m = re.exec(s))) a.push({ s: +m[1], e: +m[2], d: +m[3] }); return a; }
let done = 0;
for (const w of ["salut", "aurevoir"]) {
  const name = "lesson1_drill_" + w, cur = path.join(out, name), orig = path.join(bak, name);
  for (const ext of [".mp3", ".json"]) if (!fs.existsSync(orig + ext)) { if (!fs.existsSync(cur + ext)) { console.error("Missing " + cur + ext); process.exit(1); } fs.copyFileSync(cur + ext, orig + ext); }
  console.log("\n=== " + name);
  const sil = silences(orig + ".mp3").find((x) => x.s > 2 && x.d >= 0.6);
  if (!sil) { console.error("Could not find where the old introduction ends. Nothing was changed."); process.exit(1); }
  const cut = sil.s; console.log("  old introduction ends at " + cut.toFixed(2) + " s");
  let intro = path.join(tmp, "intro_" + w + ".mp3");
  if (!dry) {
    const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-les-petits", "--lesson", "1", "--name", "intro_" + w, "--script", path.join(here, "scripts", "LP1_intro_" + w + ".txt"), "--outdir", tmp, "--notag"], { stdio: "inherit", env: process.env });
    if (r.status === 42) { console.log("\nOut of credits. Top up and run it again: it carries on."); process.exit(42); }
    if (r.status) { console.log("\nFAILED recording the new introduction. Send me the lines above."); process.exit(1); }
  } else run(["-f", "lavfi", "-i", "sine=frequency=440:duration=6.5", "-ar", "44100", "-ac", "1", intro]);
  const nd = probe(intro); if (!nd) { console.error("The new introduction is empty."); process.exit(1); }
  const o = path.join(tmp, name + ".new.mp3");
  run(["-i", intro, "-i", orig + ".mp3", "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=mono[a];[1:a]atrim=start=${cut},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=mono[b];[a][b]concat=n=2:v=0:a=1[o]`, "-map", "[o]", "-b:a", "128k", o]);
  const j = JSON.parse(fs.readFileSync(orig + ".json", "utf8")), delta = nd - cut;
  const nj = { dur: +(j.dur + delta).toFixed(2), gaps: j.gaps.map((g) => [+(g[0] + delta).toFixed(2), +(g[1] + delta).toFixed(2)]) };
  /* hard check: the new file has the right length and every learner turn really is silent */
  const len = probe(o); if (Math.abs(len - nj.dur) > 0.25) { console.error("Length check failed (" + len.toFixed(2) + " vs " + nj.dur + "). Nothing was changed."); process.exit(1); }
  const ns = silences(o);
  for (const g of nj.gaps) if (!ns.some((x) => x.s <= g[0] + 0.15 && x.e >= g[1] - 0.15)) { console.error("A learner turn does not line up with a silence (" + g.join("-") + "). Nothing was changed."); process.exit(1); }
  if (dry) { fs.copyFileSync(o, path.join(tmp, name + ".dry.mp3")); fs.writeFileSync(path.join(tmp, name + ".dry.json"), JSON.stringify(nj)); console.log("  (dry run) checked OK, new length " + nj.dur + " s, turns " + JSON.stringify(nj.gaps)); done++; continue; }
  fs.copyFileSync(o, cur + ".mp3"); fs.writeFileSync(cur + ".json", JSON.stringify(nj));
  console.log("  done: new length " + nj.dur + " s, turns " + JSON.stringify(nj.gaps)); done++;
}
console.log("\nDone. Updated " + done + " recordings.");
