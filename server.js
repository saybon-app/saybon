
const https = require("https");

const express=require("express")
const cors=require("cors")
const bodyParser=require("body-parser")
const admin=require("firebase-admin")
const stripe=require("stripe")(process.env.STRIPE_SECRET_KEY)
const { SonioxNodeClient } = require("@soniox/node")
const sonioxClient = new SonioxNodeClient()

const app=express()

app.use(cors())
// the payment webhooks need the exact raw bytes to check their signature, so keep a copy for those two routes
app.use(bodyParser.json({ verify: function(req,res,buf){ if(req.url && (req.url.indexOf("/api/paystackWebhook")===0 || req.url.indexOf("/api/stripeWebhook")===0)) req.rawBody = buf; } }))

admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))})

const db=admin.firestore()

require("./talkletics-api")(app, admin, db, express)

function generateKey(){

return "SB-"+Math.random().toString(36).substring(2,10).toUpperCase()

}

function deriveNameFromEmail(email){

const localPart=(email||"").split("@")[0] || ""
const cleaned=localPart.replace(/[._0-9]+/g," ").trim()

if(!cleaned) return ""

return cleaned
.split(/\s+/)
.map(w=>w.charAt(0).toUpperCase()+w.slice(1).toLowerCase())
.join(" ")

}

// ------------------------------------------------
// AZURE TRANSLATION HELPERS
// ------------------------------------------------

const LANG_CODES={

English:"en",
French:"fr"

}

function toLangCode(name){

return LANG_CODES[name] || (name||"en").slice(0,2).toLowerCase()

}

function splitIntoSentences(text){

return (text||"")
.replace(/\n+/g," ")
.split(/(?<=[.!?])\s+/)
.map(s=>s.trim())
.filter(s=>s.length>0)

}

async function translateSegmentsWithAzure(sentences,fromLang,toLang){

if(!sentences.length) return []

const key=process.env.AZURE_TRANSLATOR_KEY
const endpoint=process.env.AZURE_TRANSLATOR_ENDPOINT
const region=process.env.AZURE_TRANSLATOR_REGION

if(!key || !endpoint || !region){

throw new Error("Azure Translator environment variables are not configured")

}

const results=[]
const batchSize=50

for(let i=0;i<sentences.length;i+=batchSize){

const batch=sentences.slice(i,i+batchSize)

const url=endpoint.replace(/\/$/,"")+"/translate?api-version=3.0&from="+fromLang+"&to="+toLang

const res=await fetch(url,{

method:"POST",
headers:{

"Ocp-Apim-Subscription-Key":key,
"Ocp-Apim-Subscription-Region":region,
"Content-Type":"application/json"

},
body:JSON.stringify(batch.map(text=>({Text:text})))

})

if(!res.ok){

const errText=await res.text()
throw new Error("Azure Translator request failed: "+res.status+" "+errText)

}

const data=await res.json()

data.forEach(item=>{

results.push(item.translations && item.translations[0] ? item.translations[0].text : "")

})

}

return results

}

async function generateAiDraftSegments(documentText,sourceLanguage,targetLanguage){

const sentences=splitIntoSentences(documentText)

if(!sentences.length) return []

const fromCode=toLangCode(sourceLanguage)
const toCode=toLangCode(targetLanguage)

const translations=await translateSegmentsWithAzure(sentences,fromCode,toCode)

return sentences.map((source,i)=>({

id:i+1,
source,
translation:translations[i]||""

}))

}

// ----------------------------------------------
// EVALUATE TRANSLATOR TEST
// ----------------------------------------------

app.post("/api/evaluateTranslator", async(req,res)=>{

try{

const {accuracy,terminology,grammar,tone,email}=req.body

const finalScore=Math.round(
(accuracy+terminology+grammar+tone)/4
)

const passkey=generateKey()

const ref=db.collection("translatorApplications").doc()

await ref.set({

accuracy,
terminology,
grammar,
tone,
finalScore,
passkey,
email,
created:new Date()

})

res.json({

applicationId:ref.id

})

}catch(err){

console.error(err);

res.status(500).json({error:"evaluation failed"})

}

})

// ----------------------------------------------
// GET RESULT
// ----------------------------------------------

app.get("/api/applicationResult", async(req,res)=>{

try{

const id=req.query.id

const doc=await db.collection("translatorApplications")
.doc(id)
.get()

if(!doc.exists){

return res.status(404).json({error:"not found"})

}

res.json(doc.data())

}catch(err){

console.error(err);

res.status(500).json({error:"failed"})

}

})

// ----------------------------------------------
// VERIFY TRANSLATOR KEY
// ----------------------------------------------

app.post("/api/verifyTranslatorKey", rateLimit("vtk",15,600000), async(req,res)=>{

try{

const key=req.body.key

const snapshot=await db.collection("translatorApplications")
.where("passkey","==",key)
.get()

if(snapshot.empty){

return res.json({valid:false})

}

res.json({valid:true})

}catch(err){

console.error(err);

res.status(500).json({valid:false})

}

})

require("./delf-mock-routes")(app, { admin: admin, db: db, express: express })

require("./activity-routes")(app,{admin:admin,db:db,express:express});
require("./delf-placement-routes")(app,{admin:admin,db:db,express:express});
require("./delf-tts-routes")(app,{admin:admin,db:db,express:express});
require("./delf-grading-routes")(app,{admin:admin,db:db,express:express});
require("./placement-clip-routes")(app,{admin:admin,db:db,express:express});
require("./delf-payment-routes")(app,{admin:admin,db:db,express:express,logIncome:(typeof logAutoIncomeOnce==="function"?logAutoIncomeOnce:null)});
var DELF_PRICES_CENTS={a1:1200,a2:1700,b1:2500,b2:2900,c1:3400,prim:1200,junior:1200};
var DELF_LABELS={a1:"DELF A1",a2:"DELF A2",b1:"DELF B1",b2:"DELF B2",c1:"DELF C1",prim:"DELF Prim",junior:"DELF Junior"};
require("./level-routes")(app,{admin:admin,db:db,express:express});
require("./usage-routes")(app,{admin:admin,db:db,express:express});
require("./live-routes")(app,{admin:admin,db:db,express:express});
require("./delf-journey-routes")(app,{admin:admin,db:db,express:express});
require("./school-routes")(app,{admin:admin,db:db,express:express,logIncome:(typeof logAutoIncomeOnce==="function"?logAutoIncomeOnce:null),ghsRate:function(){return getUsdToGhsRate();}});
require("./pro-routes")(app,{admin:admin,db:db,express:express,logIncome:(typeof logAutoIncomeOnce==="function"?logAutoIncomeOnce:null),ghsRate:function(){return getUsdToGhsRate();}});
require("./register-routes")(app,{admin:admin,db:db,express:express});
require("./bug-routes")(app,{admin:admin,db:db,express:express});
require("./costs-routes")(app,{admin:admin,db:db,express:express,ghsRate:function(){return getUsdToGhsRate();}});
require("./owner-routes")(app,{admin:admin,db:db,express:express,confirmTranslation:confirmTranslationJobPaid});
try{ require("./company-routes")(app,{admin:admin,db:db,express:express,logIncome:(typeof logAutoIncomeOnce==="function"?logAutoIncomeOnce:null),ghsRate:function(){return getUsdToGhsRate();}}); }catch(e){ if(!e||e.code!=="MODULE_NOT_FOUND") throw e; }
require("./investor-routes")(app,{admin:admin,db:db,express:express});

// Secure same-origin canvas image proxy for SayBon Lyric Video Studio.
// Only authenticated SayBon admins may read images under the dedicated background prefix.
app.get("/api/lyricVideoBackgroundProxy", requireAdminAuth, async (req,res)=>{
  try {
    const storagePath=String(req.query.path||"");
    if(!storagePath || storagePath.length>700 || !storagePath.startsWith("lyricVideoBackgrounds/") || storagePath.includes("..") || storagePath.startsWith("/")){
      return res.status(400).json({error:"Invalid background path"});
    }
    const bucket=admin.storage().bucket("saybon-3e3c2.firebasestorage.app");
    const file=bucket.file(storagePath);
    const [exists]=await file.exists();
    if(!exists) return res.status(404).json({error:"Background image not found"});
    const [metadata]=await file.getMetadata();
    const contentType=String(metadata.contentType||"image/jpeg");
    if(!contentType.startsWith("image/")) return res.status(415).json({error:"Only image backgrounds are supported"});
    res.set("Content-Type",contentType);
    res.set("Cache-Control","private, max-age=300");
    res.set("X-Content-Type-Options","nosniff");
    const [bytes]=await file.download();
    return res.status(200).send(bytes);
  } catch(err) {
    console.error("LYRIC BACKGROUND PROXY ERROR:",err);
    return res.status(500).json({error:"Could not load background image"});
  }
});

app.listen(process.env.PORT || 3000,()=>{

console.log("Translator API running")

})


// ------------------------------------------------
// CREATE TRANSLATION JOB
// ------------------------------------------------

app.post("/api/createJob", async(req,res)=>{

try{

const {words,plan}=req.body

const wordCount=Number(words)||0
const rate=plan==="express" ? 0.05 : 0.025
const price=Math.round(wordCount*rate*100)/100

const ref=db.collection("translationJobs").doc()

await ref.set({

wordCount,
plan,
price,
status:"open",
translator:null,
created:new Date()

})

res.json({id:ref.id})

}catch(err){

console.error(err);

res.status(500).json({error:"job creation failed"})

}

})

// ------------------------------------------------
// GET JOB BOARD
// ------------------------------------------------

app.get("/api/jobs", async(req,res)=>{

try{

const snapshot=await db.collection("translationJobs")
.where("status","==","open")
.get()

let jobs=[]

snapshot.forEach(doc=>{

jobs.push({

id:doc.id,
...doc.data()

})

})

res.json(jobs)

}catch(err){

console.error(err);

res.status(500).json({error:"failed"})

}

})

// ------------------------------------------------
// CLAIM JOB
// ------------------------------------------------

app.post("/api/claimJob", async(req,res)=>{

try{

const {jobId,passkey}=req.body

const translatorSnapshot=await db.collection("translatorApplications")
.where("passkey","==",passkey)
.get()

if(translatorSnapshot.empty){

return res.json({error:"invalid translator"})

}

await db.collection("translationJobs")
.doc(jobId)
.update({

status:"claimed",
translator:passkey

})

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"claim failed"})

}

})

// ------------------------------------------------
// SUBMIT TRANSLATION
// ------------------------------------------------

app.post("/api/submitTranslation", async(req,res)=>{

try{

const {jobId,passkey,translation,keystrokeCount,timeTakenSeconds,tabSwitches,pasteAttempts}=req.body

if(!jobId || !passkey){

return res.status(400).json({error:"Job ID and passkey are required"})

}

const existing=await db.collection("jobSubmissions")
.where("jobId","==",jobId)
.where("translator","==",passkey)
.get()

if(!existing.empty){

return res.status(400).json({error:"You have already submitted work for this job"})

}

// NOTE: job status is governed by the 3-slot participant
// system (open/closed) and is intentionally NOT changed here.
// A single submission must not close the job for the other
// participants still working on it. The job is marked done
// through the admin review process instead.

const submissionRef = await db.collection("jobSubmissions").add({

jobId,
translator:passkey,
translation,
keystrokeCount:Number(keystrokeCount)||0,
timeTakenSeconds:Number(timeTakenSeconds)||0,
tabSwitches:Number(tabSwitches)||0,
pasteAttempts:Number(pasteAttempts)||0,submitted:new Date()}); res.json({success:true, submissionId: submissionRef.id})

}catch(err){

console.error(err);

res.status(500).json({error:"submission failed"})

}

})

// ------------------------------------------------
// TRANSLATOR STATS
// ------------------------------------------------

app.get("/api/translatorStats", async(req,res)=>{

try{

const passkey=req.query.key

const jobs=await db.collection("translationJobs")
.where("translator","==",passkey)
.get()

let completed=0

jobs.forEach(j=>{

if(j.data().status==="completed"){

completed++

}

})

res.json({

jobsCompleted:completed

})

}catch(err){

console.error(err);

res.status(500).json({error:"stats failed"})

}

})


// ------------------------------------------------
// CREATE TRANSLATION JOB AUTOMATICALLY
// ------------------------------------------------

app.post("/api/createTranslationJob", async(req,res)=>{

try{

const {clientEmail,wordCount,service}=req.body

let price=0

if(service==="standard"){

price=wordCount*0.025

}else{

price=wordCount*0.05

}

const ref=db.collection("translationJobs").doc()

await ref.set({

clientEmail,
wordCount,
service,
price,
status:"open",
translator:null,
created:new Date()

})

res.json({

jobId:ref.id,
price:price

})

}catch(err){

console.error(err);

res.status(500).json({error:"job creation failed"})

}

})


// ------------------------------------------------
// EVALUATE TRANSLATION TEST
// ------------------------------------------------

app.post("/api/evaluateTranslatorTest", async(req,res)=>{

try{

const {testId,email}=req.body

const testDoc=await db.collection("translatorTests")
.doc(testId)
.get()

if(!testDoc.exists){

return res.status(404).json({error:"test not found"})

}

const test=testDoc.data()

const english=test.englishTranslation.toLowerCase()
const french=test.frenchTranslation.toLowerCase()

// --------------------------------------------
// SIMPLE AI SCORING LOGIC
// (can later be replaced with GPT evaluation)
// --------------------------------------------

let accuracy=0
let terminology=0
let grammar=0
let tone=0

// expected keywords

const englishKeywords=[
"unauthorized",
"use",
"document",
"strictly",
"prohibited",
"legal"
]

englishKeywords.forEach(k=>{
if(english.includes(k)) accuracy+=8
})

accuracy=Math.min(accuracy,40)

const frenchKeywords=[
"systÃƒÂ¨me",
"chiffre",
"informations",
"sensibles",
"serveur"
]

frenchKeywords.forEach(k=>{
if(french.includes(k)) terminology+=5
})

terminology=Math.min(terminology,25)

grammar=15+Math.random()*5
tone=10+Math.random()*5

const finalScore=Math.round(
accuracy+terminology+grammar+tone
)

const passkey="SB-"+Math.random().toString(36)
.substring(2,10).toUpperCase()

const applicationId=crypto.randomUUID()

await db.collection("translatorApplications")
.doc(applicationId)
.set({

email,
englishTranslation:test.englishTranslation,
frenchTranslation:test.frenchTranslation,

accuracy,
terminology,
grammar,
tone,
finalScore,

passkey,

created:new Date()

})

res.json({

applicationId,
finalScore

})

}catch(err){

console.error(err);

res.status(500).json({error:"evaluation failed"})

}

})



// ------------------------------------------------
// CREATE CHECKOUT (translation job payment)
// ------------------------------------------------

app.post("/api/createCheckout", async(req,res)=>{

try{

const {id}=req.body

const jobDoc=await db.collection("translationJobs").doc(id).get()

if(!jobDoc.exists){

return res.status(404).json({error:"job not found"})

}

const job=jobDoc.data()
const amount=Math.round(Number(job.price||0)*100)

const session=await stripe.checkout.sessions.create({

mode:"payment",
payment_method_types:["card"],
line_items:[{

price_data:{

currency:"usd",
product_data:{name:"SayBon Translation Job"},
unit_amount:amount

},
quantity:1

}],
metadata:{jobId:id},
success_url:"https://saybonapp.com/translation/success.html?session_id={CHECKOUT_SESSION_ID}",
cancel_url:"https://saybonapp.com/translation/job.html?id="+id

})

res.json({url:session.url})

}catch(err){

console.error(err);

res.status(500).json({error:"checkout creation failed"})

}

})

// ------------------------------------------------
// SESSION -> JOB LOOKUP (after Stripe redirect)
// ------------------------------------------------

app.get("/api/session-job", async(req,res)=>{

try{

const sessionId=req.query.session_id

const session=await stripe.checkout.sessions.retrieve(sessionId)
const jobId=session.metadata && session.metadata.jobId

if(!jobId){

return res.status(404).json({error:"job reference not found"})

}

if(session.payment_status==="paid"){
await confirmTranslationJobPaid(
jobId,
"translation_" + jobId,
(session.amount_total || 0) / 100,
(session.currency || "usd").toUpperCase()
);
}

res.json({jobId})

}catch(err){

console.error(err);

res.status(500).json({error:"session lookup failed"})

}

})

// ------------------------------------------------
// CREATE DELF CHECKOUT
// ------------------------------------------------

app.post("/api/createDelfCheckout", rateLimit("cdc",20,600000), async(req,res)=>{

try{

const {category,level,price}=req.body

const amount=Math.round(Number(price||0)*100)

const session=await stripe.checkout.sessions.create({

mode:"payment",
payment_method_types:["card"],
line_items:[{

price_data:{

currency:"usd",
product_data:{name:"DELF "+category+" "+level},
unit_amount:amount

},
quantity:1

}],
success_url:"https://saybonapp.com/features/delf/success.html?category="+encodeURIComponent(category)+"&level="+encodeURIComponent(level),
cancel_url:"https://saybonapp.com/features/delf/payment.html?category="+encodeURIComponent(category)+"&level="+encodeURIComponent(level)+"&price="+encodeURIComponent(price)

})

res.json({url:session.url})

}catch(err){

console.error(err);

res.status(500).json({error:"delf checkout creation failed"})

}

})

// ------------------------------------------------
// CREATE DONATION CHECKOUT (USD, via Stripe)
// GHS donations stay on Paystack - this route only
// handles the USD branch from the donate form.
// ------------------------------------------------

app.post("/api/createDonationCheckout", async(req,res)=>{

try{

const {firstName,lastName,email,amount,message}=req.body

const cents=Math.round(Number(amount||0)*100)

if(!email || !cents || cents<=0){

return res.status(400).json({error:"invalid donation amount"})

}

const session=await stripe.checkout.sessions.create({

mode:"payment",
payment_method_types:["card"],
customer_email:email,
line_items:[{

price_data:{

currency:"usd",
product_data:{name:"SayBon Donation"},
unit_amount:cents

},
quantity:1

}],
metadata:{

donorFirstName:firstName||"",
donorLastName:lastName||"",
donorMessage:message||""

},
success_url:"https://saybonapp.com/support/thank-you.html?session_id={CHECKOUT_SESSION_ID}",
cancel_url:"https://saybonapp.com/support/donate.html"

})

res.json({url:session.url})

}catch(err){

console.error(err);

res.status(500).json({error:"donation checkout creation failed"})

}

})

// ------------------------------------------------
// CREATE MONTHLY DONATION (USD, Stripe subscription)
// A real recurring Stripe subscription: the card is authorised once and
// charged again every month until the supporter cancels.
// ------------------------------------------------

app.post("/api/createMonthlyDonation", rateLimit("cmd",10,600000), async(req,res)=>{

try{

const b=req.body||{}
const email=String(b.email||"").trim().slice(0,200)
const amount=Number(b.amount)

if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
return res.status(400).json({error:"Please enter a valid email address."})
}
if(b.consent!==true){
return res.status(400).json({error:"Please confirm the monthly charge."})
}
if(!isFinite(amount) || amount<5 || amount>10000){
return res.status(400).json({error:"Please choose a monthly amount between $5 and $10,000."})
}

const cents=Math.round(amount*100)
const meta={

type:"monthly_donation",
donorFirstName:String(b.firstName||"").slice(0,100),
donorLastName:String(b.lastName||"").slice(0,100),
donorMessage:String(b.message||"").slice(0,400),
consent:"yes"

}

const session=await stripe.checkout.sessions.create({

mode:"subscription",
payment_method_types:["card"],
customer_email:email,
line_items:[{

price_data:{

currency:"usd",
product_data:{name:"SayBon Monthly Support"},
unit_amount:cents,
recurring:{interval:"month"}

},
quantity:1

}],
metadata:meta,
subscription_data:{metadata:meta},
success_url:"https://saybonapp.com/support/thank-you.html?monthly=1&session_id={CHECKOUT_SESSION_ID}",
cancel_url:"https://saybonapp.com/support/monthly.html"

})

res.json({url:session.url})

}catch(err){

console.error(err);

res.status(500).json({error:"monthly donation checkout creation failed"})

}

})

// ------------------------------------------------
// CREATE MONTHLY DONATION (GHS, Paystack plan + subscription)
// Makes a monthly Paystack plan for the chosen amount, then opens a
// Paystack payment page. Paystack then charges the card every month.
// ------------------------------------------------

function paystackCall(method, path, payload){
return new Promise((resolve,reject)=>{
const secretKey=process.env.PAYSTACK_SECRET_KEY
if(!secretKey) return reject(new Error("PAYSTACK_SECRET_KEY not set"))
const data=payload?JSON.stringify(payload):null
const r=https.request({hostname:"api.paystack.co",path:path,method:method,headers:Object.assign({Authorization:"Bearer "+secretKey},data?{"Content-Type":"application/json","Content-Length":Buffer.byteLength(data)}:{})},(resp)=>{
let body=""
resp.on("data",c=>{body+=c})
resp.on("end",()=>{try{resolve(JSON.parse(body))}catch(e){reject(e)}})
})
r.on("error",reject)
if(data) r.write(data)
r.end()
})
}

app.post("/api/createPaystackMonthlyDonation", rateLimit("cpm",10,600000), async(req,res)=>{

try{

const b=req.body||{}
const email=String(b.email||"").trim().slice(0,200)
const amount=Number(b.amount)

if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
return res.status(400).json({error:"Please enter a valid email address."})
}
if(b.consent!==true){
return res.status(400).json({error:"Please confirm the monthly charge."})
}
if(!isFinite(amount) || amount<20 || amount>100000){
return res.status(400).json({error:"Please choose a monthly amount between GHS 20 and GHS 100,000."})
}

const pesewas=Math.round(amount*100)

const plan=await paystackCall("POST","/plan",{
name:"SayBon Monthly Support GHS "+amount,
interval:"monthly",
amount:pesewas,
currency:"GHS"
})
if(!plan.status || !plan.data || !plan.data.plan_code){
console.error("paystack plan failed",plan&&plan.message)
return res.status(502).json({error:"We could not set up the monthly plan. Please try again."})
}

const init=await paystackCall("POST","/transaction/initialize",{
email:email,
amount:pesewas,
currency:"GHS",
plan:plan.data.plan_code,
callback_url:"https://saybonapp.com/support/thank-you.html?monthly=1&gateway=paystack",
metadata:{
type:"monthly_donation",
donorFirstName:String(b.firstName||"").slice(0,100),
donorLastName:String(b.lastName||"").slice(0,100),
donorMessage:String(b.message||"").slice(0,400),
consent:"yes"
}
})
if(!init.status || !init.data || !init.data.authorization_url){
console.error("paystack init failed",init&&init.message)
return res.status(502).json({error:"We could not open the payment page. Please try again."})
}

res.json({url:init.data.authorization_url})

}catch(err){

console.error(err);

res.status(500).json({error:"monthly donation checkout creation failed"})

}

})

// ------------------------------------------------
// DONOR CERTIFICATE OF APPRECIATION
// The success page shows the certificate with the donor's name. "Send me a copy"
// emails the DESKTOP (landscape) version as a PDF, through mailer.js (Brevo).
// The donor is found from the real payment (Stripe session or Paystack reference),
// so a copy can only ever go to the email that paid.
// ------------------------------------------------

const certSendCount = new Map()

function certNiceName(first,last){
const t=(String(first||"")+" "+String(last||"")).replace(/\s+/g," ").trim().slice(0,60)
return t.toLowerCase().replace(/(^|[\s\-'])([a-zà-ÿ])/g,(m,a,b)=>a+b.toUpperCase())
}

async function lookupDonor(sessionId, reference){

if(sessionId){
const ss=await stripe.checkout.sessions.retrieve(String(sessionId))
if(!ss || ss.payment_status!=="paid") return null
const m=ss.metadata||{}
return {
key:"s_"+ss.id,
email:ss.customer_email || (ss.customer_details&&ss.customer_details.email) || "",
name:certNiceName(m.donorFirstName,m.donorLastName),
stripeMonthly:(ss.mode==="subscription" || m.type==="monthly_donation")
}
}

if(reference){
const v=await paystackCall("GET","/transaction/verify/"+encodeURIComponent(String(reference)))
if(!v || !v.status || !v.data || v.data.status!=="success") return null
const md=v.data.metadata||{}
let name=certNiceName(md.donorFirstName,md.donorLastName)
if(!name && Array.isArray(md.custom_fields)){
const f=md.custom_fields.find(x=>x && x.variable_name==="donor_name")
if(f) name=certNiceName(f.value,"")
}
return {
key:"p_"+reference,
email:(v.data.customer&&v.data.customer.email)||"",
name:name
}
}

return null
}

async function buildCertificatePdf(name){
const {PDFDocument,StandardFonts,rgb}=require("pdf-lib")
const fs=require("fs"), path=require("path")
const img=fs.readFileSync(path.join(__dirname,"public","support","cert-landscape.jpg"))
const pdf=await PDFDocument.create()
const W=1536, H=1024
const page=pdf.addPage([W,H])
const pic=await pdf.embedJpg(img)
page.drawImage(pic,{x:0,y:0,width:W,height:H})
const font=await pdf.embedFont(StandardFonts.TimesRomanBold)
let size=84
const maxW=900
while(size>28 && font.widthOfTextAtSize(name,size)>maxW) size-=2
const w=font.widthOfTextAtSize(name,size)
// the empty name box is centred at x=767, y=696 from the top of the image
page.drawText(name,{x:767-w/2,y:H-696-size*0.3,size:size,font:font,color:rgb(0.055,0.23,0.24)})
return Buffer.from(await pdf.save())
}

app.get("/api/donationCertInfo", rateLimit("dci",60,600000), async(req,res)=>{
try{
const d=await lookupDonor(req.query.session_id, req.query.reference)
if(!d) return res.json({paid:false})
res.json({paid:true,name:d.name||""})
}catch(err){
console.error("donationCertInfo",err)
res.json({paid:false})
}
})

app.post("/api/sendDonationCertificate", express.json(), rateLimit("sdc",20,600000), async(req,res)=>{
try{
const b=req.body||{}
const d=await lookupDonor(b.session_id, b.reference)
if(!d) return res.status(404).json({error:"We could not confirm that payment yet. Please try again in a minute."})
if(!d.email) return res.status(400).json({error:"We do not have an email address for this payment."})

const n=(certSendCount.get(d.key)||0)
if(n>=3) return res.status(429).json({error:"A copy has already been sent a few times. Please check your inbox and spam folder."})

const name=d.name||"Friend of SayBon"
const pdf=await buildCertificatePdf(name)
const first=(name.split(" ")[0])||"friend"

const sendMail=require("./mailer.js")
const r=await sendMail({
to:d.email,
subject:"Your SayBon Certificate of Appreciation",
text:"Dear "+first+",\n\nThank you for supporting SayBon and for believing in our mission to make French learning more accessible, engaging and impactful.\n\nYour Certificate of Appreciation is attached.\n\nWith gratitude,\nThe SayBon team\nEasy . Fun . French\nsaybonapp.com"+(d.stripeMonthly?"\n\n--\nYou give monthly. You can change or cancel whenever you like, yourself: https://billing.stripe.com/p/login/00w28scYp1ZugNyf73f7i00":""),
attachments:[{filename:"SayBon-Certificate-of-Appreciation.pdf",content:pdf}]
})
if(!r.ok){
console.error("certificate email failed",r.why)
return res.status(502).json({error:"We could not send the email just now. Please try again in a moment."})
}
certSendCount.set(d.key,n+1)

const at=d.email.indexOf("@")
const hint=d.email.slice(0,1)+"***"+d.email.slice(at)
res.json({ok:true,hint:hint})
}catch(err){
console.error("sendDonationCertificate",err)
res.status(500).json({error:"We could not send the email just now. Please try again in a moment."})
}
})

// ------------------------------------------------
// SUBMIT FEEDBACK
// ------------------------------------------------


// ---- Tester feedback (public submit, admin read) ----
var _tfHits={};
app.post("/api/testerFeedbackSubmit", async(req,res)=>{
  try{
    var ip=String(req.headers["x-forwarded-for"]||req.ip||"").split(",")[0].trim();
    var now=Date.now();var h=(_tfHits[ip]||[]).filter(function(t){return now-t<3600000});
    if(h.length>=8) return res.status(429).json({error:"too many submissions"});
    h.push(now);_tfHits[ip]=h;
    var a=(req.body&&req.body.answers)||{};var clean={};
    Object.keys(a).slice(0,60).forEach(function(k){
      if(!/^[a-z_]{1,20}$/.test(k)) return;var v=a[k];
      if(Array.isArray(v)) clean[k]=v.slice(0,15).map(function(x){return String(x).slice(0,80)});
      else if(typeof v==="number") clean[k]=Math.max(0,Math.min(5,v));
      else clean[k]=String(v==null?"":v).slice(0,2000);
    });
    if(!Object.keys(clean).length) return res.status(400).json({error:"empty"});
    var ref=db.collection("testerFeedback").doc();
    await ref.set({answers:clean,ua:String((req.body&&req.body.ua)||"").slice(0,200),reviewed:false,created:new Date().toISOString()});
    res.json({success:true,id:ref.id});
  }catch(err){console.error(err);res.status(500).json({error:"could not save"})}
});
app.get("/api/adminTesterFeedback", requireAdminAuth, async(req,res)=>{
  try{var snap=await db.collection("testerFeedback").orderBy("created","desc").limit(500).get();
    var items=[];snap.forEach(function(d){var x=d.data();items.push({id:d.id,answers:x.answers||{},reviewed:!!x.reviewed,created:(x.created||"").slice(0,16).replace("T"," ")})});
    res.json({items:items});
  }catch(err){console.error(err);res.status(500).json({error:"could not load"})}
});
app.post("/api/adminTesterFeedbackUpdate", requireAdminAuth, async(req,res)=>{
  try{await db.collection("testerFeedback").doc(String(req.body.id)).update({reviewed:!!req.body.reviewed});res.json({success:true})}
  catch(err){console.error(err);res.status(500).json({error:"failed"})}
});
app.post("/api/adminTesterFeedbackDelete", requireAdminAuth, async(req,res)=>{
  try{await db.collection("testerFeedback").doc(String(req.body.id)).delete();res.json({success:true})}
  catch(err){console.error(err);res.status(500).json({error:"failed"})}
});
// ---- end tester feedback ----

app.post("/api/submitFeedback", rateLimit("fb",10,3600000), async(req,res)=>{

try{

const {name,email,type,message}=req.body

if(!email || !message){

return res.status(400).json({error:"email and message are required"})

}

const ref=db.collection("feedbackSubmissions").doc()

await ref.set({

name:name||"",
email,
type:type||"Other",
message,
created:new Date()

})

res.json({success:true,id:ref.id})

}catch(err){

console.error(err);

res.status(500).json({error:"feedback submission failed"})

}

})

// ------------------------------------------------
// CREATE TRANSLATION REQUEST CHECKOUT
// (real dynamic price from the tiered package system
// on request.html - creates the job doc server-side,
// since client writes to translationJobs are not
// permitted by the Firestore rules.)
// ------------------------------------------------

app.post("/api/createTranslationRequestCheckout", rateLimit("ctrc",20,600000), async(req,res)=>{

try{

const {email,plan,wordCount,targetLanguage,sourceLanguage,clientFile,documentText,price,originalFileUrl,originalFileType}=req.body

const amountNum=serverFloorPrice(plan,wordCount,documentText,Number(price))
const cents=Math.round(amountNum*100)

if(!email || !cents || cents<=0){

return res.status(400).json({error:"invalid translation request"})

}

const rand=Math.random().toString(36).substring(2,6).toUpperCase()
const jobId="SB-"+Date.now()+"-"+rand

await db.collection("translationJobs").doc(jobId).set({

jobId,
email,
plan:plan||"standard",
wordCount:Number(wordCount)||0,
targetLanguage:targetLanguage||"",
sourceLanguage:sourceLanguage||"",
clientFile:clientFile||"Untitled document",
documentText:documentText||"",originalFileUrl:originalFileUrl||"",originalFileType:originalFileType||"",price:amountNum,
paid:false,
status:"awaiting_payment",
translator:null,
createdAt:new Date()

})

const session=await stripe.checkout.sessions.create({

mode:"payment",
payment_method_types:["card"],
customer_email:email,
line_items:[{

price_data:{

currency:"usd",
product_data:{name:"SayBon Translation - "+(plan||"standard")+" ("+wordCount+" words)"},
unit_amount:cents

},
quantity:1

}],
metadata:{jobId},
success_url:"https://saybonapp.com/translation/success.html?session_id={CHECKOUT_SESSION_ID}",
cancel_url:"https://saybonapp.com/translation/payment.html?plan="+encodeURIComponent(plan)+"&words="+encodeURIComponent(wordCount)+"&language="+encodeURIComponent(targetLanguage)+"&email="+encodeURIComponent(email)+"&price="+encodeURIComponent(price)

})

res.json({url:session.url,jobId:jobId})

}catch(err){

console.error(err);

res.status(500).json({error:"translation checkout creation failed"})

}

})

// ------------------------------------------------
// ACCEPT JOB WITH NDA (three-slot competitive model)
// Verifies the translator's passkey, atomically adds them
// to the job's participants array (max 3, using a Firestore
// transaction so two people can never both take the last
// slot), closes the job once full, and records a separate
// NDA acceptance audit entry.
// ------------------------------------------------

const NDA_VERSION="1.0"

app.post("/api/acceptJobWithNda", async(req,res)=>{

try{

const {jobId,passkey,agreedToTerms,confirmedOriginalWork}=req.body

if(!jobId || !passkey){

return res.status(400).json({error:"Job ID and passkey are required"})

}

if(agreedToTerms!==true || confirmedOriginalWork!==true){

return res.status(400).json({error:"You must agree to the NDA terms and confirm the work will be your own"})

}

const translatorSnapshot=await db.collection("translatorApplications")
.where("passkey","==",passkey)
.get()

if(translatorSnapshot.empty){

return res.status(400).json({error:"Invalid translator passkey"})

}

const jobRef=db.collection("translationJobs").doc(jobId)

let finalParticipantCount=0

await db.runTransaction(async(t)=>{

const jobDoc=await t.get(jobRef)

if(!jobDoc.exists){

throw new Error("JOB_NOT_FOUND")

}

const job=jobDoc.data()

if(job.status!=="open"){

throw new Error("JOB_NOT_OPEN")

}

const participants=job.participants||[]

if(participants.includes(passkey)){

throw new Error("ALREADY_ACCEPTED")

}

if(participants.length>=3){

throw new Error("JOB_FULL")

}

const newParticipants=[...participants,passkey]
finalParticipantCount=newParticipants.length

const newStatus=newParticipants.length>=3 ? "closed" : "open"

t.update(jobRef,{

participants:newParticipants,
status:newStatus

})

})

await db.collection("ndaAcceptances").add({

translatorId:passkey,
jobId,
ndaVersion:NDA_VERSION,
agreedToTerms:true,
confirmedOriginalWork:true,
acceptedAt:new Date(),
status:"accepted"

})

res.json({success:true,slotsFilled:finalParticipantCount})

}catch(err){

if(err.message==="JOB_NOT_FOUND"){
return res.status(404).json({error:"Job not found"})
}

if(err.message==="JOB_NOT_OPEN"){
return res.status(400).json({error:"This job is no longer accepting participants"})
}

if(err.message==="ALREADY_ACCEPTED"){
return res.status(400).json({error:"You have already accepted this job"})
}

if(err.message==="JOB_FULL"){
return res.status(400).json({error:"This job is full"})
}

console.error(err);

res.status(500).json({error:"job acceptance failed"})

}

})

// ------------------------------------------------
// SAVE TRANSLATOR PAYMENT METHOD (bank or mobile money)
// ------------------------------------------------

app.post("/api/savePaymentMethod", rateLimit("spm",15,600000), async(req,res)=>{

try{

const {passkey,method,bankRegion,bankName,accountNumber,accountName,routingNumber,sortCode,iban,swiftBic,momoNetwork,momoNumber}=req.body

if(!passkey || !method){

return res.status(400).json({error:"Passkey and payment method type are required"})

}

const translatorSnapshot=await db.collection("translatorApplications")
.where("passkey","==",passkey)
.get()

if(translatorSnapshot.empty){

return res.status(400).json({error:"Invalid translator passkey"})

}

if(method==="bank"){

if(!bankName || !accountName){

return res.status(400).json({error:"Bank name and account name are required"})

}

if(bankRegion==="us" && (!accountNumber || !routingNumber)){

return res.status(400).json({error:"Account number and routing number are required for US banks"})

}

if(bankRegion==="uk" && (!accountNumber || !sortCode)){

return res.status(400).json({error:"Account number and sort code are required for UK banks"})

}

if(bankRegion==="international" && (!iban || !swiftBic)){

return res.status(400).json({error:"IBAN and SWIFT/BIC code are required for international banks"})

}

if((!bankRegion || bankRegion==="ghana") && !accountNumber){

return res.status(400).json({error:"Account number is required"})

}

}

if(method==="momo" && (!momoNetwork || !momoNumber)){

return res.status(400).json({error:"Mobile money network and number are required"})

}

await db.collection("translatorPaymentMethods").doc(passkey).set({

passkey,
method,
bankRegion:bankRegion||"ghana",
bankName:bankName||"",
accountNumber:accountNumber||"",
accountName:accountName||"",
routingNumber:routingNumber||"",
sortCode:sortCode||"",
iban:iban||"",
swiftBic:swiftBic||"",
momoNetwork:momoNetwork||"",
momoNumber:momoNumber||"",
updatedAt:new Date()

})

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not save payment method"})

}

})

// ------------------------------------------------
// GET TRANSLATOR PAYMENT METHOD (pre-fill on return visits)
// ------------------------------------------------

app.get("/api/paymentMethod", async(req,res)=>{

try{

const passkey=req.query.key

const doc=await db.collection("translatorPaymentMethods").doc(passkey).get()

if(!doc.exists){

return res.json({exists:false})

}

res.json({exists:true,...doc.data()})

}catch(err){

console.error(err);

res.status(500).json({error:"could not load payment method"})

}

})

// ------------------------------------------------
// ADMIN: LIST SUBMISSIONS FOR REVIEW
// ------------------------------------------------

app.get("/api/adminSubmissions", requireAdminAuth, async(req,res)=>{

try{

const snapshot=await db.collection("jobSubmissions").orderBy("submitted","desc").get()

const submissions=[]

for(const doc of snapshot.docs){

const data=doc.data()

let jobPrice=0
let jobFile=""
let jobWordCount=0

try{

const jobDoc=await db.collection("translationJobs").doc(data.jobId).get()

if(jobDoc.exists){

jobPrice=jobDoc.data().price||0
jobFile=jobDoc.data().clientFile||""
jobWordCount=jobDoc.data().wordCount||0

}

}catch(e){}

submissions.push({

id:doc.id,
jobId:data.jobId,
jobFile,
jobPrice,
jobWordCount,
translator:data.translator,
translation:data.translation,
submitted:data.submitted,
reviewed:data.reviewed||false,
rank:data.rank||null,
passed:data.passed!==undefined ? data.passed : null,
keystrokeCount:data.keystrokeCount||0,
timeTakenSeconds:data.timeTakenSeconds||0,
tabSwitches:data.tabSwitches||0,
pasteAttempts:data.pasteAttempts||0

})

}

res.json(submissions)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load submissions"})

}

})

// ------------------------------------------------
// ADMIN: REVIEW A SUBMISSION (manual human review step)
// Assigns rank + pass/fail, computes the real payout
// amount from the job's actual price using the 100/40/20
// split, and creates or updates the payout entry.
// ------------------------------------------------

const PAYOUT_PERCENTAGES={1:100,2:40,3:20}

app.post("/api/reviewSubmission", requireAdminAuth, async(req,res)=>{

try{

const {submissionId,rank,passed}=req.body

if(!submissionId || ![1,2,3].includes(Number(rank))){

return res.status(400).json({error:"A valid submission and rank (1, 2, or 3) are required"})

}

const subRef=db.collection("jobSubmissions").doc(submissionId)
const subDoc=await subRef.get()

if(!subDoc.exists){

return res.status(404).json({error:"Submission not found"})

}

const submission=subDoc.data()

const jobDoc=await db.collection("translationJobs").doc(submission.jobId).get()
const jobPrice=jobDoc.exists ? Number(jobDoc.data().price||0) : 0

const percentage=passed ? (PAYOUT_PERCENTAGES[Number(rank)]||0) : 0
const amountOwed=Math.round(jobPrice*percentage/100*100)/100

await subRef.update({

reviewed:true,
rank:Number(rank),
passed:passed===true

})

const payoutQuery=await db.collection("payouts")
.where("jobId","==",submission.jobId)
.where("translatorPasskey","==",submission.translator)
.limit(1)
.get()

const payoutData={

jobId:submission.jobId,
translatorPasskey:submission.translator,
rank:Number(rank),
passed:passed===true,
percentage,
amountOwed,
status:"pending",
updatedAt:new Date()

}

if(payoutQuery.empty){

payoutData.createdAt=new Date()
await db.collection("payouts").add(payoutData)

}else{

await payoutQuery.docs[0].ref.update(payoutData)

}

res.json({success:true,amountOwed})

}catch(err){

console.error(err);

res.status(500).json({error:"could not review submission"})

}

})

// ------------------------------------------------
// ADMIN: LIST PAYOUTS (with translator payment details)
// ------------------------------------------------

app.get("/api/adminPayouts", requireAdminAuth, async(req,res)=>{

try{

const snapshot=await db.collection("payouts").orderBy("createdAt","desc").get()

const payouts=[]

for(const doc of snapshot.docs){

const data=doc.data()

let paymentMethod=null

try{

const pmDoc=await db.collection("translatorPaymentMethods").doc(data.translatorPasskey).get()

if(pmDoc.exists){

paymentMethod=pmDoc.data()

}

}catch(e){}

payouts.push({

id:doc.id,
...data,
paymentMethod

})

}

res.json(payouts)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load payouts"})

}

})

// ------------------------------------------------
// ADMIN: MARK PAYOUT AS PAID (after manual bank/MoMo transfer)
// ------------------------------------------------

app.post("/api/markPayoutPaid", requireAdminAuth, async(req,res)=>{

try{

const {payoutId}=req.body

if(!payoutId){

return res.status(400).json({error:"Payout ID is required"})

}

await db.collection("payouts").doc(payoutId).update({

status:"paid",
paidAt:new Date()

})

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not mark payout as paid"})

}

})

// ------------------------------------------------
// TRANSLATOR TRACK RECORD (real, from reviewed submissions)
// ------------------------------------------------

// ------------------------------------------------
// TRANSLATOR ENTRY TEST - fixed passages, real
// Azure-backed reference translation scoring.
// ------------------------------------------------

const TRANSLATOR_TEST_PASSAGES={

frToEn:{
source:"Toute utilisation non autorisÃƒÂ©e de ce document est strictement interdite et peut entraÃƒÂ®ner des poursuites judiciaires conformÃƒÂ©ment ÃƒÂ  la lÃƒÂ©gislation en vigueur. Les informations contenues dans ce rapport sont confidentielles et ne doivent ÃƒÂªtre divulguÃƒÂ©es ÃƒÂ  aucun tiers sans le consentement ÃƒÂ©crit prÃƒÂ©alable de l'entreprise.",
sourceLang:"fr",
targetLang:"en"
},

enToFr:{
source:"The system automatically encrypts all sensitive information before it is transmitted to the server. Any attempt to bypass this security protocol will be logged and reported to the compliance department for further investigation.",
sourceLang:"en",
targetLang:"fr"
}

}

function normalizeWords(text){

return (text||"")
.toLowerCase()
.replace(/[.,;:!?"'""Ã‚Â«Ã‚Â»]/g,"")
.split(/\s+/)
.filter(w=>w.length>2)

}

function computeOverlapScore(userText,referenceText){

const refWords=normalizeWords(referenceText)

if(!refWords.length) return 0

const uniqueRefWords=[...new Set(refWords)]
const userWordSet=new Set(normalizeWords(userText))

let matched=0

uniqueRefWords.forEach(w=>{
if(userWordSet.has(w)) matched++
})

return Math.round((matched/uniqueRefWords.length)*100)

}

function checkCompleteness(userText,sourceText){

const trimmed=(userText||"").trim()

if(trimmed.length<20) return false

if(trimmed.toLowerCase()===sourceText.toLowerCase()) return false

const wordCount=trimmed.split(/\s+/).length
const sourceWordCount=sourceText.split(/\s+/).length

if(wordCount < sourceWordCount*0.5) return false

return true

}

app.get("/api/translatorTestPassages", async(req,res)=>{

res.json({

frToEnSource:TRANSLATOR_TEST_PASSAGES.frToEn.source,
enToFrSource:TRANSLATOR_TEST_PASSAGES.enToFr.source

})

})

app.post("/api/submitTranslatorTest", async(req,res)=>{

try{

const {frToEnAnswer,enToFrAnswer,tabSwitches,timeTakenSeconds}=req.body

if(!frToEnAnswer || !enToFrAnswer){

return res.status(400).json({error:"Both translations are required"})

}

const frToEnRef=await translateSegmentsWithAzure(
[TRANSLATOR_TEST_PASSAGES.frToEn.source],
TRANSLATOR_TEST_PASSAGES.frToEn.sourceLang,
TRANSLATOR_TEST_PASSAGES.frToEn.targetLang
)

const enToFrRef=await translateSegmentsWithAzure(
[TRANSLATOR_TEST_PASSAGES.enToFr.source],
TRANSLATOR_TEST_PASSAGES.enToFr.sourceLang,
TRANSLATOR_TEST_PASSAGES.enToFr.targetLang
)

const accuracy=computeOverlapScore(frToEnAnswer,frToEnRef[0]||"")
const terminology=computeOverlapScore(enToFrAnswer,enToFrRef[0]||"")

const completenessOk=
checkCompleteness(frToEnAnswer,TRANSLATOR_TEST_PASSAGES.frToEn.source) &&
checkCompleteness(enToFrAnswer,TRANSLATOR_TEST_PASSAGES.enToFr.source)

let finalScore=Math.round((accuracy+terminology)/2)

if(!completenessOk){
finalScore=Math.min(finalScore,50)
}

const passed=finalScore>=75

const testId=generateKey()

await db.collection("translatorTests").doc(testId).set({

testId,
frToEnAnswer,
enToFrAnswer,
accuracy,
terminology,
completenessOk,
finalScore,
passed,
tabSwitches:Number(tabSwitches)||0,
timeTakenSeconds:Number(timeTakenSeconds)||0,
used:false,
submittedAt:new Date()

})

res.json({testId,accuracy,terminology,completenessOk,finalScore,passed})

}catch(err){

console.error(err);

res.status(500).json({error:"could not score test"})

}

})

// ------------------------------------------------
// COMPLETE TRANSLATOR APPLICATION
// Combines the real test score with registration
// details into one application record. Only issues
// a real passkey if the test was genuinely passed.
// ------------------------------------------------

app.post("/api/completeTranslatorApplication", async(req,res)=>{

try{

const {testId,name,email,phone,country,experience,idUrl,certUrls,cvUrls}=req.body

if(!testId || !email){

return res.status(400).json({error:"Test ID and email are required"})

}

const testDoc=await db.collection("translatorTests").doc(testId).get()

if(!testDoc.exists){

return res.status(404).json({error:"Test result not found"})

}

const test=testDoc.data()

if(test.used){

return res.status(400).json({error:"This test has already been used for an application"})

}

const applicationId=generateKey()
const passkey=test.passed ? generateKey() : null

await db.collection("translatorApplications").doc(applicationId).set({

name:name||"",
email,
phone:phone||"",
country:country||"",
experience:experience||"",

accuracy:test.accuracy,
terminology:test.terminology,
completenessOk:test.completenessOk,
finalScore:test.finalScore,
passed:test.passed,

passkey,

documents:{
id:idUrl||"",
certifications:certUrls||[],
cv:cvUrls||[]
},

testId,
created:new Date()

})

await db.collection("translatorTests").doc(testId).update({used:true})

res.json({applicationId,passed:test.passed})

}catch(err){

console.error(err);

res.status(500).json({error:"could not complete application"})

}

})

app.get("/api/translatorTrackRecord", rateLimit("ttr",40,600000), async(req,res)=>{

try{

const passkey=req.query.key

if(!passkey){

return res.status(400).json({error:"Passkey is required"})

}

const translatorSnapshot=await db.collection("translatorApplications")
.where("passkey","==",passkey)
.get()

if(translatorSnapshot.empty){

return res.status(400).json({error:"Invalid translator passkey"})

}

const translatorData=translatorSnapshot.docs[0].data()
const translatorName=(translatorData.name && translatorData.name.trim())
? translatorData.name
: deriveNameFromEmail(translatorData.email)

const submissionsSnapshot=await db.collection("jobSubmissions")
.where("translator","==",passkey)
.where("reviewed","==",true)
.get()

let passedCount=0
let totalReviewed=0

submissionsSnapshot.forEach(doc=>{

totalReviewed++

if(doc.data().passed===true){

passedCount++

}

})

const passRate=totalReviewed>0 ? Math.round((passedCount/totalReviewed)*100) : 0

res.json({

passedCount,
totalReviewed,
passRate,
name:translatorName

})

}catch(err){

console.error(err);

res.status(500).json({error:"could not load track record"})

}

})

// ------------------------------------------------
// TRANSLATOR WALLET (real balances from payouts)
// Available Balance = earnings that have cleared the
// waiting period after being marked passed.
// Pending Clearance = earnings still within the window.
// Paid Out = amount already manually transferred.
// ------------------------------------------------

const CLEARANCE_DAYS=3
const MIN_CASH_OUT=10

app.get("/api/translatorWallet", rateLimit("tw",40,600000), async(req,res)=>{

try{

const passkey=req.query.key

if(!passkey){

return res.status(400).json({error:"Passkey is required"})

}

const translatorSnapshot=await db.collection("translatorApplications")
.where("passkey","==",passkey)
.get()

if(translatorSnapshot.empty){

return res.status(400).json({error:"Invalid translator passkey"})

}

const payoutsSnapshot=await db.collection("payouts")
.where("translatorPasskey","==",passkey)
.get()

const now=Date.now()

let pendingClearance=0
let availableBalance=0
let paidOut=0

payoutsSnapshot.forEach(doc=>{

const p=doc.data()
const amount=Number(p.amountOwed||0)

if(p.status==="paid"){

paidOut+=amount

}else{

const createdMs=p.createdAt && p.createdAt.toDate ? p.createdAt.toDate().getTime() : now
const daysElapsed=(now-createdMs)/(1000*60*60*24)

if(daysElapsed>=CLEARANCE_DAYS){

availableBalance+=amount

}else{

pendingClearance+=amount

}

}

})

res.json({

pendingClearance:Math.round(pendingClearance*100)/100,
availableBalance:Math.round(availableBalance*100)/100,
paidOut:Math.round(paidOut*100)/100,
totalBalance:Math.round((pendingClearance+availableBalance)*100)/100,
minCashOut:MIN_CASH_OUT,
clearanceDays:CLEARANCE_DAYS

})

}catch(err){

console.error(err);

res.status(500).json({error:"could not load wallet"})

}

})

app.get("/api/translatorProfile", rateLimit("tpf",40,600000), async(req,res)=>{

try{

const passkey=req.query.key

if(!passkey){

return res.status(400).json({error:"Passkey is required"})

}

const snapshot=await db.collection("translatorApplications")
.where("passkey","==",passkey)
.get()

if(snapshot.empty){

return res.status(400).json({error:"Invalid translator passkey"})

}

const data=snapshot.docs[0].data()

res.json({

name:data.name||"",
defaultName:deriveNameFromEmail(data.email),
photoUrl:data.photoUrl||"",
email:data.email||""

})

}catch(err){

console.error(err);

res.status(500).json({error:"could not load profile"})

}

})

app.post("/api/updateTranslatorProfile", rateLimit("utp",15,600000), async(req,res)=>{

try{

const {passkey,name,photoUrl}=req.body

if(!passkey){

return res.status(400).json({error:"Passkey is required"})

}

const snapshot=await db.collection("translatorApplications")
.where("passkey","==",passkey)
.get()

if(snapshot.empty){

return res.status(400).json({error:"Invalid translator passkey"})

}

const updates={}

if(name!==undefined) updates.name=name
if(photoUrl!==undefined) updates.photoUrl=photoUrl

await snapshot.docs[0].ref.update(updates)

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not update profile"})

}

})

// ------------------------------------------------
// ADMIN: OVERVIEW STATS (real aggregates)
// ------------------------------------------------

app.get("/api/adminOverview", requireAdminAuth, async(req,res)=>{

try{

const jobsSnapshot=await db.collection("translationJobs").get()

let totalRevenue=0
let openJobs=0
let totalJobs=0

jobsSnapshot.forEach(doc=>{

const job=doc.data()
totalJobs++

if(job.paid===true){
totalRevenue+=Number(job.price||0)
}

if(job.status==="open"){
openJobs++
}

})

const submissionsSnapshot=await db.collection("jobSubmissions").get()

let awaitingReview=0

submissionsSnapshot.forEach(doc=>{
if(!doc.data().reviewed){
awaitingReview++
}
})

const applicationsSnapshot=await db.collection("translatorApplications").get()

let totalTranslators=0
let approvedTranslators=0

applicationsSnapshot.forEach(doc=>{
totalTranslators++
if(doc.data().passed===true){
approvedTranslators++
}
})

const payoutsSnapshot=await db.collection("payouts").get()

let pendingPayoutTotal=0
let paidPayoutTotal=0

payoutsSnapshot.forEach(doc=>{

const p=doc.data()
const amount=Number(p.amountOwed||0)

if(p.status==="paid"){
paidPayoutTotal+=amount
}else{
pendingPayoutTotal+=amount
}

})

res.json({

totalRevenue:Math.round(totalRevenue*100)/100,
totalJobs,
openJobs,
awaitingReview,
totalTranslators,
approvedTranslators,
pendingPayoutTotal:Math.round(pendingPayoutTotal*100)/100,
paidPayoutTotal:Math.round(paidPayoutTotal*100)/100

})

}catch(err){

console.error(err);

res.status(500).json({error:"could not load overview"})

}

})

// ------------------------------------------------
// ADMIN: LIST ALL TRANSLATOR APPLICATIONS
// ------------------------------------------------

app.get("/api/adminTranslators", requireAdminAuth, async(req,res)=>{

try{

const snapshot=await db.collection("translatorApplications").orderBy("created","desc").get()

const translators=[]

snapshot.forEach(doc=>{

const data=doc.data()

translators.push({

id:doc.id,
name:data.name||"",
email:data.email||"",
phone:data.phone||"",
country:data.country||"",
experience:data.experience||"",
accuracy:data.accuracy,
terminology:data.terminology,
finalScore:data.finalScore,
passed:data.passed,
passkey:data.passkey||null,
photoUrl:data.photoUrl||"",
documents:data.documents||{},
created:data.created

})

})

res.json(translators)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load translators"})

}

})

// ================================================================
// SAYBON MUSIC
// ================================================================

app.get("/api/musicVideos", async(req,res)=>{

try{

const genre=req.query.genre
const audience=req.query.audience

let query=db.collection("musicVideos").orderBy("createdAt","desc")

if(genre && genre!=="All"){
query=query.where("genre","==",genre)
}

const snapshot=await query.get()

const videos=[]

snapshot.forEach(doc=>{
const d=doc.data()
if(audience==="kids" && d.audience && d.audience!=="kids") return
if(audience==="adult" && d.audience==="kids") return
videos.push({
id:doc.id,
title:d.title,
artist:d.artist,
genre:d.genre,
audience:d.audience||"shared",
youtubeId:d.youtubeId||null,
fileUrl:d.fileUrl||null,
thumbnailUrl:d.thumbnailUrl||null,
views:d.views||0,
likeCount:d.likeCount||0,
createdAt:d.createdAt
})
})

res.json(videos)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load videos"})

}

})

app.get("/api/musicVideo", async(req,res)=>{
try{
const id=req.query.id
const userId=req.query.userId
const audience=req.query.audience
if(!id){return res.status(400).json({error:"Video ID is required"})}
const doc=await db.collection("musicVideos").doc(id).get()
if(!doc.exists){return res.status(404).json({error:"Video not found"})}
const d=doc.data()
// Enforce Kids audience on the server, and return it so the client can validate the response.
if(audience==="kids" && d.audience!=="kids"){
return res.status(404).json({error:"This video is not available in the Kids catalogue."})
}
let userHasLiked=false
if(userId){
const reactionDoc=await db.collection("musicReactions").doc(id+"_"+userId).get()
userHasLiked=reactionDoc.exists
}
res.json({
id:doc.id,
title:d.title,
artist:d.artist,
genre:d.genre,
audience:d.audience||"shared",
youtubeId:d.youtubeId||null,
fileUrl:d.fileUrl||null,
thumbnailUrl:d.thumbnailUrl||null,
description:d.description||"",
views:d.views||0,
likeCount:d.likeCount||0,
userHasLiked
})
}catch(err){
console.error(err)
res.status(500).json({error:"could not load video"})
}
})

app.post("/api/musicIncrementView", async(req,res)=>{

try{

const {videoId}=req.body

if(!videoId){
return res.status(400).json({error:"Video ID is required"})
}

await db.collection("musicVideos").doc(videoId).update({

views:admin.firestore.FieldValue.increment(1)

})

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not record view"})

}

})

app.post("/api/musicToggleReaction", requireSelf, async(req,res)=>{

try{

const {videoId,userId}=req.body

if(!videoId || !userId){
return res.status(400).json({error:"Video ID and user ID are required"})
}

const reactionRef=db.collection("musicReactions").doc(videoId+"_"+userId)
const reactionDoc=await reactionRef.get()

const videoRef=db.collection("musicVideos").doc(videoId)

let liked

if(reactionDoc.exists){

await reactionRef.delete()
await videoRef.update({likeCount:admin.firestore.FieldValue.increment(-1)})
liked=false

}else{

await reactionRef.set({videoId,userId,createdAt:new Date()})
await videoRef.update({likeCount:admin.firestore.FieldValue.increment(1)})
liked=true

}

res.json({success:true,liked})

}catch(err){

console.error(err);

res.status(500).json({error:"could not update reaction"})

}

})

app.get("/api/musicComments", async(req,res)=>{

try{

const videoId=req.query.videoId

// NOTE: sorting happens in JS below rather than via .orderBy()
// in the query, since combining .where() on one field with
// .orderBy() on a different field requires a manually-created
// Firestore composite index. Without that index, this exact
// query silently throws every time, which was why comments
// could be posted successfully but never appeared when loaded.
const snapshot=await db.collection("musicComments")
.where("videoId","==",videoId)
.get()

const comments=[]

snapshot.forEach(doc=>{
const d=doc.data()
comments.push({
id:doc.id,
userId:d.userId,
userName:d.userName,
userPhoto:d.userPhoto||"",
text:d.text,
createdAt:d.createdAt
})
})

comments.sort((a,b) => {
const aTime = a.createdAt && a.createdAt._seconds ? a.createdAt._seconds : (a.createdAt ? new Date(a.createdAt).getTime()/1000 : 0)
const bTime = b.createdAt && b.createdAt._seconds ? b.createdAt._seconds : (b.createdAt ? new Date(b.createdAt).getTime()/1000 : 0)
return bTime - aTime
})

res.json(comments)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load comments"})

}

})

app.post("/api/musicAddComment", rateLimit("mac",30,600000), requireSelf, async(req,res)=>{

try{

const {videoId,userId,userName,userPhoto,text}=req.body

if(!videoId || !userId || !text || !text.trim()){
return res.status(400).json({error:"Video ID, user, and comment text are required"})
}

const ref=await db.collection("musicComments").add({

videoId,
userId,
userName:userName||"SayBon User",
userPhoto:userPhoto||"",
text:text.trim(),
createdAt:new Date()

})

res.json({success:true,id:ref.id})

}catch(err){

console.error(err);

res.status(500).json({error:"could not add comment"})

}

})

app.post("/api/musicDeleteComment", requireAdminAuth, async(req,res)=>{

try{

const {commentId}=req.body

if(!commentId){
return res.status(400).json({error:"Comment ID is required"})
}

await db.collection("musicComments").doc(commentId).delete()

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not delete comment"})

}

})

app.get("/api/musicPlaylists", requireSelf, async(req,res)=>{

try{

const userId=req.query.userId

if(!userId){
return res.status(400).json({error:"User ID is required"})
}

// NOTE: sorting in JS below instead of via .orderBy(), same
// fix as musicComments - .where() on one field combined with
// .orderBy() on a different field requires a Firestore
// composite index that doesn't exist here, causing this exact
// query to silently fail every time.
const snapshot=await db.collection("musicPlaylists")
.where("userId","==",userId)
.get()

const playlists=[]

snapshot.forEach(doc=>{
const d=doc.data()
playlists.push({
id:doc.id,
name:d.name,
videoIds:d.videoIds||[],
createdAt:d.createdAt
})
})

playlists.sort((a,b) => {
const aTime = a.createdAt && a.createdAt._seconds ? a.createdAt._seconds : (a.createdAt ? new Date(a.createdAt).getTime()/1000 : 0)
const bTime = b.createdAt && b.createdAt._seconds ? b.createdAt._seconds : (b.createdAt ? new Date(b.createdAt).getTime()/1000 : 0)
return bTime - aTime
})

res.json(playlists)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load playlists"})

}

})

app.post("/api/musicCreatePlaylist", requireSelf, async(req,res)=>{

try{

const {userId,name}=req.body

if(!userId || !name || !name.trim()){
return res.status(400).json({error:"User ID and playlist name are required"})
}

const ref=await db.collection("musicPlaylists").add({

userId,
name:name.trim(),
videoIds:[],
createdAt:new Date()

})

res.json({success:true,id:ref.id})

}catch(err){

console.error(err);

res.status(500).json({error:"could not create playlist"})

}

})

app.post("/api/musicAddToPlaylist", requireSelf, async(req,res)=>{

try{

const {playlistId,videoId}=req.body

if(!playlistId || !videoId){
return res.status(400).json({error:"Playlist ID and video ID are required"})
}

const ref=db.collection("musicPlaylists").doc(playlistId)
const doc=await ref.get()

if(!doc.exists){
return res.status(404).json({error:"Playlist not found"})
}

if(doc.data().userId!==req.uid){
return res.status(403).json({error:"not your playlist"})
}

const videoIds=doc.data().videoIds||[]

if(!videoIds.includes(videoId)){
videoIds.push(videoId)
await ref.update({videoIds})
}

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not add video to playlist"})

}

})

app.get("/api/musicPlaylistDetail", requireSelf, async(req,res)=>{

try{

const id=req.query.id

const doc=await db.collection("musicPlaylists").doc(id).get()

if(!doc.exists){
return res.status(404).json({error:"Playlist not found"})
}

const data=doc.data()
if(data.userId!==req.uid){
return res.status(403).json({error:"not your playlist"})
}
const videoIds=data.videoIds||[]

const videos=[]

for(const vid of videoIds){

const vDoc=await db.collection("musicVideos").doc(vid).get()

if(vDoc.exists){
const d=vDoc.data()
videos.push({id:vDoc.id,title:d.title,artist:d.artist,genre:d.genre,youtubeId:d.youtubeId,thumbnailUrl:d.thumbnailUrl||null,views:d.views||0})
}

}

res.json({id:doc.id,name:data.name,videos})

}catch(err){

console.error(err);

res.status(500).json({error:"could not load playlist"})

}

})

/* ===== SayBon Music: listening history, liked list, playlist management ===== */

app.post("/api/musicHistoryAdd", requireSelf, async(req,res)=>{
try{
const {userId,videoId,genre,artist,at,pct}=req.body
if(!userId || !videoId || !at){
return res.status(400).json({error:"userId, videoId and at are required"})
}
await db.collection("musicHistory").doc(userId+"_"+videoId+"_"+Number(at)).set({
userId,videoId,genre:genre||"",artist:artist||"",at:Number(at),pct:Math.min(100,Math.max(0,Number(pct)||0))
},{merge:true})
res.json({success:true})
}catch(err){
console.error(err);
res.status(500).json({error:"could not save history"})
}
})

app.get("/api/musicHistory", requireSelf, async(req,res)=>{
try{
const userId=req.query.userId
if(!userId){
return res.status(400).json({error:"User ID is required"})
}
const snapshot=await db.collection("musicHistory").where("userId","==",userId).get()
const rows=[]
snapshot.forEach(doc=>{
const d=doc.data()
rows.push({videoId:d.videoId,genre:d.genre||"",artist:d.artist||"",at:d.at,pct:d.pct||0})
})
rows.sort((a,b)=>a.at-b.at)
res.json(rows.slice(-400))
}catch(err){
console.error(err);
res.status(500).json({error:"could not load history"})
}
})

app.get("/api/musicLiked", requireSelf, async(req,res)=>{
try{
const userId=req.query.userId
if(!userId){
return res.status(400).json({error:"User ID is required"})
}
const snapshot=await db.collection("musicReactions").where("userId","==",userId).get()
const ids=[]
snapshot.forEach(doc=>{ids.push(doc.data().videoId)})
res.json(ids)
}catch(err){
console.error(err);
res.status(500).json({error:"could not load liked videos"})
}
})

app.post("/api/musicRemoveFromPlaylist", requireSelf, async(req,res)=>{
try{
const {playlistId,videoId,userId}=req.body
if(!playlistId || !videoId || !userId){
return res.status(400).json({error:"Playlist ID, video ID and user ID are required"})
}
const ref=db.collection("musicPlaylists").doc(playlistId)
const doc=await ref.get()
if(!doc.exists || doc.data().userId!==userId){
return res.status(404).json({error:"Playlist not found"})
}
const videoIds=(doc.data().videoIds||[]).filter(v=>v!==videoId)
await ref.update({videoIds})
res.json({success:true})
}catch(err){
console.error(err);
res.status(500).json({error:"could not remove video"})
}
})

app.post("/api/musicDeletePlaylist", requireSelf, async(req,res)=>{
try{
const {playlistId,userId}=req.body
if(!playlistId || !userId){
return res.status(400).json({error:"Playlist ID and user ID are required"})
}
const ref=db.collection("musicPlaylists").doc(playlistId)
const doc=await ref.get()
if(!doc.exists || doc.data().userId!==userId){
return res.status(404).json({error:"Playlist not found"})
}
await ref.delete()
res.json({success:true})
}catch(err){
console.error(err);
res.status(500).json({error:"could not delete playlist"})
}
})

app.post("/api/musicRenamePlaylist", requireSelf, async(req,res)=>{
try{
const {playlistId,userId,name}=req.body
if(!playlistId || !userId || !name || !name.trim()){
return res.status(400).json({error:"Playlist ID, user ID and name are required"})
}
const ref=db.collection("musicPlaylists").doc(playlistId)
const doc=await ref.get()
if(!doc.exists || doc.data().userId!==userId){
return res.status(404).json({error:"Playlist not found"})
}
await ref.update({name:name.trim()})
res.json({success:true})
}catch(err){
console.error(err);
res.status(500).json({error:"could not rename playlist"})
}
})

app.post("/api/adminAddMusicVideo", requireAdminAuth, async(req,res)=>{

try{

const {title,artist,genre,audience,youtubeId,fileUrl,thumbnailUrl,description}=req.body
const targetAudience=audience==="kids"?"kids":"adult"

if(!title || !genre || (!youtubeId && !fileUrl)){
return res.status(400).json({error:"Title, genre, and either a YouTube ID or an uploaded file are required"})
}

const ref=await db.collection("musicVideos").add({

title,
artist:artist||"",
genre,
audience:targetAudience,
youtubeId:youtubeId||null,
fileUrl:fileUrl||null,
thumbnailUrl:thumbnailUrl||null,
description:description||"",
views:0,
likeCount:0,
createdAt:new Date()

})

res.json({success:true,id:ref.id})

}catch(err){

console.error(err);

res.status(500).json({error:"could not add video"})

}

})

app.post("/api/adminDeleteMusicVideo", requireAdminAuth, async(req,res)=>{

try{

const {videoId}=req.body

if(!videoId){
return res.status(400).json({error:"Video ID is required"})
}

await db.collection("musicVideos").doc(videoId).delete()

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not delete video"})

}

})

// ================================================================
// CHAT MODERATION SYSTEM
// ================================================================

const CHAT_BANNED_TERMS = [
"fuck","shit","bitch","asshole","cunt","nigger","nigga","faggot","retard",
"kill yourself","kys"
]

const CHAT_VIOLATION_BLOCK_THRESHOLD = 3

function checkChatContent(text){

const lower = (text||"").toLowerCase()

for(const term of CHAT_BANNED_TERMS){
if(lower.includes(term)){
return {allowed:false, matchedTerm:term}
}
}

return {allowed:true, matchedTerm:null}

}

app.post("/api/chatCheckContent", (req,res)=>{

try{

const {text}=req.body

if(typeof text !== "string"){
return res.status(400).json({error:"Text is required"})
}

const result = checkChatContent(text)

res.json(result)

}catch(err){

console.error(err);

res.status(500).json({error:"could not check content"})

}

})

app.get("/api/chatUserStatus", async(req,res)=>{

try{

const uid=req.query.uid

if(!uid){
return res.status(400).json({error:"UID is required"})
}

const docSnap = await db.collection("chatUserStatus").doc(uid).get()

if(!docSnap.exists){
return res.json({blocked:false, flagged:false, violationCount:0})
}

const d = docSnap.data()

res.json({
blocked: d.blocked||false,
flagged: d.flagged||false,
violationCount: d.violationCount||0
})

}catch(err){

console.error(err);

res.status(500).json({error:"could not get user status"})

}

})

app.post("/api/chatRecordViolation", rateLimit("crv",30,600000), requireUser, async(req,res)=>{

try{

const {displayName,roomId,messageText,matchedTerm}=req.body
const uid=req.uid

if(!uid || !roomId){
return res.status(400).json({error:"UID and room are required"})
}

await db.collection("chatViolations").add({
uid,
displayName: displayName||"Unknown",
roomId,
messageText: messageText||"",
matchedTerm: matchedTerm||"",
createdAt: new Date()
})

const statusRef = db.collection("chatUserStatus").doc(uid)
const statusSnap = await statusRef.get()

const currentCount = statusSnap.exists ? (statusSnap.data().violationCount||0) : 0
const newCount = currentCount + 1
const shouldBlock = newCount >= CHAT_VIOLATION_BLOCK_THRESHOLD

await statusRef.set({
uid,
displayName: displayName||"Unknown",
violationCount: newCount,
blocked: shouldBlock,
lastViolationAt: new Date()
}, {merge:true})

res.json({violationCount:newCount, blocked:shouldBlock})

}catch(err){

console.error(err);

res.status(500).json({error:"could not record violation"})

}

})

app.get("/api/adminChatUsers", requireAdminAuth, async(req,res)=>{

try{

const snapshot = await db.collection("chatUserStatus").get()

const users = []

snapshot.forEach(doc=>{
const d = doc.data()
users.push({
uid: doc.id,
displayName: d.displayName||"Unknown",
violationCount: d.violationCount||0,
blocked: d.blocked||false,
flagged: d.flagged||false
})
})

users.sort((a,b) => b.violationCount - a.violationCount)

res.json(users)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load users"})

}

})

app.post("/api/adminBlockUser", requireAdminAuth, async(req,res)=>{

try{

const {uid,displayName}=req.body

if(!uid){
return res.status(400).json({error:"UID is required"})
}

await db.collection("chatUserStatus").doc(uid).set({
uid, displayName: displayName||"Unknown", blocked:true
}, {merge:true})

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not block user"})

}

})

app.post("/api/adminUnblockUser", requireAdminAuth, async(req,res)=>{

try{

const {uid}=req.body

if(!uid){
return res.status(400).json({error:"UID is required"})
}

await db.collection("chatUserStatus").doc(uid).set({blocked:false}, {merge:true})

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not unblock user"})

}

})

app.post("/api/adminFlagUser", requireAdminAuth, async(req,res)=>{

try{

const {uid,displayName,flagged}=req.body

if(!uid){
return res.status(400).json({error:"UID is required"})
}

await db.collection("chatUserStatus").doc(uid).set({
uid, displayName: displayName||"Unknown", flagged: !!flagged
}, {merge:true})

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not update flag"})

}

})

app.get("/api/adminChatViolations", requireAdminAuth, async(req,res)=>{

try{

const snapshot = await db.collection("chatViolations").get()

const violations = []

snapshot.forEach(doc=>{
const d = doc.data()
violations.push({
id: doc.id,
uid: d.uid,
displayName: d.displayName,
roomId: d.roomId,
messageText: d.messageText,
matchedTerm: d.matchedTerm,
createdAt: d.createdAt
})
})

violations.sort((a,b) => {
const aT = a.createdAt && a.createdAt._seconds ? a.createdAt._seconds : 0
const bT = b.createdAt && b.createdAt._seconds ? b.createdAt._seconds : 0
return bT - aT
})

res.json(violations)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load violations"})

}

})

app.get("/api/adminChatCustomRooms", requireAdminAuth, async(req,res)=>{

try{

const snapshot = await db.collection("chatRooms").where("isCustom","==",true).get()

const rooms = []

snapshot.forEach(doc=>{
const d = doc.data()
rooms.push({
id: doc.id,
name: d.name,
createdBy: d.createdBy,
lastMessage: d.lastMessage||""
})
})

res.json(rooms)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load custom rooms"})

}

})

app.post("/api/adminDeleteChatRoom", requireAdminAuth, async(req,res)=>{

try{

const {roomId}=req.body

if(!roomId){
return res.status(400).json({error:"Room ID is required"})
}

await db.collection("chatRooms").doc(roomId).delete()

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not delete room"})

}

})

app.post("/api/adminUpdateMusicThumbnail", requireAdminAuth, async(req,res)=>{

try{

const {videoId,thumbnailUrl}=req.body

if(!videoId || !thumbnailUrl){
return res.status(400).json({error:"Video ID and thumbnail URL are required"})
}

await db.collection("musicVideos").doc(videoId).update({thumbnailUrl})

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not update thumbnail"})

}

})

// ================================================================
// AZURE SPEECH PRONUNCIATION ASSESSMENT
// Scores a recorded response against a reference text.
// Weighted per requirements: content accuracy matters most,
// but fluency and completeness are also factored in.
// ================================================================

app.post("/api/assessPronunciation", rateLimit("pron",150,60000), express.raw({type: () => true, limit: "10mb"}), async(req,res)=>{

try{

const referenceText = req.query.referenceText
const audioBuffer = req.body

if(!referenceText || !audioBuffer || !audioBuffer.length){

return res.status(400).json({error:"Reference text and audio are required"})

}

const pronunciationConfig = {

ReferenceText: referenceText,
GradingSystem: "HundredMark",
Granularity: "Phoneme",
PhonemeAlphabet: "IPA",
EnableMiscue: true

}

const pronunciationAssessmentHeader = Buffer.from(JSON.stringify(pronunciationConfig)).toString("base64")

const azureRegion = process.env.AZURE_SPEECH_REGION
const azureKey = process.env.AZURE_SPEECH_KEY

if(!azureRegion || !azureKey){

return res.status(500).json({error:"Azure Speech is not configured on the server yet"})

}

const azureUrl = "https://" + azureRegion + ".stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=fr-FR&format=detailed"

const azureRes = await fetch(azureUrl, {

method: "POST",
headers: {
"Ocp-Apim-Subscription-Key": azureKey,
"Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
"Accept": "application/json",
"Pronunciation-Assessment": pronunciationAssessmentHeader
},
body: audioBuffer

})

const azureText = await azureRes.text(); let azureData; try { azureData = JSON.parse(azureText) } catch(parseErr) { azureData = { rawText: azureText.slice(0,300) } }; if(!azureRes.ok){ console.error("Azure Speech HTTP", azureRes.status, azureText.slice(0,300)); return res.status(500).json({error:"Speech assessment failed (Azure " + azureRes.status + (azureText ? ": " + azureText.slice(0,120) : "") + ")", details: azureData}) }

if(!azureRes.ok){

console.error("Azure Speech error:", azureData)
return res.status(500).json({error:"Speech assessment failed", details: azureData})

}

const best = azureData.NBest && azureData.NBest[0]

if(!best){

return res.status(400).json({error:"Could not assess this recording. Please try again, speaking clearly.", raw: azureData})

}

const accuracyScore = best.AccuracyScore || 0
const fluencyScore = best.FluencyScore || 0
const completenessScore = best.CompletenessScore || 0

const rawScore = accuracyScore * 0.5 + completenessScore * 0.3 + fluencyScore * 0.2;
const finalScore = rawScore <= 0 ? 0 : Math.min(100, Math.round(100 * Math.pow(rawScore / 100, 0.75)));

const wordFeedback = (best.Words||[]).map(w => ({

word: w.Word,
accuracyScore: w.AccuracyScore != null ? w.AccuracyScore : null,
errorType: w.ErrorType || null

}))

res.json({

detail: (best.Words || []), /*detail-v1*/
recognizedText: best.Display || best.Lexical || "",
accuracyScore,
fluencyScore,
completenessScore,
finalScore,
words: wordFeedback,
_debugRawAzureResponse: azureData

})

}catch(err){

console.error(err);

res.status(500).json({error:"could not assess pronunciation: " + String(err && err.message ? err.message : err).slice(0,160)})

}

})

app.get("/api/adminMusicOverview", requireAdminAuth, async(req,res)=>{

try{

const videosSnapshot=await db.collection("musicVideos").get()

let totalViews=0
let totalLikes=0
let totalVideos=0

videosSnapshot.forEach(doc=>{
const d=doc.data()
totalVideos++
totalViews+=d.views||0
totalLikes+=d.likeCount||0
})

const commentsSnapshot=await db.collection("musicComments").get()
const totalComments=commentsSnapshot.size

const playlistsSnapshot=await db.collection("musicPlaylists").get()
const totalPlaylists=playlistsSnapshot.size

res.json({totalVideos,totalViews,totalLikes,totalComments,totalPlaylists})

}catch(err){

console.error(err);

res.status(500).json({error:"could not load music overview"})

}

})

// ================================================================
// TALKLETICS LOCATIONS (World Map)
// ================================================================

app.get("/api/locations", async(req,res)=>{

try{

const snapshot=await db.collection("talkleticsLocations").orderBy("order","asc").get()

let locations=[]

snapshot.forEach(doc=>{

locations.push({

id:doc.id,
...doc.data()

})

})

res.json(locations)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load locations"})

}

})

app.post("/api/adminAddLocation", requireAdminAuth, async(req,res)=>{

try{

const {name,imageUrl}=req.body

if(!name || !imageUrl){
return res.status(400).json({error:"Name and image are required"})
}

const existingSnapshot=await db.collection("talkleticsLocations").get()
const order=existingSnapshot.size+1
const unlocked=order===1

const ref=db.collection("talkleticsLocations").doc()

await ref.set({

name,
imageUrl,
order,
unlocked,
created:new Date()

})

res.json({id:ref.id,order,unlocked})

}catch(err){

console.error(err);

res.status(500).json({error:"could not add location"})

}

})

app.post("/api/adminDeleteLocation", requireAdminAuth, async(req,res)=>{

try{

const {locationId}=req.body

if(!locationId){
return res.status(400).json({error:"Location ID is required"})
}

await db.collection("talkleticsLocations").doc(locationId).delete()

const snapshot=await db.collection("talkleticsLocations").orderBy("order","asc").get()

const batch=db.batch()

let i=0

snapshot.forEach(doc=>{

i++

batch.update(doc.ref,{

order:i,
unlocked:i===1

})

})

await batch.commit()

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not delete location"})

}

})

app.post("/api/adminMoveLocation", requireAdminAuth, async(req,res)=>{

try{

const {locationId,direction}=req.body

if(!locationId || (direction!=="up" && direction!=="down")){
return res.status(400).json({error:"Location ID and a valid direction are required"})
}

const snapshot=await db.collection("talkleticsLocations").orderBy("order","asc").get()

let docs=[]

snapshot.forEach(doc=>{

docs.push({

id:doc.id,
ref:doc.ref,
...doc.data()

})

})

const index=docs.findIndex(d=>d.id===locationId)

if(index===-1){
return res.status(404).json({error:"Location not found"})
}

const swapIndex=direction==="up" ? index-1 : index+1

if(swapIndex<0 || swapIndex>=docs.length){
return res.json({success:true})
}

const currentOrder=docs[index].order
const swapOrder=docs[swapIndex].order

const batch=db.batch()

batch.update(docs[index].ref,{

order:swapOrder,
unlocked:swapOrder===1

})

batch.update(docs[swapIndex].ref,{

order:currentOrder,
unlocked:currentOrder===1

})

await batch.commit()

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not reorder location"})

}

})

// ================================================================
// TALKLETICS ASSETS (general media: video, audio, images)
// ================================================================

app.get("/api/assets", async(req,res)=>{

try{

const snapshot=await db.collection("talkleticsAssets").orderBy("created","desc").get()

let assets=[]

snapshot.forEach(doc=>{

assets.push({

id:doc.id,
...doc.data()

})

})

res.json(assets)

}catch(err){

console.error(err);

res.status(500).json({error:"could not load assets"})

}

})

app.post("/api/adminAddAsset", requireAdminAuth, async(req,res)=>{

try{

const {name,type,url}=req.body

if(!name || !type || !url){
return res.status(400).json({error:"Name, type, and URL are required"})
}

const ref=db.collection("talkleticsAssets").doc()

await ref.set({

name,
type,
url,
created:new Date()

})

res.json({id:ref.id})

}catch(err){

console.error(err);

res.status(500).json({error:"could not add asset"})

}

})

app.post("/api/adminDeleteAsset", requireAdminAuth, async(req,res)=>{

try{

const {assetId}=req.body

if(!assetId){
return res.status(400).json({error:"Asset ID is required"})
}

await db.collection("talkleticsAssets").doc(assetId).delete()

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not delete asset"})

}

})

app.post("/api/adminRenameAsset", requireAdminAuth, async(req,res)=>{

try{

const {assetId,newName}=req.body

if(!assetId || !newName){
return res.status(400).json({error:"Asset ID and new name are required"})
}

await db.collection("talkleticsAssets").doc(assetId).update({name:newName})

res.json({success:true})

}catch(err){

console.error(err);

res.status(500).json({error:"could not rename asset"})

}

})

// ================================================================
// DELF AI GRADING (Writing / Speaking, scored against DELF rubric)
// ================================================================

app.post("/api/gradeDelfResponse", rateLimit("gdr",15,600000), express.json(), async(req,res)=>{

try{

const {skill, level, prompt, response} = req.body

if(!skill || !level || !prompt || !response){
return res.status(400).json({error:"skill, level, prompt, and response are all required"})
}

if(skill !== "writing" && skill !== "speaking"){
return res.status(400).json({error:"skill must be either writing or speaking"})
}

const azureEndpoint = process.env.AZURE_OPENAI_ENDPOINT
const azureKey = process.env.AZURE_OPENAI_KEY
const azureDeployment = process.env.AZURE_OPENAI_DEPLOYMENT

if(!azureEndpoint || !azureKey || !azureDeployment){
return res.status(500).json({error:"Azure OpenAI is not configured on the server yet"})
}

const systemPrompt =
"You are an official DELF examiner grading French language exam responses. " +
"You grade strictly according to real DELF assessment criteria for the " + skill + " section at level " + level + ". " +
"Score out of 25, matching the real DELF's per-skill scoring. " +
"Respond ONLY with valid JSON in this exact shape, no markdown, no extra text: " +
'{"score": <number 0-25>, "strengths": "<2-3 sentences>", "improvements": "<2-3 sentences>", "corrected_example": "<one short corrected phrase from their response, or empty string if not applicable>"}'

const userPrompt =
"DELF Level: " + level + "\n" +
"Skill: " + skill + "\n" +
"Task prompt given to the candidate: " + prompt + "\n\n" +
"Candidate's response:\n" + response

const azureUrl = azureEndpoint.replace(/\/$/, "") +
"/openai/deployments/" + azureDeployment +
"/chat/completions?api-version=2024-08-01-preview"

const azureRes = await fetch(azureUrl, {

method: "POST",
headers: {
"Content-Type": "application/json",
"api-key": azureKey
},
body: JSON.stringify({
messages: [
{ role: "system", content: systemPrompt },
{ role: "user", content: userPrompt }
],
temperature: 0.3,
max_tokens: 500
})

})

const azureData = await azureRes.json()

if(!azureRes.ok){

console.error("Azure OpenAI error:", azureData)
return res.status(500).json({error:"Grading request failed", details: azureData})

}

const rawText = azureData.choices && azureData.choices[0] && azureData.choices[0].message
? azureData.choices[0].message.content
: null

if(!rawText){
return res.status(500).json({error:"No grading response received"})
}

let parsed

try{
parsed = JSON.parse(rawText)
}catch(parseErr){
console.error("Could not parse grading JSON:", rawText)
return res.status(500).json({error:"Could not parse grading result", raw: rawText})
}

res.json(parsed)

}catch(err){

console.error(err);

res.status(500).json({error:"could not grade DELF response"})

}

})

// ================================================================
// DELF PLACEMENT MEDIA ASSETS
// ================================================================

app.get("/api/delfAssets", async(req,res)=>{
try{
const snapshot = await db.collection("delfAssets").orderBy("created","desc").get();
const assets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
res.json(assets);
}catch(err){
console.error(err);
res.status(500).json({error:"could not fetch delf assets"});
}
});

app.post("/api/delfAdminAddAsset", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {name, type, url} = req.body;
if(!name || !type || !url){
return res.status(400).json({error:"name, type, and url are all required"});
}
const docRef = await db.collection("delfAssets").add({
name, type, url, created: admin.firestore.FieldValue.serverTimestamp()
});
res.json({id: docRef.id});
}catch(err){
console.error(err);
res.status(500).json({error:"could not add delf asset"});
}
});

app.post("/api/delfAdminDeleteAsset", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {assetId} = req.body;
if(!assetId){
return res.status(400).json({error:"assetId is required"});
}
await db.collection("delfAssets").doc(assetId).delete();
res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not delete delf asset"});
}
});

app.post("/api/delfAdminRenameAsset", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {assetId, newName} = req.body;
if(!assetId || !newName){
return res.status(400).json({error:"assetId and newName are both required"});
}
await db.collection("delfAssets").doc(assetId).update({name: newName});
res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not rename delf asset"});
}
});

// ================================================================
// LEVELS LESSON MEDIA (Part 1/2/3 content blocks)
// ================================================================

app.get("/api/levelAssets", async(req,res)=>{
try{
const {level, lesson} = req.query;
let ref = db.collection("levelAssets");
if(level) ref = ref.where("level","==",level);
if(lesson) ref = ref.where("lesson","==",parseInt(lesson));
const snapshot = await ref.get();
const assets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
assets.sort((a,b) => (a.part - b.part) || (a.name > b.name ? 1 : -1));
res.json(assets);
}catch(err){
console.error(err);
res.status(500).json({error:"could not fetch level assets"});
}
});

app.post("/api/levelAdminAddAsset", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {level, lesson, part, partTitle, transitionMode, type, name, url, imageUrl, content, recordPrompt, expectedText, size} = req.body;
if(!level || !lesson || !part || !type || !name){
return res.status(400).json({error:"level, lesson, part, type, and name are all required"});
}
const docRef = await db.collection("levelAssets").add({
level, lesson, part, type, name,
partTitle: partTitle || null,
transitionMode: transitionMode || "button",
url: url || null,
imageUrl: imageUrl || null,
content: content || null,
recordPrompt: recordPrompt || null,
expectedText: expectedText || null,
size: size || null,
created: admin.firestore.FieldValue.serverTimestamp()
});
res.json({id: docRef.id});
}catch(err){
console.error(err);
res.status(500).json({error:"could not add level asset"});
}
});

app.post("/api/levelAdminDeleteAsset", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {assetId} = req.body;
if(!assetId){
return res.status(400).json({error:"assetId is required"});
}
await db.collection("levelAssets").doc(assetId).delete();
res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not delete level asset"});
}
});

app.post("/api/levelAdminUpdateAsset", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {assetId, part, partTitle, transitionMode, type, url, imageUrl, content, recordPrompt, expectedText, size} = req.body;
if(!assetId){
return res.status(400).json({error:"assetId is required"});
}
const updateData = {};
if(part !== undefined) updateData.part = part;
if(partTitle !== undefined) updateData.partTitle = partTitle;
if(transitionMode !== undefined) updateData.transitionMode = transitionMode;
if(imageUrl !== undefined) updateData.imageUrl = imageUrl;
if(type !== undefined) updateData.type = type;
if(url !== undefined) updateData.url = url;
if(content !== undefined) updateData.content = content;
if(recordPrompt !== undefined) updateData.recordPrompt = recordPrompt;
if(expectedText !== undefined) updateData.expectedText = expectedText;
if(size !== undefined) updateData.size = size;
await db.collection("levelAssets").doc(assetId).update(updateData);
res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not update level asset"});
}
});

// ================================================================
// LEVELS PROGRESS TRACKING (sequential lesson unlock)
// ================================================================

app.get("/api/levelProgress", async(req,res)=>{
try{
const {uid, level} = req.query;
if(!uid || !level){
return res.status(400).json({error:"uid and level are required"});
}
const doc = await db.collection("levelProgress").doc(uid).get();
const data = doc.exists ? doc.data() : {};
const completedLessons = (data[level] && data[level].completedLessons) || [];
res.json({completedLessons});
}catch(err){
console.error(err);
res.status(500).json({error:"could not fetch progress"});
}
});

app.post("/api/levelProgressComplete", express.json(), async(req,res)=>{
try{
const {uid, level, lesson} = req.body;
if(!uid || !level || !lesson){
return res.status(400).json({error:"uid, level, and lesson are all required"});
}
const fieldPath = level + ".completedLessons";
await db.collection("levelProgress").doc(uid).set({
[level]: {
completedLessons: admin.firestore.FieldValue.arrayUnion(lesson)
}
}, { merge: true });
res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not save progress"});
}
});

// ================================================================
// BUSINESS ADMIN - FEEDBACK & ISSUES TRACKER
// ================================================================

app.get("/api/adminFeedbackList", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("adminFeedback").orderBy("created","desc").get();
const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
res.json(items);
}catch(err){
console.error(err);
res.status(500).json({error:"could not fetch feedback list"});
}
});

app.post("/api/adminFeedbackAdd", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {type, text} = req.body;
if(!type || !text){
return res.status(400).json({error:"type and text are required"});
}
const docRef = await db.collection("adminFeedback").add({
type, text, resolved:false, created: admin.firestore.FieldValue.serverTimestamp()
});
res.json({id: docRef.id});
}catch(err){
console.error(err);
res.status(500).json({error:"could not add feedback item"});
}
});

app.post("/api/adminFeedbackUpdate", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id, resolved} = req.body;
if(!id){
return res.status(400).json({error:"id is required"});
}
await db.collection("adminFeedback").doc(id).update({resolved: !!resolved});
res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not update feedback item"});
}
});

app.post("/api/adminFeedbackDelete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id){
return res.status(400).json({error:"id is required"});
}
await db.collection("adminFeedback").doc(id).delete();
res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not delete feedback item"});
}
});

// ================================================================
// BUSINESS FINANCIALS - Income, Expenses, Founder Draw, Reports
// ================================================================

app.get("/api/financeIncomeList", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("financeIncome").orderBy("date","desc").get();
res.json(await Promise.all(snapshot.docs.map(async doc => { const d = doc.data(); return { id: doc.id, ...d, usd: await entryUsd(d) }; })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch income"}); }
});

app.post("/api/financeIncomeAdd", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {date, amount, currency, method, category, note, receiptUrl} = req.body;
if(!date || amount === undefined){ return res.status(400).json({error:"date and amount are required"}); }
const docRef = await db.collection("financeIncome").add({date, amount, currency, usdValue:(await usdValueOf(amount, currency)), method, category, note: note||"", receiptUrl: receiptUrl||null, created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add income"}); }
});

app.post("/api/financeIncomeDelete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("financeIncome").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete income"}); }
});

app.get("/api/financeExpenseList", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("financeExpenses").orderBy("date","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch expenses"}); }
});

app.post("/api/financeExpenseAdd", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {date, amount, currency, method, category, note, receiptUrl} = req.body;
if(!date || amount === undefined){ return res.status(400).json({error:"date and amount are required"}); }
const docRef = await db.collection("financeExpenses").add({date, amount, currency, usdValue:(await usdValueOf(amount, currency)), method, category, note: note||"", receiptUrl: receiptUrl||null, created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add expense"}); }
});

app.post("/api/financeExpenseDelete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("financeExpenses").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete expense"}); }
});

async function computeProfitUSD(){
const [incomeSnap, expenseSnap] = await Promise.all([
db.collection("financeIncome").get(),
db.collection("financeExpenses").get()
]);
let totalIncome = 0, totalExpenses = 0;
for(const doc of incomeSnap.docs){ totalIncome += await entryUsd(doc.data()); }
for(const doc of expenseSnap.docs){ totalExpenses += await entryUsd(doc.data()); }
return { totalIncome, totalExpenses, profit: totalIncome - totalExpenses };
}

app.get("/api/financeFounderSummary", requireAdminAuth, async(req,res)=>{
try{
const {profit} = await computeProfitUSD();
const settingsDoc = await db.collection("financeSettings").doc("founder").get();
const percent = settingsDoc.exists ? (settingsDoc.data().percent || 20) : 20;
const available = (profit * percent) / 100;

const drawsSnap = await db.collection("financeFounderDraws").orderBy("date","desc").get();
const draws = drawsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
let taken = 0;
for(const d of draws){ taken += await entryUsd(d); }

res.json({ profit, percent, available, taken, draws });
}catch(err){ console.error(err); res.status(500).json({error:"could not compute founder summary"}); }
});

app.post("/api/financeFounderSetPercent", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {percent} = req.body;
if(percent === undefined) return res.status(400).json({error:"percent required"});
await db.collection("financeSettings").doc("founder").set({percent}, {merge:true});
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not save percent"}); }
});

app.post("/api/financeFounderDrawAdd", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {date, amount, currency, note} = req.body;
if(!date || amount === undefined) return res.status(400).json({error:"date and amount required"});
const docRef = await db.collection("financeFounderDraws").add({date, amount, currency, note: note||"", created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add draw"}); }
});

app.post("/api/financeFounderDrawDelete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("financeFounderDraws").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete draw"}); }
});

app.get("/api/financeReportsSummary", requireAdminAuth, async(req,res)=>{
try{
const {totalIncome, totalExpenses, profit} = await computeProfitUSD();
const drawsSnap = await db.collection("financeFounderDraws").get();
let totalDraws = 0;
for(const doc of drawsSnap.docs){ totalDraws += await entryUsd(doc.data()); }

const expenseSnap = await db.collection("financeExpenses").get();
const byCategory = {};
for(const doc of expenseSnap.docs){
const d = doc.data();
byCategory[d.category] = (byCategory[d.category] || 0) + (await entryUsd(d));
}

res.json({ totalIncome, totalExpenses, netProfit: profit, totalDraws, byCategory });
}catch(err){ console.error(err); res.status(500).json({error:"could not build report"}); }
});

// ================================================================
// AUTOMATIC INCOME LOGGING FROM REAL PAYMENTS
// Idempotent via sourceRef check - re-visiting a success page
// never double-logs.
// ================================================================

// ---- money in two currencies: value of any entry in US dollars ----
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

// ---- alert email: tells the owner at once when a new payment is recorded (never blocks or breaks the payment) ----
async function newPaymentAlert(amount, currency, category, note, method){
  try{
    const cur = String(currency || "USD").toUpperCase(), a = Number(amount) || 0, usd = await usdValueOf(a, cur);
    const main = cur === "USD" ? "$" + a.toFixed(2) : cur + " " + a.toFixed(2);
    const approx = (cur !== "USD" && usd !== null) ? " (about $" + usd.toFixed(2) + ")" : "";
    const r = await require("./mailer.js")({ to: "saybon.fr@gmail.com", subject: "New payment: " + main + " - " + (category || "Payment"),
      text: "A new payment just came in.\n\nAmount: " + main + approx + "\nWhat for: " + (category || "-") + "\nPaid by: " + (method || "-") + "\nDetails: " + (note || "-") + "\nTime (Ghana): " + new Date().toISOString().replace("T", " ").slice(0, 16) + "\n\nSee it in your control room: https://saybonapp.com/features/admin/financials/income/\n" });
    if(!r.ok) console.error("payment alert email failed:", r.why);
  }catch(e){ console.error("payment alert failed:", e && e.message); }
}

async function logAutoIncomeOnce(sourceRef, amount, currency, category, note, method){
try{
const existing = await db.collection("financeIncome").where("sourceRef","==",sourceRef).limit(1).get();
if(!existing.empty) return { alreadyLogged:true };

await db.collection("financeIncome").add({
date: new Date().toISOString().slice(0,10),
amount, currency, usdValue:(await usdValueOf(amount, currency)), method:(method || "Stripe"), category, note,
sourceRef, receiptUrl:null,
created: admin.firestore.FieldValue.serverTimestamp()
});
try{ newPaymentAlert(amount, currency, category, note, method); }catch(e){}
return { alreadyLogged:false };
}catch(err){
console.error("logAutoIncomeOnce failed:", err);
return { error:true };
}
}

app.get("/api/verifyDonationSession", async(req,res)=>{
try{
const sessionId = req.query.session_id;
if(!sessionId) return res.status(400).json({error:"session_id required"});

const session = await stripe.checkout.sessions.retrieve(sessionId);

if(session.payment_status === "paid"){
await logAutoIncomeOnce(
((session.mode === "subscription" && session.invoice) ? "stripe_invoice_" + (typeof session.invoice === "string" ? session.invoice : session.invoice.id) : "stripe_donation_" + session.id),
(session.amount_total || 0) / 100,
(session.currency || "usd").toUpperCase(),
"Donation",
"Auto-logged Stripe donation from " + (session.customer_email || "unknown")
);
res.json({verified:true});
}else{
res.json({verified:false});
}
}catch(err){
console.error(err);
res.status(500).json({error:"could not verify donation session"});
}
});

app.post("/api/verifyPaystackDonation", express.json(), async(req,res)=>{
try{
const {reference} = req.body;
if(!reference) return res.status(400).json({error:"reference required"});

const secretKey = process.env.PAYSTACK_SECRET_KEY;
if(!secretKey){
console.error("PAYSTACK_SECRET_KEY not set");
return res.status(500).json({error:"server not configured for Paystack verification"});
}

const paystackData = await new Promise((resolve, reject) => {
const options = {
hostname: "api.paystack.co",
path: "/transaction/verify/" + encodeURIComponent(reference),
method: "GET",
headers: { Authorization: "Bearer " + secretKey }
};
const request = https.request(options, (response) => {
let body = "";
response.on("data", (chunk) => { body += chunk; });
response.on("end", () => {
try{ resolve(JSON.parse(body)); }
catch(e){ reject(e); }
});
});
request.on("error", reject);
request.end();
});

if(paystackData.status && paystackData.data && paystackData.data.status === "success"){
const amountInMainUnit = paystackData.data.amount / 100;
const currency = paystackData.data.currency || "GHS";

await logAutoIncomeOnce(
"paystack_donation_" + reference,
amountInMainUnit,
currency,
"Donation",
"Auto-logged Paystack donation from " + (paystackData.data.customer ? paystackData.data.customer.email : "unknown"),
"Paystack"
);
res.json({verified:true});
}else{
res.json({verified:false});
}
}catch(err){
console.error(err);
res.status(500).json({error:"could not verify Paystack donation"});
}
});

// ================================================================
// COMPANY ASSETS - Domains, IP, Tools
// ================================================================

app.get("/api/assetDomainsList", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("assetDomains").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch domains"}); }
});
app.post("/api/assetDomainsAdd", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {name, registrar, cost, renewalDate} = req.body;
if(!name) return res.status(400).json({error:"name required"});
const docRef = await db.collection("assetDomains").add({name, registrar: registrar||"", cost: cost||0, renewalDate: renewalDate||"", created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add domain"}); }
});
app.post("/api/assetDomainsDelete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("assetDomains").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete domain"}); }
});

app.get("/api/assetIpList", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("assetIp").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch IP records"}); }
});
app.post("/api/assetIpAdd", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {name, type, status, filingDate} = req.body;
if(!name) return res.status(400).json({error:"name required"});
const docRef = await db.collection("assetIp").add({name, type: type||"Other", status: status||"Not Filed", filingDate: filingDate||"", created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add IP record"}); }
});
app.post("/api/assetIpDelete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("assetIp").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete IP record"}); }
});

app.get("/api/assetToolsList", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("assetTools").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch tools"}); }
});
app.post("/api/assetToolsAdd", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {name, cost, category, owner} = req.body;
if(!name) return res.status(400).json({error:"name required"});
const docRef = await db.collection("assetTools").add({name, cost: cost||0, category: category||"Other", owner: owner||"", created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add tool"}); }
});
app.post("/api/assetToolsDelete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("assetTools").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete tool"}); }
});

// ================================================================
// DOCUMENTS - Business Plan, Contracts, NDA Records, Receipts
// ================================================================

app.get("/api/docBusinessPlan" + "List", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("docBusinessPlan").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch docBusinessPlan"}); }
});
app.post("/api/docBusinessPlan" + "Add", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {title, meta, fileUrl} = req.body;
if(!title) return res.status(400).json({error:"title required"});
const docRef = await db.collection("docBusinessPlan").add({title, meta: meta||"", fileUrl: fileUrl||null, created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add to docBusinessPlan"}); }
});
app.post("/api/docBusinessPlan" + "Delete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("docBusinessPlan").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete from docBusinessPlan"}); }
});

app.get("/api/docContracts" + "List", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("docContracts").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch docContracts"}); }
});
app.post("/api/docContracts" + "Add", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {title, meta, fileUrl} = req.body;
if(!title) return res.status(400).json({error:"title required"});
const docRef = await db.collection("docContracts").add({title, meta: meta||"", fileUrl: fileUrl||null, created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add to docContracts"}); }
});
app.post("/api/docContracts" + "Delete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("docContracts").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete from docContracts"}); }
});

app.get("/api/docNda" + "List", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("docNda").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch docNda"}); }
});
app.post("/api/docNda" + "Add", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {title, meta, fileUrl} = req.body;
if(!title) return res.status(400).json({error:"title required"});
const docRef = await db.collection("docNda").add({title, meta: meta||"", fileUrl: fileUrl||null, created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add to docNda"}); }
});
app.post("/api/docNda" + "Delete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("docNda").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete from docNda"}); }
});

app.get("/api/docReceipts" + "List", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("docReceipts").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch docReceipts"}); }
});
app.post("/api/docReceipts" + "Add", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {title, meta, fileUrl} = req.body;
if(!title) return res.status(400).json({error:"title required"});
const docRef = await db.collection("docReceipts").add({title, meta: meta||"", fileUrl: fileUrl||null, created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add to docReceipts"}); }
});
app.post("/api/docReceipts" + "Delete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("docReceipts").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete from docReceipts"}); }
});

// ================================================================
// INVESTORS - Cap Table, Terms
// ================================================================

app.get("/api/capTableList", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("capTable").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch cap table"}); }
});
app.post("/api/capTableAdd", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {name, percent, date, notes} = req.body;
if(!name || percent === undefined) return res.status(400).json({error:"name and percent required"});
const docRef = await db.collection("capTable").add({name, percent, date: date||"", notes: notes||"", created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add cap table entry"}); }
});
app.post("/api/capTableDelete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("capTable").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete cap table entry"}); }
});

app.get("/api/investorTermsList", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("investorTerms").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch terms"}); }
});
app.post("/api/investorTermsAdd", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {title, details, date} = req.body;
if(!title) return res.status(400).json({error:"title required"});
const docRef = await db.collection("investorTerms").add({title, details: details||"", date: date||"", created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add term"}); }
});
app.post("/api/investorTermsDelete", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("investorTerms").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not delete term"}); }
});

// ================================================================
// SETTINGS - Access Control, Feature Locks
// ================================================================

app.get("/api/accessControlList", requireAdminAuth, async(req,res)=>{
try{
const snapshot = await db.collection("accessControl").orderBy("created","desc").get();
res.json(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
}catch(err){ console.error(err); res.status(500).json({error:"could not fetch admin list"}); }
});
app.post("/api/accessControlAdd", express.json(), requireAdminAuth, async(req,res)=>{
try{
const {email} = req.body;
if(!email) return res.status(400).json({error:"email required"});
const docRef = await db.collection("accessControl").add({email: email.toLowerCase(), created: admin.firestore.FieldValue.serverTimestamp()});
res.json({id: docRef.id});
}catch(err){ console.error(err); res.status(500).json({error:"could not add admin"}); }
});
app.post("/api/accessControlRemove", express.json(), requireAdminAuth, async(req,res)=>{
try{
const {id} = req.body;
if(!id) return res.status(400).json({error:"id required"});
await db.collection("accessControl").doc(id).delete();
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not remove admin"}); }
});
app.get("/api/accessControlCheck", rateLimit("acc",60,600000), async(req,res)=>{
try{
const email = (req.query.email || "").toLowerCase();
if(!email) return res.json({authorized:false});
const snapshot = await db.collection("accessControl").where("email","==",email).limit(1).get();
res.json({authorized: !snapshot.empty});
}catch(err){
console.error(err);
res.status(500).json({authorized:false});
}
});

app.get("/api/featureLocksGet", async(req,res)=>{
try{
const doc = await db.collection("appSettings").doc("featureLocks").get();
res.json(doc.exists ? doc.data() : {});
}catch(err){ console.error(err); res.status(500).json({}); }
});
app.post("/api/featureLocksSet", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {name, enabled} = req.body;
if(!name) return res.status(400).json({error:"name required"});
await db.collection("appSettings").doc("featureLocks").set({ [name]: enabled }, {merge:true});
res.json({success:true});
}catch(err){ console.error(err); res.status(500).json({error:"could not save feature lock"}); }
});

app.get("/api/getDelfPrice", async(req,res)=>{
try{
const exam = req.query.exam;
const currency = (req.query.currency || "usd").toLowerCase();
const priceCents = DELF_PRICES_CENTS[exam];
if(!priceCents){
return res.status(404).json({error:"unknown exam"});
}

if(currency === "ghs"){
const rate = await getUsdToGhsRate();
const ghsAmount = Math.round((priceCents / 100) * rate);
return res.json({
exam,
examLabel: DELF_LABELS[exam],
currency: "GHS",
priceMainUnit: ghsAmount,
priceDisplay: "GHÃ¢â€šÂµ" + ghsAmount
});
}

res.json({
exam,
examLabel: DELF_LABELS[exam],
currency: "USD",
priceCents,
priceDisplay: "$" + (priceCents / 100).toFixed(0)
});
}catch(err){
console.error(err);
res.status(500).json({error:"could not fetch price"});
}
});

// ================================================================
// LIVE USD -> GHS EXCHANGE RATE (short cache, safe fallback)
// ================================================================

let _ghsRateCache = { rate: null, fetchedAt: 0 };
const GHS_RATE_CACHE_MS = 60 * 60 * 1000; // 1 hour
const GHS_RATE_FALLBACK = 15.5; // used only if the live lookup fails

async function getUsdToGhsRate(){
const now = Date.now();
if(_ghsRateCache.rate && (now - _ghsRateCache.fetchedAt) < GHS_RATE_CACHE_MS){
return _ghsRateCache.rate;
}
try{
const data = await new Promise((resolve, reject) => {
https.get("https://open.er-api.com/v6/latest/USD", (response) => {
let body = "";
response.on("data", (chunk) => { body += chunk; });
response.on("end", () => {
try{ resolve(JSON.parse(body)); }
catch(e){ reject(e); }
});
});
}).catch(err => { throw err; });

const rate = data && data.rates && data.rates.GHS;
if(rate){
_ghsRateCache = { rate, fetchedAt: now };
return rate;
}
throw new Error("no GHS rate in response");
}catch(err){
console.error("Live GHS rate lookup failed, using fallback:", err.message);
return GHS_RATE_FALLBACK;
}
}

app.post("/api/verifyPaystackDelf", express.json(), async(req,res)=>{ return res.status(410).json({error:"retired - use /api/delf/verify"});
try{
const {reference, exam, uid} = req.body;
if(!reference || !exam || !uid) return res.status(400).json({error:"reference, exam, and uid are required"});

const secretKey = process.env.PAYSTACK_SECRET_KEY;
if(!secretKey){
console.error("PAYSTACK_SECRET_KEY not set");
return res.status(500).json({error:"server not configured for Paystack verification"});
}

const paystackData = await new Promise((resolve, reject) => {
const options = {
hostname: "api.paystack.co",
path: "/transaction/verify/" + encodeURIComponent(reference),
method: "GET",
headers: { Authorization: "Bearer " + secretKey }
};
const request = https.request(options, (response) => {
let body = "";
response.on("data", (chunk) => { body += chunk; });
response.on("end", () => {
try{ resolve(JSON.parse(body)); }
catch(e){ reject(e); }
});
});
request.on("error", reject);
request.end();
});

if(paystackData.status && paystackData.data && paystackData.data.status === "success"){
await db.collection("delfAccess").doc(uid).set({
[exam]: { granted:true, sessionId: "paystack_" + reference, purchasedAt: admin.firestore.FieldValue.serverTimestamp() }
}, { merge:true });

const amountInMainUnit = paystackData.data.amount / 100;
const currency = paystackData.data.currency || "GHS";

await logAutoIncomeOnce(
"delf_paystack_" + reference,
amountInMainUnit,
currency,
"DELF Exam Prep",
"Auto-logged DELF Paystack payment for " + (DELF_LABELS[exam] || exam)
);

res.json({verified:true, examLabel: DELF_LABELS[exam] || exam, exam: exam});
}else{
res.json({verified:false});
}
}catch(err){
console.error(err);
res.status(500).json({error:"could not verify Paystack DELF payment"});
}
});

// ================================================================
// SHARED TRANSLATION JOB CONFIRMATION LOGIC
// Used by both Stripe (/api/session-job) and Paystack
// (/api/verifyPaystackTranslation) so a paid job ends up in
// exactly the same state regardless of payment method.
// ================================================================

async function confirmTranslationJobPaid(jobId, incomeSourceRef, amount, currency, skipIncome){
if(!skipIncome) await logAutoIncomeOnce(
incomeSourceRef,
amount,
currency,
"Translation Job",
"Auto-logged from translation job " + jobId
);

const jobDoc = await db.collection("translationJobs").doc(jobId).get();
const jobData = jobDoc.exists ? jobDoc.data() : {};
// already confirmed: a page reload or a webhook must never reopen a claimed job or redo the AI draft
if(jobData.paid === true) return;

let aiSegments = [];
let aiTranslationStatus = "skipped";

try{
aiSegments = await generateAiDraftSegments(
jobData.documentText || "",
jobData.sourceLanguage || "English",
jobData.targetLanguage || "French"
);
aiTranslationStatus = aiSegments.length ? "completed" : "empty_document";
}catch(aiErr){
console.error("AZURE TRANSLATION ERROR:", aiErr);
aiTranslationStatus = "failed";
}

await db.collection("translationJobs").doc(jobId).update({
status: "open",
paid: true,
aiSegments,
aiTranslationStatus
});
}

// Creates the job doc only, no Stripe session - used by the Paystack
// path, which needs a real jobId to exist before its popup launches.
app.post("/api/createTranslationJobForPaystack", rateLimit("ctjp",20,600000), async(req,res)=>{
try{
const {email,plan,wordCount,targetLanguage,sourceLanguage,clientFile,documentText,price,priceGhs,originalFileUrl,originalFileType}=req.body

if(!email || !priceGhs || priceGhs<=0){
return res.status(400).json({error:"invalid translation request"})
}

const rand=Math.random().toString(36).substring(2,6).toUpperCase()
const jobId="SB-"+Date.now()+"-"+rand

await db.collection("translationJobs").doc(jobId).set({
jobId,
email,
plan:plan||"standard",
wordCount:Number(wordCount)||0,
targetLanguage:targetLanguage||"",
sourceLanguage:sourceLanguage||"",
clientFile:clientFile||"Untitled document",
documentText:documentText||"",
price:serverFloorPrice(plan,wordCount,documentText,Number(price)||0),priceGhs:Number(priceGhs),originalFileUrl:originalFileUrl||"",originalFileType:originalFileType||"",
paid:false,
status:"awaiting_payment",
translator:null,
createdAt:new Date()
})

res.json({jobId})
}catch(err){
console.error(err);
res.status(500).json({error:"could not create translation job"})
}
});

// ---------------------------------------------------------------
// PAYMENT WEBHOOKS (translation): the payment provider tells us even when the buyer closes the tab.
//   Paystack: dashboard > Settings > API Keys & Webhooks > Webhook URL = https://saybonapp-server.onrender.com/api/paystackWebhook
//   Stripe:   Developers > Webhooks > endpoint .../api/stripeWebhook, event checkout.session.completed, secret in STRIPE_WEBHOOK_SECRET
// Both are idempotent (confirmTranslationJobPaid does nothing if the job is already paid).
// ---------------------------------------------------------------
app.post("/api/paystackWebhook", async(req,res)=>{
try{
const secretKey = process.env.PAYSTACK_SECRET_KEY;
if(!secretKey) return res.status(503).end();
if(!req.rawBody) return res.status(400).end();
const sig = String(req.headers["x-paystack-signature"] || "");
const want = require("crypto").createHmac("sha512", secretKey).update(req.rawBody).digest("hex");
if(!sig || sig.length !== want.length || !require("crypto").timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return res.status(401).end();
res.status(200).end();
const ev = req.body;
if(ev.event !== "charge.success" || !ev.data) return;
const _md = ev.data.metadata || {};
const _plan = (ev.data.plan && ev.data.plan.name) ? String(ev.data.plan.name) : "";
if(!_md.jobId && (_md.type === "monthly_donation" || /^SayBon Monthly Support/.test(_plan))){
await logAutoIncomeOnce("paystack_donation_" + ev.data.reference, (Number(ev.data.amount) || 0) / 100, String(ev.data.currency || "GHS").toUpperCase(), "Donation", "Auto-logged monthly Paystack donation from " + ((ev.data.customer && ev.data.customer.email) ? ev.data.customer.email : "unknown"), "Paystack");
return;
}
const jobId = ev.data.metadata && ev.data.metadata.jobId;
if(!jobId) return;
const reference = ev.data.reference;
const jobDoc = await db.collection("translationJobs").doc(String(jobId)).get();
const chk = await checkPaystackTranslationPayment(jobDoc, ev.data, reference, String(jobId));
if(!chk.ok){ console.warn("PAYSTACK WEBHOOK REJECTED", jobId, reference, chk.why); return; }
if(chk.already) return;
await confirmTranslationJobPaid(String(jobId), "translation_paystack_" + reference, Number(jobDoc.data().price) || 0, "USD");
}catch(e){ console.error("paystackWebhook", e); try{ res.headersSent || res.status(500).end(); }catch(x){} }
});

app.post("/api/stripeWebhook", async(req,res)=>{
try{
const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
if(!whSecret) return res.status(503).end();
let ev;
if(!req.rawBody) return res.status(400).end();
try{ ev = stripe.webhooks.constructEvent(req.rawBody, req.headers["stripe-signature"], whSecret); }
catch(e){ return res.status(400).send("bad signature"); }
res.status(200).json({received:true});
if(ev.type === "invoice.paid"){
const inv = ev.data.object;
const imd = (inv.subscription_details && inv.subscription_details.metadata) || ((inv.lines && inv.lines.data && inv.lines.data[0] && inv.lines.data[0].metadata) || {});
if(inv.subscription && (inv.amount_paid || 0) > 0 && imd.type === "monthly_donation"){
await logAutoIncomeOnce("stripe_invoice_" + inv.id, (inv.amount_paid || 0) / 100, String(inv.currency || "usd").toUpperCase(), "Donation", "Auto-logged monthly Stripe donation from " + (inv.customer_email || "unknown"), "Stripe");
}
return;
}
if(ev.type !== "checkout.session.completed") return;
const session = ev.data.object;
const jobId = session.metadata && session.metadata.jobId;
if(!jobId || session.payment_status !== "paid") return;
await confirmTranslationJobPaid(String(jobId), "translation_" + jobId, (session.amount_total || 0) / 100, String(session.currency || "usd").toUpperCase());
}catch(e){ console.error("stripeWebhook", e); try{ res.headersSent || res.status(500).end(); }catch(x){} }
});

app.post("/api/verifyPaystackTranslation", express.json(), async(req,res)=>{
try{
const {reference, jobId} = req.body;
if(!reference || !jobId) return res.status(400).json({error:"reference and jobId are required"});

const secretKey = process.env.PAYSTACK_SECRET_KEY;
if(!secretKey){
console.error("PAYSTACK_SECRET_KEY not set");
return res.status(500).json({error:"server not configured for Paystack verification"});
}

const paystackData = await new Promise((resolve, reject) => {
const options = {
hostname: "api.paystack.co",
path: "/transaction/verify/" + encodeURIComponent(reference),
method: "GET",
headers: { Authorization: "Bearer " + secretKey }
};
const request = https.request(options, (response) => {
let body = "";
response.on("data", (chunk) => { body += chunk; });
response.on("end", () => {
try{ resolve(JSON.parse(body)); }
catch(e){ reject(e); }
});
});
request.on("error", reject);
request.end();
});

if(paystackData.status && paystackData.data && paystackData.data.status === "success"){
const jobDocForIncome = await db.collection("translationJobs").doc(jobId).get();
const _chk = await checkPaystackTranslationPayment(jobDocForIncome, paystackData.data, reference, jobId);
if(!_chk.ok){ console.warn("PAYSTACK TRANSLATION REJECTED", jobId, reference, _chk.why); return res.json({verified:false}); }
if(_chk.already){ return res.json({verified:true, jobId}); }
const jobPriceUsd = jobDocForIncome.exists ? (Number(jobDocForIncome.data().price) || 0) : 0;

await confirmTranslationJobPaid(
jobId,
"translation_paystack_" + reference,
jobPriceUsd,
"USD"
);

res.json({verified:true, jobId});
}else{
res.json({verified:false});
}
}catch(err){
console.error(err);
res.status(500).json({error:"could not verify Paystack translation payment"});
}
});

// ================================================================
// TRANSLATOR PAYOUTS
// Ghana (bank or mobile money): automated via Paystack Transfers,
// requiring OTP approval sent to the SayBon account owner before
// the transfer actually executes.
// Everyone else: manual - SayBon wires directly, then confirms
// here so the balance record stays accurate.
// ================================================================

async function paystackRequest(method, path, body){
const secretKey = process.env.PAYSTACK_SECRET_KEY;
if(!secretKey) throw new Error("PAYSTACK_SECRET_KEY not set");

return new Promise((resolve, reject) => {
const payload = body ? JSON.stringify(body) : null;
const options = {
hostname: "api.paystack.co",
path: path,
method: method,
headers: {
Authorization: "Bearer " + secretKey,
"Content-Type": "application/json"
}
};
const request = https.request(options, (response) => {
let responseBody = "";
response.on("data", (chunk) => { responseBody += chunk; });
response.on("end", () => {
try{ resolve(JSON.parse(responseBody)); }
catch(e){ reject(e); }
});
});
request.on("error", reject);
if(payload) request.write(payload);
request.end();
});
}

// Lists translators who have cleared enough balance to be paid,
// along with their saved payment method and region.
app.get("/api/adminListPayoutCandidates", requireAdminAuth, async(req,res)=>{
try{
const paymentMethodsSnapshot = await db.collection("translatorPaymentMethods").get();
const candidates = [];

for(const doc of paymentMethodsSnapshot.docs){
const pm = doc.data();
const passkey = pm.passkey;

const payoutsSnapshot = await db.collection("payouts").where("translatorPasskey","==",passkey).get();
const now = Date.now();
let availableBalance = 0;

payoutsSnapshot.forEach(pDoc => {
const p = pDoc.data();
if(p.status === "paid") return;
const amount = Number(p.amountOwed || 0);
const createdMs = p.createdAt && p.createdAt.toDate ? p.createdAt.toDate().getTime() : now;
const daysElapsed = (now - createdMs) / (1000*60*60*24);
if(daysElapsed >= CLEARANCE_DAYS) availableBalance += amount;
});

if(availableBalance >= MIN_CASH_OUT){
const translatorSnap = await db.collection("translatorApplications").where("passkey","==",passkey).get();
const translatorName = translatorSnap.empty ? "Unknown" : (translatorSnap.docs[0].data().name || "Unknown");

candidates.push({
passkey,
name: translatorName,
availableBalance: Math.round(availableBalance*100)/100,
method: pm.method,
bankRegion: pm.bankRegion,
bankName: pm.bankName,
accountNumber: pm.accountNumber,
accountName: pm.accountName,
momoNetwork: pm.momoNetwork,
momoNumber: pm.momoNumber,
isGhanaAutomatable: (pm.bankRegion === "ghana" || !pm.bankRegion) && (pm.method === "bank" || pm.method === "momo")
});
}
}

res.json(candidates);
}catch(err){
console.error(err);
res.status(500).json({error:"could not load payout candidates"});
}
});

// Ghana Paystack automation - step 1: create recipient + initiate transfer
app.post("/api/adminInitiatePaystackPayout", express.json(), requireAdminAuth, async(req,res)=>{
try{
const {passkey, amount, method, bankCode, accountNumber, accountName, momoNetworkCode, momoNumber} = req.body;
if(!passkey || !amount) return res.status(400).json({error:"passkey and amount are required"});

let recipientBody;
if(method === "momo"){
recipientBody = {
type: "mobile_money",
name: accountName,
account_number: momoNumber,
bank_code: momoNetworkCode,
currency: "GHS"
};
} else {
recipientBody = {
type: "ghipss",
name: accountName,
account_number: accountNumber,
bank_code: bankCode,
currency: "GHS"
};
}

const recipientRes = await paystackRequest("POST", "/transferrecipient", recipientBody);
if(!recipientRes.status){
return res.status(400).json({error: recipientRes.message || "could not create Paystack recipient"});
}
const recipientCode = recipientRes.data.recipient_code;

const transferRes = await paystackRequest("POST", "/transfer", {
source: "balance",
amount: Math.round(amount * 100),
recipient: recipientCode,
reason: "SayBon translator payout"
});

if(!transferRes.status){
return res.status(400).json({error: transferRes.message || "could not initiate transfer"});
}

res.json({
transferCode: transferRes.data.transfer_code,
status: transferRes.data.status,
requiresOtp: transferRes.data.status === "otp"
});
}catch(err){
console.error(err);
res.status(500).json({error:"could not initiate Paystack payout"});
}
});

// Ghana Paystack automation - step 2: finalize with the OTP sent to the account owner
app.post("/api/adminFinalizePaystackPayout", express.json(), requireAdminAuth, async(req,res)=>{
try{
const {passkey, transferCode, otp} = req.body;
if(!passkey || !transferCode || !otp) return res.status(400).json({error:"passkey, transferCode, and otp are required"});

const finalizeRes = await paystackRequest("POST", "/transfer/finalize_transfer", {
transfer_code: transferCode,
otp: otp
});

if(!finalizeRes.status){
return res.status(400).json({error: finalizeRes.message || "could not finalize transfer"});
}

await markTranslatorPayoutsPaid(passkey);

res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not finalize Paystack payout"});
}
});

// Manual payout confirmation - for translators outside Ghana,
// where SayBon wires the money directly and confirms it here.
app.post("/api/adminMarkPayoutPaidManually", express.json(), requireAdminAuth, async(req,res)=>{
try{
const {passkey} = req.body;
if(!passkey) return res.status(400).json({error:"passkey is required"});

await markTranslatorPayoutsPaid(passkey);

res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not mark payout as paid"});
}
});

// Shared: marks every outstanding cleared payout record for a
// translator as paid, used by both the Paystack and manual paths.
async function markTranslatorPayoutsPaid(passkey){
const now = Date.now();
const payoutsSnapshot = await db.collection("payouts").where("translatorPasskey","==",passkey).get();

const batch = db.batch();
payoutsSnapshot.forEach(doc => {
const p = doc.data();
if(p.status === "paid") return;
const createdMs = p.createdAt && p.createdAt.toDate ? p.createdAt.toDate().getTime() : now;
const daysElapsed = (now - createdMs) / (1000*60*60*24);
if(daysElapsed >= CLEARANCE_DAYS){
batch.update(doc.ref, { status: "paid", paidAt: admin.firestore.FieldValue.serverTimestamp() });
}
});
await batch.commit();
}

app.get("/api/paystackBankList", async(req,res)=>{
try{
const data = await paystackRequest("GET", "/bank?currency=GHS&country=ghana", null);
if(!data.status){
return res.status(400).json({error: data.message || "could not fetch bank list"});
}
res.json(data.data.map(b => ({ name: b.name, code: b.code, type: b.type })));
}catch(err){
console.error(err);
res.status(500).json({error:"could not fetch Paystack bank list"});
}
});

app.get("/api/convertUsdToGhs", async(req,res)=>{
try{
const usdAmount = Number(req.query.amount);
if(!usdAmount || usdAmount <= 0) return res.status(400).json({error:"valid amount required"});
const rate = await getUsdToGhsRate();
const ghsAmount = Math.round(usdAmount * rate * 100) / 100;
res.json({ usdAmount, ghsAmount, rate });
}catch(err){
console.error(err);
res.status(500).json({error:"could not convert currency"});
}
});

app.get("/api/convertUsdToCurrency", async(req,res)=>{
try{
const usdAmount = Number(req.query.amount);
const targetCurrency = (req.query.currency || "GHS").toUpperCase();
if(!usdAmount || usdAmount <= 0) return res.status(400).json({error:"valid amount required"});

const data = await new Promise((resolve, reject) => {
https.get("https://open.er-api.com/v6/latest/USD", (response) => {
let body = "";
response.on("data", (chunk) => { body += chunk; });
response.on("end", () => {
try{ resolve(JSON.parse(body)); }
catch(e){ reject(e); }
});
});
}).catch(err => { throw err; });

const rate = data && data.rates && data.rates[targetCurrency];
if(!rate) return res.status(400).json({error:"unsupported currency"});

const convertedAmount = Math.round(usdAmount * rate * 100) / 100;
res.json({ usdAmount, currency: targetCurrency, convertedAmount, rate });
}catch(err){
console.error(err);
res.status(500).json({error:"could not convert currency"});
}
});

// One-off/manual correction utility - lets a job's price field
// be fixed directly, e.g. for jobs created before a pricing bug
// was fixed.
app.post("/api/adminUpdateJobPrice", requireAdminAuth, express.json(), async(req,res)=>{
try{
const {jobId, price} = req.body;
if(!jobId || price === undefined) return res.status(400).json({error:"jobId and price are required"});

await db.collection("translationJobs").doc(jobId).update({ price: Number(price) });
res.json({success:true});
}catch(err){
console.error(err);
res.status(500).json({error:"could not update job price"});
}
});











function computeTextSimilarity(textA, textB){ var wordsA = textA.toLowerCase().replace(/[^\w\s]/g,"").split(/\s+/).filter(Boolean); var wordsB = textB.toLowerCase().replace(/[^\w\s]/g,"").split(/\s+/).filter(Boolean); var setA = {}; wordsA.forEach(function(w){ setA[w]=true; }); var setB = {}; wordsB.forEach(function(w){ setB[w]=true; }); var intersection = 0; Object.keys(setA).forEach(function(w){ if(setB[w]) intersection++; }); var unionObj = {}; wordsA.concat(wordsB).forEach(function(w){ unionObj[w]=true; }); var unionSize = Object.keys(unionObj).length; if(unionSize === 0) return 0; return (intersection / unionSize) * 100; } function computeBehavioralScore(keystrokeCount, timeTakenSeconds, tabSwitches, pasteAttempts, wordCount){ var score = 100; if(pasteAttempts > 0){ score -= Math.min(pasteAttempts * 8, 40); } if(tabSwitches > 30){ score -= 10; } return Math.max(0, score); } async function scoreTranslationSubmission(submissionId){ var subDoc = await db.collection("jobSubmissions").doc(submissionId).get(); if(!subDoc.exists) return null; var sub = subDoc.data(); var jobDoc = await db.collection("translationJobs").doc(sub.jobId).get(); if(!jobDoc.exists) return null; var job = jobDoc.data(); var claudeGrade = { score: 0, feedback: "" }; try{ claudeGrade = await gradeTranslationWithClaude(job.documentText || "", sub.translation || "", job.sourceLanguage || "", job.targetLanguage || ""); }catch(gradeErr){ console.error("CLAUDE GRADING ERROR:", gradeErr); } var similarityScore = claudeGrade.score; var behavioralScore = computeBehavioralScore(sub.keystrokeCount||0, sub.timeTakenSeconds||0, sub.tabSwitches||0, sub.pasteAttempts||0, job.wordCount||0); var finalScore = Math.round((similarityScore * 0.85) + (behavioralScore * 0.15)); var passed = finalScore >= 85; await db.collection("jobSubmissions").doc(submissionId).update({ similarityScore: Math.round(similarityScore), claudeFeedback: claudeGrade.feedback, behavioralScore: Math.round(behavioralScore), finalScore: finalScore, passed: passed, scoredAt: admin.firestore.FieldValue.serverTimestamp() }); if(passed){ var jobRef = db.collection("translationJobs").doc(sub.jobId); var becameWinner = await db.runTransaction(async function(tx){ var freshJob = await tx.get(jobRef); var freshData = freshJob.data(); if(!freshData.selectedSubmissionId){ tx.update(jobRef, { selectedSubmissionId: submissionId, pendingClientReview: true, autoSelectedAt: admin.firestore.FieldValue.serverTimestamp() }); return true; } return false; }); var payoutRate = becameWinner ? 0.6 : 0.1; var payoutAmount = Math.round((job.price || 0) * payoutRate * 100) / 100; await db.collection("payouts").add({ translatorPasskey: sub.translator, amountOwed: payoutAmount, jobId: sub.jobId, submissionId: submissionId, isWinner: becameWinner, createdAt: admin.firestore.FieldValue.serverTimestamp() }); return { finalScore: finalScore, passed: passed, payoutAmount: payoutAmount, becameWinner: becameWinner, claudeScore: Math.round(similarityScore), behavioralScore: Math.round(behavioralScore), claudeFeedback: claudeGrade.feedback }; } return { finalScore: finalScore, passed: passed, claudeScore: Math.round(similarityScore), behavioralScore: Math.round(behavioralScore), claudeFeedback: claudeGrade.feedback }; }

app.get("/api/adminPendingReviews", requireAdminAuth, async(req,res)=>{ try{ var jobsSnap = await db.collection("translationJobs").where("pendingClientReview","==",true).get(); var results = []; for(var i=0;i<jobsSnap.docs.length;i++){ var jobDoc = jobsSnap.docs[i]; var job = jobDoc.data(); var subDoc = await db.collection("jobSubmissions").doc(job.selectedSubmissionId).get(); var sub = subDoc.exists ? subDoc.data() : {}; results.push({ jobId: jobDoc.id, clientFile: job.clientFile, targetLanguage: job.targetLanguage, selectedSubmissionId: job.selectedSubmissionId, translator: sub.translator, finalScore: sub.finalScore, similarityScore: sub.similarityScore, behavioralScore: sub.behavioralScore, translationPreview: (sub.translation||"").slice(0,300) }); } res.json(results); }catch(err){ console.error(err); res.status(500).json({error:"could not load pending reviews"}); } }); app.get("/api/adminJobSubmissions", async(req,res)=>{ try{ var jobId = req.query.jobId; var subsSnap = await db.collection("jobSubmissions").where("jobId","==",jobId).get(); var results = subsSnap.docs.map(function(d){ var s = d.data(); return { submissionId: d.id, translator: s.translator, finalScore: s.finalScore, passed: s.passed, translationPreview: (s.translation||"").slice(0,300) }; }); res.json(results); }catch(err){ console.error(err); res.status(500).json({error:"could not load job submissions"}); } }); app.post("/api/adminConfirmSelection", express.json(), async(req,res)=>{ try{ var jobId = req.body.jobId; await db.collection("translationJobs").doc(jobId).update({ pendingClientReview: false, formattingUnlocked: true }); res.json({success:true}); }catch(err){ console.error(err); res.status(500).json({error:"could not confirm selection"}); } }); app.post("/api/adminOverrideSelection", express.json(), async(req,res)=>{ try{ var jobId = req.body.jobId; var submissionId = req.body.submissionId; await db.collection("translationJobs").doc(jobId).update({ selectedSubmissionId: submissionId, pendingClientReview: false, formattingUnlocked: true }); res.json({success:true}); }catch(err){ console.error(err); res.status(500).json({error:"could not override selection"}); } });

app.get("/api/checkFormattingAccess", async(req,res)=>{ try{ var jobId = req.query.jobId; var passkey = req.query.passkey; if(!jobId || !passkey) return res.json({hasAccess:false}); var jobDoc = await db.collection("translationJobs").doc(jobId).get(); if(!jobDoc.exists) return res.json({hasAccess:false}); var job = jobDoc.data(); var subsSnap = await db.collection("jobSubmissions").where("jobId","==",jobId).where("translator","==",passkey).get(); if(subsSnap.empty) return res.json({hasAccess:false}); var subDoc = subsSnap.docs[0]; var sub = subDoc.data(); res.json({ hasAccess:true, submissionId: subDoc.id, clientFile: job.clientFile, targetLanguage: job.targetLanguage, originalFileUrl: job.originalFileUrl, originalFileType: job.originalFileType, translation: sub.translation }); }catch(err){ console.error(err); res.status(500).json({hasAccess:false}); } });

app.post("/api/completeFormatting", express.json(), async(req,res)=>{ try{ var submissionId = req.body.submissionId; var finalDeliverableUrl = req.body.finalDeliverableUrl; if(!submissionId || !finalDeliverableUrl) return res.status(400).json({error:"submissionId and finalDeliverableUrl are required"}); await db.collection("jobSubmissions").doc(submissionId).update({ finalDeliverableUrl: finalDeliverableUrl }); var scoringResult = null; try{ scoringResult = await scoreTranslationSubmission(submissionId); if(scoringResult && scoringResult.becameWinner){ var subDoc = await db.collection("jobSubmissions").doc(submissionId).get(); var jobIdForWinner = subDoc.data().jobId; await db.collection("translationJobs").doc(jobIdForWinner).update({ formattingComplete: true, finalDeliverableUrl: finalDeliverableUrl, formattingCompletedAt: admin.firestore.FieldValue.serverTimestamp() }); } }catch(scoreErr){ console.error("SCORING ERROR:", scoreErr); } res.json({success:true, score: scoringResult}); }catch(err){ console.error(err); res.status(500).json({error:"could not complete formatting"}); } });


/* ---- translation payment safety (server-side price floor, payment-to-job binding) ---- */
/* ---- simple per-IP rate limiter (no extra package needed) ---- */
var _rl = {};
function rateLimit(name, max, windowMs){
  return function(req, res, next){
    var ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim() || "?";
    var k = name + ":" + ip, now = Date.now(), e = _rl[k];
    if(!e || now > e.reset){ e = _rl[k] = { n: 0, reset: now + windowMs }; }
    e.n++;
    if(e.n > max){ res.set("Retry-After", String(Math.ceil((e.reset - now) / 1000))); return res.status(429).json({ error: "too many requests - please slow down" }); }
    next();
  };
}
setInterval(function(){ var n = Date.now(); for(var k in _rl){ if(_rl[k].reset < n) delete _rl[k]; } }, 600000).unref();
function requireSelf(req, res, next){
  return requireUser(req, res, function(){
    var b = (req.body && req.body.userId) || (req.query && req.query.userId) || "";
    if(b && b !== req.uid) return res.status(403).json({ error: "not your account" });
    next();
  });
}
async function requireUser(req, res, next){
  try{
    var h = req.headers.authorization || "";
    var t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if(!t) return res.status(401).json({ error: "authentication required" });
    var d = await admin.auth().verifyIdToken(t);
    req.uid = d.uid; req.userEmail = (d.email || "").toLowerCase();
    next();
  }catch(e){ res.status(401).json({ error: "authentication failed" }); }
}
function serverFloorPrice(plan, wordCount, documentText, clientPrice){
  var rate = String(plan || "").toLowerCase() === "express" ? 0.05 : 0.025;
  var w = Number(wordCount) || 0;
  var tw = String(documentText || "").split(/\s+/).filter(Boolean).length;
  if(tw > w * 1.25 + 10) w = tw;
  var floor = Math.round(w * rate * 100) / 100;
  var p = Number(clientPrice) || 0;
  return p >= floor - 0.01 ? p : floor;
}
var _usdRates = { at: 0, rates: null };
async function getUsdRateFor(cur){
  cur = String(cur || "USD").toUpperCase();
  if(cur === "USD") return 1;
  if(!_usdRates.rates || Date.now() - _usdRates.at > 3600000){
    try{ var r = await fetch("https://open.er-api.com/v6/latest/USD"); var d = await r.json(); if(d && d.rates){ _usdRates = { at: Date.now(), rates: d.rates }; } }catch(e){ console.error("rate lookup failed", e.message); }
  }
  return (_usdRates.rates && _usdRates.rates[cur]) || null;
}
async function checkPaystackTranslationPayment(jobDoc, pd, reference, jobId){
  if(!jobDoc.exists) return { ok: false, why: "no such job" };
  var job = jobDoc.data();
  if(job.paid === true) return { ok: true, already: true };
  var jEmail = String(job.email || "").toLowerCase();
  var pEmail = String((pd.customer && pd.customer.email) || "").toLowerCase();
  if(jEmail && pEmail && jEmail !== pEmail) return { ok: false, why: "email mismatch" };
  var cur = String(pd.currency || "").toUpperCase();
  var rate = await getUsdRateFor(cur);
  if(!rate) return { ok: false, why: "no rate for " + cur };
  var paidUsd = (Number(pd.amount) || 0) / 100 / rate;
  var need = Number(job.price) || 0;
  if(!(need > 0) || paidUsd < need * 0.9) return { ok: false, why: "amount too low (" + paidUsd.toFixed(2) + " < " + need + ")" };
  var refDoc = db.collection("paystackRefsUsed").doc(String(reference));
  try{
    await db.runTransaction(async function(t){
      var s = await t.get(refDoc);
      if(s.exists && s.data().jobId !== jobId) throw new Error("reference already used");
      t.set(refDoc, { jobId: jobId, at: new Date() });
    });
  }catch(e){ return { ok: false, why: String(e.message || e) }; }
  return { ok: true };
}
async function requireAdminAuth(req, res, next){ try{ var authHeader = req.headers.authorization || ""; var token = authHeader.indexOf("Bearer ") === 0 ? authHeader.slice(7) : null; if(!token){ return res.status(401).json({error:"authentication required"}); } var decoded = await admin.auth().verifyIdToken(token); var email = (decoded.email || "").toLowerCase(); var snapshot = await db.collection("accessControl").where("email","==",email).limit(1).get(); if(snapshot.empty){ return res.status(403).json({error:"not authorized"}); } req.adminEmail = email; next(); }catch(err){ console.error("ADMIN AUTH CHECK FAILED:", err); res.status(401).json({error:"authentication failed"}); } }






// ================================================================
// TRANSLATION READS THROUGH THE SERVER
// Customer documents are no longer readable straight from Firestore by every signed-in user.
//   translators: /api/translatorBoard, /api/translatorJob   (passkey)
//   customers:   /api/clientJob                              (job code; email shown only to its owner)
//   admin:       /api/adminAllJobs                           (admin token)
// ================================================================
async function _trByKey(key){
  key = String(key || "").trim();
  if(!key || key.length > 60) return null;
  var s = await db.collection("translatorApplications").where("passkey","==",key).limit(1).get();
  return s.empty ? null : s.docs[0];
}
function _trMs(v){ try{ if(!v) return 0; if(v.toMillis) return v.toMillis(); if(v._seconds) return v._seconds*1000; return new Date(v).getTime() || 0; }catch(e){ return 0; } }
function _trBoardJob(id, d){
  return { id: id, jobId: d.jobId || id, plan: d.plan || "standard", wordCount: d.wordCount || 0,
    sourceLanguage: d.sourceLanguage || "", targetLanguage: d.targetLanguage || "", clientFile: d.clientFile || "",
    price: Number(d.price) || 0, status: d.status || "", participants: Array.isArray(d.participants) ? d.participants : [],
    createdAtMs: _trMs(d.createdAt), formattingUnlocked: !!d.formattingUnlocked, formattingComplete: !!d.formattingComplete,
    selectedSubmissionId: d.selectedSubmissionId || null };
}
app.get("/api/translatorBoard", rateLimit("tbd",90,600000), async(req,res)=>{
  try{
    var me = await _trByKey(req.query.key);
    var key = me ? String(req.query.key).trim() : "";
    var openSnap = await db.collection("translationJobs").where("status","==","open").get();
    var open = [];
    openSnap.forEach(function(d){ var x = d.data(); if(!x.formattingUnlocked) open.push(_trBoardJob(d.id, x)); });
    var out = { open: open, mine: [], review: [], known: !!me };
    if(me){
      var mineSnap = await db.collection("translationJobs").where("participants","array-contains",key).get();
      var mineById = {};
      mineSnap.forEach(function(d){ var j = _trBoardJob(d.id, d.data()); out.mine.push(j); mineById[d.id] = j; });
      var subSnap = await db.collection("jobSubmissions").where("translator","==",key).where("passed","==",true).get();
      for(var i = 0; i < subSnap.docs.length; i++){
        var sub = subSnap.docs[i].data(), job = mineById[sub.jobId];
        if(!job){ var jd = await db.collection("translationJobs").doc(String(sub.jobId || "x")).get(); if(!jd.exists) continue; job = _trBoardJob(jd.id, jd.data()); }
        if(job.formattingComplete) continue;
        out.review.push({ id: sub.jobId, sub: { finalScore: sub.finalScore }, job: job, isWinner: job.selectedSubmissionId === subSnap.docs[i].id });
      }
    }
    res.json(out);
  }catch(e){ console.error("translatorBoard", e); res.status(500).json({error:"could not load the board"}); }
});
app.get("/api/translatorJob", rateLimit("tjb",90,600000), async(req,res)=>{
  try{
    var me = await _trByKey(req.query.key);
    if(!me) return res.status(403).json({error:"unknown passkey"});
    var jd = await db.collection("translationJobs").doc(String(req.query.jobId || "x")).get();
    if(!jd.exists) return res.status(404).json({error:"no such job"});
    var d = jd.data();
    if(!Array.isArray(d.participants) || d.participants.indexOf(String(req.query.key).trim()) < 0) return res.status(403).json({error:"accept the job first"});
    res.json({ jobId: d.jobId || jd.id, wordCount: d.wordCount || 0, sourceLanguage: d.sourceLanguage || "", targetLanguage: d.targetLanguage || "",
      originalFileUrl: d.originalFileUrl || "", originalFileType: d.originalFileType || "", aiTranslationStatus: d.aiTranslationStatus || "",
      aiSegments: Array.isArray(d.aiSegments) ? d.aiSegments : [] });
  }catch(e){ console.error("translatorJob", e); res.status(500).json({error:"could not load the job"}); }
});
function _trMask(email){ email = String(email || ""); var i = email.indexOf("@"); if(i < 1) return ""; return email.slice(0,1) + "***" + email.slice(i); }
app.get("/api/clientJob", rateLimit("cjb",120,600000), async(req,res)=>{
  try{
    var id = String(req.query.jobId || "").slice(0,80);
    if(!id) return res.status(400).json({error:"job code needed"});
    var jd = await db.collection("translationJobs").doc(id).get();
    if(!jd.exists) return res.status(404).json({error:"not found"});
    var d = jd.data(), mine = false;
    try{
      var h = req.headers.authorization || "";
      if(h.indexOf("Bearer ") === 0){
        var t = await admin.auth().verifyIdToken(h.slice(7)), em = String(t.email || "").toLowerCase();
        mine = !!em && em === String(d.email || "").toLowerCase();
        if(!mine && em){ var ac = await db.collection("accessControl").where("email","==",em).limit(1).get(); mine = !ac.empty; }
      }
    }catch(e){}
    res.json({ jobId: d.jobId || jd.id, email: mine ? (d.email || "") : _trMask(d.email), emailMasked: !mine, plan: d.plan || "standard",
      wordCount: d.wordCount || 0, targetLanguage: d.targetLanguage || "", sourceLanguage: d.sourceLanguage || "", price: Number(d.price) || 0,
      priceGhs: Number(d.priceGhs) || 0, paid: d.paid === true, status: d.status || "", clientFile: d.clientFile || "", createdAtMs: _trMs(d.createdAt) });
  }catch(e){ console.error("clientJob", e); res.status(500).json({error:"could not load the job"}); }
});
app.get("/api/adminAllJobs", requireAdminAuth, async(req,res)=>{
  try{
    var snap = await db.collection("translationJobs").orderBy("createdAt","desc").limit(500).get();
    res.json(snap.docs.map(function(d){ var x = d.data(); return { id: d.id, jobId: x.jobId || d.id, email: x.email || "", wordCount: x.wordCount || 0, price: Number(x.price) || 0, status: x.status || "" }; }));
  }catch(e){ console.error("adminAllJobs", e); res.status(500).json({error:"could not load jobs"}); }
});

app.get("/api/jobsByEmail", rateLimit("jbe",30,600000), async(req,res)=>{ try{ var email = (req.query.email || "").toLowerCase(); var excludeJobId = req.query.excludeJobId || ""; if(!email) return res.json([]); var snapshot = await db.collection("translationJobs").where("email","==",email).get(); var results = []; snapshot.forEach(function(docSnap){ if(docSnap.id === excludeJobId) return; var data = docSnap.data(); results.push({ jobId: data.jobId || docSnap.id, status: data.status || "", paid: data.paid === true, price: data.price || 0, wordCount: data.wordCount || 0, plan: data.plan || "" }); }); res.json(results); }catch(err){ console.error(err); res.status(500).json([]); } });

app.get("/api/proxyFile", rateLimit("pf",60,600000), function(req,res){ try{ var fileUrl = req.query.url || ""; var _pu=null; try{ _pu=new URL(fileUrl); }catch(e){} if(!_pu || _pu.protocol!=="https:" || _pu.hostname!=="firebasestorage.googleapis.com" || _pu.username || _pu.password){ return res.status(400).json({error:"invalid file URL"}); } https.get(fileUrl, function(proxyRes){ res.set("Content-Type", proxyRes.headers["content-type"] || "application/octet-stream"); proxyRes.pipe(res); }).on("error", function(err){ console.error(err); res.status(500).json({error:"could not proxy file"}); }); }catch(err){ console.error(err); res.status(500).json({error:"could not proxy file"}); } });


async function gradeTranslationWithClaude(sourceText, translatedText, sourceLang, targetLang){
 var promptText = "You are a strict, discerning professional translation grader. Source language: " + sourceLang + ". Target language: " + targetLang + ".\n\nSOURCE TEXT:\n" + sourceText + "\n\nSUBMITTED TRANSLATION:\n" + translatedText + "\n\nGrade this translation on accuracy, fluency, grammar, and completeness. Be fair but demanding: deduct points for any imperfection in word choice, tone, naturalness, or grammar, however minor. A perfect score of 100 should never be given, no matter how good the translation is - the maximum possible score is 90, reserved only for translations that are essentially flawless. Respond with ONLY a JSON object in this exact format, no other text, no markdown fences: {\"score\": (a number 0-90), \"feedback\": \"(a brief 1-2 sentence explanation)\"}";
  var response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: "claude-sonnet-5",
      max_tokens: 300,
      messages: [{ role: "user", content: promptText }]
    })
  });
  var data = await response.json();
  var text = data.content[0].text;
  var cleaned = text.replace(/```json|```/g, "").trim();
  var parsed = JSON.parse(cleaned);
  return { score: Number(parsed.score) || 0, feedback: parsed.feedback || "" };
}







app.get("/api/sonioxVoices", async(req,res)=>{
  try{
    var voices = await sonioxClient.tts.listModels();
    res.json(voices);
  }catch(err){
    console.error("SONIOX VOICES ERROR:", err);
    res.status(500).json({error:"could not load voices"});
  }
});

app.post("/api/generateLessonAudio", requireAdminAuth, express.json(), async(req,res)=>{
  try{
    var text = req.body.text || "";
    var language = req.body.language || "fr";
    var voice = req.body.voice || "";
    var destPath = "";
    var destinationSection = req.body.destinationSection || "";
    var destinationItem = req.body.destinationItem || "";
    var purpose = req.body.purpose || "";
    var destinationSection = req.body.destinationSection || "";
    var destinationItem = req.body.destinationItem || "";
    var purpose = req.body.purpose || "";
    if(!text || !voice){
      return res.status(400).json({error:"text and voice are required"});
    }
    var audioBuffer = await sonioxClient.tts.generate({
      text: text,
      voice: voice,
      language: language,
      model: "tts-rt-v2",
      audio_format: "mp3"
    });
    var fileName = destPath || ("lessonAudio/" + Date.now() + ".mp3");
    var bucket = admin.storage().bucket("saybon-3e3c2.firebasestorage.app");
    var file = bucket.file(fileName);
    await file.save(Buffer.from(audioBuffer), { metadata: { contentType: "audio/mpeg" } });
    await file.makePublic();
    var publicUrl = "https://storage.googleapis.com/" + bucket.name + "/" + fileName;
    var audioDocRef = await db.collection("generatedAudio").add({ url: publicUrl, text: text, language: language, voice: voice, destinationSection: destinationSection, destinationItem: destinationItem, purpose: purpose, createdAt: admin.firestore.FieldValue.serverTimestamp() }); res.json({ success: true, url: publicUrl, audioId: audioDocRef.id });
  }catch(err){
    console.error("GENERATE LESSON AUDIO ERROR:", err);
    res.status(500).json({error:"could not generate audio", details: err.message});
  }
});













app.get("/api/listGeneratedAudio", requireAdminAuth, async(req,res)=>{ try{ var snapshot = await db.collection("generatedAudio").orderBy("createdAt","desc").limit(200).get(); var results = snapshot.docs.map(function(d){ var data = d.data(); return { id: d.id, url: data.url, text: data.text, language: data.language, voice: data.voice, destinationSection: data.destinationSection, destinationItem: data.destinationItem, purpose: data.purpose }; }); res.json(results); }catch(err){ console.error(err); res.status(500).json({error:"could not load audio library"}); } });


app.get("/api/downloadAudio", function(req,res){ try{ var fileUrl = req.query.url || ""; if(!fileUrl.startsWith("https://storage.googleapis.com/saybon-3e3c2.firebasestorage.app/")){ return res.status(400).json({error:"invalid audio URL"}); } https.get(fileUrl, function(proxyRes){ res.set("Content-Type", "audio/mpeg"); res.set("Content-Disposition", "attachment; filename=lesson-audio.mp3"); proxyRes.pipe(res); }).on("error", function(err){ console.error(err); res.status(500).json({error:"could not download file"}); }); }catch(err){ console.error(err); res.status(500).json({error:"could not download file"}); } });


