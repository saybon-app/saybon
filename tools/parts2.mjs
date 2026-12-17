// SayBon: lets a part marker carry a title ("Partie I — ..."). Safe to run twice. Run parts.mjs first.
import fs from "fs";
import path from "path";
const root = process.argv[2];
if (!root) { console.log("Give the project folder."); process.exit(1); }
const rp = path.join(root, "public", "library", "read.html");
let html = fs.readFileSync(rp, "utf8");
if (html.indexOf("sb-part2") !== -1) { console.log("Part titles were already supported."); process.exit(0); }
const A = `'<p class="part">' + esc(b.t) + "</p>"`;
const re = /<\/style>\s*<\/head>/;
if (html.indexOf(A) < 0 || !re.test(html)) { console.log("STOPPED: read.html looks different from what I expected. Nothing was changed."); process.exit(1); }
html = html.replace(A, () => `'<p class="part' + (b.t.length > 4 ? " long" : "") + '">' + esc(b.t) + "</p>"`);
const CSS = '.in p.part.long{display:block;text-align:center;text-align-last:center;letter-spacing:.04em;font-size:.9em;line-height:1.4;text-wrap:balance;margin:1.3em 0 .9em;font-weight:400}.in p.part.long::before,.in p.part.long::after{display:none}/*sb-part2*/';
html = html.replace(re, () => CSS + "\n</style>\n</head>");
const bak = path.join(root, ".saybon-backups", "parts2-" + Date.now());
fs.mkdirSync(bak, { recursive: true });
fs.writeFileSync(path.join(bak, "read.html"), fs.readFileSync(rp));
fs.writeFileSync(rp, html, "utf8");
console.log("Part titles are now supported.");
