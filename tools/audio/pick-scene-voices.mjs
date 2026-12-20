// Finds a boy, a girl, a woman and a man voice in the ElevenLabs Voice Library, adds them to your account as "SB Boy", "SB Girl", "SB Woman" and "SB Man",
// saves the 30-second previews in tools/audio/voice-previews so you can listen, and records the choice in tools/audio/scene-voices.json.
// Safe to run again: voices already chosen are kept. Delete scene-voices.json to choose again. Needs ELEVENLABS_API_KEY.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), key = process.env.ELEVENLABS_API_KEY;
const outJson = path.join(here, "scene-voices.json"), prev = path.join(here, "voice-previews"); fs.mkdirSync(prev, { recursive: true });
const cfg = fs.existsSync(outJson) ? JSON.parse(fs.readFileSync(outJson, "utf8")) : JSON.parse(fs.readFileSync(path.join(here, "scene-voices.default.json"), "utf8"));
const H = { "xi-api-key": key, "Content-Type": "application/json" };
const WANT = [
  { tok: "BOY", name: "SB Boy", gender: "male", age: "young", queries: ["boy child", "kid boy", "young boy", "child"], must: /\b(boy|child|kid|little)\b/i, not: /\b(old|elder|grand|teen|deep|villain|announcer)\b/i },
  { tok: "GIRL", name: "SB Girl", gender: "female", age: "young", queries: ["girl child", "kid girl", "young girl", "child"], must: /\b(girl|child|kid|little)\b/i, not: /\b(old|elder|grand|teen|villain|announcer)\b/i },
  { tok: "WOMAN", name: "SB Woman", gender: "female", age: "middle_aged", queries: ["warm friendly teacher", "friendly woman french", "warm woman"], must: /(warm|friendly|teacher|kind|gentle|calm|pleasant)/i, not: /(villain|horror|whisper|asmr|sexy|seduct)/i },
  { tok: "MAN", name: "SB Man", gender: "male", age: "middle_aged", queries: ["warm friendly man", "friendly teacher man", "kind man french"], must: /(warm|friendly|teacher|kind|gentle|calm|pleasant)/i, not: /(villain|horror|whisper|asmr|deep trailer|announcer)/i }
];
async function mine(name) { const r = await fetch(`https://api.elevenlabs.io/v2/voices?search=${encodeURIComponent(name)}&page_size=50`, { headers: H }); if (!r.ok) return null; const j = await r.json(); return (j.voices || []).find(v => v.name.toLowerCase() === name.toLowerCase()) || null; }
async function shared(q, w) {
  const u = `https://api.elevenlabs.io/v1/shared-voices?page_size=60&search=${encodeURIComponent(q)}&gender=${w.gender}&age=${w.age}&sort=usage_character_count_1y`;
  const r = await fetch(u, { headers: H }); if (!r.ok) throw new Error("Voice Library search failed (" + r.status + "): " + (await r.text()).slice(0, 200)); return (await r.json()).voices || [];
}
let changed = false;
for (const w of WANT) {
  const have = await mine(w.name);
  if (have) { console.log(w.name + ": already in your account"); cfg[w.tok] = w.name; changed = true; if (!fs.existsSync(path.join(prev, w.name + ".mp3")) && have.preview_url) { try { fs.writeFileSync(path.join(prev, w.name + ".mp3"), Buffer.from(await (await fetch(have.preview_url)).arrayBuffer())); } catch (e) { } } continue; }
  let pool = [], seen = new Set();
  for (const q of w.queries) { try { for (const v of await shared(q, w)) if (!seen.has(v.voice_id)) { seen.add(v.voice_id); pool.push(v); } } catch (e) { console.log("  (" + e.message + ")"); } if (pool.length > 40) break; }
  const txt = v => [v.name, v.description, v.descriptive, v.use_case, ...(v.labels ? Object.values(v.labels) : [])].filter(Boolean).join(" ");
  const ok = pool.filter(v => v.preview_url && w.must.test(txt(v)) && !w.not.test(txt(v)) && (w.tok !== "BOY" && w.tok !== "GIRL" ? true : /\b(boy|girl|child|kid|little)\b/i.test(txt(v))));
  ok.sort((a, b) => (b.usage_character_count_1y || 0) - (a.usage_character_count_1y || 0));
  const pick = ok[0];
  if (!pick) { console.log(w.name + ": nothing suitable found in the Voice Library; keeping " + cfg[w.tok] + " for now."); continue; }
  const r = await fetch(`https://api.elevenlabs.io/v1/voices/add/${pick.public_owner_id}/${pick.voice_id}`, { method: "POST", headers: H, body: JSON.stringify({ new_name: w.name }) });
  if (!r.ok) { console.log(w.name + ": could not add \"" + pick.name + "\" (" + r.status + ") " + (await r.text()).slice(0, 160) + "; keeping " + cfg[w.tok]); continue; }
  console.log(w.name + ": added \"" + pick.name + "\" - " + String(pick.description || pick.descriptive || "").slice(0, 90));
  cfg[w.tok] = w.name; changed = true;
  try { fs.writeFileSync(path.join(prev, w.name + ".mp3"), Buffer.from(await (await fetch(pick.preview_url)).arrayBuffer())); } catch (e) { }
}
if (changed) fs.writeFileSync(outJson, JSON.stringify(cfg, null, 1));
console.log("\nVoices in use: " + JSON.stringify(cfg));
