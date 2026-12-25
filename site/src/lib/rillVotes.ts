export type Pick = "A" | "B" | "Same";
export type Ballot = Record<number, Pick>;
type Option = {font: string; label: string; opsz: number};
type Round = {
  id: number; stage: number; feature: string; mode: string; word: string;
  text: string; a: Option; b: Option; sameFont: boolean; pick: string;
};

export const stages = ["Letterforms", "First cut vs. Inter", "Rill 02 details", "Rill 02 vs. Inter", "Heading pairs"];

// Keep the original prototype names in the historical ballots and their downloads.
export function displayName(label: string) {
  return label.replace("Rill 02", "Rill prototype");
}

export function selections(raw: unknown, rounds: Round[]): Ballot {
  const result: Ballot = {};
  if (!raw || typeof raw !== "object") return result;
  for (const {id} of rounds) {
    const answer = (raw as Ballot)[id];
    if (answer === "A" || answer === "B" || answer === "Same") result[id] = answer;
  }
  return result;
}

export function tally(rounds: Round[], votes: Ballot) {
  const answered = rounds.filter(r => votes[r.id]);
  const count = (choice: Pick) => answered.filter(r => votes[r.id] === choice).length;
  const controls = answered.filter(r => r.sameFont);
  const real = answered.filter(r => !r.sameFont);
  return {
    answered: answered.length, A: count("A"), B: count("B"), same: count("Same"),
    sameOnDifferent: real.filter(r => votes[r.id] === "Same").length,
    identical: controls.length,
    sameOnIdentical: controls.filter(r => votes[r.id] === "Same").length,
    matchedAuthor: real.filter(r => votes[r.id] === r.pick).length,
    compared: real.length,
  };
}

// The author's adaptive path is fixed. A reader's choices are never appended
// to the author's training data, and identical checks never enter the brief.
export function exportBallot(rounds: Round[], votes: Ballot) {
  const answers = rounds.filter(r => votes[r.id]).map(r => {
    const choice = votes[r.id];
    const selected = choice === "Same" || r.sameFont ? null : (choice === "A" ? r.a : r.b).label;
    return {round: r.id, stage: stages[r.stage], feature: r.feature, a: r.a, b: r.b,
      identical: r.sameFont, choice, selected};
  });
  const counts = tally(rounds, votes);
  const decisions = new Map<string,number>();
  for (const row of answers) {
    if (row.identical) continue;
    const answer = row.selected ?? "No preference between "+[row.a.label,row.b.label].sort().join(" and ");
    const line = [row.stage, row.feature, answer].map(displayName).join(" · ");
    decisions.set(line, (decisions.get(line) ?? 0)+1);
  }
  const prompt = decisions.size === 0 ? null : [
    "Use my Rill comparisons as starting points for a typography preview. Keep tied options open.",
    ...Array.from(decisions, ([line,n]) => "- "+line+" ("+n+" pick"+(n===1?"":"s")+")"),
    "Body text was 16px at weight 380. Heading pairs were 21.6px at weight 600. Use kerning for pair adjustments.",
    "Leave untested settings alone. Flag conflicting preferences and show the changes on a fresh passage before adopting them."
  ].join("\n");
  return {version:"rill-reader-1",counts,answers,prompt};
}
