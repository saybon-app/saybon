// Repairs the Schools admin and Professionals company admin pages: the "Grow with SayBon" script tag had landed inside a piece of text
// (the printing code) instead of at the end of the page, which stopped the page from loading. Puts it at the true end. Safe to run again.
import fs from "fs"; import path from "path";
const root = process.cwd(), TAG = '<script src="/partner/grow.js?v=1"></script>\n';
let bad = 0;
for (const rel of ["public/schools/admin.html", "public/professional/company/index.html"]) {
  const f = path.join(root, rel); if (!fs.existsSync(f)) { console.log("Not found, skipped: " + rel); continue; }
  let t = fs.readFileSync(f, "utf8"); const crlf = t.includes("\r\n"); t = t.replace(/\r\n/g, "\n");
  const had = t.split(TAG).length - 1; t = t.split(TAG).join("");
  let i = t.lastIndexOf("</body></html>"); if (i < 0) i = t.lastIndexOf("</body>");
  if (i < 0) { console.log("PROBLEM: no end of page found in " + rel); bad++; continue; }
  t = t.slice(0, i) + TAG + t.slice(i);
  fs.writeFileSync(f, crlf ? t.replace(/\n/g, "\r\n") : t); console.log("Repaired: " + rel + " (tag was in " + had + " place(s), now at the end)");
}
if (bad) process.exit(1);
