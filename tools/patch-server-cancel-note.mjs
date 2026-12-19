// Certificate email: for MONTHLY dollar (Stripe) donors only, adds one quiet line at the very end saying they can change or cancel themselves.
// Nothing else changes. Usage: node tools/patch-server-cancel-note.mjs C:\SayBon     (safe to run twice)
import fs from "fs"; import path from "path";
const root = process.argv[2] || ".", file = path.join(root, "server.js");
const LINK = "https://billing.stripe.com/p/login/00w28scYp1ZugNyf73f7i00";
let t = fs.readFileSync(file, "utf8");
if (t.includes("stripeMonthly")) { console.log("server.js already has this change. Nothing to do."); process.exit(0); }
const steps = [
  [`return {
key:"s_"+ss.id,
email:ss.customer_email || (ss.customer_details&&ss.customer_details.email) || "",
name:certNiceName(m.donorFirstName,m.donorLastName)
}`,
   `return {
key:"s_"+ss.id,
email:ss.customer_email || (ss.customer_details&&ss.customer_details.email) || "",
name:certNiceName(m.donorFirstName,m.donorLastName),
stripeMonthly:(ss.mode==="subscription" || m.type==="monthly_donation")
}`],
  [`\\n\\nWith gratitude,\\nThe SayBon team\\nEasy . Fun . French\\nsaybonapp.com",
attachments:[{filename:"SayBon-Certificate-of-Appreciation.pdf",content:pdf}]`,
   `\\n\\nWith gratitude,\\nThe SayBon team\\nEasy . Fun . French\\nsaybonapp.com"+(d.stripeMonthly?"\\n\\n--\\nYou give monthly. You can change or cancel whenever you like, yourself: ${LINK}":""),
attachments:[{filename:"SayBon-Certificate-of-Appreciation.pdf",content:pdf}]`]
];
const crlf = t.includes("\r\n"); const nl = s => crlf ? s.replace(/\n/g, "\r\n") : s;
for (let [from, to] of steps) {
  from = nl(from); to = nl(to);
  if (!t.includes(from)) { console.log("!! Could not find the expected code in server.js. Nothing was changed. Send me this line."); process.exit(1); }
  t = t.replace(from, to);
}
const bak = path.join(root, ".saybon-backups", "cancel-note-" + Date.now()); fs.mkdirSync(bak, { recursive: true });
fs.copyFileSync(file, path.join(bak, "server.js")); fs.writeFileSync(file, t);
console.log("Done. The certificate email now carries the quiet cancel line for monthly dollar donors only.");
