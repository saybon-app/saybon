// French for Schools: builds every piece of teacher audio that is still missing.
//   PHASE 1  all school reading lessons (27), interleaved A0, A1, A2, B1, B2, so every level moves forward together.
//   PHASE 2  the missing oral lessons, one lesson per level in turn (A0, A1, A2, B1, B2, then round again).
// Safe to stop and run again: it skips what exists. Exit 42 = out of credits (everything finished so far is kept).
// Needs ELEVENLABS_API_KEY. Usage: node tools/audio/build-schools-all.mjs [--dry] [--check]
import { spawnSync } from "child_process"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..", "..");
const DRY = process.argv.includes("--dry") || !!process.env.SB_DRY, CHECK = process.argv.includes("--check");
const LP = path.join(root, "public", "assets", "audio", "lp"), LS = path.join(root, "public", "assets", "audio", "lessons");
const TMP = path.join(here, "_tmp", "schools"), SCR = path.join(here, "scripts");
for (const d of [LP, LS, TMP, SCR]) fs.mkdirSync(d, { recursive: true });
const LV = ["a0", "a1", "a2", "b1", "b2"];
const man = JSON.parse(fs.readFileSync(path.join(root, "tools", "schools", "reading-manifest.json"), "utf8"));
const slots = JSON.parse(fs.readFileSync(path.join(root, "tools", "schools", "slots.json"), "utf8"));
const exists = (...p) => fs.existsSync(path.join(...p));

/* ---------- who speaks, and what is said ---------- */
const GROUP = { a0: "kids", a1: "kids", a2: "eng", b1: "fr", b2: "fr" };            // kids: Mira, eng: Eryn in English, fr: Eryn in French
const MAKE_LEVEL = { kids: "a0-les-petits", eng: "a1", fr: "a1" };                  // a0-les-petits = Mira, a1 = Eryn
const INTRO = {
  kids: "[excited] [playful] Hello, mon petit! [giggles] Today is a reading day! Reading means looking at the words and saying them out loud. First I read a little talk to you. Then you read it, line by line. Ready?",
  eng: "[warm] Today is a reading day. I will read a short text to you, slowly. Then you read it, line by line, and I will help you with anything that needs work. Ready?",
  fr: "[warm] Aujourd'hui, c'est une leçon de lecture. Je lis le texte lentement. Ensuite, tu le lis, ligne par ligne, et je t'aide. Prêt ?"
};
const LEAD = { kids: "[playful] Listen. Here is our little talk.", eng: "[warm] Listen to the whole text.", fr: "[warm] Écoute le texte en entier." };
const TAIL = { kids: "[pause] [excited] Now it's your turn!", eng: "[pause] [warm] Now it's your turn!", fr: "[pause] [warm] À toi !" };

/* ---------- running make-audio (one clip) ---------- */
let credits = true;
function clip(level, name, scriptName, outdir) {
  const f = path.join(outdir, name + ".mp3");
  if (fs.existsSync(f)) return;
  for (let k = 1; k <= 6; k++) {
    const r = spawnSync("node", ["make-audio.mjs", "--level", level, "--lesson", "0", "--name", name, "--script", "scripts/" + scriptName + ".txt", "--outdir", outdir, ...(DRY ? ["--dry"] : [])], { cwd: here, stdio: "inherit" });
    if (r.status === 0) return;
    if (r.status === 42) { console.log("\n*** OUT OF CREDITS. Everything finished so far is kept. Top up and run the same command again. ***"); process.exit(42); }
    console.log(`\nStep error (${name}), retry ${k}/6 in ${k * 5}s`); spawnSync("node", ["-e", `setTimeout(()=>{},${k * 5000})`]);
  }
  console.log("\nFAILED on " + name + ". Send me the lines above."); process.exit(1);
}
const writeScript = (n, t) => fs.writeFileSync(path.join(SCR, n + ".txt"), t + "\n", "utf8");

/* ---------- PHASE 1: reading lessons ---------- */
const readNames = m => ["intro", "all", ...m.lines.map((_, i) => "line" + (i + 1))].map(p => `read${m.key}_${p}`);
const readMissing = m => readNames(m).filter(n => !exists(LP, n + ".mp3"));
const byLevel = Object.fromEntries(LV.map(l => [l, man.filter(m => m.level === l).sort((a, b) => a.n - b.n)]));
const readOrder = []; for (let i = 0; i < 6; i++) for (const l of LV) if (byLevel[l][i]) readOrder.push(byLevel[l][i]);

function phase1() {
  const todo = readOrder.filter(m => readMissing(m).length);
  console.log(`\n=== PHASE 1: reading lessons. ${readOrder.length - todo.length} done, ${todo.length} to build ===`);
  for (const m of todo) {
    const g = GROUP[m.level], lv = MAKE_LEVEL[g];
    console.log(`\n--- Reading ${m.level.toUpperCase()} lesson ${m.n} (${m.key}) ---`);
    const introFile = path.join(LP, `read${m.key}_intro.mp3`), shared = path.join(TMP, `intro_${g}.mp3`);
    if (!exists(introFile)) {
      if (!fs.existsSync(shared)) { writeScript(`SR_intro_${g}`, INTRO[g]); clip(lv, `intro_${g}`, `SR_intro_${g}`, TMP); }
      if (fs.existsSync(shared)) fs.copyFileSync(shared, introFile);
    }
    writeScript(`SR_${m.key}_all`, LEAD[g] + "\n\n" + m.lines.map(l => "[pause] [slowly] " + l).join("\n\n") + "\n\n" + TAIL[g]);
    clip(lv, `read${m.key}_all`, `SR_${m.key}_all`, LP);
    m.lines.forEach((l, i) => { writeScript(`SR_${m.key}_line${i + 1}`, "[slowly] " + l); clip(lv, `read${m.key}_line${i + 1}`, `SR_${m.key}_line${i + 1}`, LP); });
    console.log(`Reading ${m.level.toUpperCase()} ${m.n}: ready`);
  }
}

/* ---------- PHASE 2: missing oral lessons, one per level in turn ---------- */
function srcOf(v) {
  if (v[0] === "lp") return { id: "lp" + v[1], lv: "lp", n: v[1], have: exists(LP, `lesson${v[1]}_part1.mp3`) };
  const lv = v[1].startsWith("a0") ? "a0" : v[1], n = v[2];
  if (lv === "a0" && n <= 3) return { id: "a0-" + n, lv, n, have: true };
  const needs = lv === "a0" || exists(SCR, `L${n}_${lv}_dlg.txt`);                // B1/B2 reading lessons have no recorded teacher by design
  return { id: `${lv}-${n}`, lv, n, have: !needs || exists(LS, `L${n}_${lv}_dlg.mp3`) };
}
function queues() {
  const q = {};
  for (const l of LV) {
    q[l] = []; const seen = new Set();
    for (let n = 1; n <= 25; n++) { const v = slots[`${l}:${n}`]; if (!v) continue; const s = srcOf(v); if (!s.have && !seen.has(s.id)) { seen.add(s.id); q[l].push({ ...s, school: n }); } }
  } return q;
}
function runBuilder(it) {
  const env = process.env;
  const args = it.lv === "a0" ? ["build-tp.mjs", LS, path.join(TMP, "tp"), "--only", String(it.n)] : ["build-round.mjs", String(it.n), LS, path.join(TMP, "round"), "--levels=" + it.lv];
  for (let k = 1; k <= 3; k++) {
    const r = spawnSync("node", args, { cwd: here, stdio: "inherit", env: DRY ? { ...env, SB_DRY: "1" } : env });
    if (r.status === 0) return;
    if (r.status === 42) { console.log("\n*** OUT OF CREDITS. Everything finished so far is kept. Top up and run the same command again. ***"); process.exit(42); }
    console.log(`\nBuilder error, retry ${k}/3`);
  } console.log("\nFAILED building " + it.id + ". Send me the lines above."); process.exit(1);
}
function phase2() {
  const q = queues(), total = LV.reduce((a, l) => a + q[l].length, 0);
  console.log(`\n=== PHASE 2: oral lessons still missing audio: ${total} ===`);
  for (const l of LV) console.log(`  ${l.toUpperCase()}: ${q[l].length ? q[l].map(i => `school ${i.school} (${i.lv.toUpperCase()} ${i.n})`).join(", ") : "none"}`);
  if (CHECK) return;
  let round = 0;
  while (LV.some(l => q[l].length)) {
    round++;
    for (const l of LV) { const it = q[l].shift(); if (!it) continue; console.log(`\n--- Round ${round}: ${l.toUpperCase()} school lesson ${it.school} <- ${it.lv.toUpperCase()} lesson ${it.n} ---`); runBuilder(it); }
  }
}
if (CHECK) { console.log("Missing reading clips per level:"); for (const l of LV) console.log(`  ${l.toUpperCase()}: ${byLevel[l].reduce((a, m) => a + readMissing(m).length, 0)} clips`); }
else phase1();
phase2();
console.log("\nALL SCHOOL AUDIO BUILT" + (DRY ? " (dry run: nothing was sent)" : "") + ".");
