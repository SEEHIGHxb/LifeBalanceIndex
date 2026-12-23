// scales.js - the few conversions both the scores and the places need: baht
// saved to a rate and back, and the PTM sum's maximum. Kept apart from
// scoring.js, which brings the benchmarks and the dictionary with it.

// The forms ASK for a baht amount and store a RATE. Asking for a percentage
// made the user do the division, and people who do not know their rate off the
// top of their head guess it — which quietly made the one objective figure in
// this aspect the least reliable one. The amount is a number they can look up.
//
// The rate stays the stored field, so this is a UI-and-derivation change with
// no schema bump: savingsRate keeps its sanitizer range, its pledge template
// and its component row.
export function savingsRateFrom(amount, income) {
  const amt = parseFloat(amount || 0);
  const inc = parseFloat(income || 0);
  // No income means no rate to compute — NOT a rate of zero. The forms guard
  // this before calling, so reaching here means hand-edited or hostile input.
  // Saving with no salary is a real situation, and honestly out of this
  // scale's range.
  if (!(inc > 0) || !(amt > 0)) return 0;
  return Math.min(100, (amt / inc) * 100);
}

// The inverse, for pre-filling the amount box from a stored rate.
export function savingsAmountFrom(rate, income) {
  const r = parseFloat(rate || 0);
  const inc = parseFloat(income || 0);
  if (!(inc > 0) || !(r > 0)) return 0;
  return Math.round((r / 100) * inc);
}

// The PTM sum's maximum: 4 points an item, six items since v177. A baseline
// carrying no `ptmItems` predates it and is on the five-item 0-20 scale.
export function ptmMax(ptmItems) {
  return Number(ptmItems || 5) * 4;
}
