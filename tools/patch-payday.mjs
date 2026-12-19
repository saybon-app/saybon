// Adds a Payday card to Founder Draw: next payday (the 28th), the amount due, and a tick to confirm you were paid (it records the draw).
// Safe to run twice. Backs up to .saybon-backups\payday-<stamp>. Changes nothing if an anchor is missing.
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || process.cwd());
const rel = "public/features/admin/financials/founder/index.html", f = path.join(root, rel);
if (!fs.existsSync(f)) { console.error("Missing file: " + rel); process.exit(1); }
const raw = fs.readFileSync(f, "utf8"), crlf = raw.includes("\r\n"); let t = raw.replace(/\r\n/g, "\n");
if (t.includes('id="pdCard"')) { console.log("Already done. Nothing to change."); process.exit(0); }
function once(a, b, what) { const n = t.split(a).length - 1; if (n !== 1) { console.error("Could not find the place for: " + what + " (found " + n + "). Nothing was changed."); process.exit(1); } t = t.replace(a, () => b); }

const CARD = `<div class="fn-card" id="pdCard"><h2>Payday</h2><div id="pdBody"><p class="fn-empty">Loading...</p></div></div>

  <div class="fn-card">
    <h2>This Period</h2>`;
once('<div class="fn-card">\n    <h2>This Period</h2>', CARD, "payday card");

once('document.getElementById("fdPercentInput").value = data.percent;',
`document.getElementById("fdPercentInput").value = data.percent;
    window.__fd = data; renderPayday(data);
    try{ if(!localStorage.getItem("sbPayday30")){ localStorage.setItem("sbPayday30","1"); if(Number(data.percent)!==30){ fetch(API_BASE + "/api/financeFounderSetPercent", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({percent:30})}).then(loadFounderData); } } }catch(e){}`, "hook into data load");

once('\nloadFounderData();\n</script>', `
/* ---------- Payday: the 28th of every month. First payday: 28 Dec 2026. ---------- */
const PAYDAY_DAY = 28, FIRST_PAYDAY = "2026-12-28";
function pdPad(n){ return String(n).padStart(2,"0"); }
function pdYmd(d){ return d.getFullYear()+"-"+pdPad(d.getMonth()+1)+"-"+pdPad(d.getDate()); }
function pdDayOf(y,m){ const last = new Date(y,m+1,0).getDate(); return new Date(y,m,Math.min(PAYDAY_DAY,last)); }
function pdNice(d){ return d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}); }
function renderPayday(data){
  const el = document.getElementById("pdBody"); if(!el) return;
  const now = new Date(); now.setHours(0,0,0,0);
  const thisPd = pdDayOf(now.getFullYear(), now.getMonth());
  const cycle = now >= thisPd ? thisPd : pdDayOf(now.getFullYear(), now.getMonth()-1);
  const nextPd = now < thisPd ? thisPd : pdDayOf(now.getFullYear(), now.getMonth()+1);
  const firstPd = new Date(FIRST_PAYDAY + "T00:00:00");
  const key = "Payday " + cycle.getFullYear() + "-" + pdPad(cycle.getMonth()+1);
  const paid = (data.draws||[]).filter(function(d){ return (d.note||"").indexOf(key) === 0; })[0];
  const due = Math.max(0, Number(data.available) - Number(data.taken));
  const days = Math.round((nextPd - now) / 86400000);
  const when = days === 0 ? "today" : (days === 1 ? "tomorrow" : "in " + days + " days");
  const calc = data.percent + "% of profit (USD " + Number(data.profit).toFixed(2) + "), minus USD " + Number(data.taken).toFixed(2) + " already taken";
  let h = "";
  if(cycle >= firstPd && paid){
    h = '<div class="pd-row"><div class="pd-tick done">&#10003;</div><div><div class="pd-big">Paid: USD ' + Number(paid.amount).toFixed(2) + '</div><div class="pd-small">Recorded on ' + paid.date + '</div></div></div>' +
        '<div class="pd-small" style="margin-top:12px">Next payday: ' + pdNice(nextPd) + ' (' + when + ')</div>';
  } else if(cycle >= firstPd){
    h = '<div class="pd-small">' + (cycle.getTime() === now.getTime() ? "It is payday today" : "Payday was " + pdNice(cycle)) + '</div><div class="pd-big" style="margin:6px 0 2px">Due: USD ' + due.toFixed(2) + '</div><div class="pd-small">' + calc + '</div>' +
        (due > 0 ? '<div class="pd-row" style="margin-top:14px"><label class="pd-chk"><input type="checkbox" id="pdTick"><span class="pd-tick"></span><span>I have received my salary</span></label></div>' +
          '<div class="fn-field" style="margin-top:10px"><label>Amount received (USD)</label><input type="number" step="0.01" id="pdAmt" value="' + due.toFixed(2) + '"></div>'
          : '<div class="pd-small" style="margin-top:12px">No profit to draw yet, so nothing is due this time.</div>') +
        '<p id="pdMsg" class="pd-small" style="margin-top:8px"></p>';
  } else {
    h = '<div class="pd-big">Next payday: ' + pdNice(nextPd) + '</div><div class="pd-small" style="margin-top:4px">' + when + '. If it were payday today you would be due USD ' + due.toFixed(2) + ' (' + calc + ').</div>';
  }
  el.innerHTML = h;
  const tick = document.getElementById("pdTick");
  if(tick) tick.addEventListener("change", function(){
    const msg = document.getElementById("pdMsg"), amt = parseFloat(document.getElementById("pdAmt").value);
    if(!tick.checked) return;
    if(isNaN(amt) || amt <= 0){ tick.checked = false; msg.textContent = "Enter the amount you received first."; return; }
    tick.disabled = true; msg.textContent = "Recording...";
    fetch(API_BASE + "/api/financeFounderDrawAdd", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({date: pdYmd(new Date()), amount: amt, currency: "USD", note: key + " salary"})})
      .then(function(r){ if(!r.ok) throw 0; loadFounderData(); })
      .catch(function(){ tick.disabled = false; tick.checked = false; msg.textContent = "Could not record it. Try again."; });
  });
}
(function(){ const s = document.createElement("style"); s.textContent = ".pd-big{font-family:'Fraunces',serif;font-size:1.5rem;color:#f6f1e4}.pd-small{font-size:.8rem;color:#8b92a3;line-height:1.5}.pd-row{display:flex;align-items:center;gap:14px}.pd-chk{display:flex;align-items:center;gap:12px;cursor:pointer;font-size:.95rem;color:#f6f1e4}.pd-chk input{position:absolute;opacity:0}.pd-tick{width:30px;height:30px;border-radius:50%;border:1.5px solid #d4af6a;display:flex;align-items:center;justify-content:center;color:#14161c;font-size:1rem;flex:none}.pd-chk input:checked+.pd-tick,.pd-tick.done{background:#7cc576;border-color:#7cc576;color:#0f1a10;font-weight:700}.pd-chk input:checked+.pd-tick:after{content:'\\\\2713'}"; document.head.appendChild(s); })();

loadFounderData();
</script>`, "payday script");
const out = crlf ? t.replace(/\n/g, "\r\n") : t;
const bak = path.join(root, ".saybon-backups", "payday-" + new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14));
fs.mkdirSync(path.dirname(path.join(bak, rel)), { recursive: true }); fs.writeFileSync(path.join(bak, rel), raw); fs.writeFileSync(f, out);
console.log("Done. Founder Draw now has a Payday card.");
