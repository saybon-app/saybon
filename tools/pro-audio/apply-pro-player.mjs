// SayBon - French for Professionals - A0 Lesson 1: the lesson now follows the script (parts, conversations, repetitions, speaking runs)
// using the SAME cards as today (teacher button, phrase card with Record/Replay, dialogue card with the dots), plus a Restart button on the card.
// Everything is switched on ONLY for the Professionals A0 lesson 1 page (window.__PRO_L1). Other lessons are not touched.
// Anchored edits; originals are copied to BACKUPS\\pro-player-before. Safe to run twice. Run from the project root:  node tools/pro-audio/apply-pro-player.mjs
import fs from "fs"; import path from "path";
const ROOT = process.cwd();
const UI = path.join(ROOT, "public", "levels", "scene-paris", "scene-ui.js");
const PG = path.join(ROOT, "public", "professional", "lesson1.html");
const die = (m) => { console.error("\nSTOP: " + m + "\n"); process.exit(1); };
for (const f of [UI, PG]) if (!fs.existsSync(f)) die("not found: " + f);
let ui = fs.readFileSync(UI, "utf8"), pg = fs.readFileSync(PG, "utf8");

const MARK = "/*SBPRO*/";
const miss = [];
function once(src, a, b, label) {
  const n = src.split(a).length - 1;
  if (n !== 1) { miss.push(`${label} (found ${n}x)`); return src; }
  return src.replace(a, () => b);
}

if (!ui.includes(MARK)) {
  /* the player */
  const PLAYER = MARK + `var PRO={steps:null,rev:0,i:0,cur:null,started:false,ctx:null};
function proUrl(f){return '/assets/audio/professional/a0-l1/steps/'+f+'.mp3?v='+PRO.rev;}
function proStart(ctx){
 RS.resolved=true;RS.pending=false;window.__psIntroUsed=1;
 whenUid(function(){
  fetch('/assets/audio/professional/a0-l1/steps.json?t='+Date.now()).then(function(r){return r.json();}).then(function(j){
   PRO.steps=j.steps||[];PRO.rev=j.rev||0;
   if(!PRO.steps.length)throw 0;
   var n=l1Read();if(n>0&&n<PRO.steps.length)RS.welcome=true;else n=0;
   proShow(n,ctx);
  }).catch(function(){try{console.warn('pro lesson: steps.json missing, using the standard lesson');}catch(e){}window.__PRO_L1=0;window.__psIntroUsed=0;window.__psUI(1,[{type:'text',text:' '}],ctx);});
 });
}
function proShow(i,ctx){
 if(!PRO.steps)return;
 if(i>=PRO.steps.length){l1Finish(ctx);return;}
 if(i<0)i=0;
 var s=PRO.steps[i];PRO.i=i;PRO.cur=s;window.__psIntroUsed=1;l1Write(i);
 if(s.k==='listen'){window.__psListen={url:proUrl(s.a),next:i+1};window.__psSkipIntro=0;window.__psUI(9000+i,[{type:'text',text:' '}],ctx);return;}
 if(s.k==='rec'){window.__psUI(9000+i,[{type:'text',recordPrompt:true,expectedText:s.t||'',_l1:i}],ctx);return;}
 window.__psUI(9000+i,[{type:'text',recordPrompt:true,expectedText:'',_l1:i,_dlgAll:true}],ctx);
}
`;
  ui = once(ui, "var L1={on:false};", "var L1={on:false};\n" + PLAYER, "player anchor");
  ui = once(ui, "function l1Key(){return 'psL1:'", "function l1Key(){if(window.__PRO_L1)return 'psL1:pro:'+(window.lsCurrentUid||'anon')+':a0-1';return 'psL1:'", "l1Key");
  ui = once(ui, "function DW(){if(U())return U().gaps||[];", "function DW(){if(window.__PRO_L1&&PRO.cur)return PRO.cur.w||[];if(U())return U().gaps||[];", "DW");
  ui = once(ui, "function DD(){if(U())return U().dd;", "function DD(){if(window.__PRO_L1&&PRO.cur)return PRO.cur.d||[];if(U())return U().dd;", "DD");
  ui = once(ui, "function dlgUrl(){if(U())return", "function dlgUrl(){if(window.__PRO_L1&&PRO.cur)return proUrl(PRO.cur.a);if(U())return", "dlgUrl");
  ui = once(ui, "function dlgIdx(){if(U())return U().steps.length;", "function dlgIdx(){if(window.__PRO_L1)return PRO.i;if(U())return U().steps.length;", "dlgIdx");
  ui = once(ui, "function l1Show(i,ctx){", "function l1Show(i,ctx){if(window.__PRO_L1){proShow(i,ctx);return;}", "l1Show");
  ui = once(ui, "(U()?'You finished '+U().fin:", "(window.__PRO_L1?'You finished Greetings & Everyday Conversation':U()?'You finished '+U().fin:", "finish text");
  ui = once(ui, " var root=ctx.root,api=ctx.api;", " var root=ctx.root,api=ctx.api;if(window.__PRO_L1&&partNum<9000){PRO.ctx=ctx;if(!PRO.started){PRO.started=true;proStart(ctx);}return true;}", "psUI entry");
  ui = once(ui, "+(U()?'Phrase '+FR[U().steps.length]:", "+(window.__PRO_L1&&PRO.cur?esc(PRO.cur.h):U()?'Phrase '+FR[U().steps.length]:", "dialogue heading");
  ui = once(ui, "window.__psAdv=function(){l1Finish(ctx);};", "window.__psAdv=function(){if(window.__PRO_L1)l1Show(PRO.i+1,ctx);else l1Finish(ctx);};", "dialogue skip");
  ui = once(ui, "dRes.querySelector('.pc-next').onclick=function(){l1Finish(ctx);};", "dRes.querySelector('.pc-next').onclick=function(){if(window.__PRO_L1)l1Show(PRO.i+1,ctx);else l1Finish(ctx);};", "dialogue next");
  ui = once(ui, "if(wb.pk<0.012)return {raw:0,quiet:true};", "if(wb.pk<0.012)return {raw:0,quiet:true};if(DD()[i][2])return {raw:80,quiet:false};", "free turn");
  ui = once(ui, "var lbl0=L1i>=0?('Phrase '+FR[L1i]):phraseLabel(partNum);", "var lbl0=L1i>=0?(window.__PRO_L1&&PRO.cur?esc(PRO.cur.h):'Phrase '+FR[L1i]):phraseLabel(partNum);", "phrase heading");
  ui = once(ui, "if(L1i>=0){audioUrl=(U()&&dlgK<0)?(", "if(L1i>=0){audioUrl=(window.__PRO_L1&&PRO.cur)?proUrl(PRO.cur.a):(U()&&dlgK<0)?(", "phrase audio");
  ui = once(ui, "var p=swap(c,'<button type=\"button\" class=\"pc-teach\" aria-label=\"Teacher\">'+I.mic+'</button><div class=\"pc-st\"></div>');",
    "var p=swap(c,(window.__PRO_L1&&PRO.cur?'<div class=\"pc-top\" style=\"position:absolute;top:0;left:0;right:0\"><div class=\"pc-hn\">'+esc(PRO.cur.h)+'</div></div>':'')+'<button type=\"button\" class=\"pc-teach\" aria-label=\"Teacher\">'+I.mic+'</button><div class=\"pc-st\"></div>');", "listen heading");
  const RESTART = `if(window.__PRO_L1){try{if(!document.getElementById('pc-restart-css')){var rcss=document.createElement('style');rcss.id='pc-restart-css';rcss.textContent='.pc-restart{position:absolute;left:14px;bottom:12px;display:inline-flex;align-items:center;gap:6px;background:none;border:0;color:rgba(255,236,200,.75);font:600 .58rem/1 Manrope,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;padding:5px 12px;z-index:3}.pc-restart svg{width:13px;height:13px}.pc-restart:hover{color:#ffe2a0}.pc.fin .pc-restart{display:none}';document.head.appendChild(rcss);}var rb=document.createElement('button');rb.type='button';rb.className='pc-restart';rb.setAttribute('aria-label','Restart the lesson from the beginning');rb.innerHTML=I.redo+'<span>Restart</span>';rb.addEventListener('click',function(){l1Write(0);rsWrite(0);if(cleanup)cleanup();window.__psIntroUsed=1;l1Show(0,PRO.ctx);});card.appendChild(rb);}catch(e){}}`;
  ui = once(ui, "card.querySelector('.pc-skip').addEventListener('click',function(){advance();});", "card.querySelector('.pc-skip').addEventListener('click',function(){advance();});\n " + RESTART, "restart button");
}
if (!pg.includes("__PRO_L1")) {
  pg = once(pg, "window.__LS_LEVEL=KEY;window.__LS_LESSON=1;", "window.__LS_LEVEL=KEY;window.__LS_LESSON=1;if(LV===\"A0\")window.__PRO_L1=1;", "lesson page");
}
if (miss.length) die("could not find these places (the files changed since this patch was written). Nothing was changed:\n  - " + miss.join("\n  - "));

let changed = false;
const BAK = path.join(ROOT, "BACKUPS", "pro-player-before"); fs.mkdirSync(BAK, { recursive: true });   // backups stay out of public/ so they are never deployed
if (ui !== fs.readFileSync(UI, "utf8")) { if (!fs.existsSync(path.join(BAK, "scene-ui.js"))) fs.copyFileSync(UI, path.join(BAK, "scene-ui.js")); fs.writeFileSync(UI, ui); changed = true; console.log("scene-ui.js: updated"); } else console.log("scene-ui.js: already updated");
if (pg !== fs.readFileSync(PG, "utf8")) { if (!fs.existsSync(path.join(BAK, "lesson1.html"))) fs.copyFileSync(PG, path.join(BAK, "lesson1.html")); fs.writeFileSync(PG, pg); changed = true; console.log("lesson1.html: updated"); } else console.log("lesson1.html: already updated");
console.log(changed ? "Done." : "Nothing to do.");
