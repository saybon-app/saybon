// Money side, pages: (1) Income page shows dollars received, cedis received and the combined total in dollars, each entry with its dollar value;
// (2) control room gets a blinking receipt that stays until you click it, and it opens Income.
// Usage: node tools/patch-money-pages.mjs C:\SayBon     (safe to run twice; keeps backups)
import fs from "fs"; import path from "path";
const root = process.argv[2] || "."; let bad = 0;
const bak = path.join(root, ".saybon-backups", "money-pages-" + Date.now()); fs.mkdirSync(bak, { recursive: true });
function edit(file, marker, fn) {
  const p = path.join(root, file); if (!fs.existsSync(p)) { console.log("!! missing " + file); bad++; return; }
  let t = fs.readFileSync(p, "utf8"); if (t.includes(marker)) { console.log(file + ": already done"); return; }
  const crlf = t.includes("\r\n"); if (crlf) t = t.replace(/\r\n/g, "\n");
  try { t = fn(t); } catch (e) { console.log("!! " + file + ": " + e.message); bad++; return; }
  if (crlf) t = t.replace(/\n/g, "\r\n");
  fs.copyFileSync(p, path.join(bak, file.replace(/[\\/]/g, "_"))); fs.writeFileSync(p, t); console.log(file + ": updated");
}
function after(t, anchor, add) { const i = t.indexOf(anchor); if (i < 0) throw new Error("could not find: " + anchor.slice(0, 50)); return t.slice(0, i + anchor.length) + add + t.slice(i + anchor.length); }
function before(t, anchor, add) { const i = t.indexOf(anchor); if (i < 0) throw new Error("could not find: " + anchor.slice(0, 50)); return t.slice(0, i) + add + t.slice(i); }

edit("public/features/admin/financials/income/index.html", "incSummary", t => {
  t = after(t, `<p class="fn-sub">Every dollar coming into the business.</p>`, `
  <div class="fn-card"><div class="fn-summary-grid" id="incSummary"></div><p id="incSumNote" style="margin-top:12px;font-size:.74rem;color:#6d7488;text-align:center;"></p></div>`);
  const a = t.indexOf("function loadIncome(){"), b = t.indexOf("window.deleteIncome = function(id){");
  if (a < 0 || b < 0 || b < a) throw new Error("could not find the income list code");
  const code = `let GHS_RATE = null;
const fm = n => Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
function markSeen(items){ try{ let m=0; (items||[]).forEach(function(r){ if(r.sourceRef){ const c=r.created; const s=c&&(c._seconds||c.seconds)?(c._seconds||c.seconds)*1000:0; if(s>m) m=s; } }); if(m) localStorage.setItem("sbIncomeSeenAt", String(m)); }catch(e){} }
function usdOf(it){ if(typeof it.usdValue==="number") return it.usdValue; if(typeof it.usd==="number") return it.usd; const a=Number(it.amount)||0, c=String(it.currency||"USD").toUpperCase(); if(c==="USD") return a; if(c==="GHS" && GHS_RATE) return a/GHS_RATE; return null; }
function loadIncome(){
  fetch(API_BASE + "/api/convertUsdToGhs?amount=1").then(r=>r.json()).then(j=>{ GHS_RATE = j && j.rate ? Number(j.rate) : null; }).catch(()=>{})
  .then(()=> fetch(API_BASE + "/api/financeIncomeList")).then(r=>r.json()).then(function(items){ markSeen(items); renderIncome(items); })
  .catch(()=>{ document.getElementById("incList").innerHTML = '<p class="fn-empty">Could not load</p>'; });
}
function renderIncome(items){
  const list = document.getElementById("incList"), box = document.getElementById("incSummary"), note = document.getElementById("incSumNote");
  items = items || [];
  let usdRecv = 0, ghsRecv = 0, comb = 0, skipped = 0;
  items.forEach(it => { const c = String(it.currency||"USD").toUpperCase(), a = Number(it.amount)||0; if(c==="USD") usdRecv += a; if(c==="GHS") ghsRecv += a; const u = usdOf(it); if(u===null) skipped++; else comb += u; });
  box.innerHTML = '<div class="fn-summary-box"><div class="fn-summary-label">Received in dollars</div><div class="fn-summary-value income">$'+fm(usdRecv)+'</div></div>'
    + '<div class="fn-summary-box"><div class="fn-summary-label">Received in cedis</div><div class="fn-summary-value income">GH\\u20B5'+fm(ghsRecv)+'</div></div>'
    + '<div class="fn-summary-box"><div class="fn-summary-label">Combined, in dollars</div><div class="fn-summary-value profit">$'+fm(comb)+'</div></div>';
  note.textContent = (GHS_RATE ? "Cedis are counted in dollars at the rate on the day each payment arrived (older entries at today's rate of GH\\u20B5"+fm(GHS_RATE)+" per $1)." : "") + (skipped ? " "+skipped+" entr"+(skipped===1?"y":"ies")+" in another currency not included in the combined total." : "");
  if(!items.length){ list.innerHTML = '<p class="fn-empty">No income logged yet</p>'; return; }
  list.innerHTML = items.map(it => {
    const c = String(it.currency||"USD").toUpperCase(), u = usdOf(it);
    const receiptHtml = it.receiptUrl ? '<a class="fn-receipt-link" href="'+it.receiptUrl+'" target="_blank">Receipt</a>' : '';
    const approx = (c!=="USD" && u!==null) ? '<div style="font-size:.7rem;color:#8b92a3;font-weight:600;text-align:right">\\u2248 $'+fm(u)+'</div>' : '';
    return '<div class="fn-item"><div class="fn-item-left"><div class="fn-item-cat">'+it.category+'</div><div class="fn-item-note">'+(it.note||'')+'</div><div class="fn-item-meta">'+it.date+' - '+it.method+' '+receiptHtml+'</div></div><div><div class="fn-item-amount income">+'+c+' '+fm(it.amount)+'</div>'+approx+'</div><div class="fn-item-actions"><button onclick="deleteIncome(\\''+it.id+'\\')">Delete</button></div></div>';
  }).join("");
}
`;
  t = t.slice(0, a) + code + t.slice(b);
  return t.replace("Every dollar coming into the business.", "Every payment coming into the business, in dollars and cedis.");
});

edit("public/features/admin/index.html", "id=\"rcpt\"", t => {
  t = after(t, `.kb.new .inc b{color:#7ee2a8}`, `
.rcpt{position:relative;width:32px;height:32px;border:1px solid var(--line);border-radius:50%;background:var(--card);display:none;align-items:center;justify-content:center;cursor:pointer}
.rcpt svg{width:16px;height:16px;color:#7ee2a8}
.rcpt b{position:absolute;top:-4px;right:-4px;min-width:16px;height:16px;border-radius:8px;background:#7ee2a8;color:#08140d;font:700 10px/16px "Inter",sans-serif;text-align:center;padding:0 4px}
.rcpt.on{display:flex;border-color:#7ee2a8;animation:rcb 1.1s ease-in-out infinite}
@keyframes rcb{0%,100%{box-shadow:0 0 0 0 rgba(126,226,168,.6);opacity:1}50%{box-shadow:0 0 0 7px rgba(126,226,168,0);opacity:.5}}`);
  t = before(t, `<button class="bell" id="bell"`, `<a class="rcpt" id="rcpt" href="/features/admin/financials/income/" title="New payment received. Click to see it" aria-label="New payment received"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg><b id="rcptN"></b></a>
    `);
  return before(t, `<script src="/js/saybon-tips.js?v=1" defer></script>`, `<script>
(function(){
  var API="https://saybonapp-server.onrender.com", el=document.getElementById("rcpt"), n=document.getElementById("rcptN"), KEY="sbIncomeSeenAt", latest=0;
  if(!el) return;
  function ts(x){ var c=x.created; return (c&&(c._seconds||c.seconds)) ? (c._seconds||c.seconds)*1000 : 0; }
  function check(){
    fetch(API+"/api/financeIncomeList").then(function(r){ if(!r||!r.ok) throw 0; return r.json(); }).then(function(rows){
      if(!Array.isArray(rows)) return;
      var auto=rows.filter(function(r){ return r.sourceRef && Number(r.amount)>0; });
      latest=0; auto.forEach(function(r){ var t=ts(r); if(t>latest) latest=t; });
      var seen=0; try{ seen=parseInt(localStorage.getItem(KEY)||"",10)||0; }catch(e){}
      if(!seen){ seen=latest||Date.now(); try{ localStorage.setItem(KEY,String(seen)); }catch(e){} }
      var fresh=auto.filter(function(r){ return ts(r)>seen; }).length;
      if(fresh>0){ el.className="rcpt on"; n.textContent=fresh>9?"9+":String(fresh); } else { el.className="rcpt"; }
    }).catch(function(){});
  }
  el.addEventListener("click",function(){ try{ localStorage.setItem(KEY,String(latest||Date.now())); }catch(e){} });
  window.addEventListener("adminAuthorized",check); setTimeout(check,3000); setInterval(function(){ if(!document.hidden) check(); },10000);
})();
</script>
`);
});
if (bad) { console.log("\\nSome pages could not be changed. Send me the lines above."); process.exit(1); }
console.log("\nDone. Income shows dollars and cedis; the control room has the blinking receipt.");
