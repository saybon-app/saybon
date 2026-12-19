// Les Petits: records the new question-and-answer conversation (teach the question, teach the answer, practise, then the flip).
// Each one REPLACES that lesson's old conversation audio (lessonN_drill_dialogue). The old files are kept in tools/audio/backup-dialogue.
// Safe to stop and run again: lessons already finished are skipped. Exit 42 = out of credits (everything finished so far is kept).
// Needs ELEVENLABS_API_KEY. Usage: node tools/audio/build-couplets.mjs [--dry] [--upto 3]
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..", "..");
const DRY = process.argv.includes("--dry");
const ui = process.argv.indexOf("--upto"), UPTO = ui > -1 ? parseInt(process.argv[ui + 1]) : 24; // record lessons 1..UPTO only
const out = path.join(root, "public", "assets", "audio", "lp"), bak = path.join(here, "backup-dialogue"), done = path.join(here, "_done");
for (const d of [out, bak, done]) fs.mkdirSync(d, { recursive: true });
let made = 0, kept = 0;
for (let n = 1; n <= Math.min(24, UPTO); n++) {
  const scr = path.join(here, "scripts-new", `LP${n}_couplet.txt`), mark = path.join(done, `LP${n}_couplet${DRY ? ".dry" : ""}.done`);
  if (!fs.existsSync(scr)) { console.log(`No script for lesson ${n}, skipped.`); continue; }
  if (fs.existsSync(mark)) { kept++; continue; }
  const name = `lesson${n}_drill_dialogue`;
  for (const ext of [".mp3", ".json"]) { const f = path.join(out, name + ext), b = path.join(bak, name + ext); if (fs.existsSync(f) && !fs.existsSync(b)) fs.copyFileSync(f, b); }
  console.log(`\n=== Les Petits lesson ${n}`);
  const r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a0-les-petits", "--lesson", String(n), "--name", name, "--script", scr, "--outdir", out, "--notag", ...(DRY ? ["--dry"] : [])], { stdio: "inherit" });
  if (r.status === 42) { console.log("\n*** OUT OF CREDITS. Everything finished so far is kept. Top up and run the same command again: it carries on. ***"); process.exit(42); }
  if (r.status) { console.log(`\nFAILED on lesson ${n}. Send me the lines above.`); process.exit(1); }
  fs.writeFileSync(mark, new Date().toISOString()); made++;
}
console.log(`\nDone. Recorded ${made}, already finished ${kept}.`);
