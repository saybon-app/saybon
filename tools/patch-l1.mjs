// Les Petits lesson 1 (on top of the 19 Dec 20:34 state): reset button, scenario, real score after every phrase, trophy with all the scores.
// Safe to run twice. Backs up to .saybon-backups\l1-<stamp>.
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || process.cwd());
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14), bak = path.join(root, ".saybon-backups", "l1-" + stamp);
function load(rel) { const f = path.join(root, rel); if (!fs.existsSync(f)) { console.error("Missing file: " + rel + ". Nothing more was changed."); process.exit(1); } const raw = fs.readFileSync(f, "utf8"); return { f, rel, raw, crlf: raw.includes("\r\n"), text: raw.replace(/\r\n/g, "\n") }; }
function save(o, t, what) { const out = o.crlf ? t.replace(/\n/g, "\r\n") : t; if (out === o.raw) { console.log("  already done: " + what); return; } fs.mkdirSync(path.dirname(path.join(bak, o.rel)), { recursive: true }); fs.writeFileSync(path.join(bak, o.rel), o.raw); fs.writeFileSync(o.f, out); console.log("  changed: " + what); }
function need(t, s, what) { if (!t.includes(s)) { console.error("\nCould not find the place to change (" + what + "). Nothing more was changed."); process.exit(1); } }

/* 1. the drill: record each of the child's turns, score it for real, show the score at the end of the phrase */
{
  const o = load("public/levels/scene-paris/scene-ui.js"); let t = o.text;
  if (!t.includes("/*SBL1SCORE*/")) {
    const a1 = "var kH=[],kGaps=[],kMax=[],kIn=-1,kWent=false;"; need(t, a1, "drill start");
    t = t.replace(a1, a1 + `/*SBL1SCORE*/var kJobs=[],kCur=null,KREF=({bonjour:'Bonjour bonjour',salut:'Salut salut',aurevoir:'Au revoir au revoir'})[DK]||'';
  if(kids()&&!window.SBPScore){try{var _ps=document.createElement('script');_ps.src='/levels/scene-petits/pscore.js?v=2';document.head.appendChild(_ps);}catch(e){}}
  function kStartRec(){if(!kids()||!stream||!window.MediaRecorder)return;try{var ch=[],r=new MediaRecorder(stream),j={r:r};j.p=new Promise(function(res){r.onstop=function(){res(ch.length?new Blob(ch,{type:r.mimeType||'audio/webm'}):null);};});r.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data);};r.start();kJobs.push(j);kCur=j;}catch(e){}}
  function kStopRec(){var j=kCur;kCur=null;if(!j)return;setTimeout(function(){try{if(j.r.state!=='inactive')j.r.stop();}catch(e){}},350);}`);
    const a2 = "if(w!==kIn){kIn=w;kp.classList.toggle('is-rec',w>=0);"; need(t, a2, "mic window");
    t = t.replace(a2, "if(w!==kIn){if(kIn>=0)kStopRec();kIn=w;if(w>=0)kStartRec();kp.classList.toggle('is-rec',w>=0);");
    const i1 = t.indexOf("var r=hits/Math.max(1,kGaps.length),n=r>=.5?3:(r>=.25?2:1),hh='';"), i2 = t.indexOf("T(kNext,1400);", i1);
    if (i1 < 0 || i2 < 0) { console.error("\nCould not find the result screen of the drill. Nothing more was changed."); process.exit(1); }
    const newEnd = `var r=hits/Math.max(1,kGaps.length),n=r>=.5?3:(r>=.25?2:1);
   function kShow(pc){
    var hh='',msg;
    if(pc!==null){n=pc>=85?3:(pc>=68?2:(pc>=42?1:0));}
    for(var q=0;q<3;q++)hh+='<span'+(q<n?'':' class="off"')+' style="animation-delay:'+(q*.18)+'s">\\u2605</span>';
    if(pc===null)msg=(n===3?'Bravo !<small>You said it with me \\u2014 super!</small>':(n===2?'Tr\\u00e8s bien !<small>Very good \\u2014 well done!</small>':'Bon effort !<small>Good try \\u2014 you\\u2019ll get it</small>'));
    else msg=(pc>=85?'Excellent !<small>You sounded just like me!</small>':(pc>=68?'Tr\\u00e8s bien !<small>Very good \\u2014 well done!</small>':(pc>=42?'Bien !<small>Good try \\u2014 keep going</small>':'Encore une fois !<small>Listen again and copy the sound</small>')));
    kRes.innerHTML='<div class="pc-fb" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;width:100%"><div class="pc-stars" style="display:flex;justify-content:center;gap:12px;font-size:2.1rem;line-height:1;margin:0">'+hh+'</div>'+(pc!==null?'<div style="font-family:Nunito,system-ui,sans-serif;font-size:3rem;font-weight:300;line-height:1.05;margin:6px 0 2px;letter-spacing:.02em">'+pc+'<span style="font-size:1.4rem;opacity:.7">%</span></div>':'')+'<div class="pc-msg" style="text-align:center;margin:0">'+msg+'</div></div><div class="pc-acts" style="display:flex;justify-content:center;margin-top:10px"><button type="button" class="pc-go pc-next">Next '+I.next+'</button></div>';
    kRes.querySelector('.pc-next').onclick=kNext;
    if(pc!==null){try{var _pk='psK:'+lessonNo(),_po={};try{_po=JSON.parse(localStorage.getItem(_pk)||'{}')||{};}catch(e1){}_po[partNum]=n;localStorage.setItem(_pk,JSON.stringify(_po));window.__kScores=_po;var _pp='psP:'+lessonNo(),_pq={};try{_pq=JSON.parse(localStorage.getItem(_pp)||'{}')||{};}catch(e2){}_pq[DK]=pc;localStorage.setItem(_pp,JSON.stringify(_pq));window.__kPct=window.__kPct||{};window.__kPct[DK]=pc;}catch(e3){}}
    if(sc())sc().cheer();
    T(kNext,pc!==null?4500:1400);
   }
   kSt.textContent='Checking how you sounded\\u2026';
   var _t0=Date.now();(function _wait(){if(window.SBPScore||Date.now()-_t0>3000){go();}else setTimeout(_wait,150);})();
   function go(){
    var all=Promise.all(kJobs.map(function(j){return j.p.then(function(b){if(!b)return {quiet:true};return window.SBPScore?window.SBPScore.score(b,KREF):{err:true};}).catch(function(){return {err:true};});}));
    Promise.race([all,new Promise(function(res){setTimeout(function(){res(null);},12000);})]).then(function(rs){
     kSt.textContent='';
     var sc2=[];(rs||[]).forEach(function(x){if(x&&typeof x.score==='number')sc2.push(window.SBPScore&&window.SBPScore.kid?window.SBPScore.kid(x.score):x.score);else if(x&&x.quiet)sc2.push(0);});
     var real=(rs||[]).some(function(x){return x&&typeof x.score==='number';});
     kShow(real?Math.round(sc2.reduce(function(a,b){return a+b;},0)/sc2.length):null);
    });
   }
   `;
    t = t.slice(0, i1) + newEnd + t.slice(i2 + "T(kNext,1400);".length);
  }
  t = t.replace(/fetch\(dn\+'\.json\?v=\d+'\)/, "fetch(dn+'.json?v=11')").replace(/media\.src=dn\+'\.mp3\?v=\d+'/, "media.src=dn+'.mp3?v=11'");
  {
    const q1 = `<div class="pc-fb"><div class="pc-msg">Je ne t\\u2019entends pas<small>I couldn\\u2019t hear you \\u2014 turn the volume up or use headphones, then try again</small></div></div><div class="pc-acts"><button type="button" class="pc-rb pc-redo" aria-label="Try again">'+I.redo+'</button><button type="button" class="pc-go pc-next">Next '+I.next+'</button></div>`;
    const q2 = `<div class="pc-fb" data-sbq="1" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;width:100%;padding:0 18px;box-sizing:border-box"><div class="pc-msg" style="text-align:center;margin:0">Je ne t\\u2019entends pas<small style="display:block;max-width:300px;margin:6px auto 0">I couldn\\u2019t hear you. Turn the volume up or use headphones, then try again.</small></div></div><div class="pc-acts" style="display:flex;justify-content:center;align-items:center;gap:14px;margin-top:16px"><button type="button" class="pc-rb pc-redo" aria-label="Try again">'+I.redo+'</button><button type="button" class="pc-go pc-next">Next '+I.next+'</button></div>`;
    if (t.includes(q1)) t = t.replace(q1, q2);
  }
  /* the lesson-intro recordings were linked with an empty version number, so phones kept whatever copy they had first (even after a rollback). A real version number makes every phone fetch the file that is on the site now. */
  t = t.replace(/_part'\+partNum\+'\.mp3\?v=\d*'/g, "_part'+partNum+'.mp3?v=20261221'");
  save(o, t, "drill scoring (scene-ui.js)");
}
/* 1b. "I couldn't hear you" must never appear next to a real score. The old test only looked at a rough volume meter; the child's actual recording is the truth. */
{
  const o = load("public/levels/scene-paris/scene-ui.js"); let t = o.text;
  if (!t.includes("/*SBQUIET*/")) {
    const rx1 = /if\(!hits\)\{(\s*)kRes\.innerHTML='(<div class="pc-fb" data-sbq="1")/;
    need(t, 'data-sbq="1"', "quiet screen");
    t = t.replace(rx1, (m, sp, d) => "/*SBQUIET*/var kQuiet=function(){try{var _qk='psP:'+lessonNo(),_qo=JSON.parse(localStorage.getItem(_qk)||'{}')||{};delete _qo[DK];localStorage.setItem(_qk,JSON.stringify(_qo));if(window.__kPct)delete window.__kPct[DK];var _qs='psK:'+lessonNo(),_qt=JSON.parse(localStorage.getItem(_qs)||'{}')||{};_qt[partNum]=0;localStorage.setItem(_qs,JSON.stringify(_qt));window.__kScores=_qt;}catch(e){}" + sp + "kRes.innerHTML='" + d);
    const rx2 = /(kRes\.querySelector\('\.pc-redo'\)\.onclick=function\(\)\{window\.__psUI\(partNum,blocks,ctx\);\};\s*kRes\.querySelector\('\.pc-next'\)\.onclick=kNext;)return;(\s*\})/;
    need(t, "pc-redo').onclick=function(){window.__psUI(partNum,blocks,ctx);};", "quiet screen buttons");
    t = t.replace(rx2, (m, a, b) => a + "};\n   if(!hits&&!kJobs.some(function(j){return j&&j.p;})){kQuiet();return;}");
    const a3 = "var sc2=[];(rs||[]).forEach(function(x){";
    need(t, a3, "score collection");
    t = t.replace(a3, "var rawMax=0;(rs||[]).forEach(function(x){if(x&&typeof x.score==='number'&&x.score>rawMax)rawMax=x.score;});var sc2=[];(rs||[]).forEach(function(x){");
    const rx4 = /(\s*)kShow\(real\?Math\.round/;
    need(t, "kShow(real?Math.round", "score show");
    t = t.replace(rx4, (m, sp) => sp + "if(!hits&&(!real||rawMax<12)){kQuiet();return;}" + sp + "kShow(real?Math.round");
  }
  save(o, t, "no 'could not hear you' next to a real score");
}
/* 1c. Lesson 1 greeting drills (Bonjour, Salut, Au revoir) use the new three-step drill: repeat, answer, you start */
{
  const o = load("public/levels/scene-paris/scene-ui.js"); let t = o.text;
  if (!t.includes("/*SBPD*/")) {
    const at = t.indexOf("\n  fetch(dn+'.json?v=");
    if (at < 0) { console.error("\nCould not find where the drill starts. Nothing more was changed."); process.exit(1); }
    const hook = `
  /*SBPD*/if(kids()&&lessonNo()===1&&(DK==='bonjour'||DK==='salut'||DK==='aurevoir')){
   cancelAnimationFrame(raf);
   var _pdRun=function(){if(dead||!window.SBPairDrill)return;window.SBPairDrill.run({word:DK,partNum:partNum,kp:kp,spk:kSpk,st:kSt,res:kRes,cv:kCv,sc:sc,I:I,T:T,musicOff:musicOff,musicOn:musicOn,isDead:function(){return dead;},set:function(k,v){if(k==='media')media=v;else if(k==='stream')stream=v;else if(k==='actx')actx=v;},get:function(k){return k==='actx'?actx:(k==='stream'?stream:media);},next:kNext,restart:function(){window.__psUI(partNum,blocks,ctx);}});};
   if(window.SBPairDrill)_pdRun();else{var _pds=document.createElement('script');_pds.src='/levels/scene-petits/pairdrill.js?v=8';_pds.onload=_pdRun;document.head.appendChild(_pds);}
   return true;
  }`;
    t = t.slice(0, at) + hook + t.slice(at);
  }
  { const so = "if(DK==='skip'){T(function(){window.lsGoNext();},30);return true;}"; if (t.includes(so) && !t.includes("/*SBHIDEPC*/")) t = t.replace(so, "if(DK==='skip'){/*SBHIDEPC*/try{Array.prototype.forEach.call(document.querySelectorAll('.pc'),function(n){n.style.display='none';});if(sc()){sc().calm();sc().micState('');}}catch(e){}T(function(){window.lsGoNext();},30);return true;}"); }
  { const bad = "/*SBSKIPSAVE*/if(kids()){var _mx=(window.__psMax&&window.__psMax())||0;if(_mx&&partNum>=_mx)rsWrite(0);else if(partNum>rsRead())rsWrite(partNum);}";
    const good = "/*SBSKIPSAVE*/try{if(kids()){var _pn=window.__psCurPart||0,_mx=(window.__psMax&&window.__psMax())||0;if(_pn){if(_mx&&_pn>=_mx)rsWrite(0);else if(_pn>rsRead())rsWrite(_pn);}}}catch(e){}";
    const sa = "  advance();\n });\n if(window.__PRO_L1){try{if(!document.getElementById('pc-restart-css'))";
    if (t.includes(bad)) t = t.split(bad).join(good);
    else if (!t.includes("/*SBSKIPSAVE*/")) { need(t, sa, "skip button"); t = t.replace(sa, "  " + good + "\n" + sa); }
    const hd = "window.__psUI=function(partNum,blocks,ctx){"; if (!t.includes("window.__psCurPart=partNum")) { need(t, hd, "part start"); t = t.replace(hd, hd + "window.__psCurPart=partNum;"); } }
  t = t.replace(/pairdrill\.js\?v=\d/, "pairdrill.js?v=8");
  save(o, t, "three-step greeting drill hook (scene-ui.js)");
}
/* 2. the lesson engine: scenario, trophy with all scores, reset button */
{
  const o = load("public/levels/A0/les-petits/lesson-engine.js"); let t = o.text;
  if (!t.includes("SBScenario")) { console.error("\nThe scenario hook is missing from lesson-engine.js. Nothing more was changed."); process.exit(1); }
  const oldRun = 'window.SBScenario.run("lp01-s1",function(r){show(r?r.pct:pct);});';
  const newRun = 'window.SBScenario.run("lp01-s1",function(r){var P={};try{P=JSON.parse(localStorage.getItem("psP:1")||"{}")||{};}catch(e){}var mp=window.__kPct||{};Object.keys(mp).forEach(function(k){P[k]=mp[k];});var rows=[],tl=[];[["bonjour","Bonjour"],["salut","Salut"],["aurevoir","Au revoir"]].forEach(function(d){if(typeof P[d[0]]==="number"){rows.push({label:d[1],pct:P[d[0]]});tl.push(P[d[0]]);}});if(r){rows.push({label:"Scenario",pct:r.pct});tl.push(r.pct);}var tp=tl.length?Math.round(tl.reduce(function(a,b){return a+b;},0)/tl.length):pct;try{localStorage.removeItem("psP:1");}catch(e){}if(window.SBCelebrate)window.SBCelebrate.show({pct:tp,lesson:LESSON,next:next,rows:rows});});';
  if (t.includes(oldRun)) t = t.replace(oldRun, newRun); else need(t, 'localStorage.getItem("psP:1")', "trophy scores");
  if (!t.includes("{auto:true}")) { need(t, "rows:rows});});", "scenario start"); t = t.replace("rows:rows});});", "rows:rows});},{auto:true});"); }
  /* the plain "Lesson complete / Bravo" card must never be seen in lesson 1: the scenario picture takes over straight away, so the card is kept invisible */
  { const k = 'padding:34px 22px 28px;">'; if (!t.includes("visibility:hidden;'")) { need(t, "render('<div class=\"ls-card\" style=\"text-align:center;" + k, "lesson complete card"); t = t.replace("render('<div class=\"ls-card\" style=\"text-align:center;" + k, "render('<div class=\"ls-card\" style=\"text-align:center;padding:34px 22px 28px;'+(LEVEL===\"a0-les-petits\"&&LESSON===1?'visibility:hidden;':'')+'\">"); } }
  if (!t.includes("LESSON!==1))return;")) { const kk = "if(!exp||!keys.length)return;"; need(t, kk, "lesson end check"); t = t.replace(kk, "if(!exp||(!keys.length&&LESSON!==1))return;"); }
  if (!t.includes("/*SBHIDEPC*/")) { need(t, "var runSc=function(){", "scenario start"); t = t.replace("var runSc=function(){", "var runSc=function(){/*SBHIDEPC*/try{Array.prototype.forEach.call(document.querySelectorAll('.pc'),function(n){n.style.display='none';});}catch(e){}"); }
  t = t.replace(/\/levels\/scene-petits\/scenario\.js\?v=\d+/, "/levels/scene-petits/scenario.js?v=10").replace(/\/levels\/scene-petits\/celebrate\.js\?v=\d+/, "/levels/scene-petits/celebrate.js?v=3").replace(/\/levels\/scene-paris\/scene-ui\.js\?v=\d+/, "/levels/scene-paris/scene-ui.js?v=75");
  if (!t.includes("admin-reset.js")) t = t.replace(/\s*$/, "\n") + 'try{import("/js/admin-reset.js?v=2");}catch(e){}\n';
  save(o, t, "lesson-engine.js (scenario, trophy scores, reset button)");
  const dir = path.join(root, "public", "levels", "A0", "les-petits");
  for (const f of fs.readdirSync(dir).filter(x => /^lesson.*\.html$/i.test(x))) { const h = load("public/levels/A0/les-petits/" + f); save(h, h.text.replace(/lesson-engine\.js\?v=(\d+)/g, (m, v) => +v < 53 ? "lesson-engine.js?v=53" : m), f); }
}
/* 3. the reset button on the hubs */
{
  const o = load("public/levels/A0/les-petits/index.html"); let t = o.text;
  if (!t.includes("admin-reset.js")) { need(t, "</body>", "hub end"); t = t.replace("</body>", '<script type="module" src="/js/admin-reset.js?v=2"></script>\n</body>'); }
  save(o, t, "Les Petits hub: reset button");
  const h = load("public/levels/hub-unlock-tp.js"); let u = h.text;
  if (!u.includes("admin-reset.js")) u = u.replace(/\s*$/, "\n") + 'try{import("/js/admin-reset.js?v=2");}catch(e){}\n';
  save(h, u, "other level hubs: reset button");
}
/* 4. a warm "I am listening" heartbeat wherever a recording is being graded (shared script loaded on every page) */
{
  const o = load("public/js/saybon-tips.js"); let t = o.text;
  t = t.replace("warm-wait.js?v=1", "warm-wait.js?v=2");
  if (!t.includes("warm-wait.js")) t = t.replace(/\s*$/, "\n") + 'try{var _ww=document.createElement("script");_ww.src="/js/warm-wait.js?v=2";(document.head||document.documentElement).appendChild(_ww);}catch(e){}\n';
  save(o, t, "saybon-tips.js (loads the grading heartbeat)");
}
console.log("\nDone.");
