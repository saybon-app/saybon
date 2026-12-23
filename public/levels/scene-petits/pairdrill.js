/* SayBon - Les Petits lesson 1: the greeting drill in three steps.
   1. Repeat after me: the teacher says the question and its answer as one pair, the child says both. Not scored.
   2. Answer me: the teacher says the greeting, the child says it back. Scored quietly, up to 3 tries.
   3. Your turn to start: a countdown, the child greets, the teacher answers. Scored quietly, up to 3 tries.
   The word's score is the average of steps 2 and 3. No score is shown until the end of step 3.
   SBPairDrill.run({word, kp, spk, st, res, cv, sc, I, T, musicOff, musicOn, isDead, set, get, next, restart}) */
(function () {
  if (window.SBPairDrill) return;
  var B = (window.__sbAB || '/assets/audio/lp/') + 'pd/', V = '?v=9', PASS = 50, TRIES = 3;
  var W = { bonjour: { ref: 'Bonjour', end: 'end_bonjour' }, salut: { ref: 'Salut', end: 'end_salut' }, aurevoir: { ref: 'Au revoir', end: 'end_aurevoir', last: true } };
  W.bonjour.names = { open: 'intro', p2: 'p2_intro', p3: 'p3_intro' }; W.bonjour.refA = W.bonjour.refQ = 'Bonjour'; W.salut.refA = W.salut.refQ = 'Salut'; W.aurevoir.refA = W.aurevoir.refQ = 'Au revoir';
  var OKS = ['ok_1', 'ok_2', 'ok_3', 'ok_4'];
  function u(n) { return B + n + '.mp3' + V; }

  function css() {
    if (document.getElementById('pd-css')) return;
    var s = document.createElement('style'); s.id = 'pd-css';
    s.textContent =
      '.pd-s{display:inline-block;margin:0 7px;opacity:.42;font-weight:300;letter-spacing:.04em;transition:opacity .4s,color .4s}.pd-s.on{opacity:1;color:#f0c36a}' +
      '.pd-th{padding:34px 46px 26px;background:radial-gradient(closest-side,rgba(12,16,28,.88) 55%,rgba(12,16,28,0));position:fixed;z-index:2147482000;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none;color:#f8dc9c;font-weight:300;opacity:0;animation:pdthin .6s ease forwards}.pd-th.off{animation:pdthout .4s ease forwards}' +
      '@keyframes pdthin{to{opacity:1}}@keyframes pdthout{from{opacity:1}to{opacity:0}}' +
      '.pd-rg{position:absolute;left:50%;top:0;width:0;height:0}.pd-rg b{position:absolute;left:-60px;top:-30px;width:120px;height:120px;border-radius:50%;border:1.5px solid rgba(255,190,150,.55);opacity:0;animation:pdrg 2.4s ease-out infinite}.pd-rg b:nth-child(2){animation-delay:.8s}.pd-rg b:nth-child(3){animation-delay:1.6s}' +
      '@keyframes pdrg{0%{transform:scale(.3);opacity:.7}100%{transform:scale(1.5);opacity:0}}' +
      '.pd-ht{width:54px;height:54px;fill:#ff9f8a;filter:drop-shadow(0 0 14px rgba(255,150,120,.75));animation:pdbeat 1.15s ease-in-out infinite;position:relative}' +
      '@keyframes pdbeat{0%,100%{transform:scale(1)}18%{transform:scale(1.2)}34%{transform:scale(.97)}50%{transform:scale(1.12)}70%{transform:scale(1)}}' +
      '.pd-sp{position:absolute;left:50%;top:0;width:150px;height:90px;margin-left:-75px;overflow:visible}.pd-sp i{position:absolute;bottom:20px;width:5px;height:5px;border-radius:50%;background:#ffd98a;box-shadow:0 0 8px 2px rgba(255,217,138,.8);opacity:0;animation:pdsp 2.4s ease-in infinite}' +
      '@keyframes pdsp{0%{transform:translateY(0) scale(.4);opacity:0}25%{opacity:.95}100%{transform:translateY(-70px) scale(1);opacity:0}}' +
      '.pd-spin{width:46px;height:46px;border-radius:50%;border:1.5px solid rgba(240,195,106,.22);border-top-color:#f0c36a;animation:pdspin 1.1s linear infinite}@keyframes pdspin{to{transform:rotate(360deg)}}' +
      '.pd-tx{font-size:.9rem;letter-spacing:.06em;opacity:.85;position:relative;text-align:center;max-width:290px;line-height:1.35;transition:opacity .25s}' +
      '.pd-cd{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vmin;background:rgba(7,10,18,.5);-webkit-backdrop-filter:blur(18px) saturate(1.15);backdrop-filter:blur(18px) saturate(1.15);opacity:0;transition:opacity .38s;font-family:Nunito,system-ui,sans-serif;color:#fff}' +
      '.pd-cd.on{opacity:1}' +
      '.pd-cl{font-weight:300;font-size:min(5.2vmin,1.35rem);letter-spacing:.32em;text-transform:uppercase;opacity:.75}' +
      '.pd-cn{position:relative;width:min(52vmin,320px);height:min(52vmin,320px);display:flex;align-items:center;justify-content:center}' +
      '.pd-cn svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}' +
      '.pd-cn circle{fill:none;stroke-linecap:round}.pd-r0{stroke:rgba(255,255,255,.14);stroke-width:.8}' +
      '.pd-r1{stroke:#f0c36a;stroke-width:1.6;stroke-dasharray:289;stroke-dashoffset:289;filter:drop-shadow(0 0 3px rgba(240,195,106,.7));animation:pdring 1s linear forwards}' +
      '@keyframes pdring{to{stroke-dashoffset:0}}' +
      '.pd-cn b{font-weight:200;font-size:min(34vmin,210px);line-height:1;color:#f8dc9c;text-shadow:0 0 30px rgba(240,195,106,.55);transform:scale(.6);opacity:0}' +
      '.pd-cn b.pop{animation:pdpop 1s cubic-bezier(.2,.8,.2,1) forwards}' +
      '@keyframes pdpop{0%{transform:scale(.55);opacity:0}25%{transform:scale(1.04);opacity:1}80%{transform:scale(1);opacity:1}100%{transform:scale(.92);opacity:.25}}';
    document.head.appendChild(s);
  }

  function run(o) {
    var D = W[o.word] || (window.SBPD_WORDS || {})[o.word]; if (!D) return;
    /* names of the lines for this word: lesson 1's bonjour keeps its original names */
    var N = D.names || { open: 'open_' + o.word, p2: 'p2_intro_' + o.word, p3: 'p3_intro_' + o.word };
    var LNO = o.lesson || 1;
    css();
    var kp = o.kp, spk = o.spk, st = o.st, res = o.res, cv = o.cv, g = cv.getContext('2d');
    var hi = kp.querySelector('.pc-hi'), hp = kp.querySelector('.pc-hp');
    var stream = null, actx = null, an = null, adata = null, cur = null, gaps = [], recLive = false, lastRec = false, level = 0, peak = 0, bars = [];
    for (var q = 0; q < 56; q++) bars.push(0);
    function dead() { return o.isDead(); }
    function sc() { try { return o.sc(); } catch (e) { return null; } }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function steps(n) { if (hp) hp.innerHTML = ['Repeat', 'Answer', 'Start'].map(function (t, i) { return '<span class="pd-s' + (i + 1 === n ? ' on' : '') + '">' + (i + 1) + ' \u00b7 ' + t + '</span>'; }).join(''); }
    function say(t) { if (hi) hi.textContent = t; }

    /* ---------- the little wave ---------- */
    function loop() {
      if (dead()) return; requestAnimationFrame(loop);
      var live = recLive;
      if (!live && gaps.length && cur && !cur.paused) { var ct = cur.currentTime; for (var i = 0; i < gaps.length; i++) if (ct >= gaps[i][0] && ct <= gaps[i][1]) { live = true; break; } }
      var v = 0;
      if (an && live) { an.getByteFrequencyData(adata); var sm = 0; for (var k = 0; k < adata.length; k++) sm += adata[k]; v = Math.min(1, (sm / adata.length) / 55); if (v > peak) peak = v; }
      level = v; bars.push(v); bars.shift();
      g.clearRect(0, 0, 560, 88);
      for (var j = 0; j < bars.length; j++) { var h = 3 + bars[j] * 70, x = j * 10 + 3; g.fillStyle = 'rgba(255,214,140,' + (.35 + .65 * bars[j]) + ')'; var y = 44 - h / 2; g.beginPath(); if (g.roundRect) g.roundRect(x, y, 5, h, 2.5); else g.rect(x, y, 5, h); g.fill(); }
      if (live !== lastRec) { lastRec = live; kp.classList.toggle('is-rec', live); var s = sc(); if (s) s.micState(live ? 'rec' : ''); }
    }

    /* ---------- sound helpers ---------- */
    function spkOn(on) { spk.classList.toggle('on', on); var s = sc(); if (s) { if (on) s.listen(); else s.calm(); } }
    function hint(on) { var slot = kp.querySelector('.pc-hslot'); if (!slot) return; var x = kp.querySelector('.pc-hint'); if (on && !x) { x = document.createElement('div'); x.className = 'pc-hint'; x.textContent = 'Tap to hear the teacher'; slot.appendChild(x); } if (!on && x) x.remove(); }
    function play(url, trackGaps) {
      return new Promise(function (resolve) {
        if (dead()) { resolve(); return; }
        var a = new Audio(); a.preload = 'auto'; a.src = url; cur = a; gaps = trackGaps || []; o.set('media', a); spkOn(true);
        var done = false;
        function fin() { if (done) return; done = true; spkOn(false); hint(false); gaps = []; resolve(); }
        a.addEventListener('ended', fin);
        a.addEventListener('error', function () { setTimeout(fin, 250); });
        var p = a.play();
        if (p && p.catch) p.catch(function () {
          hint(true);
          var kick = function () { document.removeEventListener('pointerdown', kick, true); hint(false); if (!dead() && !done) { var q2 = a.play(); if (q2 && q2.catch) q2.catch(fin); } };
          document.addEventListener('pointerdown', kick, true);
        });
      });
    }
    function beep(f) {
      try { if (!actx) return; var os = actx.createOscillator(), gn = actx.createGain(); os.type = 'sine'; os.frequency.value = f; gn.gain.setValueAtTime(0, actx.currentTime); gn.gain.linearRampToValueAtTime(.16, actx.currentTime + .02); gn.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .3); os.connect(gn); gn.connect(actx.destination); os.start(); os.stop(actx.currentTime + .32); } catch (e) { }
    }

    /* ---------- the child's turn: record, then score quietly ---------- */
    function record(maxMs) {
      return new Promise(function (resolve) {
        if (!stream || !window.MediaRecorder) { resolve({ blob: null }); return; }
        var ch = [], r, t0 = Date.now(), lastLoud = 0, heard = false, stopping = false, iv;
        try { r = new MediaRecorder(stream); } catch (e) { resolve({ blob: null }); return; }
        r.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
        r.onstop = function () { clearInterval(iv); recLive = false; resolve({ heard: heard, blob: ch.length ? new Blob(ch, { type: r.mimeType || 'audio/webm' }) : null }); };
        function stop() { if (stopping) return; stopping = true; setTimeout(function () { try { if (r.state !== 'inactive') r.stop(); } catch (e) { } }, 280); }
        peak = 0; recLive = true; r.start();
        iv = setInterval(function () {
          if (dead()) { stop(); return; }
          var now = Date.now();
          if (level > .12) { heard = true; lastLoud = now; }
          if (now - t0 >= maxMs) stop();
          else if (heard && now - lastLoud > 850 && now - t0 > 1300) stop();
        }, 80);
      });
    }
    function ready() { return new Promise(function (resolve) { var t0 = Date.now(); (function w() { if (window.SBPScore || Date.now() - t0 > 3000) resolve(); else setTimeout(w, 120); })(); }); }
    function score(blob, ref) {
      if (!blob) return Promise.resolve({ quiet: true });
      return ready().then(function () { return window.SBPScore ? window.SBPScore.score(blob, ref || D.ref) : { err: true }; }).then(function (r) {
        if (r && typeof r.score === 'number') return { score: window.SBPScore.kid ? window.SBPScore.kid(r.score) : r.score, raw: r.score };
        return { err: true };
      }).catch(function () { return { err: true }; });
    }
    /* err = the scoring service did not answer: never punish the child for that */
    function judge(s) {
      if (s.err) return { ok: true, quiet: false, k: null };
      if (s.quiet || s.raw < 12) return { ok: false, quiet: true, k: 0 };
      return { ok: s.score >= PASS, quiet: false, k: s.score };
    }
    function praise() { var n = (window.__pdN = (window.__pdN || 0) + 1) - 1; var s = sc(); if (s && s.cheer) s.cheer(); return play(u(OKS[n % OKS.length])); }

    /* ---------- step 2: answer me ---------- */
    function isSilent(s, j, rec) { return !!(j.quiet || (s.err && !rec.heard)); }
    async function step2() {
      steps(2); say('Your turn: say it back!');
      var best = null, real = false, errs = 0, k = 0, mode = 'intro', sil = 0;
      while (k < TRIES && !dead()) {
        if (mode === 'intro') await play(u(N.p2));
        else if (mode === 'retry') { await play(u('listen_again')); await play(u(o.word + '_q')); await play(u(o.word + '_a')); await play(u('try_again')); }
        if (dead()) return null;
        await play(u(o.word + '_q'));
        st.textContent = 'Say it back!';
        var rec = await record(3600); st.textContent = ''; warm(true);
        var s = await score(rec.blob, D.refA), j = judge(s); await warm(false); if (dead()) return null;
        if (isSilent(s, j, rec)) { sil++; await play(u(sil % 2 ? 'sorry' : 'louder')); mode = 'silent'; continue; }   /* nothing heard: never counted, never skipped */
        if (s.err) errs++; else real = true;
        if (j.k !== null && (best === null || j.k > best)) best = j.k;
        if (j.ok) { await praise(); break; }
        if (k === TRIES - 1) await play(u('move_on'));
        k++; mode = 'retry';
      }
      return { best: best, real: real, errs: errs };
    }

    /* ---------- step 3: you start ---------- */
    function countdown() {
      return new Promise(function (resolve) {
        var d = document.createElement('div'); d.className = 'pd-cd';
        d.innerHTML = '<div class="pd-cl">Get ready</div><div class="pd-cn"><svg viewBox="0 0 100 100"><circle class="pd-r0" cx="50" cy="50" r="46"/><circle class="pd-r1" cx="50" cy="50" r="46"/></svg><b></b></div>';
        document.body.appendChild(d);
        var b = d.querySelector('b'), ring = d.querySelector('.pd-r1'), n = 3;
        requestAnimationFrame(function () { d.classList.add('on'); });
        function tick() {
          if (dead()) { d.remove(); resolve(); return; }
          if (n === 0) { d.classList.remove('on'); setTimeout(function () { d.remove(); resolve(); }, 400); return; }
          b.textContent = n; b.classList.remove('pop'); ring.style.animation = 'none'; void b.offsetWidth; b.classList.add('pop'); ring.style.animation = '';
          beep(n === 1 ? 880 : 660); n--; setTimeout(tick, 1000);
        }
        setTimeout(tick, 380);
      });
    }
    async function step3() {
      steps(3); say('Now you start!');
      var best = null, real = false, errs = 0, k = 0, mode = 'intro', sil = 0;
      while (k < TRIES && !dead()) {
        if (mode === 'intro') await play(u(N.p3)); else await play(u('p3_again'));
        if (dead()) return null;
        await countdown(); if (dead()) return null;
        await play(u('go'));
        st.textContent = D.say3 || 'Greet me!';
        var rec = await record(4200); st.textContent = ''; warm(true);
        var s = await score(rec.blob, D.refQ), j = judge(s); await warm(false); if (dead()) return null;
        if (isSilent(s, j, rec)) { sil++; await play(u(sil % 2 ? 'sorry' : 'louder')); mode = 'silent'; continue; }   /* nothing heard: say sorry and ask again */
        if (s.err) errs++; else real = true;
        if (j.k !== null && (best === null || j.k > best)) best = j.k;
        if (j.ok || k === TRIES - 1) {
          await play(u(o.word + '_a'));                 /* the teacher answers before any score is shown */
          await play(u(j.ok ? D.end : 'move_on'));
          break;
        }
        k++; mode = 'retry';
      }
      return { best: best, real: real, errs: errs };
    }

    /* ---------- the end: one score for the word ---------- */
    function finish(a, b) {
      if (dead()) return;
      o.musicOn(); spk.classList.remove('on'); kp.classList.remove('is-rec'); var s0 = sc(); if (s0) { s0.calm(); s0.micState(''); }
      try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { }
      st.textContent = ''; kp.classList.add('scored');
      var vals = [a && a.best, b && b.best].filter(function (x) { return typeof x === 'number'; });
      var anyReal = !!((a && a.real) || (b && b.real)), anyErr = !!((a && a.errs) || (b && b.errs));
      var pk = 'psP:' + LNO, sk = 'psK:' + LNO;
      function store(n, pc) {
        try { var po = JSON.parse(localStorage.getItem(sk) || '{}') || {}; po[o.partNum] = n; localStorage.setItem(sk, JSON.stringify(po)); window.__kScores = po; } catch (e) { }
        try {
          var pq = JSON.parse(localStorage.getItem(pk) || '{}') || {};
          if (pc === null) { delete pq[o.word]; if (window.__kPct) delete window.__kPct[o.word]; } else { pq[o.word] = pc; window.__kPct = window.__kPct || {}; window.__kPct[o.word] = pc; }
          localStorage.setItem(pk, JSON.stringify(pq));
        } catch (e) { }
      }
      if (!anyReal && !anyErr) {            /* nothing was heard in either step */
        store(0, null);
        res.innerHTML = '<div class="pc-fb" data-sbq="1" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;width:100%;padding:0 18px;box-sizing:border-box"><div class="pc-msg" style="text-align:center;margin:0">Je ne t\u2019entends pas<small style="display:block;max-width:300px;margin:6px auto 0">I couldn\u2019t hear you. Turn the volume up or use headphones, then try again.</small></div></div><div class="pc-acts" style="display:flex;justify-content:center;align-items:center;gap:14px;margin-top:16px"><button type="button" class="pc-rb pc-redo" aria-label="Try again">' + o.I.redo + '</button><button type="button" class="pc-go pc-next">Next ' + o.I.next + '</button></div>';
        res.querySelector('.pc-redo').onclick = function () { o.restart(); };
        res.querySelector('.pc-next').onclick = nxt; return;
      }
      var pc = vals.length ? Math.round(vals.reduce(function (x, y) { return x + y; }, 0) / vals.length) : null;
      var n = pc === null ? 2 : (pc >= 85 ? 3 : (pc >= 68 ? 2 : (pc >= 42 ? 1 : 0))), hh = '';
      for (var q2 = 0; q2 < 3; q2++) hh += '<span' + (q2 < n ? '' : ' class="off"') + ' style="animation-delay:' + (q2 * .18) + 's">\u2605</span>';
      var msg = pc === null ? 'Bravo !<small>You said it with me \u2014 super!</small>' : (pc >= 85 ? 'Excellent !<small>You sounded just like me!</small>' : (pc >= 68 ? 'Tr\u00e8s bien !<small>Very good \u2014 well done!</small>' : (pc >= 42 ? 'Bien !<small>Good try \u2014 keep going</small>' : 'Encore une fois !<small>Listen again and copy the sound</small>')));
      store(n, pc);
      res.innerHTML = '<div class="pc-fb" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;width:100%"><div class="pc-stars" style="display:flex;justify-content:center;gap:12px;font-size:2.1rem;line-height:1;margin:0">' + hh + '</div>' + (pc !== null ? '<div style="font-family:Nunito,system-ui,sans-serif;font-size:3rem;font-weight:300;line-height:1.05;margin:6px 0 2px;letter-spacing:.02em">' + pc + '<span style="font-size:1.4rem;opacity:.7">%</span></div>' : '') + '<div class="pc-msg" style="text-align:center;margin:0">' + msg + '</div></div><div class="pc-acts" style="display:flex;justify-content:center;margin-top:10px"><button type="button" class="pc-go pc-next">Next ' + o.I.next + '</button></div>';
      res.querySelector('.pc-next').onclick = nxt;
      if (sc() && sc().cheer) sc().cheer();
      if (!D.last) o.T(nxt, 4500);
    }

    var nxt = function () { if (D.last) { try { Array.prototype.forEach.call(document.querySelectorAll('.pc'), function (n) { n.style.display = 'none'; }); var s0 = sc(); if (s0) { s0.calm(); s0.micState(''); } } catch (e) { } } o.next(); };
    /* ---------- the warm pause: the teacher is taking in what she heard ---------- */
    var warmEl = null, warmT = 0;
    function warm(on) {
      if (on) {
        if (warmEl) return Promise.resolve();
        var r = kp.getBoundingClientRect(), d = document.createElement('div'); d.className = 'pd-th';
        d.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height * .5) + 'px';
        d.innerHTML = '<div class="pd-spin"></div><span class="pd-tx"></span>';
        var tx = d.querySelector('.pd-tx'), ph = ['Hold on, we are listening to what you said', 'Evaluating your pronunciation\u2026', 'Almost there\u2026'], pi = 0; tx.textContent = ph[0];
        d._iv = setInterval(function () { pi = Math.min(ph.length - 1, pi + 1); tx.style.opacity = 0; setTimeout(function () { tx.textContent = ph[pi]; tx.style.opacity = ''; }, 250); }, 2300);
        try { cv.style.transition = 'opacity .3s'; cv.style.opacity = '.1'; } catch (x) { } document.body.appendChild(d); warmEl = d; warmT = Date.now(); spkOn(false);
        return Promise.resolve();
      }
      var left = Math.max(0, 1500 - (Date.now() - warmT));
      return new Promise(function (res) { setTimeout(function () { if (warmEl) { try { cv.style.opacity = ''; } catch (x) { } var e = warmEl; warmEl = null; clearInterval(e._iv); e.classList.add('off'); setTimeout(function () { try { e.remove(); } catch (x) { } }, 400); } res(); }, warmEl ? left : 0); });
    }
    function wait(sec) { return new Promise(function (r) { setTimeout(r, sec * 1000); }); }
    async function pair() { var t0 = Date.now(); await play(u(o.word + '_q')); if (dead()) return 0; await wait(.3); await play(u(o.word + '_a')); return (Date.now() - t0) / 1000; }
    /*SBPIECES*/
    async function piecesRound() {
      var P = D.pieces || {}, parts = [['q', 'question'], ['a', 'answer']];
      for (var pi = 0; pi < parts.length; pi++) {
        var key = parts[pi][0], n = P[key] || 0; if (!n) continue;
        for (var k = 1; k <= n; k++) {
          say('This one is long, so we take it in pieces. Piece ' + k + ' of ' + n + ' of the ' + parts[pi][1] + ': listen, then say it.');
          var t0 = Date.now(); await play(u(o.word + '_' + key + '_p' + k)); if (dead()) return;
          var d0 = (Date.now() - t0) / 1000;
          recLive = true; await wait(Math.max(2.5, d0 * 1.7 + 1)); recLive = false; if (dead()) return;
          await wait(.3);
        }
      }
      say('Now the whole thing, together.');
    }
    async function rounds() {
      await play(u('rep_intro')); if (dead()) return;
      try { if (D.pieces && (D.pieces.q || D.pieces.a)) { await piecesRound(); if (dead()) return; } } catch (e) { }
      var after = [['rp_1', 'again'], ['rp_2', 'last'], ['rp_3']];
      for (var i = 0; i < 3; i++) {
        var d = await pair(); if (dead()) return;
        recLive = true; await wait(Math.max(4, d * 1.7 + 1.5)); recLive = false; if (dead()) return; await warm(true); await warm(false); if (dead()) return;
        await wait(.25);
        for (var k = 0; k < after[i].length; k++) { await play(u(after[i][k])); if (dead()) return; }
      }
    }

    /* ---------- go ---------- */
    /*SBPREVIEW*/
    async function previewRound() {
      var A = window.__AD; if (!A || !A.NEW) return;
      var ids = [2, 3, 4].map(function (k) { return A.NEW[LNO + '-' + k]; });
      if (!ids[0] || ids[0] !== o.word) return;
      for (var i = 0; i < ids.length; i++) {
        var w = (window.SBPD_WORDS || {})[ids[i]]; if (!w) return;
        say('By the end of this lesson you will have this conversation. Just listen. ' + (i + 1) + ' of ' + ids.length + ': ' + (w.qEn || ''));
        await play(u(ids[i] + '_q')); if (dead()) return; await wait(.3);
        await play(u(ids[i] + '_a')); if (dead()) return; await wait(.5);
      }
    }
    async function start() {
      o.musicOff(); requestAnimationFrame(loop);
      steps(1); say('Listen, then say both with me!');
      try { await previewRound(); if (dead()) return; steps(1); say('Listen, then say both with me!'); } catch (e) { }
      await play(u(N.open));
      if (dead()) return;
      await rounds(); if (dead()) return;
      var a = await step2(); if (dead()) return;
      var b = await step3(); if (dead()) return;
      finish(a, b);
    }

    if (!window.SBPScore) { try { var ps = document.createElement('script'); ps.src = '/levels/scene-petits/pscore.js?v=2'; document.head.appendChild(ps); } catch (e) { } }
    var ask = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ? navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }) : Promise.reject();
    ask.then(function (s2) {
      if (dead()) { s2.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s2; o.set('stream', s2);
      try {
        var AC = window.AudioContext || window.webkitAudioContext; actx = o.get('actx') || new AC(); o.set('actx', actx); if (actx.state === 'suspended') actx.resume();
        var src = actx.createMediaStreamSource(s2); an = actx.createAnalyser(); an.fftSize = 64; adata = new Uint8Array(an.frequencyBinCount); src.connect(an);
      } catch (e) { an = null; }
      start();
    }).catch(function () { st.textContent = 'Microphone blocked \u2014 allow it, then reload'; });
    spk.onclick = function () { if (cur && cur.paused && !cur.ended) { var q3 = cur.play(); if (q3 && q3.catch) q3.catch(function () { }); } };
  }

  window.SBPairDrill = { run: run };
})();
