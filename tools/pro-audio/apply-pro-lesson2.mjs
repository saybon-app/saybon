// SayBon - French for Professionals - A0 Lesson 2 (Formal Greetings & Professional Conversation)
// Adds Lesson 2 to the Professional player that already runs Lesson 1:
//   * the player can play any Professional lesson (window.__PRO_ID), Lesson 1 keeps working exactly as before
//   * the hub's second A0 lesson (core lessons 3 + 4) opens the new page  /professional/lesson2.html
//   * finishing a Professional lesson marks the core lessons it replaces as done (Lesson 1 = 1+2, Lesson 2 = 3+4),
//     so the next lesson in the hub unlocks
//   * free speaking turns (the long pauses) show a tick instead of a made-up percentage
// Anchored edits; originals are copied to BACKUPS\pro-lesson2-before. Safe to run twice.
// Run from the project root:  node tools/pro-audio/apply-pro-lesson2.mjs
import fs from "fs"; import path from "path";
const ROOT = process.cwd();
const UI = path.join(ROOT, "public", "levels", "scene-paris", "scene-ui.js");
const L1 = path.join(ROOT, "public", "professional", "lesson1.html");
const L2 = path.join(ROOT, "public", "professional", "lesson2.html");
const HUB = path.join(ROOT, "public", "professional", "hub.html");
const die = (m) => { console.error("\nSTOP: " + m + "\n"); process.exit(1); };
for (const f of [UI, L1, HUB]) if (!fs.existsSync(f)) die("not found: " + f);
const read = (f) => fs.readFileSync(f, "utf8");
let ui = read(UI), l1 = read(L1), hub = read(HUB);
const miss = [];
function once(src, a, b, label) {
  const n = src.split(a).length - 1;
  if (n !== 1) { miss.push(`${label} (found ${n}x)`); return src; }
  return src.replace(a, () => b);
}
const MARK = "/*SBPRO2*/";

/* ---- scene-ui.js ---- */
if (!ui.includes(MARK)) {
  ui = once(ui, "function proUrl(f){return '/assets/audio/professional/a0-l1/steps/'+f+'.mp3?v='+PRO.rev;}",
    MARK + "function proUrl(f){return '/assets/audio/professional/'+(window.__PRO_ID||'a0-l1')+'/steps/'+f+'.mp3?v='+PRO.rev;}", "audio path");
  ui = once(ui, "fetch('/assets/audio/professional/a0-l1/steps.json?t='+Date.now(),{cache:'no-store'})",
    "fetch('/assets/audio/professional/'+(window.__PRO_ID||'a0-l1')+'/steps.json?t='+Date.now(),{cache:'no-store'})", "steps.json path");
  ui = once(ui, "return 'psL1:pro:'+(window.lsCurrentUid||'anon')+':a0-1';",
    "return 'psL1:pro:'+(window.lsCurrentUid||'anon')+':'+String(window.__PRO_ID||'a0-l1').replace('-l','-');", "progress key");
  ui = once(ui, "window.__PRO_L1?'You finished Greetings & Everyday Conversation'",
    "window.__PRO_L1?'You finished '+(window.__PRO_NAME||'Greetings & Everyday Conversation')", "finish text");
  ui = once(ui, "lesson:lessonNo()||1})}).catch(function(){});}catch(e){}",
    "lesson:lessonNo()||1})}).catch(function(){});}catch(e){}", "finish call (check)");
  /* mark every core lesson this Professional lesson replaces */
  ui = once(ui, "try{var uid=window.lsCurrentUid,LV=window.__psLevel||'a0-tout-public';if(uid)fetch(ctx.api+'/api/levelProgressComplete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:uid,level:LV,lesson:lessonNo()||1})}).catch(function(){});}catch(e){}",
    "try{var uid=window.lsCurrentUid,LV=window.__psLevel||'a0-tout-public';if(uid)((window.__PRO_L1&&window.__PRO_DONE)||[lessonNo()||1]).forEach(function(ln){fetch(ctx.api+'/api/levelProgressComplete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:uid,level:LV,lesson:ln})}).catch(function(){});});}catch(e){}", "mark core lessons done");
  ui = once(ui, "function hTt(){var m=window.__psMeta||{},n=m.displayLesson||m.lesson||1;if(m.title)return esc(m.title);",
    "function hTt(){var m=window.__psMeta||{},n=m.displayLesson||m.lesson||1;if(window.__PRO_L1&&window.__PRO_TITLE)return esc(window.__PRO_TITLE);if(m.title)return esc(m.title);", "card title");
  /* free speaking turns: a tick, not a percentage; they do not count towards the score */
  ui = once(ui, "var vs=rs.map(function(r){return curve(Math.round(r.raw||0));}),heard=vs.filter(function(c){return c.heard;}).length,avg=Math.round(vs.reduce(function(t,c){return t+c.v;},0)/vs.length),cu=vs[0];",
    "var fr=DD().map(function(d){return !!(window.__PRO_L1&&d[2]);}),vs=rs.map(function(r){return curve(Math.round(r.raw||0));}),heard=vs.filter(function(c){return c.heard;}).length,sv=vs.filter(function(c,i){return !fr[i];}),allFree=sv.length===0,avg=allFree?100:Math.round(sv.reduce(function(t,c){return t+c.v;},0)/sv.length),cu=(sv[0]||vs[0]);", "scoring");
  ui = once(ui, "'<b>'+(c.heard?c.v+'%':'—')+'</b></span>'", "'<b>'+(c.heard?(fr[i]?'\\u2713':c.v+'%'):'—')+'</b></span>'", "free turn tick");
  ui = once(ui, "(heard?'<div class=\"pc-sc\" style=\"--p:'+avg+'\">", "(heard&&!allFree?'<div class=\"pc-sc\" style=\"--p:'+avg+'\">", "score ring");
}

/* ---- lesson1.html: Lesson 1 marks core lessons 1 + 2 ---- */
if (!l1.includes("__PRO_DONE")) {
  l1 = once(l1, 'if(LV==="A0")window.__PRO_L1=1;', 'if(LV==="A0"){window.__PRO_L1=1;window.__PRO_DONE=[1,2];}', "lesson 1 page");
}

/* ---- lesson2.html: the same page, for Professional Lesson 2 ---- */
let l2 = l1;
l2 = once(l2, "<title>Lesson 1 - French for Professionals</title>", "<title>Lesson 2 - French for Professionals</title>", "lesson 2 title");
l2 = once(l2, 'if(LV==="A0"){window.__PRO_L1=1;window.__PRO_DONE=[1,2];}',
  'if(LV==="A0"){window.__PRO_L1=1;window.__PRO_DONE=[3,4];window.__PRO_ID="a0-l2";window.__LS_DISPLAY_LESSON=2;window.__PRO_NAME="Formal Greetings & Professional Conversation";window.__PRO_TITLE="Les salutations formelles";}', "lesson 2 settings");

/* ---- hub.html: the second A0 lesson opens the new page ---- */
if (!hub.includes("professional/lesson2.html")) {
  hub = once(hub, ' return l.base+"pro/lesson"+e.r[0]+".html?c="+e.r.join(",")',
    ' /* A0 Lessons 3 + 4 are delivered as the dedicated Professional Lesson 2. */\n if(l.k==="A0"&&e.r&&e.r.length===2&&e.r[0]===3&&e.r[1]===4){\n  return "/professional/lesson2.html?f="+encodeURIComponent(S.f)+"&o="+encodeURIComponent(S.f==="__other"?S.o:"")+"&lv=A0&pc="+encodeURIComponent(S.pc)+"&ret="+RET();\n }\n return l.base+"pro/lesson"+e.r[0]+".html?c="+e.r.join(",")', "hub");
}
if (miss.length) die("could not find these places (the files changed since this patch was written). Nothing was changed:\n  - " + miss.join("\n  - "));

/* ---- write ---- */
const BAK = path.join(ROOT, "BACKUPS", "pro-lesson2-before"); fs.mkdirSync(BAK, { recursive: true });
let changed = false;
function put(file, text, name) {
  const cur = fs.existsSync(file) ? read(file) : null;
  if (cur === text) { console.log(name + ": already up to date"); return; }
  if (cur !== null && !fs.existsSync(path.join(BAK, name))) fs.copyFileSync(file, path.join(BAK, name));
  fs.writeFileSync(file, text); changed = true; console.log(name + ": updated");
}
put(UI, ui, "scene-ui.js"); put(L1, l1, "lesson1.html"); put(HUB, hub, "hub.html"); put(L2, l2, "lesson2.html");
console.log(changed ? "Done." : "Nothing to do.");
