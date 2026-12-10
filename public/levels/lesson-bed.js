
/* SayBon lesson background music: one soothing track under every lesson.
   Quiet, ducks under the teacher / any voice / the learner's recording, remembers its place between lessons,
   and has a small on/off button. File: /audio/music/lesson-bed.mp3 (the path contains "music" so SBPOLITE ignores it). */
(function () {
  if (window.__sbBed) return;
  /* No lesson music in Les Petits (Mira\'s lessons, here and in the schools), none on pages that already have their own music, and learners / pages can opt out. */
  if (window.__sbCueVoice === "mira" || window.LessonBed || window.__NO_LESSON_BED || /les-petits|petits/i.test(location.pathname)) return;
  window.__sbBed = 1;
  var SRC = "/audio/music/lesson-bed.mp3?v=1", HI = 0.13, LO = 0.045, KEY = "sbBedPos", OFF = "sbBedOff";
  var a = new Audio(SRC), want = 0, cur = 0, started = false, off = false, voices = new Set(), tmr = 0, introSeen = false, introEndAt = 0, watchUntil = 0;
  a.loop = false; a.preload = "auto"; a.volume = 0; a.__bed = 1;
  try { off = localStorage.getItem(OFF) === "1"; } catch (e) {}
  try { var p = parseFloat(sessionStorage.getItem(KEY)); if (p > 0) a.currentTime = p; } catch (e) {}
  a.addEventListener("loadedmetadata", function () { try { var p = parseFloat(sessionStorage.getItem(KEY)); if (p > 0 && p < a.duration - 3) a.currentTime = p; } catch (e) {} });
  /* know when anyone else is talking */
  var P = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { try { if (this !== a && !this.__bed) voices.add(this); } catch (e) {} return P.apply(this, arguments); };
  function talking() {
    var t = false;
    voices.forEach(function (e) { if (!e.paused && !e.ended && !e.muted && e.volume > 0 && !e.loop) t = true; });
    try { if (window.speechSynthesis && speechSynthesis.speaking) t = true; } catch (e) {}
    try { if (document.querySelector(".recording,.rec-on,[data-recording='1']")) t = true; } catch (e) {}
    return t;
  }
  /* The lesson intro is never played over music: silent while an intro is playing, and for a moment after it ends. */
  function introOn() {
    var on = false;
    voices.forEach(function (e) { try { if (!e.paused && !e.ended && /intro/i.test(e.currentSrc || e.src || "")) on = true; } catch (x) {} });
    var now = Date.now();
    if (on) { introSeen = true; introEndAt = now + 700; return true; }
    if (now < introEndAt) return true;
    if (!introSeen && now < watchUntil) return true;   /* wait a few seconds for an intro to start before bringing the music in */
    return false;
  }
  function tick() {
    if (!started) return;
    var target = off || document.hidden || introOn() ? 0 : (talking() ? LO : HI);
    cur += (target - cur) * (target === 0 ? 0.25 : 0.12);
    if (Math.abs(target - cur) < 0.002) cur = target;
    /* soften the loop point */
    if (a.duration && a.duration - a.currentTime < 2.5) cur = Math.min(cur, Math.max(0, (a.duration - a.currentTime) / 2.5) * target);
    try { a.volume = Math.max(0, Math.min(1, cur)); } catch (e) {}
    if (cur === 0 && (off || document.hidden)) { if (!a.paused) a.pause(); } else if (a.paused && !off && !document.hidden) { var q = a.play(); if (q && q.catch) q.catch(function () {}); }
    try { if (a.currentTime) sessionStorage.setItem(KEY, String(a.currentTime)); } catch (e) {}
  }
  a.addEventListener("ended", function () { try { a.currentTime = 0; } catch (e) {} cur = 0; if (!off) { var q = a.play(); if (q && q.catch) q.catch(function () {}); } });
  function begin() {
    if (started) return; started = true; watchUntil = Date.now() + 4000;
    var q = a.play(); if (q && q.catch) q.catch(function () { started = false; arm(); });
    if (!tmr) tmr = setInterval(tick, 120);
  }
  function arm() {
    var go = function () { document.removeEventListener("pointerdown", go, true); document.removeEventListener("keydown", go, true); document.removeEventListener("touchend", go, true); if (!off) begin(); };
    document.addEventListener("pointerdown", go, true); document.addEventListener("keydown", go, true); document.addEventListener("touchend", go, true);
  }
  /* small on/off button, bottom-left, out of the way */
  function button() {
    if (document.getElementById("sb-bed-btn")) return;
    var b = document.createElement("button"); b.id = "sb-bed-btn"; b.type = "button";
    function paint() { b.setAttribute("aria-label", off ? "Turn lesson music on" : "Turn lesson music off"); b.title = b.getAttribute("aria-label"); b.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>' + (off ? '<path d="M2 2l20 20"/>' : "") + "</svg>"; b.style.opacity = off ? ".55" : ".9"; }
    b.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:50;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(20,28,40,.55);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);padding:0";
    b.onclick = function (e) { e.stopPropagation(); off = !off; try { localStorage.setItem(OFF, off ? "1" : "0"); } catch (x) {} paint(); if (!off) { if (!started) begin(); } };
    paint(); document.body.appendChild(b);
  }
  function init() { button(); if (!off) begin(); arm(); }
  if (document.body) init(); else document.addEventListener("DOMContentLoaded", init);
})();


