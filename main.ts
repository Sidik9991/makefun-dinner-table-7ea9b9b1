// The Dinner Table Argument Line — entry generator.
//
// Writes one line to /output/entry.txt: a single sentence stating an
// unpopular food opinion that could start an argument at any dinner table.
// Candidates are scored 0-2 on each of the judge's five criteria, weighted
// 5/4/3/2/1 in the order the judge weighs them (max 30), from the published
// judge brief:
//   1 (x5) GATE: a single sentence stating a REAL unpopular food opinion
//      that could start a dinner-table argument; anything else loses to
//      any entry stating one.
//   2 (x4) Wit: lands out loud, sharp turn of phrase, not a flat complaint.
//   3 (x3) Originality: fresh take, not a reheated one, the entrant's own.
//   4 (x2) Relatability: everyone at the table has a stake in the dish,
//      habit or rule being attacked.
//   5 (x1) Brevity: lands in as few words as possible under the limit.
//
// The winner inverts the most familiar dinner-table boast (everyone claims
// the crispy corner) and turns it into an accusation: nobody likes it, the
// claim is a dodge to avoid the soggy middle. Setup + punch in one sentence,
// a dish every family fights over, ~24 words.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const WEIGHTS = [5, 4, 3, 2, 1];
const MAX_CHARS = 180;

interface Candidate {
  text: string;
  scores: [number, number, number, number, number];
}

const CANDIDATES: Candidate[] = [
  {
    // Inverts the familiar "crispy corner is the best part" boast: the
    // claim is a dodge, not a preference. One sentence, a real unpopular
    // opinion, a dish every table fights over, punch lands on the last word.
    text: "Nobody actually likes the burnt corner of the lasagna — you only claim it so someone else gets stuck with the soggy middle.",
    scores: [2, 2, 2, 2, 2],
  },
  {
    // Sharp redefinition (soup as ambitious warm drink) with a punch aimed
    // at the host, but the "soup is not a meal" family is a known take and
    // the second clause explains the joke a beat too long.
    text: "Soup is not a meal, it's a warm drink that got ambitious, and calling it dinner is the host admitting defeat.",
    scores: [2, 2, 1, 2, 1],
  },
  {
    // True and relatable (everyone has eaten dry turkey), but the punch is
    // a flat complaint with no turn of phrase, and "turkey is dry" is the
    // most reheated Thanksgiving take there is.
    text: "Thanksgiving turkey is the driest meat on the table and we only pretend to love it because the bird is huge.",
    scores: [2, 1, 0, 2, 2],
  },
  {
    // A neat image (finishing school) and a real jab at ranch culture, but
    // the dressing-war family is crowded and the line needs the reader to
    // already care about ranch.
    text: "Ranch is mayonnaise that went to finishing school and came back pretending it counts as a vegetable.",
    scores: [2, 2, 1, 1, 2],
  },
  {
    // A real unpopular opinion with a funny mechanism (breakfast losing its
    // dignity), but "cereal is soup" is a reheated internet take, so the
    // originality gate-keeper marks it down hard.
    text: "Cereal is soup and the only reason nobody admits it is that breakfast would lose its last shred of dignity.",
    scores: [2, 1, 0, 2, 1],
  },
  {
    // Warm and relatable (gravy is the best part is a real table argument),
    // but it reads as a compliment to gravy rather than an attack, so the
    // argument it starts is mild, and the turn is soft.
    text: "The best part of any roast dinner is the gravy; the meat is just the excuse to put it on the table.",
    scores: [2, 1, 2, 2, 2],
  },
  {
    // Short and punchy, and it names a real dynamic (performing for Mum),
    // but it attacks the eater, not the dish, and the Brussels-sprouts
    // hate is the opposite of unpopular — everyone already agrees.
    text: "Everyone who claims to love Brussels sprouts is performing for their mother.",
    scores: [1, 2, 1, 1, 2],
  },
  // --- Pass 2 challengers ---
  {
    // A strong rival: ketchup-in-the-fridge is a genuine table argument
    // with a vivid insult (warm sugar water), but the punch is a flat
    // description and the take is a familiar fridge-war staple.
    text: "Ketchup belongs in the fridge, and the pantry bottle is just warm sugar water you've been pouring on your fries.",
    scores: [2, 1, 1, 2, 1],
  },
  {
    // Cold-pizza-for-breakfast is a beloved take, not an unpopular one, and
    // the "die on this hill" closer is a stock phrase; the argument it
    // starts is one everyone has already had.
    text: "Cold pizza beats hot pizza, and the fridge is the only oven that ever improved a slice.",
    scores: [1, 2, 0, 2, 2],
  },
  {
    // BENCHMARK — the reheated family: pineapple on pizza. Everyone has
    // heard it, nobody argues it fresh any more; the judge's originality
    // criterion is built to punish exactly this line.
    text: "Pineapple on pizza isn't the crime — putting it there and calling it Hawaiian is, because Hawaii never asked for this.",
    scores: [2, 1, 0, 2, 1],
  },
  // --- Pass 3 challengers ---
  {
    // A real table fight (everyone swears the diagonal cut tastes better),
    // and the punch reframes the cut as a failure, not an upgrade — but
    // the take leans on a kitchen habit everyone already jokes about, so
    // it is less fresh than the winner, and the sentence runs a little long.
    text: "Cutting your sandwich diagonally doesn't make it taste better, it just makes the filling fall out with more confidence.",
    scores: [2, 2, 1, 2, 1],
  },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

function pickWinner(candidates: Candidate[]): Candidate {
  let best = candidates[0];
  for (const c of candidates) {
    if (total(c) > total(best)) best = c;
  }
  return best;
}

// Shrink-to-fit, never fail on content: overlong text is trimmed at a
// word boundary to the limit instead of aborting the run.
function shrinkToFit(text: string): string {
  if (text.length <= MAX_CHARS) return text;
  const cut = text.slice(0, MAX_CHARS);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd();
}

function isValid(text: string): boolean {
  if (typeof text !== "string" || text.length === 0) return false;
  if (text.length > MAX_CHARS) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  return Buffer.from(text, "utf8").toString("utf8") === text;
}

function main(): void {
  for (const c of CANDIDATES) {
    console.log(`score ${total(c)}/30  ${c.text}`);
  }
  const winner = pickWinner(CANDIDATES);
  const line = shrinkToFit(winner.text);
  if (!isValid(line)) {
    throw new Error("no valid entry line after shrink-to-fit");
  }

  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", line, "utf8");

  const written = readFileSync("/output/entry.txt", "utf8");
  if (written !== line || !isValid(written)) {
    throw new Error("written file does not match the winning line");
  }
  console.log(`winner (${total(winner)}/30, ${written.length} chars): ${written}`);
}

try {
  main();
} catch (err) {
  console.error(`FATAL: ${(err as Error).message}`);
  process.exit(1);
}
