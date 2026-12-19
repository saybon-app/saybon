// Money side, server: every income/expense is kept in its own currency AND with its dollar value; totals are added in dollars;
// Paystack payments are labelled Paystack; monthly renewals (Stripe invoice.paid, Paystack charge.success) are logged by themselves.
// Usage: node tools/patch-money-server.mjs C:\SayBon     (safe to run twice; keeps a backup)
import fs from "fs"; import path from "path";
const root = process.argv[2] || ".", file = path.join(root, "server.js");
let t = fs.readFileSync(file, "utf8");
if (t.includes("usdValueOf")) { console.log("server.js already has the money change. Nothing to do."); process.exit(0); }
const crlf = t.includes("\r\n"), nl = s => crlf ? s.replace(/\r?\n/g, "\r\n") : s;
let bad = 0;
const rep = (label, from, to) => { from = nl(from); to = nl(to); const i = t.indexOf(from); if (i < 0) { console.log("!! could not find: " + label); bad++; return; } if (t.indexOf(from, i + 1) >= 0) { console.log("!! found more than once: " + label); bad++; return; } t = t.slice(0, i) + to + t.slice(i + from.length); };

// helpers (placed just before logAutoIncomeOnce)
rep("helpers anchor", `async function logAutoIncomeOnce(sourceRef, amount, currency, category, note){`,
`// ---- money in two currencies: value of any entry in US dollars ----
let _allRates = { rates: null, at: 0 };
async function usdValueOf(amount, currency){
  const a = Number(amount); if(!isFinite(a)) return null;
  const c = String(currency || "USD").toUpperCase();
  if(c === "USD") return Math.round(a * 100) / 100;
  try{
    if(c === "GHS"){ const r = await getUsdToGhsRate(); return r ? Math.round((a / r) * 100) / 100 : null; }
    if(!_allRates.rates || Date.now() - _allRates.at > 3600000){
      const data = await new Promise((resolve, reject) => { https.get("https://open.er-api.com/v6/latest/USD", (rs) => { let b = ""; rs.on("data", x => { b += x; }); rs.on("end", () => { try{ resolve(JSON.parse(b)); }catch(e){ reject(e); } }); }).on("error", reject); });
      if(data && data.rates) _allRates = { rates: data.rates, at: Date.now() };
    }
    const r2 = _allRates.rates && _allRates.rates[c];
    return r2 ? Math.round((a / r2) * 100) / 100 : null;
  }catch(e){ console.error("usdValueOf failed", e.message); return null; }
}
async function entryUsd(d){
  if(d && typeof d.usdValue === "number") return d.usdValue;
  const v = await usdValueOf(d && d.amount, d && d.currency);
  return v === null ? (Number(d && d.amount) || 0) : v;
}

async function logAutoIncomeOnce(sourceRef, amount, currency, category, note, method){`);
rep("log: method + usd", `amount, currency, method:"Stripe", category, note,
sourceRef, receiptUrl:null,`, `amount, currency, usdValue:(await usdValueOf(amount, currency)), method:(method || "Stripe"), category, note,
sourceRef, receiptUrl:null,`);

// totals in dollars
rep("computeProfitUSD", `incomeSnap.forEach(doc => { totalIncome += Number(doc.data().amount) || 0; });
expenseSnap.forEach(doc => { totalExpenses += Number(doc.data().amount) || 0; });`,
`for(const doc of incomeSnap.docs){ totalIncome += await entryUsd(doc.data()); }
for(const doc of expenseSnap.docs){ totalExpenses += await entryUsd(doc.data()); }`);
rep("founder draws taken", `draws.forEach(d => { taken += Number(d.amount) || 0; });`, `for(const d of draws){ taken += await entryUsd(d); }`);
rep("report draws", `drawsSnap.forEach(doc => { totalDraws += Number(doc.data().amount) || 0; });`, `for(const doc of drawsSnap.docs){ totalDraws += await entryUsd(doc.data()); }`);
rep("report by category", `expenseSnap.forEach(doc => {
const d = doc.data();
byCategory[d.category] = (byCategory[d.category] || 0) + (Number(d.amount) || 0);
});`, `for(const doc of expenseSnap.docs){
const d = doc.data();
byCategory[d.category] = (byCategory[d.category] || 0) + (await entryUsd(d));
}`);

// lists carry the dollar value; new manual entries store it
rep("income list", `const snapshot = await db.collection("financeIncome").orderBy("date","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));`, `const snapshot = await db.collection("financeIncome").orderBy("date","desc").get();
res.json(await Promise.all(snapshot.docs.map(async doc => { const d = doc.data(); return { id: doc.id, ...d, usd: await entryUsd(d) }; })));`);
rep("income add", `db.collection("financeIncome").add({date, amount, currency,`, `db.collection("financeIncome").add({date, amount, currency, usdValue:(await usdValueOf(amount, currency)),`);
rep("expense add", `db.collection("financeExpenses").add({date, amount, currency,`, `db.collection("financeExpenses").add({date, amount, currency, usdValue:(await usdValueOf(amount, currency)),`);

// donations: right payment-method label, and one record per charge (first payment and every renewal)
rep("session ref", `await logAutoIncomeOnce(
"stripe_donation_" + session.id,`, `await logAutoIncomeOnce(
((session.mode === "subscription" && session.invoice) ? "stripe_invoice_" + (typeof session.invoice === "string" ? session.invoice : session.invoice.id) : "stripe_donation_" + session.id),`);
rep("paystack label", `"Auto-logged Paystack donation from " + (paystackData.data.customer ? paystackData.data.customer.email : "unknown")
);`, `"Auto-logged Paystack donation from " + (paystackData.data.customer ? paystackData.data.customer.email : "unknown"),
"Paystack"
);`);
rep("stripe renewals", `if(ev.type !== "checkout.session.completed") return;
const session = ev.data.object;
const jobId = session.metadata && session.metadata.jobId;`, `if(ev.type === "invoice.paid"){
const inv = ev.data.object;
const imd = (inv.subscription_details && inv.subscription_details.metadata) || ((inv.lines && inv.lines.data && inv.lines.data[0] && inv.lines.data[0].metadata) || {});
if(inv.subscription && (inv.amount_paid || 0) > 0 && imd.type === "monthly_donation"){
await logAutoIncomeOnce("stripe_invoice_" + inv.id, (inv.amount_paid || 0) / 100, String(inv.currency || "usd").toUpperCase(), "Donation", "Auto-logged monthly Stripe donation from " + (inv.customer_email || "unknown"), "Stripe");
}
return;
}
if(ev.type !== "checkout.session.completed") return;
const session = ev.data.object;
const jobId = session.metadata && session.metadata.jobId;`);
rep("paystack renewals", `if(ev.event !== "charge.success" || !ev.data) return;
const jobId = ev.data.metadata && ev.data.metadata.jobId;
if(!jobId) return;
const reference = ev.data.reference;
const jobDoc = await db.collection("translationJobs")`, `if(ev.event !== "charge.success" || !ev.data) return;
const _md = ev.data.metadata || {};
const _plan = (ev.data.plan && ev.data.plan.name) ? String(ev.data.plan.name) : "";
if(!_md.jobId && (_md.type === "monthly_donation" || /^SayBon Monthly Support/.test(_plan))){
await logAutoIncomeOnce("paystack_donation_" + ev.data.reference, (Number(ev.data.amount) || 0) / 100, String(ev.data.currency || "GHS").toUpperCase(), "Donation", "Auto-logged monthly Paystack donation from " + ((ev.data.customer && ev.data.customer.email) ? ev.data.customer.email : "unknown"), "Paystack");
return;
}
const jobId = ev.data.metadata && ev.data.metadata.jobId;
if(!jobId) return;
const reference = ev.data.reference;
const jobDoc = await db.collection("translationJobs")`);

if (bad) { console.log("\nNothing was changed. Send me the lines above."); process.exit(1); }
const bak = path.join(root, ".saybon-backups", "money-" + Date.now()); fs.mkdirSync(bak, { recursive: true });
fs.copyFileSync(file, path.join(bak, "server.js")); fs.writeFileSync(file, t);
console.log("Done. Totals now add in dollars, Paystack is labelled, and monthly renewals will log themselves once the server restarts.");
