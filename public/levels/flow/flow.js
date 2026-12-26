/* SayBon - the new lesson format, one shared player, built INSIDE the approved lesson design
   (the park/Paris scene, the glass card, the phrase name, "1 repeat 2 answer 3 start", the mic circle, Skip).
   Intro (theme music under it) -> per phrase: Repeat, Answer, Start, score card -> scenario -> trophy.
   The recorder opens by itself on the learner's turn; every phrase is really scored; Skip works at every step.
   A lesson only supplies data: SBFlow.run({ id, title, level, lessonNo, intro, goal, phrases:[{id,fr,en,refQ,refA}], scenario:{turns:[...]}, progress, back }) */
(function () {
  if (window.SBFlow) return;
  var V = '?v=2', PASS = 55, TRIES = 3, OKS = ['ok_1', 'ok_2', 'ok_3', 'ok_4', 'ok_5', 'ok_6'];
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
      '.fl-ck{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;max-width:340px;margin-top:6px}.fl-ck div{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(32,12,2,.5);border:1px solid rgba(255,230,190,.22);font:500 .66rem/1.25 Poppins,system-ui,sans-serif;color:rgba(255,255,255,.55);text-align:left;transition:all .5s}' +
      '.fl-ck div.on{color:#fff;border-color:rgba(246,200,95,.7)}.fl-ck u{flex:none;width:16px;height:16px;border-radius:5px;border:1.6px solid rgba(255,255,255,.4);position:relative;text-decoration:none}.fl-ck div.on u{background:#f6c85f;border-color:#f6c85f}.fl-ck div.on u:after{content:"";position:absolute;left:4.5px;top:1px;width:4px;height:8px;border:solid #3a1600;border-width:0 2px 2px 0;transform:rotate(45deg)}' +
      '.pc-sub{font:300 .62rem/1.3 Poppins,system-ui,sans-serif;letter-spacing:.1em;color:rgba(255,255,255,.7);margin-top:4px}';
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
        iv = setInterval(function () { if (dead) return stop(); var now = Date.now(); if (level > .12) { heard = true; lastLoud = now; } if (now - t0 >= maxMs) stop(); else if (heard && now - lastLoud > 850 && now - t0 > 1300) stop(); }, 80);
      });
    }
    function ready() { return new Promise(function (resolve) { var t0 = Date.now(); (function w() { if (window.SBPScore || Date.now() - t0 > 3000) resolve(); else setTimeout(w, 120); })(); }); }
    function score(blob, ref) {
      if (!blob) return Promise.resolve({ quiet: true });
      return ready().then(function () { return window.SBPScore ? window.SBPScore.score(blob, ref) : { err: true }; }).then(function (r) { return (r && typeof r.score === 'number') ? { score: Math.round(r.score) } : (r && r.quiet ? { quiet: true } : { err: true }); }).catch(function () { return { err: true }; });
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

    /* ---- one phrase: three parts ---- */
    async function pair(P) { var t0 = Date.now(); await play(P.id + '_q', 1); if (skip) return 0; await wait(300); await play(P.id + '_a', 1); return (Date.now() - t0) / 1000; }
    async function part1(P, first) {
      steps(1); say('Listen, then say both with me!');
      if (first) await play('rep_intro'); if (skip) return;
      for (var i = 0; i < 3; i++) {
        if (i === 1) await play('again'); else if (i === 2) await play('last'); if (skip) return;
        var d = await pair(P); if (skip) return;
        if (stEl) stEl.textContent = 'Say both with me'; recLive = true; await wait(Math.max(4000, d * 1700 + 1500)); recLive = false; if (stEl) stEl.textContent = ''; if (skip) return;
        await warm(true); await warm(false); if (skip) return;
        if (i < 2) { await praise(); if (skip) return; }
      }
      await praise();
    }
    async function part2(P, first) {
      steps(2); say('Your turn: say it back!'); var best = null, real = false, k = 0, sil = 0, mode = 'intro';
      while (k < TRIES && !dead && !skip) {
        if (mode === 'intro' && first) await play('p2_intro'); else if (mode === 'retry') { await play('listen_again'); await play(P.id + '_q', 1); await play(P.id + '_a', 1); await play('try_again'); } if (skip) break;
        await play(P.id + '_q', 1); if (skip) break;
        var rec = await record(3800); if (skip) break; await warm(true); var s = await score(rec.blob, P.refA); await warm(false); if (skip) break;
        if (s.quiet || (s.err && !rec.heard)) { sil++; await play(sil % 2 ? 'sorry' : 'louder'); mode = 'silent'; continue; }
        if (!s.err) { real = true; if (best === null || s.score > best) best = s.score; }
        if (s.err || s.score >= PASS) { await praise(); break; }
        if (k === TRIES - 1) await play('move_on'); k++; mode = 'retry';
      }
      return { best: best, real: real };
    }
    async function part3(P, first) {
      steps(3); say('Now you start!'); var best = null, real = false, k = 0, sil = 0;
      while (k < TRIES && !dead && !skip) {
        await play(first && k === 0 ? 'p3_intro' : 'p3_again'); if (skip) break;
        await countdown(); if (skip) break;
        var rec = await record(4200); if (skip) break; await warm(true); var s = await score(rec.blob, P.refQ); await warm(false); if (skip) break;
        if (s.quiet || (s.err && !rec.heard)) { sil++; await play(sil % 2 ? 'sorry' : 'louder'); continue; }
        if (!s.err) { real = true; if (best === null || s.score > best) best = s.score; }
        if (s.err || s.score >= PASS || k === TRIES - 1) { await play(P.id + '_a', 1); if (!skip) await (s.err || s.score >= PASS ? praise() : play('move_on')); break; }
        k++;
      }
      return { best: best, real: real };
    }
    /* the score card, in the approved look: seen for every phrase before moving on */
    function card(P, a, b, isLast) {
      return new Promise(function (resolve) {
        var vals = [a, b].filter(function (x) { return x && typeof x.best === 'number'; }).map(function (x) { return x.best; });
        var pc = vals.length ? Math.round(vals.reduce(function (x, y) { return x + y; }, 0) / vals.length) : null;
        results[P.id] = pc; var n = pc === null ? 0 : (pc >= 85 ? 3 : (pc >= 68 ? 2 : (pc >= 42 ? 1 : 0))), hh = '';
        var msg = pc === null ? 'Not scored<small>Nothing to score yet \u2014 try it again</small>' : pc >= 85 ? 'Excellent !<small>You sounded just like me!</small>' : pc >= 68 ? 'Tr\u00e8s bien !<small>Very good \u2014 well done!</small>' : pc >= 42 ? 'Bien !<small>Good try \u2014 keep going</small>' : 'Encore une fois !<small>Listen again and copy the sound</small>';
        for (var q2 = 0; q2 < 3; q2++) hh += '<span' + (q2 < n ? '' : ' class="off"') + ' style="animation-delay:' + (q2 * .18) + 's">\u2605</span>';
        function f(x) { return x && typeof x.best === 'number' ? x.best + '%' : '\u2013'; }
        steps(0); say(P.fr + ' \u00b7 ' + P.en); if (kp) { kp.classList.add('scored'); var mm = $('.pc-mid', kp); if (mm) mm.style.display = 'none'; } setSpk(false);
        resEl.innerHTML = '<div class="pc-fb" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;width:100%"><div class="pc-stars" style="display:flex;justify-content:center;gap:12px;font-size:2.1rem;line-height:1;margin:0">' + hh + '</div>' + (pc !== null ? '<div style="font-family:Nunito,system-ui,sans-serif;font-size:3rem;font-weight:300;line-height:1.05;margin:6px 0 2px;letter-spacing:.02em">' + pc + '<span style="font-size:1.4rem;opacity:.7">%</span></div>' : '') + '<div class="pc-msg" style="text-align:center;margin:0">' + msg + '</div><div class="pc-sub">Answer ' + f(a) + ' \u00b7 Start ' + f(b) + '</div></div><div class="pc-acts" style="display:flex;justify-content:center;align-items:center;gap:14px;margin-top:10px"><button type="button" class="pc-rb pc-redo" aria-label="Try again">' + I.redo + '</button><button type="button" class="pc-go pc-next">' + (isLast ? 'Conversation' : 'Next') + ' ' + I.next + '</button></div>';
        var s0 = sc(); if (s0 && s0.cheer) s0.cheer();
        function done(v) { skipHook = null; resolve(v); }
        $('.pc-redo', resEl).onclick = function () { done('again'); }; $('.pc-next', resEl).onclick = function () { done('next'); }; skipHook = function () { done('next'); };
      });
    }
    async function phrase(P, idx) {
      var first = idx === 0, again = false;
      while (!dead) {
        drillPanel(P.fr, 'Listen, then say both with me!', ''); skip = false; steps(0);
        if (!again) await play('open_' + (idx + 1), 1); skip = false;
        await part1(P, first && !again); skip = false;
        var a = await part2(P, first && !again); skip = false;
        var b = await part3(P, first && !again); skip = false; recLive = false;
        var r = await card(P, a, b, idx === L.phrases.length - 1); skip = false;
        if (r === 'next') return; again = true;
      }
    }
    /* scenario: replaces any separate conversation step */
    async function scenario() {
      drillPanel('Conversation', 'In a shop', ''); steps(0); skip = false;
      await play('sc_brief', 1); skip = false; var sc2 = [], i, T = L.scenario.turns;
      for (i = 0; i < T.length && !dead; i++) {
        var P = L.phrases.filter(function (x) { return x.id === T[i]; })[0]; skip = false;
        say('You say: ' + P.fr + ' ?'); await wait(700); if (skip) { sc2.push(null); continue; }
        var rec = await record(4200); if (skip) { sc2.push(null); continue; } await warm(true); var s = await score(rec.blob, P.refQ); await warm(false);
        if (s.quiet || (s.err && !rec.heard)) { await play('sorry'); i--; continue; }
        sc2.push(s.err ? null : s.score); await play(P.id + '_a', 1);
      }
      skip = false; await play('sc_end', 1); skip = false; return sc2;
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
    function trophy(sc2) {
      var all = L.phrases.map(function (p) { return results[p.id]; }).concat(sc2).filter(function (x) { return typeof x === 'number'; }), avg = all.length ? Math.round(all.reduce(function (x, y) { return x + y; }, 0) / all.length) : null;
      var p = swap('<div class="pc-top"><div class="pc-hn">Lesson complete</div></div><div class="pc-mid"><div class="pc-fin">Bravo !<small>' + (avg === null ? 'You finished ' + L.cardTitle : 'Lesson score: ' + avg + '%') + ' \u2014 well done</small></div></div><div class="pc-bot"><button type="button" class="pc-go pc-back">Back to lessons</button><button type="button" class="pc-redo-l" style="display:block;width:100%;max-width:300px;margin:10px auto 0;padding:14px 20px;border-radius:999px;font:600 1rem Poppins,system-ui,sans-serif;cursor:pointer;border:1.5px solid rgba(255,214,140,.7);background:transparent;color:#ffd68c;">Retake</button></div>');
      $('.pc-skip', cardEl).style.display = 'none';
      $('.pc-back', p).onclick = function () { location.href = L.back || './'; }; $('.pc-redo-l', p).onclick = function () { location.reload(); };
      var s0 = sc(); if (s0) { s0.cheer(); s0.calm(); s0.micState(''); }
      saveProgress(); try { localStorage.setItem('sbflow_' + L.id, JSON.stringify({ avg: avg, at: Date.now() })); } catch (e) { }
    }
    /* intro, with the SayBon theme under the teacher's voice */
    async function intro() {
      var p = swap('<div class="pc-top"><div class="pc-hn">Welcome</div><div class="pc-hi">Listen first, then we begin</div></div><div class="pc-mid"><div class="pc-s1 pc-dl"><button type="button" class="pc-teach pc-spk" aria-label="Teacher" style="width:96px;height:96px">' + I.mic + '</button><div class="fl-ck"><div><u></u><span>' + L.goal + '</span></div><div><u></u><span>' + L.phrases.length + ' phrases to learn</span></div><div><u></u><span>Question and answer, as a pair</span></div><div><u></u><span>Copy my sound exactly</span></div></div></div></div><div class="pc-bot"><div class="pc-st"></div></div>');
      spk = $('.pc-spk', p); kp = p; hiEl = null; hpEl = null; stEl = $('.pc-st', p); cv = null; g = null;
      var a = new Audio(url('intro', 1)); cur = a; setSpk(true); var tm = [], boxes = [].slice.call(p.querySelectorAll('.fl-ck div'));
      await new Promise(function (resolve) {
        var done = false; function fin() { if (done) return; done = true; tm.forEach(clearTimeout); setSpk(false); resolve(); } waiters.push(fin);
        a.addEventListener('ended', fin); a.addEventListener('error', fin);
        a.addEventListener('loadedmetadata', function () { var d = Math.max(12, a.duration - 8); boxes.forEach(function (b, i) { tm.push(setTimeout(function () { b.classList.add('on'); }, 3000 + d * i / 4 * 1000)); }); });
        var pp = a.play(); if (pp && pp.catch) pp.catch(fin);
      });
      skip = false;
    }
    async function go() {
      requestAnimationFrame(loop); await intro(); if (dead) return;
      for (var i = 0; i < L.phrases.length && !dead; i++) await phrase(L.phrases[i], i);
      var s2 = await scenario(); trophy(s2);
    }
    /* start: one tap opens sound and microphone */
    ensureCard();
    var gate = swap('<div class="pc-top"><div class="pc-hn">' + L.title + '</div><div class="pc-hi">Headphones work best</div></div><div class="pc-mid"><div class="pc-s1"><button type="button" class="pc-go pc-begin">Begin ' + I.next + '</button><div class="pc-hint" style="display:block;margin-top:10px">The microphone opens by itself on your turn</div></div></div><div class="pc-bot"><div class="pc-st"></div></div>');
    var beginB = $('.pc-begin', gate);
    beginB.onclick = function () {
      beginB.disabled = true; $('.pc-st', gate).textContent = 'Opening the microphone\u2026';
      var ask = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ? navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }) : Promise.reject();
      ask.then(function (s) {
        stream = s; try { var AC = window.AudioContext || window.webkitAudioContext; actx = new AC(); if (actx.state === 'suspended') actx.resume(); var src = actx.createMediaStreamSource(s); an = actx.createAnalyser(); an.fftSize = 64; adata = new Uint8Array(an.frequencyBinCount); src.connect(an); } catch (e) { an = null; }
        if (!window.SBPScore) { var ps = document.createElement('script'); ps.src = '/levels/scene-petits/pscore.js?v=2'; document.head.appendChild(ps); }
        go();
      }).catch(function () { beginB.disabled = false; $('.pc-st', gate).textContent = 'Microphone blocked \u2014 allow it, then press again'; });
    };
  }
  window.SBFlow = { run: run };
})();
