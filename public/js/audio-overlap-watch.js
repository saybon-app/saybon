/* SayBon audio overlap watcher. Off unless you switch it on (open any page with ?audiocheck=1 once; ?audiocheck=0 switches it off).
   While on, it notices every moment two spoken clips play at the same time (looping background music is ignored),
   shows a small badge with the count, and a Copy button that puts a plain-text report on the clipboard. */
(function () {
  try {
    var q = new URLSearchParams(location.search).get("audiocheck");
    if (q === "1") localStorage.setItem("sb_audiocheck", "1"); else if (q === "0") localStorage.removeItem("sb_audiocheck");
    if (localStorage.getItem("sb_audiocheck") !== "1" || window.__sbOverlapWatch) return;
  } catch (e) { return; }
  window.__sbOverlapWatch = true;
  var playing = [], log = [], t0 = Date.now(), badge = null, KEY = "sb_audiocheck_log";
  try { log = JSON.parse(sessionStorage.getItem(KEY) || "[]"); } catch (e) { }
  function name(a) { var s = a.currentSrc || a.src || ""; return s.split("?")[0].replace(location.origin, "") || "(no file)"; }
  function isBed(a) { return a.loop || /lesson-jazz|lesson-bed|bg-music|app-wide|bed\.mp3|music\//i.test(name(a)); }
  function paint() {
    try {
      if (!badge) {
        badge = document.createElement("div");
        badge.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:2147483647;background:#111c;color:#fff;font:600 12px system-ui;padding:6px 10px;border-radius:999px;display:flex;gap:8px;align-items:center";
        badge.innerHTML = '<span id="sbowN"></span><button id="sbowC" style="font:inherit;border:0;border-radius:999px;padding:3px 9px;cursor:pointer">Copy report</button>';
        document.body.appendChild(badge);
        badge.querySelector("#sbowC").onclick = function () {
          var t = "AUDIO OVERLAP REPORT\nPage: " + location.pathname + location.search + "\nOverlaps: " + log.length + "\n\n" + log.map(function (l, i) { return (i + 1) + ". " + l; }).join("\n");
          try { navigator.clipboard.writeText(t); this.textContent = "Copied"; } catch (e) { prompt("Copy this:", t); }
        };
      }
      badge.querySelector("#sbowN").textContent = "Overlaps: " + log.length;
    } catch (e) { }
  }
  function drop(a) { var i = playing.indexOf(a); if (i > -1) playing.splice(i, 1); }
  var orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    var a = this;
    if (!isBed(a) && playing.indexOf(a) < 0) {
      playing = playing.filter(function (x) { return !x.paused && !x.ended; });
      if (playing.length) {
        var s = Math.round((Date.now() - t0) / 100) / 10;
        log.push(s + "s after page opened: " + name(a) + "  started while  " + playing.map(name).join(" + ") + "  was still playing");
        try { sessionStorage.setItem(KEY, JSON.stringify(log)); } catch (e) { }
        paint();
      }
      playing.push(a);
      ["ended", "pause", "emptied"].forEach(function (ev) { a.addEventListener(ev, function () { drop(a); }); });
    }
    return orig.apply(this, arguments);
  };
  if (document.body) paint(); else document.addEventListener("DOMContentLoaded", paint);
})();
