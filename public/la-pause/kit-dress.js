/* La Pause kit: the dressing room. Pick a person (36 to choose from), tap clothes, hear the word, see it go on.
   Every garment, hairstyle and accessory is DRAWN IN CODE and cut to the body's own outline, so it fits every body.
   No scores, no timers, no instructions. */
(function () {
  "use strict";
  var LP = window.LP, K = LP.kit, el = K.el, word = K.word, ENG = K.engines, A = "/assets/la-pause/";
  var BM = null, loading = null;
  function boot() {
    return loading || (loading = fetch(A + "people/meta.json?v=3").then(function (r) { return r.json(); }).then(function (r) { BM = r; ensureFilter(); }));
  }
  function ensureFilter() {
    if (document.getElementById("lpDilate")) return;
    var d = el("div"); d.id = "lpDilate"; d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    d.innerHTML = '<svg width="0" height="0"><filter id="lpDil" x="-5%" y="-5%" width="110%" height="110%"><feMorphology operator="dilate" radius="1"/></filter></svg>';
    document.body.appendChild(d);
  }

  /* ---------- the people ---------- */
  var GROUPS = [
    { t: "Enfants", ids: ["kid-girl-1", "kid-girl-2", "kid-girl-3", "kid-girl-4", "kid-boy-1", "kid-boy-2", "kid-boy-3", "kid-boy-4"] },
    { t: "Femmes", ids: ["w-slim-1", "w-slim-2", "w-slim-3", "w-slim-4", "w-avg-1", "w-avg-2", "w-avg-3", "w-avg-4", "w-full-1", "w-full-2", "w-full-3", "w-full-4"] },
    { t: "Hommes", ids: ["m-slim-1", "m-slim-2", "m-slim-3", "m-slim-4", "m-avg-1", "m-avg-2", "m-avg-3", "m-avg-4", "m-full-1", "m-full-2", "m-full-3", "m-full-4"] },
    { t: "Seniors", ids: ["old-w-1", "old-w-2", "old-m-1", "old-m-2"] }
  ];

  /* ---------- colours ---------- */
  var C = { red: "#e0453d", blue: "#3f7fd4", yellow: "#f2c83a", green: "#3fa35a", pink: "#ee7fae", white: "#f6f4ef", navy: "#27386b", black: "#2f3038", purple: "#8e5bc4", orange: "#f08a2a",
    brown: "#8b5a3a", khaki: "#c4b07a", denim: "#4a78b5", denimdark: "#2f4a78", camel: "#c8955a", cream: "#efe2c4", grey: "#9aa0aa", teal: "#2aa4a0", lilac: "#b99be0" };
  var HAIRC = { black: "#1d1a1e", brown: "#5a3a26", blonde: "#e2bf6a", red: "#b5472a", grey: "#cfd2d8", white: "#ece9e6", pink: "#e977ad", blue: "#3f6fd0" };

  /* ---------- the wardrobe: type, slot, French word, colours ---------- */
  var T = {
    tee:      { slot: "top",    fr: "le t-shirt",   en: "the t-shirt", col: ["yellow", "blue", "red", "green", "pink", "white", "orange", "purple"] },
    shirt:    { slot: "top",    fr: "la chemise",   en: "the shirt",   col: ["white", "blue", "pink", "yellow", "green", "red"] },
    sweater:  { slot: "top",    fr: "le pull",      en: "the sweater", col: ["cream", "navy", "red", "green", "grey", "purple"] },
    hoodie:   { slot: "top",    fr: "le pull",      en: "the sweater", col: ["yellow", "blue", "pink", "grey", "black", "green"] },
    jeans:    { slot: "bottom", fr: "le jean",      en: "the jeans",   col: ["denim", "denimdark", "black", "white"] },
    pants:    { slot: "bottom", fr: "le pantalon",  en: "the trousers", col: ["khaki", "black", "navy", "brown", "grey"] },
    shorts:   { slot: "bottom", fr: "le short",     en: "the shorts",  col: ["khaki", "denim", "red", "green", "navy"] },
    skirt:    { slot: "bottom", fr: "la jupe",      en: "the skirt",   col: ["pink", "navy", "red", "purple", "yellow", "denim"] },
    dress:    { slot: "dress",  fr: "la robe",      en: "the dress",   col: ["yellow", "pink", "purple", "green", "red", "blue", "white", "teal"] },
    jacket:   { slot: "outer",  fr: "la veste",     en: "the jacket",  col: ["denim", "brown", "black", "red", "green"] },
    coat:     { slot: "outer",  fr: "le manteau",   en: "the coat",    col: ["camel", "navy", "black", "red", "grey"] },
    raincoat: { slot: "outer",  fr: "l'imperméable", en: "the raincoat", col: ["yellow", "red", "blue", "green"] },
    sneakers: { slot: "shoes",  fr: "les baskets",  en: "the trainers", col: ["white", "blue", "red", "green", "pink", "black"] },
    boots:    { slot: "shoes",  fr: "les bottes",   en: "the boots",   col: ["brown", "black", "red", "yellow"] },
    sandals:  { slot: "shoes",  fr: "les sandales", en: "the sandals", col: ["brown", "pink", "white", "blue"] },
    shoes:    { slot: "shoes",  fr: "les chaussures", en: "the shoes", col: ["black", "red", "brown", "navy"] },
    hat:      { slot: "hat",    fr: "le chapeau",   en: "the hat",     col: ["cream", "brown", "pink", "black"] },
    cap:      { slot: "hat",    fr: "la casquette", en: "the cap",     col: ["blue", "red", "black", "green"] },
    beanie:   { slot: "hat",    fr: "le bonnet",    en: "the beanie",  col: ["red", "blue", "yellow", "grey", "pink"] },
    beret:    { slot: "hat",    fr: "le béret",     en: "the beret",   col: ["red", "black", "navy", "yellow"] },
    scarf:    { slot: "scarf",  fr: "l'écharpe",    en: "the scarf",   col: ["red", "yellow", "blue", "green", "purple"] },
    glasses:  { slot: "glasses", fr: "les lunettes", en: "the glasses", col: ["black", "red", "brown", "blue"] },
    sunglasses: { slot: "glasses", fr: "les lunettes de soleil", en: "the sunglasses", col: ["black", "brown"] },
    belt:     { slot: "belt",   fr: "la ceinture",  en: "the belt",    col: ["brown", "black", "red"] },
    tie:      { slot: "tie",    fr: "la cravate",   en: "the tie",     col: ["blue", "red", "green", "purple", "yellow"] },
    bag:      { slot: "bag",    fr: "le sac",       en: "the bag",     col: ["red", "cream", "black", "pink", "brown"] },
    backpack: { slot: "bag",    fr: "le sac à dos", en: "the backpack", col: ["blue", "pink", "green", "orange", "black"] }
  };
  var STYLES = ["short", "long", "curly", "afro", "braids", "pony", "bun", "bob"];
  var HCOL = ["black", "brown", "blonde", "red", "grey", "pink", "blue"];
  var WARD = []; Object.keys(T).forEach(function (t) { T[t].col.forEach(function (c) { WARD.push({ id: t + ":" + c, type: t, color: c, slot: T[t].slot, fr: T[t].fr, en: T[t].en }); }); });
  var TABS = [
    { id: "top", ic: "tee:red", slots: ["top"] }, { id: "bottom", ic: "jeans:denim", slots: ["bottom"] }, { id: "dress", ic: "dress:pink", slots: ["dress"] },
    { id: "outer", ic: "coat:camel", slots: ["outer"] }, { id: "shoes", ic: "sneakers:blue", slots: ["shoes"] }, { id: "hat", ic: "hat:cream", slots: ["hat"] },
    { id: "acc", ic: "scarf:red", slots: ["scarf", "glasses", "belt", "tie", "bag"] }, { id: "hair", ic: "hair:curly:brown", slots: ["hair"] }
  ];
  var Z = { bottom: 2, top: 3, dress: 3, shoes: 4, belt: 5, tie: 5, outer: 6, scarf: 7, bag: 8, glasses: 9, hair: 10, hat: 11 };

  function shade(hex, k) { /* k>0 lighter, k<0 darker */
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, f = function (v) { return Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); };
    return "#" + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }
  function cloth(hex) { return "linear-gradient(90deg,rgba(0,0,0,.14),rgba(255,255,255,.1) 35%,rgba(0,0,0,0) 60%,rgba(0,0,0,.14))," + "linear-gradient(180deg," + shade(hex, .1) + "," + hex + " 55%," + shade(hex, -.12) + ")"; }

  /* ---------- an avatar: the body, then every garment cut to the body's own outline ---------- */
  function avatar(bodyId, state, H) {
    var b = BM[bodyId], S = H / b.h, root = el("div", "lp-av"), W = b.w, h = b.h, cx = b.cx, url = "url(" + A + "people/" + bodyId + ".webp)";
    var kid = /^kid/.test(bodyId), nw = Math.max(b.chestW * .2, b.headW * .2);
    root.style.width = Math.round(W * S) + "px"; root.style.height = Math.round(H) + "px"; root.style.overflow = "visible";
    var img = el("img", "lp-av-body"); img.src = A + "people/" + bodyId + ".webp"; img.alt = ""; img.draggable = false; img.style.zIndex = 1; root.appendChild(img);
    function n(v) { return (v * S).toFixed(1); }
    function P(pts) { return "M" + pts.map(function (p) { return n(p[0]) + " " + n(p[1]); }).join(" L") + " Z"; }
    /* a coloured layer, cut to the body outline and to a region; dilated a hair so skin never peeks out */
    function masked(z, color, region, extra) {
      var wrap = el("div", "lp-av-l"), d = el("div");
      wrap.style.cssText = "position:absolute;inset:0;z-index:" + z + ";filter:url(#lpDil);pointer-events:none";
      d.style.cssText = "position:absolute;inset:0;background:" + (extra && extra.bg || cloth(color)) + ";-webkit-mask:" + url + " 0 0/100% 100% no-repeat;mask:" + url + " 0 0/100% 100% no-repeat;clip-path:path('" + region + "')";
      wrap.appendChild(d); root.appendChild(wrap); return wrap;
    }
    function svg(z, inner, cls) {
      var s = el("div", "lp-av-l" + (cls ? " " + cls : "")); s.style.cssText = "position:absolute;inset:0;z-index:" + z + ";pointer-events:none";
      s.innerHTML = '<svg viewBox="0 0 ' + W + " " + h + '" width="100%" height="100%" style="overflow:visible">' + inner + "</svg>"; root.appendChild(s); return s;
    }
    var yTop = b.neckY + (b.shY - b.neckY) * .2, hipHalf = Math.max(b.chestW, b.hipW) * .56, chHalf = b.chestW * .56;
    /* top / outer: shoulders and sleeves follow the arms, the body follows the torso */
    function upper(z, color, sleeveY, hemY, o) {
      o = o || {}; var ND = o.nd != null ? o.nd : h * .014, d = "";
      d = "M0 " + n(yTop) + " L" + n(cx - nw) + " " + n(yTop) + (o.v ? " L" + n(cx) + " " + n(yTop + ND) + " L" + n(cx + nw) + " " + n(yTop)
        : " Q" + n(cx - nw) + " " + n(yTop + ND) + " " + n(cx) + " " + n(yTop + ND) + " Q" + n(cx + nw) + " " + n(yTop + ND) + " " + n(cx + nw) + " " + n(yTop)) +
        " L" + n(W) + " " + n(yTop) + " L" + n(W) + " " + n(sleeveY) + " L" + n(cx + hipHalf) + " " + n(sleeveY) + " L" + n(cx + hipHalf) + " " + n(hemY) + " L" + n(cx - hipHalf) + " " + n(hemY) + " L" + n(cx - hipHalf) + " " + n(sleeveY) + " L0 " + n(sleeveY) + " Z";
      return masked(z, color, d);
    }
    /* the back of the collar, seen behind the neck */
    function backCollar(color, wide) { svg(0, '<ellipse cx="' + cx + '" cy="' + (yTop - h * .004) + '" rx="' + (nw * 1.35 * (wide || 1)) + '" ry="' + (h * .018) + '" fill="' + shade(color, -.28) + '"/>'); }
    function band(z, color, y0, y1, x0, x1) { return masked(z, color, "M" + n(x0) + " " + n(y0) + " H" + n(x1) + " V" + n(y1) + " H" + n(x0) + " Z", { bg: "linear-gradient(180deg," + shade(color, -.12) + "," + shade(color, -.22) + ")" }); }

    var G = {};
    G.tee = function (c) { var hem = b.hipY + h * .012, s = b.shY + h * .07; upper(Z.top, c, s, hem); backCollar(c);
      svg(Z.top + .1, '<path d="M' + (cx - nw * 1.08) + " " + yTop + " Q" + cx + " " + (yTop + h * .05) + " " + (cx + nw * 1.08) + " " + yTop + '" fill="none" stroke="' + shade(c, -.3) + '" stroke-width="' + (h * .008) + '" stroke-linecap="round"/>'); };
    G.shirt = function (c) { var hem = b.hipY + h * .03, s = b.hipY + h * .025; upper(Z.top, c, s, hem, { v: 1, nd: h * .04 }); backCollar(c, 1.2);
      var dk = shade(c, -.3);
      svg(Z.top + .1, '<path d="M' + (cx - nw * 1.4) + " " + (yTop - h * .006) + " L" + cx + " " + (yTop + h * .05) + " L" + (cx + nw * 1.4) + " " + (yTop - h * .006) + " L" + (cx + nw * .9) + " " + (yTop + h * .028) + " L" + cx + " " + (yTop + h * .06) + " L" + (cx - nw * .9) + " " + (yTop + h * .028) + ' Z" fill="' + shade(c, .15) + '" stroke="' + dk + '" stroke-width="' + h * .004 + '"/><path d="M' + cx + " " + (yTop + h * .06) + " V" + hem + '" stroke="' + dk + '" stroke-width="' + h * .004 + '"/>' +
        [0, 1, 2, 3, 4].map(function (i) { return '<circle cx="' + cx + '" cy="' + (yTop + h * .09 + i * (hem - yTop - h * .11) / 4.6) + '" r="' + h * .006 + '" fill="' + shade(c, .5) + '"/>'; }).join("")); };
    G.sweater = function (c) { var hem = b.hipY + h * .04, s = b.hipY + h * .025; upper(Z.top, c, s, hem); backCollar(c, 1.1);
      band(Z.top + .1, c, hem - h * .028, hem, cx - hipHalf, cx + hipHalf); band(Z.top + .1, c, s - h * .028, s, 0, cx - hipHalf); band(Z.top + .1, c, s - h * .028, s, cx + hipHalf, W);
      svg(Z.top + .1, '<path d="M' + (cx - nw * 1.2) + " " + (yTop - h * .004) + " Q" + cx + " " + (yTop + h * .055) + " " + (cx + nw * 1.2) + " " + (yTop - h * .004) + '" fill="none" stroke="' + shade(c, -.25) + '" stroke-width="' + (h * .013) + '" stroke-linecap="round"/>'); };
    G.hoodie = function (c) { var hem = b.hipY + h * .05, s = b.hipY + h * .025; upper(Z.top, c, s, hem, { nd: h * .03 });
      svg(0, '<path d="M' + (cx - nw * 2.3) + " " + (yTop + h * .01) + " Q" + (cx - nw * 2.2) + " " + (yTop - h * .075) + " " + cx + " " + (yTop - h * .08) + " Q" + (cx + nw * 2.2) + " " + (yTop - h * .075) + " " + (cx + nw * 2.3) + " " + (yTop + h * .01) + ' Z" fill="' + shade(c, -.25) + '"/>');
      band(Z.top + .1, c, hem - h * .028, hem, cx - hipHalf, cx + hipHalf); band(Z.top + .1, c, s - h * .026, s, 0, cx - hipHalf); band(Z.top + .1, c, s - h * .026, s, cx + hipHalf, W);
      var pk = shade(c, -.18);
      svg(Z.top + .1, '<path d="M' + (cx - nw * 1.2) + " " + yTop + " Q" + cx + " " + (yTop + h * .05) + " " + (cx + nw * 1.2) + " " + yTop + '" fill="none" stroke="' + shade(c, -.3) + '" stroke-width="' + h * .012 + '" stroke-linecap="round"/><path d="M' + (cx - nw * .5) + " " + (yTop + h * .035) + " v" + h * .06 + " M" + (cx + nw * .5) + " " + (yTop + h * .035) + " v" + h * .06 + '" stroke="' + shade(c, .55) + '" stroke-width="' + h * .006 + '" stroke-linecap="round"/><path d="M' + (cx - hipHalf * .62) + " " + (hem - h * .09) + " H" + (cx + hipHalf * .62) + " L" + (cx + hipHalf * .72) + " " + (hem - h * .035) + " H" + (cx - hipHalf * .72) + ' Z" fill="' + pk + '" opacity=".75"/>'); };
    function lower(z, color, y0, y1, o) {
      o = o || {}; var hb = b.hb || b.hipY + (b.kneeY - b.hipY) * .6, ys = Math.min(y1, hb + 3), l = b.tl + 1, r = b.tr - 1, X0 = -4, X1 = W + 4;
      masked(z, color, "M" + n(l) + " " + n(y0) + " H" + n(r) + " V" + n(ys) + " H" + n(X1) + " V" + n(y1) + " H" + n(X0) + " V" + n(ys) + " H" + n(l) + " Z");
    }
    G.jeans = function (c) { var y0 = b.hipY - h * .075, y1 = h * .955; lower(Z.bottom, c, y0, y1); band(Z.bottom + .1, c, y0, y0 + h * .02, cx - b.hipW * .56, cx + b.hipW * .56);
      var dk = shade(c, -.3); svg(Z.bottom + .1, '<path d="M' + cx + " " + (y0 + h * .02) + " V" + (b.hipY + h * .03) + '" stroke="' + dk + '" stroke-width="' + h * .004 + '"/><path d="M' + (cx - b.hipW * .4) + " " + (y0 + h * .028) + " q" + b.hipW * .1 + " " + h * .03 + " " + b.hipW * .18 + " 0" + '" fill="none" stroke="' + shade(c, .3) + '" stroke-width="' + h * .004 + '"/>'); };
    G.pants = function (c) { var y0 = b.hipY - h * .075, y1 = h * .955; lower(Z.bottom, c, y0, y1); band(Z.bottom + .1, c, y0, y0 + h * .018, cx - b.hipW * .56, cx + b.hipW * .56);
      svg(Z.bottom + .1, '<path d="M' + cx + " " + (y0 + h * .018) + " V" + (b.hipY + h * .04) + '" stroke="' + shade(c, -.3) + '" stroke-width="' + h * .004 + '"/>'); };
    G.shorts = function (c) { var y0 = b.hipY - h * .075, y1 = b.kneeY - h * .045; lower(Z.bottom, c, y0, y1); band(Z.bottom + .1, c, y0, y0 + h * .018, cx - b.hipW * .56, cx + b.hipW * .56); band(Z.bottom + .1, c, y1 - h * .016, y1, cx - b.hipW * .56, cx + b.hipW * .56); };
    function skirtPath(c, z, y0, y1, flare, pleats) {
      var hw0 = b.hipW * .54, hw1 = b.hipW * flare, wav = h * .012, d = "M" + (cx - hw0) + " " + y0 + " L" + (cx + hw0) + " " + y0 + " L" + (cx + hw1) + " " + y1, i, k = 6;
      for (i = 1; i <= k; i++) d += " Q" + (cx + hw1 - (2 * hw1) * (i - .5) / k) + " " + (y1 + (i % 2 ? wav : -wav * .2)) + " " + (cx + hw1 - (2 * hw1) * i / k) + " " + y1;
      d += " Z"; var ln = "";
      if (pleats) for (i = 1; i < 7; i++) ln += '<path d="M' + (cx - hw0 + 2 * hw0 * i / 7) + " " + y0 + " L" + (cx - hw1 + 2 * hw1 * i / 7) + " " + y1 + '" stroke="' + shade(c, -.2) + '" stroke-width="' + h * .0035 + '" opacity=".7"/>';
      return '<path d="' + d + '" fill="url(#lpg' + z + ')"/>' + ln + '<rect x="' + (cx - hw0) + '" y="' + y0 + '" width="' + 2 * hw0 + '" height="' + h * .016 + '" fill="' + shade(c, -.2) + '"/>';
    }
    function skirt(z, c, y0, y1, flare, pleats) {
      var id = "lpg" + z + Math.floor(Math.random() * 1e6);
      svg(z, '<defs><linearGradient id="' + id + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + shade(c, -.2) + '"/><stop offset=".35" stop-color="' + shade(c, .12) + '"/><stop offset="1" stop-color="' + shade(c, -.16) + '"/></linearGradient></defs>' + skirtPath(c, "", y0, y1, flare, pleats).replace("url(#lpg)", "url(#" + id + ")"));
    }
    G.skirt = function (c) { skirt(Z.bottom, c, b.hipY - h * .075, b.kneeY - h * .02, .78, true); };
    G.dress = function (c) {
      var s = b.shY + h * .05, hemB = b.hipY - h * .02;
      var d = "M0 " + n(yTop) + " L" + n(cx - nw) + " " + n(yTop) + " Q" + n(cx - nw) + " " + n(yTop + h * .03) + " " + n(cx) + " " + n(yTop + h * .03) + " Q" + n(cx + nw) + " " + n(yTop + h * .03) + " " + n(cx + nw) + " " + n(yTop) + " L" + n(W) + " " + n(yTop) + " L" + n(W) + " " + n(s) + " L" + n(cx + hipHalf) + " " + n(s) + " L" + n(cx + hipHalf) + " " + n(hemB) + " L" + n(cx - hipHalf) + " " + n(hemB) + " L" + n(cx - hipHalf) + " " + n(s) + " L0 " + n(s) + " Z";
      masked(Z.dress, c, d); backCollar(c);
      skirt(Z.dress, c, hemB - h * .01, b.kneeY + h * .03, .86, false);
      svg(Z.dress + .1, '<rect x="' + (cx - hipHalf) + '" y="' + (hemB - h * .02) + '" width="' + 2 * hipHalf + '" height="' + h * .022 + '" fill="' + shade(c, -.25) + '"/>'); };
    function openFront(c, hem, buttons, dark) {
      var dk = shade(c, -.32);
      svg(Z.outer + .1, '<path d="M' + cx + " " + (yTop + h * .035) + " V" + hem + '" stroke="' + dk + '" stroke-width="' + h * .006 + '"/>' + (buttons ? [0, 1, 2, 3].map(function (i) { return '<circle cx="' + (cx + b.chestW * .08) + '" cy="' + (yTop + h * .1 + i * (hem - yTop - h * .14) / 3.6) + '" r="' + h * .007 + '" fill="' + shade(c, .6) + '"/>'; }).join("") : "") +
        '<path d="M' + (cx - nw * 1.9) + " " + (yTop - h * .006) + " L" + cx + " " + (yTop + h * .06) + " L" + (cx + nw * 1.9) + " " + (yTop - h * .006) + " L" + (cx + nw * 1.2) + " " + (yTop + h * .03) + " L" + cx + " " + (yTop + h * .075) + " L" + (cx - nw * 1.2) + " " + (yTop + h * .03) + ' Z" fill="' + shade(c, .1) + '" stroke="' + dk + '" stroke-width="' + h * .004 + '"/>'); }
    G.jacket = function (c) { var hem = b.hipY + h * .045, s = b.hipY + h * .03; upper(Z.outer, c, s, hem, { v: 1, nd: h * .05 }); backCollar(c, 1.3); band(Z.outer + .1, c, hem - h * .02, hem, cx - hipHalf, cx + hipHalf); openFront(c, hem, false); };
    G.coat = function (c) { var hem = b.kneeY - h * .01, s = b.hipY + h * .03; upper(Z.outer, c, s, hem, { v: 1, nd: h * .05 }); backCollar(c, 1.3); openFront(c, hem, true); };
    G.raincoat = function (c) { var hem = b.kneeY + h * .01, s = b.hipY + h * .03; upper(Z.outer, c, s, hem, { nd: h * .03 });
      svg(0, '<path d="M' + (cx - nw * 2.4) + " " + (yTop + h * .01) + " Q" + (cx - nw * 2.3) + " " + (yTop - h * .08) + " " + cx + " " + (yTop - h * .085) + " Q" + (cx + nw * 2.3) + " " + (yTop - h * .08) + " " + (cx + nw * 2.4) + " " + (yTop + h * .01) + ' Z" fill="' + shade(c, -.25) + '"/>'); openFront(c, hem, true); };
    /* shoes follow the feet */
    G.sneakers = function (c) { masked(Z.shoes, c, "M0 " + n(h * .952) + " H" + n(W) + " V" + n(h + 4) + " H0 Z"); band(Z.shoes + .1, "#f2f2f2", h * .985, h + 4, 0, W); };
    G.boots = function (c) { masked(Z.shoes, c, "M0 " + n(h * .8) + " H" + n(W) + " V" + n(h + 4) + " H0 Z"); band(Z.shoes + .1, c, h * .795, h * .815, 0, W); band(Z.shoes + .1, "#2b2b2b", h * .985, h + 4, 0, W); };
    G.sandals = function (c) { masked(Z.shoes, c, "M0 " + n(h * .975) + " H" + n(W) + " V" + n(h + 4) + " H0 Z"); svg(Z.shoes + .1, [-1, 1].map(function (sd) { return '<path d="M' + (cx + sd * b.hipW * .3 - 8) + " " + h * .955 + " h16" + '" stroke="' + c + '" stroke-width="' + h * .012 + '" stroke-linecap="round"/>'; }).join("")); };
    G.shoes = function (c) { masked(Z.shoes, c, "M0 " + n(h * .958) + " H" + n(W) + " V" + n(h + 4) + " H0 Z"); band(Z.shoes + .1, "#1f1f1f", h * .99, h + 4, 0, W); };
    /* head gear: placed from the head measurements */
    var hr = b.headW / 2, hy = b.neckY * .5, ht = 0;
    G.hat = function (c) { svg(Z.hat, '<ellipse cx="' + cx + '" cy="' + (b.neckY * .24) + '" rx="' + hr * 1.55 + '" ry="' + hr * .3 + '" fill="' + shade(c, -.1) + '"/><path d="M' + (cx - hr * .82) + " " + (b.neckY * .25) + " Q" + (cx - hr * .8) + " " + (-b.neckY * .22) + " " + cx + " " + (-b.neckY * .22) + " Q" + (cx + hr * .8) + " " + (-b.neckY * .22) + " " + (cx + hr * .82) + " " + (b.neckY * .25) + ' Z" fill="' + c + '"/><rect x="' + (cx - hr * .83) + '" y="' + (b.neckY * .12) + '" width="' + hr * 1.66 + '" height="' + b.neckY * .1 + '" fill="' + shade(c, -.35) + '"/>'); };
    G.cap = function (c) { svg(Z.hat, '<path d="M' + (cx - hr * 1.02) + " " + (b.neckY * .3) + " Q" + (cx - hr * 1.0) + " " + (-b.neckY * .16) + " " + cx + " " + (-b.neckY * .18) + " Q" + (cx + hr * 1.0) + " " + (-b.neckY * .16) + " " + (cx + hr * 1.02) + " " + (b.neckY * .3) + ' Z" fill="' + c + '"/><path d="M' + (cx - hr * 1.0) + " " + (b.neckY * .28) + " Q" + (cx - hr * 1.7) + " " + (b.neckY * .3) + " " + (cx - hr * 1.5) + " " + (b.neckY * .38) + " Q" + (cx - hr * .8) + " " + (b.neckY * .33) + " " + (cx + hr * .2) + " " + (b.neckY * .33) + ' Z" fill="' + shade(c, -.25) + '"/><circle cx="' + cx + '" cy="' + (-b.neckY * .17) + '" r="' + hr * .08 + '" fill="' + shade(c, -.35) + '"/>'); };
    G.beanie = function (c) { svg(Z.hat, '<path d="M' + (cx - hr * 1.0) + " " + (b.neckY * .3) + " Q" + (cx - hr * 1.05) + " " + (-b.neckY * .3) + " " + cx + " " + (-b.neckY * .3) + " Q" + (cx + hr * 1.05) + " " + (-b.neckY * .3) + " " + (cx + hr * 1.0) + " " + (b.neckY * .3) + ' Z" fill="' + c + '"/><rect x="' + (cx - hr * 1.04) + '" y="' + (b.neckY * .18) + '" width="' + hr * 2.08 + '" height="' + b.neckY * .15 + '" rx="' + b.neckY * .06 + '" fill="' + shade(c, -.2) + '"/><circle cx="' + cx + '" cy="' + (-b.neckY * .33) + '" r="' + hr * .2 + '" fill="' + shade(c, .25) + '"/>'); };
    G.beret = function (c) { svg(Z.hat, '<ellipse cx="' + (cx + hr * .12) + '" cy="' + (b.neckY * .1) + '" rx="' + hr * 1.28 + '" ry="' + b.neckY * .24 + '" fill="' + c + '" transform="rotate(-6 ' + cx + " " + b.neckY * .1 + ')"/><rect x="' + (cx - hr * .5) + '" y="' + (-b.neckY * .17) + '" width="' + hr * .2 + '" height="' + b.neckY * .1 + '" rx="2" fill="' + shade(c, -.3) + '"/>'); };
    G.glasses = function (c) { var ey = b.neckY * .6, dx = b.headW * .22, r = b.headW * .15; svg(Z.glasses, '<g fill="rgba(200,230,255,.25)" stroke="' + c + '" stroke-width="' + b.headW * .035 + '"><circle cx="' + (cx - dx) + '" cy="' + ey + '" r="' + r + '"/><circle cx="' + (cx + dx) + '" cy="' + ey + '" r="' + r + '"/><path d="M' + (cx - dx + r) + " " + ey + " H" + (cx + dx - r) + '" fill="none"/><path d="M' + (cx - dx - r) + " " + ey + " L" + (cx - hr * 1.0) + " " + (ey - 2) + " M" + (cx + dx + r) + " " + ey + " L" + (cx + hr * 1.0) + " " + (ey - 2) + '" fill="none"/></g>'); };
    G.sunglasses = function (c) { var ey = b.neckY * .6, dx = b.headW * .22, r = b.headW * .16; svg(Z.glasses, '<g fill="' + (c === C.black ? "#1b1b22" : "#4a3020") + '" stroke="' + c + '" stroke-width="' + b.headW * .03 + '"><rect x="' + (cx - dx - r) + '" y="' + (ey - r * .8) + '" width="' + r * 2 + '" height="' + r * 1.6 + '" rx="' + r * .5 + '"/><rect x="' + (cx + dx - r) + '" y="' + (ey - r * .8) + '" width="' + r * 2 + '" height="' + r * 1.6 + '" rx="' + r * .5 + '"/><path d="M' + (cx - dx + r) + " " + ey + " H" + (cx + dx - r) + '" fill="none"/></g>'); };
    G.scarf = function (c) { var y = yTop - h * .004; svg(Z.scarf, '<path d="M' + (cx - nw * 2) + " " + (y - h * .01) + " Q" + cx + " " + (y + h * .075) + " " + (cx + nw * 2) + " " + (y - h * .01) + " L" + (cx + nw * 2.1) + " " + (y + h * .025) + " Q" + cx + " " + (y + h * .105) + " " + (cx - nw * 2.1) + " " + (y + h * .025) + ' Z" fill="' + c + '"/><path d="M' + (cx + nw * .6) + " " + (y + h * .07) + " l" + nw * .9 + " " + h * .12 + " l" + (-nw * .8) + " " + h * .015 + " l" + (-nw * .55) + " " + (-h * .1) + ' Z" fill="' + shade(c, -.15) + '"/><path d="M' + (cx - nw * 1.6) + " " + (y + h * .02) + " l" + nw * 3.2 + " 0" + '" stroke="' + shade(c, .35) + '" stroke-width="' + h * .004 + '" opacity=".7"/>'); };
    G.belt = function (c) { var y = b.hipY - h * .085; svg(Z.belt, '<rect x="' + (cx - hipHalf * .96) + '" y="' + y + '" width="' + hipHalf * 1.92 + '" height="' + h * .016 + '" fill="' + c + '"/><rect x="' + (cx - h * .014) + '" y="' + (y - h * .002) + '" width="' + h * .028 + '" height="' + h * .02 + '" fill="#e9c24c" stroke="#8f6a1c" stroke-width="' + h * .002 + '"/>'); };
    G.tie = function (c) { var y = yTop + h * .04; svg(Z.tie, '<path d="M' + (cx - nw * .35) + " " + y + " h" + nw * .7 + " l" + nw * .25 + " " + h * .05 + " l" + (-nw * .6) + " " + h * .14 + " l" + (-nw * .6) + " " + (-h * .14) + ' Z" fill="' + c + '"/><path d="M' + (cx - nw * .3) + " " + (y + h * .03) + " h" + nw * .6 + '" stroke="' + shade(c, -.3) + '" stroke-width="' + h * .004 + '"/>'); };
    G.bag = function (c) { var x = cx + b.hipW * .42, y = b.hipY - h * .015, w = b.hipW * .4, hh = h * .1;
      svg(Z.bag, '<path d="M' + (cx - b.chestW * .2) + " " + (yTop + h * .04) + " L" + (x + w * .3) + " " + y + '" stroke="' + shade(c, -.3) + '" stroke-width="' + h * .008 + '" fill="none"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="' + h * .012 + '" fill="' + c + '" stroke="' + shade(c, -.3) + '" stroke-width="' + h * .004 + '"/><path d="M' + x + " " + (y + hh * .35) + " h" + w + '" stroke="' + shade(c, -.3) + '" stroke-width="' + h * .004 + '"/><circle cx="' + (x + w / 2) + '" cy="' + (y + hh * .35) + '" r="' + h * .008 + '" fill="#e9c24c"/>'); };
    G.backpack = function (c) { svg(0, '<rect x="' + (cx - b.chestW * .42) + '" y="' + (yTop + h * .01) + '" width="' + b.chestW * .84 + '" height="' + h * .2 + '" rx="' + h * .05 + '" fill="' + c + '" stroke="' + shade(c, -.3) + '" stroke-width="' + h * .004 + '"/>');
      svg(Z.bag, '<path d="M' + (cx - b.chestW * .22) + " " + (yTop + h * .01) + " Q" + (cx - b.chestW * .32) + " " + (b.shY + h * .12) + " " + (cx - b.chestW * .3) + " " + (b.shY + h * .2) + " M" + (cx + b.chestW * .22) + " " + (yTop + h * .01) + " Q" + (cx + b.chestW * .32) + " " + (b.shY + h * .12) + " " + (cx + b.chestW * .3) + " " + (b.shY + h * .2) + '" stroke="' + shade(c, -.25) + '" stroke-width="' + h * .018 + '" fill="none" stroke-linecap="round"/>'); };

    /* hair: back layer (behind the head), front layer (the fringe, the sides) */
    function hair(style, colorName) {
      var c = HAIRC[colorName] || "#222", dk = shade(c, -.3), li = shade(c, .25), top = b.neckY * .02, hl = b.neckY * .35, back = "", front = "", i;
      function cap(extra) { return '<path d="M' + (cx - hr * 1.04) + " " + (b.neckY * .5) + " Q" + (cx - hr * 1.12) + " " + (top - b.neckY * .12) + " " + cx + " " + (top - b.neckY * .14) + " Q" + (cx + hr * 1.12) + " " + (top - b.neckY * .12) + " " + (cx + hr * 1.04) + " " + (b.neckY * .5) + " Q" + (cx + hr * .86) + " " + hl * .9 + " " + (cx + hr * .35) + " " + hl * 1.02 + " Q" + cx + " " + hl * .7 + " " + (cx - hr * .35) + " " + hl * 1.02 + " Q" + (cx - hr * .86) + " " + hl * .9 + " " + (cx - hr * 1.04) + " " + (b.neckY * .5) + ' Z" fill="' + c + '"/>' + (extra || ""); }
      var shine = '<path d="M' + (cx - hr * .6) + " " + (top + b.neckY * .1) + " Q" + (cx - hr * .1) + " " + (top - b.neckY * .02) + " " + (cx + hr * .35) + " " + (top + b.neckY * .06) + '" stroke="' + li + '" stroke-width="' + b.neckY * .04 + '" fill="none" stroke-linecap="round" opacity=".7"/>';
      if (style === "short") front = cap(shine);
      else if (style === "bob") { back = '<path d="M' + (cx - hr * 1.12) + " " + b.neckY * .3 + " Q" + (cx - hr * 1.2) + " " + (b.neckY * 1.0) + " " + (cx - hr * .9) + " " + (b.neckY * 1.05) + " L" + (cx + hr * .9) + " " + (b.neckY * 1.05) + " Q" + (cx + hr * 1.2) + " " + (b.neckY * 1.0) + " " + (cx + hr * 1.12) + " " + b.neckY * .3 + ' Z" fill="' + c + '"/>'; front = cap(shine); }
      else if (style === "long") { back = '<path d="M' + (cx - hr * 1.1) + " " + b.neckY * .3 + " Q" + (cx - hr * 1.3) + " " + (b.shY + h * .1) + " " + (cx - hr * .7) + " " + (b.shY + h * .16) + " L" + (cx + hr * .7) + " " + (b.shY + h * .16) + " Q" + (cx + hr * 1.3) + " " + (b.shY + h * .1) + " " + (cx + hr * 1.1) + " " + b.neckY * .3 + ' Z" fill="' + c + '"/>'; front = cap(shine) + '<path d="M' + (cx - hr * 1.06) + " " + b.neckY * .45 + " Q" + (cx - hr * 1.25) + " " + (b.shY + h * .02) + " " + (cx - hr * 1.0) + " " + (b.shY + h * .1) + " Q" + (cx - hr * .9) + " " + b.neckY * .8 + " " + (cx - hr * .86) + " " + b.neckY * .45 + ' Z" fill="' + c + '"/><path d="M' + (cx + hr * 1.06) + " " + b.neckY * .45 + " Q" + (cx + hr * 1.25) + " " + (b.shY + h * .02) + " " + (cx + hr * 1.0) + " " + (b.shY + h * .1) + " Q" + (cx + hr * .9) + " " + b.neckY * .8 + " " + (cx + hr * .86) + " " + b.neckY * .45 + ' Z" fill="' + c + '"/>'; }
      else if (style === "afro") { back = '<circle cx="' + cx + '" cy="' + (b.neckY * .3) + '" r="' + hr * 1.42 + '" fill="' + c + '"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { var a = k / 9 * Math.PI * 2; return '<circle cx="' + (cx + Math.cos(a) * hr * 1.3) + '" cy="' + (b.neckY * .3 + Math.sin(a) * hr * 1.3) + '" r="' + hr * .4 + '" fill="' + c + '"/>'; }).join(""); front = '<path d="M' + (cx - hr * .92) + " " + (hl * 1.1) + " Q" + (cx - hr * .95) + " " + (top - b.neckY * .03) + " " + cx + " " + (top - b.neckY * .04) + " Q" + (cx + hr * .95) + " " + (top - b.neckY * .03) + " " + (cx + hr * .92) + " " + (hl * 1.1) + " Q" + cx + " " + hl * .6 + " " + (cx - hr * .92) + " " + (hl * 1.1) + ' Z" fill="' + c + '"/>'; }
      else if (style === "curly") { var pts = []; for (i = 0; i < 11; i++) { var a = Math.PI + i / 10 * Math.PI; pts.push([cx + Math.cos(a) * hr * 1.12, b.neckY * .42 + Math.sin(a) * b.neckY * .46]); }
        back = pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + hr * .32 + '" fill="' + c + '"/>'; }).join(""); front = cap(pts.map(function (p, k) { return k % 2 ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + hr * .26 + '" fill="' + li + '" opacity=".35"/>' : ""; }).join("")) + [-.7, -.35, 0, .35, .7].map(function (k) { return '<circle cx="' + (cx + k * hr) + '" cy="' + hl * .86 + '" r="' + hr * .2 + '" fill="' + c + '"/>'; }).join(""); }
      else if (style === "braids") { front = cap(shine); [-1, 1].forEach(function (sd) { for (i = 0; i < 3; i++) { var x = cx + sd * (hr * (.78 + i * .17)); back += '<path d="M' + x + " " + b.neckY * .4 + " Q" + (x + sd * 4) + " " + (b.neckY * .8) + " " + (x + sd * 2) + " " + (b.shY + h * .12 + i * h * .02) + '" stroke="' + c + '" stroke-width="' + b.headW * .09 + '" fill="none" stroke-linecap="round"/><path d="M' + x + " " + b.neckY * .5 + " Q" + (x + sd * 4) + " " + (b.neckY * .9) + " " + (x + sd * 2) + " " + (b.shY + h * .1 + i * h * .02) + '" stroke="' + dk + '" stroke-width="' + b.headW * .02 + '" stroke-dasharray="3 4" fill="none"/>'; } }); }
      else if (style === "pony") { front = cap(shine); back = '<path d="M' + (cx + hr * .7) + " " + top + " Q" + (cx + hr * 2.1) + " " + (b.neckY * .2) + " " + (cx + hr * 1.7) + " " + (b.shY + h * .06) + " Q" + (cx + hr * 1.3) + " " + b.neckY * .7 + " " + (cx + hr * .8) + " " + b.neckY * .3 + ' Z" fill="' + c + '"/><circle cx="' + (cx + hr * .86) + '" cy="' + (b.neckY * .22) + '" r="' + hr * .12 + '" fill="#e9507a"/>'; }
      else if (style === "bun") { front = cap(shine); back = '<circle cx="' + cx + '" cy="' + (top - b.neckY * .22) + '" r="' + hr * .46 + '" fill="' + c + '"/><circle cx="' + (cx - hr * .12) + '" cy="' + (top - b.neckY * .3) + '" r="' + hr * .16 + '" fill="' + li + '" opacity=".5"/>'; }
      if (back) svg(0, back); if (front) svg(Z.hair, front);
    }
    root._set = function (st) {
      root.querySelectorAll(".lp-av-l").forEach(function (x) { x.remove(); });
      Object.keys(st).forEach(function (slot) {
        var v = st[slot]; if (!v) return;
        if (slot === "hair") { var q = v.split(":"); hair(q[0], q[1]); return; }
        var p = v.split(":"), t = p[0], col = C[p[1]] || "#888", L = root.children.length; if (G[t]) G[t](col);
        for (var i = L; i < root.children.length; i++) root.children[i].dataset.slot = slot;
      });
    };
    root._set(state || {}); return root;
  }
  K.avatar = avatar; K.avatarBoot = boot;

  /* ---------- little flat icons for the choosers ---------- */
  var ICON = {
    tee: "M30 16 L10 30 L18 46 L30 40 V84 H70 V40 L82 46 L90 30 L70 16 Q50 30 30 16Z",
    shirt: "M30 14 L8 40 L14 82 L27 80 L29 46 V88 H71 V46 L73 80 L86 82 L92 40 L70 14 L50 34Z",
    sweater: "M30 16 L8 42 L14 84 L27 82 L29 46 V88 H71 V46 L73 82 L86 84 L92 42 L70 16 Q50 30 30 16Z",
    hoodie: "M30 20 L8 44 L14 84 L27 82 L29 48 V88 H71 V48 L73 82 L86 84 L92 44 L70 20 Q50 6 30 20Z",
    jeans: "M28 12 H72 L76 90 H54 L50 36 L46 90 H24 Z", pants: "M28 12 H72 L76 90 H54 L50 36 L46 90 H24 Z", shorts: "M26 18 H74 L80 62 H54 L50 40 L46 62 H20 Z",
    skirt: "M34 18 H66 L90 82 H10 Z", dress: "M36 10 L38 30 L28 38 L12 88 H88 L72 38 L62 30 L64 10 Q50 24 36 10Z",
    jacket: "M30 14 L8 40 L14 84 L27 82 L29 46 V88 H71 V46 L73 82 L86 84 L92 40 L70 14 L50 40Z", coat: "M30 12 L8 36 L14 92 L28 90 L29 50 V94 H71 V50 L72 90 L86 92 L92 36 L70 12 L50 38Z",
    raincoat: "M30 16 L8 40 L14 92 L28 90 L29 50 V94 H71 V50 L72 90 L86 92 L92 40 L70 16 Q50 2 30 16Z",
    sneakers: "M8 66 Q8 50 26 48 L38 54 L58 58 Q92 60 92 74 V80 H8Z", boots: "M24 10 H52 V54 L84 64 Q94 68 92 80 H20 Z", sandals: "M10 74 H90 V82 H10Z M30 74 Q50 50 70 74", shoes: "M10 64 Q10 50 28 50 L44 60 Q92 60 92 74 V80 H10Z",
    hat: "M6 66 Q50 76 94 66 Q80 62 72 60 Q70 24 50 24 Q30 24 28 60 Q20 62 6 66Z", cap: "M16 62 Q16 24 50 24 Q84 24 84 58 L96 66 Q60 70 16 62Z", beanie: "M18 66 Q16 24 50 22 Q84 24 82 66Z", beret: "M12 56 Q20 26 56 30 Q92 34 88 58 Q50 70 12 56Z",
    scarf: "M12 30 Q50 56 88 30 L90 46 Q50 70 10 46Z M60 50 L74 88 L60 90 L48 56Z", belt: "M6 42 H94 V58 H6Z", tie: "M42 12 H58 L62 28 L54 90 L50 96 L46 90 L38 28Z",
    bag: "M22 38 H78 L82 86 H18Z M34 38 Q34 14 50 14 Q66 14 66 38", backpack: "M26 22 Q26 10 50 10 Q74 10 74 22 V86 H26Z M26 50 H74"
  };
  function icon(spec, size) {
    var s = el("span", "lp-ic"); s.style.cssText = "display:block;width:100%;height:100%";
    var p = spec.split(":");
    if (p[0] === "hair") { var hc = HAIRC[p[2]] || "#333", st = p[1]; s.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="56" r="26" fill="#f1c9a2"/>' + (st === "afro" ? '<circle cx="50" cy="44" r="38" fill="' + hc + '"/><circle cx="50" cy="60" r="24" fill="#f1c9a2"/>' : st === "long" ? '<path d="M18 50 Q18 14 50 14 Q82 14 82 50 V90 H68 V54 Q50 52 32 54 V90 H18Z" fill="' + hc + '"/>' : st === "bun" ? '<circle cx="50" cy="16" r="13" fill="' + hc + '"/><path d="M22 54 Q20 22 50 22 Q80 22 78 54 Q50 40 22 54Z" fill="' + hc + '"/>' : st === "pony" ? '<path d="M22 54 Q20 22 50 22 Q80 22 78 54 Q50 40 22 54Z" fill="' + hc + '"/><path d="M76 30 Q100 40 92 80 Q80 60 74 40Z" fill="' + hc + '"/>' : st === "curly" ? [26, 38, 50, 62, 74].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (36 - (i % 2) * 6) + '" r="12" fill="' + hc + '"/>'; }).join("") : st === "braids" ? '<path d="M22 54 Q20 22 50 22 Q80 22 78 54 Q50 40 22 54Z" fill="' + hc + '"/><path d="M24 50 V90 M32 52 V92 M76 50 V90 M68 52 V92" stroke="' + hc + '" stroke-width="7" stroke-linecap="round"/>' : '<path d="M22 54 Q20 22 50 22 Q80 22 78 54 Q50 40 22 54Z" fill="' + hc + '"/>') + '<circle cx="40" cy="58" r="3" fill="#2a2430"/><circle cx="60" cy="58" r="3" fill="#2a2430"/></svg>'; return s; }
    var path = ICON[p[0]] || ICON.tee, col = C[p[1]] || "#888";
    var extra = "";
    if (p[0] === "glasses") { s.innerHTML = '<svg viewBox="0 0 100 100"><g fill="rgba(180,220,255,.35)" stroke="' + col + '" stroke-width="5"><circle cx="30" cy="52" r="17"/><circle cx="70" cy="52" r="17"/><path d="M47 52 H53" fill="none"/></g></svg>'; return s; }
    if (p[0] === "sunglasses") { s.innerHTML = '<svg viewBox="0 0 100 100"><g fill="#262630" stroke="' + col + '" stroke-width="4"><rect x="10" y="38" width="34" height="26" rx="12"/><rect x="56" y="38" width="34" height="26" rx="12"/><path d="M44 48 H56" fill="none"/></g></svg>'; return s; }
    if (p[0] === "sneakers") extra = '<path d="M8 76 H92" stroke="#f4f4f4" stroke-width="6"/>';
    s.innerHTML = '<svg viewBox="0 0 100 100"><path d="' + path + '" fill="' + col + '" stroke="' + shade(col, -.3) + '" stroke-width="2.5" stroke-linejoin="round"/>' + extra + "</svg>"; return s;
  }

  /* ---------- the engine: a clothes shop. Pick a department, then a piece; hear its name; it goes in your bag ---------- */
  var HAIRFR = { short: ["les cheveux courts", "short hair"], long: ["les cheveux longs", "long hair"], curly: ["les cheveux bouclés", "curly hair"], afro: ["les cheveux afro", "afro hair"],
    braids: ["les tresses", "braids"], pony: ["la queue de cheval", "the ponytail"], bun: ["le chignon", "the bun"], bob: ["le carré", "the bob"] };
  var DEPT = [
    { id: "tops", fr: "les hauts", ic: "tee:red", types: ["tee", "shirt", "sweater", "hoodie"] },
    { id: "bottoms", fr: "les bas", ic: "jeans:denim", types: ["jeans", "pants", "shorts", "skirt"] },
    { id: "dresses", fr: "les robes", ic: "dress:pink", types: ["dress"] },
    { id: "coats", fr: "les manteaux", ic: "coat:camel", types: ["jacket", "coat", "raincoat"] },
    { id: "shoes", fr: "les chaussures", ic: "sneakers:blue", types: ["sneakers", "boots", "sandals", "shoes"] },
    { id: "head", fr: "la tête", ic: "hat:cream", types: ["hat", "cap", "beanie", "beret", "glasses", "sunglasses"], hair: true },
    { id: "extras", fr: "les accessoires", ic: "scarf:red", types: ["scarf", "belt", "tie", "bag", "backpack"] }
  ];
  ENG.dress = function (h, a, def, api) {
    var sh = K.shell(h, a, "boutique", api), body = sh.body, bag = [], dept = null;
    body.className = "lp-as-body lp-sh-room";
    function sayW(o) { return api.say(word(h, a, { fr: o.fr, en: o.en })); }
    var main = el("div", "lp-sh-main"), tray = el("div", "lp-sh-bag");
    function drawBag() {
      tray.innerHTML = ""; var ic = el("div", "lp-sh-bagic"); ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>'; tray.appendChild(ic);
      bag.forEach(function (w, i) { var c = el("button", "lp-sh-bi"); c.type = "button"; c.appendChild(icon(w.ic)); c.onclick = function () { bag.splice(i, 1); drawBag(); }; tray.appendChild(c); });
    }
    function add(w) { if (bag.length < 10) bag.push(w); drawBag(); }
    function home() {
      dept = null; main.innerHTML = ""; var g = el("div", "lp-sh-depts");
      DEPT.forEach(function (d) {
        var b = el("button", "lp-sh-dept"); b.type = "button"; b.appendChild(icon(d.ic)); b.appendChild(el("span", "", d.fr));
        b.onclick = function () { sayW({ fr: d.fr, en: d.id }); show(d); }; g.appendChild(b);
      });
      main.appendChild(g);
    }
    function show(d) {
      main.innerHTML = ""; var top = el("div", "lp-sh-top"), back = el("button", "lp-sh-back"); back.type = "button"; back.textContent = "‹"; back.setAttribute("aria-label", "Back"); back.onclick = home;
      top.appendChild(back); top.appendChild(el("h3", "", d.fr)); main.appendChild(top);
      var grid = el("div", "lp-sh-grid");
      d.types.forEach(function (t) {
        var T0 = T[t], ci = 0, card = el("div", "lp-sh-card"), tile = el("button", "lp-sh-item"), dots = el("div", "lp-sh-dots");
        function paint() { tile.innerHTML = ""; tile.appendChild(icon(t + ":" + T0.col[ci])); dots.querySelectorAll("i").forEach(function (x, k) { x.className = k === ci ? "on" : ""; }); }
        T0.col.forEach(function (c, k) { var x = el("i"); x.style.background = C[c]; x.onclick = function (e) { e.stopPropagation(); ci = k; paint(); }; dots.appendChild(x); });
        tile.type = "button";
        tile.onclick = function () { tile.classList.remove("pop"); void tile.offsetWidth; tile.classList.add("pop"); sayW(T0); add({ ic: t + ":" + T0.col[ci] }); };
        card.appendChild(tile); card.appendChild(dots); grid.appendChild(card); paint();
      });
      if (d.hair) STYLES.forEach(function (st) {
        var ci = 1, card = el("div", "lp-sh-card"), tile = el("button", "lp-sh-item"), dots = el("div", "lp-sh-dots");
        function paint() { tile.innerHTML = ""; tile.appendChild(icon("hair:" + st + ":" + HCOL[ci])); dots.querySelectorAll("i").forEach(function (x, k) { x.className = k === ci ? "on" : ""; }); }
        HCOL.forEach(function (c, k) { var x = el("i"); x.style.background = HAIRC[c]; x.onclick = function (e) { e.stopPropagation(); ci = k; paint(); }; dots.appendChild(x); });
        tile.type = "button";
        tile.onclick = function () { tile.classList.remove("pop"); void tile.offsetWidth; tile.classList.add("pop"); sayW({ fr: HAIRFR[st][0], en: HAIRFR[st][1] }); add({ ic: "hair:" + st + ":" + HCOL[ci] }); };
        card.appendChild(tile); card.appendChild(dots); grid.appendChild(card); paint();
      });
      main.appendChild(grid);
    }
    body.innerHTML = ""; body.appendChild(main); body.appendChild(tray); home(); drawBag();
  };
})();
