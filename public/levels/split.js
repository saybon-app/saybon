/* Regular levels A1 to C2: reading and writing are two lessons. Lesson 6 = reading, 7 = writing, 8 to 12 spoken, 13 = reading, 14 = writing ...
   The lesson files and the saved progress keep their old numbers; this only changes the number a learner SEES, and routes reading -> writing. */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search), m = location.pathname.toLowerCase().match(/\/levels\/(a1|a2|b1|b2|c1|c2)\//);
  var L = m ? m[1] : String(q.get("t") || q.get("l") || "").toLowerCase();
  if (!/^(a1|a2|b1|b2|c1|c2)$/.test(L)) return;
  var W = [6, 12, 18, 24];
  function nw(n) { var c = 0; W.forEach(function (w) { if (w < n) c++; }); return n + c; }
  window.SBSPLIT = { level: L, W: W, nw: nw };
  if (!/lesson\d+\.html$|play\.html$/i.test(location.pathname)) return;
  var RE = /\b(Lesson|Le\u00e7on)(\s+)(\d+)\b/, seen = new WeakMap();
  function fix(n) {
    var v = n.nodeValue; if (!v || seen.get(n) === v) return;
    var t = v.replace(RE, function (a, w, s, d) { return w + s + nw(parseInt(d, 10)); });
    seen.set(n, t); if (t !== v) n.nodeValue = t; 
  }
  function walk(root) { try { var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), x; while ((x = tw.nextNode())) fix(x); } catch (e) { } }
  var pn = parseInt(q.get("n") || (location.pathname.match(/lesson(\d+)\.html/) || [])[1] || "0", 10);
  function title() { if (pn) document.title = document.title.replace(RE, function (a, w, s, d) { return w + s + nw(parseInt(d, 10)); }); }
  function start() {
    title(); walk(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (x) { if (x.type === "characterData") fix(x.target); else x.addedNodes.forEach(function (a) { if (a.nodeType === 1) walk(a); else if (a.nodeType === 3) fix(a); }); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
