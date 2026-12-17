// SayBon: removes the stray page-number lines ("QUI A DIT QUE C'ÉTAIT FACILE ? 7") from the French text of Qui a dit que c'était facile ? (safe to run twice).
import fs from "fs";
import path from "path";
const root = process.argv[2];
const bp = path.join(root, "public", "library", "books.js");
const raw = fs.readFileSync(bp, "utf8");
const a = raw.indexOf("["), b = raw.lastIndexOf("]");
const books = JSON.parse(raw.slice(a, b + 1));
const k = books.find(x => x.id === "qui-a-dit-que-c-etait-facile");
if (!k) { console.log("Qui a dit que c'était facile ? not found, nothing changed."); process.exit(0); }
const F = "QUI A DIT QUE C[’']ÉTAIT FACILE \\? \\d+";
const before = k.fr;
let t = k.fr.replace(new RegExp("\\n\\n" + F + "(?=\\n\\n|\\s*$)", "g"), "");
t = t.replace(new RegExp("\\s*" + F + "\\s*", "g"), " ").trim();
k.fr = t;
if (k.fr === before) { console.log("No page numbers found (already clean)."); process.exit(0); }
const esc = s => s.replace(/[\u0080-\uffff]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
const bak = path.join(root, ".saybon-backups", "fix-qui-" + Date.now());
fs.mkdirSync(bak, { recursive: true });
fs.writeFileSync(path.join(bak, "books.js"), raw);
fs.writeFileSync(bp, raw.slice(0, a) + esc(JSON.stringify(books)) + raw.slice(b + 1), "utf8");
console.log("Removed the page numbers from Qui a dit que c'était facile ?");
