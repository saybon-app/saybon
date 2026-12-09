/* SayBon bug reporter: quietly tells the server when something breaks for a visitor. Never shows anything to the visitor. */
(function () {
  if (window.__sbBug) return; window.__sbBug = 1;
  var API = "https://saybonapp-server.onrender.com", sent = 0, seen = {};
  var NOISE = /ResizeObserver|Script error\.?$|chrome-extension|moz-extension|safari-extension|Non-Error promise rejection|AbortError|The operation was aborted|Load failed$|cancelled|NetworkError when attempting to fetch/i;
  function dev() { var u = navigator.userAgent || ""; return /Mobi|Android|iPhone/i.test(u) ? "phone" : "computer"; }
  function send(msg, stack, src) {
    try {
      msg = String(msg || "").slice(0, 300); stack = String(stack || "").slice(0, 1200);
      if (!msg || NOISE.test(msg) || NOISE.test(stack) || NOISE.test(String(src || ""))) return;
      var k = msg + "|" + String(src || ""); if (seen[k] || sent >= 5) return; seen[k] = 1; sent++;
      var body = JSON.stringify({ message: msg, stack: stack, source: String(src || "").slice(0, 200), page: location.pathname.slice(0, 160), device: dev(), browser: (navigator.userAgent || "").slice(0, 160) });
      if (navigator.sendBeacon) { try { if (navigator.sendBeacon(API + "/api/bugs/report", new Blob([body], { type: "text/plain" }))) return; } catch (e) {} }
      fetch(API + "/api/bugs/report", { method: "POST", headers: { "Content-Type": "text/plain" }, body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  window.addEventListener("error", function (e) { if (e && e.message) send(e.message, e.error && e.error.stack, e.filename + ":" + e.lineno); }, true);
  window.addEventListener("unhandledrejection", function (e) { var r = e && e.reason; send(r && r.message ? r.message : r, r && r.stack, "promise"); });
})();
