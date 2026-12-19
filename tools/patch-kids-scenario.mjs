// Les Petits lesson 1: scenario practice before the score celebration.
// Needs saybon-kids-score.zip applied first. Safe to run twice. Backs up what it changes to .saybon-backups\kids-scenario-<stamp>.
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || process.cwd());
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14), bak = path.join(root, ".saybon-backups", "kids-scenario-" + stamp);
function load(rel) { const f = path.join(root, rel); if (!fs.existsSync(f)) { console.error("Missing file: " + rel); process.exit(1); } const raw = fs.readFileSync(f, "utf8"); return { f, rel, raw, crlf: raw.includes("\r\n"), text: raw.replace(/\r\n/g, "\n") }; }
function save(o, t, what) { const out = o.crlf ? t.replace(/\n/g, "\r\n") : t; if (out === o.raw) { console.log("  already done: " + what); return; } fs.mkdirSync(path.dirname(path.join(bak, o.rel)), { recursive: true }); fs.writeFileSync(path.join(bak, o.rel), o.raw); fs.writeFileSync(o.f, out); console.log("  changed: " + what); }
const o = load("public/levels/A0/les-petits/lesson-engine.js"); let t = o.text;
if (!t.includes("window.__sbKidsEnd")) { console.error("\nThe score celebration is not installed yet. Run saybon-kids-score.zip first, then this one."); process.exit(1); }
if (!t.includes("SBScenario")) {
  const A = "var go=function(){if(window.SBCelebrate)window.SBCelebrate.show({pct:pct,lesson:LESSON,next:next});};";
  const n = t.split(A).length - 1; if (n !== 1) { console.error("\nCould not find the place to hook in (found " + n + " times). Nothing was changed."); process.exit(1); }
  const B = "var go=function(){var show=function(p){if(window.SBCelebrate)window.SBCelebrate.show({pct:p,lesson:LESSON,next:next});};" +
    "if(LESSON===1){var runSc=function(){window.SBScenario.run(\"lp01-s1\",function(r){show(r?r.pct:pct);});};" +
    "if(window.SBScenario){runSc();}else{var q=document.createElement(\"script\");q.src=\"/levels/scene-petits/scenario.js?v=1\";q.onload=runSc;q.onerror=function(){show(pct);};document.head.appendChild(q);}}else{show(pct);}};";
  t = t.replace(A, B);
}
save(o, t, "lesson-engine.js: lesson 1 plays the scene before the score");
const dir = path.join(root, "public", "levels", "A0", "les-petits");
for (const f of fs.readdirSync(dir).filter(x => /^lesson.*\.html$/i.test(x))) { const h = load("public/levels/A0/les-petits/" + f); const nt = h.text.replace(/lesson-engine\.js\?v=(\d+)/g, (m, v) => +v < 45 ? "lesson-engine.js?v=45" : m); save(h, nt, f); }
console.log("\nDone.");
