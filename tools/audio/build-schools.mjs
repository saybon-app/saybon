// French for Schools: builds the teacher audio for all 75 lessons (A0, A1, A2) with ElevenLabs (Eryn), in the same way as the other SayBon lessons.
//   Part 1  = Eryn's bubbly intro over the SayBon background music + the whole conversation (two voices)      -> lesson<ID>_part1.mp3
//   Drills  = three phrases, "repeat after me", the microphone open in the child's turns                      -> lesson<ID>_drill_d1 / d2 / d3 (.mp3 + .json)
//   Talk    = the conversation again, this time the child answers                                             -> lesson<ID>_drill_dialogue (.mp3 + .json)
// ID = 1000+n for A0, 2000+n for A1, 3000+n for A2.
// Order, so that credits run out in the least harmful place:  1) every intro (all 75)   2) drills and conversations, A0 first.
// Usage:  node build-schools.mjs [--phase intros|rest|all] [--level a0|a1|a2] [--lesson N] [--force] [--dry]
// Needs ELEVENLABS_API_KEY (except with --dry). Exit 42 = out of credits (everything finished so far is kept; run again after top-up).
import { spawnSync } from "child_process"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
const arg = n => { const i = process.argv.indexOf("--" + n); return i > -1 ? (process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true) : null; };
const phase = arg("phase") || "all", onlyLv = arg("level"), onlyN = arg("lesson") ? +arg("lesson") : 0, force = !!arg("force"), dry = !!arg("dry");
const out = path.resolve(here, "..", "..", "public", "assets", "audio", "lp"), tmp = path.join(here, "tmp", "sch"), scr = path.join(here, "scripts");
for (const d of [out, tmp, scr]) fs.mkdirSync(d, { recursive: true });
const scenes = JSON.parse(fs.readFileSync(path.join(here, "..", "schools", "scenes.json"), "utf8"));
const data = lv => JSON.parse(fs.readFileSync(path.join(here, "..", "..", "public", "schools", "data", `lessons-${lv}.json`), "utf8")).lessons;
const BASE = { a0: 1000, a1: 2000, a2: 3000 };
const sleep = s => spawnSync("node", ["-e", `setTimeout(()=>{},${s * 1000})`]);
const run = args => { let r; for (let k = 1; k <= 8; k++) { r = spawnSync("node", args, { cwd: here, stdio: "inherit" }); if (r.status === 0 || r.status === 42) break; console.log(`\nNetwork/step error - retry ${k}/8 in ${k * 5}s`); sleep(k * 5); }
  if (r.status === 42) { console.log("\n*** OUT OF CREDITS. Everything finished so far is kept. Top up and run the same command again. ***"); process.exit(42); }
  if (r.status) { console.log("Step failed: " + args.join(" ")); process.exit(1); } };
const ma = (name, script, outdir, extra = []) => run(["make-audio.mjs", "--level", "default", "--lesson", "1", "--name", name, "--script", path.join("scripts", script + ".txt"), "--outdir", outdir, ...extra, ...(dry ? ["--dry"] : [])]);
const clean = s => String(s).replace(/[\[\]]/g, "");
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);

// ------------------------------------------------------------------ the scripts (bubbly, encouraging, Eryn)
function introScript(sc) {
  return `[excited] [playful] Bonjour, mes amis! [giggles]\n\n[short pause]\n\n[playful] ${sc.scene}\n\n[short pause]\n\n[excited] [playful] Today, you will learn to ${sc.goal}.\n\n[short pause]\n\n[warmly] [playful] First, listen to the whole conversation. Then I will teach you each piece, and at the end, you will have the conversation with me.\n\n[pause]\n\n[excited] [playful] Ready? Let's go!\n`;
}
function modelScript(sc) {
  let s = `[warmly] [playful] Here is the conversation. Listen!\n\n[pause]\n\n`;
  sc.convo.forEach((l, i) => { s += (i % 2 ? `[as:Roger] [playful] ` : `[playful] `) + clean(l) + `\n\n[short pause]\n\n`; });
  return s + `[pause]\n\n[excited] [playful] That's the conversation! Now let's practise each piece, one by one.\n`;
}
const OPEN = ["Let's start with this one.", "Now the next one. You're doing so well!", "And the last one!"];
function drillScript(fr, en, i) {
  const f = clean(fr), say = `[pause] [slowly]\n[playful] ${f}\n\n[turn: ${f}]\n\n`;
  return `[excited] [playful] ${OPEN[i]} It means, ${clean(en)}. Repeat after me!\n\n` + say + say + `[excited] [playful] Ooh, perfect!\n\n` + say + say +
    `[excited] [playful] [giggles] Super! ${f}, it means, ${clean(en)}. Great job!\n`;
}
function dialogueScript(sc) {
  let s = `[excited] [playful] Now the best part! You are in the conversation, and I play your friend. The microphone is on. Ready?\n\n[pause]\n\n`;
  sc.convo.forEach((l, i) => { if (i % 2 === 0) s += `[playful] ${clean(l)}\n\n`; else s += `[turn: ${clean(l)}]\n\n`; });
  return s + `[excited] [playful] [giggles] You did it! A whole conversation in French! Bravo, bravo!\n`;
}

// ------------------------------------------------------------------ build
const lessons = [];
for (const lv of ["a0", "a1", "a2"]) { if (onlyLv && onlyLv !== lv) continue; const L = data(lv); for (let n = 1; n <= 25; n++) { if (onlyN && onlyN !== n) continue; const sc = scenes[`${lv}-${n}`], x = L.find(z => z.n === n); if (!sc || !x) { console.log("missing content for " + lv + " " + n); process.exit(1); } lessons.push({ lv, n, id: BASE[lv] + n, sc, x }); } }
for (const l of lessons) {
  const p = `SCH_${l.lv}_${l.n}`;
  fs.writeFileSync(path.join(scr, p + "_intro.txt"), introScript(l.sc)); fs.writeFileSync(path.join(scr, p + "_model.txt"), modelScript(l.sc));
  l.x.say.slice(0, 3).forEach((s, i) => fs.writeFileSync(path.join(scr, `${p}_d${i + 1}.txt`), drillScript(s.fr, s.en, i)));
  fs.writeFileSync(path.join(scr, p + "_dialogue.txt"), dialogueScript(l.sc));
}
const have = f => fs.existsSync(path.join(out, f)) && !force;
if (phase === "intros" || phase === "all") {
  ma("L1_end", "L1_end", tmp);
  for (const l of lessons) {
    const p = `SCH_${l.lv}_${l.n}`, name = `lesson${l.id}_part1.mp3`;
    if (have(name)) { console.log(`${p}: intro already built`); continue; }
    console.log(`\n=== ${p} intro`);
    ma(`${p}_ib`, `${p}_intro`, tmp);
    run(["mix-intro.mjs", "--body", `${tmp}/${p}_ib.mp3`, "--end", `${tmp}/L1_end.mp3`, "--out", `${tmp}/${p}_im.mp3`]);
    ma(`${p}_md`, `${p}_model`, tmp);
    run(["concat-audio.mjs", "0.9", path.join(out, name), `${tmp}/${p}_im.mp3`, `${tmp}/${p}_md.mp3`]);
    console.log(`${p}: intro built`);
  }
}
if (phase === "rest" || phase === "all") {
  for (const l of lessons) {
    const p = `SCH_${l.lv}_${l.n}`, jobs = [...l.x.say.slice(0, 3).map((s, i) => [`lesson${l.id}_drill_d${i + 1}`, `${p}_d${i + 1}`]), [`lesson${l.id}_drill_dialogue`, `${p}_dialogue`]];
    for (const [name, script] of jobs) {
      if (have(name + ".mp3") && have(name + ".json")) continue;
      console.log(`\n=== ${p} ${name}`); ma(name, script, out, ["--gap", "2.5"]);
    }
    console.log(`${p}: drills and conversation done`);
  }
}
console.log("\nFRENCH FOR SCHOOLS AUDIO: finished this run.");
