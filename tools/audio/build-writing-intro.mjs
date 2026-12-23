// Records the spoken introductions of the writing steps (4 short clips): regular levels in English and in French, Professionals, Schools.
// Safe to run again: it only records what is missing. Needs ELEVENLABS_API_KEY. Output: public/assets/audio/writing/
import { spawnSync } from "child_process"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..", ".."), out = path.join(root, "public", "assets", "audio", "writing"), tmp = path.join(here, "ad-tmp", "writing"), sd = path.join(here, "scripts-w");
for (const d of [out, tmp, sd]) fs.mkdirSync(d, { recursive: true });
const CLIPS = {
  W_en_intro: ["a1", "[warmly] Now you are going to write. You have just read it, so now type it. Your eyes and your hands learn the spelling together. Three small things to remember. Accents matter, so use the row of letters under the box. Keep apostrophes tight, with no space after them. And write the silent endings, the letters you cannot hear. Take your time. When you are ready, press the button."],
  W_fr_intro: ["b1", "[warmly] Maintenant, vous allez écrire. Vous venez de le lire, alors tapez-le. L'œil et la main apprennent l'orthographe ensemble. Trois petites choses à retenir. Les accents comptent : utilisez la rangée de lettres sous la zone. Pas d'espace après l'apostrophe. Et écrivez les terminaisons muettes, ces lettres qu'on n'entend pas. Prenez votre temps. Quand vous voulez, appuyez sur le bouton."],

  W_sch_intro: ["a1", "[warmly] Welcome to your writing game! Each phrase comes in small pieces. Type each piece while you can see it, then again with a shorter clock. Then the whole phrase, and last of all, from memory, with the words hidden. Beat the clock! If time runs out, no worries. That step simply comes round again. Have fun!"]
};
const sleep = s => spawnSync("node", ["-e", `setTimeout(()=>{},${s * 1000})`]);
let made = 0;
for (const [name, [lv, text]] of Object.entries(CLIPS)) {
  const dst = path.join(out, name + ".mp3"); if (fs.existsSync(dst) && fs.statSync(dst).size > 2000) continue;
  const sp = path.join(sd, name + ".txt"); fs.writeFileSync(sp, text + "\n");
  let r;
  for (let k = 1; k <= 6; k++) {
    console.log("\nRecording " + name + " ...");
    r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", lv, "--lesson", "1", "--name", name, "--script", sp, "--outdir", tmp, "--notag"], { stdio: "inherit", env: process.env });
    if (r.status === 0 || r.status === 42) break;
    console.log("The connection failed. Trying again in 15 seconds (" + k + "/6)..."); sleep(15);
  }
  if (r.status === 42) { console.log("Credits ran out. Top up, then run the same block again: it carries on from here."); process.exit(0); }
  const raw = path.join(tmp, name + ".mp3");
  if (r.status === 0 && fs.existsSync(raw)) { fs.copyFileSync(raw, dst); made++; } else console.log("Could not record " + name + " this time. Run again later.");
}
console.log("\nWriting introductions recorded now: " + made);
