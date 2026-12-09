// Partnership content for institutions: schools (French for Schools) and companies/organisations (French for Professionals).
// One source of truth: the registration page shows exactly this text and the signed PDF contains exactly this text.
var VERSION = "2026-12";
var COMMON_TAIL = [
  { k: "h", t: "Law and disagreements" },
  { k: "p", t: "This agreement is governed by the laws of the Republic of Ghana. The two sides will first try to settle any disagreement by discussion." },
  { k: "h", t: "Signing" },
  { k: "p", t: "The {party} signs on screen. SayBon countersigns and emails the {party} the fully signed copy. A signed copy sent by email is as valid as the original." }
];
var KINDS = {
  school: {
    label: "French for Schools", party: "School", partyName: "the School", unit: "student", units: "students",
    title: "Partnership Agreement: French for Schools",
    summary: [
      { h: "Who we are", p: "SayBon is a Ghanaian-owned and Ghanaian-developed French learning platform, built in Ghana and designed for learners anywhere. It was created by a certified French teacher with over eleven years of experience teaching French to students and professionals. Easy · Fun · French." },
      { h: "What your school gets", p: "French for Schools: speaking, writing and reading lessons for children, with painted scenes, a friendly voice and a simple rhythm. Your own hub where the administrator registers students, gives each a personal passkey, pays, and sees every student's scores and progress. It complements your French teachers' work; it does not replace it." },
      { h: "How we begin", p: "Register below and sign the agreement on screen. We countersign and email you the signed agreement with your administrator passkey. Everything after that runs on the platform; you never need to contact us." }
    ],
    prices: { head: ["What is paid for", "Price per student"], rows: [["The first ten lessons of the starting level", "Free"], ["The rest of the starting level (lessons 11 to 25)", "$3"], ["Each next level of 25 lessons", "$5"]] },
    need: ["Your school's name and a contact administrator", "Roughly how many students, and the levels you expect (A0, A1, A2)", "Your signature on the agreement below"],
    blocks: [
      { k: "p", t: "This agreement is between SayBon, represented by Adelaide Duah Amponsah, Founder, and the school named in the registration (the School). It starts on the date SayBon countersigns it." },
      { k: "h", t: "1. Terms used" },
      { k: "li", t: "Student: a School student registered in the hub by the administrator." },
      { k: "li", t: "Administrator: the person the School names in the registration to manage its hub." },
      { k: "li", t: "Hub: the School's own area on SayBon, where the administrator registers students, issues access keys, pays, and sees results." },
      { k: "li", t: "Level: one stage of French for Schools (A0, A1 or A2), made of 25 lessons. Each student starts at the level the School chooses for that student." },
      { k: "h", t: "2. What SayBon provides" },
      { k: "li", t: "The hub and the administrator's passkey, sent within 48 hours of the day SayBon receives this signed agreement." },
      { k: "li", t: "A personal access key for each student the administrator registers." },
      { k: "li", t: "French for Schools lessons at each student's level: speaking, writing and reading lessons in a repeating rhythm of four." },
      { k: "li", t: "For the administrator, each student's scores, lessons completed and progress, and a receipt for every payment." },
      { k: "h", t: "3. The first ten lessons are free" },
      { k: "p", t: "The first ten lessons of each student's starting level are free. The School pays nothing for them and has no obligation to continue afterwards." },
      { k: "h", t: "4. Prices and payment" },
      { k: "p", t: "Per student: the first ten lessons of the starting level are free; the rest of the starting level (lessons 11 to 25) costs $3; each next level of 25 lessons costs $5." },
      { k: "li", t: "The School pays one level at a time, for the students it chooses. Payment is made online in the hub, in US dollars. As soon as it is made, the lessons paid for unlock for those students, and a receipt is issued automatically." },
      { k: "li", t: "Only the School's administrator sees payment and administration pages. Students never do." },
      { k: "h", t: "5. The School's responsibilities" },
      { k: "p", t: "The School will register its students accurately, and make sure each access key is used only by the student it was issued to." },
      { k: "h", t: "6. Student information" },
      { k: "p", t: "SayBon uses students' names, scores and progress only to deliver the programme and to report to the School. It does not sell this information, advertise to students, or share it with anyone but the School, and it handles it in line with Ghana's Data Protection Act, 2012 (Act 843). The School is responsible for having any consent it needs from parents or guardians." },
      { k: "h", t: "7. Confidentiality and ownership" },
      { k: "p", t: "Each side keeps the other's non-public information confidential. The platform and all lessons remain SayBon's property, and students may use any level that has been paid for." },
      { k: "h", t: "8. Ending this agreement" },
      { k: "p", t: "Either side may end this agreement by giving 14 days' notice by email. Students keep access to every level already paid for. A level that has been unlocked is not refundable. The School is not required to buy any level, and neither side is exclusive to the other." }
    ]
  },
  company: {
    label: "French for Professionals", party: "Organisation", partyName: "the Organisation", unit: "employee", units: "employees",
    title: "Partnership Agreement: French for Professionals",
    summary: [
      { h: "Who we are", p: "SayBon is a Ghanaian-owned and Ghanaian-developed French learning platform, built in Ghana and designed for learners anywhere. It was created by a certified French teacher with over eleven years of experience teaching French to busy professionals. Easy · Fun · French." },
      { h: "What your organisation gets", p: "French for Professionals: real work conversations for the departments and fields you choose, tailored to your own operations. Your own hub where the administrator registers employees, gives each an individual access key, pays, and sees each employee's participation and speaking progress." },
      { h: "How we begin", p: "Register below and sign the agreement on screen. We countersign and email you the signed agreement, and your hub and administrator access key follow within 48 hours. The first ten lessons are free for every employee." }
    ],
    prices: { head: ["Employees in the hub", "Per employee, per set of 25 lessons", "First set (first ten free)", "Entire level"], rows: [["1 to 24", "$30", "$20", "$170"], ["25 or more", "$15", "$10", "$85"]] },
    need: ["Your organisation's name and a contact administrator", "Departments, the field of French each needs, how many employees and their starting level", "Your signature on the agreement below"],
    blocks: [
      { k: "p", t: "This agreement is between SayBon, represented by Adelaide Duah Amponsah, Founder, and the organisation named in the registration (the Organisation). It starts on the date SayBon countersigns it." },
      { k: "h", t: "1. Terms used" },
      { k: "li", t: "Employee: a person of the Organisation registered in the hub by the administrator." },
      { k: "li", t: "Administrator: the person the Organisation names in the registration to manage its hub." },
      { k: "li", t: "Hub: the Organisation's own area on SayBon, where the administrator registers employees, pays, and sees progress." },
      { k: "li", t: "Level: one stage of French for Professionals, from A0 to C2. Each level is grouped into sets of 25 lessons." },
      { k: "h", t: "2. What SayBon provides" },
      { k: "li", t: "The hub and the administrator's access key, sent within 48 hours of the day SayBon countersigns this agreement." },
      { k: "li", t: "An individual access key for each employee the administrator registers." },
      { k: "li", t: "French for Professionals lessons for the departments and fields named in the registration, tailored to the Organisation's own operations." },
      { k: "li", t: "For the administrator, each employee's participation, lessons completed and speaking performance." },
      { k: "h", t: "3. The first ten lessons are free" },
      { k: "p", t: "The first ten lessons of each employee's first set are free. The Organisation pays nothing for them and has no obligation to continue afterwards." },
      { k: "h", t: "4. Prices and payment" },
      { k: "p", t: "The price depends on how many employees are registered in the hub on the day the Organisation pays, per employee and per set of 25 lessons: 1 to 24 employees, $30 a set ($20 for the first set, because the first ten lessons are free); 25 or more employees, $15 a set ($10 for the first set). A whole level costs $170 per employee (1 to 24 employees) or $85 per employee (25 or more)." },
      { k: "li", t: "The Organisation pays one set at a time, or an entire level at once." },
      { k: "li", t: "Payment is made online in the hub, in US dollars. The lessons paid for unlock for every employee registered, and a receipt is issued automatically." },
      { k: "li", t: "An employee added later receives the free first ten lessons, and the Organisation pays for that employee's sets at the rate that applies on the day it pays." },
      { k: "h", t: "5. The Organisation's responsibilities" },
      { k: "p", t: "The Organisation will name an administrator, register its employees accurately, and make sure each access key is used only by the employee it was issued to." },
      { k: "h", t: "6. Employee information" },
      { k: "p", t: "SayBon uses employees' names, progress and speaking results only to deliver the programme and to report to the administrator. It does not sell this information or share it with other organisations, and handles it in line with Ghana's Data Protection Act, 2012 (Act 843)." },
      { k: "h", t: "7. Confidentiality" },
      { k: "p", t: "Each side keeps the other's non-public business information confidential. SayBon uses what the Organisation shares about its operations only to build the Organisation's lessons. The platform and all lessons remain SayBon's property, and employees may use any set that has been paid for." },
      { k: "h", t: "8. Ending this agreement" },
      { k: "p", t: "Either side may end this agreement by giving 14 days' notice by email. Employees keep access to every set already paid for. A set that has been unlocked is not refundable. The Organisation is not required to buy any set, and neither side is exclusive to the other." }
    ]
  }
};
Object.keys(KINDS).forEach(function (k) {
  var n = KINDS[k].blocks.length ? 9 : 9;
  KINDS[k].blocks = KINDS[k].blocks.concat(COMMON_TAIL.map(function (b) {
    var c = { k: b.k, t: b.t.replace(/\{party\}/g, KINDS[k].party) };
    if (c.k === "h") c.t = (n++) + ". " + c.t;
    return c;
  }));
});
module.exports = { VERSION: VERSION, KINDS: KINDS };
