/* Old lesson page: if the new version of this lesson is ready, go to it. */
(function () {
  if (/[?&]legacy=1/.test(location.search)) return;
  var m = location.pathname.match(/lesson(\d+)\.html$/); if (!m) return;
  var p = location.pathname.toLowerCase(), t = p.indexOf("/tout-public/") >= 0 ? "tp" : (p.match(/\/levels\/(a1|a2|b1|b2|c1|c2)\//) || [])[1]; if (!t) return;
  var R = (window.SBAD_READY || {})[t] || [];
  if (R.indexOf(+m[1]) >= 0) location.replace("/levels/adult/play.html?t=" + t + "&n=" + m[1]);
})();
