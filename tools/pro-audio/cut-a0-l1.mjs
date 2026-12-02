// Cuts the new A0 lesson 1 recording (lesson.mp3 + manifest.json) into the audio files the existing lesson already plays.
// The lesson design is NOT changed: only these audio files are replaced.
//   A0_TP_L1_intro.mp3        <- the introduction + the first listen-to-the-conversation
//   A0_TP_L1_phrase1..5.mp3   <- teacher models each greeting 3 times with learner pauses; the lesson then opens the mic (Bonjour, Bonsoir, Salut, Au revoir, À bientôt)
//   A0_TP_L1_dialogue.mp3     <- "I say the greeting, you respond" (5 answer windows, written into scene-ui.js)
// Pure Node, no ffmpeg. Cuts on MP3 frame boundaries. Run from the project root:  node tools/pro-audio/cut-a0-l1.mjs
import fs from "fs"; import path from "path";
const ROOT = process.cwd();
const SRC = path.join(ROOT, "public", "assets", "audio", "professional", "a0-l1");
const OUT = path.join(ROOT, "public", "assets", "audio");
const UI = path.join(ROOT, "public", "levels", "scene-paris", "scene-ui.js");
const BAK = path.join(ROOT, "BACKUPS", "a0-l1-audio-before-new-recording");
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
  if (!frames.length && /Xing|Info|VBRI/.test(head)) { pos += len; continue; }   // encoder tag frame, not audio
  frames.push(pos); pos += len;
}
frames.push(pos);                                   // end marker
if (frames.length < 1000) die("could not read the MP3 frames");
const FSEC = 1152 / sr;
console.log(`lesson.mp3: ${(frames.length - 1)} frames, ${((frames.length - 1) * FSEC).toFixed(1)} s (manifest says ${(M.durationMs / 1000).toFixed(1)} s)`);
if (Math.abs((frames.length - 1) * FSEC * 1000 - M.durationMs) > 3000) die("lesson.mp3 and manifest.json do not match (different lengths). Re-run the generator so they match.");

function cut(startMs, endMs) {
  const f0 = Math.max(0, Math.floor(startMs / 1000 / FSEC)), f1 = Math.min(frames.length - 1, Math.ceil(endMs / 1000 / FSEC));
  return { buf: mp3.subarray(frames[f0], frames[f1]), t0: f0 * FSEC, t1: f1 * FSEC };
}

/* ---- find the parts in the manifest ---- */
const L = M.lines, sec = (t) => L.filter((l) => l.section === t);
const need = (x, what) => { if (!x) die("manifest is missing: " + what); return x; };
const jobs = [];

// intro: introduction + the first "listen to the conversation"
const p1 = sec("Part 1 - Greetings"); need(p1.length, "Part 1 - Greetings");
const introEnd = p1[p1.length - 1].endMs + (p1[p1.length - 1].pauseAfterMs || 0);
jobs.push({ file: "A0_TP_L1_intro.mp3", s: 0, e: introEnd });

// phrases: section start .. end of the THIRD spoken French model (3 repetitions kept; the lesson then opens the mic)
const PH = [[1, "1. Bonjour", "Bonjour"], [2, "3. Bonsoir", "Bonsoir"], [3, "2. Salut", "Salut"], [4, "4. Au revoir", "Au revoir"], [5, "5. À bientôt", "À bientôt"]];
for (const [n, title, word] of PH) {
  const s = sec(title); need(s.length, title);
  const first = need(s.find((l) => l.learnerPause), title + " (a repeat line)");
  if (!first.text.replace(/[ !.]/g, "").toLowerCase().startsWith(word.replace(/ /g, "").toLowerCase())) die(`${title}: first repeat line is "${first.text}", expected "${word}"`);
  // the script says each phrase 3 times (F*3+), with a learner pause after each one: keep ALL THREE repetitions in the file.
  // The mic opens after the third, so the learner repeats aloud twice in the pauses and the third repeat is the recorded one.
  const i0 = s.indexOf(first), block = s.slice(i0, i0 + 3);
  if (block.length !== 3 || block.some((l) => !l.learnerPause || l.text !== first.text)) die(`${title}: expected "${first.text}" said 3 times in a row, each followed by a learner pause`);
  jobs.push({ file: `A0_TP_L1_phrase${n}.mp3`, s: Math.max(0, s[0].startMs - 200), e: block[2].endMs + 250 });
}

// dialogue: "I say the greeting, you respond"
const tog = sec("Let's put them together");
const sw = need(tog.find((l) => /switch things around/i.test(l.text)), "the 'switch things around' line");
const ans = tog.filter((l) => l.startMs > sw.startMs && l.learnerPause).slice(0, 5);
const WANT = ["Bonjour", "Salut", "Bonsoir", "Au revoir", "À bientôt"];
if (ans.length !== 5 || ans.some((l, i) => !l.text.startsWith(WANT[i]))) die("the response practice does not have the 5 greetings in the expected order");
const dEnd = ans[4].endMs + ans[4].pauseAfterMs + 150;
const dStartWanted = sw.startMs - 200;
jobs.push({ file: "A0_TP_L1_dialogue.mp3", s: dStartWanted, e: dEnd });

/* ---- back up the old audio, write the new ---- */
fs.mkdirSync(BAK, { recursive: true });
let dStart = 0;
for (const j of jobs) {
  const o = path.join(OUT, j.file), c = cut(j.s, j.e);
  if (fs.existsSync(o) && !fs.existsSync(path.join(BAK, j.file))) fs.copyFileSync(o, path.join(BAK, j.file));
  fs.writeFileSync(o, c.buf);
  if (j.file.includes("dialogue")) dStart = c.t0;
  console.log(`  ${j.file.padEnd(24)} ${(c.t1 - c.t0).toFixed(1).padStart(6)} s   (from ${c.t0.toFixed(2)} s)`);
}

/* ---- answer windows inside the dialogue file (seconds), written into scene-ui.js ---- */
const W = ans.map((l) => [+((l.endMs / 1000 + 0.1 - dStart).toFixed(2)), +(((l.endMs + l.pauseAfterMs - 300) / 1000 - dStart).toFixed(2))]);
const line = "var L1W=" + JSON.stringify(W) + ";";
console.log("  answer windows:", JSON.stringify(W));
if (fs.existsSync(UI)) {
  const s = fs.readFileSync(UI, "utf8"), m = s.match(/var L1W=\[\[[^;]*\]\];/);
  if (!m) die("could not find var L1W in scene-ui.js");
  if (m[0] === line) console.log("  scene-ui.js: answer windows already match.");
  else { fs.copyFileSync(UI, UI + ".bakL1W"); fs.writeFileSync(UI, s.replace(m[0], line)); console.log("  scene-ui.js: answer windows updated."); }
}
console.log("\nDone. Old audio kept in BACKUPS\\a0-l1-audio-before-new-recording");


