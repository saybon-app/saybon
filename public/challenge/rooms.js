/* SayBon Challenge: live rooms.
   One small data layer used by the landing page, the race page and the play page.
   Real mode  = Firestore (players must be signed in to SayBon).
   Local mode = ?local=1, two or more browser tabs on one computer talk to each other (for testing only). */
(function () {
  var Q = new URLSearchParams(location.search);
  var LOCAL = Q.get('local') === '1';
  try { if (LOCAL) sessionStorage.setItem('sb_local', '1'); else if (sessionStorage.getItem('sb_local') === '1') LOCAL = true; } catch (e) {}

  function code6() { var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }

  /* ================= local (test) backend ================= */
  var L = (function () {
    var bc = null; try { bc = new BroadcastChannel('sbfake'); } catch (e) {}
    var subs = [];
    function key(c) { return 'sbfake:' + c; }
    function read(c) { try { return JSON.parse(localStorage.getItem(key(c)) || 'null'); } catch (e) { return null; } }
    function write(c, d) { localStorage.setItem(key(c), JSON.stringify(d)); try { bc && bc.postMessage({ c: c }); } catch (e) {} fire(c); }
    function fire(c) { subs.forEach(function (s) { if (s.c === c) s.fn(); }); }
    if (bc) bc.onmessage = function (m) { fire(m.data.c); };
    window.addEventListener('storage', function (e) { if (e.key && e.key.indexOf('sbfake:') === 0) fire(e.key.slice(7)); });
    function uid() { var u = sessionStorage.getItem('sbfake_uid'); if (!u) { u = 'u' + Math.random().toString(36).slice(2, 9); sessionStorage.setItem('sbfake_uid', u); } return u; }
    return {
      me: function () { return Promise.resolve({ uid: uid(), name: Q.get('as') || sessionStorage.getItem('sbfake_name') || null, school: sessionStorage.getItem('sbfake_school') === '1' }); },
      createRoom: function (c, d) { write(c, { room: d, players: {}, events: [] }); return Promise.resolve(); },
      getRoom: function (c) { var s = read(c); return Promise.resolve(s ? s.room : null); },
      setRoom: function (c, p) { var s = read(c); if (!s) return Promise.resolve(); Object.assign(s.room, p); write(c, s); return Promise.resolve(); },
      watchRoom: function (c, cb) { var f = function () { var s = read(c); cb(s ? s.room : null); }; subs.push({ c: c, fn: f }); setTimeout(f, 0); return function () { subs = subs.filter(function (x) { return x.fn !== f; }); }; },
      setPlayer: function (c, id, p) { var s = read(c); if (!s) return Promise.resolve(); var o = s.players[id] || { id: id }; var fin = Object.assign({}, o.fin || {}, p.fin || {}); s.players[id] = Object.assign(o, p); if (p.fin) s.players[id].fin = fin; write(c, s); return Promise.resolve(); },
      watchPlayers: function (c, cb) { var f = function () { var s = read(c); cb(s ? Object.keys(s.players).map(function (k) { return s.players[k]; }) : []); }; subs.push({ c: c, fn: f }); setTimeout(f, 0); return function () { subs = subs.filter(function (x) { return x.fn !== f; }); }; },
      addEvent: function (c, e) { var s = read(c); if (!s) return Promise.resolve(); e.id = 'e' + Date.now() + Math.random().toString(36).slice(2, 6); s.events.push(e); write(c, s); return Promise.resolve(); },
      watchEvents: function (c, cb) { var seen = {}; var f = function () { var s = read(c); if (!s) return; s.events.forEach(function (e) { if (!seen[e.id]) { seen[e.id] = 1; cb(e); } }); }; subs.push({ c: c, fn: f }); setTimeout(f, 0); return function () { subs = subs.filter(function (x) { return x.fn !== f; }); }; }
    };
  })();

  /* ================= real (Firestore) backend ================= */
  var fbp = null;
  function fb() {
    if (fbp) return fbp;
    fbp = Promise.all([
      import('/js/firebase-core.js'), import('/js/firebase-init.js'),
      import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js'),
      import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js')
    ]).then(function (m) { return { auth: m[0].auth, db: m[1].db, fs: m[2], au: m[3] }; });
    return fbp;
  }
  var R = {
    me: function () {
      return fb().then(function (f) {
        return new Promise(function (res) {
          var off = f.au.onAuthStateChanged(f.auth, function (u) {
            off();
            res(u ? { uid: u.uid, name: u.displayName || null, school: false } : null);
          });
        });
      });
    },
    createRoom: function (c, d) { return fb().then(function (f) { return f.fs.setDoc(f.fs.doc(f.db, 'challengeRooms', c), d); }); },
    getRoom: function (c) { return fb().then(function (f) { return f.fs.getDoc(f.fs.doc(f.db, 'challengeRooms', c)).then(function (s) { return s.exists() ? s.data() : null; }); }); },
    setRoom: function (c, p) { return fb().then(function (f) { return f.fs.setDoc(f.fs.doc(f.db, 'challengeRooms', c), p, { merge: true }); }); },
    watchRoom: function (c, cb) {
      var off = null, dead = false;
      fb().then(function (f) { if (dead) return; off = f.fs.onSnapshot(f.fs.doc(f.db, 'challengeRooms', c), function (s) { cb(s.exists() ? s.data() : null); }); });
      return function () { dead = true; off && off(); };
    },
    setPlayer: function (c, id, p) { return fb().then(function (f) { return f.fs.setDoc(f.fs.doc(f.db, 'challengeRooms', c, 'players', id), p, { merge: true }); }); },
    watchPlayers: function (c, cb) {
      var off = null, dead = false;
      fb().then(function (f) { if (dead) return; off = f.fs.onSnapshot(f.fs.collection(f.db, 'challengeRooms', c, 'players'), function (s) { cb(s.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; })); }); });
      return function () { dead = true; off && off(); };
    },
    addEvent: function (c, e) { return fb().then(function (f) { return f.fs.addDoc(f.fs.collection(f.db, 'challengeRooms', c, 'events'), e); }); },
    watchEvents: function (c, cb) {
      var off = null, dead = false;
      fb().then(function (f) {
        if (dead) return;
        off = f.fs.onSnapshot(f.fs.query(f.fs.collection(f.db, 'challengeRooms', c, 'events'), f.fs.orderBy('t')), function (s) {
          s.docChanges().forEach(function (ch) { if (ch.type === 'added') { var x = ch.doc.data(); x.id = ch.doc.id; cb(x); } });
        });
      });
      return function () { dead = true; off && off(); };
    }
  };

  var B = LOCAL ? L : R;
  window.SBRooms = {
    LOCAL: LOCAL, code6: code6, me: B.me, createRoom: B.createRoom, getRoom: B.getRoom, setRoom: B.setRoom,
    watchRoom: B.watchRoom, setPlayer: B.setPlayer, watchPlayers: B.watchPlayers, addEvent: B.addEvent, watchEvents: B.watchEvents
  };
  /* leave a race: you disappear from it for everyone. If you are the host, the race ends for all. */
  window.SBRooms.leave = function (code, isHost) {
    return B.me().then(function (u) {
      if (!u) return;
      var go = isHost ? B.setRoom(code, { state: 'finished' }) : Promise.resolve();
      return go.then(function () { return B.setPlayer(code, u.uid, { left: true }); });
    }).then(function () {
      try {
        var l = JSON.parse(localStorage.getItem('sb_my_races') || '[]').filter(function (r) { return r.room !== code; });
        localStorage.setItem('sb_my_races', JSON.stringify(l));
        var m = JSON.parse(localStorage.getItem('sb_my_race') || 'null'); if (m && m.room === code) localStorage.removeItem('sb_my_race');
      } catch (e) {}
    });
  };
  window.dispatchEvent(new Event('sbrooms-ready'));
})();
