// Adds a "Service" dropdown to the Expenses page (picks the category for you) and a Payment Fees category.
// Safe to run twice. Backs up to .saybon-backups\expense-services-<stamp>. Changes nothing if any anchor is missing.
import fs from "fs"; import path from "path";
const root = path.resolve(process.argv[2] || process.cwd());
const rel = "public/features/admin/financials/expenses/index.html", f = path.join(root, rel);
if (!fs.existsSync(f)) { console.error("Missing file: " + rel); process.exit(1); }
const raw = fs.readFileSync(f, "utf8"), crlf = raw.includes("\r\n"); let t = raw.replace(/\r\n/g, "\n");
if (t.includes('id="expService"')) { console.log("Already done. Nothing to change."); process.exit(0); }
function once(a, b, what) { const n = t.split(a).length - 1; if (n !== 1) { console.error("Could not find the place for: " + what + " (found " + n + "). Nothing was changed."); process.exit(1); } t = t.replace(a, () => b); }

once('<div class="fn-field"><label>Category</label>',
  '<div class="fn-field"><label>Service (pick the one you paid for)</label>\n      <select id="expService"><option value="">Choose a service...</option></select>\n    </div>\n    <div class="fn-field"><label>Category</label>', "service dropdown");
once('<option>Legal / Admin</option><option>Other</option>', '<option>Legal / Admin</option><option>Payment Fees</option><option>Other</option>', "payment fees category");
once('document.getElementById("expAddBtn").addEventListener("click"',
`/* Services we pay for: [name, category]. Choosing one fills in the category and the note. */
const SERVICES = [
  ["AI and voice", [["Claude Pro subscription","Software / Tools"],["Claude API credits","Software / Tools"],["ChatGPT Go subscription","Software / Tools"],["OpenAI API credits","Software / Tools"],["ElevenLabs Creator subscription","Software / Tools",22],["ElevenLabs credits top-up","Software / Tools"],["Azure (speech, translator, AI)","Software / Tools"],["Soniox (speech to text)","Software / Tools"]]],
  ["Hosting and infrastructure", [["Render (server)","Hosting / Infrastructure"],["Firebase (hosting, database, storage)","Hosting / Infrastructure"],["Domain name (saybonapp.com)","Hosting / Infrastructure"],["GitHub","Hosting / Infrastructure"],["Email service","Hosting / Infrastructure"]]],
  ["Payment fees", [["Stripe fees","Payment Fees"],["Paystack fees","Payment Fees"],["PayPal fees","Payment Fees"]]],
  ["Legal and admin", [["Business registration","Legal / Admin"],["Data protection registration","Legal / Admin"],["Lawyer / legal fees","Legal / Admin"],["Accountant / tax","Legal / Admin"],["Trademark / licences","Legal / Admin"]]],
  ["Tools", [["Canva","Software / Tools"],["Google Workspace","Software / Tools"]]],
  ["Marketing and content", [["Ads (Meta, Google, TikTok)","Marketing"],["Contractor / freelancer","Contractors"],["Illustration / content production","Content Production"]]],
  ["Other", [["Other service (describe in the note)","Other"]]]
];
(function(){
  const sel = document.getElementById("expService"); if(!sel) return;
  SERVICES.forEach(function(g){ const og = document.createElement("optgroup"); og.label = g[0]; g[1].forEach(function(s){ const o = document.createElement("option"); o.value = s[0]; o.textContent = s[0]; o.dataset.cat = s[1]; if(s[2]) o.dataset.amt = s[2]; og.appendChild(o); }); sel.appendChild(og); });
  sel.addEventListener("change", function(){ const o = sel.options[sel.selectedIndex]; const c = o && o.dataset ? o.dataset.cat : ""; if(c){ document.getElementById("expCategory").value = c; } const a = o && o.dataset ? o.dataset.amt : ""; const amt = document.getElementById("expAmount"); if(a && !amt.value){ amt.value = a; document.getElementById("expCurrency").value = "USD"; } });
})();

document.getElementById("expAddBtn").addEventListener("click"`, "service list and behaviour");
once('    note: document.getElementById("expNote").value,\n',
     '    note: (function(){ const s = document.getElementById("expService").value, n = document.getElementById("expNote").value.trim(); return s ? (n ? s + " - " + n : s) : n; })(),\n', "note includes the service");
once('document.getElementById("expNote").value=""; ', 'document.getElementById("expNote").value=""; document.getElementById("expService").value=""; ', "reset service after saving");
const out = crlf ? t.replace(/\n/g, "\r\n") : t;
const bak = path.join(root, ".saybon-backups", "expense-services-" + new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14));
fs.mkdirSync(path.dirname(path.join(bak, rel)), { recursive: true }); fs.writeFileSync(path.join(bak, rel), raw); fs.writeFileSync(f, out);
console.log("Done. Expenses page now has a Service dropdown.");
