// Writes public/assets/audio/professional/ready-index.json: which A0 and A1 lessons have their audio, so the hub opens only those.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..", "public", "assets", "audio", "professional");
const out = { a0: [], a1: [] };
for (const d of fs.readdirSync(ROOT)) {
  const m = /^(a0|a1)-l(\d+)$/.exec(d);
  if (!m) continue;
  try {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, d, "steps.json"), "utf8"));
    if (j && Array.isArray(j.steps) && j.steps.length) out[m[1]].push(Number(m[2]));
  } catch {}
}
out.a0.sort((a, b) => a - b); out.a1.sort((a, b) => a - b);
fs.writeFileSync(path.join(ROOT, "ready-index.json"), JSON.stringify(out));
console.log("Ready: A0 " + out.a0.length + " lessons, A1 " + out.a1.length + " lessons.");
