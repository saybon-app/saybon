/* La Pause kit: two hands-on activities.
   SALON: a client asks (you hear it) for a hairstyle; you pick it from four pictures, her hair changes, then she asks for a tool and you use it.
   CHORES: four messes in the room; pick the right tool for each and clean it up. Endless rounds, no scores, no timers. */
(function () {
  "use strict";
  var LP = window.LP, K = LP.kit, el = K.el, word = K.word, ENG = K.engines, SH = "/assets/la-pause/shop/";
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function pick(arr, n) { var a = arr.slice(), o = []; while (o.length < n && a.length) o.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return o; }
  function shuffle(a) { return pick(a, a.length); }
  function art(name) { var s = el("span", "lp-sl-art"); s.innerHTML = LP.art(name, LP.artDefault[name]); return s; }
  function img(n) { var i = el("img"); i.src = SH + n + ".webp"; i.alt = ""; i.draggable = false; return i; }
  function sparkle(host) { for (var i = 0; i < 9; i++) { var s = el("i", "lp-sl-sp"); s.style.setProperty("--a", (i * 40) + "deg"); s.style.setProperty("--d", (30 + Math.random() * 40) + "px"); host.appendChild(s); (function (x) { setTimeout(function () { x.remove(); }, 900); })(s); } }

  /* ---------------- SALON ---------------- */
  var K2 = { /* code-drawn salon tools that LP.art does not have */
    clippers: '<svg viewBox="0 0 100 100"><rect x="34" y="8" width="32" height="26" rx="5" fill="#9aa3ad" stroke="#555d66" stroke-width="3"/><path d="M36 12h28M36 17h28M36 22h28M36 27h28" stroke="#6b737c" stroke-width="2"/><rect x="30" y="32" width="40" height="58" rx="14" fill="#e2483d" stroke="#8d1f19" stroke-width="3"/><circle cx="50" cy="52" r="7" fill="#fff" stroke="#8d1f19" stroke-width="2"/><rect x="42" y="68" width="16" height="8" rx="3" fill="#8d1f19"/></svg>',
    razor: '<svg viewBox="0 0 100 100"><rect x="44" y="40" width="12" height="52" rx="5" fill="#3d7bd9" stroke="#1d4a8f" stroke-width="3"/><path d="M24 40h52l-4-18H28z" fill="#cfd5db" stroke="#6b737c" stroke-width="3"/><path d="M30 30h40" stroke="#8a929a" stroke-width="3"/></svg>',
    curler: '<svg viewBox="0 0 100 100"><rect x="38" y="42" width="18" height="52" rx="8" fill="#f06aa0" stroke="#a02e62" stroke-width="3"/><rect x="26" y="8" width="42" height="30" rx="15" fill="#c9ced4" stroke="#69707a" stroke-width="3"/><rect x="40" y="22" width="30" height="8" rx="4" fill="#8e969f"/></svg>',
    rollers: '<svg viewBox="0 0 100 100"><g stroke="#8a3a88" stroke-width="3"><rect x="10" y="30" width="30" height="44" rx="15" fill="#d98ad8"/><rect x="36" y="22" width="30" height="44" rx="15" fill="#f2b3ee"/><rect x="60" y="34" width="30" height="44" rx="15" fill="#c46bc4"/></g><g stroke="#fff" stroke-width="2.5" opacity=".7"><path d="M14 44h22M14 54h22M14 64h22M40 36h22M40 46h22M40 56h22M64 48h22M64 58h22M64 68h22"/></g></svg>',
    tie: '<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="30" fill="none" stroke="#e2483d" stroke-width="12"/><circle cx="50" cy="52" r="30" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 10" opacity=".7"/></svg>',
    pins: '<svg viewBox="0 0 100 100"><g fill="none" stroke="#6b4a2a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 14v58q0 14 12 14t12-14V30"/><path d="M52 18v54q0 14 12 14t12-14V34"/></g><g fill="#c9a24a"><circle cx="22" cy="12" r="5"/><circle cx="52" cy="16" r="5"/></g></svg>',
    laque: '<svg viewBox="0 0 100 100"><rect x="32" y="30" width="36" height="62" rx="8" fill="#d63a9a" stroke="#8a1f60" stroke-width="3"/><rect x="38" y="14" width="24" height="18" rx="3" fill="#cfd5db" stroke="#69707a" stroke-width="3"/><circle cx="50" cy="52" r="9" fill="#fff" opacity=".85"/><g fill="#d63a9a" opacity=".6"><circle cx="76" cy="14" r="3"/><circle cx="84" cy="22" r="3"/><circle cx="72" cy="24" r="2.5"/></g></svg>',
    gel: '<svg viewBox="0 0 100 100"><rect x="30" y="22" width="40" height="66" rx="10" fill="#3fc1c9" stroke="#1f7d84" stroke-width="3"/><rect x="38" y="10" width="24" height="14" rx="3" fill="#1f7d84"/><rect x="38" y="40" width="24" height="26" rx="6" fill="#fff" opacity=".85"/></svg>',
    oil: '<svg viewBox="0 0 100 100"><path d="M42 10h16v14l10 14v44q0 8-8 8H40q-8 0-8-8V38l10-14z" fill="#f2b84b" stroke="#a36a14" stroke-width="3"/><path d="M38 56h24v22H38z" fill="#fff" opacity=".8"/><circle cx="50" cy="67" r="6" fill="#f2b84b"/></svg>',
    cond: '<svg viewBox="0 0 100 100"><rect x="30" y="26" width="40" height="64" rx="10" fill="#8e5bc4" stroke="#512a86" stroke-width="3"/><rect x="38" y="10" width="24" height="18" rx="3" fill="#512a86"/><rect x="38" y="44" width="24" height="26" rx="6" fill="#fff" opacity=".85"/></svg>',
    cape: '<svg viewBox="0 0 100 100"><path d="M34 12h32l22 72q-38 12-76 0z" fill="#5b6ee0" stroke="#2c3a91" stroke-width="3"/><path d="M34 12q16 14 32 0" fill="none" stroke="#2c3a91" stroke-width="3"/><circle cx="50" cy="20" r="3" fill="#fff"/></svg>',
    dye: '<svg viewBox="0 0 100 100"><path d="M14 52h58l-8 34q-2 6-8 6H30q-6 0-8-6z" fill="#e8e8f0" stroke="#69707a" stroke-width="3"/><ellipse cx="43" cy="52" rx="29" ry="8" fill="#e23d8f" stroke="#8d1f56" stroke-width="3"/><path d="M62 46L88 10" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/><path d="M58 52l8-12 10 6-6 12z" fill="#e23d8f" stroke="#8d1f56" stroke-width="2"/></svg>',
    wide: '<svg viewBox="0 0 100 100"><rect x="8" y="22" width="84" height="16" rx="6" fill="#2fa66b" stroke="#17663f" stroke-width="3"/><g stroke="#17663f" stroke-width="5" stroke-linecap="round"><path d="M18 38v46M34 38v46M50 38v46M66 38v46M82 38v46"/></g></svg>',
    pick: '<svg viewBox="0 0 100 100"><rect x="38" y="56" width="24" height="38" rx="8" fill="#222" stroke="#000" stroke-width="2"/><g stroke="#222" stroke-width="6" stroke-linecap="round"><path d="M16 12v44M32 12v44M48 12v44M64 12v44M80 12v44"/></g><rect x="10" y="50" width="76" height="12" rx="5" fill="#333"/></svg>'
  };
  var STYLES = null, TOOLS = null;
  function toolArt(id) { var s = el("span", "lp-sl-art"); if (K2[id]) s.innerHTML = K2[id]; else { var n = id === "tie" ? "clip" : id; s.innerHTML = LP.art(n, LP.artDefault[n]); } return s; }
  ENG.salon = function (h, a, def, api) {
    var sh = K.shell(h, a, def.scene || "salon", api), body = sh.body;
    body.className = "lp-as-body lp-sl-room";
    function say(o) { return api.say(word(h, a, { fr: o.fr, en: o.en || "" })); }
    var last = -1, byId = {};
    function round() {
      body.innerHTML = "";
      var want = Math.floor(Math.random() * STYLES.length); if (want === last) want = (want + 5) % STYLES.length; last = want; var S = STYLES[want], T = byId[S.tool];
      var left = el("div", "lp-sl-client"), right = el("div", "lp-sl-side");
      var head = el("div", "lp-sl-head"); head.innerHTML = '<svg viewBox="0 0 200 220"><ellipse cx="100" cy="115" rx="62" ry="76" fill="#f0c39a" stroke="#6b3d22" stroke-width="5"/><ellipse cx="36" cy="120" rx="12" ry="18" fill="#f0c39a" stroke="#6b3d22" stroke-width="5"/><ellipse cx="164" cy="120" rx="12" ry="18" fill="#f0c39a" stroke="#6b3d22" stroke-width="5"/><circle cx="76" cy="115" r="7" fill="#3a2a22"/><circle cx="124" cy="115" r="7" fill="#3a2a22"/><path d="M80 152q20 20 40 0" fill="none" stroke="#6b3d22" stroke-width="5" stroke-linecap="round"/></svg>';
      var bub = el("button", "lp-sl-bub"); bub.type = "button"; bub.innerHTML = "<small></small><b></b><em></em>";
      function bubble(en, fr, hint, sound) { bub.hidden = false; bub.children[0].textContent = en; bub.children[1].textContent = fr; bub.children[2].textContent = hint || ""; bub.onclick = function () { say(sound || { fr: fr, en: en }); }; }
      left.appendChild(bub); left.appendChild(head);
      function stage1() {
        right.innerHTML = ""; bubble(S.want.en, S.want.fr, "", S.want); say(S.want);
        var opts = shuffle([S].concat(pick(STYLES.filter(function (x) { return x !== S; }), 3))), grid = el("div", "lp-sl-opts");
        opts.forEach(function (o) {
          var b = el("button", "lp-sl-opt"); b.type = "button"; b.appendChild(img(o.img));
          b.onclick = function () {
            if (o !== S) { b.classList.add("no"); setTimeout(function () { b.classList.remove("no"); }, 500); say(S.want); return; }
            grid.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
            head.innerHTML = ""; head.appendChild(img(S.img)); head.classList.add("done"); sparkle(head); bub.hidden = true;
            say({ fr: S.fr, en: S.en }); sleep(1700).then(stage2);
          };
          grid.appendChild(b);
        });
        right.appendChild(grid);
      }
      function stage2() {
        right.innerHTML = ""; bubble(S.hint.en, S.hint.fr, T.give.fr, T.give);
        say(S.hint).then(function () { return sleep(300); }).then(function () { return say(T.give); });
        var opts = shuffle([T].concat(pick(TOOLS.filter(function (x) { return x !== T; }), 3))), grid = el("div", "lp-sl-opts tools");
        opts.forEach(function (o) {
          var b = el("button", "lp-sl-opt"); b.type = "button"; b.appendChild(toolArt(o.id)); var nm = el("span", "lp-sl-onm", o.fr); b.appendChild(nm);
          b.onclick = function () {
            say({ fr: o.fr, en: o.en });
            if (o !== T) { b.classList.add("no"); setTimeout(function () { b.classList.remove("no"); }, 500); return; }
            grid.querySelectorAll("button").forEach(function (x) { x.disabled = true; }); b.classList.add("use"); head.classList.add("styled"); sparkle(head); bub.hidden = true;
            sleep(1500).then(function () { return say({ fr: "Merci !", en: "Thank you!" }); }); sleep(3300).then(fin);
          };
          grid.appendChild(b);
        });
        right.appendChild(grid);
      }
      function fin() {
        right.innerHTML = "";
        var nx = el("button", "lp-sl-next"); nx.type = "button"; nx.setAttribute("aria-label", "Next client"); nx.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>';
        nx.onclick = round; right.appendChild(nx); say({ fr: "Quelle belle coiffure !", en: "What a lovely hairstyle!" });
      }
      body.appendChild(left); body.appendChild(right); stage1();
    }
    fetch("/la-pause/salon.json?v=1128q").then(function (r) { return r.json(); }).then(function (d) { STYLES = d.styles; TOOLS = d.tools; TOOLS.forEach(function (t) { byId[t.id] = t; }); round(); });
  };

  /* ---------------- CHORES ---------------- */
  var MESS = {
    dust: { fr: "la poussière", en: "the dust", tool: "duster", svg: '<svg viewBox="0 0 120 80"><rect x="8" y="52" width="104" height="10" rx="4" fill="#9b7a52"/><g fill="#b9b2a8" stroke="#8d867b" stroke-width="2"><circle cx="30" cy="44" r="11"/><circle cx="50" cy="40" r="14"/><circle cx="74" cy="44" r="10"/><circle cx="92" cy="46" r="8"/></g></svg>' },
    crumbs: { fr: "les miettes", en: "the crumbs", tool: "broom", svg: '<svg viewBox="0 0 120 80"><rect x="4" y="50" width="112" height="22" rx="4" fill="#d9b98a"/><g fill="#8b5a2b"><circle cx="20" cy="58" r="4"/><circle cx="38" cy="64" r="3"/><circle cx="56" cy="57" r="5"/><circle cx="74" cy="65" r="3"/><circle cx="92" cy="58" r="4"/><circle cx="104" cy="66" r="3"/></g><path d="M44 30q10-12 22 0q-8 10-22 0z" fill="#6aa84f" stroke="#3f7a2d" stroke-width="2"/></svg>' },
    spill: { fr: "la flaque", en: "the spill", tool: "mop", svg: '<svg viewBox="0 0 120 80"><rect x="4" y="50" width="112" height="22" rx="4" fill="#d9b98a"/><path d="M26 58q4-14 28-12q30-8 40 8q8 12-20 14q-20 6-40 2q-16-2-8-12z" fill="#7fc4ee" stroke="#3f8fc4" stroke-width="3"/><ellipse cx="52" cy="54" rx="10" ry="3" fill="#d8f0fc"/></svg>' },
    window: { fr: "la vitre sale", en: "the dirty window", tool: "spray", svg: '<svg viewBox="0 0 120 80"><rect x="22" y="6" width="76" height="68" rx="4" fill="#cfe8f7" stroke="#8a6a3a" stroke-width="6"/><path d="M60 6v68M22 40h76" stroke="#8a6a3a" stroke-width="4"/><g fill="#8e8a82" opacity=".75"><ellipse cx="44" cy="26" rx="14" ry="8"/><ellipse cx="78" cy="52" rx="14" ry="9"/><ellipse cx="46" cy="58" rx="9" ry="5"/></g></svg>' },
    laundry: { fr: "le linge sale", en: "the dirty laundry", tool: "basket", imgs: ["tops-01", "bottoms-03", "tops-05"] },
    creased: { fr: "le linge froissé", en: "the creased shirt", tool: "iron", imgs: ["tops-03"], wrinkles: 1 },
    sticky: { fr: "la table collante", en: "the sticky table", tool: "sponge", svg: '<svg viewBox="0 0 120 80"><rect x="8" y="34" width="104" height="12" rx="4" fill="#b98a56"/><rect x="18" y="46" width="8" height="26" fill="#9b7040"/><rect x="94" y="46" width="8" height="26" fill="#9b7040"/><g fill="#d6336c" opacity=".85"><ellipse cx="38" cy="32" rx="12" ry="5"/><ellipse cx="72" cy="31" rx="9" ry="4"/><circle cx="92" cy="30" r="5"/></g></svg>' }
  };
  var TOOLSC = ["duster", "broom", "mop", "spray", "basket", "iron", "sponge", "vacuum", "bucket", "gloves"];
  var TFR = { duster: ["le plumeau", "the feather duster"], broom: ["le balai", "the broom"], mop: ["la serpillière", "the mop"], spray: ["le vaporisateur", "the spray bottle"], basket: ["le panier à linge", "the laundry basket"],
    iron: ["le fer à repasser", "the iron"], sponge: ["l'éponge", "the sponge"], vacuum: ["l'aspirateur", "the vacuum cleaner"], bucket: ["le seau", "the bucket"], gloves: ["les gants", "the gloves"] };
  ENG.chores = function (h, a, def, api) {
    var sh = K.shell(h, a, def.scene || "chores", api), body = sh.body;
    body.className = "lp-as-body lp-ch-room";
    function say(fr, en) { return api.say(word(h, a, { fr: fr, en: en || "" })); }
    function round() {
      body.innerHTML = "";
      var keys = pick(Object.keys(MESS), 4), sel = null, left = keys.length;
      var room = el("div", "lp-ch-mess"), tray = el("div", "lp-ch-tray");
      keys.forEach(function (k) {
        var M = MESS[k], b = el("button", "lp-ch-m"); b.type = "button";
        if (M.svg) b.innerHTML = M.svg; else { var st = el("div", "lp-ch-pile" + (M.wrinkles ? " wr" : "")); M.imgs.forEach(function (n) { st.appendChild(img(n)); }); b.appendChild(st); }
        var cap = el("span", "lp-ch-cap", M.fr); b.appendChild(cap);
        b.onclick = function () {
          if (b.disabled || b.classList.contains("clean")) return;
          if (!sel) { say(M.fr, M.en); return; }
          if (sel.name !== M.tool) { b.classList.add("no"); setTimeout(function () { b.classList.remove("no"); }, 500); sel.btn.classList.add("no"); setTimeout(function () { sel.btn.classList.remove("no"); }, 500); return; }
          var used = sel; sel = null; tray.querySelectorAll(".sel").forEach(function (x) { x.classList.remove("sel"); }); used.btn.classList.add("use");
          b.classList.add("clean"); sparkle(b); setTimeout(function () { used.btn.classList.remove("use"); b.disabled = true; b.classList.add("gone"); }, 900);
          left--; if (!left) setTimeout(fin, 1300);
        };
        room.appendChild(b);
      });
      var need = keys.map(function (k) { return MESS[k].tool; }), tools = shuffle(need.concat(pick(TOOLSC.filter(function (t) { return need.indexOf(t) < 0; }), Math.max(0, 6 - need.length))));
      tools.forEach(function (t) {
        var b = el("button", "lp-ch-t"); b.type = "button"; b.appendChild(art(t)); b.appendChild(el("span", "lp-ch-tn", TFR[t][0]));
        b.onclick = function () { tray.querySelectorAll(".sel").forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); sel = { name: t, btn: b }; say(TFR[t][0], TFR[t][1]); };
        tray.appendChild(b);
      });
      function fin() {
        body.innerHTML = ""; var box = el("div", "lp-ch-done"); box.innerHTML = '<b>C’est propre !</b><i>It’s clean!</i>';
        var nx = el("button", "lp-sl-next"); nx.type = "button"; nx.setAttribute("aria-label", "Next"); nx.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>';
        nx.onclick = round; box.appendChild(nx); body.appendChild(box); say("C'est propre !", "It's clean!");
      }
      body.appendChild(room); body.appendChild(tray);
      setTimeout(function () { say("Faisons le ménage !", "Let's do the housekeeping!"); }, 400);
    }
    round();
  };
})();
