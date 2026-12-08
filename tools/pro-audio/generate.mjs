#!/usr/bin/env node
// SayBon · French for Professionals · A0 Lesson 1
// Turns a0-l1.script.txt (or a0-l2.script.txt with --lesson=a0-l2) into one finished lesson MP3 with ElevenLabs.
//   node tools/pro-audio/generate.mjs            full lesson -> public/assets/audio/professional/a0-l1/
//   node tools/pro-audio/generate.mjs --preview  just the welcome intro -> tools/pro-audio/out/preview.mp3
//   node tools/pro-audio/generate.mjs --dry      no API calls; shows lines, characters and length
// The API key is read from the ELEVENLABS_API_KEY environment variable. It is never stored in a file.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const LESSON_ID = ((process.argv.slice(2).find((a) => a.startsWith("--lesson=")) || "--lesson=a0-l1").split("=")[1] || "a0-l1").trim();   // a0-l1 (default) or a0-l2
const SCRIPT = path.join(HERE, LESSON_ID + ".script.txt");
const CACHE = path.join(HERE, "cache");
const OUT_PREVIEW = path.join(HERE, "out");
const OUT_PUBLIC = path.join(ROOT, "public", "assets", "audio", "professional", LESSON_ID);
const argv = new Set(process.argv.slice(2));
const DRY = argv.has("--dry"), PREVIEW = argv.has("--preview");
const KEY = process.env.ELEVENLABS_API_KEY;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stripTags = (s) => s.replace(/\[[^\]]*\]\s*/g, "").replace(/\s+/g, " ").trim();
const die = (m) => { console.error("\n✖ " + m + "\n"); process.exit(1); };

/* ---------- 1. read the script ---------- */
function parse(txt) {
  const items = [];
  let section = "Introduction";
  txt.split(/\r?\n/).forEach((raw, n) => {
    const line = raw.trim();
    if (!line || line.startsWith("//")) return;
    if (line.startsWith("#")) { section = line.replace(/^#+\s*/, ""); items.push({ kind: "section", title: section }); return; }
    /*SBL56*/let pk = line.match(/^PICK:\s*([a-z]+)\s*\|\s*(.+?)\s*\|\s*(.+)$/);
    if (pk) { items.push({ kind: "marker", section, step: { k: "select", kind: pk[1], instruction: pk[2], cardTitle: pk[3] } }); return; }
    pk = line.match(/^SAYQ:\s*(.+)$/);
    if (pk) { items.push({ kind: "marker", section, step: { k: "say", t: pk[1] } }); return; }
    let m = line.match(/^(G|PL):\s*(\d+)$/);
    if (m) { items.push({ kind: m[1] === "G" ? "gap" : "learner", ms: +m[2] }); return; }
    m = line.match(/^(T|F|S|A|B|Q)(?:\*(\d+))?(\+{0,3}):\s*(.+)$/);   // Q = the teacher's QUESTION half of a greeting pair (Eryn, French, no pause: the reply F+ line follows at once)
    if (!m) die(`Script line ${n + 1} is not in the right format:\n  ${line}`);
    const [, who, rep, plus, text] = m;
    for (let i = 0; i < (rep ? +rep : 1); i++) items.push({ kind: "say", who, text, pauses: plus.length, section });
  });
  return items;
}

/* ---------- 2. ElevenLabs ---------- */
const xi = (p, init = {}) => fetch("https://api.elevenlabs.io" + p, { ...init, headers: { "xi-api-key": KEY, ...(init.headers || {}) } });

async function pickModel() {
  const forced = process.env.ELEVENLABS_MODEL;
  const r = await xi("/v1/models");
  if (r.status === 401) die("ElevenLabs says the API key is not valid (401). Check ELEVENLABS_API_KEY.");
  const list = r.ok ? await r.json() : [];
  const m = forced ? { model_id: forced, name: forced }
    : list.find((x) => /v4/i.test(x.name + x.model_id)) || list.find((x) => /v3/i.test(x.model_id))
    || list.find((x) => x.model_id === "eleven_multilingual_v2") || list[0];
  if (!m) die("Could not find any ElevenLabs model on this account.");
  return { id: m.model_id, name: m.name || m.model_id };
}
async function pickVoice(want) {
  if (/^[A-Za-z0-9]{20}$/.test(want)) return { id: want, name: want };
  const r = await xi("/v1/voices");
  const list = r.ok ? ((await r.json()).voices || []) : [];
  const names = [...new Set([want.toLowerCase(), want.toLowerCase().replace(/y/g, "i"), want.toLowerCase().replace(/i/g, "y")])]; // Eryn / Erin
  const v = names.map((w) => list.find((x) => x.name.toLowerCase() === w)).find(Boolean)
    || names.map((w) => list.find((x) => x.name.toLowerCase().startsWith(w))).find(Boolean)
    || names.map((w) => list.find((x) => x.name.toLowerCase().includes(w))).find(Boolean);
  if (!v) die(`Voice "${want}" was not found in this ElevenLabs account. Set ELEVENLABS_VOICE to a voice name or voice id.`);
  return { id: v.voice_id, name: v.name };
}

/* The second speaker in the dialogues: a MALE voice (so A = Eryn and B = a man sound like two different people).
   ELEVENLABS_VOICE_B can force any voice name or id. Otherwise: a known male voice found in the account, then any male voice in the account. */
const MALE_PREFERENCE = ["Daniel", "Adam", "George", "Josh", "Antoni", "Liam", "Charlie", "Brian", "Callum", "Chris"];
const MALE_PREMADE_IDS = { Daniel: "onwK4e9ZLuTAKqWW03F9", Adam: "pNInz6obpgDQGcFmaJgB", George: "JBFqnCBsd6RMkjVDRZzb", Josh: "TxGEqnHWrfWFTfGW9XjX" };
async function pickMaleVoice(avoidId) {
  const forced = process.env.ELEVENLABS_VOICE_B;
  if (forced) return pickVoice(forced);
  const r = await xi("/v1/voices");
  const list = r.ok ? ((await r.json()).voices || []).filter((x) => x.voice_id !== avoidId) : [];
  for (const n of MALE_PREFERENCE) {
    const v = list.find((x) => x.name.toLowerCase() === n.toLowerCase()) || list.find((x) => x.name.toLowerCase().startsWith(n.toLowerCase()));
    if (v) return { id: v.voice_id, name: v.name };
  }
  const anyMale = list.find((x) => String((x.labels || {}).gender || "").toLowerCase() === "male");
  if (anyMale) return { id: anyMale.voice_id, name: anyMale.name };
  for (const [n, id] of Object.entries(MALE_PREMADE_IDS)) {
    const g = await xi("/v1/voices/" + id);
    if (g.ok) return { id, name: n };
  }
  die("Could not find a male voice in this ElevenLabs account. Set ELEVENLABS_VOICE_B to a male voice name or id, then run again.");
}
let langOK = true;   // language_code is sent on French lines so a lone word like "Comment" is not read as English
async function tts(voiceId, text, model, settings, lang) {
  for (let a = 1; a <= 4; a++) {
    const r = await xi(`/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify(Object.assign({ text, model_id: model.id, voice_settings: settings }, lang && langOK ? { language_code: lang } : {})),
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const msg = (await r.text()).slice(0, 300);
    if (r.status === 400 && lang && langOK && /language/i.test(msg)) { langOK = false; console.log("  (this model does not take a language code; French words are sent as they are)"); continue; }
    if (r.status === 401) die("ElevenLabs says the API key is not valid (401).");
    if (r.status === 402 || /quota/i.test(msg)) die("ElevenLabs says the account is out of credits:\n  " + msg);
    if (r.status === 429 || r.status >= 500) { await sleep(1500 * a); continue; }
    die(`ElevenLabs error ${r.status}: ${msg}`);
  }
  die("ElevenLabs kept failing after 4 tries. Run the same command again; finished lines are saved and will not be paid for twice.");
}

/* ---------- 3. MP3 helpers (128 kbps, 44.1 kHz, as ElevenLabs returns) ---------- */
const BR = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], SR = [44100, 48000, 32000];
function frameLen(b, o = 0) {
  const br = BR[(b[o + 2] >> 4) & 15], sr = SR[(b[o + 2] >> 2) & 3];
  return br && sr ? Math.floor((144000 * br) / sr) + ((b[o + 2] >> 1) & 1) : 0;
}
function cleanMp3(buf) {
  let s = 0;
  if (buf.slice(0, 3).toString() === "ID3") s = 10 + (((buf[6] & 127) << 21) | ((buf[7] & 127) << 14) | ((buf[8] & 127) << 7) | (buf[9] & 127));
  while (s < buf.length - 4 && !(buf[s] === 0xff && (buf[s + 1] & 0xe0) === 0xe0)) s++;
  let e = buf.length;
  if (e - 128 > s && buf.slice(e - 128, e - 125).toString() === "TAG") e -= 128;
  let body = buf.slice(s, e);
  const probe = body.slice(0, 60).toString("latin1");
  if (/Xing|Info/.test(probe)) { const n = frameLen(body); if (n) body = body.slice(n); }
  return body;
}
const msOf = (buf) => buf.length / 16;                       // 128 kbps = 16 bytes per millisecond
function silenceMaker(sample) {
  const h = Buffer.from(sample.slice(0, 4)); h[2] &= ~0x02; // no padding bit
  const frame = Buffer.alloc(frameLen(h)); h.copy(frame);   // header + zeros = a frame of silence
  const frameMs = 1152 / 44.1;
  return (ms) => Buffer.concat(Array(Math.max(1, Math.round(ms / frameMs))).fill(frame));
}

/* ---------- 4. main ---------- */
const items = parse(fs.readFileSync(SCRIPT, "utf8"));
let work = items;
if (PREVIEW) { const cut = items.findIndex((x) => x.kind === "section" && /part 1/i.test(x.title)); work = items.slice(0, cut > 0 ? cut : 15); }
const says = work.filter((x) => x.kind === "say");
const uniq = new Set(says.map((x) => x.who + "|" + x.text));
const chars = [...uniq].reduce((n, k) => n + stripTags(k.split("|").slice(1).join("|")).length, 0);
console.log(`\nSayBon · French for Professionals · ${LESSON_ID}`);
console.log(`  ${says.length} spoken lines, ${uniq.size} different clips, about ${chars.toLocaleString()} characters of ElevenLabs credit.`);
if (DRY) { console.log("  (dry run, nothing was sent)\n"); process.exit(0); }
if (!KEY) die('No ElevenLabs key found. In PowerShell, run this first (use your own key):\n  $env:ELEVENLABS_API_KEY = "paste-your-key-here"');

const model = await pickModel();
const tagsOK = /v[3-9]/i.test(model.id) && String(process.env.ELEVENLABS_TAGS || "on").toLowerCase() !== "off";
const settings = tagsOK ? { stability: Number(process.env.ELEVENLABS_STABILITY ?? 0.5) }
  : { stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true };
const voiceA = await pickVoice(process.env.ELEVENLABS_VOICE || "Eryn");
const voiceB = await pickMaleVoice(voiceA.id);
if (voiceB.id === voiceA.id) die("The two dialogue voices came out the same. Set ELEVENLABS_VOICE_B to a different (male) voice name or id.");
console.log(`  Model: ${model.name} (${model.id})  ·  performance tags: ${tagsOK ? "ON" : "OFF (this model would read them aloud)"}`);
console.log(`  Teacher voice (T, F and speaker A): ${voiceA.name}`);
console.log(`  Second speaker in dialogues (B):   ${voiceB.name}\n`);

fs.mkdirSync(CACHE, { recursive: true });
const voiceFor = (x) => (x.who === "B" ? voiceB : voiceA);
const textFor = (x) => (tagsOK ? x.text : stripTags(x.text));
const langFor = (x) => (x.who === "T" ? null : "fr");   // Q and F are French
const shortFr = (x) => langFor(x) && stripTags(x.text).replace(/[^\p{L}\s'-]/gu, "").trim().split(/\s+/).length <= 2;
const keyOf = (x) => crypto.createHash("sha1").update([voiceFor(x).id, model.id, JSON.stringify(settings), textFor(x)].concat(LESSON_ID !== "a0-l1" && shortFr(x) ? ["fr"] : []).join("|")).digest("hex").slice(0, 24);
const jobs = new Map();
says.forEach((x) => { x.file = path.join(CACHE, keyOf(x) + ".mp3"); if (!jobs.has(x.file)) jobs.set(x.file, x); });
const todo = [...jobs.values()].filter((x) => !fs.existsSync(x.file));
console.log(`  ${jobs.size - todo.length} clips already saved, ${todo.length} to make.`);
let done = 0;
async function worker() {
  while (todo.length) {
    const x = todo.shift();
    const buf = await tts(voiceFor(x).id, textFor(x), model, settings, langFor(x));
    fs.writeFileSync(x.file, buf);
    console.log(`  [${++done}] ${x.who}  ${stripTags(x.text).slice(0, 70)}`);
  }
}
await Promise.all([worker(), worker()]);

/* stitch: clip, then the right gap, in script order */
const GAP = { T: 450, F: 400, S: 400, A: 650, B: 650, Q: 180 };   // Q: short gap, so question and reply sound like one exchange
const learnerMs = (clipMs) => Math.min(8000, Math.max(2400, 1800 + clipMs * 1.3));
let silence = null, t = 0;
const parts = [], lines = [], sections = [];
const add = (b) => { parts.push(b); t += msOf(b); };
for (const it of work) {
  if (it.kind === "section") { if (silence) add(silence(800)); sections.push({ title: it.title, startMs: Math.round(t) }); continue; }
  if (it.kind === "marker") { lines.push({ section: it.section, speaker: "marker", marker: it.step, lang: "", text: "", startMs: Math.round(t), endMs: Math.round(t), learnerPause: false, pauseAfterMs: 0 }); continue; }
  if (it.kind === "gap" || it.kind === "learner") {
    if (silence) add(silence(it.ms));
    if (it.kind === "learner" && lines.length) lines[lines.length - 1].freePauseMs = (lines[lines.length - 1].freePauseMs || 0) + it.ms;   // long "speak freely" window after the previous line
    continue;
  }
  const clip = cleanMp3(fs.readFileSync(it.file));
  if (!silence) silence = silenceMaker(clip);
  const start = t; add(clip); const end = t;
  let after = 0;
  if (it.pauses) { for (let k = 0; k < it.pauses; k++) { const g = learnerMs(msOf(clip)); add(silence(g)); after += g; } }
  else { add(silence(GAP[it.who])); after = GAP[it.who]; }
  lines.push({ section: it.section, speaker: it.who === "T" ? "teacher" : it.who === "F" || it.who === "S" || it.who === "Q" ? "teacher-fr" : it.who === "A" ? "dialogue-a" : "dialogue-b",
    lang: it.who === "T" ? "en" : "fr", text: stripTags(it.text), startMs: Math.round(start), endMs: Math.round(end), learnerPause: it.pauses > 0, pauseAfterMs: Math.round(after), ...(it.who === "S" ? { slow: true } : {}), ...(it.who === "Q" ? { q: true } : {}) });
}
const mp3 = Buffer.concat(parts);
const outDir = PREVIEW ? OUT_PREVIEW : OUT_PUBLIC;
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, PREVIEW ? "preview.mp3" : "lesson.mp3"), mp3);
if (!PREVIEW) fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify({
  lesson: "pro-" + LESSON_ID, title: ({ "a0-l1": "Greetings & Everyday Conversation", "a0-l2": "Formal Greetings & Professional Conversation", "a0-l5": "Getting to Know You · Everyday French", "a0-l6": "Getting to Know You · Formal French", "a0-l7": "The Interview · Introduce Yourself", "a0-l8": "Introduce Yourself · Everyday French", "a0-l9": "The Interview · Your Workplace", "a0-l10": "Your Workplace · Everyday French", "a0-l11": "The Interview · Languages and Goals", "a0-l12": "Languages and Goals · Everyday French", "a0-l13": "The Full Interview", "a0-l14": "The Full Conversation · Everyday French","a0-l15": "What Time Is It? · Everyday French","a0-l16": "The Time at Work · Formal French","a0-l17": "The Days of the Week · Everyday French","a0-l18": "Days and Dates at Work · Formal French","a0-l19": "Months and Birthdays · Everyday French","a0-l20": "The Calendar · Formal French","a0-l21": "Making Plans with a Friend · Everyday French","a0-l22": "Making an Appointment · Formal French","a0-l23": "Being Late and Cancelling · Everyday French","a0-l24": "Rescheduling a Meeting · Formal French", "a1-l1": "Meeting Your Neighbour · Everyday French", "a1-l2": "Meeting a Colleague · Formal French", "a1-l3": "Your Day · Everyday French", "a1-l4": "Your Working Day · Formal French", "a1-l5": "At the Market · Everyday French", "a1-l6": "Prices and Orders · Formal French", "a1-l7": "Your Family · Everyday French", "a1-l8": "Your Team · Formal French", "a1-l9": "Finding Your Way · Everyday French", "a1-l10": "Welcoming a Visitor · Formal French", "a1-l11": "At the Café · Everyday French", "a1-l12": "The Business Lunch · Formal French", "a1-l13": "Your Weekend · Everyday French", "a1-l14": "Your Work Report · Formal French", "a1-l15": "How Do You Feel? · Everyday French", "a1-l16": "Problems at Work · Formal French", "a1-l17": "On the Phone · Everyday French", "a1-l18": "On the Phone at Work · Formal French", "a1-l19": "A Day in the City · Everyday Capstone", "a1-l20": "Your First Week · Formal Capstone" })[LESSON_ID] || (() => { try { return JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "titles.json"), "utf8"))[LESSON_ID]; } catch { return null; } })() || LESSON_ID, course: "French for Professionals · " + (LESSON_ID.startsWith("a1") ? "A1" : "A0"),
  audio: "lesson.mp3", durationMs: Math.round(t), voice: voiceA.name, voiceB: voiceB.name, model: model.id, tags: tagsOK,
  generated: new Date().toISOString(), sections, lines }, null, 1));
const mins = (t / 60000).toFixed(1);
console.log(`\n✔ Done. ${mins} minutes of audio -> ${path.relative(ROOT, outDir)}${path.sep}${PREVIEW ? "preview.mp3" : "lesson.mp3"}\n`);
