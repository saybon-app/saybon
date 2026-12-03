/* SayBon lesson bed: a calm, slow instrumental (no singing) under the whole lesson, very quiet.
   - Loops for the entire lesson and carries on from where it left off when the next lesson page opens.
   - Starts on the first tap (phones and browsers block sound until then) and fades in and out.
   - Pauses when the tab is hidden, and ducks to silence while the microphone is open for recording.
   - Respects the learner's setting: localStorage "saybon_music" = "off" turns it off.
   - Pages can opt out with window.__NO_LESSON_BED = true. API: LessonBed.start/pause/resume/stop */
(function () {
  if (window.LessonBed || window.__NO_LESSON_BED) return;
  var SRC = "/assets/audio/lesson-jazz.mp3", LEVEL = 0.07, FADE = 1400, SK = "lessonbed_t";
  var a = null, ctx = null, gain = null, wanted = false, paused = false, ducks = 0, armed = false, fadeT = null, stopT = null, level = 0;

  function allowed() { try { return localStorage.getItem("saybon_music") !== "off"; } catch (e) { return true; } }
  function target() { return (wanted && !paused && !ducks && allowed() && !document.hidden) ? LEVEL : 0; }

  function make() {
    if (a) return;
    a = new Audio(SRC); a.loop = true; a.preload = "auto"; a.setAttribute("playsinline", "");
    var AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      /* a gain node sets the volume on iPhones too (they ignore audio.volume) */
      try { ctx = new AC(); var s = ctx.createMediaElementSource(a); gain = ctx.createGain(); gain.gain.value = 0; s.connect(gain); gain.connect(ctx.destination); }
      catch (e) { ctx = null; gain = null; }
    }
    if (!gain) a.volume = 0;
    var t = 0; try { t = parseFloat(sessionStorage.getItem(SK) || "0") || 0; } catch (e) {}
    if (t > 0) a.addEventListener("loadedmetadata", function () { try { if (t < a.duration) a.currentTime = t; } catch (e) {} });
    setInterval(save, 2000); window.addEventListener("pagehide", save);
  }
  function save() { try { if (a && !a.paused) sessionStorage.setItem(SK, String(a.currentTime || 0)); } catch (e) {} }

  function ramp(to) {
    if (gain) {
      try { gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(to, ctx.currentTime, FADE / 3000); } catch (e) { gain.gain.value = to; }
      level = to; return;
    }
    clearInterval(fadeT);
    fadeT = setInterval(function () {
      var d = to - level;
      if (Math.abs(d) < 0.004) { level = to; try { a.volume = level; } catch (e) {} clearInterval(fadeT); return; }
      level += d > 0 ? Math.min(d, 0.006) : Math.max(d, -0.006); try { a.volume = Math.max(0, Math.min(1, level)); } catch (e) {}
    }, 60);
  }

  function update() {
    if (!a) return;
    var to = target();
    clearTimeout(stopT);
    if (to > 0) {
      try { if (ctx && ctx.state !== "running") { var r = ctx.resume(); if (r && r.then) r.then(function () { if (ctx.state !== "running") arm(); }, arm); } } catch (e) {}
      var p = a.play(); if (p && p.catch) p.catch(arm);
      ramp(to);
    } else {
      ramp(0);
      if (!ducks) stopT = setTimeout(function () { if (target() === 0) { try { a.pause(); } catch (e) {} } }, FADE + 300);
    }
  }

  /* browsers only allow sound after a tap, so the first tap starts it */
  function arm() {
    if (armed) return; armed = true;
    var go = function () {
      if (!wanted) return;
      var done = function () { cleanup(); update(); };
      var rs = Promise.resolve();
      try { if (ctx && ctx.state !== "running") rs = ctx.resume(); } catch (e) {}
      var p;
      try { p = a.play(); } catch (e) { p = Promise.reject(e); }
      /* A rejected AudioContext resume must not cancel a successful media play.
         Keep the gesture listeners until audio.play() itself succeeds. */
      Promise.resolve(p).then(function () {
        return Promise.resolve(rs).catch(function () {});
      }).then(function () { setTimeout(done, 50); }).catch(function () {});
    };
    var cleanup = function () { armed = false; ["pointerdown", "keydown", "touchend", "click"].forEach(function (ev) { document.removeEventListener(ev, go, true); }); };
    ["pointerdown", "keydown", "touchend", "click"].forEach(function (ev) { document.addEventListener(ev, go, true); });
  }

  var api = {
    start: function () { wanted = true; paused = false; if (!allowed()) return; make(); update(); },
    pause: function () { paused = true; update(); },
    resume: function () { paused = false; if (wanted && allowed()) { make(); update(); } },
    stop: function () { wanted = false; update(); }
  };
  window.LessonBed = api;

  document.addEventListener("visibilitychange", update);

  /* duck to silence while the learner's microphone is open (so the recording stays clean) */
  try {
    var md = navigator.mediaDevices;
    if (md && md.getUserMedia) {
      var og = md.getUserMedia.bind(md);
      md.getUserMedia = function () {
        return og.apply(null, arguments).then(function (st) {
          try {
            ducks++; update();
            var iv = setInterval(function () {
              var live = st.getTracks().some(function (t) { return t.readyState === "live"; });
              if (!live) { clearInterval(iv); ducks = Math.max(0, ducks - 1); update(); }
            }, 400);
          } catch (e) {}
          return st;
        });
      };
    }
  } catch (e) {}

  /* lesson pages start it by themselves */
  if (!window.__LESSON_BED_MANUAL) api.start();
})();
