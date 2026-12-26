// SayBon intro music: fits the SayBon theme to any intro voice-over and mixes both into one mp3.
// The theme starts loud, drops to a quiet bed for the voice, and rises to a loud ending. This keeps the loud start and the
// loud ending as they are, and makes the quiet part longer (repeating parts of the bed) or shorter (cutting from the middle of the bed) so the
// loud ending begins just after the last word.
// Use:  node tools/audio/fit-theme.mjs <voice.mp3> <out.mp3>      (or: import { fitTheme } from "./fit-theme.mjs")
import fs from "fs"; import path from "path"; import { spawnSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
let ffmpeg = "ffmpeg"; try { const m = await import("ffmpeg-static"); if (m.default) ffmpeg = m.default; } catch { }
const THEME = path.resolve(here, "..", "..", "public", "assets", "audio", "music", "saybon-theme.mp3");
const SR = 44100, HEAD = 3.0, BED_END = 30.0, TAIL_FROM = 30.05, TAIL_TO = 39.3, XF = 1.2, VOICE_AT = 2.8, GAP = 0.45;
function decode(f) { const r = spawnSync(ffmpeg, ["-v", "error", "-i", f, "-ac", "2", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 }); if (r.status) throw new Error("ffmpeg: " + r.stderr); const b = r.stdout, n = b.length >> 3, L = new Float32Array(n), R = new Float32Array(n); const dv = new DataView(b.buffer, b.byteOffset, b.length); for (let i = 0; i < n; i++) { L[i] = dv.getFloat32(i * 8, true); R[i] = dv.getFloat32(i * 8 + 4, true); } return [L, R]; }
const cut = (ch, a, len) => ch.map(x => x.slice(Math.round(a * SR), Math.round((a + len) * SR)));
function join(a, b, x) {                                         /* a then b, overlapping x seconds with an equal-power fade */
  const k = Math.min(Math.round(x * SR), a[0].length, b[0].length), out = [0, 1].map(c => new Float32Array(a[c].length + b[c].length - k));
  for (let c = 0; c < 2; c++) { out[c].set(a[c].subarray(0, a[c].length - k)); const o = a[c].length - k;
    for (let i = 0; i < k; i++) { const t = i / k; out[c][o + i] = a[c][o + i] * Math.cos(t * Math.PI / 2) + b[c][i] * Math.sin(t * Math.PI / 2); }
    out[c].set(b[c].subarray(k), o + k); } return out; }
export function fitTheme(voicePath, outPath) {
  const th = decode(THEME), vo = decode(voicePath), D = vo[0].length / SR;
  const L = D + (VOICE_AT - HEAD) + GAP + XF / 2 + 0.05;           /* the quiet bed must last until just after the last word */
  const segs = [], R = L - (2 * 9 - XF);
  if (R > 0) { segs.push([HEAD, 9]); const m = Math.ceil(R / (15 - XF)), s = R / m + XF; for (let i = 0; i < m; i++) segs.push([HEAD + 6 + (i % 2) * 1.5, s]); segs.push([BED_END - 9, 9]); }
  else { const a = Math.max(2.5, (L + XF) / 2), b = Math.max(2.5, L + XF - a); segs.push([HEAD, a]); segs.push([BED_END - b, b]); }
  let m = cut(th, 0, HEAD); for (const [f, l] of segs) m = join(m, cut(th, f, l), m === null ? 0 : XF); m = join(m, cut(th, TAIL_FROM, TAIL_TO - TAIL_FROM), XF);
  const total = Math.max(m[0].length, Math.round(VOICE_AT * SR) + vo[0].length), mix = Buffer.alloc(total * 8), dv = new DataView(mix.buffer);
  const off = Math.round(VOICE_AT * SR); let peak = 0;
  for (let i = 0; i < total; i++) for (let c = 0; c < 2; c++) { let v = (i < m[c].length ? m[c][i] : 0) + (i >= off && i - off < vo[c].length ? vo[c][i - off] : 0); peak = Math.max(peak, Math.abs(v)); dv.setFloat32(i * 8 + c * 4, v, true); }
  if (peak > 0.97) { const g = 0.97 / peak; for (let i = 0; i < total * 2; i++) dv.setFloat32(i * 4, dv.getFloat32(i * 4, true) * g, true); }
  const r = spawnSync(ffmpeg, ["-y", "-v", "error", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", "-c:a", "libmp3lame", "-b:a", "128k", outPath], { input: mix, maxBuffer: 1 << 28 }); if (r.status) throw new Error("ffmpeg: " + r.stderr);
  return { voiceSeconds: +D.toFixed(2), totalSeconds: +(total / SR).toFixed(2), loudEndingStartsAt: +(VOICE_AT + D + GAP).toFixed(2) };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [v, o] = process.argv.slice(2); if (!v || !o) { console.log("use: node tools/audio/fit-theme.mjs voice.mp3 out.mp3"); process.exit(1); }
  console.log(JSON.stringify(fitTheme(v, o)));
}
