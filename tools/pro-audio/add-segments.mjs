// Adds the card segment (g) to every existing steps.json. No recording, no credits.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { addSegments } from "./segments.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "public", "assets", "audio", "professional");
let n = 0;
for (const d of fs.readdirSync(root)) {
  const f = path.join(root, d, "steps.json");
  if (!fs.existsSync(f)) continue;
  const j = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!Array.isArray(j.steps)) continue;
  addSegments(j.steps);
  fs.writeFileSync(f, JSON.stringify(j));
  const c = [0, 1, 2].map((g) => j.steps.filter((s) => s.g === g).length);
  console.log(d.padEnd(10), "intro", String(c[0]).padStart(2), "lesson", String(c[1]).padStart(3), "final", String(c[2]).padStart(2));
  n++;
}
console.log("\nSegments added to " + n + " lessons.");
