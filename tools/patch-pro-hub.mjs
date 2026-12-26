// SayBon: French for Professionals hub. Makes card N open Professionals lesson N (A0 and A1: all 100; A2 to C2: the 7 that exist),
// reads progress from the Professionals lessons themselves, and shows the five field lessons in their own row after the 100.
// Safe to run twice. Run from the project folder:  node .\tools\patch-pro-hub.mjs
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), f = path.join(root, "public", "professional", "hub.html");
let s = fs.readFileSync(f, "utf8");
if (s.includes("/*SBPH*/")) { console.log("The hub is already patched."); process.exit(0); }
const bak = f + ".before-sbph"; if (!fs.existsSync(bak)) fs.writeFileSync(bak, s);
function rep(a, b, label) { if (!s.includes(a)) { console.error("Could not find: " + label + ". Nothing was changed."); process.exit(1); } s = s.replace(a, b); }
const m = s.match(/var SEQ=\{[\s\S]*?\n\};/); if (!m) { console.error("Could not find the lesson order. Nothing was changed."); process.exit(1); }
s = s.replace(m[0], `/*SBPH*/function NN(c){var a=[];for(var i=1;i<=c;i++)a.push({n:i});return a}
var SEQ={A0:NN(100).concat(P5),A1:NN(100).concat(P5),A2:NN(7).concat(P5),B1:NN(7).concat(P5),B2:NN(7).concat(P5),C1:NN(7).concat(P5),C2:NN(7)};
function proDone(l,n){var lv=l.k.toLowerCase(),ids=[user&&user.uid,"anon"];for(var i=0;i<ids.length;i++){if(!ids[i])continue;try{var a=JSON.parse(localStorage.getItem("sbpro_"+lv+"_curriculum_v2_"+ids[i])||"[]");if(a.indexOf(n)>=0)return true}catch(e){}}return false}
function proUrl(l,n){return "/professional/"+(l.k==="A0"?"":l.k.toLowerCase())+"lesson"+n+".html?f="+encodeURIComponent(S.f)+"&o="+encodeURIComponent(S.f==="__other"?S.o:"")+"&lv="+l.k+"&pc="+encodeURIComponent(S.pc)+"&ret="+RET()}`);
rep(" if(e.p)return scenDone(l,e.p);", " if(e.p)return scenDone(l,e.p);\n if(e.n)return proDone(l,e.n);", "progress check");
rep("function url(l,e){\n if(e.p)", "function url(l,e){\n if(e.n)return proUrl(l,e.n);\n if(e.p)", "lesson address");
rep(' $("grid").innerHTML=h;', ` if(s.length>TOTAL){h+='<div style="grid-column:1/-1;margin:18px 2px 2px;color:#fff;font:700 .78rem Manrope,sans-serif;letter-spacing:.12em;text-transform:uppercase">Your field</div>';for(var n2=TOTAL+1;n2<=s.length;n2++){h+=n2<=m?'<button class="lesson unlocked" data-n="'+n2+'"><span class="tp-num">'+(n2-TOTAL)+'</span></button>':'<button class="lesson locked">'+LOCK+'<span class="tp-num">'+(n2-TOTAL)+'</span></button>'}}
 $("grid").innerHTML=h;`, "lesson grid");
fs.writeFileSync(f, s); console.log("The hub now opens Professionals lesson N for card N.");
