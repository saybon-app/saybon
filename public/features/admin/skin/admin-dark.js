/* SayBon admin: forces a dark gray look on any admin-side page, whatever colours the page ships with.
   Light surfaces become dark glass, dark text on dark becomes light, big coloured gradients become plain dark.
   Re-runs when the page changes (tabs, tables, popups). Load it on any admin page: <script src="/features/admin/skin/admin-dark.js"></script> */
(function () {
  if (window.__sbDark) return; window.__sbDark = 1;
  var st = document.createElement("style"); st.id = "sbdark";
  st.textContent = "html,body{background:linear-gradient(rgba(12,14,17,.93),rgba(12,14,17,.95)),url(/assets/levels/bg/bg-b1.webp) center/cover no-repeat fixed,#0c0e11!important;color:#e8edf4!important;color-scheme:dark}" +
    "body.sbd-nob:before,body.sbd-nob:after{display:none!important}" +
    "::-webkit-scrollbar-track{background:transparent!important}::-webkit-scrollbar-thumb{background:rgba(255,255,255,.2)!important;border-radius:6px;border-color:transparent!important}" +
    "input,select,textarea{color:#fff!important}input::placeholder,textarea::placeholder{color:#7d8899!important}select option{background:#1b1e23;color:#fff}";
  (document.head || document.documentElement).appendChild(st);
  var SKIP = /^(SCRIPT|STYLE|SVG|PATH|IMG|VIDEO|CANVAS|IFRAME|LINK|META|CIRCLE|RECT|LINE|POLYLINE|POLYGON|G|USE)$/i;
  function rgb(c) { var m = String(c).match(/[\d.]+/g); if (!m || m.length < 3) return null; return { l: (0.2126 * +m[0] + 0.7152 * +m[1] + 0.0722 * +m[2]) / 255, a: m[3] == null ? 1 : +m[3] }; }
  function effDark(el) {
    for (var p = el; p && p.nodeType === 1; p = p.parentElement) {
      if (p === document.body || p === document.documentElement) return true;
      var b = rgb(getComputedStyle(p).backgroundColor); if (b && b.a > 0.25) return b.l < 0.5;
    }
    return true;
  }
  function pass() {
    try {
      var b = getComputedStyle(document.body, "::before").backgroundImage; if (b && b !== "none") document.body.classList.add("sbd-nob");
      var all = document.body.getElementsByTagName("*");
      for (var i = 0; i < all.length; i++) {
        var el = all[i]; if (SKIP.test(el.tagName) || el.id === "sb-bed-btn") continue;
        var cs = getComputedStyle(el), bg = rgb(cs.backgroundColor);
        if (bg && bg.a > 0.25 && bg.l > 0.6) el.style.setProperty("background-color", "rgba(26,29,35,.9)", "important");
        else if (cs.backgroundImage && cs.backgroundImage.indexOf("gradient") >= 0 && el.offsetWidth > 240 && el.offsetHeight > 36) { el.style.setProperty("background-image", "none", "important"); el.style.setProperty("background-color", "rgba(26,29,35,.9)", "important"); }
        var c = rgb(cs.color); if (c && c.l < 0.45 && effDark(el)) el.style.setProperty("color", "#e8edf4", "important");
        var bc = rgb(cs.borderTopColor); if (bc && bc.a > 0.2 && bc.l > 0.7 && parseFloat(cs.borderTopWidth) > 0) el.style.setProperty("border-color", "rgba(255,255,255,.12)", "important");
      }
    } catch (e) {}
  }
  var t = 0; function later() { clearTimeout(t); t = setTimeout(pass, 180); }
  function go() { pass(); setTimeout(pass, 700); setTimeout(pass, 2000); try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
})();
