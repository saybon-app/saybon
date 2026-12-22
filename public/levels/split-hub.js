/* Level page: shows the new lesson numbers and adds a writing tile after each reading tile. */
(function () {
  "use strict";
  var S = window.SBSPLIT; if (!S) return;
  function oldN(b) { var a = b.getAttribute("data-old"); if (a) return parseInt(a, 10); var s = b.querySelector(".tp-num"); return s ? parseInt(s.textContent, 10) : 0; }
  var obs = null, grid = null;
  function refresh() {
    grid = grid || document.querySelector(".lesson-grid"); if (!grid) return;
    if (obs) obs.disconnect();
    var tiles = [].slice.call(grid.children).filter(function (c) { return c.classList.contains("lesson") && !c.getAttribute("data-w"); });
    tiles.forEach(function (b) {
      var s = b.querySelector(".tp-num"); if (!s) return;
      if (!b.getAttribute("data-old")) b.setAttribute("data-old", s.textContent.trim());
      var want = String(S.nw(oldN(b))); if (s.textContent !== want) s.textContent = want;
    });
    S.W.forEach(function (w) {
      var rt = tiles.filter(function (b) { return oldN(b) === w; })[0]; if (!rt) return;
      var nx = tiles.filter(function (b) { return oldN(b) === w + 1; })[0];
      var wt = grid.querySelector('[data-w="' + w + '"]');
      if (!wt) { wt = rt.cloneNode(true); wt.setAttribute("data-w", w); wt.removeAttribute("data-old"); wt.onclick = null; rt.parentNode.insertBefore(wt, rt.nextSibling); }
      var s = wt.querySelector(".tp-num"); if (s) s.textContent = String(S.nw(w) + 1);
      var open = (nx || rt).classList.contains("unlocked"), k = wt.querySelector(".tp-lock");
      wt.classList.toggle("unlocked", open); wt.classList.toggle("locked", !open); if (k) k.style.display = open ? "none" : "";
      wt.onclick = open ? function () { location.href = "/levels/writing.html?l=" + S.level + "&n=" + w; } : null;
    });
    if (obs) obs.observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }
  function go() {
    refresh(); if (!grid) return;
    obs = new MutationObserver(function () { refresh(); }); obs.observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    var i = 0, h = setInterval(function () { refresh(); if (++i > 40) clearInterval(h); }, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
