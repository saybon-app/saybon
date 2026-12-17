// SayBon: connects English versions (public/library/en/<book>.txt) to their books. Safe to run twice.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const root = process.argv[2];
if (!root) { console.log("Give the project folder."); process.exit(1); }
const here = path.dirname(fileURLToPath(import.meta.url));
const map = JSON.parse(fs.readFileSync(path.join(here, "english.json"), "utf8"));
const bp = path.join(root, "public", "library", "books.js");
const raw = fs.readFileSync(bp, "utf8");
const a = raw.indexOf("["), b = raw.lastIndexOf("]");
if (a < 0 || b < a) { console.log("STOPPED: books.js looks different from what I expected."); process.exit(1); }
const books = JSON.parse(raw.slice(a, b + 1));
let n = 0, missing = [];
for (const id of Object.keys(map)) {
  const bk = books.find(x => x.id === id);
  if (!bk) { missing.push(id); continue; }
  const f = path.join(root, "public", map[id].split("?")[0]);
  if (!fs.existsSync(f)) { console.log("STOPPED: the English file for " + id + " is missing."); process.exit(1); }
  bk.enSrc = map[id]; bk.format = "bilingual"; n++;
}
const esc = s => s.replace(/[\u0080-\uffff]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
const bak = path.join(root, ".saybon-backups", "add-english-" + Date.now());
fs.mkdirSync(bak, { recursive: true });
fs.writeFileSync(path.join(bak, "books.js"), raw);
fs.writeFileSync(bp, raw.slice(0, a) + esc(JSON.stringify(books)) + raw.slice(b + 1), "utf8");
console.log("English connected to " + n + " book(s)." + (missing.length ? " Not found in the library: " + missing.join(", ") : ""));
