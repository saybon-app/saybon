// Adds the turning "Support SayBon" icon to the lesson pages of the regular levels (A0 to C2) and French for Professionals.
// Never on Les Petits or on any French for Schools page (those are for children): if it was added there, it is taken out. Safe to run again.
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || "public"), TAG = '<script src="/js/support-orb.js?v=1" defer></script>';
const kids = p => /[\\/]schools[\\/]|[\\/]les-petits[\\/]/.test(p);
let added = 0, removed = 0, seen = 0;
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) { if (f.name !== "node_modules" && !f.name.startsWith(".")) walk(p); continue; }
    if (!f.name.endsWith(".html")) continue;
    let t = fs.readFileSync(p, "utf8");
    if (kids(p)) { if (t.includes(TAG)) { fs.writeFileSync(p, t.replace(TAG + "\n", "").replace(TAG, "")); removed++; } continue; }
    const adultPage = t.includes("tp-corner-dash") || /[\\/]levels[\\/]adult[\\/]play\.html$/.test(p);
    if (!adultPage || !/lesson|play/i.test(f.name)) continue;
    seen++; if (t.includes("support-orb.js") || !t.includes("</body>")) continue;
    fs.writeFileSync(p, t.replace("</body>", TAG + "\n</body>")); added++;
  }
})(root);
console.log("Support icon: added to " + added + " pages, taken off " + removed + " children's pages (" + seen + " adult lesson pages checked).");
