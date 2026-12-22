// French for Professionals: plays one new dialogue lesson for the chosen field and level (the same player as the regular levels).
(function () {
  "use strict";
  var q = new URLSearchParams(location.search), f = (q.get("f") || "bus").replace(/[^a-z]/g, ""), l = ["a0","a1","a2","b1","b2","c1","c2"].indexOf(q.get("l")) >= 0 ? q.get("l") : "a0", n = parseInt(q.get("n") || "1", 10) || 1;
  var TR = "p" + (l === "a0" ? "0" : l === "a1" ? "1" : l) + f, back = "/professional/path.html?f=" + f + "&l=" + l;
  window.__adT = TR; window.__LS_LESSON = n; window.__PRO_LEVEL_LABEL = l.toUpperCase();
  window.__adHub = function () { return back; };
  window.__adNext = function (k) { return k < 100 ? "/professional/dialogue.html?f=" + f + "&l=" + l + "&n=" + (k + 1) : ""; };
  window.__adDone = function (k) { try { var key = "sb_adunlock_" + TR, cur = parseInt(localStorage.getItem(key) || "1", 10); if (k + 1 > cur) localStorage.setItem(key, String(k + 1)); } catch (e) { } };
  var R = (window.SBAD_READY || {})[TR] || [];
  if (R.indexOf(n) < 0) {
    window.__PRO_NOT_READY = 1;
    document.addEventListener("DOMContentLoaded", function () {
      var r = document.getElementById("lsRoot");
      if (r) r.innerHTML = '<div style="max-width:420px;margin:22vh auto 0;padding:0 22px;text-align:center;color:#fff;font-family:Nunito,Manrope,sans-serif"><h2 style="margin:0 0 10px;font-weight:700">This lesson is being recorded</h2><p style="margin:0 0 20px;font-weight:300;line-height:1.5;opacity:.9">It will be here very soon. You can try another lesson meanwhile.</p><a href="' + back + '" style="display:inline-block;padding:12px 22px;border-radius:999px;border:1px solid rgba(244,217,138,.7);color:#f4d98a;text-decoration:none;font-weight:600">Back to my lessons</a></div>';
    });
    return;
  }
  document.write('<script src="/levels/adult/ad-' + TR + '.js?v=' + Date.now().toString(36).slice(0, 6) + '"><\/script>');
})();
