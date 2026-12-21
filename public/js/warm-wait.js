/* SayBon: whenever a recording is being graded, show a warm little heartbeat so nobody thinks the page is frozen. */
(function () {
  if (window.__sbWarm) return; window.__sbWarm = 1;
  var n = 0, el = null, t0 = 0, hideT = 0;
  function css() {
    if (document.getElementById('sbw-css')) return;
    var s = document.createElement('style'); s.id = 'sbw-css';
    s.textContent =
      '.sbw{position:fixed;left:50%;top:50%;z-index:2147482500;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:10px;padding:34px 46px 26px;pointer-events:none;color:#f8dc9c;font:300 .9rem Nunito,system-ui,sans-serif;letter-spacing:.06em;background:radial-gradient(closest-side,rgba(12,16,28,.88) 55%,rgba(12,16,28,0));opacity:0;animation:sbwin .6s ease forwards}.sbw.off{animation:sbwout .4s ease forwards}' +
      '@keyframes sbwin{to{opacity:1}}@keyframes sbwout{from{opacity:1}to{opacity:0}}' +
      '.sbw i{width:46px;height:46px;border-radius:50%;border:1.5px solid rgba(240,195,106,.22);border-top-color:#f0c36a;animation:sbwspin 1.1s linear infinite}@keyframes sbwspin{to{transform:rotate(360deg)}}' +
      '.sbw span{text-align:center;max-width:290px;line-height:1.35;transition:opacity .25s}' +
      '@media (prefers-reduced-motion:reduce){.sbw i{animation:none}}';
    (document.head || document.documentElement).appendChild(s);
  }
  function show() {
    if (el) { clearTimeout(hideT); el.classList.remove('off'); return; }
    if (document.querySelector('.pd-th')) return;           /* the drill has its own, placed on its card */
    css(); var d = document.createElement('div'); d.className = 'sbw'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<i></i><span></span>';
    var tx = d.querySelector('span'), ph = ['Hold on, we are listening to what you said', 'Evaluating your pronunciation\u2026', 'Almost there\u2026'], pi = 0; tx.textContent = ph[0];
    d._iv = setInterval(function () { pi = Math.min(ph.length - 1, pi + 1); tx.style.opacity = 0; setTimeout(function () { tx.textContent = ph[pi]; tx.style.opacity = ''; }, 250); }, 2300);
    (document.body || document.documentElement).appendChild(d); el = d; t0 = Date.now();
  }
  function hide() {
    if (!el) return;
    var left = Math.max(0, 1500 - (Date.now() - t0));
    clearTimeout(hideT);
    hideT = setTimeout(function () { if (n > 0 || !el) return; var e = el; el = null; clearInterval(e._iv); e.classList.add('off'); setTimeout(function () { try { e.remove(); } catch (x) { } }, 400); }, left);
  }
  var F = window.fetch; if (!F) return;
  window.fetch = function (input) {
    var u = ''; try { u = typeof input === 'string' ? input : (input && input.url) || ''; } catch (e) { }
    if (u.indexOf('assessPronunciation') < 0) return F.apply(this, arguments);
    n++; try { show(); } catch (e) { }
    var done = function () { n = Math.max(0, n - 1); if (!n) try { hide(); } catch (e) { } };
    var p = F.apply(this, arguments);
    p.then(done, done);
    return p;
  };
})();
