// SayBon teacher audio. Usage:
//   node make-audio.mjs --level a0-les-petits --lesson 1 --script lesson1.txt [--dry]
// Key: environment variable ELEVENLABS_API_KEY (never stored in the project).
import fs from "fs"; import path from "path"; import crypto from "crypto";
import { spawnSync } from "child_process";
let ffmpeg = "ffmpeg"; try { ffmpeg = (await import("ffmpeg-static")).default || "ffmpeg"; } catch {}
import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(here, "config.json"), "utf8"));
const a = {}; for (let i = 2; i < process.argv.length; i++) { const k = process.argv[i]; if (k.startsWith("--")) { const n = process.argv[i + 1]; if (!n || n.startsWith("--")) a[k.slice(2)] = true; else { a[k.slice(2)] = n; i++; } } }
if (!a.script) { console.log("Need --script <file.txt>"); process.exit(1); }
const level = a.level || "default";
const voiceName = a.voice || cfg.voices[level] || cfg.voices.default;
const outName = a.name || `${level}-lesson${a.lesson || "x"}`;
const outDir = a.outdir ? path.resolve(a.outdir) : path.join(here, "out"), cache = path.join(here, "cache"), tmp = path.join(here, "cache", "tmp-" + outName);
for (const d of [outDir, cache, tmp]) fs.mkdirSync(d, { recursive: true });
const run = (args) => { const r = spawnSync(ffmpeg, ["-y", "-loglevel", "error", ...args]); if (r.status) throw new Error("ffmpeg: " + r.stderr); };

// ---- parse: split on pause tags; everything else (emotion tags) goes to ElevenLabs untouched
export function parse(text) {
  const items = []; let buf = "", sil = 0, glue = false;
  const flush = () => {
    const t = buf.trim(); buf = "";
    if (/\p{L}/u.test(t.replace(/\[[^\]]*\]/g, ""))) { if (sil) items.push({ sil }); sil = 0; items.push({ say: t.replace(/[ \t]*\n[ \t]*/g, " ").replace(/\s{2,}/g, " "), ...(glue ? { trimStart: true } : {}) }); glue = false; }
  };
  for (const part of text.split(/(\[(?:short pause|long pause|pause|your turn|long turn|repeat|beat|turn:[^\]]*)\])/gi)) {
    const m = part.match(/^\[(short pause|long pause|pause|your turn|long turn|repeat)\]$/i), tm = part.match(/^\[turn:([^\]]*)\]$/i);
    if (/^\[beat\]$/i.test(part)) { flush(); const last = items.length ? items[items.length - 1] : null; if (last && last.say) last.trimEnd = true; glue = true; items.push({ sil: 0.08 }); sil = 0; continue; }
    if (tm) { flush(); const w = tm[1].trim().split(/\s+/).filter(Boolean).length; items.push({ sil: sil + Math.min(8, Math.max(2.5, 0.9 + 0.4 * w)), child: true }); sil = 0; continue; }
    if (m && /^repeat$/i.test(m[1])) { flush(); const prev = items.length ? items[items.length - 1] : null; const words = prev && prev.say ? prev.say.replace(/\[[^\]]*\]/g, "").split(/\s+/).filter(Boolean).length : 3; items.push({ sil: Math.min(5, Math.max(2.0, 0.8 + 0.4 * words)) }); sil = 0; }
    else if (m && /turn$/i.test(m[1])) { flush(); items.push({ sil: sil + (/long/i.test(m[1]) ? (cfg.longTurnSeconds || 10) : (cfg.childGapSeconds || 2)), child: true }); sil = 0; }
    else if (m) { flush(); sil += cfg.pauseSeconds[m[1].toLowerCase()]; } else buf += part;
  }
  flush(); return items;
}
if (level !== "a0-les-petits" && cfg.upperChildGapSeconds) cfg.childGapSeconds = cfg.upperChildGapSeconds;
if (a.gap) cfg.childGapSeconds = +a.gap;
const items = parse(fs.readFileSync(a.script, "utf8"));
for (const it of items) if (it.say && cfg.alwaysTag && !a.notag && level === "a0-les-petits" && !it.say.toLowerCase().includes(cfg.alwaysTag)) it.say = cfg.alwaysTag + " " + it.say;
// a silence right after the child's cue (a drilled word, or "you will say...") is the child's turn: make sure it is long enough
const CUE = /(bonjour|salut|au revoir)[\s?!.\u2026,]*$/i, CUE2 = /you will say[\s?!.\u2026,]*$/i;
for (let i = 1; i < items.length; i++) if (items[i].sil && items[i - 1].say && (items[i].child || items[i].sil >= 0.3)) { const bare = items[i - 1].say.replace(/\[[^\]]*\]/g, "").trim(); if (CUE.test(bare) || CUE2.test(bare)) { items[i].child = true; items[i].sil = Math.max(items[i].sil, cfg.childGapSeconds || 2); } }
console.log(`${items.filter(i => i.say).length} spoken pieces, voice: ${a.dry ? "(dry run)" : voiceName}`);

const key = process.env.ELEVENLABS_API_KEY;
const vids = {};
async function getVoice(voiceName = globalThis.__vn) {
  const idf = path.join(cache, `voice-${voiceName}.txt`);
  if (fs.existsSync(idf)) return fs.readFileSync(idf, "utf8");
  const r = await fetch(`https://api.elevenlabs.io/v2/voices?search=${encodeURIComponent(voiceName)}&page_size=100`, { headers: { "xi-api-key": key } });
  if (!r.ok) throw new Error(`Voice lookup failed (${r.status}): ${await r.text()}`);
  const v = (await r.json()).voices.filter(x => x.name.toLowerCase().startsWith(voiceName.toLowerCase()));
  if (!v.length) throw new Error(`No voice named "${voiceName}" in your account. Add it to My Voices first.`);
  const id = (v.find(x => x.name.toLowerCase() === voiceName.toLowerCase()) || v[0]).voice_id; fs.writeFileSync(idf, id); return id;
}

let _left = null, _calls = 0;
async function creditGuard(text) {
  const need = text.replace(/\[[^\]]*\]/g, "").length;
  if (_left === null || _calls++ % 15 === 0) {
    try { const r = await fetch("https://api.elevenlabs.io/v1/user/subscription", { headers: { "xi-api-key": key } }); if (r.ok) { const j = await r.json(); _left = j.character_limit - j.character_count; } else _left = Infinity; } catch { _left = Infinity; }
  }
  _left -= need;
  if (_left < 150) { console.log(`\nOUT OF CREDITS (about ${Math.max(0, Math.round(_left + need))} left) - stopped cleanly. Everything made so far is saved. Top up, then run the same command again.`); process.exit(42); }
}
async function speak(text, vn = voiceName) {
  const fr = /\[fr\]/i.test(text); if (fr) text = text.replace(/\s*\[fr\]\s*/gi, " ").trim();   // [fr] = a French line: tell ElevenLabs it is French (a lone word like Bonjour is otherwise read as English), same settings as the approved Professionals lessons
  const h = crypto.createHash("sha1").update([vn, cfg.model, fr ? "fr" : cfg.stability, fr ? "" : cfg.similarity, text].join("|")).digest("hex").slice(0, 16);
  const f = path.join(cache, h + (a.dry ? ".dry.mp3" : ".mp3"));
  if (fs.existsSync(f)) return f;
  if (a.dry) { const words = text.replace(/\[[^\]]*\]/g, "").split(/\s+/).filter(Boolean).length; run(["-f", "lavfi", "-i", `sine=frequency=440:duration=${Math.max(.4, words * .35)}`, "-ar", "44100", "-ac", "1", f]); return f; }
  vids[vn] ||= await getVoice(vn);
  await creditGuard(text);
  const vs = fr ? { stability: cfg.stability } : { stability: cfg.stability, similarity_boost: cfg.similarity };
  const go = (withLang) => fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vids[vn]}?output_format=mp3_44100_128`, { method: "POST", headers: { "xi-api-key": key, "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ text, model_id: cfg.model, voice_settings: vs }, withLang ? { language_code: "fr" } : {})) });
  let r = await go(fr);
  if (fr && r.status === 400) { const b = await r.clone().text(); if (/language/i.test(b)) { console.log("  (this model does not take a language code; French is sent as it is)"); r = await go(false); } }
  if (r.status===401||r.status===402||r.status===429){const b=await r.text(); if(/quota|credit|limit/i.test(b)){ console.log("\nOUT OF CREDITS - stopped cleanly. Everything made so far is saved. Top up, then run the same command again."); process.exit(42);} throw new Error(`ElevenLabs error (${r.status}): ${b}`);}
  if (!r.ok) throw new Error(`ElevenLabs error (${r.status}): ${await r.text()}`);
  fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); return f;
}
if (!a.dry && !key) { console.log("Set ELEVENLABS_API_KEY first (see instructions)."); process.exit(1); }

const dur = (f) => { const r = spawnSync(ffmpeg, ["-i", f]); const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(String(r.stderr)); return m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : 0; };
const parts = []; const gaps = []; let n = 0, cur = 0;
for (const it of items) {
  const w = path.join(tmp, String(n++).padStart(3, "0") + ".wav");
  if (it.say) { let vn = voiceName; const am = /^\[as:([^\]]+)\]\s*/.exec(it.say); if (am) { vn = am[1].trim(); it.say = it.say.slice(am[0].length); } const f = await speak(it.say, vn); { const fl = []; if (it.trimStart) fl.push("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04"); if (it.trimEnd) fl.push("areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse"); run(["-i", f, ...(fl.length ? ["-af", fl.join(",")] : []), "-ar", "44100", "-ac", "1", w]); } cur += dur(w); process.stdout.write("."); }
  else { run(["-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(it.sil), w]); if (it.child) gaps.push([+(cur + 0.25).toFixed(2), +(cur + it.sil - 0.1).toFixed(2)]); cur += it.sil; }
  parts.push(w);
}
const list = path.join(tmp, "list.txt"); fs.writeFileSync(list, parts.map(p => `file '${p.replace(/\\/g, "/")}'`).join("\n"));
const out = path.join(outDir, outName + ".mp3");
run(["-f", "concat", "-safe", "0", "-i", list, "-codec:a", "libmp3lame", "-q:a", "3", out]);
fs.rmSync(tmp, { recursive: true, force: true });
if (gaps.length) { fs.writeFileSync(path.join(outDir, outName + ".json"), JSON.stringify({ dur: +cur.toFixed(2), gaps })); console.log(`\n${gaps.length} child turns marked`); }
console.log(`\nDone: ${out}`);
