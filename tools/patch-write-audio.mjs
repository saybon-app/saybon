// Writing steps start with a short spoken introduction and a calmer screen (the three tips fold away).
// Patches the regular-level writing engine and the Schools writing start screen. Safe to run again.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let problems = 0;
function patch(rel, edits, mark) {
  const f = path.join(root, "public", ...rel.split("/")); if (!fs.existsSync(f)) { console.log("Not found, skipped: " + rel); return; }
  let s = fs.readFileSync(f, "utf8"); const crlf = s.includes("\r\n"); s = s.replace(/\r\n/g, "\n");
  if (s.includes(mark)) { console.log("Already done: " + rel); return; }
  for (const [a, b] of edits) { if (!s.includes(a)) { console.log("PROBLEM in " + rel + ": could not find: " + a.slice(0, 70)); problems++; return; } s = s.split(a).join(b); }
  fs.writeFileSync(f, crlf ? s.replace(/\n/g, "\r\n") : s); console.log("Spoken writing introduction added: " + rel);
}
const OLD_ENGINE = `  /* ---- intro with pointers ---- */
  frame('<h2>' + L.title + '</h2><p class="sub">' + L.sub + '</p><div class="ptr"><div>' + L.p1 + "</div><div>" + L.p2 + "</div><div>" + L.p3 + '</div></div><div class="btns"><button class="pri" id="wGo">' + L.go + "</button></div>", -1, L.tag);
  await waitClick([["#wGo", 1]]);
`;
const NEW_ENGINE = `  /*SBWA*/ try { if (!window.SBWI) await import("/js/write-intro.js?v=1"); } catch (e) {}
  var isFr = (opts && opts.lang) === "fr";
  var SPK = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5h4.5L16 7v18l-6.5-5.5H5z"/><path d="M20.5 11.5a6 6 0 0 1 0 9M23.5 8.5a10 10 0 0 1 0 15"/></svg>';
  frame('<div class="wr-intro"><h2>' + L.title + '</h2><p class="sub">' + L.sub + '</p><div class="wr-hero"><button type="button" class="wr-listen" id="wListen" aria-label="' + (isFr ? "Écouter" : "Listen") + '" style="display:none!important"><i></i><i></i><span>' + SPK + '</span></button><div class="wr-cap">' + (isFr ? "Écoutez l\\'introduction" : "Listen to the introduction") + '</div></div><details class="wr-tips"><summary>' + L.pT + '</summary><div class="ptr"><div>' + L.p1 + "</div><div>" + L.p2 + "</div><div>" + L.p3 + '</div></div></details><div class="btns" style="justify-content:center"><button class="pri" id="wGo">' + L.go + "</button></div></div>", -1, L.tag);
  try { window.SBWI && window.SBWI.start(isFr ? "W_fr_intro" : "W_en_intro", root.querySelector("#wListen")); } catch (e) {}
  await waitClick([["#wGo", 1]]);
  try { window.SBWI && window.SBWI.stop(); } catch (e) {}
`;
patch("levels/writing-engine.js", [[OLD_ENGINE, NEW_ENGINE]], "/*SBWA*/");
const OLD_S1 = `  document.getElementById("start").onclick = begin;
}
function begin() { if (started) return; started = true;`;
const NEW_S1 = `  document.getElementById("start").onclick = begin;
  /*SBWA*/ try { import("/js/write-intro.js?v=1").then(function () { var b = document.createElement("button"); b.type = "button"; b.style.cssText = "display:none!important;margin:8px auto 0;padding:9px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.12);color:#fff;font:700 .9rem Nunito,sans-serif;cursor:pointer"; b.textContent = "Listen to the welcome"; var card = root.querySelector(".welcome"); if (card) card.appendChild(b); window.SBWI.start("W_sch_intro", b); }); } catch (e) { }
}
function begin() { try { window.SBWI && window.SBWI.stop(); } catch (e) { } if (started) return; started = true;`;
patch("schools/write-lesson.js", [[OLD_S1, NEW_S1]], "/*SBWA*/");
if (problems) process.exit(1);
