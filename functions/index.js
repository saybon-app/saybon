const functions = require("firebase-functions");
const admin = require("firebase-admin");
const OpenAI = require("openai");

admin.initializeApp();

const db = admin.firestore();

const openai = new OpenAI({
  apiKey: functions.config().openai.key
});


exports.evaluateTranslator = functions.firestore
.document("translatorApplications/{applicantId}")
.onCreate(async (snap, context) => {

const data = snap.data();

const english = data.englishTranslation || "";
const french = data.frenchTranslation || "";

try{

const prompt = `
You are evaluating a professional translator application.

Evaluate the following translations and return a score from 0 to 100.

English translation:
${english}

French translation:
${french}

Return JSON only:

{
 "accuracy": number,
 "grammar": number,
 "terminology": number,
 "fluency": number
}
`;

const response = await openai.chat.completions.create({

model:"gpt-4o-mini",

messages:[
{role:"system",content:"You are a professional translation evaluator."},
{role:"user",content:prompt}
]

});

const result = JSON.parse(response.choices[0].message.content);

const finalScore = Math.round(
(result.accuracy * 0.4) +
(result.grammar * 0.25) +
(result.terminology * 0.2) +
(result.fluency * 0.15)
);

let status = "rejected";

if(finalScore >= 80){
status = "approved";
}

await snap.ref.update({

accuracyScore: result.accuracy,
grammarScore: result.grammar,
terminologyScore: result.terminology,
fluencyScore: result.fluency,

finalScore: finalScore,
status: status,

evaluatedAt: Date.now()

});

}catch(err){

console.error("Evaluation error:",err);

await snap.ref.update({

status:"evaluation_failed"

});

}

});

/* SayBon Challenge: invite preview with the friend's name (WhatsApp, Facebook, etc.) */
exports.challengeInvite = functions.https.onRequest((req, res) => {
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const by = String(req.query.by || "").replace(/[\r\n]+/g, " ").trim().slice(0, 30);
  const title = by ? by + " says: think you're up for a challenge?" : "Think you're up for a challenge?";
  const desc = "Join me on the SayBon Challenge! Race me in French. May the best accent win.";
  const img = "https://saybonapp.com/challenge/share/referee.jpg";
  res.set("Cache-Control", "public, max-age=300");
  res.status(200).send('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" + esc(title) + "</title>" +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="SayBon">' +
    '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">' +
    '<meta property="og:image" content="' + img + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + img + '">' +
    '<meta name="description" content="' + esc(desc) + '">' +
    '<style>html,body{margin:0;height:100%;background:#120c1e;color:#fff;font-family:Nunito,system-ui,sans-serif;display:grid;place-items:center}</style>' +
    "<script>location.replace('/challenge/index.html'+location.search);</script></head>" +
    '<body><p>Opening your invitation…</p><noscript><a style="color:#f5c542" href="/challenge/index.html">Open the SayBon Challenge</a></noscript></body></html>');
});
