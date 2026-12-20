// Les Petits lesson 1: the words on the first screen match the spoken introduction. Safe to run twice (it also replaces the earlier wording).
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || process.cwd());
const f = path.join(root, "public/levels/A0/les-petits/lesson-engine.js");
if (!fs.existsSync(f)) { console.error("Missing lesson-engine.js"); process.exit(1); }
const raw = fs.readFileSync(f, "utf8"), crlf = raw.includes("\r\n"); let t = raw.replace(/\r\n/g, "\n");
const P = 'style="font-size:.95rem;line-height:1.45;text-align:left;margin:6px 0;"';
const html = '<div style="text-align:center;"><div style="font-size:46px;line-height:1;">\\uD83D\\uDC4B</div><p style="font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;opacity:.7;margin:6px 0;">Teacher intro</p>'
 + '<p ' + P + '><b>Coucou, mon petit !</b> Are you ready for some French fun?</p>'
 + '<p ' + P + '>Today, we\'re learning three ways to greet people and say goodbye in French: <b>Bonjour</b>, <b>Salut</b> and <b>Au revoir</b>!</p>'
 + '<p ' + P + '>Here\'s how it works: I\'ll say a little question and its answer. Listen carefully, then say both after me. We\'ll practise together, one pair at a time.</p>'
 + '<p ' + P + '>We\'ll do this for all three expressions. And when we\'re done, it\'ll be your turn to step into a little French world, where you\'ll meet people and have your own conversation using everything you\'ve just learned!</p>'
 + '<p ' + P + '>Are you ready? <b>On y va !</b> \\uD83C\\uDDEB\\uD83C\\uDDF7</p></div>';
const snippet = '/*L1INTRO*/if(LEVEL==="a0-les-petits"&&LESSON===1){allAssets=allAssets.map(function(a){return(String(a.part)==="1"&&a.type==="text")?Object.assign({},a,{content:\'' + html.replace(/'/g, "\\'") + '\'}):a;});}';
let out;
if (t.includes("/*L1INTRO*/")) { out = t.replace(/\/\*L1INTRO\*\/[\s\S]*?:a;\}\);\}/, () => snippet); }
else { const key = "allAssets = assets || [];"; if (!t.includes(key)) { console.error("Could not find the place to change. Nothing was changed."); process.exit(1); } out = t.replace(key, () => key + snippet); }
if (out === t) { console.log("  already done: lesson 1 intro words"); process.exit(0); }
fs.mkdirSync(path.join(root, ".saybon-backups", "intro1"), { recursive: true }); fs.writeFileSync(path.join(root, ".saybon-backups", "intro1", "lesson-engine-" + Date.now() + ".js"), raw);
fs.writeFileSync(f, crlf ? out.replace(/\n/g, "\r\n") : out); console.log("  changed: lesson 1 intro words");
