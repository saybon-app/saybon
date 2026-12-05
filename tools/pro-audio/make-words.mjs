#!/usr/bin/env node
// SayBon - A0 word bank. Records every country, nationality, job, workplace and fixed phrase the picker cards say, one short clip each (Eryn).
//   node tools/pro-audio/make-words.mjs            records the clips that are missing (priority order: Ghana / Africa / francophone first)
//   node tools/pro-audio/make-words.mjs --dry      counts only, nothing is sent
// Clips go to public/assets/audio/professional/words/<name>.mp3. A word without a clip is spoken by the browser's French voice, so nothing breaks while this is unfinished.
// Needs ELEVENLABS_API_KEY. If the credits run out it stops, beeps, says so, and keeps everything finished so far. Run it again later and it carries on.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "..", "..");
const OUT = path.join(ROOT, "public", "assets", "audio", "professional", "words");
const KEY = process.env.ELEVENLABS_API_KEY, DRY = process.argv.includes("--dry");
const words = JSON.parse(fs.readFileSync(path.join(HERE, "words.json"), "utf8"));
fs.mkdirSync(OUT, { recursive: true });
const todo = words.filter((w) => !fs.existsSync(path.join(OUT, w.k + ".mp3")));
const chars = todo.reduce((n, w) => n + w.t.length, 0);
console.log(`${words.length} clips in the list, ${words.length - todo.length} already recorded, ${todo.length} to record (about ${chars} characters of credit).`);
if (DRY || !todo.length) process.exit(0);
if (!KEY) { console.error("No ELEVENLABS_API_KEY set."); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const alarm = (m) => { process.stdout.write("\x07\x07\x07"); console.error("\n!! " + m + "\n"); };
const xi = (p, init = {}) => fetch("https://api.elevenlabs.io" + p, { ...init, headers: { "xi-api-key": KEY, ...(init.headers || {}) } });
let r = await xi("/v1/voices");
if (r.status === 401) { alarm("ElevenLabs says the key is not valid."); process.exit(1); }
const vs = r.ok ? ((await r.json()).voices || []) : [];
const want = (process.env.ELEVENLABS_VOICE || "Eryn").toLowerCase();
const names = [...new Set([want, want.replace(/y/g, "i"), want.replace(/i/g, "y")])];
const voice = names.map((n) => vs.find((x) => x.name.toLowerCase() === n)).find(Boolean) || names.map((n) => vs.find((x) => x.name.toLowerCase().startsWith(n))).find(Boolean);
if (!voice) { alarm(`Voice "${want}" not found in this account.`); process.exit(1); }
r = await xi("/v1/models"); const ms = r.ok ? await r.json() : [];
const model = process.env.ELEVENLABS_MODEL || (ms.find((m) => /v4/i.test(m.name + m.model_id)) || ms.find((m) => /v3/i.test(m.model_id)) || ms.find((m) => m.model_id === "eleven_multilingual_v2") || ms[0]).model_id;   // same pick as the lessons: v4 first
const isV3 = /v3|v4/i.test(model);
const settings = isV3 ? { stability: 0.5, similarity_boost: 0.75 } : { stability: 0.6, similarity_boost: 0.8, style: 0, use_speaker_boost: true };
console.log(`Voice ${voice.name}, model ${model}. Recording ${todo.length} clips...`);
let done = 0, fails = 0, langOK = true;
for (const w of todo) {
  let ok = false;
  for (let a = 1; a <= 3 && !ok; a++) {
    const body = Object.assign({ text: w.t, model_id: model, voice_settings: settings }, langOK ? { language_code: "fr" } : {});
    const res = await xi(`/v1/text-to-speech/${voice.voice_id}?output_format=mp3_44100_64`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "audio/mpeg" }, body: JSON.stringify(body) });
    if (res.ok) { fs.writeFileSync(path.join(OUT, w.k + ".mp3"), Buffer.from(await res.arrayBuffer())); ok = true; done++; if (done % 25 === 0) console.log(`  ${done}/${todo.length}`); break; }
    const msg = (await res.text()).slice(0, 300);
    if (res.status === 400 && langOK && /language/i.test(msg)) { langOK = false; a--; continue; }
    if (res.status === 401) { alarm("ElevenLabs says the key is not valid."); process.exit(1); }
    if (res.status === 402 || /quota/i.test(msg)) { alarm(`OUT OF CREDITS after ${done} new clips. Everything finished is kept. Add credits, then run the same command again to carry on.`); process.exit(2); }
    if (res.status === 429 || res.status >= 500) { await sleep(1500 * a); continue; }
    console.error(`  "${w.t}": ElevenLabs error ${res.status}: ${msg}`); break;
  }
  if (!ok && ++fails >= 3) { alarm("Three clips failed in a row, so I stopped. Run it again."); process.exit(1); }
  if (ok) fails = 0;
}
console.log(`\nDone: ${done} new clips recorded.`);
