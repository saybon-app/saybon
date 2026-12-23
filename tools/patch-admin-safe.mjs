// If the Schools / Professionals admin pages cannot finish loading, show a clear message (with the reason) instead of a blank page. Safe to run again.
import fs from "fs"; import path from "path";
const root = process.cwd();
const SAFE = `<script>/*SBSAFE*/(function(){var shown=0;window.addEventListener("error",function(e){window.__sbErr=window.__sbErr||(e&&e.message)||("could not load "+((e&&e.target&&(e.target.src||e.target.href))||"a file"))},true);window.addEventListener("unhandledrejection",function(e){window.__sbErr=window.__sbErr||String((e.reason&&e.reason.message)||e.reason)});
setTimeout(function(){if(shown||document.body.classList.contains("rdy"))return;shown=1;var d=document.createElement("div");d.style.cssText="position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(20,22,30,.96);color:#fff;font:600 16px Nunito,Arial,sans-serif;text-align:center;padding:24px";d.innerHTML='<div style="max-width:460px"><div style="font-size:20px;margin-bottom:10px">This page could not finish loading.</div><div style="opacity:.8;font-weight:400;margin-bottom:18px">Please check your internet and try again.</div><button onclick="location.reload()" style="padding:10px 24px;border-radius:999px;border:0;background:#f4d98a;color:#2a1d04;font:700 15px Nunito,Arial,sans-serif;cursor:pointer">Refresh</button><div style="margin-top:18px;font:400 12px monospace;opacity:.55;word-break:break-word">'+String(window.__sbErr||"no further detail").replace(/[<>&]/g,"")+'</div></div>';document.documentElement.appendChild(d)},12000)})();</script>
`;
let bad = 0;
for (const rel of ["public/schools/admin.html", "public/professional/company/index.html"]) {
  const f = path.join(root, rel); if (!fs.existsSync(f)) { console.log("Not found, skipped: " + rel); continue; }
  let t = fs.readFileSync(f, "utf8"); const crlf = t.includes("\r\n"); t = t.replace(/\r\n/g, "\n");
  if (t.includes("/*SBSAFE*/")) { console.log("Already done: " + rel); continue; }
  if (!t.includes("</head>")) { console.log("PROBLEM: no </head> in " + rel); bad++; continue; }
  t = t.replace("</head>", SAFE + "</head>"); fs.writeFileSync(f, crlf ? t.replace(/\n/g, "\r\n") : t); console.log("Safety message added: " + rel);
}
if (bad) process.exit(1);
