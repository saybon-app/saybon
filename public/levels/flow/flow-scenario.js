/* SayBon scenario practice (Les Petits), version 2.
   A short dramatised scene built only from the words the lesson taught.
   SBScenario.run('lp01-s1', function(result){ ... })  ->  result = { pct, beats:[{id,expected,score,tries,unscored}] } or null if nothing could be scored.
   The scene: the teacher sets it up, soft jazz plays, the background pans slowly with people chatting and strolling.
   When someone comes to talk to the learner, everything else blurs and that person steps forward alone.
   Every phrase gets its own real score; the total is the average of those scores. */
(function () {
  'use strict';
  var API = 'https://saybonapp-server.onrender.com';
  var AUD = (window.__sbAB || '/assets/audio/lp/') + 'scenario/', CAST = '/assets/scenes/cast/', BG = '/assets/scenes/bg/', UI = '/assets/scenes/ui/';
  var JAZZ = '/assets/audio/scenario-jazz.mp3?v=1', V = '?v=5';
  var PRAISE = ['/audio/feedback/kids-k3-1.mp3', '/audio/feedback/kids-k3-2.mp3', '/audio/feedback/kids-k2-1.mp3'];
  var PASS = 42, GOOD = 70;          /* scores are the kinder children's marks (see kid()). Not yet calibrated on real children's voices. */
  function kid(s) { s = Math.max(0, Math.min(100, +s || 0)); return Math.round(100 * Math.pow(s / 100, .62)); }
  var REC_MS = 3000;                 /* how long the microphone listens after "your turn" */
  var P = 'lp01s1_v2_';

  /* heights are fractions of the picture's height; a child at ground-line y is as tall as kidH(y), an adult 1.38 times that */
  function kidH(y) { return (y - 0.42) * 0.52; }

  var SCENES = {
    'lp01-s1': {
      lesson: 1, bg: 'school-entrance.webp',
      /* people already there. x, y = where their feet are, as fractions of the whole picture. poses: the poses they swap between while chatting */
      extras: [
        { id: 'C3-2', x: .30, y: .90, flip: 1, poses: ['talk', 'stand'] }, { id: 'C5-1', x: .375, y: .90, flip: 0, poses: ['talk', 'stand'] },
        { id: 'C2-1', x: .455, y: .85, flip: 0, poses: ['talk', 'stand'] }, { id: 'C8-2', x: .525, y: .85, flip: 1, poses: ['talk', 'stand'] },
        { id: 'AX3-2', x: .645, y: .715, flip: 0, adult: 1, poses: ['stand', 'talk'] },
        { id: 'C4-1', x: .775, y: .845, flip: 0, poses: ['talk', 'stand'] }, { id: 'X1-2', x: .85, y: .845, flip: 1, poses: ['talk', 'stand'] }
      ],
      walkers: [{ id: 'C7-1', y: .80, x0: .33, x1: .62 }, { id: 'AX1-2', y: .88, x0: .90, x1: .42, adult: 1 }],
      friend: { id: 'C1-2' }, teacher: { id: 'AX2-1', adult: 1 },
      tasks: ['Say hello to your friend', 'Say hello to your teacher', 'Say goodbye to your friend'],
      chips: ['Friend', 'Teacher', 'Goodbye'],
      welcome: P + 'welcome', brief: [P + 'brief1', P + 'brief2', P + 'brief3'],
      endGood: P + 'n_end_good', endOk: P + 'n_end_ok', retry: P + 'n_retry', louder: P + 'n_louder',
      beats: [
        { id: 'friend', who: 'friend', from: 'left', expected: 'Salut', narr: P + 'n_friend', clip: P + 'friend', fr: 'Salut !', capt: 'Your friend is coming!', prompt: 'Say hello to your friend', task: 0 },
        { id: 'teacher', who: 'teacher', from: 'right', expected: 'Bonjour', narr: P + 'n_teacher', clip: P + 'teacher', fr: 'Bonjour !', capt: 'Your teacher is coming!', prompt: 'Say hello to your teacher', task: 1 },
        { id: 'leave', who: 'friend', again: true, expected: 'Au revoir', narr: P + 'n_leave', reply: P + 'friend_bye', replyFr: 'Au revoir !', capt: 'Your friend is about to leave!', prompt: 'Say goodbye to your friend', task: 2 }
      ]
    }
  };

  /* ---------- small helpers ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var reduced = false; try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }

  var CSS = '@import url("https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;600;700;800&display=swap");' +
    '.sbs{position:fixed;inset:0;z-index:99990;background:#0c1018;overflow:hidden;font-family:Nunito,system-ui,sans-serif;color:#fff;opacity:0;transition:opacity .5s}' +
    '.sbs.on{opacity:1}' +
    '.sbs-cam{position:absolute;inset:0;overflow:hidden;transition:filter 1s ease}' +
    '.sbs-cam.focus{filter:blur(8px) brightness(.62) saturate(.85)}' +
    '.sbs-world{position:absolute;left:0;will-change:transform;animation:sbspan var(--pd,80s) ease-in-out infinite alternate}' +
    '@keyframes sbspan{from{transform:translateX(var(--p0,0px))}to{transform:translateX(var(--p1,0px))}}@keyframes sbspany{from{top:var(--y0,0px)}to{top:var(--y1,0px)}}' +
    '.sbs-bg{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '.sbs-vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 55%,rgba(8,10,16,.5) 100%);pointer-events:none}' +
    '.sbs-wp,.sbs-a{position:absolute;transform:translateX(-50%);pointer-events:none}' +
    '.sbs-wp.flip,.sbs-a.flip{transform:translateX(-50%) scaleX(-1)}' +
    '.sbs-wp .b,.sbs-a .b{position:relative;height:100%;transform-origin:50% 100%;animation:sbssway 5.2s ease-in-out infinite alternate;animation-delay:var(--d,0s)}' +
    '.sbs-wp .b img,.sbs-a .b img{display:block;height:100%;width:auto}' +
    '.sbs-wp .b img{filter:drop-shadow(0 4px 5px rgba(0,0,0,.3))}.sbs-a .b img{filter:drop-shadow(0 10px 14px rgba(0,0,0,.4))}' +
    '.b img.n{position:absolute;left:50%;bottom:0;transform:translateX(-50%);opacity:0;transition:opacity .4s ease}' +
    '@keyframes sbssway{from{transform:rotate(-.6deg)}to{transform:rotate(.6deg)}}' +
    '.sbs-wp.walk .b,.sbs-a.walk .b{animation:sbsbob .95s ease-in-out infinite alternate}' +
    '@keyframes sbsbob{from{transform:translateY(0) rotate(-1deg)}to{transform:translateY(-1.2%) rotate(1deg)}}' +
    '.sbs-a.nod .b{animation:sbsnod .8s ease-in-out}' +
    '@keyframes sbsnod{0%,100%{transform:scale(1)}45%{transform:scale(1.035)}}' +
    '.sbs-front{position:absolute;inset:0;pointer-events:none}' +
    '.sbs-top{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px 0;display:flex;flex-direction:column;align-items:center;gap:9px;pointer-events:none}' +
    '.sbs-cap{max-width:min(560px,92vw);padding:9px 20px;border-radius:999px;background:rgba(14,18,28,.52);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-weight:300;font-size:1rem;letter-spacing:.01em;text-align:center;opacity:0;transform:translateY(-6px);transition:all .35s}' +
    '.sbs-cap.on{opacity:1;transform:none}' +
    '.sbs-chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
    '.sbs-chip{display:flex;align-items:center;gap:7px;padding:5px 12px 5px 6px;border-radius:999px;background:rgba(14,18,28,.5);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-weight:600;font-size:.74rem;letter-spacing:.04em;color:rgba(255,255,255,.7);transition:all .3s}' +
    '.sbs-chip b{width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.68rem;background:rgba(255,255,255,.14);color:#fff}' +
    '.sbs-chip.cur{color:#fff;border-color:#f0c36a}.sbs-chip.cur b{background:#f0c36a;color:#2b1a05}' +
    '.sbs-chip.done{color:#fff;border-color:rgba(143,224,168,.7)}.sbs-chip.done b{background:#8fe0a8;color:#10321c}' +
    '.sbs-say{position:absolute;padding:9px 20px;border-radius:22px;background:rgba(255,255,255,.95);color:#1b2230;font-weight:800;font-size:1.55rem;box-shadow:0 8px 24px rgba(0,0,0,.3);opacity:0;transition:opacity .25s;white-space:nowrap;pointer-events:none;z-index:6}' +
    '.sbs-say.on{opacity:1}.sbs-say:after{content:"";position:absolute;top:50%;width:16px;height:16px;background:inherit;transform:translateY(-50%) rotate(45deg);border-radius:3px}' +
    '.sbs-say.r:after{left:-6px}.sbs-say.l:after{right:-6px}' +
    '.sbs-sc{position:absolute;min-width:120px;padding:12px 22px 14px;border-radius:22px;background:rgba(14,18,28,.62);border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);text-align:center;opacity:0;transform:scale(.85);transition:all .35s cubic-bezier(.2,.9,.3,1.3);pointer-events:none;z-index:6}' +
    '.sbs-sc.on{opacity:1;transform:none}' +
    '.sbs-sc small{display:block;font-weight:300;font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.7)}' +
    '.sbs-sc b{display:block;font-weight:800;font-size:2.6rem;line-height:1.05}.sbs-sc b i{font-style:normal;font-size:.5em;font-weight:700;margin-left:2px;opacity:.8}' +
    '.sbs-sc u{display:block;text-decoration:none;font-weight:600;font-size:.95rem;margin-top:2px}.sbs-sc em{font-style:normal}' +
    '.sbs-sc.t3 b,.sbs-sc.t3 u{color:#8fe0a8}.sbs-sc.t2 b,.sbs-sc.t2 u{color:#f0c36a}.sbs-sc.t1 b,.sbs-sc.t1 u{color:#ffd0a0}.sbs-sc.t0 b,.sbs-sc.t0 u{color:#ffb3b3}' +
    '.sbs-bot{position:absolute;left:0;right:0;bottom:0;padding:0 16px calc(env(safe-area-inset-bottom,0px) + 22px);display:flex;flex-direction:column;align-items:center;gap:12px;z-index:5}' +
    '.sbs-prompt{padding:9px 22px;border-radius:999px;background:rgba(14,18,28,.55);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-weight:600;font-size:1rem;opacity:0;transform:translateY(6px);transition:all .3s}' +
    '.sbs-prompt.on{opacity:1;transform:none}' +
    '.sbs-mic{position:relative;width:76px;height:76px;border-radius:50%;border:1.5px solid rgba(255,255,255,.4);background:rgba(14,18,28,.5);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);display:flex;align-items:center;justify-content:center;opacity:0;transform:scale(.8);transition:all .3s;pointer-events:none;padding:0}' +
    '.sbs-mic.on{opacity:1;transform:none;pointer-events:auto;cursor:pointer;border-color:#f0c36a}' +
    '.sbs-mic svg{width:30px;height:30px;stroke:#fff;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}' +
    '.sbs-mic.rec{background:rgba(240,195,106,.22)}' +
    '.sbs-mic.rec:before{content:"";position:absolute;inset:-9px;border-radius:50%;border:1.5px solid rgba(240,195,106,.7);animation:sbsring 1s ease-out infinite}' +
    '@keyframes sbsring{from{transform:scale(.85);opacity:1}to{transform:scale(1.25);opacity:0}}' +
    '.sbs-bar{width:min(240px,60vw);height:3px;border-radius:3px;background:rgba(255,255,255,.2);overflow:hidden;opacity:0;transition:opacity .2s}.sbs-bar.on{opacity:1}' +
    '.sbs-bar i{display:block;height:100%;width:0;background:#f0c36a}' +
    '.sbs-haze{position:absolute;left:50%;bottom:0;width:min(72vw,680px);height:96vh;transform:translateX(-50%);background:radial-gradient(ellipse at 50% 55%,rgba(255,206,110,.45),rgba(255,206,110,0) 66%);opacity:0;pointer-events:none;z-index:3;transition:opacity .8s}' +
    '.sbs-haze.on{opacity:1;animation:sbshaze 2.6s ease-in-out infinite alternate}' +
    '@keyframes sbshaze{from{opacity:.5;transform:translateX(-50%) scale(.96)}to{opacity:1;transform:translateX(-50%) scale(1.06)}}' +
    '.sbs-tch{position:absolute;left:50%;bottom:1vh;height:min(86vh,100vw*1.5);width:auto;transform:translate(-50%,6%);opacity:0;transition:transform .9s cubic-bezier(.2,.8,.2,1),opacity .7s;pointer-events:none;z-index:4}' +
    '.sbs-tch.on{transform:translate(-50%,0);opacity:1;animation:sbsglow 2.6s ease-in-out .9s infinite alternate}' +
    '@keyframes sbsglow{from{filter:drop-shadow(0 0 10px rgba(255,214,120,.45)) drop-shadow(0 0 26px rgba(255,190,90,.25))}to{filter:drop-shadow(0 0 22px rgba(255,224,140,.95)) drop-shadow(0 0 60px rgba(255,196,96,.6))}}' +
    '.sbs-card{position:absolute;right:4vw;top:50%;transform:translateY(-50%) scale(.95);width:min(380px,44vw);padding:20px 22px;border-radius:24px;background:rgba(14,18,28,.62);border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);opacity:0;transition:all .5s;pointer-events:none;z-index:5}' +
    '.sbs-card.on{opacity:1;transform:translateY(-50%)}' +
    '.sbs-card h3{margin:0 0 12px;font-weight:300;font-size:1.25rem;letter-spacing:.04em}' +
    '.sbs-row{display:flex;align-items:center;gap:12px;padding:9px 0;border-top:1px solid rgba(255,255,255,.1);font-weight:600;font-size:1rem;opacity:0;transform:translateX(10px);transition:all .45s}' +
    '.sbs-row.on{opacity:1;transform:none}' +
    '.sbs-row b{width:26px;height:26px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#f0c36a;color:#2b1a05;font-size:.85rem}' +
    '.sbs-row em{margin-left:auto;font-style:normal;font-weight:800;font-size:1.1rem}' +
    '.sbs-row u{display:block;height:4px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;text-decoration:none;margin-top:5px}.sbs-row u i{display:block;height:100%;background:#f0c36a;width:0;transition:width 1s ease .3s}' +
    '.sbs-row div{flex:1}.sbs-row div span{display:block}' +
    '.sbs-tot{display:flex;justify-content:space-between;align-items:baseline;padding-top:12px;margin-top:4px;border-top:1px solid rgba(255,255,255,.25);font-weight:300;font-size:1.05rem;letter-spacing:.06em;opacity:0;transition:opacity .5s}.sbs-tot.on{opacity:1}' +
    '.sbs-tot b{font-weight:800;font-size:1.8rem;color:#f0c36a}' +
    '@media (orientation:portrait),(max-width:700px){.sbs-card{right:auto;left:50%;top:9%;width:min(92vw,400px);transform:translate(-50%,0) scale(.95)}.sbs-card.on{transform:translate(-50%,0)}' +
    '.sbs-tch{height:min(58vh,125vw)}.sbs-haze{height:90vh}' +
    '.sbs-card h3{font-size:1.05rem;margin-bottom:6px}.sbs-row{padding:6px 0;font-size:.92rem}.sbs-tot b{font-size:1.5rem}}' +
    '.sbs.land .sbs-bot{left:auto;right:4vw;bottom:5vh;padding:0}.sbs.land .sbs-skip{left:14px;right:auto}.sbs-start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:rgba(10,13,20,.5);text-align:center;padding:24px;transition:opacity .4s;z-index:9}' +
    '.sbs-start h2{margin:0;font-weight:300;font-size:1.7rem;letter-spacing:.02em}.sbs-start p{margin:0;font-weight:300;font-size:1.05rem;max-width:330px;opacity:.9}' +
    '.sbs-btn{padding:13px 34px;border-radius:999px;border:1.5px solid #f0c36a;background:rgba(240,195,106,.12);color:#fff;font:600 1.02rem Nunito,system-ui,sans-serif;cursor:pointer}' +
    '.sbs-btn.go{position:absolute;right:4vw;bottom:calc(env(safe-area-inset-bottom,0px) + 28px);opacity:0;transition:opacity .5s;z-index:7}.sbs-btn.go.on{opacity:1}' +
    '.sbs-title{position:absolute;inset:0;z-index:12;background:#0c1018;overflow:hidden;opacity:0;transition:opacity 1.8s ease}' +
    '.sbs-title img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(2.3);transform-origin:50% 28%;transition:transform 5.2s cubic-bezier(.25,.55,.2,1) .35s}' +
    '.sbs-title.on{opacity:1}.sbs-title.on img{transform:scale(1)}' +
    '.sbs-title.open{opacity:0;transition:opacity 1.3s ease}' +
    '.sbs-haze,.sbs-haze.on{display:none}' +
    '.sbs-tch.on{animation:none}' +
    '.sbs.talk .sbs-tch.on{animation:sbspulse 3.4s ease-in-out infinite;transform-origin:50% 85%}' +
    '@keyframes sbspulse{0%,100%{scale:1}50%{scale:1.03}}' +
    '.sbs-orb{position:absolute;z-index:3;border-radius:50%;pointer-events:none;opacity:0;transition:opacity 1s ease;transform:translate(-50%,-50%)}.sbs-orb.on{opacity:1}' +
    '.sbs-orb .d{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.15),rgba(255,255,255,.045) 62%,rgba(255,255,255,0) 74%);border:1px solid rgba(255,255,255,.32);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}' +
    '.sbs-orb i{position:absolute;inset:0;border-radius:50%;border:1.5px solid rgba(255,255,255,.78);opacity:0}' +
    '.sbs.talk .sbs-orb i{animation:sbsrip 4.4s cubic-bezier(.2,.55,.3,1) infinite}.sbs.talk .sbs-orb i:nth-child(3){animation-delay:1.45s}.sbs.talk .sbs-orb i:nth-child(4){animation-delay:2.9s}' +
    '@keyframes sbsrip{0%{transform:scale(1);opacity:.85}100%{transform:scale(1.9);opacity:0}}' +
    '.sbs.talk .sbs-orb .d{animation:sbspulse 3.4s ease-in-out infinite}' +
    '.sbs-tch.on{transition:transform 1.5s cubic-bezier(.4,0,.2,1),opacity .7s}' +
    '@media (orientation:portrait),(max-width:700px){.sbs-tch.on.mid{transform:translate(-50%,-19vh)}}' +
    '.sbs.ending .sbs-tch{left:30%}.sbs.ending .sbs-haze{left:30%}' +
    '@media (orientation:portrait),(max-width:700px){.sbs.ending .sbs-tch{left:50%;bottom:auto;top:calc(env(safe-area-inset-top,0px) + 2vh);height:min(52vh,118vw)}.sbs.ending .sbs-haze{left:50%;bottom:auto;top:0;height:62vh}.sbs.ending .sbs-card{top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 13vh)}}' +
    '.sbs-skip{position:absolute;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);background:none;border:0;color:rgba(255,255,255,.5);font:300 .85rem Nunito,system-ui,sans-serif;cursor:pointer;padding:6px;z-index:8}';

  function injectCSS() { if (document.getElementById('sbs-css')) return; var s = el('style'); s.id = 'sbs-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- audio: voice clips, soft jazz, crowd murmur, footsteps, praise ---------- */
  var cur = null, jazz = null, ac = null, amb = null, stepT = 0;
  function playUrl(url) {
    return new Promise(function (res, rej) {
      var a = new Audio(url); cur = a; var done = false;
      function fin(ok) { if (done) return; done = true; ok ? res() : rej(); }
      a.onended = function () { fin(true); }; a.onerror = function () { fin(false); };
      var p = a.play(); if (p && p.catch) p.catch(function () { fin(false); });
    });
  }
  function tts(text) {
    return new Promise(function (res) {
      try { var u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; u.rate = .9; u.onend = res; u.onerror = res; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); setTimeout(res, 3000); } catch (e) { res(); }
    });
  }
  /* a voice clip. If it is missing: French words use the phone's voice, the teacher's English lines just wait (the words stay on screen) */
  var talkN = 0;
  function talk(d) { talkN = Math.max(0, talkN + d); var r = document.querySelector('.sbs'); if (r) r.classList.toggle('talk', talkN > 0); }
  function speak(clip, fr) {
    duck(true); talk(1);
    return playUrl(AUD + clip + '.mp3' + V).catch(function () { return fr ? tts(fr) : wait(2200); }).then(function () { duck(false); talk(-1); });
  }
  function praise() { var u = PRAISE[Math.floor(Math.random() * PRAISE.length)]; return playUrl(u).catch(function () { }); }

  function bedStart() {
    try { jazz = new Audio(JAZZ); jazz.loop = true; jazz.volume = 0; var p = jazz.play(); if (p && p.catch) p.catch(function () { }); fade(jazz, .075, 1800); } catch (e) { jazz = null; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); var len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0), b0 = 0, b1 = 0, b2 = 0, i;
      for (i = 0; i < len; i++) { var w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .11; }
      var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      var bp = ac.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 1500; bp.Q.value = .4;
      var g = ac.createGain(); g.gain.value = 0;
      var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 3.1; lg.gain.value = .3; lfo.connect(lg);
      var m = ac.createGain(); m.gain.value = .7; lg.connect(m.gain);
      src.connect(bp); bp.connect(m); m.connect(g); g.connect(ac.destination);
      src.start(); lfo.start(); g.gain.linearRampToValueAtTime(0, ac.currentTime + 2);
      amb = { g: g, bp: bp, src: src, lfo: lfo };
    } catch (e) { amb = null; }
  }
  function fade(a, to, ms) { if (!a) return; var from = a.volume, t0 = Date.now(); (function s() { var k = Math.min(1, (Date.now() - t0) / ms); try { a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); } catch (e) { return; } if (k < 1) setTimeout(s, 60); })(); }
  function duck(on) { if (jazz) fade(jazz, on ? .035 : .075, 400); }
  function muffle(on) { if (amb && ac) try { amb.bp.frequency.linearRampToValueAtTime(on ? 420 : 1500, ac.currentTime + .8); amb.g.gain.linearRampToValueAtTime(0, ac.currentTime + .8); } catch (e) { } }
  function steps(on) {
    clearInterval(stepT); if (!on || !ac) return;
    stepT = setInterval(function () {
      try {
        var n = Math.floor(ac.sampleRate * .06), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
        for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
        var s = ac.createBufferSource(); s.buffer = b; var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; var g = ac.createGain(); g.gain.value = .22;
        s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
      } catch (e) { }
    }, 330);
  }
  function bedStop() {
    clearInterval(stepT);
    if (jazz) { var j = jazz; fade(j, 0, 700); setTimeout(function () { try { j.pause(); } catch (e) { } }, 800); jazz = null; }
    if (amb) { var a = amb, c = ac; try { a.g.gain.linearRampToValueAtTime(0, c.currentTime + .6); } catch (e) { } setTimeout(function () { try { a.src.stop(); a.lfo.stop(); c.close(); } catch (e) { } }, 800); amb = null; ac = null; }
  }

  /* ---------- the microphone and the scorer (same method the other lessons use) ---------- */
  function pickScore(d) {
    var keys = ['finalScore', 'score', 'AccuracyScore', 'accuracyScore', 'pronunciationScore', 'PronScore', 'pronScore', 'overallScore', 'OverallScore', 'overall', 'total'];
    function num(v) { return typeof v === 'number' && isFinite(v) ? v : (typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : null); }
    function look(o, dep) { if (!o || typeof o !== 'object' || dep > 4) return null; for (var i = 0; i < keys.length; i++) { var n = num(o[keys[i]]); if (n !== null) return n; } for (var k in o) { if (o[k] && typeof o[k] === 'object') { var r = look(o[k], dep + 1); if (r !== null) return r; } } return null; }
    return look(d, 0);
  }
  function toWav(blob) {
    return blob.arrayBuffer().then(function (ab) {
      var AC = window.AudioContext || window.webkitAudioContext, c = new AC();
      return new Promise(function (res, rej) { c.decodeAudioData(ab, res, rej); }).then(function (buf) {
        try { c.close(); } catch (e) { }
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
        .then(function (j) { var s = pickScore(j); return s === null ? { err: true } : { score: Math.max(0, Math.min(100, s)), raw: j }; });
    }).catch(function () { return { err: true }; });
  }
  function tier(s) { return s >= 85 ? 3 : s >= 68 ? 2 : s >= 42 ? 1 : 0; }
  function label(s) { return s >= 85 ? 'Excellent !' : s >= 68 ? 'Tr\u00e8s bien !' : s >= 55 ? 'Bien' : s >= 42 ? 'Pas mal' : 'Encore une fois'; }

  /* ---------- the scene player ---------- */
  function run(id, done, opts) {
    var S = SCENES[id] || lpScene(id); if (!S) { done && done(null); return; }
    injectCSS();
    var LAND = true, FY = .96, FH = .68, vw = 0, vh = 0, Ww = 0, Hw = 0, camTop = 0, dead = false, stream = null, results = [], timers = [];
    var root = el('div', 'sbs'), cam = el('div', 'sbs-cam'), world = el('div', 'sbs-world'), bg = el('img', 'sbs-bg'), vig = el('div', 'sbs-vig'), front = el('div', 'sbs-front');
    bg.src = BG + S.bg + V; bg.alt = ''; world.appendChild(bg); cam.appendChild(world); if (S.counter) { counterEl = el('img', 'sbs-counter'); counterEl.alt = ''; counterEl.style.cssText = 'position:absolute;pointer-events:none;transition:opacity .7s ease'; world.appendChild(counterEl); setCounter(false); }
    var top = el('div', 'sbs-top'), cap = el('div', 'sbs-cap'), chips = el('div', 'sbs-chips'); top.appendChild(chips); top.appendChild(cap); chips.style.opacity = 0; chips.style.transition = 'opacity .6s';
    S.chips.forEach(function (t, i) { chips.appendChild(el('div', 'sbs-chip', '<b>' + (i + 1) + '</b>' + t)); });
    var say = el('div', 'sbs-say'), sc = el('div', 'sbs-sc');
    var bot = el('div', 'sbs-bot'), prompt = el('div', 'sbs-prompt'), mic = el('button', 'sbs-mic', '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'), bar = el('div', 'sbs-bar', '<i></i>');
    mic.setAttribute('aria-label', 'Say it'); bot.appendChild(prompt); bot.appendChild(bar); bot.appendChild(mic);
    var tch = el('img', 'sbs-tch'), haze = el('div', 'sbs-haze'), orb = el('div', 'sbs-orb', '<div class="d"></div><i></i><i></i><i></i>'); tch.alt = '';
    var card = el('div', 'sbs-card'), cont = el('button', 'sbs-btn go', 'Continue');
    var skip = el('button', 'sbs-skip', 'Skip'), start = el('div', 'sbs-start');
    start.innerHTML = '<h2>Scene time</h2><p>Your teacher will set the scene. Turn your sound on and say your words out loud!</p>';
    var go = el('button', 'sbs-btn', 'Start'); start.appendChild(go);
    [cam, vig, front, top, say, sc, bot, orb, haze, tch, card, cont, skip, start].forEach(function (n) { root.appendChild(n); });
    if (opts && opts.auto) root.style.transition = 'none';
    (function orbLoop() { if (dead) return; try { var r = tch.getBoundingClientRect(), on = tch.classList.contains('on') && r.height > 40; orb.classList.toggle('on', on); if (on) { var d = Math.min(r.height * .8, window.innerWidth * .92); orb.style.width = d + 'px'; orb.style.height = d + 'px'; orb.style.left = (r.left + r.width / 2) + 'px'; orb.style.top = (r.top + r.height * .47) + 'px'; } } catch (e) { } requestAnimationFrame(orbLoop); })();
    document.body.appendChild(root); requestAnimationFrame(function () { root.classList.add('on'); });
    cam.classList.add('focus');   /* while the teacher explains, the scene waits quietly behind her */

    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function sprite(idp, pose) { return CAST + idp + '_' + (/^PB/.test(idp) ? 'wave' + (idp === 'PBCOUNTER' && window.innerWidth / window.innerHeight < .9 ? '_phone' : '') : pose) + '.webp' + V; }
    function preload() {
      var list = [], seen = {};
      function add(i, p) { var k = i + '_' + p; if (!seen[k]) { seen[k] = 1; var im = new Image(); im.src = sprite(i, p); list.push(im); } }
      S.extras.forEach(function (x) { add(x.id, x.poses[0]); });
      S.walkers.forEach(function (w) { add(w.id, 'walk'); });
      ['walk', 'stand'].forEach(function (p) { add(S.friend.id, p); add(S.teacher.id, p); });
      [UI + 'teacher-hello.webp', UI + 'teacher-open.webp'].forEach(function (u) { var im = new Image(); im.src = u; list.push(im); });
    }
    preload();

    /* ----- the world: a picture wider than the screen that slowly pans, with people living in it ----- */
    /* a counter person who is part of the picture while nobody is speaking, and fades away while the pop-up overlay shows them */
    var counterEl = null;
    function setCounter(PH) { var c = S.counter && S.counter[PH ? 'phone' : 'wide']; if (!c) return; var W0 = PH ? 941 : 1672, H0 = PH ? 1672 : 941; counterEl.src = CAST + c.img + V; counterEl.style.left = (c.x / W0 * 100) + '%'; counterEl.style.top = ((c.bottom - c.h) / H0 * 100) + '%'; counterEl.style.width = (c.w / W0 * 100) + '%'; }
    function layout() {
      vw = window.innerWidth; vh = window.innerHeight;
      var PH = !!(S.bgPhone && vw / vh < .9), asp = PH ? 941 / 1672 : 1672 / 941; if (S.bgPhone && bg._ph !== PH) { bg._ph = PH; bg.src = BG + (PH ? S.bgPhone : S.bg) + V; if (counterEl) setCounter(PH); } Ww = Math.max(vw * 1.3, vh * asp); Hw = Ww / asp;
      camTop = -(Hw - vh) * 0.8; root.classList.toggle('land', vw / vh > 1.25); LAND = vw / vh > 1.25; FY = LAND ? .96 : .80; FH = LAND ? .68 : .52;
      world.style.width = Ww + 'px'; world.style.height = Hw + 'px'; world.style.top = camTop + 'px';
      var range = Math.max(0, Ww - vw), lo = range * (range > vw ? .2 : .1), hi = range * (range > vw ? .8 : .9);
      world.style.setProperty('--p0', -lo + 'px'); world.style.setProperty('--p1', -hi + 'px');
      world.style.setProperty('--pd', Math.max(40, Math.round((hi - lo) / 14)) + 's');
      if (S.prebaked) {   /* a finished picture with its people in it: wander across it left, right, up and down so everyone feels alive */
        Ww = Math.max(vw * 1.55, vh * asp * 1.28); Hw = Ww / asp; var ry = Math.max(0, Hw - vh);
        world.style.width = Ww + 'px'; world.style.height = Hw + 'px';
        var rx = Math.max(0, Ww - vw); world.style.setProperty('--p0', -rx * .08 + 'px'); world.style.setProperty('--p1', -rx * .92 + 'px');
        world.style.setProperty('--y0', -ry * .1 + 'px'); world.style.setProperty('--y1', -ry * .9 + 'px'); world.style.top = -ry * .1 + 'px'; camTop = -ry * .1;
        world.style.animation = 'sbspan 31s ease-in-out infinite alternate, sbspany 19s ease-in-out -7s infinite alternate';
      }
      if (reduced) world.style.animation = 'none';
    }
    layout(); window.addEventListener('resize', layout);
    function camTx() { try { var m = getComputedStyle(world).transform; if (!m || m === 'none') return parseFloat(world.style.getPropertyValue('--p0')) || 0; var v = m.match(/matrix\(([^)]+)\)/); return v ? parseFloat(v[1].split(',')[4]) : 0; } catch (e) { return 0; } }

    /* a person is one or two pictures: standing (legs together) or walking (legs apart). A change is a slow dissolve, never a flick. */
    function mkBody(idp, pose) {
      var b = el('div', 'b'), im = el('img'); im.src = sprite(idp, pose); im.alt = ''; b.appendChild(im); b._pose = pose; b._fin = null;
      b.pose = function (n) {
        if (n === b._pose) return; b._pose = n; if (b._fin) b._fin();
        var old = b.querySelector('img:not(.n)'), nx = el('img', 'n'); nx.alt = '';
        var fin = function () { if (b._fin !== fin) return; b._fin = null; nx.className = ''; nx.style.opacity = ''; if (old && old.parentNode) old.remove(); };
        b._fin = fin; var go = function () { void nx.offsetWidth; nx.style.opacity = 1; later(fin, 430); };
        nx.src = sprite(idp, n); b.appendChild(nx); if (nx.complete) go(); else nx.onload = go;
      };
      return b;
    }
    function wPerson(sp, pose) {
      var h = sp.h || (kidH(sp.y) * (sp.adult ? 1.38 : 1));
      var p = el('div', 'sbs-wp' + (sp.flip ? ' flip' : '')); p.style.left = sp.x * 100 + '%'; p.style.top = (sp.y - h) * 100 + '%'; p.style.height = h * 100 + '%'; p.style.zIndex = Math.round(sp.y * 1000);
      p.style.setProperty('--d', (-Math.random() * 3).toFixed(2) + 's');
      p._b = mkBody(sp.id, pose); p.appendChild(p._b); p.pose = function (n) { p._b.pose(n); }; world.appendChild(p); p._id = sp.id; return p;
    }
    var chatters = [];
    S.extras.forEach(function (x) { wPerson(x, x.poses[0]); });
    function walker(w) {
      var at = w.x0, p = wPerson({ id: w.id, x: at, y: w.y, adult: w.adult }, 'stand');
      (function go() {
        if (dead) return;
        var to = at === w.x0 ? w.x1 : w.x0, dist = Math.abs(to - at) * Ww, secs = Math.max(4, dist / 52);
        p.classList.toggle('flip', to < at); p.classList.add('walk'); p.pose('walk');
        p.style.transition = 'left ' + secs + 's linear'; void p.offsetWidth; p.style.left = to * 100 + '%';
        later(function () { at = to; p.classList.remove('walk'); p.classList.remove('flip'); p.pose('stand'); later(go, 3500 + Math.random() * 3500); }, secs * 1000);
      })();
    }
    if (!reduced) S.walkers.forEach(function (w, i) { later(function () { walker(w); }, 800 + i * 2200); });

    /* ----- someone stepping forward onto the overlay (everything else is blurred behind them) ----- */
    function mkActor(idp, adult, pose) {
      var a = { id: idp, adult: adult }, e = el('div', 'sbs-a'), body = mkBody(idp, pose || 'stand'); e.appendChild(body); front.appendChild(e); a.e = e; a.b = body; a.x = 0; a.y = 0; a.h = 0;
      a.pose = function (n) { body.pose(n); a.cur = n; };
      a.nod = function () { e.classList.remove('nod'); void e.offsetWidth; e.classList.add('nod'); };
      a.set = function (x, y, h) { a.x = x; a.y = y; a.h = h; e.style.left = x + 'px'; e.style.top = (y - h) + 'px'; e.style.height = h + 'px'; e.style.zIndex = 5; };
      a.flip = function (b) { e.classList.toggle('flip', !!b); };
      a.move = function (x, y, h, secs, ease) {
        return new Promise(function (res) {
          var s = reduced ? .01 : secs; e.style.transition = 'left ' + s + 's ' + (ease || 'ease-in-out') + ',top ' + s + 's ' + (ease || 'ease-in-out') + ',height ' + s + 's ' + (ease || 'ease-in-out');
          void e.offsetWidth; a.set(x, y, h); later(function () { e.style.transition = ''; res(); }, s * 1000 + 40);
        });
      };
      a.walking = function (on) { e.classList.toggle('walk', !!on); if (on) a.pose('walk'); steps(!!on); };
      a.remove = function () { e.remove(); };
      a.fadeOut = function () { e.style.transition = 'opacity .5s ease'; e.style.opacity = 0; };
      a.flap = function () { };
      return a;
    }
    function demote(a) {
      var tx = camTx(), sp = { id: a.id, x: (a.x - tx) / Ww, y: (a.y - camTop) / Hw, h: a.h / Hw, flip: a.e.classList.contains('flip') };
      var p = wPerson(sp, a.b._pose); a.remove(); return p;
    }
    function promote(p, adult) {
      var r = p.getBoundingClientRect(), a = mkActor(p._id, adult, p._b._pose); a.set(r.left + r.width / 2, r.bottom, r.height); a.flip(p.classList.contains('flip')); if (p.classList.contains('walk')) a.e.classList.add('walk'); p.remove(); return a;
    }
    function focus(on) { if (counterEl) counterEl.style.opacity = on ? 0 : 1; cam.classList.toggle('focus', !!on); muffle(!!on); return wait(on ? 1000 : 900); }

    function bubble(a, text, on) {
      if (!on) { say.classList.remove('on'); return; }
      say.textContent = text; say.className = 'sbs-say'; var right = a.x < vw * .5 + 1;
      say.classList.add(right ? 'r' : 'l');
      var w = say.offsetWidth, x = a.x + (right ? 1 : -1) * (a.h * .27 + 26); x = right ? Math.min(x, vw - w - 12) : Math.max(x, w + 12);
      say.style.left = (right ? x : x - w) + 'px'; say.style.top = (a.y - a.h * .86 - say.offsetHeight / 2) + 'px'; say.classList.add('on');
    }
    function showScore(a, word, s, tryAgain) {
      return new Promise(function (res) {
        var t = tier(s), right = a.x >= vw * .5;
        sc.className = 'sbs-sc t' + t; sc.innerHTML = '<small>' + word + '</small><b><em class="n">0</em><i>%</i></b><u>' + (tryAgain ? 'Try again' : label(s)) + '</u>';
        var w = sc.offsetWidth || 160, x = a.x + (right ? 1 : -1) * (a.h * .27 + 26); x = right ? Math.min(x, vw - w - 12) : Math.max(x, w + 12);
        sc.style.left = (right ? x : x - w) + 'px'; sc.style.top = (a.y - a.h * .9 - 40) + 'px'; sc.classList.add('on');
        var n = sc.querySelector('.n'), t0 = Date.now(), dur = reduced ? 10 : 700;
        (function tick() { var k = Math.min(1, (Date.now() - t0) / dur); n.textContent = Math.round(s * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })();
        later(function () { sc.classList.remove('on'); res(); }, 2300);
      });
    }
    function setCap(t) { cap.classList.remove('on'); if (!t) return; later(function () { cap.textContent = t; cap.classList.add('on'); }, 120); }
    function micOn(on) { mic.classList.toggle('on', !!on); prompt.classList.toggle('on', !!on); }
    function chipState(i, st) { var c = chips.children[i]; if (c) c.className = 'sbs-chip' + (st ? ' ' + st : ''); if (st === 'done' && c) c.firstChild.textContent = '\u2713'; }

    function record(ms) {
      var RM = ms || REC_MS;
      return new Promise(function (resolve) {
        var chunks = [], rec, fin = false, t0 = Date.now();
        try { rec = new MediaRecorder(stream); } catch (e) { resolve(null); return; }
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () { clearTimeout(timer); clearInterval(tick); mic.classList.remove('rec'); bar.classList.remove('on'); mic.onclick = null; resolve(chunks.length ? new Blob(chunks, { type: rec.mimeType || 'audio/webm' }) : null); };
        function stop() { if (fin) return; fin = true; try { rec.stop(); } catch (e) { } }
        mic.classList.add('rec'); bar.classList.add('on'); var fill = bar.firstChild; fill.style.width = '0%';
        var tick = setInterval(function () { fill.style.width = Math.min(100, (Date.now() - t0) / RM * 100) + '%'; }, 60);
        var timer = setTimeout(stop, RM); mic.onclick = stop; rec.start();
      });
    }

    /* ----- the teacher explains the scene ----- */
    /* the opening picture: it settles into view while the teacher says welcome, then opens into the scene */
    async function opening() {
      var t = el('div', 'sbs-title'), im = el('img'); im.alt = ''; im.src = UI + ((window.innerWidth / window.innerHeight > 1) ? 'scenario-title-land.webp' : 'scenario-title-port.webp') + V;
      t.appendChild(im); root.insertBefore(t, start);
      void t.offsetWidth; requestAnimationFrame(function () { t.classList.add('on'); });
      await wait(reduced ? 600 : 5400);
      t.classList.add('open'); await wait(reduced ? 100 : 1300); t.remove();
    }
    /* run small actions at exact moments of the clip that is playing right now */
    function cues(list) {
      var a = cur, done = {}, iv = setInterval(function () {
        if (!a) return; list.forEach(function (c, i) { if (!done[i] && a.currentTime >= c.t) { done[i] = 1; c.fn(); } });
      }, 50);
      return function () { clearInterval(iv); list.forEach(function (c, i) { if (!done[i]) { done[i] = 1; c.fn(); } }); };
    }
    async function briefing() {
      var portrait = !LAND;
      tch.src = UI + 'teacher-hello.webp'; if (portrait) tch.classList.add('mid'); haze.classList.add('on'); void tch.offsetWidth; tch.classList.add('on');
      await wait(900);
      await speak(S.welcome);
      await speak(S.brief[0]);
      /* she glides down, then the list arrives one line at a time as she says it */
      if (portrait) tch.classList.remove('mid');
      card.innerHTML = '<h3>Your mission</h3>' + S.tasks.map(function (t, i) { return '<div class="sbs-row"><b>' + (i + 1) + '</b><div><span>' + t + '</span></div></div>'; }).join('');
      var rows = card.querySelectorAll('.sbs-row');
      var sp = speak(S.brief[1]);
      var cl = [{ t: portrait ? 1.0 : .4, fn: function () { card.classList.add('on'); } }];
      rows.forEach(function (r, i) { var tt = S.cues && S.cues[i] != null ? S.cues[i] : 2.5 + i * 2.6; cl.push({ t: tt, fn: function () { r.classList.add('on'); } }); });
      var all = cues(cl);
      if (S.briefText && cur) {   /* time each line to where it is said in the clip */
        var T0 = S.briefText, ca = cur, fix = function () { var d = ca.duration; if (!(d > 1)) return; var v0 = .35, v1 = Math.max(v0 + 2, d - .5); S.tasks.forEach(function (t, i) { var k = T0.indexOf(t); if (k < 0 || !cl[i + 1]) return; cl[i + 1].t = v0 + (k / T0.length) * (v1 - v0) - .15; }); };
        if (ca.duration > 1) fix(); else ca.addEventListener('loadedmetadata', fix);
      }
      await sp; all();
      await wait(300);
      await speak(S.brief[2]);
      card.classList.remove('on'); tch.classList.remove('on'); haze.classList.remove('on');
      await wait(500);
    }

    /* ----- one phrase: someone comes over, the learner answers, and that answer is scored ----- */
    async function ask(b, a) {
      var best = null, tries = 0, quiet = 0, unscored = false;
      for (;;) {
        tries++;
        micOn(true); prompt.textContent = b.prompt; await wait(350);
        var blob = await record(Math.min(11000, 2600 + 420 * String(b.expected || '').split(/\s+/).length)); micOn(false);
        if (dead) return null;
        if (!blob) { unscored = true; break; }
        prompt.classList.add('on'); prompt.textContent = 'Listening...';
        var r = await scoreBlob(blob, b.expected); prompt.classList.remove('on');
        if (dead) return null;
        if (r.quiet) { quiet++; tries--; setCap("Sorry, I didn't catch that. Say it again!"); await speak(S.louder); continue; }   /* nothing heard: ask again until she speaks, or skips */
        if (r.err) { unscored = true; break; }
        var s = kid(r.score); best = best === null ? s : Math.max(best, s);
        var again = s < PASS && tries < 2;
        if (s >= GOOD) { a.nod(); praise(); }
        await showScore(a, b.expected, s, again);
        if (!again) break;
        setCap('Listen again, then try!'); await speak(S.retry);
        if (b.clip) { bubble(a, b.fr, true); await speak(b.clip, b.fr); bubble(a, '', false); }
      }
      return { id: b.id, expected: b.expected, score: (unscored && best === null) ? null : best, tries: tries, unscored: unscored && best === null };
    }

    /* a person in the world walks to a new spot; the ground line and size change together, so they really walk toward or away from us */
    function wWalk(p, x, y, h, secs, keepWalking) {
      return new Promise(function (res) {
        var curx = parseFloat(p.style.left) / 100, s = reduced ? .01 : secs;
        p.classList.toggle('flip', x < curx); p.classList.add('walk'); p.pose('walk');
        p.style.transition = 'left ' + s + 's linear,top ' + s + 's linear,height ' + s + 's linear'; void p.offsetWidth;
        p.style.left = x * 100 + '%'; p.style.top = (y - h) * 100 + '%'; p.style.height = h * 100 + '%'; p.style.zIndex = Math.round(y * 1000);
        later(function () { p.style.transition = ''; if (!keepWalking) { p.classList.remove('walk'); p.classList.remove('flip'); p.pose('stand'); } res(); }, s * 1000 + 40);
      });
    }
    var REST = { friend: { x: .22, y: .89 }, teacher: { x: .74, y: .745 } };

    async function playBeat(b, idx) {
      var A = S[b.who], a, fromLeft = b.from !== 'right', adult = !!A.adult;
      chipState(idx, 'cur'); setCap(b.capt);
      var told = speak(b.narr);                       /* the teacher's voice sets up the moment */
      if (S.prebaked) {
        var f0 = focus(true); a = mkActor(A.id, adult, 'stand'); a.set(vw * .5, vh * FY, vh * FH);
        a.e.style.opacity = 0; a.e.style.marginTop = '34px'; a.e.style.transition = 'opacity .8s ease, margin-top .9s cubic-bezier(.2,.9,.25,1.12)';
        void a.e.offsetWidth; a.e.style.opacity = 1; a.e.style.marginTop = '0px'; await f0; await told;
        if (dead) return null;
        if (b.clip) { bubble(a, b.fr, true); await speak(b.clip, b.fr); bubble(a, '', false); } else { a.nod(); await wait(600); }
        var res0 = await ask(b, a); if (dead || !res0) return null;
        results.push(res0); chipState(idx, 'done');
        if (b.reply) { a.nod(); bubble(a, b.replyFr, true); await speak(b.reply, b.replyFr); bubble(a, '', false); } else { a.nod(); await wait(900); }
        a.e.style.transition = 'opacity .7s ease, margin-top .7s ease'; a.e.style.opacity = 0; a.e.style.marginTop = '-20px'; await wait(650); a.remove();
        var u0 = focus(false); await u0; setCap(''); return res0;
      }
      var p;
      if (b.again) p = world.querySelector('.sbs-wp[data-who="' + b.who + '"]');
      else {                                          /* they stroll in from the edge of the scene */
        var tx = camTx(), L = -tx / Ww, R = (-tx + vw) / Ww, y = b.who === 'friend' ? .88 : .80, h = kidH(y) * (adult ? 1.38 : 1);
        p = wPerson({ id: A.id, x: fromLeft ? L - .09 : R + .09, y: y, h: h, adult: adult }, 'walk'); p.setAttribute('data-who', b.who);
        await wWalk(p, ((fromLeft ? .30 : .70) * vw - tx) / Ww, y, h, 3.4, true);
      }
      var f = focus(true);                            /* everything else blurs; this person steps forward alone */
      a = promote(p, adult); if (b.again) a.flip(a.x > vw * .5); a.walking(true);
      await a.move(vw * .5, vh * FY, vh * FH, 2, 'cubic-bezier(.3,.7,.4,1)');
      a.walking(false); a.pose('stand'); await f;
      await told;
      if (dead) return null;
      if (b.clip) { bubble(a, b.fr, true); await speak(b.clip, b.fr); bubble(a, '', false); }
      else { a.nod(); await wait(600); }
      var res = await ask(b, a);
      if (dead || !res) return null;
      results.push(res); chipState(idx, 'done');
      if (b.reply) { a.nod(); bubble(a, b.replyFr, true); await speak(b.reply, b.replyFr); bubble(a, '', false); }
      else { a.nod(); await wait(900); }
      /* they fade away on the overlay while the world comes back into focus; nobody walks through anybody */
      var u;
      if (b.again) { a.fadeOut(); await wait(600); a.remove(); u = focus(false); }
      else {
        var r = REST[b.who], rp = wPerson({ id: A.id, x: r.x, y: r.y, h: kidH(r.y) * (adult ? 1.38 : 1), adult: adult }, 'stand');
        rp.setAttribute('data-who', b.who); rp.style.opacity = 0; rp.style.transition = 'opacity .8s ease';
        a.fadeOut(); await wait(550); a.remove(); u = focus(false); void rp.offsetWidth; rp.style.opacity = 1; later(function () { rp.style.transition = ''; rp.style.opacity = ''; }, 900);
      }
      await u; setCap('');
      return res;
    }

    async function ending() {
      var rows = results.filter(function (r) { return r.score !== null; }), tot = rows.length ? Math.round(rows.reduce(function (s, r) { return s + r.score; }, 0) / rows.length) : null;
      await focus(true); root.classList.add('ending');
      tch.src = UI + 'teacher-open.webp'; haze.classList.add('on'); void tch.offsetWidth; tch.classList.add('on');
      var html = '<h3>Your scene</h3>' + S.beats.map(function (b, i) {
        var r = results.filter(function (x) { return x.id === b.id; })[0], v = r && r.score !== null ? r.score : null;
        return '<div class="sbs-row"><b>' + (i + 1) + '</b><div><span>' + b.expected + '</span><u><i data-w="' + (v || 0) + '"></i></u></div><em>' + (v === null ? '--' : v + '%') + '</em></div>';
      }).join('') + '<div class="sbs-tot"><span>Total</span><b>' + (tot === null ? '--' : tot + '%') + '</b></div>';
      card.innerHTML = html; card.classList.add('on');
      var rs = card.querySelectorAll('.sbs-row'); rs.forEach(function (r, i) { later(function () { r.classList.add('on'); var f = r.querySelector('u i'); if (f) f.style.width = f.getAttribute('data-w') + '%'; }, 600 + i * 700); });
      later(function () { card.querySelector('.sbs-tot').classList.add('on'); }, 600 + rs.length * 700);
      await speak(tot !== null && tot >= 60 ? S.endGood : S.endOk);
      cont.classList.add('on');
      await new Promise(function (res) { cont.onclick = res; });
      return tot;
    }

    function finishAll() {
      if (dead) return; dead = true; setCap(''); micOn(false); bedStop();
      timers.forEach(clearTimeout); chatters.forEach(clearInterval); window.removeEventListener('resize', layout);
      try { if (cur) cur.pause(); window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { }
      try { stream && stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { }
      /* a phrase that was skipped counts as zero; a phrase that could not be checked is left out of the average */
      var rows = S.beats.map(function (b) { var r = results.filter(function (x) { return x.id === b.id; })[0]; return r || { id: b.id, expected: b.expected, score: 0, tries: 0, unscored: false, skipped: true }; });
      var sc = rows.filter(function (r) { return r.score !== null; });
      var out = sc.length ? { pct: Math.round(sc.reduce(function (s, r) { return s + r.score; }, 0) / sc.length), beats: rows } : null;
      try { if (out) localStorage.setItem('psS:' + id, JSON.stringify(out)); } catch (e) { }
      root.classList.remove('on'); setTimeout(function () { root.remove(); done && done(out); }, 520);
    }
    skip.onclick = finishAll;

    function begin() {
      var ask = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ? navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }) : Promise.reject();
      ask.then(function (s) { stream = s; }).catch(function () { stream = null; }).then(function () {
        if (!stream && opts && opts.auto) { finishAll(); return; }
        if (!stream) { start.style.display = ''; start.style.opacity = 1; start.innerHTML = '<h2>Microphone needed</h2><p>Please allow the microphone, then open this lesson again.</p>'; var c = el('button', 'sbs-btn', 'Close'); c.onclick = finishAll; start.appendChild(c); return; }
        start.style.opacity = 0; setTimeout(function () { start.remove(); }, 450);
        bedStart();
        (async function () {
          await opening(); await briefing(); chips.style.opacity = 1; await focus(false);
          for (var i = 0; i < S.beats.length; i++) { if (dead) return; var r = await playBeat(S.beats[i], i); if (!r) return; }
          if (dead) return; await ending(); finishAll();
        })().catch(function (e) { console.error('scenario', e); finishAll(); });
      });
    }
    go.onclick = function () { go.disabled = true; begin(); };
    /* straight after the last drill: no card at all, the opening picture comes by itself */
    if (opts && opts.auto) { start.style.display = 'none'; begin(); }
  }

/*SBLPSC*/function lpScene(id){var m=/^(?:lp|ad)(\d\d)-s1$/.exec(id);if(!m)return null;var n=+m[1],c=(window.SBPD_SCN||{})[n];if(!c)return null;var W=window.SBPD_WORDS||{},N=window.SBPD_NEW||{},ks=[N[n+'-2'],N[n+'-3'],N[n+'-4']],i;for(i=0;i<3;i++){if(!W[ks[i]])return null;}var P2='sc'+m[1]+'_',beats=[];var who=c.who||['friend','teacher','friend'],from=['left','right','left'],capt=c.capt||['Your friend is coming!','Your teacher is coming!','Your friend has one more question!'];for(i=0;i<3;i++){beats.push({id:ks[i],who:who[i],from:from[i],again:i===2,expected:W[ks[i]].refA,narr:P2+'n'+(i+1),clip:'../pd/'+ks[i]+'_q',fr:W[ks[i]].refQ,capt:capt[i],prompt:'Answer in French',task:i});}return SCENES[id]={lesson:n,bg:c.bg+'.webp',extras:[],walkers:[],friend:c.friend?{id:c.friend,adult:1}:{id:n%2?'C1-2':'C7-1'},teacher:{id:'AX2-1',adult:1},tasks:c.tasks,chips:c.chips,cues:[2.6,6.0,9.6],welcome:P2+'welcome',brief:[P2+'brief1',P2+'brief2',P2+'brief3'],endGood:'sc_end_good',endOk:'sc_end_ok',retry:'sc_retry',louder:'sc_louder',beats:beats};}
  window.SBScenarioFlow = { run: run, scenes: SCENES, _pass: PASS };
})();
