// Gives the regular levels' reading lessons the grown-up look (public/levels/mature.css). Safe to run again.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), lv = path.join(root, "public", "levels");
let n = 0;
for (const l of ["a1", "a2", "b1", "b2", "c1", "c2"]) {
  const d = path.join(lv, l); if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d)) {
    if (!/^lesson\d+\.html$/i.test(f)) continue;
    const p = path.join(d, f); let s = fs.readFileSync(p, "utf8"); const crlf = s.includes("\r\n");
    if (!s.includes("reading-engine.js")) continue;
    if (s.includes("mature.css?v=2")) continue;
    if (s.includes("mature.css")) { s = s.replace(/mature\.css\?v=\d+/, "mature.css?v=2"); fs.writeFileSync(p, s); n++; continue; }
    s = s.replace(/\r\n/g, "\n").replace("</head>", '<link rel="stylesheet" href="/levels/mature.css?v=2">\n</head>');
    fs.writeFileSync(p, crlf ? s.replace(/\n/g, "\r\n") : s); n++;
  }
}
console.log("Reading lessons given the grown-up look: " + n);
