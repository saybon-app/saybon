// SayBon - French for Professionals - A0 Lesson 1
// Cuts lesson.mp3 (+ manifest.json) into the lesson's STEPS, in the order of the script, and writes steps.json.
//   listen : the teacher / the conversation plays, nothing to say          (the round teacher button)
//   rec    : teacher says it, then the learner repeats it                  (the phrase card with Record / Replay)
//   dlg    : one continuous track, microphone open in every learner turn   (the dialogue card with the dots)
// Every card gets a heading taken from the script (Part 1 - Greetings, 1. Bonjour, ...). No text of the audio is ever shown.
// Pure Node, no ffmpeg. Cuts on MP3 frame boundaries. Run from the project root:  node tools/pro-audio/build-steps.mjs
import fs from "fs"; import path from "path";
const ROOT = process.cwd();
const SRC = path.join(ROOT, "public", "assets", "audio", "professional", "a0-l1");
const OUT = path.join(SRC, "steps");
const die = (m) => { console.error("\nSTOP: " + m + "\n"); process.exit(1); };

if (!fs.existsSync(path.join(SRC, "lesson.mp3")) || !fs.existsSync(path.join(SRC, "manifest.json"))) die("lesson.mp3 / manifest.json not found in " + SRC);
const mp3 = fs.readFileSync(path.join(SRC, "lesson.mp3"));
const M = JSON.parse(fs.readFileSync(path.join(SRC, "manifest.json"), "utf8"));

/* ---- walk the MP3 frames (MPEG-1 Layer III) ---- */
const BR = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], SR = [44100, 48000, 32000];
let pos = 0;
if (mp3.slice(0, 3).toString() === "ID3") pos = 10 + ((mp3[6] & 127) << 21 | (mp3[7] & 127) << 14 | (mp3[8] & 127) << 7 | (mp3[9] & 127));
const frames = []; let sr = 0;
while (pos + 4 <= mp3.length) {
  const h = mp3.readUInt32BE(pos);
  const ok = (h >>> 21) === 0x7ff && ((h >>> 19) & 3) === 3 && ((h >>> 17) & 3) === 1 && ((h >>> 12) & 15) !== 0 && ((h >>> 12) & 15) !== 15 && ((h >>> 10) & 3) !== 3;
  if (!ok) { pos++; continue; }
  const br = BR[(h >>> 12) & 15], s = SR[(h >>> 10) & 3], len = Math.floor(144000 * br / s) + ((h >>> 9) & 1);
  if (!sr) sr = s; if (s !== sr) { pos++; continue; }
  if (pos + len > mp3.length) break;
  const head = mp3.subarray(pos + 4, pos + 60).toString("latin1");
  if (!frames.length && /Xing|Info|VBRI/.test(head)) { pos += len; continue; }
  frames.push(pos); pos += len;
}
frames.push(pos);
if (frames.length < 1000) die("could not read the MP3 frames");
const FSEC = 1152 / sr;
console.log(`lesson.mp3: ${(frames.length - 1)} frames, ${((frames.length - 1) * FSEC).toFixed(1)} s (manifest says ${(M.durationMs / 1000).toFixed(1)} s)`);
if (Math.abs((frames.length - 1) * FSEC * 1000 - M.durationMs) > 3000) die("lesson.mp3 and manifest.json do not match (different lengths). Re-run the generator so they match.");
function cut(startMs, endMs) {
  const f0 = Math.max(0, Math.floor(startMs / 1000 / FSEC)), f1 = Math.min(frames.length - 1, Math.ceil(endMs / 1000 / FSEC));
  return { buf: mp3.subarray(frames[f0], frames[f1]), t0: f0 * FSEC, t1: f1 * FSEC };
}

/* ---- headings from the script's section titles ---- */
const norm = (t) => t.replace(/\s+-\s+/, " · ");
let partLabel = "";
function headingFor(title) {
  let m = title.match(/^Part\s+(\d+)\s*-\s*(.+)$/i);
  if (m) { partLabel = "Part " + m[1]; return `Part ${m[1]} · ${m[2]}`; }
  m = title.match(/^\d+\.\s*(.+)$/);
  const name = m ? m[1] : title;
  if (/^introduction$/i.test(name)) return "Introduction";
  return partLabel ? `${partLabel} · ${name}` : norm(name);
}

/* ---- segment every section into steps ---- */
const isPause = (l) => l.learnerPause || (l.freePauseMs || 0) > 0;
const pauseMs = (l) => (l.learnerPause ? l.pauseAfterMs : 0) + (l.freePauseMs || 0);
const order = []; const seen = new Map();
M.lines.forEach((l) => { if (!seen.has(l.section)) { seen.set(l.section, []); order.push(l.section); } seen.get(l.section).push(l); });
const steps = []; const jobs = [];
const LEAD = 120, TAIL = 250;
for (const title of order) {
  const Ls = seen.get(title), h = headingFor(title);
  let cursor = 0;
  while (cursor < Ls.length) {
    let p = cursor; while (p < Ls.length && !isPause(Ls[p])) p++;
    if (p >= Ls.length) { jobs.push({ k: "listen", h, s: Ls[cursor].startMs - LEAD, e: Ls[Ls.length - 1].endMs + TAIL }); break; }
    let q = p; while (q + 1 < Ls.length && isPause(Ls[q + 1])) q++;
    const s = Ls[cursor].startMs - LEAD;
    if (q === p && Ls[p].learnerPause && !(Ls[p].freePauseMs > 0)) {
      jobs.push({ k: "rec", h, s, e: Ls[p].endMs + TAIL, t: Ls[p].text });
    } else {
      const run = Ls.slice(p, q + 1);
      jobs.push({ k: "dlg", h, s, e: Ls[q].endMs + pauseMs(Ls[q]) + 150, run });
    }
    cursor = q + 1;
  }
}

/* ---- write the files ---- */
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const rev = Date.parse(M.generated) || Date.now();
jobs.forEach((j, n) => {
  const name = "s" + String(n + 1).padStart(3, "0"), c = cut(Math.max(0, j.s), j.e);
  fs.writeFileSync(path.join(OUT, name + ".mp3"), c.buf);
  const st = { k: j.k, a: name, h: j.h };
  if (j.k === "rec") st.t = j.t;
  if (j.k === "dlg") {
    st.w = j.run.map((l) => [+((l.endMs / 1000 + 0.1 - c.t0).toFixed(2)), +(((l.endMs + pauseMs(l) - 300) / 1000 - c.t0).toFixed(2))]);
    st.d = j.run.map((l) => (l.learnerPause ? [l.text, l.text.replace(/\s*[!?.]+$/, ""), 0] : ["", "Your turn", 1]));
  }
  steps.push(st);
  console.log(`  ${name}  ${j.k.padEnd(6)} ${((c.t1 - c.t0)).toFixed(1).padStart(6)} s  ${j.h}${st.t ? "  -> " + st.t : ""}${st.w ? "  (" + st.w.length + " turns)" : ""}`);
});
fs.writeFileSync(path.join(SRC, "steps.json"), JSON.stringify({ lesson: "pro-a0-l1", rev, steps }));
const n = (k) => steps.filter((x) => x.k === k).length;
console.log(`\nDone. ${steps.length} steps: ${n("listen")} listen, ${n("rec")} repeat, ${n("dlg")} speaking runs -> ${path.relative(ROOT, SRC)}${path.sep}steps.json`);
