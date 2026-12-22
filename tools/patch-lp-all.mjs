// Les Petits: (1) moves each old drill/intro set to the lesson it really belongs to, (2) switches the pages to the new lesson order.
// Safe to run again. Run from the project folder:  node tools/patch-lp-all.mjs
import fs from "fs"; import path from "path";
const root = process.cwd(), lp = path.join(root, "public", "assets", "audio", "lp");
const SRC = { 2: 3, 3: 2, 4: 6, 7: 11, 8: 14, 9: 7, 10: 8, 11: 15, 13: 17, 14: 20, 16: 21, 19: 23, 20: 4, 21: 22 };   /* new lesson <- old set */
/* ---- 1. move the audio ---- */
const marker = path.join(lp, ".relocated-v1"), stage = path.join(lp, ".lp-stage");
if (!fs.existsSync(marker) && fs.existsSync(lp)) {
  const re = /^lesson(\d+)_(part1\.mp3|drill_[a-z0-9]+\.(mp3|json))$/;
  fs.mkdirSync(stage, { recursive: true });
  for (const f of fs.readdirSync(lp)) { const m = re.exec(f); if (m && +m[1] >= 2 && +m[1] <= 25) fs.copyFileSync(path.join(lp, f), path.join(stage, f)); }
  const staged = fs.readdirSync(stage);
  if (staged.length < 20) { console.error("Too few old audio files found (" + staged.length + "). Stopped, nothing moved."); process.exit(1); }
  for (const f of staged) { const o = path.join(lp, f); if (fs.existsSync(o)) fs.rmSync(o); }
  let moved = 0;
  const keep = n => { const m = re.exec(n); return +m[1] === 18; };
  for (const f of staged) {
    const m = re.exec(f), old = +m[1], rest = m[2];
    if (old === 18) { fs.copyFileSync(path.join(stage, f), path.join(lp, f)); continue; }
    for (const [nw, os] of Object.entries(SRC)) if (os === old) { fs.copyFileSync(path.join(stage, f), path.join(lp, "lesson" + nw + "_" + rest)); moved++; }
  }
  fs.writeFileSync(marker, "old sets moved to the lessons they belong to\n");
  fs.rmSync(stage, { recursive: true, force: true });
  console.log("Audio moved to the right lessons: " + moved + " files. Unused old sets removed.");
} else console.log("Audio already in the right lessons.");
/* ---- 2. the lesson page ---- */
const f = path.join(root, "public", "levels", "scene-paris", "scene-ui.js"); let s = fs.readFileSync(f, "utf8");
const words = fs.readFileSync(path.join(root, "public", "levels", "scene-petits", "lp-words.js"), "utf8");
const block = "/*SBLPALL*/(function(){" + words.replace(/\/\*[^]*?\*\//g, "") + "var SRC=" + JSON.stringify(SRC) + ",N={},k,p,l,n;for(k in KDR){p=k.split('-');l=+p[0];if(l===1||l===18)N[k]=KDR[k];}for(n in SRC){for(k in KDR){p=k.split('-');if(+p[0]===SRC[n])N[n+'-'+p[1]]=KDR[k];}}for(k in window.SBPD_NEW)N[k]=window.SBPD_NEW[k];for(k in KDR)delete KDR[k];for(k in N)KDR[k]=N[k];for(k in KINTRO)delete KINTRO[k];KINTRO['1-1']=1;KINTRO['1-2']=1;for(k in N){p=k.split('-');if(+p[0]>1)KINTRO[p[0]+'-1']=1;}for(k in window.SBPD_TITLES)KDT[k]=window.SBPD_TITLES[k];})();";
const bi = s.indexOf("/*SBLPALL*/");
if (bi >= 0) { const e = s.indexOf("})();", bi) + 5; s = s.slice(0, bi) + block + s.slice(e); }
else { const a = "'24-1':1};"; if (s.indexOf(a) < 0) { console.error("Could not find the drill table in scene-ui.js"); process.exit(1); } s = s.replace(a, a + block); }
function swap(a, b) { if (s.indexOf(a) < 0) return false; s = s.split(a).join(b); return true; }
swap("if(kids()&&lessonNo()===1&&(DK==='bonjour'||DK==='salut'||DK==='aurevoir')){", "if(kids()&&((lessonNo()===1&&(DK==='bonjour'||DK==='salut'||DK==='aurevoir'))||(window.SBPD_WORDS&&window.SBPD_WORDS[DK]))){");
swap("window.SBPairDrill.run({word:DK,partNum:partNum,", "window.SBPairDrill.run({word:DK,lesson:lessonNo(),partNum:partNum,");
swap("pairdrill.js?v=8", "pairdrill.js?v=9"); swap("dn+'.json?v=11'", "dn+'.json?v=12'"); swap("dn+'.mp3?v=11'", "dn+'.mp3?v=12'"); swap("_part'+partNum+'.mp3?v=20261221", "_part'+partNum+'.mp3?v=20261222");
fs.writeFileSync(f, s);
const ok = s.indexOf("window.SBPD_WORDS&&window.SBPD_WORDS[DK]") > 0 && s.indexOf("lesson:lessonNo()") > 0 && s.indexOf("pairdrill.js?v=9") > 0;
if (!ok) { console.error("The lesson page patch did not apply fully. Send me this line."); process.exit(1); }
console.log("Lesson page updated.");
