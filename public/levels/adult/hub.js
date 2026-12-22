/* Level page: adds the extra lesson tiles beyond 25 and opens the new lessons. */
(function () {
  var p = location.pathname.toLowerCase(), t = p.indexOf("/tout-public/") >= 0 ? "tp" : (p.match(/\/levels\/(a1|a2|b1|b2|c1|c2)\//) || [])[1]; if (!t) return;
  var R = (window.SBAD_READY || {})[t] || [], TOT = (window.SBAD_TOTAL || {})[t] || 25, SIL = (window.SBAD_SILENT || {})[t] || [];
  function url(n) { return R.indexOf(n) >= 0 || n > 25 ? "/levels/adult/play.html?t=" + t + "&n=" + n : "lesson" + n + ".html"; }
  function oldN(b) { var a = b.getAttribute("data-old"); if (a) return parseInt(a, 10); var s = b.querySelector(".tp-num"); return s ? parseInt(s.textContent, 10) : 0; }
  function build() {
    var grid = document.querySelector(".lesson-grid"); if (!grid) return false;
    var tiles = grid.querySelectorAll(".lesson"); if (!tiles.length) return false;
    var last = tiles[tiles.length - 1]; while (last.getAttribute("data-w") && last.previousElementSibling) last = last.previousElementSibling; var have = {};
    Array.prototype.forEach.call(tiles, function (b) { if (b.getAttribute("data-w")) return; have[oldN(b)] = 1; });
    for (var n = 26; n <= TOT; n++) { if (have[n] || SIL.indexOf(n) >= 0) continue; var c = last.cloneNode(true), s = c.querySelector(".tp-num"); if (s) s.textContent = n; c.removeAttribute("data-w"); c.setAttribute("data-old", n); grid.appendChild(c); }
    return true;
  }
  function fix() {
    var max = 1; try { max = parseInt(localStorage.getItem("sb_adunlock_" + t) || "1", 10); } catch (e) { }
    Array.prototype.forEach.call(document.querySelectorAll(".lesson"), function (b) {
      var s = b.querySelector(".tp-num"); if (!s || b.getAttribute("data-w")) return; var n = oldN(b), open = b.classList.contains("unlocked");
      if (!open && n <= max && (n <= 25 || R.indexOf(n) >= 0)) { b.classList.remove("locked"); b.classList.add("unlocked"); var k = b.querySelector(".tp-lock"); if (k) k.style.display = "none"; open = true; }
      if (open && n > 25 && R.indexOf(n) < 0) { b.onclick = null; }
      else if (open && R.indexOf(n) >= 0) b.onclick = function () { location.href = url(n); };
      else if (open && !b.onclick) b.onclick = function () { location.href = url(n); };
    });
  }
  function go() { build(); fix(); var i = 0, h = setInterval(function () { fix(); if (++i > 50) clearInterval(h); }, 400); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
