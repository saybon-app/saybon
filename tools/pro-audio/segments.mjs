// Card segments: g=0 intro (welcome + first dialogue preview), g=1 main lesson (stays on one card), g=2 final dialogue + recap + goodbye.
export function addSegments(steps) {
  let fin = steps.findIndex((s) => /Your part in the conversation/i.test(s.h || ""));
  if (fin < 0) fin = steps.findIndex((s) => /^(Part \d+ \u00b7 )?(Recap|Well done)/i.test(s.h || ""));
  let intro = true;
  steps.forEach((s, i) => {
    if (intro && !(s.k === "listen" && /^(Introduction|Part 1\b)/i.test(s.h || ""))) intro = false;
    s.g = intro ? 0 : (fin >= 0 && i >= fin ? 2 : 1);
  });
  return steps;
}
