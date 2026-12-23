// Records the spoken introduction of the Schools reading lesson (one short clip). Safe to run again: it only records what is missing.
// Needs ELEVENLABS_API_KEY. Output: public/assets/audio/writing/R_sch_intro.mp3
import { spawnSync } from "child_process"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..", ".."), out = path.join(root, "public", "assets", "audio", "writing"), tmp = path.join(here, "ad-tmp", "readintro"), sd = path.join(here, "scripts-w");
for (const d of [out, tmp, sd]) fs.mkdirSync(d, { recursive: true });
const name = "R_sch_intro", text = "[warmly] Today we are going to read. Read each phrase out loud before the clock runs out. Your microphone opens by itself, so just start talking. If something needs fixing, I will point to the words on the screen, and then you read it again. Press start when you are ready.";
const dst = path.join(out, name + ".mp3");
if (fs.existsSync(dst) && fs.statSync(dst).size > 2000) { console.log("Reading introduction already recorded."); process.exit(0); }
const sp = path.join(sd, name + ".txt"); fs.writeFileSync(sp, text + "\n");
const sleep = s => spawnSync("node", ["-e", `setTimeout(()=>{},${s * 1000})`]);
let r;
for (let k = 1; k <= 6; k++) {
  console.log("\nRecording " + name + " ...");
  r = spawnSync("node", [path.join(here, "make-audio.mjs"), "--level", "a1", "--lesson", "1", "--name", name, "--script", sp, "--outdir", tmp, "--notag"], { stdio: "inherit", env: process.env });
  if (r.status === 0 || r.status === 42) break;
  console.log("The connection failed. Trying again in 15 seconds (" + k + "/6)..."); sleep(15);
}
if (r.status === 42) { console.log("Credits ran out. Top up, then run the same block again."); process.exit(0); }
const raw = path.join(tmp, name + ".mp3");
if (r.status === 0 && fs.existsSync(raw)) { fs.copyFileSync(raw, dst); console.log("Recorded: " + dst); } else console.log("Could not record the reading introduction this time. Run again later.");
