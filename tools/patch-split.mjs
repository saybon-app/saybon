// Regular levels A1 to C2: reading and writing become two lessons (6 reading, 7 writing, 8 to 12 spoken ...).
// Safe to run again. Run from the project folder:  node tools/patch-split.mjs
import fs from "fs"; import path from "path";
const root = process.cwd(); let bad = 0, n = 0;
const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
function edit(rel, pairs, marker) {
  const f = path.join(root, rel); if (!fs.existsSync(f)) { console.error("Missing file: " + rel); bad++; return; }
  let t = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n"); if (t.indexOf(marker) >= 0) return;
  for (const [a, b] of pairs) { if (t.indexOf(a) < 0) { console.error("Could not find the right place in " + rel + ": " + a.slice(0, 70)); bad++; return; } t = t.replace(a, () => b); }
  fs.writeFileSync(f, t); n++; console.log("Updated: " + rel);
}
// reading lesson: reading only, then a button to the writing lesson
edit("public/levels/reading-engine.js", [
  ['try { stopStream(); } catch (e) {} try { var WM = await import("/levels/writing-engine.js?v=1"); await WM.runWriting({ root: root, key: KEY, lang: EN ? "en" : "fr" }); } catch (e) {}',
   'try { stopStream(); } catch (e) {} if (RDO) { try { var WM = await import("/levels/writing-engine.js?v=1"); await WM.runWriting({ root: root, key: KEY, lang: EN ? "en" : "fr" }); } catch (e) {} } /*SBSPLIT*/'],
  ['<div class="btns"><button class="pri" id="rdRedo">\'', '<div class="btns">\' + (SPW ? \'<button class="pri" id="rdWr">\' + (EN ? "Next: writing" : "Suite : \\u00e9criture") + "</button>" : "") + \'<button class="\' + (SPW ? "" : "pri") + \'" id="rdRedo">\''],
  ['document.getElementById("rdRedo").onclick = function() { location.reload(); };', 'var rw = document.getElementById("rdWr"); if (rw) rw.onclick = function() { location.href = "/levels/writing.html?l=" + LEVEL + "&n=" + LESSON; }; document.getElementById("rdRedo").onclick = function() { location.reload(); };'],
  ['function complete() {', 'var SPW = !RDO && /^(a1|a2|b1|b2|c1|c2)$/.test(LEVEL) && [6, 12, 18, 24].indexOf(LESSON) >= 0;\nfunction complete() {'],
], "SBSPLIT");
// level page unlock: tiles are found by their old number
edit("public/levels/hub-unlock-tp.js", [
  ['var num = parseInt(numSpan.textContent);', 'if(btn.getAttribute("data-w")) return; var num = parseInt(btn.getAttribute("data-old") || numSpan.textContent);'],
], 'data-old');
// pages
function addTag(rel, tag, marker) {
  const f = path.join(root, rel); if (!fs.existsSync(f)) return;
  let t = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n"); if (t.indexOf(marker) >= 0 || t.indexOf("</body>") < 0) return;
  fs.writeFileSync(f, t.replace("</body>", () => tag + "\n</body>")); n++;
}
for (const L of LV) {
  const d = path.join(root, "public", "levels", L); if (!fs.existsSync(d)) continue;
  addTag(`public/levels/${L}/index.html`, '<script src="/levels/split.js?v=1"></script><script src="/levels/split-hub.js?v=1"></script>', "split.js");
  for (const f of fs.readdirSync(d)) if (/^lesson\d+\.html$/.test(f)) addTag(`public/levels/${L}/${f}`, '<script src="/levels/split.js?v=1"></script>', "split.js");
}
addTag("public/levels/adult/play.html", '<script src="/levels/split.js?v=1"></script>', "split.js");
if (bad) { console.error("\nThe reading/writing split was not fully added. Send me the lines above."); process.exit(1); }
console.log("Reading and writing are now separate lessons (" + n + " files changed).");
