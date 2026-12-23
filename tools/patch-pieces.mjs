// Long sentences are taught in pieces: before the three "say it with me" rounds, an exchange that has piece recordings plays its question
// and answer one short piece at a time, with a gap to repeat each. Only exchanges that carry "pieces" (new adult lessons) are affected.
// The first exchange of a new adult lesson also plays a short preview of the whole conversation of that lesson first.
// Safe to run again.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const f = path.join(root, "public", "levels", "scene-petits", "pairdrill.js");
if (!fs.existsSync(f)) { console.log("pairdrill.js not found, skipped"); process.exit(0); }
let s = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
if (s.includes("/*SBPIECES*/")) { console.log("Pieces already in place."); process.exit(0); }
const a1 = "    async function rounds() {\n      await play(u('rep_intro')); if (dead()) return;\n";
const b1 = `    /*SBPIECES*/
    async function piecesRound() {
      var P = D.pieces || {}, parts = [['q', 'question'], ['a', 'answer']];
      for (var pi = 0; pi < parts.length; pi++) {
        var key = parts[pi][0], n = P[key] || 0; if (!n) continue;
        for (var k = 1; k <= n; k++) {
          say('This one is long, so we take it in pieces. Piece ' + k + ' of ' + n + ' of the ' + parts[pi][1] + ': listen, then say it.');
          var t0 = Date.now(); await play(u(o.word + '_' + key + '_p' + k)); if (dead()) return;
          var d0 = (Date.now() - t0) / 1000;
          recLive = true; await wait(Math.max(2.5, d0 * 1.7 + 1)); recLive = false; if (dead()) return;
          await wait(.3);
        }
      }
      say('Now the whole thing, together.');
    }
    async function rounds() {
      await play(u('rep_intro')); if (dead()) return;
      try { if (D.pieces && (D.pieces.q || D.pieces.a)) { await piecesRound(); if (dead()) return; } } catch (e) { }
`;
const a2 = "      steps(1); say('Listen, then say both with me!');\n      await play(u(N.open));\n";
const b2 = `      steps(1); say('Listen, then say both with me!');
      try { await previewRound(); if (dead()) return; steps(1); say('Listen, then say both with me!'); } catch (e) { }
      await play(u(N.open));
`;
const a3 = "    async function start() {\n";
const b3 = `    /*SBPREVIEW*/
    async function previewRound() {
      var A = window.__AD; if (!A || !A.NEW) return;
      var ids = [2, 3, 4].map(function (k) { return A.NEW[LNO + '-' + k]; });
      if (!ids[0] || ids[0] !== o.word) return;
      for (var i = 0; i < ids.length; i++) {
        var w = (window.SBPD_WORDS || {})[ids[i]]; if (!w) return;
        say('By the end of this lesson you will have this conversation. Just listen. ' + (i + 1) + ' of ' + ids.length + ': ' + (w.qEn || ''));
        await play(u(ids[i] + '_q')); if (dead()) return; await wait(.3);
        await play(u(ids[i] + '_a')); if (dead()) return; await wait(.5);
      }
    }
    async function start() {
`;
if (!s.includes(a1) || !s.includes(a2) || !s.includes(a3)) { console.log("PROBLEM: the repeat rounds were not found in pairdrill.js, so long sentences are not taught in pieces yet. Send me this line."); process.exit(1); }
s = s.replace(a1, b1).replace(a3, b3).replace(a2, b2); fs.writeFileSync(f, s); console.log("Long sentences are now taught in pieces, and each new lesson starts with a preview of its conversation.");
