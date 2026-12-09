// The paywall. One module, two views:
//   school administrator -> a clear price breakdown and a Pay button (Paystack, USD)
//   student               -> a plain explanation and a note to hand to the school administrator
// Nobody has to contact SayBon to unlock a level: the school pays here and everything opens straight away.
import { api as apiReal } from "/schools/schools-session.js";
const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const BENEFITS = ["Every lesson in the pack: speaking, reading, sentence building and writing", "Paid once per student, yours to keep: no terms, no renewals", "All progress and stars so far are kept", "A receipt by email and a printable copy for your school accounts"];
let box = null;
function mount() { if (!box) { box = document.createElement("div"); box.className = "modal"; box.addEventListener("click", e => { if (e.target === box) close(); }); document.body.appendChild(box); } return box; }
export function close() { if (box) box.classList.remove("on"); }

export async function openPaywall(o) {
  o = o || {}; const api = o.api || apiReal; const m = mount(), role = o.role || "student", school = o.school || {};
  const why = "Unlock the full lessons", lead = "The first 10 lessons are free. $30 per student unlocks the other 15 lessons of the level. Each next level of 25 lessons is $50 per student.";
  if (role === "student") {
    const t = o.reason === "lessons" ? "Lessons 11 to 25 are locked" : "This level is locked";
    const l = "Your school unlocks these lessons for the whole class, and your progress is kept.";
    m.innerHTML = '<div class="sheet" style="text-align:center"><div class="eyebrow">French for Schools</div><h2>' + E(t) + '</h2><p class="lead" style="margin:8px auto 18px">' + E(l) + '</p><button class="btn" id="pwClose">OK</button></div>';
    m.classList.add("on"); document.getElementById("pwClose").onclick = close;
    return;
  }
  m.innerHTML = '<div class="sheet"><div class="eyebrow">French for Schools</div><h2>' + E(why) + '</h2><p class="lead" style="margin-top:0">' + E(lead) + '</p><div id="pwBody"><p class="lead">Loading your price...</p></div></div>';
  m.classList.add("on");
  let q; try { q = await api("/api/schools/pay/quote" + (o.schoolId ? "?school=" + encodeURIComponent(o.schoolId) : "")); } catch (e) { document.getElementById("pwBody").innerHTML = '<p class="err">' + E(e.message) + '</p><button class="btn ghost" id="pwClose">Close</button>'; document.getElementById("pwClose").onclick = close; return; }
  const body = document.getElementById("pwBody");
  if (q.students < 1) { body.innerHTML = '<p class="lead">Register your students first. The price is $30 per student to unlock the remaining lessons of a level, then $50 per student for each next level.</p><button class="btn" id="pwClose">Register students</button>'; document.getElementById("pwClose").onclick = () => { close(); if (o.onRegister) o.onRegister(); }; return; }
  if (q.total < 1) { body.innerHTML = '<p class="lead">Everything available is already unlocked for your registered students.</p><button class="btn" id="pwClose">Close</button>'; document.getElementById("pwClose").onclick = close; return; }
  body.innerHTML = '<ul class="list">' + BENEFITS.map(b => "<li>" + E(b) + "</li>").join("") + '</ul><div class="sum">' + q.items.map(i => '<div><span>' + E(i.label) + ' · ' + i.count + ' student' + (i.count > 1 ? 's' : '') + ' × $' + i.unit + '</span><span>$' + i.subtotal.toLocaleString("en-US") + '</span></div>').join("") + '<div class="t"><span>Total</span><span>$' + q.total.toLocaleString("en-US") + '</span></div></div>' +
    '<label class="field"><span>Email for the receipt</span><input id="pwEmail" type="email" value="' + E(q.billingEmail) + '" placeholder="bursar@yourschool.edu.gh"></label><div class="err" id="pwErr"></div>' +
    '<div class="row"><button class="btn gold" id="pwPay">Pay $' + q.total.toLocaleString("en-US") + ' securely</button><button class="btn ghost" id="pwClose">Not now</button></div><p class="small" style="text-align:left">Payment is taken by Paystack: mobile money and cards are accepted. Your access opens as soon as the payment is confirmed. No contact with SayBon is needed.</p>';
  document.getElementById("pwClose").onclick = close;
  import("/js/owner-skip.js").then(m => m.isOwner().then(ok => { if (!ok) return; const row = document.querySelector("#pwPay").parentNode, b = document.createElement("button"); b.className = "btn ghost"; b.id = "pwOwner"; b.textContent = "Owner only: unlock without paying";
    b.onclick = async () => { if (!confirm("Owner test: unlock these lessons for the school without taking payment?")) return; b.disabled = true; b.textContent = "Unlocking..."; try { await m.ownerPost("/api/schools/pay/ownerSkip" + (o.schoolId ? "?school=" + encodeURIComponent(o.schoolId) : ""), { schoolId: o.schoolId }); location.reload(); } catch (e) { document.getElementById("pwErr").textContent = e.message; b.disabled = false; b.textContent = "Owner only: unlock without paying"; } };
    row.appendChild(b); })).catch(() => {});
  document.getElementById("pwPay").onclick = async () => {
    const b = document.getElementById("pwPay"), er = document.getElementById("pwErr"); er.textContent = ""; b.disabled = true; b.textContent = "Opening secure payment...";
    try { const d = await api("/api/schools/pay/init" + (o.schoolId ? "?school=" + encodeURIComponent(o.schoolId) : ""), { method: "POST", body: { email: document.getElementById("pwEmail").value, schoolId: o.schoolId } }); location.href = d.url; }
    catch (e) { er.textContent = e.message; b.disabled = false; b.textContent = "Pay $" + q.total.toLocaleString("en-US") + " securely"; }
  };
}


