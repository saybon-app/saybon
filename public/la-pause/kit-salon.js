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
  var STYLES = [["hair-01", "les cheveux courts", "short hair"], ["hair-02", "les cheveux longs", "long hair"], ["hair-03", "les cheveux bouclés", "curly hair"], ["hair-04", "les cheveux afro", "afro hair"],
    ["hair-05", "les tresses collées", "cornrows"], ["hair-06", "la queue de cheval", "the ponytail"], ["hair-07", "le chignon", "the bun"], ["hair-08", "le carré", "the bob cut"],
    ["hair-09", "les nattes", "the plaits"], ["hair-10", "les dreadlocks", "the dreadlocks"], ["hair-11", "la frange", "the fringe"], ["hair-12", "les couettes", "the pigtails"],
    ["hair-13", "les twists", "the twists"], ["hair-14", "les cheveux ondulés", "wavy hair"], ["hair-15", "la coupe rasée", "the buzz cut"], ["hair-16", "le petit chignon", "the top knot"]];
  var TOOLS = [["comb", "le peigne", "the comb"], ["brush", "la brosse", "the brush"], ["scissors", "les ciseaux", "the scissors"], ["clip", "la pince à cheveux", "the hair clip"],
    ["dryer", "le sèche-cheveux", "the hairdryer"], ["straightener", "le lisseur", "the straightener"], ["mirror", "le miroir", "the mirror"]];
  ENG.salon = function (h, a, def, api) {
    var sh = K.shell(h, a, def.scene || "salon", api), body = sh.body;
    body.className = "lp-as-body lp-sl-room";
    function say(fr, en) { return api.say(word(h, a, { fr: fr, en: en || "" })); }
    var last = -1;
    function round() {
      body.innerHTML = "";
      var want = Math.floor(Math.random() * STYLES.length); if (want === last) want = (want + 5) % STYLES.length; last = want; var S = STYLES[want];
      var tool = TOOLS[Math.floor(Math.random() * TOOLS.length)];
      var left = el("div", "lp-sl-client"), right = el("div", "lp-sl-side");
      var head = el("div", "lp-sl-head"); head.innerHTML = '<svg viewBox="0 0 200 220"><ellipse cx="100" cy="115" rx="62" ry="76" fill="#f0c39a" stroke="#6b3d22" stroke-width="5"/><ellipse cx="36" cy="120" rx="12" ry="18" fill="#f0c39a" stroke="#6b3d22" stroke-width="5"/><ellipse cx="164" cy="120" rx="12" ry="18" fill="#f0c39a" stroke="#6b3d22" stroke-width="5"/><circle cx="76" cy="115" r="7" fill="#3a2a22"/><circle cx="124" cy="115" r="7" fill="#3a2a22"/><path d="M80 152q20 20 40 0" fill="none" stroke="#6b3d22" stroke-width="5" stroke-linecap="round"/></svg>';
      var bub = el("button", "lp-sl-bub"); bub.type = "button"; bub.innerHTML = "<small>Je voudrais</small><b></b>"; bub.lastChild.textContent = S[1];
      bub.onclick = function () { say(S[1], S[2]); };
      left.appendChild(bub); left.appendChild(head);
      var msg = el("div", "lp-sl-step");
      function stage1() {
        right.innerHTML = ""; msg.textContent = "";
        var opts = shuffle([S].concat(pick(STYLES.filter(function (x) { return x !== S; }), 3))), grid = el("div", "lp-sl-opts");
        opts.forEach(function (o) {
          var b = el("button", "lp-sl-opt"); b.type = "button"; b.appendChild(img(o[0]));
          b.onclick = function () {
            if (o !== S) { b.classList.add("no"); setTimeout(function () { b.classList.remove("no"); }, 500); say(S[1], S[2]); return; }
            grid.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
            head.innerHTML = ""; head.appendChild(img(S[0])); head.classList.add("done"); sparkle(head); bub.hidden = true;
            say("Voilà !", "There you go!").then ? 0 : 0;
            sleep(1500).then(function () { stage2(); });
          };
          grid.appendChild(b);
        });
        right.appendChild(grid);
      }
      function stage2() {
        right.innerHTML = ""; bub.hidden = false; bub.firstChild.textContent = "Je voudrais"; bub.lastChild.textContent = tool[1]; bub.onclick = function () { say(tool[1], tool[2]); }; say(tool[1], tool[2]);
        var opts = shuffle([tool].concat(pick(TOOLS.filter(function (x) { return x !== tool; }), 3))), grid = el("div", "lp-sl-opts tools");
        opts.forEach(function (o) {
          var b = el("button", "lp-sl-opt"); b.type = "button"; b.appendChild(art(o[0]));
          b.onclick = function () {
            if (o !== tool) { b.classList.add("no"); setTimeout(function () { b.classList.remove("no"); }, 500); say(tool[1], tool[2]); return; }
            grid.querySelectorAll("button").forEach(function (x) { x.disabled = true; }); b.classList.add("use"); head.classList.add("styled"); sparkle(head);
            sleep(900).then(function () { return say("Merci !", "Thank you!"); }); sleep(2600).then(function () { fin(); });
          };
          grid.appendChild(b);
        });
        right.appendChild(grid);
      }
      function fin() {
        right.innerHTML = ""; bub.hidden = true;
        var nx = el("button", "lp-sl-next"); nx.type = "button"; nx.setAttribute("aria-label", "Next client"); nx.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>';
        nx.onclick = round; right.appendChild(nx); say("Quelle belle coiffure !", "What a lovely hairstyle!");
      }
      body.appendChild(left); body.appendChild(right); stage1(); setTimeout(function () { say(S[1], S[2]); }, 500);
    }
    round();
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
