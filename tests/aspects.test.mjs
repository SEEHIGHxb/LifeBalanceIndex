// Tests for aspect detail pages: components and trend series (node --test)
import { test } from "node:test";
import assert from "node:assert/strict";
import { getAspectDetail, getAspectConfidence, ASPECT_KEYS, ASPECT_META } from "../aspects.js";
import { NUMERIC_FIELD_KEYS, INSTRUMENT_KEYS } from "../validation.js";

const allProvided = v => Object.fromEntries(NUMERIC_FIELD_KEYS.map(k => [k, v]));
const allAnswered = v => Object.fromEntries(INSTRUMENT_KEYS.map(k => [k, v]));

const PROFILE = {
  income: 15000,
  region: "Provinces",
  gender: "male",
  relationshipStatus: "Single",
  savingsRate: 10,
  digitalLiteracy: 60,
  weeklyLearningHours: 5,
  weeklyVigorousDays: 2,
  weeklyVigorousMins: 30,
  weeklyModerateDays: 0,
  weeklyModerateMins: 0,
  weeklyWalkingDays: 3,
  weeklyWalkingMins: 20,
  weight: 60,
  height: 170,
  sleepHours: 8,
  vegetablePortions: 5,
  waterLiters: 2.5,
  singleUsePlastics: 0,
  monthlyDonations: 500,
  volunteeringHours: 4,
  longTermInvestments: true
};

const BASELINE = {
  date: "2026-07-03T00:00:00.000Z",
  cfpb: 10, jss: 4, st5: 3, who5: 17, lsns: 17, ucla: 4,
  ras: null, gse: 18, grit: 14, ptm: 10, geb: 12, lfis: 10
};

const SNAPSHOTS = [
  { date: "2026-06-19T00:00:00.000Z", aspects: { physical: 40, finance: 50 } },
  { date: "2026-06-26T00:00:00.000Z", aspects: { physical: 45, finance: 52 } },
  { date: "2026-07-03T00:00:00.000Z", aspects: { physical: 48, finance: 55 } }
];

function makeState(overrides = {}) {
  return {
    profile: { ...PROFILE, ...(overrides.profile || {}) },
    baseline: "baseline" in overrides ? overrides.baseline : BASELINE,
    aspects: { finance: 55, physical: 48, mental: 60, relationships: 62, personalGoals: 58, socialContribution: 45, environment: 50, humanityFuture: 35 },
    snapshots: "snapshots" in overrides ? overrides.snapshots : SNAPSHOTS
  };
}

test("getAspectDetail rejects unknown keys and covers all aspects", () => {
  assert.equal(getAspectDetail(makeState(), "notAnAspect"), null);
  for (const key of ASPECT_KEYS) {
    const d = getAspectDetail(makeState(), key);
    assert.ok(d, `${key} detail exists`);
    assert.equal(d.key, key);
    assert.equal(d.label, ASPECT_META[key].label);
    assert.ok(d.components.length > 0, `${key} has components with a full baseline`);
    d.components.forEach(c => {
      assert.ok(c.value >= 0 && c.value <= 100, `${key}/${c.label} in 0-100`);
      assert.ok(c.label && c.detail, `${key} components carry label + detail`);
    });
  }
});

test("trend maps snapshots to the aspect's values in order", () => {
  const d = getAspectDetail(makeState(), "physical");
  assert.deepEqual(d.trend.map(t => t.value), [40, 45, 48]);
  assert.equal(d.trend[0].date, SNAPSHOTS[0].date);
  assert.deepEqual(getAspectDetail(makeState({ snapshots: [] }), "physical").trend, []);
});

test("trend treats missing aspect values in old snapshots as 0", () => {
  const d = getAspectDetail(makeState(), "mental"); // not present in SNAPSHOTS
  assert.deepEqual(d.trend.map(t => t.value), [0, 0, 0]);
});

test("survey-only aspects degrade gracefully without a baseline", () => {
  const noBase = makeState({ baseline: null });
  assert.equal(getAspectDetail(noBase, "mental").components.length, 0);
  assert.equal(getAspectDetail(noBase, "relationships").components.length, 0);
  // Mixed aspects keep their profile-derived components
  const physical = getAspectDetail(noBase, "physical");
  assert.ok(physical.components.length >= 3);
  assert.ok(physical.components.some(c => c.label === "Sleep duration"), "sleep falls back to duration-only without JSS baseline");
  assert.equal(getAspectDetail(noBase, "mental").benchmark, null);
});

test("physical components mirror the state.js scoring formulas", () => {
  const d = getAspectDetail(makeState(), "physical");
  const byLabel = Object.fromEntries(d.components.map(c => [c.label, c.value]));
  // MET = 8*2*30 + 3.3*3*20 = 678 -> 40 + (78/2400)*40 = 41.3 -> 41
  assert.equal(byLabel["Activity"], 41);
  // BMI 60/1.7^2 = 20.8 -> ideal band
  assert.equal(byLabel["BMI"], 100);
  // Sleep: duration 8h -> 100; quality 100 - 4*5 = 80 -> 90
  assert.equal(byLabel["Sleep"], 90);
  // Nutrition: 5 portions + 2.5L -> 100
  assert.equal(byLabel["Vegetables and water"], 100);
});

test("body composition is omitted (not faked at 50) when weight/height missing", () => {
  const d = getAspectDetail(makeState({ profile: { weight: 0, height: 0 } }), "physical");
  const labels = d.components.map(c => c.label);
  assert.ok(!labels.includes("BMI"), "no fabricated BMI row without measurements");
  // The rest of the physical breakdown is unaffected and still valid.
  assert.ok(d.components.length > 0);
  d.components.forEach(c => assert.ok(c.value >= 0 && c.value <= 100));
});

test("mental components convert raw WHO-5 and ST-5 correctly", () => {
  const d = getAspectDetail(makeState(), "mental");
  const byLabel = Object.fromEntries(d.components.map(c => [c.label, c.value]));
  assert.equal(byLabel["Well-being (WHO-5)"], 68); // 17*4
  assert.equal(byLabel["Low stress (ST-5)"], 70); // 100 - 3*10
});

test("RAS component appears only for coupled users with RAS data", () => {
  const single = getAspectDetail(makeState(), "relationships");
  assert.ok(!single.components.some(c => c.label.startsWith("Romantic")));
  const coupled = getAspectDetail(makeState({
    profile: { relationshipStatus: "Coupled" },
    baseline: { ...BASELINE, ras: 12 }
  }), "relationships");
  const ras = coupled.components.find(c => c.label.startsWith("Romantic"));
  assert.ok(ras, "coupled + RAS data adds the romantic component");
  assert.equal(ras.value, 75); // (12-3)/12*100
});

// v68 retired the "Long-term security" row along with the question behind it.
// The two tests that used to live here asserted its binary value and its null
// confidence; both are gone rather than inverted, because an assertion that a
// deleted row is absent tells a future reader nothing it could act on. What
// DOES need pinning is that `longTermInvestments` survives as a stored fact for
// the Midori connector while reaching no score and no screen.
test("longTermInvestments is stored but reaches no component and no score", () => {
  const on = getAspectDetail(makeState({ profile: { longTermInvestments: true } }), "humanityFuture");
  const off = getAspectDetail(makeState({ profile: { longTermInvestments: false } }), "humanityFuture");
  assert.equal(on.components.find(c => c.key === "security"), undefined, "the row is gone");
  assert.deepEqual(on.components.map(c => c.value), off.components.map(c => c.value), "and the flag moves nothing");
  assert.equal(on.score, off.score);
});

// v65 took the LFIS from 5 items to 6, so a stored sum now has two possible
// scales and the number alone cannot say which. These two tests exist because
// the change is otherwise silent: every pre-v65 fixture in this suite passed
// unaltered, which is the correct behaviour and precisely why the new
// behaviour needed coverage of its own.
test("an LFIS baseline without lfisItems is read on the pre-v65 0-20 scale", () => {
  const d = getAspectDetail(makeState({ baseline: { ...BASELINE, lfis: 10 } }), "humanityFuture");
  const lfis = d.components.find(c => c.label.startsWith("Future orientation"));
  assert.equal(lfis.value, 50, "10 of 20 is half — an old baseline must not be restated against 6 items");
  assert.match(lfis.detail, /^10 of 20/);
});

test("an LFIS baseline recording six items is read on the 0-24 scale", () => {
  const d = getAspectDetail(makeState({ baseline: { ...BASELINE, lfis: 10, lfisItems: 6 } }), "humanityFuture");
  const lfis = d.components.find(c => c.label.startsWith("Future orientation"));
  assert.equal(lfis.value, 42, "10 of 24 — FREQ_5 scores 0-4, so six items max at 24, not 25");
  assert.match(lfis.detail, /^10 of 24/);
});

test("finance components include the benchmark-based income standing", () => {
  const d = getAspectDetail(makeState(), "finance");
  const income = d.components.find(c => c.label === "Income");
  // The value the score uses, not the percentile beside it (v205): the two sat under one name.
  assert.ok(income && income.value >= 1 && income.value <= 99);
  assert.match(income.detail, /Average pay is 50/);
  // v76: saving is no longer a scored bar. It moved to `facts`, alongside
  // runway, when round 14 removed the term that scored it - so its absence
  // from `components` is the assertion, and the fact carries no 0-100 value.
  assert.equal(d.components.find(c => c.key === "savings"), undefined,
    "the savings bar outlived the term that scored it");
  const savings = d.facts.find(f => f.key === "savings");
  assert.ok(savings, "saving is still reported, just not ranked");
  assert.equal(savings.value, undefined, "a fact must carry no bar value");
});

// --- CONFIDENCE (Phase 2a) ---

test("confidence is unknown (null tier) when coverage was never captured", () => {
  // The default fixtures carry no profile.provided / baseline.answered.
  const d = getAspectDetail(makeState(), "mental");
  assert.equal(d.confidence.tier, null);
  assert.equal(d.confidence.total, 0);
  d.components.forEach(c => assert.equal(c.confidence, null, `${c.key} has no chip without coverage`));
  assert.equal(getAspectConfidence(makeState(), "finance").tier, null);
});

test("confidence is 'high' when every input was answered/provided", () => {
  const state = makeState({
    profile: { provided: allProvided(true) },
    baseline: { ...BASELINE, answered: allAnswered(true) }
  });
  const c = getAspectConfidence(state, "mental");
  assert.equal(c.tier, "high");
  assert.deepEqual([c.answered, c.total], [2, 2]); // who5 + st5
  const d = getAspectDetail(state, "mental");
  d.components.forEach(x => assert.equal(x.confidence, "high"));
});

test("confidence is 'estimated' when all inputs came from defaults", () => {
  const state = makeState({
    profile: { provided: allProvided(false) },
    baseline: { ...BASELINE, answered: allAnswered(false) }
  });
  assert.equal(getAspectConfidence(state, "mental").tier, "estimated");
  assert.equal(getAspectDetail(state, "finance").confidence.tier, "estimated");
});

test("confidence is 'partial' when some inputs answered and some defaulted", () => {
  const state = makeState({
    profile: { provided: allProvided(true) },
    baseline: { ...BASELINE, answered: { ...allAnswered(true), st5: false } }
  });
  const c = getAspectConfidence(state, "mental");
  assert.equal(c.tier, "partial");
  assert.deepEqual([c.answered, c.total], [1, 2]);
  const byKey = Object.fromEntries(getAspectDetail(state, "mental").components.map(x => [x.key, x.confidence]));
  assert.equal(byKey.who5, "high");
  assert.equal(byKey.st5, "estimated");
});

test("relationships confidence counts RAS only for coupled users", () => {
  const answered = allAnswered(true);
  const single = makeState({
    profile: { relationshipStatus: "Single", provided: allProvided(true) },
    baseline: { ...BASELINE, answered }
  });
  assert.equal(getAspectConfidence(single, "relationships").total, 2); // lsns + ucla
  const coupled = makeState({
    profile: { relationshipStatus: "Coupled", provided: allProvided(true) },
    baseline: { ...BASELINE, ras: 12, answered }
  });
  assert.equal(getAspectConfidence(coupled, "relationships").total, 3); // + ras
});

test("an untracked profile field never affects the confidence tier", () => {
  const state = makeState({
    profile: { provided: allProvided(true) },
    baseline: { ...BASELINE, answered: allAnswered(true) }
  });
  // Only weeklyLearningHours + lfis are tracked; longTermInvestments is not —
  // and since v68 it has no component at all, so the count must stay at 2
  // rather than falling to it by accident.
  assert.equal(getAspectConfidence(state, "humanityFuture").total, 2);
});
