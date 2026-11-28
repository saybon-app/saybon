// Handwriting pad for French for Schools. Finger / stylus / mouse on a canvas.
//   const pad = createPad(el, { guide: "é", mode: "trace" | "model" | "free", font: "Nunito" });
//   pad.check()  -> { pass, coverage, stray }   (trace mode: rule-based, free, runs in the browser)
//   pad.image()  -> PNG data URL                (for a Claude read of free writing; the server does the reading)
//   pad.clear(), pad.undo(), pad.isEmpty(), pad.destroy()
// Trace check: coverage = share of the guide letter the child's ink covers; stray = share of ink that missed the letter.
// It does not yet check stroke order or direction.
export function createPad(host, opts) {
  opts = opts || {};
  var mode = opts.mode || "free", guide = opts.guide || "", font = opts.font || "Nunito, sans-serif";
  var W = opts.width || 520, H = opts.height || 260, R = window.devicePixelRatio || 1;
  var wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:100%;max-width:" + W + "px;aspect-ratio:" + W + "/" + H + ";margin:0 auto;border-radius:18px;background:#fffdf5;border:2px solid #b7dcc8;box-shadow:inset 0 0 0 6px #fff;touch-action:none;overflow:hidden";
  var lines = document.createElement("canvas"), ink = document.createElement("canvas");
  [lines, ink].forEach(function (c) { c.width = W * R; c.height = H * R; c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none"; wrap.appendChild(c); });
  host.appendChild(wrap);
  var lx = lines.getContext("2d"), ix = ink.getContext("2d");
  lx.scale(R, R); ix.scale(R, R);

  // ruled lines + faint guide
  function size() { if (mode === "free") return 80; return guide.length > 1 ? Math.max(70, Math.min(150, (W - 60) / (guide.length * 0.55))) : 190; }
  function drawLines() {
    lx.clearRect(0, 0, W, H);
    var base = H * 0.72;
    lx.strokeStyle = "#cfe8da"; lx.lineWidth = 2;
    [base - size() * 0.72, base].forEach(function (y) { lx.beginPath(); lx.moveTo(18, y); lx.lineTo(W - 18, y); lx.stroke(); });
    lx.setLineDash([6, 6]); lx.beginPath(); lx.moveTo(18, base - size() * 0.36); lx.lineTo(W - 18, base - size() * 0.36); lx.stroke(); lx.setLineDash([]);
    if (guide && mode !== "free") {
      lx.font = "800 " + size() + "px " + font; lx.textAlign = "center"; lx.textBaseline = "alphabetic";
      lx.fillStyle = mode === "trace" ? "rgba(20,81,60,.16)" : "rgba(20,81,60,.0)"; lx.fillText(guide, W / 2, base);
      if (mode === "trace") { lx.strokeStyle = "rgba(20,81,60,.35)"; lx.setLineDash([5, 5]); lx.lineWidth = 2; lx.strokeText(guide, W / 2, base); lx.setLineDash([]); }
    }
  }
  drawLines();

  var strokes = [], cur = null;
  function pos(e) { var r = ink.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height, p: e.pressure || 0.5 }; }
  function redraw() {
    ix.clearRect(0, 0, W, H); ix.lineCap = "round"; ix.lineJoin = "round"; ix.strokeStyle = "#16342a"; ix.lineWidth = 9;
    strokes.forEach(function (s) {
      ix.beginPath();
      if (s.length === 1) { ix.arc(s[0].x, s[0].y, 4.5, 0, 6.3); ix.fillStyle = "#16342a"; ix.fill(); return; }
      ix.moveTo(s[0].x, s[0].y);
      for (var i = 1; i < s.length - 1; i++) { var m = { x: (s[i].x + s[i + 1].x) / 2, y: (s[i].y + s[i + 1].y) / 2 }; ix.quadraticCurveTo(s[i].x, s[i].y, m.x, m.y); }
      ix.lineTo(s[s.length - 1].x, s[s.length - 1].y); ix.stroke();
    });
  }
  function down(e) { if (e.button > 0) return; e.preventDefault(); try { ink.setPointerCapture(e.pointerId); } catch (x) {} cur = [pos(e)]; strokes.push(cur); redraw(); notify(); }
  function move(e) { if (!cur) return; e.preventDefault(); cur.push(pos(e)); redraw(); }
  function up(e) { if (!cur) return; cur = null; notify(); }
  ink.addEventListener("pointerdown", down); ink.addEventListener("pointermove", move);
  ink.addEventListener("pointerup", up); ink.addEventListener("pointercancel", up); ink.addEventListener("pointerleave", up);
  function notify() { if (opts.onChange) opts.onChange(strokes.length); }

  function mask() {  // the guide letter, thickened so a child's wobble still counts
    var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d"), base = H * 0.72;
    x.font = "800 " + size() + "px " + font; x.textAlign = "center"; x.fillStyle = "#000"; x.fillText(guide, W / 2, base);
    x.lineWidth = 16; x.strokeStyle = "#000"; x.lineJoin = "round"; x.strokeText(guide, W / 2, base);
    return x.getImageData(0, 0, W, H).data;
  }
  function check() {
    if (!strokes.length) return { pass: false, coverage: 0, stray: 0, empty: true };
    var m = mask(), full = document.createElement("canvas"); full.width = W; full.height = H; var fx = full.getContext("2d");
    fx.drawImage(ink, 0, 0, W, H); var d = fx.getImageData(0, 0, W, H).data;
    // plain (unthickened) glyph to measure how much of the letter itself was covered
    var g = document.createElement("canvas"); g.width = W; g.height = H; var gx = g.getContext("2d"); gx.font = "800 " + size() + "px " + font; gx.textAlign = "center"; gx.fillStyle = "#000"; gx.fillText(guide, W / 2, H * 0.72);
    var gd = gx.getImageData(0, 0, W, H).data, glyph = 0, hit = 0, inkPx = 0, stray = 0, i;
    // ink thickened by a small blur-like pass: sample on a 3px grid for speed
    for (var y = 0; y < H; y += 3) for (var x2 = 0; x2 < W; x2 += 3) {
      i = (y * W + x2) * 4;
      var hasInk = d[i + 3] > 40, inMask = m[i + 3] > 40, inGlyph = gd[i + 3] > 40;
      if (inGlyph) { glyph++; if (nearInk(d, x2, y)) hit++; }
      if (hasInk) { inkPx++; if (!inMask) stray++; }
    }
    var coverage = glyph ? hit / glyph : 0, st = inkPx ? stray / inkPx : 1;
    return { pass: coverage >= 0.6 && st <= 0.35, coverage: Math.round(coverage * 100) / 100, stray: Math.round(st * 100) / 100 };
  }
  function nearInk(d, x, y) { for (var dy = -9; dy <= 9; dy += 3) for (var dx = -9; dx <= 9; dx += 3) { var xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; if (d[(yy * W + xx) * 4 + 3] > 40) return true; } return false; }

  return {
    check: check,
    image: function () { var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.drawImage(ink, 0, 0, W, H); return c.toDataURL("image/png"); },
    clear: function () { strokes = []; redraw(); notify(); },
    undo: function () { strokes.pop(); redraw(); notify(); },
    isEmpty: function () { return !strokes.length; },
    setGuide: function (g, m) { guide = g; if (m) mode = m; strokes = []; redraw(); drawLines(); notify(); },
    destroy: function () { wrap.remove(); }
  };
}
