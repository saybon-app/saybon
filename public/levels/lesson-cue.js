/* SayBon: one short teacher line before every practice phrase: "Listen closely, then sound exactly like me."
   Eryn for adult/teen lessons, Mira for the children's lessons (window.__sbCueVoice = "eryn" | "mira", set by the loader).
   Plays once per practice card; the speaker/replay button never repeats it. If the clip is missing, lessons carry on silently. */
(function () {
  if (window.__sbCue) return; window.__sbCue = 1;
  var V = (window.__sbCueVoice === "mira") ? "mira" : "eryn", SRC = "/audio/cue/" + V + ".mp3?v=1", bad = false, cue = new Audio(), P = HTMLMediaElement.prototype.play;
  cue.preload = "auto"; cue.__bed = 1; cue.__isCue = 1; cue.src = SRC;
  cue.addEventListener("error", function () { bad = true; });
  function say(done) {
    var fin = false, go = function () { if (fin) return; fin = true; clearTimeout(t); done(); };
    var t = setTimeout(go, 6000);
    if (bad) return go();
    cue.onended = go; cue.onerror = go;
    try { cue.currentTime = 0; var q = P.call(cue); if (q && q.catch) q.catch(go); } catch (e) { go(); }
  }
  function isPractice(el) {
    if (!el || el === cue || el.__cued || el.__isCue) return false;
    if (el.__cue) return true;
    return !!(el.classList && el.classList.contains("ls-teacher-audio-el"));
  }
  HTMLMediaElement.prototype.play = function () {
    var el = this, args = arguments;
    if (bad || !isPractice(el)) return P.apply(el, args);
    el.__cued = 1;
    return new Promise(function (res, rej) { say(function () { var q = P.apply(el, args); if (q && q.then) q.then(res, rej); else res(); }); });
  };
})();
