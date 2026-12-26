/* SayBon - the new lesson format, one shared player, built INSIDE the approved lesson design
   (the park/Paris scene, the glass card, the phrase name, "1 repeat 2 answer 3 start", the mic circle, Skip).
   Intro (theme music under it) -> per phrase: Repeat, Answer, Start, score card -> scenario -> trophy.
   The recorder opens by itself on the learner's turn; every phrase is really scored; Skip works at every step.
   A lesson only supplies data: SBFlow.run({ id, title, level, lessonNo, intro, goal, phrases:[{id,fr,en,refQ,refA}], scenario:{turns:[...]}, progress, back }) */
(function () {
  if (window.SBFlow) return;
  var V = '?v=11', PASS = 60, LOW = 45, TRIES = 3, OKS = ['ok_1', 'ok_2', 'ok_3', 'ok_4', 'ok_5', 'ok_6'];
  var I = {
    mic: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="10.5" y="2.5" width="11" height="17" rx="5.5" fill="currentColor" stroke="none"/><path d="M11.6 7.2h8.8M11 10.4h10M11 13.6h10M11.6 16.6h8.8" stroke="rgba(40,14,0,.55)" stroke-width="1.15"/><path d="M6.6 14v1.2a9.4 9.4 0 0 0 18.8 0V14"/><path d="M16 24.6v3.4M11.2 28.4h9.6"/></svg>',
    redo: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M26 16a10 10 0 1 1-3.4-7.5"/><path d="M26 6v6h-6"/></svg>',
    next: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16h18M18 9l7 7-7 7"/></svg>'
  };
  function css() {
    if (document.getElementById('fl-css')) return;
    var s = document.createElement('style'); s.id = 'fl-css';
    s.textContent =
      '.pd-s{display:inline-block;margin:0 7px;opacity:.42;font-weight:300;letter-spacing:.04em;transition:opacity .4s,color .4s}.pd-s.on{opacity:1;color:#f0c36a}' +
      '.pd-th{padding:34px 46px 26px;background:radial-gradient(closest-side,rgba(12,16,28,.88) 55%,rgba(12,16,28,0));position:fixed;z-index:2147482000;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none;color:#f8dc9c;font-weight:300;opacity:0;animation:pdthin .6s ease forwards}.pd-th.off{animation:pdthout .4s ease forwards}' +
      '@keyframes pdthin{to{opacity:1}}@keyframes pdthout{from{opacity:1}to{opacity:0}}' +
      '.pd-spin{width:46px;height:46px;border-radius:50%;border:1.5px solid rgba(240,195,106,.22);border-top-color:#f0c36a;animation:pdspin 1.1s linear infinite}@keyframes pdspin{to{transform:rotate(360deg)}}' +
      '.pd-tx{font-size:.9rem;letter-spacing:.06em;opacity:.85;text-align:center;max-width:290px;line-height:1.35}' +
      '.pd-cd{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vmin;background:rgba(7,10,18,.5);-webkit-backdrop-filter:blur(18px) saturate(1.15);backdrop-filter:blur(18px) saturate(1.15);opacity:0;transition:opacity .38s;font-family:Nunito,system-ui,sans-serif;color:#fff}.pd-cd.on{opacity:1}' +
      '.pd-cl{font-weight:300;font-size:min(5.2vmin,1.35rem);letter-spacing:.32em;text-transform:uppercase;opacity:.75}' +
      '.pd-cn{position:relative;width:min(52vmin,320px);height:min(52vmin,320px);display:flex;align-items:center;justify-content:center}.pd-cn svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}.pd-cn circle{fill:none;stroke-linecap:round}.pd-r0{stroke:rgba(255,255,255,.14);stroke-width:.8}' +
      '.pd-r1{stroke:#f0c36a;stroke-width:1.6;stroke-dasharray:289;stroke-dashoffset:289;filter:drop-shadow(0 0 3px rgba(240,195,106,.7));animation:pdring 1s linear forwards}@keyframes pdring{to{stroke-dashoffset:0}}' +
      '.pd-cn b{font-weight:200;font-size:min(34vmin,210px);line-height:1;color:#f8dc9c;text-shadow:0 0 30px rgba(240,195,106,.55);transform:scale(.6);opacity:0}.pd-cn b.pop{animation:pdpop 1s cubic-bezier(.2,.8,.2,1) forwards}' +
      '@keyframes pdpop{0%{transform:scale(.55);opacity:0}25%{transform:scale(1.04);opacity:1}80%{transform:scale(1);opacity:1}100%{transform:scale(.92);opacity:.25}}' +
      '.fl-pg{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;max-width:330px;margin-top:4px}.fl-pg div{padding:8px 10px;border-radius:12px;background:rgba(32,12,2,.42);border:1px solid rgba(255,230,190,.2);text-align:center;opacity:0;transform:translateY(8px);transition:all .6s}' +
      '.fl-pg div.on{opacity:1;transform:none;border-color:rgba(246,200,95,.7)}.fl-pg b{display:block;font:600 .8rem/1.2 Poppins,system-ui,sans-serif;color:#fff;letter-spacing:.04em}.fl-pg small{display:block;font:400 .6rem/1.2 Poppins,system-ui,sans-serif;color:rgba(255,255,255,.65);margin-top:2px}' +
      '.fl-bn{min-height:30px;margin-top:8px;font:500 .72rem/1.3 Poppins,system-ui,sans-serif;letter-spacing:.06em;color:#f8dc9c;text-align:center;opacity:0;transition:opacity .6s}.fl-bn.on{opacity:1}' +
      '.pc-sub{font:300 .62rem/1.3 Poppins,system-ui,sans-serif;letter-spacing:.1em;color:rgba(255,255,255,.7);margin-top:4px}' +
      '.fl-tr{display:flex;flex-direction:column;align-items:center;gap:8px}.fl-tr{--th:clamp(76px,15.5vh,116px)}.fl-trw{position:relative;height:var(--th);aspect-ratio:900/822}.fl-trs{position:absolute;left:50%;top:73.5%;transform:translate(-50%,-50%);font-family:Nunito,system-ui,sans-serif;font-weight:900;font-size:calc(var(--th)*.15);line-height:1;color:#fff6dc;letter-spacing:.03em;text-shadow:0 1px 2px rgba(70,0,25,.7);animation:fltrs 1.3s ease .5s both}@keyframes fltrs{from{opacity:0}to{opacity:1}}.fl-tr img{height:100%;width:auto;filter:drop-shadow(0 6px 18px rgba(246,200,95,.45));animation:fltr 1.1s cubic-bezier(.2,.9,.25,1.2) both}@keyframes fltr{0%{opacity:0;transform:translateY(14px) scale(.7)}100%{opacity:1;transform:none}}.fl-tr .pc-fin small strong{font:800 1rem Nunito,system-ui,sans-serif;color:#ffd68c;letter-spacing:.02em}' +
      '.fl-chs{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-width:440px}.fl-chs span{display:flex;flex-direction:column;align-items:center;min-width:62px;padding:5px 9px;border-radius:12px;background:rgba(32,12,2,.42);border:1px solid rgba(255,230,190,.22)}.fl-chs em{font:600 .56rem/1.1 Nunito,system-ui,sans-serif;font-style:normal;letter-spacing:.06em;color:rgba(255,255,255,.7);white-space:nowrap}.fl-chs b{font:800 .86rem/1.2 Nunito,system-ui,sans-serif;color:#ffd68c}@media(max-height:700px){.fl-chs{display:none}}' +
      '.fl-nt{position:relative;width:100%;height:78px;margin-top:10px}.fl-note{position:absolute;top:0;left:50%;transform:translate(-50%,10px);width:min(520px,calc(100vw - 64px));box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:12px 20px 12px 14px;border-radius:20px;background:linear-gradient(100deg,rgba(40,16,4,.62),rgba(40,16,4,.4));border:1px solid rgba(246,200,95,.5);box-shadow:0 8px 26px rgba(0,0,0,.28);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .6s ease,transform .6s ease;font-family:Nunito,system-ui,sans-serif}.fl-note.on{opacity:1;transform:translate(-50%,0)}' +
      '.fl-ic{flex:none;width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,#ffd68c,#f0a93c);color:#3a1a00;box-shadow:0 3px 12px rgba(240,169,60,.45)}.fl-ic svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}' +
      '.fl-tx{min-width:0;text-align:left}.fl-tx span{display:block;font:800 .62rem/1 Nunito,system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#ffd68c;margin-bottom:5px}.fl-tx p{margin:0;font:600 clamp(.98rem,3.8vw,1.2rem)/1.3 Nunito,system-ui,sans-serif;color:#fff}' +
      '.fl-hl{font-weight:900;color:#ffd68c;background:linear-gradient(transparent 60%,rgba(246,200,95,.34) 0);padding:0 3px;border-radius:3px}' +
      '.fl-stage{position:relative;width:min(440px,94%);height:100%;min-height:120px}.fl-mini{position:relative;overflow:visible;width:44px;height:44px;padding:0;display:block;margin:0 auto 4px}.fl-mini svg{width:34px!important;height:34px!important}.fl-mini::before,.fl-mini::after{width:64px!important;height:64px!important;margin:-32px 0 0 -32px!important}' +
      '.fl-sg{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;opacity:0;transform:translateY(12px);transition:opacity .75s ease,transform .75s ease;pointer-events:none}.fl-sg.on{opacity:1;transform:none}.fl-sg.out{opacity:0;transform:translateY(-12px)}' +
      '.fl-k{font:500 .6rem/1 Poppins,system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#f0c36a}' +
      '.fl-big{font:italic 600 clamp(1.15rem,4.6vw,1.5rem)/1.25 "Playfair Display",Georgia,serif;color:#fff;max-width:300px;text-shadow:0 2px 14px rgba(0,0,0,.35)}.fl-sub{font:300 .78rem/1.4 Poppins,system-ui,sans-serif;color:rgba(255,255,255,.75);letter-spacing:.04em}' +
      '.fl-pg div.on{animation:flpop .6s ease}@keyframes flpop{0%{transform:scale(.94)}60%{transform:scale(1.04)}100%{transform:none}}' +
      '.fl-pr{display:flex;flex-direction:column;align-items:center;gap:6px}.fl-bub{padding:9px 24px;border-radius:999px;background:rgba(32,12,2,.45);border:1px solid rgba(255,230,190,.3);font:600 1.05rem/1.2 Poppins,system-ui,sans-serif;color:#fff;letter-spacing:.04em;opacity:0;transform:translateY(8px);transition:all .6s}.fl-bub.on{opacity:1;transform:none;border-color:rgba(246,200,95,.75)}.fl-pl{font:300 1.2rem/1 Poppins,sans-serif;color:#f0c36a;opacity:0;transition:opacity .6s}.fl-pl.on{opacity:1}' +
      '.fl-wd{display:flex;flex-direction:column;gap:7px}.fl-wd span{font:600 1.15rem/1.1 Poppins,system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#fff;opacity:0;transform:translateY(8px);transition:all .6s}.fl-wd span.on{opacity:1;transform:none}' +
      '.fl-wv{display:flex;gap:5px;align-items:center;height:30px}.fl-wv i{display:block;width:4px;height:8px;border-radius:2px;background:#f0c36a;animation:flwv 1.1s ease-in-out infinite}.fl-wv i:nth-child(2){animation-delay:.15s}.fl-wv i:nth-child(3){animation-delay:.3s}.fl-wv i:nth-child(4){animation-delay:.45s}.fl-wv i:nth-child(5){animation-delay:.6s}@keyframes flwv{0%,100%{height:8px;opacity:.6}50%{height:28px;opacity:1}}' +
      '.fl-sc{display:flex;flex-direction:column;align-items:center;gap:10px}.fl-ring{position:relative;width:118px;height:118px}.fl-ring svg{position:absolute;inset:0;transform:rotate(-90deg)}.fl-ring circle{fill:none;stroke-linecap:round}.fl-ring .a{stroke:rgba(255,255,255,.16);stroke-width:3}.fl-ring .b{stroke:#f0c36a;stroke-width:4;stroke-dasharray:289;stroke-dashoffset:289;transition:stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1);filter:drop-shadow(0 0 4px rgba(240,195,106,.55))}' +
      '.fl-ring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:300 2.5rem/1 Nunito,system-ui,sans-serif;color:#fff}.fl-ring b small{font-size:1rem;opacity:.65;margin:6px 0 0 2px}' +
      '.fl-msg{font:italic 600 1.3rem/1.2 "Playfair Display",Georgia,serif;color:#f8dc9c;text-align:center}.fl-act{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:6px}';
    document.head.appendChild(s);
  }
  function $(s, r) { return (r || document).querySelector(s); }

  function run(L) {
    css();
    var root = $('#lsRoot'), cardEl = null, panel = null, kp = null, spk = null, cv = null, g = null, stEl = null, resEl = null, hiEl = null, hpEl = null;
    var stream = null, actx = null, an = null, adata = null, cur = null, level = 0, recLive = false, lastRec = false, bars = [], waiters = [], skip = false, dead = false, lastOk = '', results = {}, warmEl = null, warmT = 0, base = '/assets/audio/flow/';
    for (var q = 0; q < 56; q++) bars.push(0);
    function sc() { return window.__psScene || null; }
    function url(n, lesson) { return base + (lesson ? L.id + '/' : 'common/') + n + '.mp3' + V; }
    function wake() { waiters.splice(0).forEach(function (f) { f(); }); }
    function doSkip() { skip = true; if (cur) { try { cur.pause(); } catch (e) { } } wake(); }

    /* ---- the card, exactly as the lesson scene draws it ---- */
    function ensureCard() {
      root.innerHTML = '<div class="pc"><div class="pc-h"><div class="pc-lv">' + L.level + ' &middot; Lesson ' + L.lessonNo + '</div><h2 class="pc-t">' + L.cardTitle + '</h2><i class="pc-ln"></i></div><div class="pc-b"></div><button type="button" class="pc-skip" aria-label="Skip"><span>Skip</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l6 6-6 6M13 6l6 6-6 6"/></svg></button></div>';
      cardEl = root.firstChild; $('.pc-skip', cardEl).addEventListener('click', function () { if (skipHook) skipHook(); else doSkip(); });
    }
    var skipHook = null;
    function swap(html) {
      var b = $('.pc-b', cardEl), old = [].slice.call(b.children), p = document.createElement('div');
      p.className = 'pc-pn ' + (old.length ? 'in' : 'first'); p.innerHTML = html; b.appendChild(p);
      old.forEach(function (o) { o.classList.add('out'); setTimeout(function () { if (o.parentNode) o.remove(); }, 900); });
      setTimeout(function () { [].slice.call(b.children).forEach(function (n) { if (n !== p && n.classList.contains('out') && n.parentNode) n.remove(); }); }, 1000);
      void p.offsetWidth; p.classList.remove('in', 'first'); p.classList.add('pc-pr'); return p;
    }
    function drillPanel(hn, hi, hp) {
      kp = swap('<div class="pc-top"><div class="pc-hn">' + hn + '</div><div class="pc-hi">' + hi + '</div><div class="pc-hp">' + (hp || '') + '</div></div><div class="pc-mid"><div class="pc-s1 pc-dl"><button type="button" class="pc-teach pc-spk" aria-label="Teacher">' + I.mic + '</button><div class="pc-hslot"></div><canvas class="pc-wv" width="560" height="88"></canvas></div></div><div class="pc-bot"><div class="pc-st"></div><div class="pc-res"></div></div>');
      spk = $('.pc-spk', kp); cv = $('.pc-wv', kp); g = cv.getContext('2d'); stEl = $('.pc-st', kp); resEl = $('.pc-res', kp); hiEl = $('.pc-hi', kp); hpEl = $('.pc-hp', kp);
      spk.onclick = function () { if (cur && cur.paused && !cur.ended) { var q3 = cur.play(); if (q3 && q3.catch) q3.catch(function () { }); } };
    }
    function steps(n) { if (hpEl) hpEl.innerHTML = n ? ['Repeat', 'Answer', 'Start'].map(function (t, i) { return '<span class="pd-s' + (i + 1 === n ? ' on' : '') + '">' + (i + 1) + ' \u00b7 ' + t + '</span>'; }).join('') : ''; }
    function say(t) { if (hiEl) hiEl.textContent = t; }

    /* ---- the little wave + scene reactions ---- */
    function loop() {
      if (dead) return; requestAnimationFrame(loop);
      var v = 0; if (an && recLive) { an.getByteFrequencyData(adata); var sm = 0; for (var k = 0; k < adata.length; k++) sm += adata[k]; v = Math.min(1, (sm / adata.length) / 55); }
      level = v; bars.push(v); bars.shift();
      if (g) { g.clearRect(0, 0, 560, 88); for (var j = 0; j < bars.length; j++) { var h = 3 + bars[j] * 70, x = j * 10 + 3; g.fillStyle = 'rgba(255,214,140,' + (.35 + .65 * bars[j]) + ')'; var y = 44 - h / 2; g.beginPath(); if (g.roundRect) g.roundRect(x, y, 5, h, 2.5); else g.rect(x, y, 5, h); g.fill(); } }
      if (recLive !== lastRec) { lastRec = recLive; if (kp) kp.classList.toggle('is-rec', recLive); var s = sc(); if (s) s.micState(recLive ? 'rec' : ''); }
    }
    function setSpk(on) { if (spk) spk.classList.toggle('on', !!on); var s = sc(); if (s) { if (on) s.listen(); else s.calm(); } }

    function wait(ms) { return new Promise(function (r) { if (skip) return r(); var t = setTimeout(r, ms); waiters.push(function () { clearTimeout(t); r(); }); }); }
    function play(n, lesson) {
      return new Promise(function (resolve) {
        if (skip || dead) return resolve();
        var a = new Audio(); a.preload = 'auto'; a.src = url(n, lesson); cur = a; var done = false; setSpk(true);
        function fin() { if (done) return; done = true; setSpk(false); resolve(); }
        a.addEventListener('ended', fin); a.addEventListener('error', function () { setTimeout(fin, 200); });
        waiters.push(fin); var p = a.play(); if (p && p.catch) p.catch(function () { setTimeout(fin, 200); });
      });
    }
    /* the recorder opens by itself on the learner's turn */
    function record(maxMs) {
      return new Promise(function (resolve) {
        if (skip) return resolve({ blob: null, skipped: true });
        if (!stream || !window.MediaRecorder) return resolve({ blob: null });
        var ch = [], r, t0 = Date.now(), lastLoud = 0, heard = false, stopping = false, iv;
        try { r = new MediaRecorder(stream); } catch (e) { return resolve({ blob: null }); }
        r.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
        r.onstop = function () { clearInterval(iv); recLive = false; if (stEl) stEl.textContent = ''; resolve({ heard: heard, blob: ch.length && !skip ? new Blob(ch, { type: r.mimeType || 'audio/webm' }) : null, skipped: skip }); };
        function stop() { if (stopping) return; stopping = true; setTimeout(function () { try { if (r.state !== 'inactive') r.stop(); } catch (e) { } }, 280); }
        waiters.push(stop); recLive = true; r.start(); if (stEl) stEl.textContent = 'Your turn';
        iv = setInterval(function () { if (dead) return stop(); var now = Date.now(); if (level > .12) { heard = true; lastLoud = now; } if (now - t0 >= maxMs) stop(); else if (heard && now - lastLoud > 700 && now - t0 > 1100) stop(); }, 80);
      });
    }
    function ready() { return new Promise(function (resolve) { var t0 = Date.now(); (function w() { if (window.SBPScore || Date.now() - t0 > 3000) resolve(); else setTimeout(w, 120); })(); }); }
    function score(blob, ref) {
      if (!blob) return Promise.resolve({ quiet: true });
      return ready().then(function () { return window.SBPScore ? window.SBPScore.score(blob, ref) : { err: true }; }).then(function (r) { return (r && typeof r.score === 'number') ? { score: Math.round(100 * Math.pow(Math.max(0, Math.min(100, r.score)) / 100, .62)) } : (r && r.quiet ? { quiet: true } : { err: true }); }).catch(function () { return { err: true }; });
    }
    function warm(on) {
      if (on) {
        if (warmEl) return Promise.resolve();
        var r = kp ? kp.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: innerHeight / 2, height: 0 }, d = document.createElement('div'); d.className = 'pd-th';
        d.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height * .5) + 'px';
        d.innerHTML = '<div class="pd-spin"></div><span class="pd-tx"></span>';
        var tx = d.querySelector('.pd-tx'), ph = ['Hold on, we are listening to what you said', 'Evaluating your pronunciation\u2026', 'Almost there\u2026'], pi = 0; tx.textContent = ph[0];
        d._iv = setInterval(function () { pi = Math.min(ph.length - 1, pi + 1); tx.textContent = ph[pi]; }, 2300);
        try { cv.style.transition = 'opacity .3s'; cv.style.opacity = '.1'; } catch (x) { } document.body.appendChild(d); warmEl = d; warmT = Date.now(); setSpk(false); return Promise.resolve();
      }
      var left = Math.max(0, 1500 - (Date.now() - warmT));
      return new Promise(function (res) { setTimeout(function () { if (warmEl) { try { cv.style.opacity = ''; } catch (x) { } var e = warmEl; warmEl = null; clearInterval(e._iv); e.classList.add('off'); setTimeout(function () { try { e.remove(); } catch (x) { } }, 400); } res(); }, warmEl ? left : 0); });
    }
    function beep(f) { try { if (!actx) return; var os = actx.createOscillator(), gn = actx.createGain(); os.type = 'sine'; os.frequency.value = f; gn.gain.setValueAtTime(0, actx.currentTime); gn.gain.linearRampToValueAtTime(.16, actx.currentTime + .02); gn.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .3); os.connect(gn); gn.connect(actx.destination); os.start(); os.stop(actx.currentTime + .32); } catch (e) { } }
    function countdown() {
      return new Promise(function (resolve) {
        if (skip) return resolve();
        var d = document.createElement('div'); d.className = 'pd-cd';
        d.innerHTML = '<div class="pd-cl">Get ready</div><div class="pd-cn"><svg viewBox="0 0 100 100"><circle class="pd-r0" cx="50" cy="50" r="46"/><circle class="pd-r1" cx="50" cy="50" r="46"/></svg><b></b></div>';
        document.body.appendChild(d); var b = d.querySelector('b'), ring = d.querySelector('.pd-r1'), n = 3, t, closed = false;
        function fin() { if (closed) return; closed = true; clearTimeout(t); d.classList.remove('on'); setTimeout(function () { d.remove(); }, 400); resolve(); }
        waiters.push(fin); requestAnimationFrame(function () { d.classList.add('on'); });
        function pop(txt, f) { b.textContent = txt; b.classList.remove('pop'); ring.style.animation = 'none'; void b.offsetWidth; b.classList.add('pop'); ring.style.animation = ''; beep(f); }
        (function tick() { if (n === 0) { pop('Go!', 990); t = setTimeout(fin, 800); return; } pop(n, n === 1 ? 880 : 660); n--; t = setTimeout(tick, 1000); })();
      });
    }
    function praise() { var n; do { n = OKS[Math.floor(Math.random() * OKS.length)]; } while (n === lastOk); lastOk = n; var s = sc(); if (s && s.cheer) s.cheer(); return play(n); }

    /* ---- honest feedback: praise only when it was earned; coach when it was not ---- */
    var lastCo = '';
    function coach(sc, kind) {
      var set = sc < LOW ? ['dir_1', 'dir_2', 'dir_3', 'dir_4'] : ['enc_1', 'enc_2', 'enc_3'], n, t = 0;
      do { n = set[Math.floor(Math.random() * set.length)]; t++; } while (n === lastCo && t < 8); lastCo = n; return play(n);
    }
    function feedback(s) { if (!s || s.err) return Promise.resolve(); if (s.score >= PASS) return praise(); return coach(s.score); }
    function wc(t) { return String(t || '').split(/\s+/).filter(Boolean).length; }
    function turnMs(ref) { return Math.min(11000, 2500 + 450 * wc(ref)); }

    /* ---- one phrase: three parts ---- */
    async function pair(P) { var t0 = Date.now(); await play(P.id + '_q', 1); if (skip) return 0; await wait(300); await play(P.id + '_a', 1); return (Date.now() - t0) / 1000; }
    /* longer sentences are taught in small steps: each half twice, the whole sentence slowly, then at normal speed. The learner repeats after every step (not scored). */
    async function teach(P) {
      if (!P.teach || !P.teach.length) return;
      say('Listen, then repeat each part!');
      for (var i = 0; i < P.teach.length && !dead && !skip; i++) { var t = P.teach[i]; await play(P.id + '_' + t[0], 1); if (skip) return; await wait(250); await record(Math.round(t[1] * 800 + 1700)); if (skip) return; }
    }
    async function part1(P, first) {
      steps(1); say('Listen, then say both with me!');
      if (first) await play('rep_intro'); if (skip) return;
      await teach(P); if (skip) return; steps(1); say('Now both together: listen, then say both with me!');
      var best = null, max = 3;
      for (var i = 0; i < max && !dead && !skip; i++) {
        if (i === 3) await play('extra'); else if (i > 0) await play('again'); if (skip) return;
        var d = await pair(P); if (skip) return;
        var rec = await record(Math.round(d * 1250 + 900)); if (skip) return;
        if (!rec.blob) { if (!rec.heard) { await play('louder'); } continue; }
        await warm(true); var s = await score(rec.blob, P.refRep || (P.refQ + ' ' + P.refA)); await warm(false); if (skip) return;
        if (s.quiet) { await play('louder'); continue; }
        if (typeof s.score === 'number' && (best === null || s.score > best)) best = s.score;
        await feedback(s); if (skip) return;
        if (i === 2 && best !== null && best < PASS) max = 4;   /* one extra go for someone who has not got it yet */
      }
    }
    async function part2(P, first) {
      steps(2); say('Your turn: say it back!'); var best = null, real = false, k = 0, sil = 0, mode = 'intro', max = TRIES, struggled = false;
      while (k < max && !dead && !skip) {
        if (mode === 'intro' && first) await play('p2_intro'); else if (mode === 'retry') { await play(k >= TRIES ? 'extra' : 'listen_again'); await play(P.id + '_q', 1); await play(P.id + '_a', 1); await play('try_again'); } if (skip) break;
        await play(P.id + '_q', 1); if (skip) break;
        var rec = await record(turnMs(P.refA)); if (skip) break; await warm(true); var s = await score(rec.blob, P.refA); await warm(false); if (skip) break;
        if (s.quiet || (s.err && !rec.heard)) { sil++; await play(sil % 2 ? 'sorry' : 'louder'); mode = 'silent'; continue; }
        if (s.err) break;
        real = true; if (best === null || s.score > best) best = s.score;
        if (s.score >= PASS) { await praise(); break; }
        await coach(s.score); k++; mode = 'retry';
        if (k === TRIES) max = TRIES + 1;
        if (k >= max) struggled = true;
      }
      return { best: best, real: real, struggled: struggled };
    }
    async function part3(P, first) {
      steps(3); say('Now you start!'); var best = null, real = false, k = 0, sil = 0, max = TRIES, struggled = false;
      while (k < max && !dead && !skip) {
        await play(first && k === 0 ? 'p3_intro' : 'p3_again'); if (skip) break;
        await countdown(); if (skip) break;
        var rec = await record(turnMs(P.refQ)); if (skip) break; await warm(true); var s = await score(rec.blob, P.refQ); await warm(false); if (skip) break;
        if (s.quiet || (s.err && !rec.heard)) { sil++; await play(sil % 2 ? 'sorry' : 'louder'); continue; }
        if (!s.err) { real = true; if (best === null || s.score > best) best = s.score; }
        if (s.err || s.score >= PASS) { await play(P.id + '_a', 1); if (!skip && !s.err) await praise(); break; }
        k++; if (k === TRIES) max = TRIES + 1;
        if (k >= max) { await play(P.id + '_a', 1); struggled = true; break; }
        await coach(s.score);
      }
      return { best: best, real: real, struggled: struggled };
    }
    /* the score card, in the approved look: seen for every phrase before moving on */
    function card(P, a, b, isLast) {
      return new Promise(function (resolve) {
        var vals = [a, b].filter(function (x) { return x && typeof x.best === 'number'; }).map(function (x) { return x.best; });
        var pc = vals.length ? Math.round(vals.reduce(function (x, y) { return x + y; }, 0) / vals.length) : null;
        results[P.id] = pc;
        var msg = pc === null ? 'Not scored yet' : pc >= 85 ? 'Excellent !' : pc >= 68 ? 'Tr\u00e8s bien !' : pc >= 55 ? 'Bien !' : pc >= 40 ? 'Presque !' : 'Encore une fois';
        steps(0); say(P.fr + ' \u00b7 ' + P.en); if (kp) { kp.classList.add('scored'); var mm = $('.pc-mid', kp); if (mm) mm.style.display = 'none'; } setSpk(false);
        resEl.innerHTML = '<div class="fl-sc"><div class="fl-ring"><svg viewBox="0 0 100 100"><circle class="a" cx="50" cy="50" r="46"/><circle class="b" cx="50" cy="50" r="46"/></svg><b>' + (pc === null ? '\u2013' : pc + '<small>%</small>') + '</b></div><div class="fl-msg">' + msg + '</div></div><div class="fl-act"><button type="button" class="pc-rb pc-redo" aria-label="Try again">' + I.redo + '</button><button type="button" class="pc-go pc-next">Next ' + I.next + '</button></div>';
        var rg = $('.fl-ring .b', resEl); if (rg) setTimeout(function () { rg.style.strokeDashoffset = String(289 * (1 - (pc || 0) / 100)); }, 60);
        var s0 = sc(); if (s0 && s0.cheer && pc !== null && pc >= 55) s0.cheer();
        function done(v) { skipHook = null; resolve(v); }
        $('.pc-redo', resEl).onclick = function () { done('again'); }; $('.pc-next', resEl).onclick = function () { done('next'); }; skipHook = function () { done('next'); };
      });
    }
    async function phrase(P, idx) {
      var first = idx === 0, again = false;
      while (!dead) {
        saveState(idx);
        drillPanel(P.fr, 'Listen, then say both with me!', ''); skip = false; steps(0);
        if (!again) await play('open_' + (idx + 1), 1); skip = false;
        await part1(P, first && !again); skip = false;
        var a = await part2(P, first && !again); skip = false;
        var b = await part3(P, first && !again); skip = false; recLive = false;
        if (((a && a.struggled) || (b && b.struggled)) && !dead) { await play('move_on2'); skip = false; }
        var r = await card(P, a, b, idx === L.phrases.length - 1); skip = false;
        if (r === 'next') { saveState(idx + 1); return; } again = true;
      }
    }
    /* where the learner was, so a refresh puts them back (this browser) */
    function saveState(i) { try { localStorage.setItem('sbflow_st_' + L.id, JSON.stringify({ i: i, r: results })); } catch (e) { } }
    function loadState() { try { var o = JSON.parse(localStorage.getItem('sbflow_st_' + L.id) || 'null'); return o && typeof o.i === 'number' && o.i >= 0 ? o : null; } catch (e) { return null; } }
    function clearState() { try { localStorage.removeItem('sbflow_st_' + L.id); } catch (e) { } }
    /* the scenario scene you already built (SBScenario): the shopkeeper, the customer, the goodbye */
    function scenario() {
      return new Promise(function (resolve) {
        saveState(L.phrases.length);
        function runIt() {
          try { window.SBScenarioFlow.scenes[L.scenario.id] = L.scenario.scene; window.SBScenarioFlow.run(L.scenario.id, function (r) { resolve(r); }, { auto: true }); }
          catch (e) { resolve(null); }
        }
        if (window.SBScenarioFlow) return runIt();
        var q = document.createElement('script'); q.src = '/levels/flow/flow-scenario.js?v=5'; q.onload = runIt; q.onerror = function () { resolve(null); }; document.head.appendChild(q);
      });
    }
    function saveProgress() {
      if (!L.progress) return;
      try {
        import('/js/firebase-core.js').then(function (m) {
          var sent = false;
          m.onAuthStateChanged(m.auth, function (u) {
            if (sent || !u) return; sent = true;
            fetch('https://saybonapp-server.onrender.com/api/levelProgressComplete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uid: u.uid, level: L.progress.level, lesson: L.progress.lesson }) }).catch(function () { });
          });
        }).catch(function () { });
      } catch (e) { }
    }
    function trophy(sr) {
      var sc2 = sr && typeof sr.pct === 'number' ? [sr.pct] : [];
      var all = L.phrases.map(function (p) { return results[p.id]; }).concat(sc2).filter(function (x) { return typeof x === 'number'; }), avg = all.length ? Math.round(all.reduce(function (x, y) { return x + y; }, 0) / all.length) : null;
      var chs = L.phrases.map(function (x) { return [x.fr, results[x.id]]; }); if (sc2.length) chs.push(['Scene', sr.pct]);
      var chH = chs.map(function (c) { return '<span><em>' + c[0] + '</em><b>' + (typeof c[1] === 'number' ? c[1] + '%' : '\u2013') + '</b></span>'; }).join('');
      var p = swap('<div class="pc-top"><div class="pc-hn">Lesson complete</div></div><div class="pc-mid"><div class="fl-tr"><div class="fl-trw"><img src="/assets/placement-v3/p-trophy.webp?v=1" alt="">' + (avg === null ? '' : '<span class="fl-trs">' + avg + '%</span>') + '</div><div class="pc-fin">Bravo !<small>' + (avg === null ? 'You finished ' + L.cardTitle : 'Lesson score') + '</small></div></div></div><div class="pc-bot"><button type="button" class="pc-go pc-back">Back to lessons</button><button type="button" class="pc-redo-l" style="display:block;width:100%;max-width:300px;margin:10px auto 0;padding:14px 20px;border-radius:999px;font:600 1rem Poppins,system-ui,sans-serif;cursor:pointer;border:1.5px solid rgba(255,214,140,.7);background:transparent;color:#ffd68c;">Retake</button></div>');
      $('.pc-skip', cardEl).style.display = 'none';
      $('.pc-back', p).onclick = function () { location.href = L.back || './'; }; $('.pc-redo-l', p).onclick = function () { location.reload(); };
      var s0 = sc(); if (s0) { s0.cheer(); s0.calm(); s0.micState(''); }
      clearState(); saveProgress(); try { localStorage.setItem('sbflow_' + L.id, JSON.stringify({ avg: avg, at: Date.now() })); } catch (e) { }
    }
    /* intro, with the SayBon theme under the teacher's voice. What appears on screen follows what is being said. */
    async function intro() {
      var p = swap('<div class="pc-top"><div class="pc-hn">Welcome</div><div class="pc-hi">Listen first, then we begin</div></div><div class="pc-mid"><div class="pc-s1 pc-dl"><button type="button" class="pc-teach pc-spk" aria-label="Teacher">' + I.mic + '</button>' + ((L.introNotes && L.introNotes.length) ? '<div class="fl-nt"></div>' : '') + '</div></div><div class="pc-bot"><div class="pc-st"></div></div>');
      spk = $('.pc-spk', p); kp = p; hiEl = null; hpEl = null; stEl = $('.pc-st', p); cv = null; g = null;
      var a = new Audio(url('intro', 1)); cur = a; setSpk(true); var tm = [], box = $('.fl-nt', p) || document.createElement('div'), T = L.introText || '', last = null;
      function hide() { if (last) { var o = last; last = null; o.classList.remove('on'); setTimeout(function () { if (o.parentNode) o.remove(); }, 700); } }
      var IC = { music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>' };
      function show(n) { hide(); var d = document.createElement('div'); d.className = 'fl-note'; d.innerHTML = '<i class="fl-ic"><svg viewBox="0 0 24 24">' + (IC[n.icon] || IC.music) + '</svg></i><div class="fl-tx"><span>' + n.kicker + '</span><p>' + n.html + '</p></div>'; box.appendChild(d); last = d; void d.offsetWidth; d.classList.add('on'); }
      await new Promise(function (resolve) {
        var done = false; function fin() { if (done) return; done = true; tm.forEach(clearTimeout); hide(); setSpk(false); resolve(); } waiters.push(fin);
        a.addEventListener('ended', fin); a.addEventListener('error', fin);
        a.addEventListener('loadedmetadata', function () {
          var v0 = 2.8, v1 = Math.max(v0 + 6, a.duration - 9.0), n = Math.max(1, T.length);
          function at(word) { var k = word ? T.indexOf(word) : -1; return k < 0 ? null : (v0 + (k / n) * (v1 - v0)) * 1000 - 250; }
          (L.introNotes || []).forEach(function (nt) {
            var t = at(nt.at); if (t === null) return;
            tm.push(setTimeout(function () { show(nt); }, Math.max(0, t)));
            var u = at(nt.until); if (u !== null) tm.push(setTimeout(hide, Math.max(0, u)));
          });
        });
        var pp = a.play(); if (pp && pp.catch) pp.catch(fin);
      });
      skip = false;
    }
    async function go(resume) {
      requestAnimationFrame(loop);
      var st = resume ? loadState() : null, from = 0;
      if (st) { from = st.i; if (st.r) results = st.r; } else clearState();
      if (!st) await intro(); if (dead) return;
      var sr = null;
      if (from < L.phrases.length) { for (var i = from; i < L.phrases.length && !dead; i++) await phrase(L.phrases[i], i); }
      sr = await scenario(); trophy(sr);
    }
    /* start: one tap opens sound and microphone */
    ensureCard();
    var saved = loadState(), where = saved ? (saved.i >= L.phrases.length ? 'the conversation' : L.phrases[saved.i].fr) : '';
    var gate = swap('<div class="pc-top"><div class="pc-hn">' + L.title + '</div><div class="pc-hi">' + (saved ? 'Pick up where you stopped: ' + where : 'Headphones work best') + '</div></div><div class="pc-mid"><div class="pc-s1"><button type="button" class="pc-go pc-begin">' + (saved ? 'Continue' : 'Begin') + ' ' + I.next + '</button>' + (saved ? '<button type="button" class="pc-hint pc-fresh" style="display:block;margin:10px auto 0;background:none;border:0;cursor:pointer;text-decoration:underline">Start from the beginning</button>' : '<div class="pc-hint" style="display:block;margin-top:10px">The microphone opens by itself on your turn</div>') + '</div></div><div class="pc-bot"><div class="pc-st"></div></div>');
    var fresh = false, fb = $('.pc-fresh', gate); if (fb) fb.onclick = function () { fresh = true; beginB.click(); };
    var beginB = $('.pc-begin', gate);
    beginB.onclick = function () {
      beginB.disabled = true; $('.pc-st', gate).textContent = 'Opening the microphone\u2026';
      var ask = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ? navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }) : Promise.reject();
      ask.then(function (s) {
        stream = s; try { var AC = window.AudioContext || window.webkitAudioContext; actx = new AC(); if (actx.state === 'suspended') actx.resume(); var src = actx.createMediaStreamSource(s); an = actx.createAnalyser(); an.fftSize = 64; adata = new Uint8Array(an.frequencyBinCount); src.connect(an); } catch (e) { an = null; }
        if (!window.SBPScore) { var ps = document.createElement('script'); ps.src = '/levels/scene-petits/pscore.js?v=2'; document.head.appendChild(ps); }
        go(!fresh && !!saved);
      }).catch(function () { beginB.disabled = false; $('.pc-st', gate).textContent = 'Microphone blocked \u2014 allow it, then press again'; });
    };
  }
  window.SBFlow = { run: run };
})();
