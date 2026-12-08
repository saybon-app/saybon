#!/usr/bin/env node
// SayBon overhaul - the scoreboard. Looks at the real files in the project and writes tools\overhaul\STATUS.md (and status.json).
//   node tools/overhaul/check.mjs           rewrite STATUS.md
//   node tools/overhaul/check.mjs --stale   print the Professionals lessons whose audio still has to be (re)recorded, one per line
// States:  DONE  |  RUN  (ready, only needs the run script)  |  YOU  (waiting for something from you)  |  BUILD  (not built yet, needs building)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "..", "..");
const P = (...a) => path.join(ROOT, ...a), ex = (...a) => fs.existsSync(P(...a)), rd = (...a) => { try { return fs.readFileSync(P(...a), "utf8"); } catch { return ""; } };
const mt = (...a) => { try { return fs.statSync(P(...a)).mtimeMs; } catch { return 0; } };
const rows = []; const add = (area, item, state, note = "") => rows.push({ area, item, state, note });
const num = (a, b) => a.localeCompare(b, undefined, { numeric: true });

/* ---- 1. French for Professionals: script format + audio ---- */
const PD = P("tools", "pro-audio");
const ids = ex("tools", "pro-audio") ? fs.readdirSync(PD).filter((f) => /^a[01]-l\d+\.script\.txt$/.test(f)).map((f) => f.replace(".script.txt", "")).sort(num) : [];
const pro = ids.map((id) => {
  const s = rd("tools", "pro-audio", id + ".script.txt");
  const newFmt = id === "a0-l1" ? /^Q:/m.test(s) : s.includes("FORMAT: overhaul-v1");
  const steps = ex("public", "assets", "audio", "professional", id, "steps.json");
  const fresh = steps && mt("public", "assets", "audio", "professional", id, "steps.json") >= mt("tools", "pro-audio", id + ".script.txt");
  return { id, newFmt, steps, fresh };
});
if (process.argv.includes("--stale")) { console.log(pro.filter((l) => l.newFmt && !l.fresh).map((l) => l.id).join("\n")); process.exit(0); }
const cnt = (f) => pro.filter(f).length;
for (const lv of ["a0", "a1"]) {
  const L = pro.filter((l) => l.id.startsWith(lv + "-"));
  const lst = (a) => (a.length > 14 ? `${a.length} lessons` : "lessons " + a.join(","));
  const notConv = L.filter((l) => !l.newFmt).map((l) => l.id.split("-l")[1]);
  const stale = L.filter((l) => l.newFmt && !l.fresh).map((l) => l.id.split("-l")[1]);
  add("French for Professionals", `${lv.toUpperCase()} scripts in the new format (short intro, 3 repeats max, rising questions)`, notConv.length ? "RUN" : "DONE", `${L.length - notConv.length} of ${L.length}${notConv.length ? " . still old: " + lst(notConv) : ""}`);
  add("French for Professionals", `${lv.toUpperCase()} audio recorded from the new scripts`, stale.length ? (L.some((l) => l.newFmt) ? "RUN" : "RUN") : "DONE", `${L.filter((l) => l.newFmt && l.fresh).length} of ${L.length} up to date${stale.length ? " . to record: " + lst(stale) : ""}`);
}
const a01 = pro.find((l) => l.id === "a0-l1");
add("French for Professionals", "A0 Lesson 1: greetings as question and reply pairs (pilot)", a01 && a01.newFmt ? (a01.fresh ? "DONE" : "RUN") : "BUILD", "you listen first, then we copy the pattern to the other lessons that teach greetings and question-answer pairs");
const rev = rd("tools", "overhaul", "pairs-to-review.txt").split("\n").filter((l) => l.includes("->")).length;
add("French for Professionals", "Question-and-reply pairs taught as one unit (Q: line then F+: reply, scored once)", ex("tools", "overhaul", "pairs-to-review.txt") ? "YOU" : "RUN", ex("tools", "overhaul", "pairs-to-review.txt") ? `${rev} candidates in tools\\overhaul\\pairs-to-review.txt: tell me which are real pairs` : "run the overhaul first, it lists the candidates");
add("French for Professionals", "Dialogue at the END of each lesson (today 185 lessons open with a listen-only conversation)", "YOU", "this changes the lesson design: say yes and it becomes the next batch");

/* ---- 2. Everything-everywhere pieces ---- */
add("All lessons", "Calm background music under every lesson (your Midnight Brushwork)", ex("public", "audio", "music", "lesson-bed.mp3") && ex("public", "levels", "lesson-bed.js") ? "DONE" : "BUILD", "lesson-bed.mp3 + lesson-bed.js");
add("All lessons", "\"Listen closely, then sound exactly like me\" cue, Eryn and Mira", ex("public", "audio", "cue", "eryn.mp3") && ex("public", "audio", "cue", "mira.mp3") ? "DONE" : (ex("public", "levels", "lesson-cue.js") ? "RUN" : "BUILD"), "needs tools\\Make-CueVoices.ps1 run once with your ElevenLabs key");
add("All lessons", "\"Bienvenue, Bienvenue, c'est bon\" theme under every intro", ex("public", "audio", "music", "bienvenue.mp3") ? "RUN" : "YOU", ex("public", "audio", "music", "bienvenue.mp3") ? "file found, ready to be wired under the intros" : "send me the mp3 again, then I trim it to each intro");
add("All lessons", "Greeting voice recipes (question Q1, replies per word)", "DONE", "bonjour A2, salut A2, bonsoir A1, au revoir A1 . a bientot A2 until you test it");

/* ---- 3. Reading and writing in the A0 to C2 levels ---- */
let rdata = {}; try { rdata = JSON.parse(rd("public", "levels", "reading-data.json") || "{}"); } catch {}
for (const lv of ["A1", "A2", "B1", "B2", "C1", "C2"]) {
  const miss = [6, 12, 18, 24].filter((n) => !(rd("public", "levels", lv, `lesson${n}.html`).includes("reading-engine") && rdata[`${lv.toLowerCase()}-${n}`]));
  add("Levels A0 to C2", `${lv} reading lessons (6, 12, 18, 24)`, miss.length ? "BUILD" : "DONE", miss.length ? "missing: " + miss.join(",") : "all four in place");
}
const a0r = [6, 12, 18, 24].filter((n) => rd("public", "levels", "A0", "tout-public", `lesson${n}.html`).includes("reading-engine"));
add("Levels A0 to C2", "A0 reading lessons", a0r.length === 4 ? "DONE" : "BUILD", a0r.length === 4 ? "all four in place" : "none yet: needs the reading engine opened to A0, texts from A0 words, and the audio");
let wr = 0; for (const lv of ["A0", "A1", "A2", "B1", "B2", "C1", "C2"]) { const d = ex("public", "levels", lv) ? fs.readdirSync(P("public", "levels", lv)).filter((f) => /^lesson\d+\.html$/.test(f)) : []; wr += d.filter((f) => /writing|write-lesson/i.test(rd("public", "levels", lv, f))).length; }
add("Levels A0 to C2", "Writing lessons", wr ? "DONE" : "BUILD", wr ? `${wr} lesson pages` : "none in any level yet (French for Schools already has them, the same idea can be reused)");

/* ---- 4. French for Schools ---- */
for (const lv of ["a0", "a1", "a2", "b1", "b2"]) {
  let data = {}; try { data = JSON.parse(rd("public", "schools", "data", `lessons-${lv}.json`) || "{}"); } catch {}
  const L = data.lessons || [];
  const rdn = [4, 8, 12, 16, 20, 24].filter((n) => rd("public", "schools", lv, `lesson${n}.html`).includes("read-lp"));
  const wrn = [3, 7, 11, 15, 19, 23].filter((n) => rd("public", "schools", lv, `lesson${n}.html`).includes("write-lesson"));
  const empty = L.filter((x) => x.type === "write" && !((x.wr || []).length)).map((x) => x.n);
  add("French for Schools", `${lv.toUpperCase()} reading (6) and writing (6) lessons`, rdn.length === 6 && wrn.length === 6 && !empty.length ? "DONE" : "BUILD", `reading pages ${rdn.length}/6 . writing pages ${wrn.length}/6${empty.length ? " . writing lessons with no content: " + empty.join(",") : ""}`);
}
const sa = ex("public", "schools", "audio", "manifest.json");
add("French for Schools", "Oral lesson audio brought to the new rules (cue, music, short intros, 3 repeats)", "BUILD", "separate audio generator (Make-SchoolAudio.ps1): needs its own conversion, next batch after Professionals");

/* ---- 5. Regular lessons and Les Petits ---- */
const tp = ex("public", "levels", "A0", "tout-public") ? fs.readdirSync(P("public", "levels", "A0", "tout-public")).filter((f) => /^lesson-?\d+\.html$/.test(f)).length : 0;
add("Regular A0 lessons (Tout public)", "Lesson audio brought to the new rules (pairs, short intros, 3 repeats, dialogue last)", "BUILD", `${tp} lesson pages . audio is the A0_TP_* files, rebuilt after the Professionals pilot is approved`);
add("Les Petits", "Same rules in Mira's voice (no reading lessons, as you said)", "BUILD", "Make-KidsVoices.ps1, after the pilot");
add("All lessons", "Score-feedback audio less one-way (more variety)", "BUILD", "score-feel.js + Make-FeedbackVoices.ps1");

/* ---- write the scoreboard ---- */
const L = { DONE: "DONE ", RUN: "READY", YOU: "YOU  ", BUILD: "TO BUILD" };
const c = (s) => rows.filter((r) => r.state === s).length;
let md = `# SayBon overhaul: where we are\n\nUpdated ${new Date().toLocaleString()}\n\n**DONE ${c("DONE")}  .  READY TO RUN ${c("RUN")}  .  WAITING FOR YOU ${c("YOU")}  .  STILL TO BUILD ${c("BUILD")}**\n\nREADY = built, the run script finishes it. YOU = I need a yes, a file or a listen from you. TO BUILD = not built yet.\n`;
let area = ""; for (const r of rows) { if (r.area !== area) { area = r.area; md += `\n## ${area}\n\n`; } md += `- [${r.state === "DONE" ? "x" : " "}] **${L[r.state].trim()}**  ${r.item}${r.note ? "  \n      " + r.note : ""}\n`; }
fs.writeFileSync(path.join(HERE, "STATUS.md"), md); fs.writeFileSync(path.join(HERE, "status.json"), JSON.stringify({ updated: new Date().toISOString(), rows }, null, 1));
console.log(md);
