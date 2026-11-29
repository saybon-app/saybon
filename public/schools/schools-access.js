// Which lessons a school has open, worked out from its learners.
//   A level is open in full (25 lessons) when at least one learner has had it unlocked.
//   Otherwise the first 10 lessons are open when at least one learner starts at that level (or A0, before anyone is registered).
//   Everything else is shown, but locked.
export const ORDER = ["a0", "a1", "a2", "b1", "b2"];
export const BUILT = ["a0", "a1", "a2"];
export const HUB = [["a0", "A0", "Absolute beginner"], ["a1", "A1", "Beginner"], ["a2", "A2", "Elementary"], ["b1", "B1", "Intermediate"]];
export function schoolAccess(students) {
  const act = (students || []).filter(s => s.status === "active"), out = {};
  ORDER.forEach(l => {
    const full = act.filter(s => (s.unlocked || []).indexOf(l) >= 0).length;
    const start = act.filter(s => (s.level || "a0") === l).length;
    const free = start > 0 || (!act.length && l === "a0");
    out[l] = { learnersFull: full, learnersStart: start, open: !BUILT.includes(l) ? 0 : full ? 25 : free ? 10 : 0, built: BUILT.includes(l) };
  });
  return out;
}
