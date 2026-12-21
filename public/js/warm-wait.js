/* SayBon: whenever a recording is being graded, show a warm little heartbeat so nobody thinks the page is frozen. */
(function () {
  if (window.__sbWarm) return; window.__sbWarm = 1;
  var n = 0, el = null, t0 = 0, hideT = 0;
  function css() {
    if (document.getElementById('sbw-css')) return;
    var s = document.createElement('style'); s.id = 'sbw-css';
    s.textContent =
      '.sbw{position:fixed;left:50%;top:50%;z-index:2147482500;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:10px;padding:34px 46px 26px;pointer-events:none;color:#f8dc9c;font:300 .95rem Nunito,system-ui,sans-serif;letter-spacing:.1em;background:radial-gradient(closest-side,rgba(12,16,28,.88) 55%,rgba(12,16,28,0));opacity:0;animation:sbwin .6s ease forwards}.sbw.off{animation:sbwout .4s ease forwards}' +
      '@keyframes sbwin{to{opacity:1}}@keyframes sbwout{from{opacity:1}to{opacity:0}}' +
      '.sbw .rg{position:absolute;left:50%;top:0;width:0;height:0}.sbw .rg b{position:absolute;left:-60px;top:-30px;width:120px;height:120px;border-radius:50%;border:1.5px solid rgba(255,190,150,.55);opacity:0;animation:sbwrg 2.4s ease-out infinite}.sbw .rg b:nth-child(2){animation-delay:.8s}.sbw .rg b:nth-child(3){animation-delay:1.6s}' +
      '@keyframes sbwrg{0%{transform:scale(.3);opacity:.7}100%{transform:scale(1.5);opacity:0}}' +
      '.sbw svg{width:54px;height:54px;fill:#ff9f8a;filter:drop-shadow(0 0 14px rgba(255,150,120,.75));animation:sbwbeat 1.15s ease-in-out infinite;position:relative}' +
      '@keyframes sbwbeat{0%,100%{transform:scale(1)}18%{transform:scale(1.2)}34%{transform:scale(.97)}50%{transform:scale(1.12)}70%{transform:scale(1)}}' +
      '.sbw .sp{position:absolute;left:50%;top:0;width:150px;height:90px;margin-left:-75px}.sbw .sp i{position:absolute;bottom:20px;width:5px;height:5px;border-radius:50%;background:#ffd98a;box-shadow:0 0 8px 2px rgba(255,217,138,.8);opacity:0;animation:sbwsp 2.4s ease-in infinite}' +
      '@keyframes sbwsp{0%{transform:translateY(0) scale(.4);opacity:0}25%{opacity:.95}100%{transform:translateY(-70px) scale(1);opacity:0}}' +
      '@media (prefers-reduced-motion:reduce){.sbw svg,.sbw .rg b,.sbw .sp i{animation:none}.sbw .rg b{opacity:.3}}';
    (document.head || document.documentElement).appendChild(s);
  }
  function show() {
    if (el) { clearTimeout(hideT); el.classList.remove('off'); return; }
    if (document.querySelector('.pd-th')) return;           /* the drill has its own, placed on its card */
    css(); var d = document.createElement('div'); d.className = 'sbw'; d.setAttribute('aria-hidden', 'true');
    var sp = ''; for (var i = 0; i < 7; i++) sp += '<i style="left:' + (18 + i * 10) + '%;animation-delay:' + (i * .31) + 's;animation-duration:' + (2.1 + (i % 3) * .5) + 's"></i>';
    d.innerHTML = '<div class="rg"><b></b><b></b><b></b></div><svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><div class="sp">' + sp + '</div><span>Mm-hmm\u2026</span>';
    (document.body || document.documentElement).appendChild(d); el = d; t0 = Date.now();
  }
  function hide() {
    if (!el) return;
    var left = Math.max(0, 1100 - (Date.now() - t0));
    clearTimeout(hideT);
    hideT = setTimeout(function () { if (n > 0 || !el) return; var e = el; el = null; e.classList.add('off'); setTimeout(function () { try { e.remove(); } catch (x) { } }, 400); }, left);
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
