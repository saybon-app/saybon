// Makes the Professionals field lessons 1 to 5 open in the new lesson design. Safe to run again.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const f = path.join(repo, "public", "professional", "scenario", "lesson.html");
let h = fs.readFileSync(f, "utf8");
if (h.includes("/*pro-fields*/")) { console.log("Already done."); process.exit(0); }
fs.writeFileSync(f + ".before-pro-fields", h);
const snip = `<script>/*pro-fields*/(function(){try{var q=new URLSearchParams(location.search),g=q.get("g")||"",lv=(q.get("lv")||"a0").toLowerCase(),n=parseInt(q.get("n")||"1",10)||1;if(q.get("legacy")==="1")return;if(/^(medical|military|border|banking|hospitality|legal|police|logistics|business|education)$/.test(g)&&/^(a0|a1|a2|b1|b2|c1|c2)$/.test(lv)&&n>=1&&n<=5){var s=q.get("hub")==="1"?"?hub=1&ret="+encodeURIComponent(q.get("ret")||""):"";location.replace("/professional/f/"+g+"-"+lv+"-"+n+".html"+s)}}catch(e){}})();</script>`;
if (!/<head[^>]*>/i.test(h)) { console.error("Could not find the top of lesson.html. Send me this line."); process.exit(1); }
h = h.replace(/<head[^>]*>/i, m => m + snip);
fs.writeFileSync(f, h);
console.log("Done: field lessons 1 to 5 now open in the new design.");
