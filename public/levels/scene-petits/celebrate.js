/* SayBon - Les Petits end-of-lesson celebration.
   SBCelebrate.show({pct, lesson, next})  -> full-screen score: the trophy spins in, the score lands on its ribbon,
   confetti flies (a lot for a great score, a little for a modest one, none for a low one, where the words encourage instead). */
(function () {
  if (window.SBCelebrate) return;
  var RM = false; try { RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var TROPHY = "/assets/placement-v3/r-trophy2.webp";
  var COLORS = ["#ffd23f", "#ff5d8f", "#4cc9f0", "#7bed9f", "#b388ff", "#ff9f43", "#ffffff"];
  var TIERS = {
    3: { fr: "Magnifique !", en: "You were amazing!", n: 230, clip: "k3" },
    2: { fr: "Tr\u00e8s bien !", en: "Great work, well done!", n: 100, clip: "k2" },
    1: { fr: "Bon effort !", en: "Good try. You are getting there!", n: 30, clip: "k1" },
    0: { fr: "On continue !", en: "Every try makes you stronger. Let\u2019s play it again!", n: 0, clip: "k1" }
  };
  function tierOf(p) { return p >= 85 ? 3 : p >= 60 ? 2 : p >= 35 ? 1 : 0; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  var CSS = [
    "@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;600;700;800&display=swap');",
    ".sbc{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;font-family:Nunito,Poppins,system-ui,sans-serif;color:#fff;opacity:0;animation:sbcIn .5s ease forwards;overflow:hidden;--w:min(78vw,52vh,430px)}",
    ".sbc-bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,rgba(40,34,18,.64),rgba(8,10,16,.88) 70%);-webkit-backdrop-filter:blur(16px) saturate(.9);backdrop-filter:blur(16px) saturate(.9)}",
    ".sbc-rays{position:absolute;left:50%;top:40%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(from 0deg,rgba(255,214,120,.16) 0deg 7deg,rgba(255,214,120,0) 7deg 20deg);-webkit-mask-image:radial-gradient(circle,#000 0,transparent 48%);mask-image:radial-gradient(circle,#000 0,transparent 48%);animation:sbcRays 60s linear infinite;opacity:0;transition:opacity 1.2s ease 1.2s}",
    ".sbc.t3 .sbc-rays,.sbc.t2 .sbc-rays{opacity:1}",
    ".sbc-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}",
    ".sbc-stage{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:clamp(6px,1.6vh,14px);padding:max(12px,env(safe-area-inset-top)) 16px max(12px,env(safe-area-inset-bottom));text-align:center}",
    ".sbc-tw{position:relative;width:var(--w);perspective:1100px;animation:sbcFloat 3.6s ease-in-out 2s infinite}",
    ".sbc-glow{position:absolute;left:50%;top:50%;width:120%;height:120%;margin:-60% 0 0 -60%;background:radial-gradient(circle,rgba(255,206,92,.34),rgba(255,206,92,0) 62%);opacity:0;animation:sbcFade 1.2s ease .6s forwards}",
    ".sbc.t0 .sbc-glow{background:radial-gradient(circle,rgba(255,206,92,.16),rgba(255,206,92,0) 62%)}",
    ".sbc-spin{position:relative;transform-origin:50% 55%;opacity:0;animation:sbcSpin 1.3s cubic-bezier(.17,.84,.3,1.08) .35s forwards;filter:drop-shadow(0 14px 26px rgba(0,0,0,.5))}",
    ".sbc-spin img{display:block;width:100%;height:auto;-webkit-user-drag:none;user-select:none}",
    ".sbc-score{position:absolute;left:50%;top:58.6%;transform:translate(-50%,-50%) scale(.5);opacity:0;display:flex;align-items:center;justify-content:center;white-space:nowrap;color:#4a2c06;text-shadow:0 1px 0 rgba(255,255,255,.65);font-weight:800;font-size:calc(var(--w) * .092);line-height:1;letter-spacing:.01em;transition:opacity .5s ease,transform .6s cubic-bezier(.2,.9,.3,1.3)}",
    ".sbc-score small{font-size:.58em;font-weight:700;margin-left:.08em;opacity:.8}",
    ".sbc-score.on{opacity:1;transform:translate(-50%,-50%) scale(1)}",
    ".sbc-score.pop{animation:sbcPop .75s cubic-bezier(.2,.9,.3,1.4)}",
    ".sbc-ring{position:absolute;left:50%;top:58.6%;width:calc(var(--w) * .22);height:calc(var(--w) * .22);margin:calc(var(--w) * -.11) 0 0 calc(var(--w) * -.11);border-radius:50%;border:2px solid rgba(255,214,120,.9);opacity:0;pointer-events:none}",
    ".sbc-ring.go{animation:sbcRing .9s ease-out}",
    ".sbc-fr{font-weight:300;font-size:clamp(1.25rem,4.4vh,1.9rem);letter-spacing:.04em;opacity:0;transform:translateY(8px);transition:opacity .6s ease,transform .6s ease}",
    ".sbc-en{font-weight:400;font-size:clamp(.78rem,2.1vh,.95rem);letter-spacing:.1em;color:rgba(255,255,255,.72);opacity:0;transform:translateY(8px);transition:opacity .6s ease .12s,transform .6s ease .12s;max-width:min(86vw,420px)}",
    ".sbc-btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:clamp(4px,1.4vh,12px);opacity:0;transform:translateY(8px);transition:opacity .6s ease .25s,transform .6s ease .25s}",
    ".sbc-rows{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:min(92vw,560px);opacity:0;transform:translateY(8px);transition:opacity .6s ease .1s,transform .6s ease .1s}",
    ".sbc-r{display:flex;align-items:baseline;gap:7px;padding:7px 13px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font:300 .8rem/1 Nunito,Poppins,system-ui,sans-serif;color:rgba(255,255,255,.88);letter-spacing:.04em}",
    ".sbc-r b{font-weight:700;color:#ffe3a2}",
    ".sbc.show .sbc-rows{opacity:1;transform:none}",
    ".sbc.show .sbc-fr,.sbc.show .sbc-en,.sbc.show .sbc-btns{opacity:1;transform:none}",
    ".sbc-b{font:600 .78rem/1 Nunito,Poppins,system-ui,sans-serif;letter-spacing:.06em;padding:11px 15px;border-radius:999px;cursor:pointer;color:rgba(255,255,255,.9);background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.2);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transition:background .25s,border-color .25s,transform .25s}",
    ".sbc-b:hover{background:rgba(255,255,255,.14);transform:translateY(-1px)}",
    ".sbc-b.pri{color:#ffe3a2;border-color:rgba(255,214,140,.75);background:rgba(255,214,140,.1)}",
    ".sbc-b.pri:hover{background:rgba(255,214,140,.2)}",
    "@keyframes sbcIn{to{opacity:1}}",
    "@keyframes sbcFade{to{opacity:1}}",
    "@keyframes sbcSpin{0%{opacity:0;transform:rotateY(-600deg) scale(.12)}45%{opacity:1}100%{opacity:1;transform:rotateY(0) scale(1)}}",
    "@keyframes sbcFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}",
    "@keyframes sbcPop{0%{transform:translate(-50%,-50%) scale(1)}35%{transform:translate(-50%,-50%) scale(1.28)}100%{transform:translate(-50%,-50%) scale(1)}}",
    "@keyframes sbcRing{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(4.2)}}",
    "@keyframes sbcRays{to{transform:rotate(360deg)}}",
    "@media (prefers-reduced-motion:reduce){.sbc-spin{animation:sbcFade .5s ease .1s forwards}.sbc-tw,.sbc-rays{animation:none}.sbc-score.pop{animation:none}}"
  ].join("");

  function addStyle() {
    if (document.getElementById("sbcCss")) return;
    var s = document.createElement("style"); s.id = "sbcCss"; s.textContent = CSS; document.head.appendChild(s);
  }

  /* ---------- confetti ---------- */
  function Confetti(cv) {
    var cx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 1.5), W = 0, H = 0, P = [], raf = 0, last = 0, alive = true, queued = 1000;
    function size() { W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    size(); window.addEventListener("resize", size);
    function piece(x, y, vx, vy) {
      var kind = Math.random(), s = rnd(6, 12);
      return { x: x, y: y, vx: vx, vy: vy, w: kind < .2 ? s * .42 : s, h: kind < .2 ? s * 2.6 : s * rnd(.5, .85), round: kind > .88, rot: rnd(0, 6.28), vr: rnd(-9, 9), ph: rnd(0, 6.28), fl: rnd(4, 9), col: COLORS[(Math.random() * COLORS.length) | 0], life: rnd(2.8, 4.6), age: 0 };
    }
    function cannon(side, n) {
      var x = side < 0 ? W * .04 : W * .96, y = H * .96, ang0 = side < 0 ? -1.12 : -2.02;
      for (var i = 0; i < n; i++) { var a = ang0 + rnd(-.34, .34), sp = rnd(.6, 1.18) * Math.min(H, 900) * 1.25; P.push(piece(x + rnd(-8, 8), y, Math.cos(a) * sp, Math.sin(a) * sp)); }
    }
    function rain(n) { for (var i = 0; i < n; i++) P.push(piece(rnd(0, W), rnd(-H * .25, -10), rnd(-40, 40), rnd(60, 190))); }
    function step(now) {
      if (!alive) return; raf = requestAnimationFrame(step);
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i]; p.age += dt;
        if (p.age > p.life || p.y > H + 40) { P.splice(i, 1); continue; }
        p.vy += 620 * dt; p.vx *= (1 - .55 * dt); p.vy *= (1 - .42 * dt); p.x += p.vx * dt + Math.sin(p.ph + p.age * 3) * 22 * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        cx.save(); cx.globalAlpha = Math.min(1, (p.life - p.age) * 1.6); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, Math.cos(p.ph + p.age * p.fl)); cx.fillStyle = p.col;
        if (p.round) { cx.beginPath(); cx.arc(0, 0, p.w * .5, 0, 6.283); cx.fill(); } else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        cx.restore();
      }
      if (!P.length && queued <= 0) { alive = false; cx.clearRect(0, 0, W, H); window.removeEventListener("resize", size); }
    }
    last = performance.now(); raf = requestAnimationFrame(step);
    return {
      burst: function (n) { queued--; cannon(-1, n / 2 | 0); cannon(1, n / 2 | 0); },
      rain: function (n) { queued--; rain(n); },
      plan: function (a) { queued = a; },
      stop: function () { alive = false; cancelAnimationFrame(raf); window.removeEventListener("resize", size); }
    };
  }

  function show(o) {
    o = o || {};
    var pct = Math.max(0, Math.min(100, Math.round(+o.pct || 0))), t = tierOf(pct), T = TIERS[t];
    var old = document.querySelector(".sbc"); if (old) old.remove();
    var hidden = []; try { document.querySelectorAll(".ls-card").forEach(function (c) { hidden.push([c, c.style.visibility]); c.style.visibility = "hidden"; }); } catch (e) {}
    addStyle();
    var root = document.createElement("div");
    root.className = "sbc t" + t; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Your score");
    var next = o.next || "";
    var rowsHtml = ""; try { if (o.rows && o.rows.length) rowsHtml = '<div class="sbc-rows">' + o.rows.map(function (r) { return '<span class="sbc-r">' + String(r.label).replace(/[<>&]/g, '') + ' <b>' + Math.round(r.pct) + '%</b></span>'; }).join('') + '</div>'; } catch (e) { }
    var btns = [];
    if (t >= 1) {
      if (next) btns.push('<button type="button" class="sbc-b pri" data-a="next">Next lesson</button>');
      else btns.push('<button type="button" class="sbc-b pri" data-a="back">Back to lessons</button>');
      btns.push('<button type="button" class="sbc-b" data-a="redo">Redo lesson</button>');
      if (next) btns.push('<button type="button" class="sbc-b" data-a="back">Lessons</button>');
    } else {
      btns.push('<button type="button" class="sbc-b pri" data-a="redo">Try again</button>');
      if (next) btns.push('<button type="button" class="sbc-b" data-a="next">Next lesson</button>');
      btns.push('<button type="button" class="sbc-b" data-a="back">Lessons</button>');
    }
    root.innerHTML =
      '<div class="sbc-bg"></div><div class="sbc-rays"></div><canvas class="sbc-cv"></canvas>' +
      '<div class="sbc-stage"><div class="sbc-tw"><div class="sbc-glow"></div>' +
      '<div class="sbc-spin"><img src="' + TROPHY + '" alt="" draggable="false"></div>' +
      '<div class="sbc-ring"></div><div class="sbc-score"><span class="sbc-num">0</span><small>%</small></div></div>' +
      '<div class="sbc-fr">' + T.fr + '</div><div class="sbc-en">' + T.en + '</div>' + rowsHtml + '<div class="sbc-btns">' + btns.join("") + '</div></div>';
    document.body.appendChild(root);

    var score = root.querySelector(".sbc-score"), num = root.querySelector(".sbc-num"), ring = root.querySelector(".sbc-ring");
    var cf = (!RM && T.n) ? Confetti(root.querySelector(".sbc-cv")) : null;
    var timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

    function land() {
      score.classList.add("pop"); ring.classList.add("go");
      if (cf) {
        if (t === 3) { cf.plan(5); cf.burst(T.n * .4); later(function () { cf.burst(T.n * .35); }, 380); later(function () { cf.burst(T.n * .25); }, 760); later(function () { cf.rain(70); }, 500); later(function () { cf.rain(50); }, 1700); }
        else { cf.plan(2); cf.burst(T.n); later(function () { cf.rain(Math.round(T.n * .4)); }, 450); }
      }
      later(function () { root.classList.add("show"); }, 500);
      try {
        var k = 1 + Math.floor(Math.random() * 4), a = new Audio("/audio/feedback/kids-" + T.clip + "-" + k + ".mp3"); a.volume = 1;
        var pr = a.play(); if (pr && pr.catch) pr.catch(function () {});
      } catch (e) {}
    }

    function count() {
      score.classList.add("on");
      if (RM || pct === 0) { num.textContent = pct; land(); return; }
      var t0 = performance.now(), dur = 600 + pct * 11;
      (function tick(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        num.textContent = Math.round(pct * e);
        if (k < 1) requestAnimationFrame(tick); else land();
      })(t0);
    }
    later(count, RM ? 300 : 1500);

    root.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest(".sbc-b"); if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "next" && next) { location.href = next; }
      else if (a === "back") { location.href = "./"; }
      else if (a === "redo") {
        try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("psL1:") === 0 || k.indexOf("psResume:") === 0 || k.indexOf("psK:") === 0) localStorage.removeItem(k); }); } catch (e) {}
        location.reload();
      }
    });
    return { close: function () { timers.forEach(clearTimeout); if (cf) cf.stop(); root.remove(); hidden.forEach(function (h) { h[0].style.visibility = h[1]; }); } };
  }

  window.SBCelebrate = { show: show, tier: tierOf };
})();
