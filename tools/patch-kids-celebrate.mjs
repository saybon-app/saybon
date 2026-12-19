// Les Petits: full-screen trophy score at the end of every lesson + clearer couplet teaching in lesson 1.
// Usage: node tools/patch-kids-celebrate.mjs [projectRoot]
// Safe to run twice. Backs everything up to .saybon-backups\kids-celebrate-<time> first. Does not touch login.js or auth-guard.js.
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || process.cwd());
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const bak = path.join(root, ".saybon-backups", "kids-celebrate-" + stamp);
const rel = (p) => path.relative(root, p);
const plan = []; // {file, text, eol}
const notes = [];
function load(f) { const p = path.join(root, f); if (!fs.existsSync(p)) { console.log("MISSING: " + f); process.exit(1); } const raw = fs.readFileSync(p, "utf8"); const eol = raw.includes("\r\n") ? "\r\n" : "\n"; return { p, raw, eol, text: raw.replace(/\r\n/g, "\n") }; }
function once(text, needle, label) { const n = text.split(needle).length - 1; if (n !== 1) { console.log(`STOP: expected exactly one "${label}" but found ${n}. Nothing was changed.`); process.exit(1); } }
function save(o, text, label) { if (text !== o.text) { plan.push({ p: o.p, text: o.eol === "\r\n" ? text.replace(/\n/g, "\r\n") : text }); notes.push(label); } }

/* 1. scene-ui.js: remember the stars each practice round earns, and how many rounds a lesson has */
{
  const o = load("public/levels/scene-paris/scene-ui.js"); let t = o.text;
  if (!t.includes("psK:")) {
    const A = "var hits=0;kMax.forEach(function(x){if(x>.12)hits++;});";
    once(t, A, "hits line");
    t = t.replace(A, A + "try{if(kids()){var _kr=hits/Math.max(1,kGaps.length),_ks=!hits?0:(_kr>=.5?3:(_kr>=.25?2:1)),_kk='psK:'+lessonNo(),_ko={};try{_ko=JSON.parse(localStorage.getItem(_kk)||'{}')||{};}catch(e1){}_ko[partNum]=_ks;try{localStorage.setItem(_kk,JSON.stringify(_ko));}catch(e2){}window.__kScores=_ko;}}catch(e0){}");
    const B = "'24-1':1};\n(function(){try{if(!document.getElementById('pc-kids'))";
    once(t, B, "end of KINTRO");
    t = t.replace(B, "'24-1':1};\nwindow.__kdrExpected=function(l){var n=0;for(var k in KDR){if(k.indexOf(l+'-')===0&&KDR[k]!=='skip')n++;}return n;};\n(function(){try{if(!document.getElementById('pc-kids'))");
  }
  if (!t.includes("dn+'.mp3?v=6'")) {
    once(t, "fetch(dn+'.json?v=5')", "drill json version"); once(t, "media.src=dn+'.mp3?v=5'", "drill mp3 version");
    t = t.replace("fetch(dn+'.json?v=5')", "fetch(dn+'.json?v=6')").replace("media.src=dn+'.mp3?v=5'", "media.src=dn+'.mp3?v=6'");
  }
  save(o, t, "scene-ui.js: stars are remembered per lesson");
}

/* 2. lesson engine: when a Les Petits lesson ends, show the celebration */
{
  const o = load("public/levels/A0/les-petits/lesson-engine.js"); let t = o.text;
  if (!t.includes("__sbKidsEnd")) {
    const L = "window.lsGoNext = function(){";
    once(t, L, "lsGoNext");
    const fn = [
      "window.__sbKidsEnd=function(){",
      "  try{",
      "    if(LEVEL!==\"a0-les-petits\"||!window.__kdrExpected)return;",
      "    var exp=window.__kdrExpected(LESSON)||0,sc={};",
      "    try{sc=JSON.parse(localStorage.getItem(\"psK:\"+LESSON)||\"{}\")||{};}catch(e){}",
      "    var mem=window.__kScores||{};Object.keys(mem).forEach(function(k){sc[k]=mem[k];});",
      "    var keys=Object.keys(sc);if(!exp||!keys.length)return;",
      "    var pts={0:0,1:50,2:75,3:100},tot=0;keys.forEach(function(k){tot+=pts[sc[k]]||0;});",
      "    var pct=Math.round(tot/Math.max(exp,keys.length));",
      "    try{localStorage.removeItem(\"psK:\"+LESSON);}catch(e){}",
      "    var next=LESSON<25?\"lesson\"+(LESSON+1)+\".html\":\"\";",
      "    var go=function(){if(window.SBCelebrate)window.SBCelebrate.show({pct:pct,lesson:LESSON,next:next});};",
      "    if(window.SBCelebrate){go();}else{var s=document.createElement(\"script\");s.src=\"/levels/scene-petits/celebrate.js?v=1\";s.onload=go;document.head.appendChild(s);}",
      "  }catch(e){console.error(\"celebration\",e);}",
      "};",
      ""
    ].join("\n");
    t = t.replace(L, fn + L);
    const R = "location.reload();};},0);";
    once(t, R, "end of the Bravo screen");
    t = t.replace(R, R + " window.__sbKidsEnd();");
    const V = "/levels/scene-paris/scene-ui.js?v=62";
    once(t, V, "scene-ui version");
    t = t.replace(V, "/levels/scene-paris/scene-ui.js?v=63");
  }
  save(o, t, "lesson-engine.js: score celebration at the end");
}

/* 3. every Les Petits lesson page asks for the new engine */
{
  const dir = path.join(root, "public", "levels", "A0", "les-petits");
  for (const f of fs.readdirSync(dir).filter(x => /^lesson.*\.html$/i.test(x))) {
    const o = load("public/levels/A0/les-petits/" + f); let t = o.text;
    t = t.replace(/lesson-engine\.js\?v=(\d+)/g, (m, v) => +v < 44 ? "lesson-engine.js?v=44" : m);
    save(o, t, f + ": new engine version");
  }
}

/* 4. make-audio.mjs: a [beat] tag glues a question to its answer (no gap), so a couplet sounds like one thing */
{
  const o = load("tools/audio/make-audio.mjs"); let t = o.text;
  if (!t.includes("[beat]") && !t.includes("beat|turn")) {
    const a1 = "long turn|repeat|turn:[^\\]]*)\\])/gi)";
    once(t, a1, "tag list");
    t = t.replace(a1, "long turn|repeat|beat|turn:[^\\]]*)\\])/gi)");
    const a2 = 'const items = []; let buf = "", sil = 0;';
    once(t, a2, "parse start");
    t = t.replace(a2, 'const items = []; let buf = "", sil = 0, glue = false;');
    const a3 = 'items.push({ say: t.replace(/[ \\t]*\\n[ \\t]*/g, " ").replace(/\\s{2,}/g, " ") }); }';
    once(t, a3, "say push");
    t = t.replace(a3, 'items.push({ say: t.replace(/[ \\t]*\\n[ \\t]*/g, " ").replace(/\\s{2,}/g, " "), ...(glue ? { trimStart: true } : {}) }); glue = false; }');
    const a4 = "if (tm) { flush(); const w = tm[1]";
    once(t, a4, "turn handler");
    t = t.replace(a4, 'if (/^\\[beat\\]$/i.test(part)) { flush(); const last = items.length ? items[items.length - 1] : null; if (last && last.say) last.trimEnd = true; glue = true; items.push({ sil: 0.08 }); sil = 0; continue; }\n    ' + a4);
    const a5 = 'run(["-i", f, "-ar", "44100", "-ac", "1", w]);';
    once(t, a5, "wav convert");
    t = t.replace(a5, '{ const fl = []; if (it.trimStart) fl.push("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04"); if (it.trimEnd) fl.push("areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse"); run(["-i", f, ...(fl.length ? ["-af", fl.join(",")] : []), "-ar", "44100", "-ac", "1", w]); }');
  }
  save(o, t, "make-audio.mjs: [beat] tag");
}

/* 5. new files (celebration screen, new lesson 1 couplet scripts) */
const payload = path.join(root, "tools", "_payload-kids");
const copies = [];
if (fs.existsSync(payload)) {
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else copies.push([p, path.join(root, path.relative(payload, p))]); } })(payload);
}

/* write everything */
if (!plan.length && !copies.length) { console.log("Already done. Nothing to change."); process.exit(0); }
fs.mkdirSync(bak, { recursive: true });
for (const c of plan) { fs.copyFileSync(c.p, path.join(bak, rel(c.p).replace(/[\\/]/g, "__"))); fs.writeFileSync(c.p, c.text); }
for (const [src, dst] of copies) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (fs.existsSync(dst)) fs.copyFileSync(dst, path.join(bak, rel(dst).replace(/[\\/]/g, "__")));
  fs.copyFileSync(src, dst); notes.push("new/updated: " + rel(dst));
}
if (fs.existsSync(payload)) fs.rmSync(payload, { recursive: true, force: true });
console.log("Done.\n - " + [...new Set(notes)].join("\n - "));
console.log("Backups: " + rel(bak));
