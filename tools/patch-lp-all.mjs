// Les Petits: switches each fully recorded new lesson on in the lesson page. Lessons not yet recorded keep playing as they do today.
// Safe to run again. Run from the project folder:  node tools/patch-lp-all.mjs
import fs from "fs"; import path from "path";
const root = process.cwd();
/* ---- 2. the lesson page ---- */
const f = path.join(root, "public", "levels", "scene-paris", "scene-ui.js"); let s = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const words = fs.readFileSync(path.join(root, "public", "levels", "scene-petits", "lp-words.js"), "utf8").replace(/\r\n/g, "\n");
const block = "/*SBLPALL*/(function(){" + words.replace(/\/\*[^]*?\*\//g, "") + "var k,p,l,done={};for(k in window.SBPD_NEW){p=k.split('-');done[p[0]]=1;}for(k in KDR){p=k.split('-');if(done[p[0]])delete KDR[k];}for(k in window.SBPD_NEW){KDR[k]=window.SBPD_NEW[k];p=k.split('-');KINTRO[p[0]+'-1']=1;}for(k in window.SBPD_TITLES)KDT[k]=window.SBPD_TITLES[k];window.__lpScn=function(n){return n===1||(window.SBPD_READY||[]).indexOf(n)>=0;};window.__lpRows=function(n){var r=[],i,q;for(i=2;i<=4;i++){q=(window.SBPD_NEW||{})[n+'-'+i];if(q)r.push([q,(window.SBPD_TITLES||{})[q]||q]);}return r.length?r:null;};})();";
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

/* ---- 3. the scenario player: scenes for every finished lesson ---- */
function edit(file, pairs, label) {
  let t = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n"), changed = 0;
  for (const [a, b] of pairs) { if (t.indexOf(a) >= 0) { t = t.split(a).join(b); changed++; } }
  fs.writeFileSync(file, t); return t;
}
const scf = path.join(root, "public", "levels", "scene-petits", "scenario.js");
let sc = edit(scf, [["{ t: 2.55,", "{ t: (S.cues || [2.55, 5.15, 7.7])[0],"], ["{ t: 5.15,", "{ t: (S.cues || [2.55, 5.15, 7.7])[1],"], ["{ t: 7.7,", "{ t: (S.cues || [2.55, 5.15, 7.7])[2],"], ["var S = SCENES[id]; if (!S)", "var S = SCENES[id] || lpScene(id); if (!S)"]]);
const gen = "/*SBLPSC*/function lpScene(id){var m=/^lp(\\d\\d)-s1$/.exec(id);if(!m)return null;var n=+m[1],c=(window.SBPD_SCN||{})[n];if(!c)return null;var W=window.SBPD_WORDS||{},N=window.SBPD_NEW||{},ks=[N[n+'-2'],N[n+'-3'],N[n+'-4']],i;for(i=0;i<3;i++){if(!W[ks[i]])return null;}var P2='sc'+m[1]+'_',beats=[];var who=['friend','teacher','friend'],from=['left','right','left'],capt=['Your friend is coming!','Your teacher is coming!','Your friend has one more question!'];for(i=0;i<3;i++){beats.push({id:ks[i],who:who[i],from:from[i],again:i===2,expected:W[ks[i]].refA,narr:P2+'n'+(i+1),clip:'../pd/'+ks[i]+'_q',fr:W[ks[i]].refQ,capt:capt[i],prompt:'Answer in French',task:i});}return SCENES[id]={lesson:n,bg:c.bg+'.webp',extras:[],walkers:[],friend:{id:n%2?'C1-2':'C7-1'},teacher:{id:'AX2-1',adult:1},tasks:c.tasks,chips:c.chips,cues:[2.6,6.0,9.6],welcome:P2+'welcome',brief:[P2+'brief1',P2+'brief2',P2+'brief3'],endGood:'sc_end_good',endOk:'sc_end_ok',retry:'sc_retry',louder:'sc_louder',beats:beats};}\n";
if (sc.indexOf("/*SBLPSC*/") < 0) { const k = sc.indexOf("  window.SBScenario = { run: run"); if (k < 0) { console.error("Could not find the end of scenario.js"); process.exit(1); } sc = sc.slice(0, k) + gen + sc.slice(k); fs.writeFileSync(scf, sc); }
const lef = path.join(root, "public", "levels", "A0", "les-petits", "lesson-engine.js");
const le = edit(lef, [
 ["if(LESSON===1){var runSc=", "if(window.__lpScn&&window.__lpScn(LESSON)){var runSc="],
 ['window.SBScenario.run("lp01-s1",', 'window.SBScenario.run("lp"+("0"+LESSON).slice(-2)+"-s1",'],
 ['[["bonjour","Bonjour"],["salut","Salut"],["aurevoir","Au revoir"]].forEach(', '((window.__lpRows&&window.__lpRows(LESSON))||[["bonjour","Bonjour"],["salut","Salut"],["aurevoir","Au revoir"]]).forEach('],
 ['localStorage.getItem("psP:1")', 'localStorage.getItem("psP:"+LESSON)'], ['localStorage.removeItem("psP:1")', 'localStorage.removeItem("psP:"+LESSON)'],
 ["LEVEL===\"a0-les-petits\"&&LESSON===1?'visibility:hidden;':''", "LEVEL===\"a0-les-petits\"&&window.__lpScn&&window.__lpScn(LESSON)?'visibility:hidden;':''"],
 ["(!keys.length&&LESSON!==1)", "(!keys.length&&!(window.__lpScn&&window.__lpScn(LESSON)))"]]);
const okk = sc.indexOf("lpScene(id)") > 0 && le.indexOf("window.__lpScn(LESSON)") > 0 && le.indexOf('"psP:"+LESSON') > 0;
if (!okk) { console.error("The scenario patch did not apply fully. Send me this line."); process.exit(1); }
console.log("Scenarios switched on for finished lessons.");
