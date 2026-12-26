// Makes the live A0 tout-public lesson 1 open the new lesson player. Safe to run again. Add ?legacy=1 to the address to see the old lesson.
import fs from "fs"; import path from "path";
const f = path.resolve("public", "levels", "A0", "tout-public", "lesson1.html");
if (!fs.existsSync(f)) { console.error("Not found: " + f + ". Run this from C:\\SayBon."); process.exit(1); }
let t = fs.readFileSync(f, "utf8");
if (t.includes("/*SBFLOW*/")) { console.log("A0 lesson 1 already opens the new player."); process.exit(0); }
fs.writeFileSync(f + ".before-sbflow", t);
const tag = '<script>/*SBFLOW*/if(!/[?&]legacy=1/.test(location.search))location.replace("/levels/flow/a0-l1.html");</script>';
const i = t.search(/<head[^>]*>/i); if (i < 0) { console.error("No <head> found."); process.exit(1); }
const m = t.match(/<head[^>]*>/i)[0];
t = t.slice(0, i + m.length) + tag + t.slice(i + m.length);
fs.writeFileSync(f, t); console.log("A0 lesson 1 now opens the new player.");
