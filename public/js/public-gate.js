/* Public landing pages (ads send people here, signed in or not). Same warm-up and bug reporter as auth-gate.js,
   but the page is never hidden and nobody is sent to the login page. */
(function () {
  try {
    var t = Number(sessionStorage.getItem("sb_warm") || 0), n = Date.now();
    if (!t || n - t > 240000) {
      sessionStorage.setItem("sb_warm", String(n));
      fetch("https://saybonapp-server.onrender.com/api/activity/ping", { mode: "no-cors", keepalive: true }).catch(function () {});
    }
  } catch (e) {}
})();
;(function(){try{var s=document.createElement("script");s.src="/js/bug-reporter.js?v=1";s.async=true;(document.head||document.documentElement).appendChild(s)}catch(e){}})();
