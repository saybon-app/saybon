// Writes the recording scripts and the word list for the new Les Petits drills from lp-pd.json. Safe to run again.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url));
const J = JSON.parse(fs.readFileSync(path.join(here, "lp-pd.json"), "utf8"));
const sd = path.join(here, "scripts-pd"); fs.mkdirSync(sd, { recursive: true });
const A = "[American accent] ";
const maxPart = { 5: 13, 6: 13, 12: 13, 15: 14, 17: 14, 22: 14, 23: 13, 24: 14, 25: 14 };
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
    W[w.id] = { ref: w.aFr, refA: w.aFr, refQ: w.qFr, end: "end_" + w.id, last, say3: w.say3 || "Ask me!", names: { open: "open_" + w.id, p2: "p2_intro_" + w.id, p3: "p3_intro_" + w.id } };
    NEWMAP[ln + "-" + (i + 2)] = w.id;
  });
  for (let p = 5; p < maxPart[ln]; p++) NEWMAP[ln + "-" + p] = "skip";
}
const titles = {}; for (const L of Object.values(J.lessons)) for (const w of L.words) titles[w.id] = w.title;
const files = {}; for (const [ln, L] of Object.entries(J.lessons)) files[ln] = ["intro_l" + String(ln).padStart(2, "0")].concat(...L.words.map(w => [w.id + "_q", w.id + "_a", "open_" + w.id, "p2_intro_" + w.id, "p3_intro_" + w.id, "end_" + w.id]));
fs.writeFileSync(path.join(here, "lp-words.full.json"), JSON.stringify({ W, NEWMAP, titles, INTRO, files, relocate: J.relocate }, null, 1));
console.log("Wrote " + fs.readdirSync(sd).length + " scripts and lp-words.full.json (" + Object.keys(W).length + " words).");
