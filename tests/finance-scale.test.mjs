// tests/finance-scale.test.mjs - the v46 finance rescale and the score ceiling.
//
// Two changes are guarded here, and they are independent:
//
//   1. The finance SCORE stopped being a percentile and became a magnitude.
//      A percentile has to saturate in a long right tail, so scoring by rank
//      meant 50,000 and 300,000 both read as 99 — the defect that started this
//      release. The rank itself was never wrong and is still what the
//      benchmark card and the grade use; only the score moved.
//
//   2. No score anywhere in the app may print 100.
//
// The anchors are deliberately asserted against their PUBLISHED values rather
// than against whatever the code currently computes, so a silent retune of
// either constant fails here instead of quietly moving everyone's score.

import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { incomeStandingScore, incomePercentile } from "../benchmarks.js";
import {
  SCORE_MAX, clampScore, savingsRateFrom, savingsAmountFrom,
  calculateFinanceScore, cfpbScore
} from "../scoring.js";
import { balanceIndex } from "../grades.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// NSO Labour Force Survey average wage of employees, Q3 2026 (SOURCES.botWage).
const LFS_MEAN = 15947;
// Revenue Department top 35% band: above 5,000,000 THB a year (SOURCES.rdTaxBands).
const TOP_BAND = 5000000 / 12;

// --- 1. THE MAGNITUDE SCALE ---

test("the published average wage scores exactly 50", () => {
  // The whole point of the centre anchor: an average earner is average.
  assert.equal(Math.round(incomeStandingScore(LFS_MEAN, "Provinces")), 50);
});

test("the Revenue Department top band reaches the top of the scale", () => {
  // Reaches 100 before clamping — the 99 cap lives in clampScore, not here,
  // so the two rules stay separable.
  assert.equal(Math.round(incomeStandingScore(TOP_BAND, "Provinces")), 100);
});

test("the top band is a real ceiling — income above it buys nothing", () => {
  // Not a cosmetic clamp. An unclamped 1,000,000 computes to 118 and would go
  // on adding points above the anchor, defeating the anchor's purpose. v69 cut
  // this term's weight from 0.6 to 0.15, which makes the overflow smaller and
  // no less wrong — an unbounded term is unbounded at any weight.
  const atBand = incomeStandingScore(TOP_BAND, "Provinces");
  assert.equal(Math.round(atBand), 100);
  for (const above of [500000, 1000000, 5000000, 100000000]) {
    assert.equal(incomeStandingScore(above, "Provinces"), 100, `income ${above}`);
  }
  // And the finished score still stops at 99 rather than 100.
  assert.equal(clampScore(incomeStandingScore(5000000, "Provinces")), SCORE_MAX);
});

test("THE REGRESSION: high incomes are no longer indistinguishable", () => {
  // Before v46 both of these were percentile 99 and scored identically. The
  // rank still saturates — that is correct behaviour for a rank — but the
  // score must now separate them.
  const rankSpread = incomePercentile(300000, "Provinces") - incomePercentile(50000, "Provinces");
  assert.ok(rankSpread <= 2,
    `the RANK is still expected to saturate — that was never the bug — got ${rankSpread}`);

  const mid = incomeStandingScore(50000, "Provinces");
  const high = incomeStandingScore(300000, "Provinces");
  assert.ok(high - mid > 25,
    `50k and 300k must be far apart on the score, got ${mid} and ${high}`);
});

test("the scale is strictly increasing across the whole realistic range", () => {
  const rungs = [3000, 5000, 10400, 12900, 15947, 20000, 30000, 50000, 100000, 200000, 333333, 416666];
  for (let i = 1; i < rungs.length; i++) {
    assert.ok(
      incomeStandingScore(rungs[i], "Provinces") > incomeStandingScore(rungs[i - 1], "Provinces"),
      `${rungs[i]} must score above ${rungs[i - 1]}`
    );
  }
});

test("equal steps in MULTIPLE are equal steps in score", () => {
  // The defence of the log form: doubling is worth the same everywhere, so a
  // rise from 16k to 32k counts like 100k to 200k rather than vanishing.
  const step = (a, b) => incomeStandingScore(b, "Provinces") - incomeStandingScore(a, "Provinces");
  assert.ok(Math.abs(step(16000, 32000) - step(100000, 200000)) < 0.001);
});

test("Bangkok scores a given salary slightly lower, and tops out at the same baht", () => {
  // The centre scales with the SES regional income ratio; the ceiling does not,
  // because the tax band is national law.
  assert.ok(incomeStandingScore(30000, "Bangkok") < incomeStandingScore(30000, "Provinces"),
    "the same salary should be worth less against a higher regional centre");
  assert.equal(Math.round(incomeStandingScore(TOP_BAND, "Bangkok")), 100);
});

test("no income is out of range rather than a low score", () => {
  // Zero income scores zero on THIS scale, which is honest: the scale measures
  // salary. A retiree living on savings is a real case the scale cannot see,
  // and it is the runway measure — not a fudged income — that will answer it.
  for (const bad of [0, -5000, null, undefined, "", "abc"]) {
    assert.equal(incomeStandingScore(bad, "Provinces"), 0, `input ${bad}`);
  }
});

// --- 1b. THE WEIGHTS (v69: 0.6/0.4 -> 0.15/0.85) ---
//
// Round 10 found that no validated financial well-being instrument scores raw
// income at any weight, and CFPB's Making Ends Meet Wave 2 Table 3 (p.11) puts
// the whole observed spread from the lowest US income band to the highest at
// 13.9 points on a 0-100 scale. 0.15 is this app's reading of that spread, not
// a published weight — which is exactly why it is pinned here: an inference
// that nobody can find later is indistinguishable from a number made up.
//
// Asserted by ALGEBRA on the live calculator rather than by reading the source,
// so the guard survives the line being rewritten.

test("income carries 0.15 of the finance score and CFPB carries 0.85", () => {
  // The score is ROUNDED on the way out (clampScore), so this reconstructs the
  // expected rounded value from the published parts instead of differencing two
  // finished scores. A difference of rounded numbers is not the rounded
  // difference — the gap is up to a point, which is exactly the size of the
  // weight drift a careless version of this test would miss. savingsRate 0
  // keeps the bonus out of the arithmetic.
  const AGE = 40;
  const base = { region: "Provinces", savingsRate: 0, age: AGE };
  const expected = (income, raw) => clampScore(
    (0.15 * incomeStandingScore(income, "Provinces")) + (0.85 * cfpbScore(raw, AGE))
  );

  const probes = [
    [0, [0, 0, 0, 0, 0], 0],
    [TOP_BAND, [0, 0, 0, 0, 0], 0],
    [0, [4, 4, 4, 4, 4], 20],
    [LFS_MEAN, [2, 2, 2, 2, 2], 10],
    [75000, [1, 1, 1, 1, 1], 5]
  ];
  for (const [income, answers, raw] of probes) {
    assert.equal(calculateFinanceScore({ ...base, income }, answers), expected(income, raw),
      `income ${income}, CFPB raw ${raw}`);
  }

  // And the direction that matters: the measured instrument must dominate the
  // income proxy. 0.85 x 63 points of CFPB range against 0.15 x 100 of income.
  const cfpbRange = 0.85 * (cfpbScore(20, AGE) - cfpbScore(0, AGE));
  const incomeRange = 0.15 * 100;
  assert.ok(cfpbRange > incomeRange * 3,
    `CFPB range ${cfpbRange} must dwarf income range ${incomeRange}`);
});

test("THE REGRESSION v69: a big salary no longer outranks someone coping better", () => {
  // The two real people this change came from. The friend earns 75,000 and
  // answers the CFPB items badly — supporting family, servicing debt, worried.
  // The student earns 3,000 from family, owes nothing, pays for nothing, and
  // answers them well. Under 0.6 the salary won by 16 points, which inverted
  // the only validated measurement in the aspect. The order must now follow the
  // instrument.
  const worriedEarner = calculateFinanceScore(
    { income: 75000, region: "Provinces", savingsRate: 0, age: 28 }, [1, 1, 1, 1, 1]);
  const calmStudent = calculateFinanceScore(
    { income: 3000, region: "Provinces", savingsRate: 0, age: 25 }, [3, 4, 3, 4, 3]);

  assert.ok(calmStudent > worriedEarner,
    `the calmer person must score higher: student ${calmStudent} vs earner ${worriedEarner}`);
});

// --- 2. THE SCORE CEILING ---

test("clampScore never returns 100, and never returns below 0", () => {
  assert.equal(clampScore(100), SCORE_MAX);
  assert.equal(clampScore(99.6), SCORE_MAX);
  assert.equal(clampScore(1e9), SCORE_MAX);
  assert.equal(clampScore(-1), 0);
  assert.equal(clampScore(0), 0);
  assert.equal(SCORE_MAX, 99);
});

test("finance can no longer reach the app-wide cap at ANY age", () => {
  // The fixture is age 75 since v69, and the reason is worth reading. The CFPB
  // conversion table tops out at 82 for everyone under 70 and at 90 from 70 up.
  // At the old 0.6/0.4 weights the income term was large enough to push any age
  // past the cap; at 0.15/0.85 only the 70+ band still reaches it. So this test
  // needs an over-70 profile to exercise the clamp at all — which is itself the
  // finding recorded in the next test.
  //
  // v76 UPDATE: this fixture no longer exercises the clamp either. With the
  // savings bonus gone the ceiling is 0.15(100) + 0.85(cfpb_max), so 85 under
  // 70 and 92 from 70 up, and nothing reaches 99. That is the largest
  // consequence of round 14, pinned here rather than smoothed over. It is NOT a
  // bug: the bonus was what used to close the gap, and it closed it with points
  // no instrument ever published.
  const rich = { income: 10000000, region: "Bangkok", savingsRate: 100 };
  assert.equal(calculateFinanceScore({ ...rich, age: 75 }, [4, 4, 4, 4, 4]), 92);
  assert.equal(calculateFinanceScore({ ...rich, age: 40 }, [4, 4, 4, 4, 4]), 85);
  assert.ok(92 < SCORE_MAX, "and neither reaches the app-wide cap");
});

test("the savings rate no longer moves the finance score by a single point", () => {
  // The load-bearing assertion of round 14. One profile, the savings rate swept
  // across its whole legal range, one score throughout.
  const base = { income: 30000, region: "Provinces", age: 40 };
  const answers = [2, 2, 2, 2, 2];
  const expected = calculateFinanceScore({ ...base, savingsRate: 0 }, answers);
  for (const savingsRate of [0, 1, 5, 10, 15, 20, 25, 50, 100]) {
    assert.equal(calculateFinanceScore({ ...base, savingsRate }, answers), expected,
      "savingsRate " + savingsRate + " moved the score");
  }
});

test("v76 CONSEQUENCE: finance tops out at 85 for anyone under 70", () => {
  // Not a bug, not hidden, and — measured — not costly. Finance is now
  // dominated by an instrument whose own converted maximum is 82, so a flawless
  // finance profile reaches 0.15(100) + 0.85(82) + 10 = 94.7 -> 95 while every
  // other aspect can still print 99.
  //
  // MEASURED CONSEQUENCE, AS OF v77: this ceiling now caps the Finance GRADE at
  // B for everyone under 70.
  //
  // The paragraph that stood here said "Grades are unaffected entirely, since
  // gradeForBenchmark reads the income PERCENTILE and never the score", and
  // that was the ground on which the ceiling was pinned rather than fixed. v77
  // moved Finance onto its composite score (see gradeForFinance) and thereby
  // invalidated the justification without removing it. Corrected here rather
  // than left standing: a stale reason for not fixing something is worse than
  // no reason, because it reads as a decision someone already made.
  //
  // The ceiling is still pinned rather than fixed, on the surviving ground:
  // fixing it would mean rescaling the CFPB conversion — editing a published
  // table so a number looks rounder, which is the opposite of what round 10 was
  // about. What changed is the cost, which is now a letter grade rather than
  // one point of Balance Index. See the accepted-consequence test in
  // tests/grades.test.mjs, which pins the B ceiling directly.
  //
  // balanceIndex is genuinely unaffected: it runs on relativeToPopulation,
  // which rescales each aspect against its own average precisely so aspects
  // that cannot realistically top out are not punished for it.
  const best = { income: 10000000, region: "Bangkok", savingsRate: 100, age: 40 };
  assert.equal(calculateFinanceScore(best, [4, 4, 4, 4, 4]), 85);
  assert.ok(85 < SCORE_MAX, "and it therefore never reaches the app-wide cap");
});

test("the Balance Index is capped too", () => {
  const perfect = Object.fromEntries([
    "finance", "physical", "mental", "relationships",
    "personalGoals", "socialContribution", "environment", "humanityFuture"
  ].map(k => [k, 100]));
  assert.equal(balanceIndex(perfect), SCORE_MAX);
});

test("EVERY aspect calculator returns through clampScore", () => {
  // A structural guard rather than eight fabricated max-profiles: building a
  // "perfect" input for each instrument would encode assumptions that rot, and
  // would silently stop testing the ceiling the day a calculator gained a new
  // component. What must hold is that no calculator returns raw.
  const src = readFileSync(join(ROOT, "scoring.js"), "utf8");
  const names = [...src.matchAll(/export function (calculate\w+Score)\b/g)].map(m => m[1]);
  assert.equal(names.length, 8, `expected 8 aspect calculators, found ${names.length}`);

  for (const name of names) {
    const start = src.indexOf(`export function ${name}`);
    const next = src.indexOf("\nexport function ", start + 1);
    const body = src.slice(start, next === -1 ? src.length : next);
    assert.ok(/return clampScore\(/.test(body),
      `${name} must return through clampScore, or it can print 100`);
    assert.ok(!/return Math\.round\(/.test(body),
      `${name} still has a bare Math.round return — that path bypasses the cap`);
  }
});

// --- 3. SAVINGS IN BAHT ---

test("a baht amount converts to the rate the score expects", () => {
  assert.equal(savingsRateFrom(3000, 30000), 10);
  assert.equal(savingsRateFrom(5000, 20000), 25);
});

test("amount and rate round-trip", () => {
  assert.equal(savingsAmountFrom(savingsRateFrom(4500, 30000), 30000), 4500);
  assert.equal(savingsRateFrom(savingsAmountFrom(10, 30000), 30000), 10);
});

test("saving more than you earn is capped, not recorded as impossible", () => {
  assert.equal(savingsRateFrom(50000, 30000), 100);
});

test("no income means no rate — never a fabricated one", () => {
  // Dividing by zero here would either throw or produce Infinity, and both
  // would end up in a stored score. The guard is the reason the retiree case
  // is a known gap rather than a silent wrong answer.
  for (const income of [0, null, undefined, "", -100]) {
    assert.equal(savingsRateFrom(5000, income), 0, `income ${income}`);
    assert.equal(savingsAmountFrom(10, income), 0, `income ${income}`);
  }
});
