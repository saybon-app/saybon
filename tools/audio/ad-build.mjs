// Records the teacher and French lines for the regular levels, one lesson at a time, emptiest level first (C2, C1, B2, B1, A2, A1, Tout Public).
// If the credits run out it stops cleanly, keeps what is finished, and only switches on lessons that are completely recorded.
// Needs ELEVENLABS_API_KEY. Safe to run again: it carries on where it stopped.
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
import { gen, TRACKS, TOTAL } from "./ad-gen.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..", "..");
let ffmpeg = "ffmpeg"; try { ffmpeg = (await import("ffmpeg-static")).default || "ffmpeg"; } catch { }
const lpPd = path.join(root, "public", "assets", "audio", "lp", "pd"), lpSc = path.join(root, "public", "assets", "audio", "lp", "scenario");
const tmp = path.join(here, "ad-tmp"); fs.mkdirSync(tmp, { recursive: true });
const only = process.env.AD_NOREC ? [] : (process.argv[2] && TRACKS.includes(process.argv[2]) ? [process.argv[2]] : TRACKS);
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const netDown = () => spawnSync("node", ["-e", "require('dns').lookup('api.elevenlabs.io',e=>process.exit(e?1:0))"], { timeout: 15000 }).status !== 0;
let offline = false;
function run(args) { const r = spawnSync(ffmpeg, ["-y", "-loglevel", "error", ...args]); if (r.status) throw new Error("ffmpeg: " + r.stderr); }
function norm(src, dst) {
  const p = spawnSync(ffmpeg, ["-nostats", "-i", src, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]), s = String(p.stderr);
  const m = /\{[^{}]*"input_i"[^{}]*\}/.exec(s); let f = "loudnorm=I=-14:TP=-1.5:LRA=11";
  if (m) { const j = JSON.parse(m[0]); f += `:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`; }
  run(["-i", src, "-af", f, "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k", dst]);
}
const sharedPd = ["rep_intro", "rp_1", "rp_2", "rp_3", "again", "last", "ok_1", "ok_2", "ok_3", "ok_4", "go", "sorry", "louder", "listen_again", "try_again", "p3_again", "move_on"];
const sharedSc = ["sc_end_good", "sc_end_ok", "sc_retry", "sc_louder"];
const base = t => path.join(root, "public", "assets", "audio", "ad", t);
const dirOf = (t, n) => path.join(base(t), n.startsWith("sc") ? "scenario" : "pd");
const ok = (t, n) => { const f = path.join(dirOf(t, n), n + ".mp3"); return fs.existsSync(f) && fs.statSync(f).size > 2000; };
const G = {}; for (const t of TRACKS) { G[t] = gen(t, here); for (const d of ["pd", "scenario"]) fs.mkdirSync(path.join(base(t), d), { recursive: true }); }
/* the shared English lines come from Les Petits, copied once into each level */
let missingShared = [];
for (const t of TRACKS) {
  for (const n of sharedPd) { const s = path.join(lpPd, n + ".mp3"), d = path.join(base(t), "pd", n + ".mp3"); if (!fs.existsSync(d)) { if (fs.existsSync(s)) fs.copyFileSync(s, d); else missingShared.push(n); } }
  for (const n of sharedSc) { const s = path.join(lpSc, n + ".mp3"), d = path.join(base(t), "scenario", n + ".mp3"); if (!fs.existsSync(d)) { if (fs.existsSync(s)) fs.copyFileSync(s, d); else missingShared.push(n); } }
}
if (missingShared.length) { console.error("Shared Les Petits lines are missing (" + [...new Set(missingShared)].join(", ") + "). Run the Les Petits recording first."); process.exit(1); }
let stopped = false, made = 0;
/* rounds: one lesson from each level in turn (emptiest level first), so every level moves forward together */
const order = {}; for (const t of only) order[t] = Object.keys(G[t].files).map(Number).sort((a, b) => a - b);
const rounds = Math.max(0, ...only.map(t => order[t].length));
for (let pass = 0; pass < 2 && !stopped; pass++) for (let r = 0; r < rounds && !stopped; r++) {
  /* pass 0 records the lessons; pass 1 adds the "long sentence in pieces" clips once every lesson is done */
  for (const t of only) {
    if (stopped) break;
    const ln = order[t][r]; if (ln === undefined) continue;
    const SM = (JSON.parse(fs.readFileSync(path.join(here, "ad-meta.json"), "utf8"))[t] || {})[ln], master = SM && SM.same ? SM.same : null;
    for (const name of (pass ? (G[t].extra[ln] || []) : G[t].files[ln])) {
      if (ok(t, name)) continue;
      /* a lesson that is the same in several tracks (the shared Professionals core) is recorded once, in its master track, then copied */
      if (master && ok(master, name)) { fs.copyFileSync(path.join(dirOf(master, name), name + ".mp3"), path.join(dirOf(t, name), name + ".mp3")); continue; }
      const rt = master || t, sd = path.join(here, "scripts-ad", rt);
      console.log("\n=== round " + (r + 1) + ", " + t.toUpperCase() + " lesson " + ln + ": recording " + name + (master ? " (shared with " + master.toUpperCase() + ")" : ""));
      const attempt = () => spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-les-petits", "--lesson", "1", "--name", "ad_" + rt + "_" + name, "--script", path.join(sd, name + ".txt"), "--outdir", tmp, "--notag"], { stdio: "inherit", env: process.env });
      let rr = attempt();
      for (let k = 0; k < 2 && rr.status && rr.status !== 42; k++) {
        /* a failure is often just the internet dropping: wait until the connection is back (up to 5 minutes), then try again */
        let up = !netDown(); for (let w = 0; !up && w < 15; w++) { if (w === 0) console.log("\nThe internet connection seems to be down. Waiting for it to come back..."); sleep(20000); up = !netDown(); }
        if (!up) { offline = true; stopped = true; break; }
        console.log("\nTrying " + name + " again..."); rr = attempt();
      }
      if (offline) break;
      if (rr.status === 42) { stopped = true; break; }
      if (rr.status) { console.log("\nA recording failed (" + name + "). Moving on to the next lesson."); break; }
      const raw = path.join(tmp, "ad_" + rt + "_" + name + ".mp3");
      if (!fs.existsSync(raw)) { console.log("Recording missing for " + name); break; }
      norm(raw, path.join(dirOf(rt, name), name + ".mp3")); if (rt !== t) fs.copyFileSync(path.join(dirOf(rt, name), name + ".mp3"), path.join(dirOf(t, name), name + ".mp3")); made++;
    }
  }
}
/* switch on only the lessons that are completely recorded */
const outDir = path.join(root, "public", "levels", "adult"); fs.mkdirSync(outDir, { recursive: true });
const META = JSON.parse(fs.readFileSync(path.join(here, "ad-meta.json"), "utf8")), SILENT = Object.fromEntries(Object.entries(META).map(([k, d]) => [k, Object.entries(d).filter(([, v]) => v.silent).map(([n]) => +n)]));
const READY = {}, status = [];
for (const t of TRACKS) {
  const M = G[t], ready = Object.keys(M.files).map(Number).filter(ln => M.files[ln].every(n => ok(t, n)) && sharedSc.every(n => ok(t, n)));
  const W = {}, NEW = {}, T = {}, SC = {};
  for (const ln of ready) {
    for (const k of Object.keys(M.NEWMAP)) if (k.startsWith(ln + "-")) NEW[k] = M.NEWMAP[k];
    for (const k of [2, 3, 4]) { const w = M.NEWMAP[ln + "-" + k]; W[w] = M.W[w]; T[w] = M.titles[w]; if (W[w].pieces) { const pc = W[w].pieces, nm = []; for (let i = 1; i <= pc.q; i++) nm.push(w + "_q_p" + i); for (let i = 1; i <= pc.a; i++) nm.push(w + "_a_p" + i); if (!nm.every(n => ok(t, n))) { W[w] = Object.assign({}, W[w]); delete W[w].pieces; } } }
    fs.copyFileSync(path.join(dirOf(t, M.INTRO[ln]), M.INTRO[ln] + ".mp3"), path.join(base(t), "lesson" + ln + "_part1.mp3"));
    SC[ln] = M.SCN[ln];
  }
  READY[t] = ready.sort((a, b) => a - b);
  fs.writeFileSync(path.join(outDir, "ad-" + t + ".js"), "/* Regular level " + t.toUpperCase() + ": spoken lessons that are fully recorded. Written by tools/audio/ad-build.mjs */\nwindow.__sbAB='/assets/audio/ad/" + t + "/';\nwindow.__AD={WORDS:" + JSON.stringify(W) + ",NEW:" + JSON.stringify(NEW) + ",TITLES:" + JSON.stringify(T) + ",READY:" + JSON.stringify(READY[t]) + ",SCN:" + JSON.stringify(SC) + "};\nwindow.SBPD_WORDS=" + JSON.stringify(W) + ";\nwindow.SBPD_NEW=" + JSON.stringify(NEW) + ";\nwindow.SBPD_TITLES=" + JSON.stringify(T) + ";\nwindow.SBPD_READY=" + JSON.stringify(READY[t]) + ";\nwindow.SBPD_SCN=" + JSON.stringify(SC) + ";\n");
  status.push(t.toUpperCase() + ": " + READY[t].length + " of " + M.spoken.length + " spoken lessons ready" + (READY[t].length ? " (" + READY[t].join(", ") + ")" : ""));
}
fs.writeFileSync(path.join(outDir, "ready.js"), "/* Which new lessons are live, per level. Written by tools/audio/ad-build.mjs */\nwindow.SBAD_READY=" + JSON.stringify(READY) + ";\nwindow.SBAD_TOTAL=" + JSON.stringify(TOTAL) + ";\nwindow.SBAD_SILENT=" + JSON.stringify(SILENT) + ";\n");
fs.writeFileSync(path.join(root, "tools", "audio", "AD-STATUS.txt"), status.join("\n") + "\n");
console.log("\n" + (offline ? "The internet connection dropped, so recording stopped. Nothing is lost: connect again and run the same block, and it carries on from here. " : "") + (stopped && !offline ? "Credits ran out. " : "") + made + " lines recorded now.\n" + status.join("\n"));
