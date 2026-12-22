// French for Professionals: adds a small "Dialogue lessons" link to the Professionals hub so learners can find the new lessons. Safe to run again.
import fs from "fs"; import path from "path";
const root = process.cwd(); let bad = 0;
const TAG = '<a href="/professional/path.html" id="sbProPath" style="position:fixed;right:16px;bottom:16px;z-index:60;padding:11px 18px;border-radius:999px;border:1px solid rgba(244,217,138,.7);background:rgba(10,30,22,.7);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#f4d98a;font:700 14px Nunito,Montserrat,sans-serif;text-decoration:none">Dialogue lessons</a>';
for (const rel of ["public/professional/hub.html"]) {
  const f = path.join(root, rel); if (!fs.existsSync(f)) { console.error("Missing file: " + rel); bad++; continue; }
  let t = fs.readFileSync(f, "utf8"); if (t.indexOf("sbProPath") >= 0) { console.log("Already done: " + rel); continue; }
  const i = t.lastIndexOf("</body>"); if (i < 0) { console.error("Could not find the end of " + rel); bad++; continue; }
  const nl = t.indexOf("\r\n") >= 0 ? "\r\n" : "\n"; fs.writeFileSync(f, t.slice(0, i) + TAG + nl + t.slice(i)); console.log("Updated: " + rel);
}
process.exit(bad ? 1 : 0);
