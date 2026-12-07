// Run from the repo root:  node pro-fix/apply-pro-fix.mjs
// Patches the Professional lesson player: button styling + remember progress on refresh.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.cwd();
const P = (...a) => path.join(root, ...a);
const rd = f => fs.readFileSync(f, 'utf8');
const wr = (f, s) => fs.writeFileSync(f, s);
const VER = 'pro-ui-r5';

function replaceOnce(src, from, to, label) {
  const n = src.split(from).length - 1;
  if (n !== 1) throw new Error(`[${label}] expected exactly 1 match, found ${n}. File already patched or changed.`);
  return src.replace(from, () => to);
}

/* 1. scene-ui.js : resume progress */
const ui = P('public', 'levels', 'scene-paris', 'scene-ui.js');
let s = rd(ui);
if (s.includes('l1ProKey')) { console.log('scene-ui.js already patched, skipping'); }
else {
  // lessons 5 and 6 were explicitly excluded from resume
  s = replaceOnce(s, "var noResume=/^a0-l[56]$/.test(window.__PRO_ID||'');", "var noResume=false;", 'noResume');
  // one key builder that can be asked for the signed-in or the anonymous key
  s = replaceOnce(s,
    "function l1Key(){if(window.__PRO_L1)return 'psL1:pro:'+(window.lsCurrentUid||'anon')+':'+String(window.__PRO_ID||'a0-l1').replace('-l','-');",
    "function l1ProKey(u){return 'psL1:pro:'+(u||'anon')+':'+String(window.__PRO_ID||'a0-l1').replace('-l','-');}function l1Key(){if(window.__PRO_L1)return l1ProKey(window.lsCurrentUid);",
    'l1Key');
  // read: signed-in key first, then the anonymous one (the account can resolve after the page loads)
  s = replaceOnce(s,
    "function l1Read(){try{var v=localStorage.getItem(l1Key())||'';if(window.__PRO_L1){var m=v.split('@');return (+m[0]>0&&m[1]===String(PRO.rev))?+m[0]:0;}return +v||0;}catch(e){return 0;}}",
    "function l1Read(){try{if(window.__PRO_L1){var ks=[l1ProKey(window.lsCurrentUid),l1ProKey(null)];for(var q=0;q<ks.length;q++){var m=(localStorage.getItem(ks[q])||'').split('@');if(+m[0]>0&&m[1]===String(PRO.rev))return +m[0];}return 0;}var v=localStorage.getItem(l1Key())||'';return +v||0;}catch(e){return 0;}}",
    'l1Read');
  // write under both keys so a late sign-in never hides the saved place; restart clears both
  s = replaceOnce(s,
    "function l1Write(n){try{if(n>0)localStorage.setItem(l1Key(),window.__PRO_L1?(n+'@'+PRO.rev):String(n));else localStorage.removeItem(l1Key());}catch(e){}}",
    "function l1Write(n){try{if(window.__PRO_L1){var ks=[l1ProKey(window.lsCurrentUid),l1ProKey(null)];for(var q=0;q<ks.length;q++){if(n>0)localStorage.setItem(ks[q],n+'@'+PRO.rev);else localStorage.removeItem(ks[q]);}return;}if(n>0)localStorage.setItem(l1Key(),String(n));else localStorage.removeItem(l1Key());}catch(e){}}",
    'l1Write');
  wr(ui, s);
  console.log('patched scene-ui.js');
}

/* 2. lesson-scene.css : buttons */
const css = P('public', 'professional', 'lesson-scene.css');
let c = rd(css);
if (c.includes('pro-ui-r5')) console.log('lesson-scene.css already patched, skipping');
else {
  c += '\n' + rd(path.join(path.dirname(fileURLToPath(import.meta.url)), 'pro-ui-fix.css'));
  wr(css, c);
  console.log('patched lesson-scene.css');
}

/* 3. cache-busting so phones fetch the new files */
const eng = P('public', 'levels', 'lesson-engine-tp.js');
let e = rd(eng);
e = e.replace(/scene-paris\/scene-ui\.js\?v=proa0r4/g, `scene-paris/scene-ui.js?v=${VER}`);
wr(eng, e);
const dir = P('public', 'professional');
for (const f of fs.readdirSync(dir).filter(n => /^lesson\d+\.html$/.test(n))) {
  const p = path.join(dir, f);
  let h = rd(p);
  h = h.replace(/lesson-scene\.css\?v=[^"']*/g, `lesson-scene.css?v=${VER}`)
       .replace(/lesson-engine-tp\.js\?v=[^"']*/g, `lesson-engine-tp.js?v=${VER}`);
  wr(p, h);
}
console.log('cache versions bumped. Done. Deploy and hard-refresh once.');
