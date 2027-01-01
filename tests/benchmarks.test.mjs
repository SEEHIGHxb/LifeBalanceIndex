// Tests for population benchmark percentiles (node --test)
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { normalCdf, ordinal, getAllBenchmarks, collectSources, percentileRange, percentileBand, incomePercentile, impliedIncomeMean, clsAgeRow } from "../benchmarks.js";
import { gradeForBenchmark } from "../grades.js";
import { GameStateManager } from "../state.js";

function installMockStorage(initial = {}) {
  globalThis.localStorage = {
    store: { ...initial },
    getItem(k) { return Object.hasOwn(this.store, k) ? this.store[k] : null; },
    setItem(k, v) { this.store[k] = String(v); },
    removeItem(k) { delete this.store[k]; }
  };
}

beforeEach(() => installMockStorage());

const ALL_ASPECTS = [
  "finance", "physical", "mental", "relationships",
  "personalGoals", "socialContribution", "environment", "humanityFuture"
];

const PROFILE = {
  income: 15000,
  region: "Provinces",
  gender: "male",
  weight: 60,
  height: 170,
  weeklyVigorousDays: 0,
  weeklyVigorousMins: 0,
  weeklyModerateDays: 0,
  weeklyModerateMins: 0,
  weeklyWalkingDays: 3,
  weeklyWalkingMins: 20,
  monthlyDonations: 100,
  volunteeringHours: 0,
  singleUsePlastics: 3,
  longTermInvestments: false
};

const BASELINE = {
  date: "2026-07-03T00:00:00.000Z",
  who5: 17, // 68/100, right at the published mean
  st5: 3,
  lsns: 17,
  ucla: 4,
  gse: 18, // per-item 3.0 vs norm 2.955
  grit: 14
};

function makeState(profileOverrides = {}, baseline = BASELINE) {
  return { profile: { ...PROFILE, ...profileOverrides }, baseline };
}

// --- MATH HELPERS ---

test("normalCdf is 0.5 at the mean and monotonically increasing", () => {
  assert.ok(Math.abs(normalCdf(67.56, 67.56, 22.96) - 0.5) < 1e-6);
  assert.ok(normalCdf(90, 67.56, 22.96) > normalCdf(50, 67.56, 22.96));
  assert.ok(normalCdf(-100, 0, 1) < 0.001 && normalCdf(100, 0, 1) > 0.999);
});

test("normalCdf is symmetric around the mean", () => {
  const below = normalCdf(-1.5, 0, 1);
  const above = normalCdf(1.5, 0, 1);
  assert.ok(Math.abs(below + above - 1) < 1e-6);
});

test("ordinal renders English suffixes including the 11-13 exceptions", () => {
  assert.equal(ordinal(1), "1st");
  assert.equal(ordinal(2), "2nd");
  assert.equal(ordinal(3), "3rd");
  assert.equal(ordinal(11), "11th");
  assert.equal(ordinal(13), "13th");
  assert.equal(ordinal(21), "21st");
  assert.equal(ordinal(99), "99th");
});

// --- STRUCTURE ---

// Two aspects are measured but deliberately unranked, and carry no percentile.
// `relationships` because its instruments are normed on older adults;
// `humanityFuture` because no Thai norm for purpose or generativity is
// published at all, and the pension checkbox it used to rank on was an income
// proxy (v64). Every OTHER aspect must still produce a percentile.
const UNRANKED_ASPECTS = ["socialContribution", "relationships", "humanityFuture", "environment"];
const RANKED_ASPECTS = ALL_ASPECTS.filter(k => !UNRANKED_ASPECTS.includes(k));

test("getAllBenchmarks returns an entry per aspect with percentile, method, sources", () => {
  const all = getAllBenchmarks(makeState());
  assert.deepEqual(Object.keys(all).sort(), [...ALL_ASPECTS].sort());
  for (const key of ALL_ASPECTS) {
    const b = all[key];
    assert.ok(b, `${key} should be computable with a full baseline`);
    assert.ok(["norms", "distribution", "estimate"].includes(b.method));
    // Humanity's Future cites nothing since v205: it compares with nobody, and its one source was about pensions.
    assert.ok(Array.isArray(b.sources) && (b.sources.length > 0 || key === "humanityFuture"), `${key} must cite sources`);
    b.sources.forEach(src => assert.match(src.url, /^https:\/\//));
  }
  for (const key of RANKED_ASPECTS) {
    assert.ok(all[key].percentile >= 1 && all[key].percentile <= 99, `${key} percentile in 1-99`);
    assert.ok(all[key].population, `${key} must name the population it ranks against`);
  }
});

// The point of the unranked state: the app HAS the answers and still refuses to
// print a rank, because both norms come from people a generation older. This
// must never quietly become a number again.
test("relationships is measured but carries no percentile, no range and no grade", () => {
  const b = getAllBenchmarks(makeState()).relationships;
  assert.ok(b, "the aspect still produces a benchmark — it is measured, just not ranked");
  assert.equal(b.percentile, null, "no percentile");
  assert.equal(b.range, null, "no margin around a number that does not exist");
  assert.equal(b.population, null, "no population is claimed");
  assert.match(b.unranked, /57-85|older adults/, "the reason names the wrong-population problem");
  assert.equal(gradeForBenchmark(b), null, "and therefore no letter grade");
});

test("relationships still reports both raw readings and the LSNS isolation cutoff", () => {
  const isolated = getAllBenchmarks(makeState({}, { ...BASELINE, ucla: 9, lsns: 8 })).relationships;
  const connected = getAllBenchmarks(makeState({}, { ...BASELINE, ucla: 3, lsns: 25 })).relationships;
  assert.ok(isolated.notes.some(n => n.includes("30, under 12")));
  assert.ok(connected.notes.some(n => n.includes("at or above 12")));
  // The user's own numbers survive the loss of the rank — that is the whole
  // point of "measured, not ranked".
  assert.ok(isolated.notes.some(n => n.includes("9 of 9") && n.includes("8 of 30")));
});

// --- CLS BAND PLACEMENT (v43) ---
//
// The Community and Engagement Survey publishes the same 3-9 composite in three bands, so
// the app places a score in one. The tests below exist to keep that a PLACEMENT:
// the moment a percentile appears here, the aspect has started guessing.

const rel = (ucla, extra = {}, profile = {}) =>
  getAllBenchmarks(makeState(profile, { ...BASELINE, ucla, ...extra })).relationships;

test("CLS band placement follows the published boundaries at 4/5 and 7/8", () => {
  for (const n of [3, 4]) {
    assert.ok(rel(n).notes.some(x => x.includes("feels lonely least") && x.includes("56%")), `ucla ${n} -> 3-4 band`);
  }
  for (const n of [5, 6, 7]) {
    assert.ok(rel(n).notes.some(x => x.includes("middle group") && x.includes("35%")), `ucla ${n} -> 5-7 band`);
  }
  for (const n of [8, 9]) {
    assert.ok(rel(n).notes.some(x => x.includes("feels lonely most") && x.includes("9%")), `ucla ${n} -> 8-9 band`);
  }
});

test("band placement never becomes a rank", () => {
  for (const n of [3, 4, 5, 6, 7, 8, 9]) {
    const b = rel(n);
    assert.equal(b.percentile, null, `ucla ${n} must stay unranked`);
    assert.equal(b.population, null, `ucla ${n} must claim no population`);
    assert.equal(gradeForBenchmark(b), null, `ucla ${n} must stay ungraded`);
  }
  assert.ok(rel(6).notes.some(x => x.includes("not where you stand inside it")),
    "the placement says out loud that it is not a rank");
});

test("the CLS source is cited whenever its bands are shown, and not when they are not", () => {
  const shown = rel(6);
  assert.ok(shown.sources.some(s => /Community and Engagement Survey/.test(s.label)), "cited when placed");
  shown.sources.forEach(s => assert.match(s.url, /^https:\/\//));
  const hidden = rel(6, { answered: { ucla: false } });
  assert.ok(!hidden.sources.some(s => /Community and Engagement Survey/.test(s.label)), "not cited when withheld");
});

// Table C5 publishes the age breakdown for the 8-9 band ONLY, so the age line
// appears only for users in that band. Showing it to someone scoring 4 would
// invite them to read a population fact as their own standing.
test("the age line appears only in the 8-9 band, and only when age is known", () => {
  const ageLine = notes => notes.some(x => x.includes("Of people aged"));
  assert.ok(ageLine(rel(9, {}, { age: 28 }).notes), "8-9 band with a known age");
  assert.ok(!ageLine(rel(4, {}, { age: 28 }).notes), "least-lonely band gets no age line");
  assert.ok(!ageLine(rel(7, {}, { age: 28 }).notes), "middle band gets no age line");
  assert.ok(!ageLine(rel(9).notes), "no age on the profile, no age line");
  assert.ok(!ageLine(rel(9, {}, { age: 14 }).notes), "below the survey's own 16+ floor, no row to quote");
});

test("clsAgeRow returns the published rows at their boundaries", () => {
  assert.equal(clsAgeRow(16).share, 11);
  assert.equal(clsAgeRow(24).share, 11);
  assert.equal(clsAgeRow(25).share, 10);
  assert.equal(clsAgeRow(34).share, 10);
  assert.equal(clsAgeRow(35).share, 10);
  assert.equal(clsAgeRow(49).share, 10);
  assert.equal(clsAgeRow(50).share, 8);
  assert.equal(clsAgeRow(64).share, 8);
  assert.equal(clsAgeRow(65).share, 6);
  assert.equal(clsAgeRow(74).share, 6);
  assert.equal(clsAgeRow(75).share, 7);
  assert.equal(clsAgeRow(120).share, 7);
  assert.equal(clsAgeRow(15), null, "below the survey's floor");
  assert.equal(clsAgeRow(undefined), null);
  assert.equal(clsAgeRow("nonsense"), null);
});

// A UCLA left at its midpoint default is demoted to answered=false by state.js.
// Placing that invented 6 in a published band would dress a default as a
// measurement. Absent flags mean "unknown" on older saves, not "false".
test("band placement is withheld for a UCLA known not to have been answered", () => {
  const banded = notes => notes.some(x => x.includes("Three groups"));
  assert.ok(!banded(rel(6, { answered: { ucla: false } }).notes), "known unanswered: withheld");
  assert.ok(banded(rel(6, { answered: { ucla: true } }).notes), "answered: placed");
  assert.ok(banded(rel(6, { answered: { who5: true } }).notes), "flag absent for ucla: unknown, still placed");
  assert.ok(banded(rel(6).notes), "no coverage flags at all: unknown, still placed");
  // The raw reading survives either way — withholding the band must not
  // withhold the measurement.
  assert.ok(rel(6, { answered: { ucla: false } }).notes.some(x => x.includes("6 of 9")));
});

test("survey-based aspects return null without a stored baseline (pre-benchmark saves)", () => {
  const all = getAllBenchmarks(makeState({}, null));
  assert.equal(all.mental, null);
  assert.equal(all.relationships, null);
  assert.equal(all.personalGoals, null);
  assert.ok(all.finance && all.physical && all.socialContribution && all.environment && all.humanityFuture);
  // humanityFuture survives a pre-baseline save because its reason for being
  // unranked does not depend on the instrument — only the raw reading does.
  assert.equal(all.humanityFuture.percentile, null);
  assert.ok(!all.humanityFuture.notes.some(n => /\/20/.test(n)), "no reading is invented without a baseline");
});

test("collectSources dedupes by URL", () => {
  const sources = collectSources(getAllBenchmarks(makeState()));
  const urls = sources.map(s => s.url);
  assert.equal(urls.length, new Set(urls).size);
  assert.ok(urls.length >= 8, "a full benchmark set cites many distinct sources");
});

// --- FINANCE ---

test("finance percentile rises with income and adjusts for Bangkok", () => {
  const poor = getAllBenchmarks(makeState({ income: 6000 })).finance;
  const median = getAllBenchmarks(makeState({ income: 12900 })).finance;
  const rich = getAllBenchmarks(makeState({ income: 80000 })).finance;
  assert.ok(poor.percentile < median.percentile && median.percentile < rich.percentile);
  assert.ok(Math.abs(median.percentile - 50) <= 2, "median income sits near the 50th percentile");

  const bkk = getAllBenchmarks(makeState({ income: 15000, region: "Bangkok" })).finance;
  const prov = getAllBenchmarks(makeState({ income: 15000, region: "Provinces" })).finance;
  assert.ok(bkk.percentile < prov.percentile, "same income ranks lower against Bangkok earnings");

  assert.equal(getAllBenchmarks(makeState({ income: 0 })).finance.percentile, 1);
});

// --- PHYSICAL ---

test("physical percentile anchors the WHO guideline at ~30 and grows with MET-minutes", () => {
  const sedentary = getAllBenchmarks(makeState({ weeklyWalkingDays: 0, weeklyWalkingMins: 0 })).physical;
  assert.equal(sedentary.percentile, 1);

  // 3 x 61 min walking ~ 604 MET-min, just over the guideline
  const atGuideline = getAllBenchmarks(makeState({ weeklyWalkingDays: 3, weeklyWalkingMins: 61 })).physical;
  assert.ok(Math.abs(atGuideline.percentile - 30) <= 1, "guideline = ~30th percentile (70% of Thais meet it)");

  const athlete = getAllBenchmarks(makeState({ weeklyVigorousDays: 6, weeklyVigorousMins: 120 })).physical;
  assert.ok(athlete.percentile > 80);
});

test("physical benchmark includes a gender-specific BMI note", () => {
  const male = getAllBenchmarks(makeState({ gender: "male" })).physical;
  assert.ok(male.notes.some(n => n.includes("42.1%")), "male BMI note uses the male prevalence");
  const unspecified = getAllBenchmarks(makeState({ gender: "unspecified" })).physical;
  assert.ok(unspecified.notes.some(n => n.includes("45.0%")), "unspecified falls back to combined prevalence");
});

// --- MENTAL / RELATIONSHIPS / PERSONAL GOALS ---

test("mental percentile tracks WHO-5 and flags the ST-5 stress band", () => {
  const atMean = getAllBenchmarks(makeState({}, { ...BASELINE, who5: 17 })).mental;
  // v41: was ~50, from normalCdf(68, 67.56, 22.96). The WHO-5 distribution is
  // left-skewed (Skew = -0.90 in the same paper), so the normal approximation
  // was ~8 points high here. 42.4 is the source's own pooled cell at score 68.
  // PROFILE carries no age, so this is the `total` column by design.
  assert.equal(atMean.percentile, 42, "WHO-5 68/100 reads straight off the published table");
  const flourishing = getAllBenchmarks(makeState({}, { ...BASELINE, who5: 25 })).mental;
  const struggling = getAllBenchmarks(makeState({}, { ...BASELINE, who5: 5 })).mental;
  assert.ok(flourishing.percentile > atMean.percentile && struggling.percentile < atMean.percentile);

  const stressed = getAllBenchmarks(makeState({}, { ...BASELINE, st5: 9 })).mental;
  assert.ok(stressed.notes.some(n => n.includes("Stress 9 of 15") && n.includes("worth checking further")));
});

test("personal goals percentile tracks GSE per-item score against the 25-country norm", () => {
  const atNorm = getAllBenchmarks(makeState({}, { ...BASELINE, gse: 18 })).personalGoals; // 3.0/item vs 2.955
  assert.ok(Math.abs(atNorm.percentile - 53) <= 3);
  const high = getAllBenchmarks(makeState({}, { ...BASELINE, gse: 24 })).personalGoals;
  const low = getAllBenchmarks(makeState({}, { ...BASELINE, gse: 6 })).personalGoals;
  assert.ok(low.percentile < atNorm.percentile && atNorm.percentile < high.percentile);
});

// --- PARTICIPATION-BAND ASPECTS ---

// v205. Two yes/no rates were drawn as four bands (neither, donor, volunteer, both) and read out as percentiles: 24%
// volunteered became "ahead of 76%", and nobody published how many do both. The rates are shown; the rank is gone.
test("social contribution is measured but not ranked, whatever is given", () => {
  for (const giving of [{ monthlyDonations: 0, volunteeringHours: 0 }, { monthlyDonations: 200, volunteeringHours: 0 },
    { monthlyDonations: 0, volunteeringHours: 2 }, { monthlyDonations: 200, volunteeringHours: 2 }]) {
    const b = getAllBenchmarks(makeState(giving)).socialContribution;
    assert.equal(b.percentile, null);
    assert.equal(b.range, null);
    assert.equal(b.population, null);
    assert.equal(gradeForBenchmark(b), null);
    assert.match(b.unranked, /two separate yes-or-no rates/);
    assert.match(b.notes.join(" "), /67%[\s\S]*24%/, "both rates are still shown");
  }
});

test("every ranked benchmark names the one measure its comparison is about", () => {
  const all = getAllBenchmarks(makeState());
  for (const key of RANKED_ASPECTS) assert.ok(all[key].measure, `${key} must say what is compared`);
});

// Guards the direction of the v63 correction. The old rates put the donor floor
// at 48; the corrected ones put it at 33, because more Thais give than this file
// used to claim, so giving distinguishes a person LESS. If anyone reverts to a
// rate that flatters donors, this fails.
test("the cited CAF rates are the 2024 edition, read in the right columns", () => {
  const label = getAllBenchmarks(makeState()).socialContribution.sources[0].label;
  assert.match(label, /World Giving Index 2024/, "the 2024 edition is the last one CAF published");
  assert.match(label, /67% donated money/, "donated money is 67%, not the 52% helped-a-stranger rate");
  assert.match(label, /24% volunteered/);
  assert.match(label, /64% helped a stranger/);
  assert.match(label, /2023 data/, "the collection year is part of the claim, not just the edition");
});

// THE INVERSE OF THE TEST THIS REPLACES. Until v77 this asserted that 3
// pieces/day WAS the 50th percentile, 0 was the 90th and 12 the 10th — a whole
// 2-99 ladder derived from one published average, with no per-person
// distribution behind any rung. The average is real; the ranking was not.
test("environment is measured but carries no percentile, no range and no grade", () => {
  const b = getAllBenchmarks(makeState({ singleUsePlastics: 3 })).environment;
  assert.ok(b, "the aspect still produces a benchmark — it is measured, just not ranked");
  assert.equal(b.percentile, null, "no percentile");
  assert.equal(b.range, null, "no margin around a number that does not exist");
  assert.equal(b.population, null, "no population is claimed");
  assert.match(b.unranked, /average/, "the reason names the mean-is-not-a-distribution problem");
  assert.equal(gradeForBenchmark(b), null, "and therefore no letter grade");
});

test("environment still reports the plastic count and which side of the average it falls", () => {
  const light = getAllBenchmarks(makeState({ singleUsePlastics: 0 })).environment;
  const heavy = getAllBenchmarks(makeState({ singleUsePlastics: 12 })).environment;
  assert.match(light.notes.join(" "), /You use 0, far below that/);
  assert.match(light.notes.join(" "), /far below/, "a light user is placed below the average");
  assert.match(heavy.notes.join(" "), /far above/, "a heavy user is placed above it");
  // The band placement is ORDERED even though it is not a rank: a heavier user
  // can never be described as lighter than a lighter one.
  const bandOf = n => getAllBenchmarks(makeState({ singleUsePlastics: n }))
    .environment.notes[0].match(/You use \d+, (.*?)\.$/)[1];
  assert.deepEqual([0, 1, 2, 3, 4, 6, 20].map(bandOf), [
    "far below that",
    "far below that",
    "below that",
    "around that",
    "above that",
    "far above that",
    "far above that"
  ], "the placement is monotone: a heavier user is never described as lighter");
});

// THE INVERSE OF THE TEST THIS REPLACES. Until v64 this asserted that holding a
// retirement product RAISED the humanity's-future standing — the app's clearest
// case of ranking income and calling it contribution. A farmer with no pension
// could not reach a pension-holder's band no matter what they answered, because
// the two-stage design is band-locked.
test("humanity future is not ranked, and a pension cannot move it", () => {
  const invested = getAllBenchmarks(makeState({ longTermInvestments: true })).humanityFuture;
  const not = getAllBenchmarks(makeState({ longTermInvestments: false })).humanityFuture;
  assert.equal(invested.percentile, null, "no percentile");
  assert.equal(not.percentile, null, "no percentile");
  assert.equal(invested.population, null, "no population is claimed");
  assert.deepEqual(invested.notes, not.notes, "the pension must not change a single word shown");
  assert.match(invested.unranked, /not found Thai figures/, "the reason says what is missing");
  assert.doesNotMatch(invested.unranked, /\bv\d+/, "and tells no version history (2026-12-28)");
  assert.equal(gradeForBenchmark(invested), null, "and therefore no letter grade");
});

// The score still moves on the instrument — unranked must not mean unmeasured.
test("humanity future still responds to its own LFIS answers", () => {
  const low = getAllBenchmarks(makeState({}, { ...BASELINE, lfis: 0 })).humanityFuture;
  const high = getAllBenchmarks(makeState({}, { ...BASELINE, lfis: 20 })).humanityFuture;
  assert.ok(low.notes.some(n => /^0 of 20/.test(n)), "the raw reading is shown");
  assert.ok(high.notes.some(n => /^20 of 20/.test(n)), "the raw reading is shown");
});

// v65 added a sixth LFIS item, so this note's denominator stopped being a
// constant. A save predating the change carries no `lfisItems` and must keep
// reading /20 — restating an old baseline against six items would show the user
// a fifth of a drop they never experienced.
test("the LFIS note denominator follows the baseline, not the current instrument", () => {
  const old = getAllBenchmarks(makeState({}, { ...BASELINE, lfis: 15 })).humanityFuture;
  const now = getAllBenchmarks(makeState({}, { ...BASELINE, lfis: 15, lfisItems: 6 })).humanityFuture;
  assert.ok(old.notes.some(n => /^15 of 20/.test(n)), "a pre-v65 baseline stays on its own scale");
  assert.ok(now.notes.some(n => /^15 of 24/.test(n)), "a v65 baseline reads out of 24 — 6 items x 4");
  assert.equal(old.percentile, null, "still unranked either way");
  assert.equal(now.percentile, null, "still unranked either way");
});

// The note NAMES the things the number contains. On a pre-v65 baseline the
// sixth was never asked, so the prose has to shorten along with the
// denominator. The v65 tests above missed this because they only ever read the
// digits — found instead by loading the deployed site with a v64-shaped save.
test("the LFIS note does not claim maintaining is inside a five-item baseline", () => {
  const old = getAllBenchmarks(makeState({}, { ...BASELINE, lfis: 15 })).humanityFuture;
  const now = getAllBenchmarks(makeState({}, { ...BASELINE, lfis: 15, lfisItems: 6 })).humanityFuture;
  const noteOf = b => b.notes.find(n => /questions this app wrote itself/.test(n));
  assert.doesNotMatch(noteOf(old), /, and looking after things/, "a 5-item sum must not list a facet it never measured");
  assert.match(noteOf(old), /before the question about looking after things was added/, "and it says so, rather than quietly dropping the clause");
  assert.match(noteOf(now), /, and looking after things/, "a 6-item sum does contain it");
});

// --- STATE INTEGRATION ---

const SURVEY_DATA = {
  name: "Tester",
  age: "27",
  gender: "male",
  region: "Provinces",
  employment: "Office Worker",
  relationshipStatus: "Single",
  income: "15000",
  savingsRate: "10",
  digitalLiteracy: "60",
  weeklyLearningHours: "3",
  weeklyVigorousDays: "2",
  weeklyVigorousMins: "30",
  weeklyModerateDays: "0",
  weeklyModerateMins: "0",
  weeklyWalkingDays: "3",
  weeklyWalkingMins: "20",
  weight: "60",
  height: "170",
  sleepHours: "7",
  vegetablePortions: "2",
  waterLiters: "1.5",
  singleUsePlastics: "3",
  monthlyDonations: "100",
  volunteeringHours: "0",
  longTermInvestments: "false",
  cfpb: [2, 2, 2, 2, 2],
  jss: [1, 1, 1, 1],
  st5: [1, 0, 1, 0, 1],
  who5: [3, 4, 3, 4, 3],
  lsns: [3, 3, 3, 2, 3, 3],
  ucla: [1, 2, 1],
  ras: [4, 4, 4],
  gse: [3, 3, 3, 3, 3, 3],
  grit: [4, 3, 4, 3],
  ptm: [2, 2, 2, 2, 2],
  geb: [2, 2, 2, 2, 2, 2],
  lfis: [2, 2, 2, 2, 2]
};

test("submitOnboarding stores raw instrument sums as the benchmark baseline", () => {
  const m = new GameStateManager();
  m.submitOnboarding(structuredClone(SURVEY_DATA));
  const b = m.state.baseline;
  assert.ok(b && b.date);
  assert.equal(b.who5, 17);
  assert.equal(b.st5, 3);
  assert.equal(b.lsns, 17);
  assert.equal(b.ucla, 4);
  assert.equal(b.gse, 18);
  assert.equal(b.grit, 14);
  assert.equal(b.ras, null, "RAS is null for singles");

  const all = getAllBenchmarks(m.state);
  for (const key of ALL_ASPECTS) {
    assert.ok(all[key], `${key} benchmark computable after onboarding`);
  }
});

test("baseline survives save/reload and export/import", () => {
  const m = new GameStateManager();
  m.submitOnboarding(structuredClone(SURVEY_DATA));

  const reloaded = new GameStateManager();
  assert.equal(reloaded.state.baseline.who5, 17, "baseline persists through localStorage reload");

  const exported = m.exportState();
  installMockStorage();
  const fresh = new GameStateManager();
  fresh.importState(exported);
  assert.equal(fresh.state.baseline.gse, 18, "baseline persists through export/import");
});

// --- PERCENTILE RANGES (Phase 3c) ---

test("percentileRange widens by method and clamps to 1-99", () => {
  // distribution (real mean/SD) is tighter than an estimate
  assert.deepEqual(percentileRange(50, "distribution"), { low: 44, high: 56 });
  assert.deepEqual(percentileRange(50, "estimate"), { low: 40, high: 60 });
  // never leaves the 1-99 band at the extremes
  assert.deepEqual(percentileRange(3, "estimate"), { low: 1, high: 13 });
  assert.deepEqual(percentileRange(97, "estimate"), { low: 87, high: 99 });
  // an unknown method falls back to the medium margin of 10
  assert.deepEqual(percentileRange(50, "mystery"), { low: 40, high: 60 });
});

test("getAllBenchmarks attaches a range that brackets each percentile", () => {
  const all = getAllBenchmarks(makeState());
  for (const key of RANKED_ASPECTS) {
    const b = all[key];
    assert.ok(b.range, `${key} carries a range`);
    assert.ok(b.range.low >= 1 && b.range.high <= 99, `${key} range stays within 1-99`);
    assert.ok(b.range.low <= b.percentile && b.percentile <= b.range.high, `${key} range brackets its percentile`);
  }
});

test("null benchmarks carry no range (pre-baseline saves)", () => {
  const all = getAllBenchmarks(makeState({}, null));
  assert.equal(all.mental, null, "survey-only aspects stay null, not a ranged object");
});

// --- DEEP ASSESSMENT + FRIENDLIER PERCENTILES ---

// v205: answering more questions makes the SCORE steadier. It does not make the comparison group fit better, so a
// finished longer section no longer halves the range.
test("a finished longer section leaves the range as it was", () => {
  const range = (baseline) => getAllBenchmarks(makeState({}, baseline)).mental.range;
  assert.deepEqual(range({ ...BASELINE, deepDone: { mental: true } }), range(BASELINE));
});

test("percentileBand maps a percentile to a plain-language band", () => {
  assert.equal(percentileBand(95).key, "top10");
  assert.equal(percentileBand(90).key, "top10");
  assert.equal(percentileBand(80).key, "top25");
  assert.equal(percentileBand(65).key, "above");
  assert.equal(percentileBand(50).key, "around");
  assert.equal(percentileBand(30).key, "below");
  assert.equal(percentileBand(10).key, "bottom");
});

test("the full GSE-10 makes the personal-goals benchmark an exact distribution match", () => {
  const shortForm = getAllBenchmarks(makeState({}, { ...BASELINE, gse: 18 })).personalGoals;
  assert.equal(shortForm.method, "estimate");
  // GSE-10 raw 30 -> per-item 3.0, same reading as the short form but now exact.
  const deep = getAllBenchmarks(makeState({}, { ...BASELINE, deep: { gse10: 30 }, deepDone: { personalGoals: true } })).personalGoals;
  assert.equal(deep.method, "distribution");
  assert.ok(deep.notes.some(n => n.includes("all ten questions")));
});

test("grit note discloses the perseverance-only short form and prefers the full 12-item scale (#8)", () => {
  const shortForm = getAllBenchmarks(makeState({}, { ...BASELINE, gse: 18, grit: 14 })).personalGoals;
  assert.ok(
    shortForm.notes.some(n => /four questions about keeping at things/.test(n)),
    "onboarding grit is disclosed as the perseverance facet only"
  );
  const deep = getAllBenchmarks(makeState({}, { ...BASELINE, gse: 18, grit: 14, deep: { grit12: 48 } })).personalGoals;
  assert.ok(
    deep.notes.some(n => /full 12 questions/.test(n)),
    "with the deep Grit-12 present the note cites the full 12-item scale"
  );
});

test("income uses one shared cited model — the benchmark card matches incomePercentile (#9)", () => {
  assert.equal(incomePercentile(0, "Provinces"), 1, "zero income floors at the 1st percentile");
  assert.equal(incomePercentile(12900, "Provinces"), 50, "national median reads ~50th");
  assert.equal(incomePercentile(17400, "Bangkok"), 50, "Bangkok median reads ~50th");
  assert.ok(
    incomePercentile(6000, "Provinces") < incomePercentile(40000, "Provinces"),
    "percentile is monotonic in income"
  );
  // the on-page finance card is driven by the same function, not a second model
  const card = getAllBenchmarks(makeState({ income: 25000, region: "Provinces" })).finance;
  assert.equal(card.percentile, incomePercentile(25000, "Provinces"));
});

// --- v77: THE INCOME CALIBRATION IS AN IDENTITY, NOT A FREE PARAMETER ----

test("the income lognormal still reproduces the published LFS average wage", () => {
  // mean = median * exp(sigma^2 / 2). The published anchor is the LFS average
  // wage, 15,947 THB/mo (SOURCES.botWage), and the median/sigma pair exists to
  // reproduce it. A reviewer reading the old comment ("sigma 0.65 is a typical
  // wage dispersion... an estimate") reasonably concluded sigma was free and
  // proposed raising it to ~0.85 to match a mid-0.4s Gini. That would have
  // moved the implied mean to 18,513 against a published 15,947 -- breaking the
  // only genuinely sourced number in the model to fix an unsourced one.
  //
  // This test is what makes that impossible to do silently. If sigma or the
  // median changes, the other must move with it, or a new anchor must be cited
  // and this assertion updated deliberately.
  const PUBLISHED_LFS_MEAN_WAGE = 15947;
  assert.ok(Math.abs(impliedIncomeMean("Provinces") - PUBLISHED_LFS_MEAN_WAGE) < 60,
    `national lognormal implies a mean of ${Math.round(impliedIncomeMean("Provinces"))}, `
    + `which no longer matches the published ${PUBLISHED_LFS_MEAN_WAGE}`);

  // Bangkok is the same distribution scaled by the SES household ratio, so its
  // implied mean must land on the scaled wage, not the national one.
  const RATIO = 39100 / 29000;
  assert.ok(Math.abs(impliedIncomeMean("Bangkok") - PUBLISHED_LFS_MEAN_WAGE * RATIO) < 120,
    "the Bangkok median must stay the national one scaled by the published SES ratio");
});

test("the income model matches the published NSO wage brackets where it can, and is honest about where it cannot", () => {
  // THE FIRST EMPIRICAL CHECK ON THIS DISTRIBUTION. Until round 15 the model
  // was validated against a published MEAN only, which one free parameter can
  // always be tuned to hit. NSO Labour Force Survey Q4/2025 Table 3.7 publishes
  // the actual shape -- four wage brackets over 19.53 million employees -- so
  // the fit can now be measured rather than assumed.
  //
  //   https://www.nso.go.th/nsoweb/storage/survey_detail/2026/20260223141532_13518.pdf
  //
  // Shares below are renormalised over the 99.2% with a known wage (0.8% are
  // reported "unknown" and are not a bracket).
  //
  // WHAT THIS TEST IS FOR. Round 15's export recommended recalibrating sigma to
  // 0.7763 to match NESDC's income Gini of 0.417. Measured against these
  // brackets that change makes the fit WORSE -- 14 points off in the body
  // instead of 8 -- because 0.417 describes per-capita HOUSEHOLD income and
  // this field asks for INDIVIDUAL income. The recommendation was refused on
  // that evidence, and this test is what makes the refusal reproducible instead
  // of a claim in a document.
  const bands = [
    { edge: 10000, label: "under 10,000", nso: 27.1 },
    { edge: 15000, label: "10,000-14,999", nso: 32.5 },
    { edge: 30000, label: "15,000-29,999", nso: 29.7 },
    { edge: null, label: "over 30,000", nso: 9.9 }
  ];
  const known = bands.reduce((sum, b) => sum + b.nso, 0);

  let below = 0;
  const model = bands.map(b => {
    const upTo = b.edge === null ? 100 : incomePercentile(b.edge, "Provinces");
    const share = upTo - below;
    below = upTo;
    return share;
  });

  // The top bracket is the one that matters most and the one the model gets
  // right: a rank exists to say how many people you are above, and the people
  // above 30,000 are the whole of the upper tail. Tight, because this is where
  // a recalibration to a household-income Gini goes wrong first.
  const topObserved = bands[3].nso / known * 100;
  assert.ok(Math.abs(model[3] - topObserved) < 1.0,
    `the model puts ${model[3].toFixed(1)}% above 30,000 THB against a published `
    + `${topObserved.toFixed(1)}% -- the upper tail no longer matches the LFS`);

  // The body is knowingly off by up to ~8 points: the model is fitted to the
  // mean, not to these brackets. That is recorded rather than hidden, and this
  // bound stops it silently getting worse. It is NOT a licence to widen.
  bands.forEach((b, i) => {
    const observed = b.nso / known * 100;
    assert.ok(Math.abs(model[i] - observed) < 9,
      `bracket "${b.label}": model ${model[i].toFixed(1)}% vs published `
      + `${observed.toFixed(1)}% -- the calibration has drifted off the LFS shape`);
  });
});

test("no lognormal can fit the Thai wage body and its tail at once", () => {
  // The finding that survived round 15, stated as arithmetic rather than as an
  // opinion about model families. Fitting a lognormal FREELY to the four
  // published brackets -- both parameters loose, no anchor -- still cannot
  // reach the published 10.0% above 30,000 THB. The best fit understates the
  // top bracket by roughly half, because a lognormal's tail decays too fast.
  //
  // So the honest reading of the mean/Gini conflict is not "sigma is misset"
  // but "this family is the wrong shape at the top". Fixing it means a
  // heavier-tailed family or the published quantiles themselves -- a decision,
  // not a constant edit. Guarded here so a future recalibration cannot be sold
  // as having solved a problem that is structural.
  const cdf = (x, med, sigma) => normalCdf(Math.log(x), Math.log(med), sigma);
  const observed = [27.1, 32.5, 29.7, 9.9].map(v => v / 99.2);

  let best = { err: Infinity };
  for (let med = 10000; med <= 20000; med += 20) {
    for (let sigma = 0.30; sigma <= 1.20; sigma += 0.005) {
      const m = [
        cdf(10000, med, sigma),
        cdf(15000, med, sigma) - cdf(10000, med, sigma),
        cdf(30000, med, sigma) - cdf(15000, med, sigma),
        1 - cdf(30000, med, sigma)
      ];
      const err = m.reduce((sum, v, i) => sum + (v - observed[i]) ** 2, 0);
      if (err < best.err) best = { err, med, sigma, top: m[3] };
    }
  }

  assert.ok(best.top < observed[3] - 0.03,
    `a freely fitted lognormal reached ${(best.top * 100).toFixed(1)}% above 30,000 THB, `
    + `against a published ${(observed[3] * 100).toFixed(1)}% -- if this ever passes, the `
    + `family fits after all and round 15's structural finding needs revisiting`);
});

test("the sigma a Gini would imply is NOT the sigma this model uses", () => {
  // Documented so the conflict is visible in the suite rather than only in a
  // comment: these two calibration targets cannot both hold for a lognormal,
  // which is a statement about the model FAMILY, not a misset constant.
  // Gini = 2*Phi(sigma/sqrt(2)) - 1.
  const giniFor = sigma => 2 * normalCdf(sigma / Math.SQRT2, 0, 1) - 1;
  const sigmaHere = Math.sqrt(2 * Math.log(15947 / 12900));
  assert.ok(Math.abs(sigmaHere - 0.65) < 0.01, "the model's sigma is ~0.65");
  assert.ok(giniFor(sigmaHere) < 0.36,
    "and it implies a Gini around 0.35 — well below any published Thai income Gini");
  // If a Thai income Gini is ever verified against a primary source, this is
  // the arithmetic that converts it. See docs/research/round-15-income-dispersion.md.
  assert.ok(giniFor(0.85) > 0.44, "a mid-0.4s Gini would need sigma near 0.85");
});
