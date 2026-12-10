// One way to send email for the whole server.
// Render's free web services BLOCK outbound SMTP (ports 25, 465, 587), so Gmail/SMTP cannot work there.
// This sends over HTTPS instead, and only falls back to SMTP when no API key is set (works on a paid Render instance or locally).
//
// Set ONE of these on Render (Environment):
//   BREVO_API_KEY   + MAIL_FROM  (MAIL_FROM must be a sender you verified in Brevo, e.g. saybon.fr@gmail.com)
//   RESEND_API_KEY  + MAIL_FROM  (MAIL_FROM must be on a domain you verified in Resend)
// Optional: MAIL_FROM_NAME (default "SayBon")
//
// sendMail({ to, subject, text, attachments:[{ filename, content:Buffer }] })  ->  { ok, via, why }   (never throws)
function fromAddr() { return process.env.MAIL_FROM || process.env.SMTP_FROM || process.env.SMTP_USER || ""; }
function bare(a) { var m = String(a || "").match(/<([^>]+)>/); return (m ? m[1] : String(a || "")).trim(); }
function b64(c) { return (Buffer.isBuffer(c) ? c : Buffer.from(String(c))).toString("base64"); }
async function post(url, headers, body) {
  var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 20000);
  try {
    var r = await fetch(url, { method: "POST", headers: Object.assign({ "Content-Type": "application/json", Accept: "application/json" }, headers), body: JSON.stringify(body), signal: ctl.signal });
    var txt = await r.text(); return { ok: r.ok, status: r.status, body: txt.slice(0, 300) };
  } finally { clearTimeout(t); }
}
module.exports = async function sendMail(o) {
  var to = String((o && o.to) || "").trim(), from = bare(fromAddr()), name = process.env.MAIL_FROM_NAME || "SayBon";
  if (!to) return { ok: false, via: "none", why: "no recipient" };
  var atts = (o.attachments || []).filter(Boolean);
  try {
    if (process.env.BREVO_API_KEY) {
      if (!from) return { ok: false, via: "brevo", why: "MAIL_FROM is not set" };
      var body = { sender: { name: name, email: from }, to: [{ email: to }], subject: o.subject, textContent: o.text || "" };
      if (atts.length) body.attachment = atts.map(function (a) { return { name: a.filename, content: b64(a.content) }; });
      var r = await post("https://api.brevo.com/v3/smtp/email", { "api-key": process.env.BREVO_API_KEY }, body);
      return r.ok ? { ok: true, via: "brevo" } : { ok: false, via: "brevo", why: "Brevo said " + r.status + ": " + r.body };
    }
    if (process.env.RESEND_API_KEY) {
      if (!from) return { ok: false, via: "resend", why: "MAIL_FROM is not set" };
      var rb = { from: name + " <" + from + ">", to: [to], subject: o.subject, text: o.text || "" };
      if (atts.length) rb.attachments = atts.map(function (a) { return { filename: a.filename, content: b64(a.content) }; });
      var rr = await post("https://api.resend.com/emails", { Authorization: "Bearer " + process.env.RESEND_API_KEY }, rb);
      return rr.ok ? { ok: true, via: "resend" } : { ok: false, via: "resend", why: "Resend said " + rr.status + ": " + rr.body };
    }
    if (process.env.SMTP_HOST) {
      var nm = require("nodemailer");
      var tr = nm.createTransport({ host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587, secure: +process.env.SMTP_PORT === 465, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined });
      await tr.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: to, subject: o.subject, text: o.text, attachments: atts });
      return { ok: true, via: "smtp" };
    }
    return { ok: false, via: "none", why: "no email service is set up on the server (set BREVO_API_KEY and MAIL_FROM on Render)" };
  } catch (e) {
    var why = (e && e.message) || String(e);
    if (/ETIMEDOUT|ENETUNREACH|ECONNREFUSED|ESOCKET|timeout/i.test(why) && !process.env.BREVO_API_KEY && !process.env.RESEND_API_KEY) why += " (Render's free tier blocks SMTP; use BREVO_API_KEY or RESEND_API_KEY instead)";
    return { ok: false, via: "error", why: why };
  }
};
