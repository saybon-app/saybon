// Gives the A0 menu its 56 lessons and lets the unlocking go past 25. Safe to run again.
import fs from "fs"; import path from "path";
const hub = path.resolve("public", "levels", "A0", "tout-public", "index.html"), un = path.resolve("public", "levels", "hub-unlock-tp.js");
if (!fs.existsSync(hub) || !fs.existsSync(un)) { console.error("Not found. Run this from C:\\SayBon."); process.exit(1); }
let h = fs.readFileSync(hub, "utf8");
const lock = '<svg class="tp-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>';
let tiles = '\n      <button class="lesson unlocked">\n        <span class="tp-num">1</span>\n      </button>\n';
for (let i = 2; i <= 56; i++) tiles += '\n      <button class="lesson locked">\n        ' + lock + '\n        <span class="tp-num">' + i + '</span>\n      </button>\n';
const a = h.indexOf('<main class="lesson-grid">'), b = h.indexOf('</main>');
if (a < 0 || b < 0) { console.error("The menu page looks different from what I expected. Send me a screenshot of it."); process.exit(1); }
fs.copyFileSync(hub, hub + ".before-a0-56");
h = h.slice(0, a) + '<main class="lesson-grid">' + tiles + '    ' + h.slice(b);
h = h.replace(/hub-unlock-tp\.js\?v=\d+/, "hub-unlock-tp.js?v=3");
fs.writeFileSync(hub, h);
let u = fs.readFileSync(un, "utf8"); u = u.replace("applyUnlocks(25);", "applyUnlocks(100);"); fs.writeFileSync(un, u);
console.log("The A0 menu now has 56 lessons.");
