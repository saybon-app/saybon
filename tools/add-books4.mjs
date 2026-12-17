// SayBon: adds three more books to the library (idempotent).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const root = process.argv[2];
if (!root) { console.log("Give the project folder."); process.exit(1); }
const here = path.dirname(fileURLToPath(import.meta.url));
const add = JSON.parse(fs.readFileSync(path.join(here, "books4.json"), "utf8"));
const bp = path.join(root, "public", "library", "books.js");
const raw = fs.readFileSync(bp, "utf8");
const a = raw.indexOf("["), b = raw.lastIndexOf("]");
if (a < 0 || b < a) { console.log("STOPPED: books.js looks different from what I expected."); process.exit(1); }
const books = JSON.parse(raw.slice(a, b + 1));
let added = 0, updated = 0;
for (const book of add) {
  const i = books.findIndex(x => x.id === book.id);
  if (i >= 0) { book.createdAt = books[i].createdAt; books[i] = book; updated++; }
  else { book.createdAt = books.reduce((m, x) => Math.max(m, x.createdAt || 0), 0) + 1; books.push(book); added++; }
}
const esc = s => s.replace(/[\u0080-\uffff]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
const bak = path.join(root, ".saybon-backups", "add-books4-" + Date.now());
fs.mkdirSync(bak, { recursive: true });
fs.writeFileSync(path.join(bak, "books.js"), raw);
fs.writeFileSync(bp, raw.slice(0, a) + esc(JSON.stringify(books)) + raw.slice(b + 1), "utf8");
console.log("Added " + added + ", updated " + updated + ". Library now has " + books.length + " books.");
