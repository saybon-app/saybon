/* Regular levels: shared helpers for the new lesson player. */
(function () {
  var q = new URLSearchParams(location.search), t = (q.get("t") || "a1").toLowerCase(), n = parseInt(q.get("n") || "1", 10);
  var FOLD = { tp: "/levels/A0/tout-public/", a1: "/levels/A1/", a2: "/levels/A2/", b1: "/levels/B1/", b2: "/levels/B2/", c1: "/levels/C1/", c2: "/levels/C2/" };
  var R = (window.SBAD_READY || {})[t] || [], TOT = (window.SBAD_TOTAL || {})[t] || 25, SIL = (window.SBAD_SILENT || {})[t] || [];
  window.__adT = t;
  window.__PRO_LEVEL_LABEL = { tp: "Tout Public", a1: "A1", a2: "A2", b1: "B1", b2: "B2", c1: "C1", c2: "C2" }[t] || t.toUpperCase();
  window.__adHub = function () { return FOLD[t] || "/dashboard/"; };
  function url(m) { return R.indexOf(m) >= 0 || m > 25 ? "/levels/adult/play.html?t=" + t + "&n=" + m : FOLD[t] + "lesson" + m + ".html"; }
  window.__adNext = function (k) { var m = k + 1; while (m <= TOT && m > 25 && SIL.indexOf(m) >= 0) m++; return m > TOT ? "" : url(m); };
  window.__adDone = function (k) { try { var key = "sb_adunlock_" + t, cur = parseInt(localStorage.getItem(key) || "1", 10); if (k + 1 > cur) localStorage.setItem(key, String(k + 1)); } catch (e) { } };
  if (R.indexOf(n) < 0) { location.replace(n <= 25 ? FOLD[t] + "lesson" + n + ".html?legacy=1" : window.__adHub()); return; }
  var WP = { tp: "a0", a1: "a1", a2: "a2", b1: "b1", b2: "b2", c1: "c1", c2: "c1" }[t] || "a0";
  document.write('<style>html,body{background-image:url("/assets/levels/' + WP + '.webp")!important;background-size:cover!important;background-position:center!important}</style>');
  document.write('<script src="/levels/adult/ad-' + t + '.js?v=' + Date.now().toString(36).slice(0, 6) + '"><\/script>');
})();
