// Money side, part 2 (server): an alert email to saybon.fr@gmail.com the moment any NEW payment is recorded, and school, professional
// and company payments are now logged to Income too (they were not). Run AFTER patch-money-server.mjs.
// Usage: node tools/patch-money-payments.mjs C:\SayBon     (safe to run twice; keeps backups)
import fs from "fs"; import path from "path";
const root = process.argv[2] || ".", ALERT = "saybon.fr@gmail.com";
const bak = path.join(root, ".saybon-backups", "money2-" + Date.now()); fs.mkdirSync(bak, { recursive: true });
let bad = 0;
function patch(file, marker, steps) {
  const p = path.join(root, file); if (!fs.existsSync(p)) { console.log("!! missing " + file); bad++; return; }
  let t = fs.readFileSync(p, "utf8"); if (t.includes(marker)) { console.log(file + ": already done"); return; }
  const crlf = t.includes("\r\n"), nl = s => crlf ? s.replace(/\r?\n/g, "\r\n") : s;
  for (let [label, from, to] of steps) {
    from = nl(from); to = nl(to); const i = t.indexOf(from);
    if (i < 0) { console.log("!! " + file + ": could not find " + label); bad++; return; }
    if (t.indexOf(from, i + 1) >= 0) { console.log("!! " + file + ": found more than once: " + label); bad++; return; }
    t = t.slice(0, i) + to + t.slice(i + from.length);
  }
  fs.copyFileSync(p, path.join(bak, path.basename(file))); fs.writeFileSync(p, t); console.log(file + ": updated");
}
patch("server.js", "newPaymentAlert", [
  ["alert email", `return { alreadyLogged:false };
}catch(err){
console.error("logAutoIncomeOnce failed:", err);`, `try{ newPaymentAlert(amount, currency, category, note, method); }catch(e){}
return { alreadyLogged:false };
}catch(err){
console.error("logAutoIncomeOnce failed:", err);`],
  ["alert helper", `async function logAutoIncomeOnce(sourceRef, amount, currency, category, note, method){`, `// ---- alert email: tells the owner at once when a new payment is recorded (never blocks or breaks the payment) ----
async function newPaymentAlert(amount, currency, category, note, method){
  try{
    const cur = String(currency || "USD").toUpperCase(), a = Number(amount) || 0, usd = await usdValueOf(a, cur);
    const main = cur === "USD" ? "$" + a.toFixed(2) : cur + " " + a.toFixed(2);
    const approx = (cur !== "USD" && usd !== null) ? " (about $" + usd.toFixed(2) + ")" : "";
    const r = await require("./mailer.js")({ to: "${ALERT}", subject: "New payment: " + main + " - " + (category || "Payment"),
      text: "A new payment just came in.\\n\\nAmount: " + main + approx + "\\nWhat for: " + (category || "-") + "\\nPaid by: " + (method || "-") + "\\nDetails: " + (note || "-") + "\\nTime (Ghana): " + new Date().toISOString().replace("T", " ").slice(0, 16) + "\\n\\nSee it in your control room: https://saybonapp.com/features/admin/financials/income/\\n" });
    if(!r.ok) console.error("payment alert email failed:", r.why);
  }catch(e){ console.error("payment alert failed:", e && e.message); }
}

async function logAutoIncomeOnce(sourceRef, amount, currency, category, note, method){`],
  ["school wiring", `require("./school-routes")(app,{admin:admin,db:db,express:express,`, `require("./school-routes")(app,{admin:admin,db:db,express:express,logIncome:(typeof logAutoIncomeOnce==="function"?logAutoIncomeOnce:null),`],
  ["pro wiring", `require("./pro-routes")(app,{admin:admin,db:db,express:express,`, `require("./pro-routes")(app,{admin:admin,db:db,express:express,logIncome:(typeof logAutoIncomeOnce==="function"?logAutoIncomeOnce:null),`],
  ["company wiring", `require("./company-routes")(app,{admin:admin,db:db,express:express,`, `require("./company-routes")(app,{admin:admin,db:db,express:express,logIncome:(typeof logAutoIncomeOnce==="function"?logAutoIncomeOnce:null),`]
]);
patch("school-routes.js", "school income log", [["school paid", `await db.collection("schoolPayments").doc(ref).update({ status: "paid", paidAt: TS(), receipt: receipt });`, `await db.collection("schoolPayments").doc(ref).update({ status: "paid", paidAt: TS(), receipt: receipt });
      if (ctx.logIncome) { try { await ctx.logIncome("school_" + ref, d.data.amount / 100, "GHS", "French for Schools", "Auto-logged school payment: " + sd.data().name, "Paystack"); } catch (e) { console.error("school income log", e); } }`]]);
patch("pro-routes.js", "pro income log", [["pro paid", `tx.update(pd.ref, { status: "paid", paidAt: TS() });
      });
      res.json({ paid: true, packs: await packsOf(me.uid), usd: p.usd });`, `tx.update(pd.ref, { status: "paid", paidAt: TS() });
      });
      if (ctx.logIncome) { try { await ctx.logIncome("pro_" + ref, d.data.amount / 100, "GHS", "French for Professionals", "Auto-logged professional payment from " + (me.email || "unknown"), "Paystack"); } catch (e) { console.error("pro income log", e); } }
      res.json({ paid: true, packs: await packsOf(me.uid), usd: p.usd });`]]);
patch("company-routes.js", "company income log", [["company paid", `await log(co.id, "administrator", "payment", "$" + p.usd);`, `await log(co.id, "administrator", "payment", "$" + p.usd);
      if (ctx.logIncome) { try { await ctx.logIncome("company_" + ref, d.data.amount / 100, "GHS", "French for Professionals (company)", "Auto-logged company payment: " + ((co.data && co.data.name) || co.id), "Paystack"); } catch (e) { console.error("company income log", e); } }`]]);
if (bad) { console.log("\nSome files could not be changed. Nothing is half-done in those files. Send me the lines above."); process.exit(1); }
console.log("\nDone. New payments now email " + ALERT + " and school, professional and company payments reach Income.");
