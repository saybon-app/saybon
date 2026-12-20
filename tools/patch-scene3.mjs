// Les Petits lesson 1, round 3: smooth scene, trophy fix, couplet audio versions, and the owner-only reset button (hubs and on the lesson page).
// Needs saybon-kids-score and saybon-scenario1 applied first. Safe to run twice. Backs up to .saybon-backups\scene3-<stamp>.
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || process.cwd());
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14), bak = path.join(root, ".saybon-backups", "scene3-" + stamp);
function load(rel) { const f = path.join(root, rel); if (!fs.existsSync(f)) { console.error("Missing file: " + rel); process.exit(1); } const raw = fs.readFileSync(f, "utf8"); return { f, rel, raw, crlf: raw.includes("\r\n"), text: raw.replace(/\r\n/g, "\n") }; }
function save(o, t, what) { const out = o.crlf ? t.replace(/\n/g, "\r\n") : t; if (out === o.raw) { console.log("  already done: " + what); return; } fs.mkdirSync(path.dirname(path.join(bak, o.rel)), { recursive: true }); fs.writeFileSync(path.join(bak, o.rel), o.raw); fs.writeFileSync(o.f, out); console.log("  changed: " + what); }

/* 1. the lesson engine: new versions of the scene and the trophy, and the owner-only reset button on every lesson page */
{
  const o = load("public/levels/A0/les-petits/lesson-engine.js"); let t = o.text;
  if (!t.includes("SBScenario")) { console.error("\nThe scene is not installed yet (saybon-scenario1). Nothing was changed."); process.exit(1); }
  t = t.replace(/\/levels\/scene-petits\/scenario\.js\?v=\d+/, "/levels/scene-petits/scenario.js?v=3").replace(/\/levels\/scene-petits\/celebrate\.js\?v=\d+/, "/levels/scene-petits/celebrate.js?v=2");
  t = t.replace(/\/levels\/scene-paris\/scene-ui\.js\?v=63/, "/levels/scene-paris/scene-ui.js?v=64");
  if (!t.includes("admin-reset.js")) t = t.replace(/\s*$/, "\n") + 'try{import("/js/admin-reset.js?v=2");}catch(e){}\n';
  else t = t.replace("/js/admin-reset.js?v=1", "/js/admin-reset.js?v=2");
  save(o, t, "lesson-engine.js: new versions and reset button");
  const su = load("public/levels/scene-paris/scene-ui.js"); let u = su.text;
  if (!u.includes("dn+'.mp3?v=6'") && !u.includes("dn+'.mp3?v=7'")) { console.error("\nCould not find the couplet audio version. Nothing more was changed."); process.exit(1); }
  u = u.replace("fetch(dn+'.json?v=6')", "fetch(dn+'.json?v=7')").replace("media.src=dn+'.mp3?v=6'", "media.src=dn+'.mp3?v=7'");
  save(su, u, "scene-ui.js: new couplet audio version");
  const dir = path.join(root, "public", "levels", "A0", "les-petits");
  for (const f of fs.readdirSync(dir).filter(x => /^lesson.*\.html$/i.test(x))) { const h = load("public/levels/A0/les-petits/" + f); save(h, h.text.replace(/lesson-engine\.js\?v=(\d+)/g, (m, v) => +v < 47 ? "lesson-engine.js?v=47" : m), f); }
}
/* 2. the same button on the lesson hubs */
{
  const o = load("public/levels/A0/les-petits/index.html"); let t = o.text;
  if (!t.includes("admin-reset.js")) { if (!t.includes("</body>")) { console.error("No </body> in the Les Petits hub."); process.exit(1); } t = t.replace("</body>", '<script type="module" src="/js/admin-reset.js?v=2"></script>\n</body>'); }
  else t = t.replace("/js/admin-reset.js?v=1", "/js/admin-reset.js?v=2");
  save(o, t, "Les Petits hub: reset button");
  const f = path.join(root, "public/levels/hub-unlock-tp.js");
  if (fs.existsSync(f)) { const h = load("public/levels/hub-unlock-tp.js"); let u = h.text; if (!u.includes("admin-reset.js")) u = u.replace(/\s*$/, "\n") + 'try{import("/js/admin-reset.js?v=2");}catch(e){}\n'; else u = u.replace("/js/admin-reset.js?v=1", "/js/admin-reset.js?v=2"); save(h, u, "other level hubs: reset button"); }
}
console.log("\nDone.");
