// Les Petits lesson 1, round 2: new scene, trophy fix, couplet audio versions, and the owner-only "Reset all lessons" button.
// Needs saybon-kids-score and saybon-scenario1 applied first. Safe to run twice. Backs up to .saybon-backups\scene2-<stamp>.
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || process.cwd());
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14), bak = path.join(root, ".saybon-backups", "scene2-" + stamp);
function load(rel) { const f = path.join(root, rel); if (!fs.existsSync(f)) { console.error("Missing file: " + rel); process.exit(1); } const raw = fs.readFileSync(f, "utf8"); return { f, rel, raw, crlf: raw.includes("\r\n"), text: raw.replace(/\r\n/g, "\n") }; }
function save(o, t, what) { const out = o.crlf ? t.replace(/\n/g, "\r\n") : t; if (out === o.raw) { console.log("  already done: " + what); return; } fs.mkdirSync(path.dirname(path.join(bak, o.rel)), { recursive: true }); fs.writeFileSync(path.join(bak, o.rel), o.raw); fs.writeFileSync(o.f, out); console.log("  changed: " + what); }

/* 1. the lesson engine: new versions of the scene, the trophy, and the recorded couplets (so phones fetch the new files, not the old ones) */
{
  const o = load("public/levels/A0/les-petits/lesson-engine.js"); let t = o.text;
  if (!t.includes("SBScenario")) { console.error("\nThe scene is not installed yet (saybon-scenario1). Nothing was changed."); process.exit(1); }
  t = t.replace("/levels/scene-petits/scenario.js?v=1", "/levels/scene-petits/scenario.js?v=2").replace("/levels/scene-petits/celebrate.js?v=1", "/levels/scene-petits/celebrate.js?v=2");
  t = t.replace("/levels/scene-paris/scene-ui.js?v=63", "/levels/scene-paris/scene-ui.js?v=64");
  save(o, t, "lesson-engine.js: new versions");
  const su = load("public/levels/scene-paris/scene-ui.js"); let u = su.text;
  if (!u.includes("dn+'.mp3?v=6'") && !u.includes("dn+'.mp3?v=7'")) { console.error("\nCould not find the couplet audio version. Nothing more was changed."); process.exit(1); }
  u = u.replace("fetch(dn+'.json?v=6')", "fetch(dn+'.json?v=7')").replace("media.src=dn+'.mp3?v=6'", "media.src=dn+'.mp3?v=7'");
  save(su, u, "scene-ui.js: new couplet audio version");
  const dir = path.join(root, "public", "levels", "A0", "les-petits");
  for (const f of fs.readdirSync(dir).filter(x => /^lesson.*\.html$/i.test(x))) { const h = load("public/levels/A0/les-petits/" + f); save(h, h.text.replace(/lesson-engine\.js\?v=(\d+)/g, (m, v) => +v < 46 ? "lesson-engine.js?v=46" : m), f); }
}
/* 2. the owner-only reset button on the lesson hubs */
{
  const o = load("public/levels/A0/les-petits/index.html"); let t = o.text;
  if (!t.includes("admin-reset.js")) { if (!t.includes("</body>")) { console.error("No </body> in the Les Petits hub."); process.exit(1); } t = t.replace("</body>", '<script type="module" src="/js/admin-reset.js?v=1"></script>\n</body>'); }
  save(o, t, "Les Petits hub: reset button");
  const f = path.join(root, "public/levels/hub-unlock-tp.js");
  if (fs.existsSync(f)) { const h = load("public/levels/hub-unlock-tp.js"); let u = h.text; if (!u.includes("admin-reset.js")) u = u.replace(/\s*$/, "\n") + 'try{import("/js/admin-reset.js?v=1");}catch(e){}\n'; save(h, u, "other level hubs: reset button"); }
}
console.log("\nDone.");
