// Les Petits lesson 1: the words on the first screen now match the new spoken introduction. Safe to run twice.
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || process.cwd());
const f = path.join(root, "public/levels/A0/les-petits/lesson-engine.js");
if (!fs.existsSync(f)) { console.error("Missing lesson-engine.js"); process.exit(1); }
const raw = fs.readFileSync(f, "utf8"), crlf = raw.includes("\r\n"); let t = raw.replace(/\r\n/g, "\n");
if (t.includes("/*L1INTRO*/")) { console.log("  already done: lesson 1 intro words"); process.exit(0); }
const key = "allAssets = assets || [];";
if (!t.includes(key)) { console.error("Could not find the place to change. Nothing was changed."); process.exit(1); }
const html = '<div style="text-align:center;"><div style="font-size:64px;line-height:1;">\\uD83E\\uDDD1\\u200D\\uD83C\\uDFEB</div><p style="font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;opacity:.7;margin:6px 0;">Teacher intro</p><p style="font-size:1.05rem;line-height:1.6;text-align:left;">Hello, and welcome! Today we learn three simple phrases: <b>Bonjour</b>, which means hello; <b>Salut</b>, which means hi; and <b>Au revoir</b>, which means goodbye. Here is how we practise: I say a greeting and its answer together, and you say both together, just like me. Listen to how I say them, and copy the sound exactly. Ready? Let\'s go!</p></div>';
const add = '/*L1INTRO*/if(LEVEL==="a0-les-petits"&&LESSON===1){allAssets=allAssets.map(function(a){return(String(a.part)==="1"&&a.type==="text")?Object.assign({},a,{content:\'' + html.replace(/'/g, "\\'") + '\'}):a;});}';
t = t.replace(key, key + add);
fs.mkdirSync(path.join(root, ".saybon-backups", "intro1"), { recursive: true }); fs.writeFileSync(path.join(root, ".saybon-backups", "intro1", "lesson-engine.js"), raw);
fs.writeFileSync(f, crlf ? t.replace(/\n/g, "\r\n") : t); console.log("  changed: lesson 1 intro words");
