// The paywall. One module, two views:
//   school administrator -> a clear price breakdown and a Pay button (Paystack, GHS)
//   student               -> a plain explanation and a note to hand to the school administrator
// Nobody has to contact SayBon to unlock a level: the school pays here and everything opens straight away.
import { api } from "/schools/schools-session.js";
const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const BENEFITS = ["Lessons 11 to 25 of your level, and every higher level, with speaking, reading, sentence building and writing", "Access for every registered student for a full term (13 weeks)", "All progress and stars so far are kept", "A receipt by email and a printable copy for your school accounts", "No contracts: pay again each term, only for the students you register"];
let box = null;
function mount() { if (!box) { box = document.createElement("div"); box.className = "modal"; box.addEventListener("click", e => { if (e.target === box) close(); }); document.body.appendChild(box); } return box; }
export function close() { if (box) box.classList.remove("on"); }

export async function openPaywall(o) {
  o = o || {}; const m = mount(), role = o.role || "student", school = o.school || {};
  const why = o.reason === "expired" ? "Your school's term has ended" : o.reason === "lessons" ? "Unlock lessons 11 to 25" : o.levelLabel ? "Unlock " + o.levelLabel : "Unlock all lessons";
  const lead = o.reason === "expired" ? "Everything your students have done is saved. Renew for a new term and they carry on exactly where they stopped." : "The first 10 lessons of every level are free. Premium opens the rest of the lessons, and the higher levels, for every student.";
  if (role === "student") {
    const t = o.reason === "expired" ? "Your school's term has ended" : o.reason === "lessons" ? "Lessons 11 to 25 are locked" : "This level is locked";
    const l = o.reason === "expired" ? "Everything you have done is saved. When your school renews, you carry on exactly where you stopped." : "You finished the free lessons. Your school unlocks the rest for the whole class, and your progress is kept.";
    m.innerHTML = '<div class="sheet" style="text-align:center"><div class="eyebrow">French for Schools</div><h2>' + E(t) + '</h2><p class="lead" style="margin:8px auto 18px">' + E(l) + '</p><button class="btn" id="pwClose">OK</button></div>';
    m.classList.add("on"); document.getElementById("pwClose").onclick = close;
    return;
  }
  m.innerHTML = '<div class="sheet"><div class="eyebrow">French for Schools</div><h2>' + E(why) + '</h2><p class="lead" style="margin-top:0">' + E(lead) + '</p><div id="pwBody"><p class="lead">Loading your price...</p></div></div>';
  m.classList.add("on");
  let q; try { q = await api("/api/schools/pay/quote" + (o.schoolId ? "?school=" + encodeURIComponent(o.schoolId) : "")); } catch (e) { document.getElementById("pwBody").innerHTML = '<p class="err">' + E(e.message) + '</p><button class="btn ghost" id="pwClose">Close</button>'; document.getElementById("pwClose").onclick = close; return; }
  const body = document.getElementById("pwBody");
  if (q.students < 1) { body.innerHTML = '<p class="lead">Register your students first. Your price is GH₵50 for each registered student.</p><button class="btn" id="pwClose">Register students</button>'; document.getElementById("pwClose").onclick = () => { close(); if (o.onRegister) o.onRegister(); }; return; }
  body.innerHTML = '<ul class="list">' + BENEFITS.map(b => "<li>" + E(b) + "</li>").join("") + '</ul><div class="sum"><div><span>Registered students</span><span>' + q.students + '</span></div><div><span>Price per student, per term</span><span>GH₵' + q.price + '</span></div><div><span>New access period</span><span>until ' + E(q.termEnd) + '</span></div><div class="t"><span>Total</span><span>GH₵' + q.total.toLocaleString("en-GH") + '</span></div></div>' +
    '<label class="field"><span>Email for the receipt</span><input id="pwEmail" type="email" value="' + E(q.billingEmail) + '" placeholder="bursar@yourschool.edu.gh"></label><div class="err" id="pwErr"></div>' +
    '<div class="row"><button class="btn gold" id="pwPay">Pay GH₵' + q.total.toLocaleString("en-GH") + ' securely</button><button class="btn ghost" id="pwClose">Not now</button></div><p class="small" style="text-align:left">Payment is taken by Paystack: mobile money and cards are accepted. Your access opens as soon as the payment is confirmed. No contact with SayBon is needed.</p>';
  document.getElementById("pwClose").onclick = close;
  document.getElementById("pwPay").onclick = async () => {
    const b = document.getElementById("pwPay"), er = document.getElementById("pwErr"); er.textContent = ""; b.disabled = true; b.textContent = "Opening secure payment...";
    try { const d = await api("/api/schools/pay/init" + (o.schoolId ? "?school=" + encodeURIComponent(o.schoolId) : ""), { method: "POST", body: { email: document.getElementById("pwEmail").value, schoolId: o.schoolId } }); location.href = d.url; }
    catch (e) { er.textContent = e.message; b.disabled = false; b.textContent = "Pay GH₵" + q.total.toLocaleString("en-GH") + " securely"; }
  };
}
