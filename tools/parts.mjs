// SayBon: teaches the reader a small "part" marker (a line starting with "## ") so long chapters can be split into easy parts. Safe to run twice.
import fs from "fs";
import path from "path";
const root = process.argv[2];
if (!root) { console.log("Give the project folder."); process.exit(1); }
const rp = path.join(root, "public", "library", "read.html");
let html = fs.readFileSync(rp, "utf8");
if (html.indexOf("sb-part") !== -1) { console.log("Part markers were already in the reader."); process.exit(0); }
const A1 = 'const h = /^#\\s+/.test(s);';
const A2 = 'if (b.h) { if (items.length) { noteEnd(); flush(bi); startBlk = bi; } items.push({ h: H(b), head: true }); continue; }';
const i1 = html.indexOf(A1), i2 = html.indexOf(A2);
const re = /<\/style>\s*<\/head>/;
if (i1 < 0 || i2 < 0 || !re.test(html)) { console.log("STOPPED: read.html looks different from what I expected. Nothing was changed."); process.exit(1); }
html = html.replace(A1, () => 'const pm = /^##\\s+(.+)$/.exec(s); if (pm) return { part: true, t: pm[1].trim() }; /*sb-part*/ ' + A1);
html = html.replace(A2, () => 'if (b.part) { const ph = \'<p class="part">\' + esc(b.t) + "</p>"; if (!fits(ph) && items.length) flush(bi); items.push({ h: ph, head: true }); continue; } /*sb-part*/ ' + A2);
const CSS = '.in p.part{display:flex;align-items:center;justify-content:center;gap:.9em;margin:1.2em 0 .9em;text-indent:0;text-align:center;font-family:"Nunito",sans-serif;font-weight:300;font-size:.82em;letter-spacing:.38em;color:#b08a3e;line-height:1}.in p.part::before,.in p.part::after{content:"";flex:0 1 22%;height:1px;background:linear-gradient(90deg,transparent,rgba(176,138,62,.6))}.in p.part::after{transform:scaleX(-1)}.in p.part+p.fr{text-indent:0}/*sb-part*/';
html = html.replace(re, () => CSS + "\n</style>\n</head>");
const bak = path.join(root, ".saybon-backups", "parts-" + Date.now());
fs.mkdirSync(bak, { recursive: true });
fs.writeFileSync(path.join(bak, "read.html"), fs.readFileSync(rp));
fs.writeFileSync(rp, html, "utf8");
console.log("The reader now understands part markers.");
