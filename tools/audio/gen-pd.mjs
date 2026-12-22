// Writes the recording scripts and the word list for the new Les Petits drills from lp-pd.json. Safe to run again.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
const J = JSON.parse(fs.readFileSync(path.join(here, "lp-pd.json"), "utf8"));
const sd = path.join(here, "scripts-pd"); fs.mkdirSync(sd, { recursive: true });
const A = "[American accent] ";
const root = path.resolve(here, "..", ".."); const maxPart = {}; for (const r of JSON.parse(fs.readFileSync(path.join(root, "public", "levels", "import-data", "a0-les-petits.json"), "utf8"))) maxPart[r.lesson] = Math.max(maxPart[r.lesson] || 0, r.part);
const W = {}, NEWMAP = {}, INTRO = {}, praise = ["Bravo!", "Superbe!", "Excellent, you did it!"];
const put = (n, t) => fs.writeFileSync(path.join(sd, n + ".txt"), t + "\n");
for (const [ln, L] of Object.entries(J.lessons)) {
  const n = String(ln).padStart(2, "0");
  put("intro_l" + n, A + "[playful] [cheerful] Hello, mon petit! " + L.intro + " Ready? Let's go!");
  INTRO[ln] = "intro_l" + n;
  L.words.forEach((w, i) => {
    const q = w.qEn, a = w.aEn, last = i === L.words.length - 1;
    put(w.id + "_q", "[cheerful, questioning, rising intonation] " + w.qFr);
    put(w.id + "_a", "[softly, lightly, sing-song, the voice lifts then glides down] " + w.aFr);
    put("open_" + w.id, A + "[playful] [cheerful] " + (i === 0 ? "Here is our first set! It means, " : i === 1 ? "Now we move on to the next set! It means, " : "And now the last set! It means, ") + q + " " + a + (i === 0 ? " I say both together, so wait until I finish. Then say both with me!" : " Just like before, listen to both, then say them with me!"));
    put("p2_intro_" + w.id, A + "[playful] [cheerful] " + (i === 0 ? "Now you answer me! I will say the first part, and you give me the answer. Ready?" : "Just like before, you answer me! I say the first part, and you give me the answer."));
    put("p3_intro_" + w.id, A + "[excited] [cheerful] " + (i === 0 ? "Now it is your turn to start! You say the first part to me, and I will answer. I will count down. When it ends, go ahead!" : "Just like before, it is your turn to start! You say it to me, and I will answer. Wait for the countdown, then go ahead!"));
    put("end_" + w.id, A + "[joyful] [proud] " + praise[i % 3]);
    W[w.id] = { qEn: w.qEn, ref: w.aFr, refA: w.aFr, refQ: w.qFr, end: "end_" + w.id, last, say3: w.say3 || "Ask me!", names: { open: "open_" + w.id, p2: "p2_intro_" + w.id, p3: "p3_intro_" + w.id } };
    NEWMAP[ln + "-" + (i + 2)] = w.id;
  });
  for (let p = 5; p < maxPart[ln]; p++) NEWMAP[ln + "-" + p] = "skip";
}
const BG = n => n <= 6 ? "paris-square" : n <= 14 ? "library" : n <= 21 ? "classroom" : n <= 24 ? "paris-square" : "school-entrance";
const PLACE = { "paris-square": "a sunny square in Paris", library: "a cosy library", classroom: "your classroom", "school-entrance": "the school entrance" };
const SCN = {};
for (const [ln, L] of Object.entries(J.lessons)) {
  const n = String(ln).padStart(2, "0"), bg = BG(+ln), q = L.words.map(w => w.qEn.replace(/\?$/, "?"));
  SCN[ln] = { bg, tasks: L.words.map(w => "Answer: " + w.qEn), chips: ["Question 1", "Question 2", "Question 3"] };
  put("sc" + n + "_welcome", A + "[playful] [cheerful] Welcome to " + PLACE[bg] + "! Now you get to use what you just learned, in a real scene.");
  put("sc" + n + "_brief1", A + "[playful] [cheerful] You will meet people who talk to you in French. Answer them, just like we practised.");
  put("sc" + n + "_brief2", A + "[playful] [cheerful] Here is your mission. First, answer when someone asks: " + q[0] + " Then, answer: " + q[1] + " And last, answer: " + q[2]);
  put("sc" + n + "_brief3", A + "[playful] [cheerful] Listen carefully, and answer in French. Ready? Let's go!");
  L.words.forEach((w, i) => put("sc" + n + "_n" + (i + 1), A + "[playful] [cheerful] " + ["A friend is coming over to talk to you!", "Your teacher is coming to talk to you!", "Your friend has one more question for you!"][i]));
}
put("sc_end_good", A + "[joyful] [proud] Wonderful! You really used your French in a real scene. Well done!");
put("sc_end_ok", A + "[playful] [warm] Good try! Every time you practise, your French gets stronger. Let's keep going!");
put("sc_retry", A + "[playful] [cheerful] Listen again, then have another try!");
put("sc_louder", A + "[playful] [warm] Sorry, I did not catch that. Please say it again!");
const titles = {}; for (const L of Object.values(J.lessons)) for (const w of L.words) titles[w.id] = w.title;
const files = {}; for (const [ln, L] of Object.entries(J.lessons)) files[ln] = ["intro_l" + String(ln).padStart(2, "0"), "sc" + String(ln).padStart(2, "0") + "_welcome", "sc" + String(ln).padStart(2, "0") + "_brief1", "sc" + String(ln).padStart(2, "0") + "_brief2", "sc" + String(ln).padStart(2, "0") + "_brief3", "sc" + String(ln).padStart(2, "0") + "_n1", "sc" + String(ln).padStart(2, "0") + "_n2", "sc" + String(ln).padStart(2, "0") + "_n3"].concat(...L.words.map(w => [w.id + "_q", w.id + "_a", "open_" + w.id, "p2_intro_" + w.id, "p3_intro_" + w.id, "end_" + w.id]));
fs.writeFileSync(path.join(here, "lp-words.full.json"), JSON.stringify({ W, NEWMAP, titles, INTRO, files, SCN }, null, 1));
console.log("Wrote " + fs.readdirSync(sd).length + " scripts and lp-words.full.json (" + Object.keys(W).length + " words).");
