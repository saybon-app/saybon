// Records the teacher's reading for the French for Professionals "Literacy" cards (Eryn, Eleven v4, as the other lessons).
//   $env:ELEVENLABS_API_KEY = "your-key"
//   node tools/writing/generate-literacy-audio.mjs            records every missing clip (stops by itself when credits run out; run again to carry on)
//   node tools/writing/generate-literacy-audio.mjs --dry      only counts clips and characters
//   node tools/writing/generate-literacy-audio.mjs --only a0  limit to ids starting RP_a0 (or a0_s3 for one card)
import fs from "node:fs"; import path from "node:path";
const ROOT = process.cwd(), LIST = path.join(ROOT, "tools", "writing", "literacy-audio.json"), OUT = path.join(ROOT, "public", "assets", "audio", "lessons");
const DRY = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), ONLY = oi > 0 ? process.argv[oi + 1] : "";
const KEY = process.env.ELEVENLABS_API_KEY, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const die = (m) => { console.error("\n✖ " + m + "\n"); process.exit(1); };
if (!fs.existsSync(LIST)) die("Run  node tools/writing/build-writing.mjs  first (it makes literacy-audio.json).");
const all = JSON.parse(fs.readFileSync(LIST, "utf8")).filter((x) => !ONLY || x.id.includes(ONLY));
fs.mkdirSync(OUT, { recursive: true });
const todo = all.filter((x) => !fs.existsSync(path.join(OUT, x.id + ".mp3")));
console.log(`${all.length} clips in the list, ${todo.length} still to record, ${todo.reduce((a, x) => a + x.text.length, 0)} characters.`);
if (DRY || !todo.length) process.exit(0);
if (!KEY) die('No ElevenLabs key. In PowerShell run:  $env:ELEVENLABS_API_KEY = "paste-your-key-here"');
const xi = (p, init = {}) => fetch("https://api.elevenlabs.io" + p, { ...init, headers: { "xi-api-key": KEY, ...(init.headers || {}) } });
const ms = await xi("/v1/models"); if (ms.status === 401) die("ElevenLabs says the key is not valid (401).");
const models = ms.ok ? await ms.json() : []; const model = process.env.ELEVENLABS_MODEL || (models.find((m) => /v4/i.test(m.name + m.model_id)) || models.find((m) => /v3/i.test(m.model_id)) || models[0] || {}).model_id;
if (!model) die("No ElevenLabs model found on this account.");
const vs = await xi("/v1/voices"); const voices = vs.ok ? (await vs.json()).voices || [] : [];
const want = process.env.ELEVENLABS_VOICE || "Eryn", v = voices.find((x) => /^er[iy]n/i.test(x.name) && x.name.toLowerCase().startsWith(want.toLowerCase().slice(0, 3))) || voices.find((x) => x.name.toLowerCase() === want.toLowerCase()) || voices.find((x) => x.voice_id === want);
if (!v) die(`Voice "${want}" was not found in this account. Set ELEVENLABS_VOICE to a voice name or id.`);
console.log(`Model ${model}, voice ${v.name}\n`);
let langOK = true, done = 0;
for (const x of todo) {
  let buf = null;
  for (let a = 1; a <= 4 && !buf; a++) {
    const r = await xi(`/v1/text-to-speech/${v.voice_id}?output_format=mp3_44100_128`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify(Object.assign({ text: x.text, model_id: model, voice_settings: { stability: 0.5 } }, langOK ? { language_code: "fr" } : {})) });
    if (r.ok) { buf = Buffer.from(await r.arrayBuffer()); break; }
    const t = (await r.text()).slice(0, 240);
    if (r.status === 400 && langOK && /language/i.test(t)) { langOK = false; continue; }
    if (r.status === 401) die("ElevenLabs says the key is not valid (401).");
    if (r.status === 402 || /quota|credit/i.test(t)) { console.log(`\nOut of credits after ${done} clips. Top up or swap the key, then run the same command again: finished clips are kept.`); process.exit(0); }
    if (r.status === 429 || r.status >= 500) { await sleep(1500 * a); continue; }
    die(`ElevenLabs error ${r.status}: ${t}`);
  }
  if (!buf) die("ElevenLabs kept failing. Run the same command again; finished clips are kept.");
  fs.writeFileSync(path.join(OUT, x.id + ".mp3"), buf); done++; if (done % 10 === 0) console.log(`  ${done} / ${todo.length}`);
}
console.log(`\nDone: ${done} clips saved in public/assets/audio/lessons. Commit, push and deploy to make them live.`);
