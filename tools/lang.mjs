// SayBon: real English / French selector at the top of the reader (no English section after the book). Safe to run twice.
import fs from "fs";
import path from "path";
const root = process.argv[2];
if (!root) { console.log("Give the project folder."); process.exit(1); }
const rp = path.join(root, "public", "library", "read.html");
let html = fs.readFileSync(rp, "utf8");
if (html.indexOf("sb-lang") !== -1) { console.log("Language selector was already in the reader."); process.exit(0); }
const E = [
 ['let enPage = -1, bil = false, PW = 0, PH = 0;', 'let enPage = -1, bil = false, PW = 0, PH = 0; let curLang = "fr", hasEn = false, frBlocks = [], enBlocks = []; /*sb-lang*/'],
 ['(b.en ? \'<small class="lang">English</small>\' : "")', '""'],
 ['<button class="rdEn" type="button">Read the English version</button>', ''],
 ['const endH = bil ? \'<div class="end">&mdash; The End &mdash;</div>\' :', 'const endH = curLang === "en" ? \'<div class="end">&mdash; The End &mdash;</div>\' : hasEn ? \'<div class="end">&mdash; Fin &mdash;</div>\' :'],
 ['{ const onEn = enPage >= 0 && nums.length && (nums[0] - 1) >= enPage; $("lfr").classList.toggle("on", !onEn); $("len").classList.toggle("on", !!onEn); }', '{ $("lfr").classList.toggle("on", curLang !== "en"); $("len").classList.toggle("on", curLang === "en"); }'],
 ['function gotoEnglish(){ if (enPage >= 0) gotoPage(enPage); }', `function gotoEnglish(){ setLang("en"); }
async function ensureEn(){ if (enBlocks.length) return; if (!(meta && meta.enSrc)) return; try { const r = await fetch(meta.enSrc); if (r.ok) enBlocks = parse(await r.text()).map(x => Object.assign({}, x, { en: true })); } catch (e) {} }
function chIdx(a){ const r = []; a.forEach((b, i) => { if (b.h) r.push(i); }); return r; }
function mapBlk(f, t, i){ const fs = chIdx(f), ts = chIdx(t); if (!fs.length || !ts.length) return Math.min(t.length - 1, Math.round(i / Math.max(1, f.length) * t.length)); let k = -1; fs.forEach((s, j) => { if (s <= i) k = j; }); if (k < 0) return 0; const s0 = fs[k], e0 = k + 1 < fs.length ? fs[k + 1] : f.length, tk = Math.min(k, ts.length - 1), s1 = ts[tk], e1 = tk + 1 < ts.length ? ts[tk + 1] : t.length; return Math.max(0, Math.min(t.length - 1, s1 + Math.floor((i - s0) / Math.max(1, e0 - s0) * (e1 - s1)))); }
async function setLang(l){ if (busy || l === curLang || !hasEn) return; if (l === "en") { await ensureEn(); if (!enBlocks.length) return; } const from = blocks, to = l === "en" ? enBlocks : frBlocks, at = mapBlk(from, to, savedBlk); blocks = to; curLang = l; LS.set("sbLibLang", l); LS.set("sbLib:" + id + ":lang", l); LS.set("sbLib:" + id, String(at)); savedBlk = at; rebuild(at); }`],
 ['$("lfr").onclick = () => gotoPage(0);', '$("lfr").onclick = () => setLang("fr");'],
 ['$("len").onclick = () => gotoEnglish();', '$("len").onclick = () => setLang("en");'],
 ['bil = meta.format === "bilingual";', 'bil = false;'],
 ['const fr = parse(td.fr), en = bil ? parse(td.en) : [];', 'const fr = parse(td.fr); frBlocks = fr; if (td.en) enBlocks = parse(td.en).map(x => Object.assign({}, x, { en: true })); hasEn = !!(td.en || (CB && CB.enSrc)); const en = [];'],
 ['$("lang").hidden = !bil;', '$("lang").hidden = !hasEn; if (hasEn) { const pl = LS.get("sbLib:" + id + ":lang") || (key === null ? (LS.get("sbLibLang") || "fr") : "fr"); if (pl === "en") { await ensureEn(); if (enBlocks.length) { blocks = enBlocks; curLang = "en"; } } }'],
];
for (const [a] of E) if (html.indexOf(a) < 0) { console.log("STOPPED: read.html looks different from what I expected (" + a.slice(0, 40) + "...). Nothing was changed."); process.exit(1); }
for (const [a, b] of E) html = html.split(a).join(b);
const bak = path.join(root, ".saybon-backups", "lang-" + Date.now());
fs.mkdirSync(bak, { recursive: true });
fs.writeFileSync(path.join(bak, "read.html"), fs.readFileSync(rp));
fs.writeFileSync(rp, html, "utf8");
console.log("The reader now has an English / French selector.");
