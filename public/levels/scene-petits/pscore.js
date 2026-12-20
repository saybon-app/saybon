/* Les Petits: real pronunciation score for one spoken turn (shared by the drills). window.SBPScore.score(blob, "Bonjour bonjour") -> {score} | {quiet:true} | {err:true} */
(function () {
  if (window.SBPScore) return;
  var API = 'https://saybonapp-server.onrender.com';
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
  function score(blob, expected) {
    return toWav(blob).then(function (wav) {
      if (wav.pk < .012) return { quiet: true };
      return fetch(API + '/api/assessPronunciation?referenceText=' + encodeURIComponent(expected), { method: 'POST', body: wav })
        .then(function (r) { return r.json(); })
        .then(function (j) { var s = pickScore(j); return s === null ? { err: true } : { score: Math.max(0, Math.min(100, s)) }; });
    }).catch(function () { return { err: true }; });
  }
  /* kinder marking for Les Petits: a gentle curve, so a raw 58 shows as about 71 and a raw 40 as about 57. 0 stays 0 and 100 stays 100. */
  function kid(s) { s = Math.max(0, Math.min(100, +s || 0)); return Math.round(100 * Math.pow(s / 100, .62)); }
  window.SBPScore = { score: score, kid: kid };
})();
