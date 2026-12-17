// SayBon: removes one stray letter "z" line in Aidey's French text (idempotent).
import fs from "fs";
import path from "path";
const root = process.argv[2];
const bp = path.join(root, "public", "library", "books.js");
const raw = fs.readFileSync(bp, "utf8");
const a = raw.indexOf("["), b = raw.lastIndexOf("]");
const books = JSON.parse(raw.slice(a, b + 1));
const k = books.find(x => x.id === "aidey-le-chemin-vers-soi");
if (!k) { console.log("Aidey not found, nothing changed."); process.exit(0); }
const before = k.fr;
k.fr = k.fr.replace(/\n\nz\n\n/g, "\n\n");
if (k.fr === before) { console.log("No stray letter found (already clean)."); process.exit(0); }
const esc = s => s.replace(/[\u0080-\uffff]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
const bak = path.join(root, ".saybon-backups", "fix-aidey-" + Date.now());
fs.mkdirSync(bak, { recursive: true });
fs.writeFileSync(path.join(bak, "books.js"), raw);
fs.writeFileSync(bp, raw.slice(0, a) + esc(JSON.stringify(books)) + raw.slice(b + 1), "utf8");
console.log("Removed the stray letter from Aidey.");
