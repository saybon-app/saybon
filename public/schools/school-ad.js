// French for Schools: lets a new spoken lesson (a polite version, a new topic or a closing conversation) play inside a school.
// The lesson itself is the same player as the regular levels; the school's own sign-in, scores and labels come from bridge.js.
(function () {
  "use strict";
  var n = parseInt(window.__LS_LESSON, 10) || 1;
  var LV = window.__SCH_LEVEL || "a0", TR = "s" + LV;
  window.__adT = TR; window.__PRO_LEVEL_LABEL = LV.toUpperCase();
  window.__adHub = function () { return "/schools/home.html"; };
  window.__adNext = function (k) { return k < 100 ? "/schools/" + LV + "/lesson" + (k + 1) + ".html" : ""; };
  window.__adDone = function () { };
  var R = (window.SBAD_READY || {})[TR] || [];
  if (R.indexOf(n) < 0) {
    window.__SCH_NOT_READY = 1;
    document.addEventListener("DOMContentLoaded", function () {
      var r = document.getElementById("lsRoot");
      if (r) r.innerHTML = '<div style="max-width:420px;margin:22vh auto 0;padding:0 22px;text-align:center;color:#fff;font-family:Nunito,Manrope,sans-serif"><h2 style="margin:0 0 10px;font-weight:700">This lesson is being recorded</h2><p style="margin:0 0 20px;font-weight:300;line-height:1.5">It will be here very soon. You can carry on with the next lesson.</p><button style="padding:12px 22px;border-radius:14px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);color:#fff;font:600 1rem Nunito,sans-serif;cursor:pointer" onclick="location.href=\'/schools/home.html\'">Back to my lessons</button></div>';
    });
    return;
  }
  document.write('<script src="/levels/adult/ad-' + TR + '.js?v=' + Date.now().toString(36).slice(0, 6) + '"><\/script>');
})();
