/* SayBon scenario practice (Les Petits). A short dramatised scene built only from the words the lesson taught.
   SBScenario.run('lp01-s1', function(result){ ... })  ->  result = { pct, beats:[{id,expected,points,tries,score,unscored}] }
   Needs: a background, cut-out people (webp), optional voice clips. Works before the clips exist (falls back to the phone's voice). */
(function () {
  'use strict';
  var API = 'https://saybonapp-server.onrender.com';
  var AUD = '/assets/audio/lp/scenario/';
  var CAST = '/assets/scenes/cast/';
  var BG = '/assets/scenes/bg/';
  var PRAISE = ['/audio/feedback/kids-k3-1.mp3', '/audio/feedback/kids-k3-2.mp3', '/audio/feedback/kids-k2-1.mp3'];
  var PASS = 45, GOOD = 70;          // pronunciation score needed (0-100). Not yet calibrated on real children's voices.
  var REC_MS = 3000;                 // how long the microphone listens after "your turn"

  /* ---------- the scenes ---------- */
  var SCENES = {
    'lp01-s1': {
      lesson: 1, bg: 'school-entrance.webp', ambient: 'school',
      /* people already there, chatting (cheerful background life). x = centre in % of screen width, y = feet in % of height, h = height in % of screen height */
      extras: [
        { img: 'C2-1_talk', x: 12, y: 77, h: 23, flip: 0 }, { img: 'C3-2_talk', x: 22, y: 77, h: 23, flip: 1 },
        { img: 'C4-1_stand', x: 58, y: 69, h: 16, flip: 0 }, { img: 'C5-1_talk', x: 87, y: 76, h: 23, flip: 0 }, { img: 'C6-2_talk', x: 96, y: 76, h: 23, flip: 1 },
        { img: 'AX3-2_stand', x: 47, y: 70, h: 25, flip: 1 }
      ],
      friend: { id: 'C1-2', h: 36, y: 80, stopX: 33 },
      teacher: { id: 'AX2-1', h: 51, y: 79, stopX: 69 },
      intro: { clip: 'lp01s1_intro', text: 'You are at school. Listen, then say the right word!' },
      beats: [
        { id: 'friend', who: 'friend', from: 'left', expected: 'Salut', clip: 'lp01s1_friend', fr: 'Salut !', fb: 'Salut !', caption: 'A friend is coming!', prompt: 'Say hello to your friend' },
        { id: 'teacher', who: 'teacher', from: 'right', expected: 'Bonjour', clip: 'lp01s1_teacher', fr: 'Bonjour !', fb: 'Bonjour !', caption: 'Your teacher is coming!', prompt: 'Say hello to your teacher' },
        { id: 'leave', who: 'friend', leave: 'left', expected: 'Au revoir', clip: 'lp01s1_leave', fr: '', narrator: true, caption: 'Your friend is leaving!', prompt: 'Say goodbye' }
      ]
    }
  };

  /* ---------- small helpers ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var reduced = false; try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var CSS = '@import url("https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;600;700&display=swap");' +
    '.sbs{position:fixed;inset:0;z-index:99990;background:#0c1018;overflow:hidden;font-family:Nunito,system-ui,sans-serif;color:#fff;opacity:0;transition:opacity .5s}' +
    '.sbs.on{opacity:1}' +
    '.sbs-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%}' +
    '.sbs-vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 55%,rgba(8,10,16,.55) 100%);pointer-events:none}' +
    '.sbs-stage{position:absolute;inset:0}' +
    '.sbs-p{position:absolute;transform:translateX(-50%);will-change:left;pointer-events:none}' +
    '.sbs-p img{display:block;height:100%;width:auto;filter:drop-shadow(0 6px 8px rgba(0,0,0,.28))}' +
    '.sbs-p .sbs-sh{position:absolute;left:50%;bottom:-1.2%;width:70%;height:5%;transform:translateX(-50%);background:radial-gradient(ellipse,rgba(0,0,0,.38),rgba(0,0,0,0) 70%);z-index:-1}' +
    '.sbs-p.flip img{transform:scaleX(-1)}' +
    '.sbs-p.walk img{animation:sbsbob .46s ease-in-out infinite alternate}' +
    '@keyframes sbsbob{from{transform:translateY(0)}to{transform:translateY(-2.2%)}}' +
    '.sbs-p.flip.walk img{animation-name:sbsbobf}' +
    '@keyframes sbsbobf{from{transform:scaleX(-1) translateY(0)}to{transform:scaleX(-1) translateY(-2.2%)}}' +
    '.sbs-top{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 0;display:flex;justify-content:center;pointer-events:none}' +
    '.sbs-cap{max-width:min(560px,92vw);padding:10px 20px;border-radius:999px;background:rgba(14,18,28,.52);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-weight:300;font-size:1.02rem;letter-spacing:.01em;text-align:center;opacity:0;transform:translateY(-6px);transition:all .35s}' +
    '.sbs-cap.on{opacity:1;transform:none}' +
    '.sbs-dots{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 62px);display:flex;justify-content:center;gap:8px}' +
    '.sbs-dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.28);transition:all .3s}' +
    '.sbs-dots i.cur{background:#f0c36a;box-shadow:0 0 10px rgba(240,195,106,.7)}.sbs-dots i.ok{background:#8fe0a8}.sbs-dots i.no{background:rgba(255,255,255,.55)}' +
    '.sbs-say{position:absolute;transform:translate(-50%,-100%);padding:9px 20px;border-radius:22px;background:rgba(255,255,255,.94);color:#1b2230;font-weight:700;font-size:1.5rem;box-shadow:0 8px 24px rgba(0,0,0,.3);opacity:0;transition:opacity .25s,transform .25s;white-space:nowrap}' +
    '.sbs-say.on{opacity:1}.sbs-say:after{content:"";position:absolute;left:50%;bottom:-8px;width:16px;height:16px;background:inherit;transform:translateX(-50%) rotate(45deg);border-radius:3px}' +
    '.sbs-bot{position:absolute;left:0;right:0;bottom:0;padding:0 16px calc(env(safe-area-inset-bottom,0px) + 22px);display:flex;flex-direction:column;align-items:center;gap:12px}' +
    '.sbs-prompt{padding:9px 22px;border-radius:999px;background:rgba(14,18,28,.55);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-weight:600;font-size:1rem;opacity:0;transform:translateY(6px);transition:all .3s}' +
    '.sbs-prompt.on{opacity:1;transform:none}' +
    '.sbs-mic{position:relative;width:76px;height:76px;border-radius:50%;border:1.5px solid rgba(255,255,255,.4);background:rgba(14,18,28,.5);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(.8);transition:all .3s;pointer-events:none}' +
    '.sbs-mic.on{opacity:1;transform:none;pointer-events:auto;cursor:pointer;border-color:#f0c36a}' +
    '.sbs-mic svg{width:30px;height:30px;stroke:#fff;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}' +
    '.sbs-mic.rec{background:rgba(240,195,106,.22)}' +
    '.sbs-mic.rec:before{content:"";position:absolute;inset:-9px;border-radius:50%;border:1.5px solid rgba(240,195,106,.7);animation:sbsring 1s ease-out infinite}' +
    '@keyframes sbsring{from{transform:scale(.85);opacity:1}to{transform:scale(1.25);opacity:0}}' +
    '.sbs-bar{width:min(240px,60vw);height:3px;border-radius:3px;background:rgba(255,255,255,.2);overflow:hidden;opacity:0;transition:opacity .2s}.sbs-bar.on{opacity:1}' +
    '.sbs-bar i{display:block;height:100%;width:0;background:#f0c36a}' +
    '.sbs-start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:rgba(10,13,20,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);text-align:center;padding:24px;transition:opacity .4s}' +
    '.sbs-start h2{margin:0;font-weight:300;font-size:1.7rem;letter-spacing:.02em}.sbs-start p{margin:0;font-weight:300;font-size:1.05rem;max-width:320px;opacity:.9}' +
    '.sbs-btn{padding:13px 34px;border-radius:999px;border:1.5px solid #f0c36a;background:rgba(240,195,106,.12);color:#fff;font:600 1.02rem Nunito,system-ui,sans-serif;cursor:pointer}' +
    '.sbs-skip{position:absolute;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 28px);background:none;border:0;color:rgba(255,255,255,.5);font:300 .85rem Nunito,system-ui,sans-serif;cursor:pointer;padding:6px}' +
    '.sbs-fb{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(.6);font-weight:700;font-size:2rem;opacity:0;pointer-events:none;text-shadow:0 4px 18px rgba(0,0,0,.45);transition:all .35s}' +
    '.sbs-fb.on{opacity:1;transform:translate(-50%,-50%) scale(1)}';

  function injectCSS() { if (document.getElementById('sbs-css')) return; var s = el('style'); s.id = 'sbs-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- audio: voice clips (with the phone's own voice as a fallback), ambient, praise ---------- */
  var cur = null;
  function playUrl(url) {
    return new Promise(function (res, rej) {
      var a = new Audio(url); cur = a; var done = false;
      function fin(ok) { if (done) return; done = true; ok ? res() : rej(); }
      a.onended = function () { fin(true); }; a.onerror = function () { fin(false); };
      var p = a.play(); if (p && p.catch) p.catch(function () { fin(false); });
    });
  }
  function tts(text, lang) {
    return new Promise(function (res) {
      try {
        var u = new SpeechSynthesisUtterance(text); u.lang = lang || 'fr-FR'; u.rate = .9; u.onend = res; u.onerror = res;
        window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
        setTimeout(res, 3500);
      } catch (e) { res(); }
    });
  }
  function speak(clip, fallbackText, lang) {
    return playUrl(AUD + clip + '.mp3?v=1').catch(function () { return fallbackText ? tts(fallbackText, lang) : wait(900); });
  }
  function praise() { var u = PRAISE[Math.floor(Math.random() * PRAISE.length)]; return playUrl(u).catch(function () { }); }

  var amb = null;
  function ambientStart(kind) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = new AC(), len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), b0 = 0, b1 = 0, b2 = 0, i;
      for (i = 0; i < len; i++) { var w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .11; }
      var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .5;
      var g = ac.createGain(); g.gain.value = 0;
      var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 3.3; lg.gain.value = .35; lfo.connect(lg);
      var m = ac.createGain(); m.gain.value = .65; lg.connect(m.gain);       // gentle chatter-like wobble
      src.connect(bp); bp.connect(m); m.connect(g); g.connect(ac.destination);
      src.start(); lfo.start(); g.gain.linearRampToValueAtTime(.20, ac.currentTime + 2);
      amb = { ac: ac, g: g, src: src, lfo: lfo };
    } catch (e) { amb = null; }
  }
  function ambientStop() { if (!amb) return; try { amb.g.gain.linearRampToValueAtTime(0, amb.ac.currentTime + .6); var a = amb; setTimeout(function () { try { a.src.stop(); a.lfo.stop(); a.ac.close(); } catch (e) { } }, 800); } catch (e) { } amb = null; }
  function duck(on) { if (amb) try { amb.g.gain.linearRampToValueAtTime(on ? .07 : .20, amb.ac.currentTime + .3); } catch (e) { } }

  /* ---------- the microphone and the scorer (same method the other lessons use) ---------- */
  function pickScore(d) {
    var keys = ['finalScore', 'score', 'AccuracyScore', 'accuracyScore', 'pronunciationScore', 'PronScore', 'pronScore', 'overallScore', 'OverallScore', 'overall', 'total'];
    function num(v) { return typeof v === 'number' && isFinite(v) ? v : (typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : null); }
    function look(o, dep) { if (!o || typeof o !== 'object' || dep > 4) return null; for (var i = 0; i < keys.length; i++) { var n = num(o[keys[i]]); if (n !== null) return n; } for (var k in o) { if (o[k] && typeof o[k] === 'object') { var r = look(o[k], dep + 1); if (r !== null) return r; } } return null; }
    return look(d, 0);
  }
  function toWav(blob) {
    return blob.arrayBuffer().then(function (ab) {
      var AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
      return new Promise(function (res, rej) { ac.decodeAudioData(ab, res, rej); }).then(function (buf) {
        try { ac.close(); } catch (e) { }
        var len = Math.max(1, Math.ceil(buf.duration * 16000)), oc = new OfflineAudioContext(1, len, 16000), s = oc.createBufferSource();
        s.buffer = buf; s.connect(oc.destination); s.start(); return oc.startRendering();
      });
    }).then(function (out) {
      var d = out.getChannelData(0), n = d.length, pk = 0, i; for (i = 0; i < n; i++) { var a = Math.abs(d[i]); if (a > pk) pk = a; }
      var gain = (pk > .005 && pk < .7) ? .85 / pk : 1, bf = new ArrayBuffer(44 + n * 2), v = new DataView(bf);
      function w(o, t) { for (var k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); }
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      for (i = 0; i < n; i++) { var x = Math.max(-1, Math.min(1, d[i] * gain)); v.setInt16(44 + i * 2, x < 0 ? x * 32768 : x * 32767, true); }
      var wb = new Blob([bf], { type: 'audio/wav' }); wb.pk = pk; return wb;
    });
  }
  function scoreBlob(blob, expected) {
    return toWav(blob).then(function (wav) {
      if (wav.pk < .012) return { quiet: true };
      return fetch(API + '/api/assessPronunciation?referenceText=' + encodeURIComponent(expected), { method: 'POST', body: wav })
        .then(function (r) { return r.json(); })
        .then(function (j) { var s = pickScore(j); return { score: s === null ? 0 : s, raw: j }; });
    }).catch(function () { return { err: true }; });
  }

  /* ---------- the scene player ---------- */
  function run(id, done) {
    var S = SCENES[id]; if (!S) { done && done(null); return; }
    injectCSS();
    var root = el('div', 'sbs'), bg = el('img', 'sbs-bg'), vig = el('div', 'sbs-vig'), stage = el('div', 'sbs-stage');
    bg.src = BG + S.bg + '?v=1'; bg.alt = '';
    var top = el('div', 'sbs-top'), cap = el('div', 'sbs-cap'); top.appendChild(cap);
    var dots = el('div', 'sbs-dots'); S.beats.forEach(function () { dots.appendChild(el('i')); });
    var say = el('div', 'sbs-say');
    var bot = el('div', 'sbs-bot'), prompt = el('div', 'sbs-prompt'), mic = el('button', 'sbs-mic', '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'), bar = el('div', 'sbs-bar', '<i></i>');
    mic.setAttribute('aria-label', 'Say it'); bot.appendChild(prompt); bot.appendChild(bar); bot.appendChild(mic);
    var fb = el('div', 'sbs-fb');
    var skip = el('button', 'sbs-skip', 'Skip'), start = el('div', 'sbs-start');
    start.innerHTML = '<h2>Scene time</h2><p>' + S.intro.text + '</p>';
    var go = el('button', 'sbs-btn', 'Start'); start.appendChild(go);
    [bg, vig, stage, top, dots, say, bot, fb, skip, start].forEach(function (n) { root.appendChild(n); });
    document.body.appendChild(root); requestAnimationFrame(function () { root.classList.add('on'); });

    var dead = false, stream = null, results = [];
    function setCap(t) { cap.classList.remove('on'); if (!t) return; setTimeout(function () { cap.textContent = t; cap.classList.add('on'); }, 120); }
    function sprite(name) { return CAST + name + '.webp?v=1'; }
    function person(spec, pose, xPct, flip, hPct, yPct) {
      var p = el('div', 'sbs-p' + (flip ? ' flip' : '')); p.style.left = xPct + '%'; p.style.top = (yPct - hPct) + '%'; p.style.height = hPct + '%';
      var im = el('img'); im.src = sprite(spec + '_' + pose); im.alt = ''; p.appendChild(el('div', 'sbs-sh')); p.appendChild(im); stage.appendChild(p); p._img = im; p._spec = spec; p._h = hPct; p._y = yPct;
      p.z = function () { p.style.zIndex = Math.round(yPct * 10); }; p.z();
      p.pose = function (n) { im.src = sprite(spec + '_' + n); };
      p.face = function (flipped) { p.classList.toggle('flip', !!flipped); };
      return p;
    }
    function glide(p, xPct, secs) {
      return new Promise(function (res) {
        p.classList.add('walk'); p.pose('walk');
        p.style.transition = 'left ' + (reduced ? .01 : secs) + 's linear'; void p.offsetWidth; p.style.left = xPct + '%';
        setTimeout(function () { p.classList.remove('walk'); p.style.transition = ''; res(); }, (reduced ? 10 : secs * 1000) + 30);
      });
    }
    function bubble(p, text, on) {
      if (!on) { say.classList.remove('on'); return; }
      say.textContent = text; say.style.left = p.style.left; say.style.top = (p._y - p._h - 2) + '%'; say.classList.add('on');
    }
    function micOn(on) { mic.classList.toggle('on', !!on); prompt.classList.toggle('on', !!on); }

    function record() {
      return new Promise(function (resolve) {
        var chunks = [], rec, fin = false, t0 = Date.now();
        try { rec = new MediaRecorder(stream); } catch (e) { resolve(null); return; }
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () { clearTimeout(timer); clearInterval(tick); mic.classList.remove('rec'); bar.classList.remove('on'); mic.onclick = null; resolve(chunks.length ? new Blob(chunks, { type: rec.mimeType || 'audio/webm' }) : null); };
        function stop() { if (fin) return; fin = true; try { rec.stop(); } catch (e) { } }
        mic.classList.add('rec'); bar.classList.add('on'); var fill = bar.firstChild; fill.style.width = '0%';
        var tick = setInterval(function () { fill.style.width = Math.min(100, (Date.now() - t0) / REC_MS * 100) + '%'; }, 60);
        var timer = setTimeout(stop, REC_MS); mic.onclick = stop; rec.start();
      });
    }

    function playBeat(b, idx, actor) {
      var tries = 0, points = 0, lastScore = null, unscored = false;
      function attempt() {
        tries++;
        micOn(true); prompt.textContent = b.prompt;
        return wait(350).then(record).then(function (blob) {
          micOn(false);
          if (!blob) return { err: true };
          prompt.textContent = ''; prompt.classList.add('on'); prompt.textContent = 'Listening...';
          return scoreBlob(blob, b.expected);
        }).then(function (r) {
          prompt.classList.remove('on');
          if (dead) return;
          if (r.quiet) { setCap('I could not hear you. Say it a bit louder!'); return retryOrEnd(false, r); }
          if (r.err) { unscored = true; points = 70; return finish(true, r); }
          lastScore = Math.round(r.score);
          var ok = r.score >= PASS;
          if (ok) { points = tries === 1 ? (r.score >= GOOD ? 100 : 80) : 60; return finish(true, r); }
          return retryOrEnd(false, r);
        });
      }
      function retryOrEnd(ok, r) {
        if (tries >= 2) { points = 0; return finish(false, r); }
        setCap('Listen again, then try!');
        var again = b.narrator ? Promise.resolve() : speak(b.clip, b.fr, 'fr-FR');
        return again.then(function () { return wait(250); }).then(attempt);
      }
      function finish(ok, r) {
        dots.children[idx].className = ok ? 'ok' : 'no';
        fb.textContent = ok ? (b.fb || 'Bravo !') : b.expected + ' !'; fb.style.color = ok ? '#bff0cf' : '#fff'; fb.classList.add('on');
        if (ok && actor) actor.pose('wave');
        return (ok ? praise() : Promise.resolve()).then(function () { return wait(ok ? 400 : 1300); }).then(function () {
          fb.classList.remove('on');
          results.push({ id: b.id, expected: b.expected, points: points, tries: tries, score: lastScore, unscored: unscored });
        });
      }
      return attempt();
    }

    function scene() {
      var actors = {};
      S.extras.forEach(function (x) { var p = person(x.img.split('_')[0], x.img.split('_')[1], x.x, x.flip, x.h, x.y); });
      return speak(S.intro.clip, S.intro.text, 'en-GB').then(function () { return wait(500); }).then(function () {
        var chain = Promise.resolve();
        S.beats.forEach(function (b, idx) {
          chain = chain.then(function () {
            if (dead) return;
            dots.children[idx].className = 'cur'; setCap(b.caption);
            var spec = S[b.who], actor = actors[b.who];
            var seq = Promise.resolve();
            if (!actor) {   /* first appearance: walks in from the edge */
              var fromLeft = b.from === 'left', startX = fromLeft ? -14 : 114;
              actor = actors[b.who] = person(spec.id, 'walk', startX, !fromLeft, spec.h, spec.y);
              seq = glide(actor, spec.stopX, 3.1).then(function () { actor.face(false); actor.pose('stand'); });
            } else { actor.pose('wave'); }
            return seq.then(function () { return wait(250); }).then(function () {
              if (b.leave) { actor.pose('wave'); return speak(b.clip, 'Your friend is leaving. Say goodbye!', 'en-GB'); }
              actor.pose('talk'); bubble(actor, b.fr, true); duck(true);
              return speak(b.clip, b.fr, 'fr-FR').then(function () { bubble(actor, '', false); duck(false); actor.pose('stand'); });
            }).then(function () { return playBeat(b, idx, actor); }).then(function () {
              if (b.leave && actor) { actor.face(true); return glide(actor, -16, 3).then(function () { actor.style.display = 'none'; }); }
              if (b.who === 'teacher' && actor) { return wait(200); }
            });
          });
        });
        return chain;
      });
    }

    function finishAll() {
      if (dead) return; dead = true; setCap(''); micOn(false); ambientStop();
      try { if (cur) cur.pause(); window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { }
      try { stream && stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { }
      var total = 0; S.beats.forEach(function (b) { var r = results.filter(function (x) { return x.id === b.id; })[0]; total += r ? r.points : 0; });
      var out = { pct: Math.round(total / S.beats.length), beats: results };
      try { var k = 'psS:' + id; localStorage.setItem(k, JSON.stringify(out)); } catch (e) { }
      root.classList.remove('on'); setTimeout(function () { root.remove(); done && done(out); }, 520);
    }
    skip.onclick = finishAll;

    go.onclick = function () {
      go.disabled = true;
      var ask = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ? navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }) : Promise.reject();
      ask.then(function (s) { stream = s; }).catch(function () { stream = null; }).then(function () {
        if (!stream) { start.innerHTML = '<h2>Microphone needed</h2><p>Please allow the microphone, then open this lesson again.</p>'; var c = el('button', 'sbs-btn', 'Close'); c.onclick = finishAll; start.appendChild(c); return; }
        start.style.opacity = 0; setTimeout(function () { start.remove(); }, 450);
        ambientStart(S.ambient);
        scene().then(finishAll).catch(function (e) { console.error('scenario', e); finishAll(); });
      });
    };
  }

  window.SBScenario = { run: run, scenes: SCENES, _pass: PASS };
})();
