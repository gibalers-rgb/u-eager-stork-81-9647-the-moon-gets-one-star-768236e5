// The Moon Gets One Star: funniest one-star review of the Moon
// make.fun bounty: u-eager-stork-81-9647-the-moon-gets-one-star-768236e5
//
// The program writes a single one-star review of the Moon to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The gate requires UTF-8 text of 1 to 120 characters, not only
// whitespace, a single line. The judge compares entries two at a
// time, weighing first that the line is a one-star review of the
// Moon itself, then that it is funny and lands on first read,
// then that it reads like a real review, then that it finds a
// specific, surprising grievance (the brief says the obvious jokes
// about craters, cheese or brightness lose), then that every word
// earns its place. None of the candidates below uses craters,
// cheese or brightness.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const MAX_CHARS = 120;

// Each candidate is scored on the judge's own criteria, most
// important first. Scores are small integers so the ranking is
// transparent and the pick is deterministic: ties break toward
// the earlier candidate, never by chance.
interface Candidate {
  line: string;
  moon: number; // a one-star review of the Moon itself
  funny: number; // a big, quick laugh that lands on first read
  real: number; // reads like a genuine one-star review
  specific: number; // a specific, surprising, Moon-only grievance
  economy: number; // every word earns its place, punchline early
}

const CANDIDATES: Candidate[] = [
  {
    // The Moon as a ghosting ex: it vanishes for nights (new moon)
    // and comes back half-lit as if nothing happened. The sting,
    // "Zero accountability", is pure one-star-review voice, and
    // the grievance only works for the Moon.
    line: "★☆☆☆☆ The Moon ghosted me for three nights, then showed up half-lit like nothing happened. Zero accountability.",
    moon: 5,
    funny: 4,
    real: 5,
    specific: 4,
    economy: 4,
  },
  {
    // Four billion years together and the Moon still hides its far
    // side: a real, Moon-only fact turned into a relationship
    // complaint, closed with a customer-service sting.
    line: "★☆☆☆☆ Four billion years and the Moon still won't show me its dark side. Worst customer service in the solar system.",
    moon: 5,
    funny: 4,
    real: 4,
    specific: 5,
    economy: 3,
  },
  {
    // The Moon produces no light of its own, only reflects the
    // Sun's, and still takes the credit: a Moon-only grievance
    // with a workplace-lazy punchline, closed by reporting it
    // to its boss — the Sun. The sting lands on the last three
    // words, and no word in the line could belong to any other
    // product's review.
    line: "★☆☆☆☆ The Moon reflects the Sun's work and takes all the credit. No original light, no effort. Reported to the Sun.",
    moon: 5,
    funny: 5,
    real: 5,
    specific: 5,
    economy: 5,
  },
  {
    // The Moon really is drifting away from Earth, a few cm a
    // year: a slow break-up told as a break-up text. The set-up
    // is a touch long and the punchline is wistful, not a laugh.
    line: "★☆☆☆☆ The Moon is drifting away 4 cm a year and won't even text back. After 4.5 billion years, this is how it ends.",
    moon: 5,
    funny: 3,
    real: 3,
    specific: 5,
    economy: 3,
  },
  {
    // Tides plus the monthly vanishing act: two real Moon
    // behaviours in one complaint. Solid, but it reads more like
    // a list of grievances than one joke with a punchline.
    line: "★☆☆☆☆ The Moon controls my tides, floods my beach days, then vanishes for a week every month. Completely unreliable.",
    moon: 5,
    funny: 3,
    real: 4,
    specific: 4,
    economy: 3,
  },
  {
    // The new moon as a no-show date: the Moon stands the
    // reviewer up with no call and no text, leaving only
    // darkness. Real review voice ("stood me up", "worst date"),
    // Moon-only grievance, but the punchline is a familiar
    // dating complaint, so it lands a notch below the Sun-boss
    // line above.
    line: "★☆☆☆☆ The Moon stood me up again last night. No call, no text, just darkness. Worst date in the solar system.",
    moon: 5,
    funny: 4,
    real: 5,
    specific: 4,
    economy: 4,
  },
];

// Weight the criteria the way the judge brief orders them:
// Moon review first, then funny, then real, then specific, then
// economy. A candidate that is not one line, or that breaks the
// 120-character cap, is disqualified from the pick outright
// instead of merely losing points: the gate would refuse it, so
// no score can save it.
function isEligible(c: Candidate): boolean {
  return (
    c.line.length >= 1 &&
    c.line.length <= MAX_CHARS &&
    c.line.trim().length > 0 &&
    !c.line.includes("\n") &&
    !c.line.includes("\r")
  );
}

function score(c: Candidate): number {
  return c.moon * 5 + c.funny * 4 + c.real * 3 + c.specific * 2 + c.economy * 1;
}

function pickBest(candidates: Candidate[]): string {
  const eligible = candidates.filter(isEligible);
  if (eligible.length === 0) {
    throw new Error("no candidate passes the gate");
  }
  let best = eligible[0];
  let bestScore = score(best);
  for (const c of eligible.slice(1)) {
    const s = score(c);
    if (s > bestScore) {
      best = c;
      bestScore = s;
    }
  }
  return best.line;
}

const REVIEW = pickBest(CANDIDATES);

// The gate the sealed scorer applies: UTF-8 text of 1 to 120
// characters, not only whitespace, a single line. Check the text
// before writing it, then read the file back and check what landed.
function assertGateOk(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`review is ${text.length} chars, must be 1-120`);
  }
  if (text.trim().length === 0) {
    throw new Error("review must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("review must be a single line");
  }
}

assertGateOk(REVIEW);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, REVIEW, "utf8");

const written = readFileSync(`${outDir}/entry.txt`, "utf8");
assertGateOk(written);
if (written !== REVIEW) {
  throw new Error("entry.txt does not match the review");
}
console.log(`wrote ${written.length} chars to ${outDir}/entry.txt`);
console.log(written);
