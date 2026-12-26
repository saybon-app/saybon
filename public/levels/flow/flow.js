/* SayBon - the new lesson format, one shared player (adult voice).
   Intro (theme music under it) -> for each phrase: Repeat, Answer, Start, score card -> scenario -> trophy.
   The recorder opens by itself on the learner's turn; every phrase is really scored; Skip works at every step.
   A lesson only supplies data: SBFlow.run({ root, id, title, intro, phrases:[{id,fr,en,refQ,refA}], scenario:{brief,end,turns:[phraseId...]} }) */
(function () {
  if (window.SBFlow) return;
  var V = '?v=1', PASS = 55, TRIES = 3, OKS = ['ok_1', 'ok_2', 'ok_3', 'ok_4', 'ok_5', 'ok_6'];
  function $(s) { return document.querySelector(s); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }

  function run(L) {
    var base = '/assets/audio/flow/', stage = $('#fl-stage'), bar = $('#fl-bar'), skipB = $('#fl-skip'), cv = $('#fl-wave'), g = cv.getContext('2d');
    var stream = null, actx = null, an = null, adata = null, cur = null, level = 0, recLive = false, bars = [], waiters = [], skip = false, dead = false, okN = 0, lastOk = '', results = {};
    for (var q = 0; q < 56; q++) bars.push(0);
    function url(n, lesson) { return base + (lesson ? L.id + '/' : 'common/') + n + '.mp3' + V; }
    function wake() { var w = waiters.splice(0); w.forEach(function (f) { f(); }); }
    function doSkip() { skip = true; if (cur) { try { cur.pause(); } catch (e) { } } wake(); }
    skipB.onclick = doSkip;
    function wait(ms) { return new Promise(function (r) { if (skip) return r(); var t = setTimeout(function () { r(); }, ms); waiters.push(function () { clearTimeout(t); r(); }); }); }
    function play(n, lesson) {
      return new Promise(function (resolve) {
        if (skip || dead) return resolve();
        var a = new Audio(); a.preload = 'auto'; a.src = url(n, lesson); cur = a; var done = false; setSpk(true);
        function fin() { if (done) return; done = true; setSpk(false); resolve(); }
        a.addEventListener('ended', fin); a.addEventListener('error', function () { setTimeout(fin, 200); });
        waiters.push(fin); var p = a.play(); if (p && p.catch) p.catch(function () { setTimeout(fin, 200); });
      });
    }
    function setSpk(on) { stage.classList.toggle('speaking', !!on); }
    function title(t, s) { $('#fl-t').textContent = t; $('#fl-s').textContent = s || ''; }
    function chips(active) { bar.innerHTML = ['Intro'].concat(L.phrases.map(function (p) { return p.fr; })).concat(['Conversation']).map(function (t, i) { return '<i class="' + (i === active ? 'on' : (i < active ? 'done' : '')) + '">' + t + '</i>'; }).join(''); }
    function steps(n) { $('#fl-steps').innerHTML = n ? ['Repeat', 'Answer', 'Start'].map(function (t, i) { return '<span class="' + (i + 1 === n ? 'on' : '') + '">' + (i + 1) + ' · ' + t + '</span>'; }).join('') : ''; }
    function say(t) { $('#fl-say').textContent = t || ''; }
    function turn(on, label) { stage.classList.toggle('yourturn', !!on); $('#fl-turn').textContent = on ? (label || 'Your turn') : ''; }

    /* wave */
    function loop() {
      if (dead) return; requestAnimationFrame(loop);
      var v = 0; if (an && recLive) { an.getByteFrequencyData(adata); var sm = 0; for (var k = 0; k < adata.length; k++) sm += adata[k]; v = Math.min(1, (sm / adata.length) / 55); }
      level = v; bars.push(v); bars.shift(); g.clearRect(0, 0, 560, 70);
      for (var j = 0; j < bars.length; j++) { var h = 3 + bars[j] * 58, x = j * 10 + 3; g.fillStyle = 'rgba(255,214,140,' + (.3 + .7 * bars[j]) + ')'; var y = 35 - h / 2; g.beginPath(); if (g.roundRect) g.roundRect(x, y, 5, h, 2.5); else g.rect(x, y, 5, h); g.fill(); }
    }
    /* the recorder opens by itself on the learner's turn */
    function record(maxMs) {
      return new Promise(function (resolve) {
        if (skip) return resolve({ blob: null, skipped: true });
        if (!stream || !window.MediaRecorder) return resolve({ blob: null });
        var ch = [], r, t0 = Date.now(), lastLoud = 0, heard = false, stopping = false, iv;
        try { r = new MediaRecorder(stream); } catch (e) { return resolve({ blob: null }); }
        r.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
        r.onstop = function () { clearInterval(iv); recLive = false; turn(false); resolve({ heard: heard, blob: ch.length && !skip ? new Blob(ch, { type: r.mimeType || 'audio/webm' }) : null, skipped: skip }); };
        function stop() { if (stopping) return; stopping = true; setTimeout(function () { try { if (r.state !== 'inactive') r.stop(); } catch (e) { } }, 280); }
        waiters.push(stop); recLive = true; r.start(); turn(true);
        iv = setInterval(function () { if (dead) return stop(); var now = Date.now(); if (level > .12) { heard = true; lastLoud = now; } if (now - t0 >= maxMs) stop(); else if (heard && now - lastLoud > 850 && now - t0 > 1300) stop(); }, 80);
      });
    }
    function ready() { return new Promise(function (resolve) { var t0 = Date.now(); (function w() { if (window.SBPScore || Date.now() - t0 > 3000) resolve(); else setTimeout(w, 120); })(); }); }
    /* real scoring: what was said, against the phrase it should have been */
    function score(blob, ref) {
      if (!blob) return Promise.resolve({ quiet: true });
      return ready().then(function () { return window.SBPScore ? window.SBPScore.score(blob, ref) : { err: true }; }).then(function (r) { return (r && typeof r.score === 'number') ? { score: Math.round(r.score) } : (r && r.quiet ? { quiet: true } : { err: true }); }).catch(function () { return { err: true }; });
    }
    function thinking(on) { stage.classList.toggle('thinking', !!on); $('#fl-think').textContent = on ? 'Listening to what you said…' : ''; }
    function beep(f) { try { if (!actx) return; var os = actx.createOscillator(), gn = actx.createGain(); os.type = 'sine'; os.frequency.value = f; gn.gain.setValueAtTime(0, actx.currentTime); gn.gain.linearRampToValueAtTime(.16, actx.currentTime + .02); gn.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .3); os.connect(gn); gn.connect(actx.destination); os.start(); os.stop(actx.currentTime + .32); } catch (e) { } }
    function countdown() {
      return new Promise(function (resolve) {
        if (skip) return resolve();
        var d = el('div', 'fl-cd', '<div class="fl-cl">Get ready</div><b></b>'); document.body.appendChild(d); var b = d.querySelector('b'), n = 3, t, fin = function () { clearTimeout(t); d.remove(); resolve(); };
        waiters.push(fin); requestAnimationFrame(function () { d.classList.add('on'); });
        (function tick() { if (n === 0) { b.textContent = 'Go!'; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); beep(990); t = setTimeout(fin, 800); return; } b.textContent = n; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); beep(n === 1 ? 880 : 660); n--; t = setTimeout(tick, 1000); })();
      });
    }
    function praise() { var n; do { n = OKS[Math.floor(Math.random() * OKS.length)]; } while (n === lastOk); lastOk = n; return play(n); }

    /* one phrase */
    async function pair(P) { var t0 = Date.now(); await play(P.id + '_q', 1); if (skip) return 0; await wait(300); await play(P.id + '_a', 1); return (Date.now() - t0) / 1000; }
    async function part1(P, first) {
      steps(1); say('Listen, then say both with me');
      if (first) await play('rep_intro'); if (skip) return;
      var after = [['ok'], ['again'], ['last']];
      for (var i = 0; i < 3; i++) {
        if (i === 1) await play('again'); else if (i === 2) await play('last'); if (skip) return;
        var d = await pair(P); if (skip) return;
        turn(true, 'Say both with me'); recLive = true; await wait(Math.max(4000, d * 1700 + 1500)); recLive = false; turn(false); if (skip) return;
        if (i < 2) { await praise(); if (skip) return; }
      }
      await praise();
    }
    async function part2(P, first) {
      steps(2); say('Your turn: give me the answer'); var best = null, real = false, k = 0, sil = 0, mode = 'intro';
      while (k < TRIES && !dead && !skip) {
        if (mode === 'intro' && first) await play('p2_intro'); else if (mode === 'retry') { await play('listen_again'); await play(P.id + '_q', 1); await play(P.id + '_a', 1); await play('try_again'); } if (skip) break;
        await play(P.id + '_q', 1); if (skip) break;
        var rec = await record(3800); if (skip) break; thinking(true); var s = await score(rec.blob, P.refA); thinking(false); if (skip) break;
        if (s.quiet || (s.err && !rec.heard)) { sil++; await play(sil % 2 ? 'sorry' : 'louder'); mode = 'silent'; continue; }
        if (!s.err) { real = true; if (best === null || s.score > best) best = s.score; }
        if (s.err || s.score >= PASS) { await praise(); break; }
        if (k === TRIES - 1) await play('move_on'); k++; mode = 'retry';
      }
      return { best: best, real: real };
    }
    async function part3(P, first) {
      steps(3); say('Now you start: ask me'); var best = null, real = false, k = 0, sil = 0;
      while (k < TRIES && !dead && !skip) {
        await play(first && k === 0 ? 'p3_intro' : 'p3_again'); if (skip) break;
        await countdown(); if (skip) break;
        var rec = await record(4200); if (skip) break; thinking(true); var s = await score(rec.blob, P.refQ); thinking(false); if (skip) break;
        if (s.quiet || (s.err && !rec.heard)) { sil++; await play(sil % 2 ? 'sorry' : 'louder'); continue; }
        if (!s.err) { real = true; if (best === null || s.score > best) best = s.score; }
        if (s.err || s.score >= PASS || k === TRIES - 1) { await play(P.id + '_a', 1); if (!skip) await (s.err || s.score >= PASS ? praise() : play('move_on')); break; }
        k++;
      }
      return { best: best, real: real };
    }
    /* the score card: seen for every phrase before moving on */
    function card(P, a, b, isLast) {
      return new Promise(function (resolve) {
        var vals = [a, b].filter(function (x) { return x && typeof x.best === 'number'; }).map(function (x) { return x.best; });
        var pc = vals.length ? Math.round(vals.reduce(function (x, y) { return x + y; }, 0) / vals.length) : null;
        results[P.id] = pc; var n = pc === null ? 0 : (pc >= 85 ? 3 : (pc >= 68 ? 2 : (pc >= 42 ? 1 : 0)));
        var msg = pc === null ? ['Not scored', 'No score for this phrase yet. You can try it again.'] : pc >= 85 ? ['Excellent !', 'You sounded just like me.'] : pc >= 68 ? ['Très bien !', 'Very good, well done.'] : pc >= 42 ? ['Bien !', 'Good try. Listen again and copy the sound.'] : ['Encore une fois !', 'Listen again and copy the sound.'];
        var C = 2 * Math.PI * 46, off = pc === null ? C : C * (1 - pc / 100), stars = '';
        for (var i = 0; i < 3; i++) stars += '<span class="' + (i < n ? '' : 'off') + '" style="animation-delay:' + (i * .18) + 's">★</span>';
        function row(t, x) { return '<div class="fl-row"><span>' + t + '</span><b>' + (x && typeof x.best === 'number' ? x.best + '%' : '–') + '</b></div>'; }
        var d = el('div', 'fl-card', '<div class="fl-cin"><div class="fl-ph">' + P.fr + '<small>' + P.en + '</small></div><div class="fl-ring"><svg viewBox="0 0 100 100"><circle class="r0" cx="50" cy="50" r="46"/><circle class="r1" cx="50" cy="50" r="46" style="stroke-dasharray:' + C + ';stroke-dashoffset:' + C + '"/></svg><div class="fl-pc">' + (pc === null ? '–' : pc + '<i>%</i>') + '</div></div><div class="fl-stars">' + stars + '</div><div class="fl-msg">' + msg[0] + '<small>' + msg[1] + '</small></div><div class="fl-rows">' + row('Answer', a) + row('Start', b) + '</div><div class="fl-acts"><button class="fl-b2" id="fl-again">Try again</button><button class="fl-b1" id="fl-next">' + (isLast ? 'Conversation' : 'Next') + ' ›</button></div></div>');
        stage.appendChild(d); requestAnimationFrame(function () { d.classList.add('on'); var r1 = d.querySelector('.r1'); if (r1) r1.style.strokeDashoffset = off; });
        $('#fl-again').onclick = function () { d.remove(); resolve('again'); }; $('#fl-next').onclick = function () { d.remove(); resolve('next'); };
        skipB.onclick = function () { d.remove(); skipB.onclick = doSkip; resolve('next'); };
      });
    }
    async function phrase(P, idx) {
      var first = idx === 0, again = false;
      while (!dead) {
        chips(idx + 1); title(P.fr, P.en); skip = false; steps(0);
        if (!again) { await play('open_' + (idx + 1), 1); } skip = false;
        await part1(P, first && !again); skip = false;
        var a = await part2(P, first && !again); skip = false;
        var b = await part3(P, first && !again); skip = false; steps(0); turn(false); say('');
        var r = await card(P, a, b, idx === L.phrases.length - 1); skipB.onclick = doSkip;
        if (r === 'next') return; again = true;
      }
    }
    /* scenario */
    async function scenario() {
      chips(L.phrases.length + 1); title('A real conversation', 'In a shop'); steps(0); say(''); skip = false;
      await play('sc_brief', 1); skip = false; var sc = [], i, T = L.scenario.turns;
      for (i = 0; i < T.length && !dead; i++) {
        var P = L.phrases.filter(function (x) { return x.id === T[i]; })[0]; skip = false;
        say('You say: ' + P.fr + ' ?'); await wait(600); if (skip) { sc.push(null); continue; }
        var rec = await record(4200); if (skip) { sc.push(null); continue; } thinking(true); var s = await score(rec.blob, P.refQ); thinking(false);
        if (s.quiet || (s.err && !rec.heard)) { await play('sorry'); i--; continue; }
        sc.push(s.err ? null : s.score); await play(P.id + '_a', 1);
      }
      skip = false; await play('sc_end', 1); skip = false; return sc;
    }
    function trophy(sc) {
      var all = L.phrases.map(function (p) { return results[p.id]; }).concat(sc).filter(function (x) { return typeof x === 'number'; }), avg = all.length ? Math.round(all.reduce(function (x, y) { return x + y; }, 0) / all.length) : null;
      chips(L.phrases.length + 2); title('Lesson complete', ''); steps(0); say(''); skipB.style.display = 'none';
      var rows = L.phrases.map(function (p) { return '<div class="fl-row"><span>' + p.fr + '</span><b>' + (typeof results[p.id] === 'number' ? results[p.id] + '%' : '–') + '</b></div>'; }).join('');
      stage.appendChild(el('div', 'fl-card on', '<div class="fl-cin"><div class="fl-troph">🏆</div><div class="fl-msg">' + (avg === null ? 'You finished the lesson' : 'Lesson score: ' + avg + '%') + '<small>First words spoken!</small></div><div class="fl-rows">' + rows + '</div><div class="fl-acts"><button class="fl-b2" onclick="location.reload()">Do it again</button>' + (L.back ? '<button class="fl-b1" onclick="location.href=\'' + L.back + '\'">Back to lessons</button>' : '') + '</div></div>'));
      saveProgress();
      try { localStorage.setItem('sbflow_' + L.id, JSON.stringify({ avg: avg, at: Date.now() })); } catch (e) { }
    }
    /* tell the server the lesson is done, so the next lesson unlocks */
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
    /* intro */
    async function intro() {
      chips(0); title(L.title, 'Today'); steps(0); say(''); var box = $('#fl-intro'); box.style.display = 'block';
      box.innerHTML = '<div class="fl-ib" id="b1"><u></u><div><b>Today’s goal</b><span>' + L.goal + '</span></div></div><div class="fl-ib" id="b2"><u></u><div><b>You will learn</b><span>' + L.phrases.map(function (p) { return p.fr + ' · ' + p.en; }).join('<br>') + '</span></div></div><div class="fl-ib" id="b3"><u></u><div><b>How we practise</b><span>A question and its answer, as a pair. Listen to both, then say both, exactly like me.</span></div></div><div class="fl-ib" id="b4"><u></u><div><b>What you do</b><span>Repeat, answer, then start. Listen first. Don’t worry if it sounds fast.</span></div></div>';
      var a = new Audio(url('intro', 1)); cur = a; setSpk(true); var ids = ['b1', 'b2', 'b3', 'b4'], tm = [];
      await new Promise(function (resolve) {
        var done = false; function fin() { if (done) return; done = true; tm.forEach(clearTimeout); setSpk(false); resolve(); } waiters.push(fin);
        a.addEventListener('ended', fin); a.addEventListener('error', fin);
        a.addEventListener('loadedmetadata', function () { var d = Math.max(10, a.duration - 6); ids.forEach(function (id, i) { tm.push(setTimeout(function () { $('#' + id).classList.add('on'); }, 3000 + d * i / 4 * 1000)); }); });
        var p = a.play(); if (p && p.catch) p.catch(fin);
      });
      box.style.display = 'none'; skip = false;
    }

    async function go() {
      requestAnimationFrame(loop); await intro(); if (dead) return;
      for (var i = 0; i < L.phrases.length && !dead; i++) await phrase(L.phrases[i], i);
      var sc = await scenario(); trophy(sc);
    }
    $('#fl-start').onclick = function () {
      var b = $('#fl-start'); b.disabled = true; b.textContent = 'Opening the microphone…';
      var ask = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ? navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }) : Promise.reject();
      ask.then(function (s) {
        stream = s; try { var AC = window.AudioContext || window.webkitAudioContext; actx = new AC(); if (actx.state === 'suspended') actx.resume(); var src = actx.createMediaStreamSource(s); an = actx.createAnalyser(); an.fftSize = 64; adata = new Uint8Array(an.frequencyBinCount); src.connect(an); } catch (e) { an = null; }
        if (!window.SBPScore) { var ps = document.createElement('script'); ps.src = '/levels/scene-petits/pscore.js?v=2'; document.head.appendChild(ps); }
        $('#fl-gate').style.display = 'none'; go();
      }).catch(function () { b.disabled = false; b.textContent = 'Microphone blocked. Allow it, then press again'; });
    };
  }
  window.SBFlow = { run: run };
})();
