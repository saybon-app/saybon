/* La Pause kit: the dressing room. Pick a person (36 to choose from), tap clothes, hear the word, see it go on.
   No scores, no timers, no instructions. Clothes are fitted to every body from the measurements in people/meta.json. */
(function () {
  "use strict";
  var LP = window.LP, K = LP.kit, el = K.el, word = K.word, ENG = K.engines, A = "/assets/la-pause/";
  var BM = null, IM = null, loading = null;
  function boot() {
    return loading || (loading = Promise.all([
      fetch(A + "people/meta.json?v=2").then(function (r) { return r.json(); }),
      fetch(A + "items-meta.json?v=1").then(function (r) { return r.json(); })
    ]).then(function (r) { BM = r[0]; IM = r[1]; }));
  }

  /* ---------- the people ---------- */
  var GROUPS = [
    { t: "Enfants", ids: ["kid-girl-1", "kid-girl-2", "kid-girl-3", "kid-girl-4", "kid-boy-1", "kid-boy-2", "kid-boy-3", "kid-boy-4"] },
    { t: "Femmes", ids: ["w-slim-1", "w-slim-2", "w-slim-3", "w-slim-4", "w-avg-1", "w-avg-2", "w-avg-3", "w-avg-4", "w-full-1", "w-full-2", "w-full-3", "w-full-4"] },
    { t: "Hommes", ids: ["m-slim-1", "m-slim-2", "m-slim-3", "m-slim-4", "m-avg-1", "m-avg-2", "m-avg-3", "m-avg-4", "m-full-1", "m-full-2", "m-full-3", "m-full-4"] },
    { t: "Seniors", ids: ["old-w-1", "old-w-2", "old-m-1", "old-m-2"] }
  ];
  function isKid(id) { return /^kid/.test(id); }
  function isWoman(id) { return /^(w-|kid-girl|old-w)/.test(id); }

  /* ---------- the wardrobe: file, slot, the French word (new words go in vocab/shopping.json "wardrobe") ---------- */
  var W = [
    ["tee-yellow", "top", "le t-shirt", "the t-shirt"], ["tee-blue", "top", "le t-shirt", "the t-shirt"], ["tee-red", "top", "le t-shirt", "the t-shirt"], ["tee-green", "top", "le t-shirt", "the t-shirt"],
    ["shirt-blue", "top", "la chemise", "the shirt"], ["shirt-white", "top", "la chemise", "the shirt"], ["blouse-pink", "top", "la chemise", "the shirt"], ["blouse-white", "top", "la chemise", "the shirt"],
    ["sweater-cream", "top", "le pull", "the sweater"], ["sweater-navy", "top", "le pull", "the sweater"], ["hoodie-yellow", "top", "le pull", "the sweater"], ["hoodie-blue", "top", "le pull", "the sweater"],
    ["skirt-pink", "bottom", "la jupe", "the skirt"], ["skirt-navy", "bottom", "la jupe", "the skirt"],
    ["jeans-light", "bottom", "le jean", "the jeans"], ["jeans-dark", "bottom", "le jean", "the jeans"], ["pants-beige", "bottom", "le pantalon", "the trousers"], ["pants-black", "bottom", "le pantalon", "the trousers"],
    ["shorts-khaki", "bottom", "le short", "the shorts"], ["shorts-blue", "bottom", "le short", "the shorts"],
    ["dress-yellow", "dress", "la robe", "the dress"], ["dress-pink", "dress", "la robe", "the dress"], ["dress-purple", "dress", "la robe", "the dress"], ["dress-green", "dress", "la robe", "the dress"],
    ["jacket-denim", "outer", "la veste", "the jacket"], ["jacket-brown", "outer", "la veste", "the jacket"], ["coat-camel", "outer", "le manteau", "the coat"], ["raincoat-yellow", "outer", "l'imperméable", "the raincoat"],
    ["shoes-white", "shoes", "les baskets", "the trainers"], ["shoes-blue", "shoes", "les baskets", "the trainers"], ["shoes-red", "shoes", "les baskets", "the trainers"], ["shoes-green", "shoes", "les baskets", "the trainers"],
    ["boots-brown", "shoes", "les bottes", "the boots"], ["boots-black", "shoes", "les bottes", "the boots"], ["sandals-brown", "shoes", "les sandales", "the sandals"], ["sandals-pink", "shoes", "les sandales", "the sandals"],
    ["heels-black", "shoes", "les chaussures", "the shoes"], ["heels-red", "shoes", "les chaussures", "the shoes"], ["maryjane-black", "shoes", "les chaussures", "the shoes"], ["oxford-black", "shoes", "les chaussures", "the shoes"],
    ["hat-straw", "hat", "le chapeau", "the hat"], ["hat-brown", "hat", "le chapeau", "the hat"], ["cap-blue", "hat", "la casquette", "the cap"], ["cap-red", "hat", "la casquette", "the cap"],
    ["beret-yellow", "hat", "le béret", "the beret"], ["beanie-red", "hat", "le bonnet", "the beanie"], ["beanie-blue", "hat", "le bonnet", "the beanie"],
    ["scarf-red", "scarf", "l'écharpe", "the scarf"], ["scarf-plaid", "scarf", "l'écharpe", "the scarf"], ["scarf-yellow", "scarf", "l'écharpe", "the scarf"],
    ["glasses", "glasses", "les lunettes", "the glasses"], ["sunglasses", "glasses", "les lunettes de soleil", "the sunglasses"],
    ["belt-brown", "belt", "la ceinture", "the belt"], ["belt-black", "belt", "la ceinture", "the belt"], ["tie-blue", "tie", "la cravate", "the tie"], ["tie-red", "tie", "la cravate", "the tie"],
    ["bag-cream", "bag", "le sac", "the bag"], ["bag-red", "bag", "le sac", "the bag"], ["pack-blue", "bag", "le sac à dos", "the backpack"], ["pack-pink", "bag", "le sac à dos", "the backpack"]
  ].map(function (r) { return { f: r[0], slot: r[1], fr: r[2], en: r[3] }; });
  var HAIR = ["short-black", "short-brown", "short-blonde", "short-red", "short-grey", "long-black", "long-brown", "long-blonde", "curly-black", "curly-brown", "curly-red", "afro-black", "afro-brown", "afro-blonde", "afro-red", "braids-black", "braids-brown", "braids-blonde", "braids-red", "pony-black", "pony-brown", "pony-blonde", "pony-red", "bun-black", "bun-brown", "bun-blonde", "bun-red", "bun-grey", "short-grey2"];
  var Z = { bottom: 2, top: 3, dress: 3, shoes: 4, belt: 5, tie: 5, outer: 6, scarf: 7, bag: 8, glasses: 9, hair: 10, hat: 11 };
  var TABS = [
    { id: "top", ic: "tee-red", slots: ["top"] }, { id: "bottom", ic: "jeans-dark", slots: ["bottom"] }, { id: "dress", ic: "dress-pink", slots: ["dress"] },
    { id: "outer", ic: "coat-camel", slots: ["outer"] }, { id: "shoes", ic: "shoes-blue", slots: ["shoes"] }, { id: "hat", ic: "hat-straw", slots: ["hat"] },
    { id: "acc", ic: "scarf-red", slots: ["scarf", "glasses", "belt", "tie", "bag"] }, { id: "hair", ic: "hair:curly-brown", slots: ["hair"] }
  ];

  /* ---------- fitting: returns the box (in the body's own pixels) for a garment on a body ---------- */
  function fit(slot, f, b, it) {
    var h = b.h, iw = it[0], ih = it[1], asp = ih / iw, w, t, x, hh, hs = (b.headW + b.neckY * .95) / 2;
    function ctr(wv) { return b.cx - wv / 2; }
    if (slot === "top") { w = b.chestW * 1.2; t = b.shY - h * .035; hh = w * asp; }
    else if (slot === "outer") { w = b.chestW * 1.36; t = b.shY - h * .04; hh = w * asp; }
    else if (slot === "dress") { w = b.chestW * 1.34; t = b.shY - h * .03; hh = b.kneeY + h * .05 - t; }
    else if (slot === "bottom") {
      if (/^skirt/.test(f)) { w = b.hipW * 1.18; t = b.hipY - h * .09; hh = w * asp * .92; }
      else if (/^shorts/.test(f)) { w = b.hipW * 1.1; t = b.hipY - h * .095; hh = w * asp; }
      else { w = b.hipW * 1.08; t = b.hipY - h * .1; hh = h * .965 - t; }
    }
    else if (slot === "shoes") { w = b.hipW * .78; hh = w * asp; t = h * 1.002 - hh; }
    else if (slot === "hat") { w = hs * 1.22; hh = w * asp; t = h * .13 - hh; }
    else if (slot === "hair") { w = hs * 1.4; hh = w * asp; t = -h * .074; }
    else if (slot === "scarf") { w = b.chestW * .72; hh = w * asp; t = b.neckY - h * .012; }
    else if (slot === "glasses") { w = b.headW * .82; hh = w * asp; t = h * .066; }
    else if (slot === "belt") { w = b.hipW * .8; hh = w * asp; t = b.hipY - h * .105; }
    else if (slot === "tie") { w = b.chestW * .22; hh = w * asp; t = b.neckY + h * .02; }
    else if (slot === "bag") { w = b.hipW * .46; hh = w * asp; t = b.hipY - h * .02; x = b.cx + b.hipW * .36; return { l: x, t: t, w: w, h: hh }; }
    return { l: ctr(w), t: t, w: w, h: hh };
  }

  /* ---------- an avatar: body + layers. Used here and by the world scenes ---------- */
  function avatar(bodyId, state, H) {
    var b = BM[bodyId], S = H / b.h, root = el("div", "lp-av"), i, g;
    root.style.width = Math.round(b.w * S) + "px"; root.style.height = Math.round(H) + "px";
    var img = el("img", "lp-av-body"); img.src = A + "people/" + bodyId + ".webp"; img.alt = ""; img.draggable = false; root.appendChild(img);
    function layer(kind, file, slot) {
      var it = (kind === "hair" ? IM.hair : IM.clothes)[file]; if (!it) return;
      var p = fit(slot, file, b, it), n = el("img", "lp-av-l"); n.src = A + (kind === "hair" ? "hair/" : "clothes/") + file + ".webp"; n.alt = ""; n.draggable = false;
      n.style.cssText = "left:" + (p.l * S).toFixed(1) + "px;top:" + (p.t * S).toFixed(1) + "px;width:" + (p.w * S).toFixed(1) + "px;height:" + (p.h * S).toFixed(1) + "px;z-index:" + Z[slot];
      n.dataset.slot = slot; root.appendChild(n); return n;
    }
    root._set = function (st) { root.querySelectorAll(".lp-av-l").forEach(function (n) { n.remove(); }); Object.keys(st).forEach(function (s) { if (!st[s]) return; if (s === "hair") layer("hair", st[s], "hair"); else layer("c", st[s], s); }); };
    root._set(state || {});
    return root;
  }
  K.avatar = avatar; K.avatarBoot = boot;

  /* ---------- the engine ---------- */
  ENG.dress = function (h, a, def, api) {
    var sh = K.shell(h, a, "boutique", api), body = sh.body, me = null, st = {}, tab = "top", wd = {};
    boot().then(function () { gallery(); });
    function sayW(o) { api.say(word(h, a, { fr: o.fr, en: o.en })); }
    function gallery() {
      body.innerHTML = ""; body.className = "lp-as-body lp-dr-gal";
      var wrap = el("div", "lp-dr-pick");
      GROUPS.forEach(function (g) {
        var sec = el("section", "lp-dr-grp"), row = el("div", "lp-dr-row");
        sec.appendChild(el("h3", "", g.t));
        g.ids.forEach(function (id) {
          var b = el("button", "lp-dr-face"); b.type = "button"; b.setAttribute("aria-label", id);
          var im = el("img"); im.src = A + "people/" + id + ".webp"; im.alt = ""; im.draggable = false; b.appendChild(im);
          b.onclick = function () { me = id; st = {}; room(); };
          row.appendChild(b);
        });
        sec.appendChild(row); wrap.appendChild(sec);
      });
      body.appendChild(wrap);
    }
    function room() {
      body.innerHTML = ""; body.className = "lp-as-body lp-dr-room";
      var stage = el("div", "lp-dr-stage"), panel = el("div", "lp-dr-panel"), tabs = el("div", "lp-dr-tabs"), grid = el("div", "lp-dr-grid");
      var H = Math.min(window.innerHeight * .62, 520), av = avatar(me, st, H);
      stage.appendChild(el("div", "lp-dr-mirror")); stage.appendChild(el("div", "lp-dr-floor")); stage.appendChild(av);
      var tools = el("div", "lp-dr-tools");
      var again = el("button", "lp-dr-tool"); again.type = "button"; again.setAttribute("aria-label", "Change person"); again.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>';
      var clear = el("button", "lp-dr-tool"); clear.type = "button"; clear.setAttribute("aria-label", "Start again"); clear.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/></svg>';
      again.onclick = gallery; clear.onclick = function () { st = {}; av._set(st); draw(); };
      tools.appendChild(again); tools.appendChild(clear); stage.appendChild(tools);
      function thumb(src) { var i = el("img"); i.src = src; i.alt = ""; i.draggable = false; return i; }
      TABS.forEach(function (t) {
        var b = el("button", "lp-dr-tab" + (t.id === tab ? " on" : "")); b.type = "button"; b.setAttribute("aria-label", t.id);
        b.appendChild(thumb(t.ic.indexOf("hair:") === 0 ? A + "hair/" + t.ic.slice(5) + ".webp" : A + "clothes/" + t.ic + ".webp"));
        b.onclick = function () { tab = t.id; tabs.querySelectorAll(".lp-dr-tab").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); draw(); };
        tabs.appendChild(b);
      });
      function draw() {
        grid.innerHTML = ""; var T = TABS.filter(function (t) { return t.id === tab; })[0];
        var list = tab === "hair" ? HAIR.map(function (f) { return { f: f, slot: "hair" }; }) : W.filter(function (w) { return T.slots.indexOf(w.slot) >= 0; });
        list.forEach(function (w) {
          var on = st[w.slot] === w.f, b = el("button", "lp-dr-item" + (on ? " on" : "")); b.type = "button";
          b.appendChild(thumb(A + (w.slot === "hair" ? "hair/" : "clothes/") + w.f + ".webp"));
          b.onclick = function () {
            var was = st[w.slot] === w.f;
            if (was) delete st[w.slot]; else {
              st[w.slot] = w.f;
              if (w.slot === "dress") { delete st.top; delete st.bottom; } if (w.slot === "top" || w.slot === "bottom") delete st.dress;
              if (w.fr) sayW(w);
            }
            av._set(st); var n = av.querySelector('[data-slot="' + w.slot + '"]'); if (n) { n.classList.add("lp-av-pop"); }
            draw();
          };
          grid.appendChild(b);
        });
      }
      panel.appendChild(tabs); panel.appendChild(grid); body.appendChild(stage); body.appendChild(panel); draw();
    }
  };
})();
