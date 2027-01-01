// Tests for the rule-based, profile-aware suggestion engine (node --test)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getAspectSuggestions, getTopSuggestions, getMentalHealthNotice,
  rankPledgesByGrade, isPriorityPledge
} from "../suggestions.js";
import { ASPECT_KEYS, getAspectDetail } from "../aspects.js";

// A deliberately weak profile/baseline so every aspect has low components.
const WEAK_PROFILE = {
  income: 8000,
  region: "Provinces",
  gender: "male",
  employment: "Office Worker",
  relationshipStatus: "Single",
  savingsRate: 0,
  digitalLiteracy: 20,
  weeklyLearningHours: 0.5,
  weeklyVigorousDays: 0,
  weeklyVigorousMins: 0,
  weeklyModerateDays: 0,
  weeklyModerateMins: 0,
  weeklyWalkingDays: 1,
  weeklyWalkingMins: 10,
  weight: 85,
  height: 170,
  sleepHours: 5,
  vegetablePortions: 1,
  waterLiters: 0.5,
  singleUsePlastics: 12,
  monthlyDonations: 0,
  volunteeringHours: 0,
  longTermInvestments: false
};

const WEAK_BASELINE = {
  date: "2026-06-01T00:00:00.000Z",
  cfpb: 5, jss: 12, st5: 8, who5: 8, lsns: 8, ucla: 8,
  ras: null, gse: 10, grit: 8, ptm: 5, geb: 6, lfis: 5
};

function makeState(overrides = {}) {
  return {
    profile: { ...WEAK_PROFILE, ...(overrides.profile || {}) },
    baseline: "baseline" in overrides ? overrides.baseline : { ...WEAK_BASELINE, ...(overrides.baselinePatch || {}) },
    aspects: { finance: 20, physical: 25, mental: 30, relationships: 30, personalGoals: 30, socialContribution: 15, environment: 20, humanityFuture: 15 },
    snapshots: []
  };
}

test("every aspect yields well-formed suggestions for a weak profile", () => {
  const state = makeState();
  for (const key of ASPECT_KEYS) {
    const suggestions = getAspectSuggestions(state, key);
    assert.ok(suggestions.length > 0, `${key} has suggestions`);
    suggestions.forEach(s => {
      assert.equal(s.aspect, key);
      assert.ok(s.title && s.text, `${key} suggestion carries title + text`);
      assert.ok(s.componentKey && s.componentLabel, `${key} suggestion names its component`);
      assert.ok(s.componentValue >= 0 && s.componentValue < 70, `${key} targets a weak component`);
    });
  }
  assert.deepEqual(getAspectSuggestions(state, "notAnAspect"), []);
});

// v67 / round 9, rewritten in v68. An unscored component cannot move any score,
// so advising action on one is advice with no measurement behind it. `security`
// was the live case: it read 0 for every user without a pension, which made an
// informational field the weakest component and therefore the FIRST suggestion
// most people saw — and the advice was to buy a tax-deduction product that
// returns nothing below the tax threshold.
//
// HONEST LIMITATION: v68 deleted that component, so no `scored: false`
// component exists today and the first assertion below currently passes
// VACUOUSLY. It is kept deliberately — the guard in getAspectSuggestions is
// what stops the pattern returning, and this is the assertion that fires the
// moment someone adds an unscored component with a matching rule. The second
// assertion is not vacuous and is the one carrying weight right now.
test("no suggestion ever targets an unscored component", () => {
  const state = makeState();
  const unscored = [];
  for (const key of ASPECT_KEYS) {
    const byKey = new Map(getAspectDetail(state, key).components.map(c => [c.key, c]));
    for (const s of getAspectSuggestions(state, key)) {
      if (byKey.get(s.componentKey)?.scored === false) unscored.push(`${key}.${s.componentKey}`);
    }
  }
  assert.deepEqual(unscored, [], "an unscored component must never be advised on");
  assert.ok(getAspectSuggestions(state, "humanityFuture").length > 0, "scored components still suggest");
});

test("no suggestion anywhere recommends buying a financial product", () => {
  const state = makeState();
  const all = ASPECT_KEYS.flatMap(k => getAspectSuggestions(state, k));
  // \b matters: a bare /SSF/i also matches "stre-SSF-ul", which is how the
  // first version of this test failed against the stress suggestion.
  const offenders = all.filter(s => /\bSSF\b|\bRMF\b|index fund|long-term investing/i.test(`${s.title} ${s.text}`));
  assert.deepEqual(offenders, [], "product-specific financial advice must not reach a user");
});

test("suggestions are ordered weakest component first", () => {
  const suggestions = getAspectSuggestions(makeState(), "physical");
  const values = suggestions.map(s => s.componentValue);
  assert.deepEqual(values, [...values].sort((a, b) => a - b));
});

test("healthy components (>=70) produce no suggestion", () => {
  // Re-pointed in v76. This used to prove the rule by feeding it a healthy
  // savings rate — but saving stopped being a component in that release, so the
  // assertion became true for the wrong reason and would have passed even if
  // the threshold had been deleted outright. Plastics is a live component with
  // the same shape: 0 pieces/day scores 100, comfortably over the 70 cutoff.
  const state = makeState({ profile: { singleUsePlastics: 0 } });
  const environment = getAspectSuggestions(state, "environment");
  assert.ok(!environment.some(s => s.componentKey === "plastic"),
    "a healthy component must not be suggested");
  // And the guard against a vacuous pass: the same component IS suggested when
  // it is genuinely weak, so the assertion above is about the threshold.
  const weak = makeState({ profile: { singleUsePlastics: 10 } });
  assert.ok(getAspectSuggestions(weak, "environment").some(s => s.componentKey === "plastic"),
    "a weak component must still be suggested");
});

test("activity advice adapts to region", () => {
  const bkk = getAspectSuggestions(makeState({ profile: { region: "Bangkok" } }), "physical")
    .find(s => s.componentKey === "activity");
  const prov = getAspectSuggestions(makeState(), "physical")
    .find(s => s.componentKey === "activity");
  assert.match(bkk.text, /the train/, "Bangkok advice mentions transit walking");
  assert.doesNotMatch(prov.text, /the train/, "Provinces advice does not assume a train");
  assert.notEqual(bkk.text, prov.text);
});

test("income advice adapts to employment status", () => {
  const byEmployment = emp => getAspectSuggestions(
    makeState({ profile: { employment: emp } }), "finance"
  ).find(s => s.componentKey === "income");
  const student = byEmployment("Student");
  const freelancer = byEmployment("Freelancer");
  const office = byEmployment("Office Worker");
  assert.match(student.text, /internship/i);
  assert.match(freelancer.text, /rates|client/i);
  assert.notEqual(student.text, office.text);
});

test("romantic suggestion appears only for coupled users", () => {
  const single = getAspectSuggestions(makeState(), "relationships");
  assert.ok(!single.some(s => s.componentKey === "ras"));
  const coupled = getAspectSuggestions(makeState({
    profile: { relationshipStatus: "Coupled" },
    baselinePatch: { ras: 6 }
  }), "relationships");
  assert.ok(coupled.some(s => s.componentKey === "ras"), "coupled + low RAS gets the date suggestion");
});

test("getTopSuggestions caps the list and dedupes by aspect", () => {
  const top = getTopSuggestions(makeState(), 3);
  assert.equal(top.length, 3);
  const aspects = top.map(s => s.aspect);
  assert.equal(new Set(aspects).size, aspects.length, "one suggestion per aspect");
  const values = top.map(s => s.componentValue);
  assert.deepEqual(values, [...values].sort((a, b) => a - b), "weakest aspects surface first");
});

// --- Grade-driven pledge ordering (Phase 4) ---
// Templates carry an `aspect`; grades score each aspect A–F; the ranker joins
// them so a D/F aspect surfaces its pledges first. These pin the join without
// a DOM. Tagged aspects: savings→finance, plastics→environment, water/sleep/
// veg→physical, learning→personalGoals, donations→socialContribution.

test("rankPledgesByGrade surfaces pledges for the lowest-graded aspects first", () => {
  const grades = {
    finance: { grade: "A" }, physical: { grade: "B" }, environment: { grade: "F" },
    socialContribution: { grade: "C" }, personalGoals: { grade: "B" }
  };
  // Attention: plastics(F=5) > donations(C=2) > water(B=1) > savings(A=0).
  const ranked = rankPledgesByGrade(["savings", "water", "plastics", "donations"], grades);
  assert.deepEqual(ranked, ["plastics", "donations", "water", "savings"]);
});

test("rankPledgesByGrade is stable within a tie and passes through with no grades", () => {
  const ids = ["water", "sleep", "veg"]; // all physical — always tied
  assert.deepEqual(rankPledgesByGrade(ids, { physical: { grade: "C" } }), ids);
  assert.deepEqual(rankPledgesByGrade(ids, {}), ids, "no grades keeps catalog order");
  assert.deepEqual(rankPledgesByGrade(ids, null), ids, "null grades keeps catalog order");
});

test("an ungraded aspect ranks as typical, never ahead of a graded-weak one", () => {
  // personalGoals not yet assessed (null) must not jump ahead of a D aspect.
  const grades = { environment: { grade: "D" }, personalGoals: null };
  assert.deepEqual(rankPledgesByGrade(["learning", "plastics"], grades), ["plastics", "learning"]);
});

test("isPriorityPledge flags only pledges for D/F aspects", () => {
  assert.equal(isPriorityPledge("plastics", { environment: { grade: "F" } }), true);
  assert.equal(isPriorityPledge("plastics", { environment: { grade: "D" } }), true);
  assert.equal(isPriorityPledge("plastics", { environment: { grade: "C" } }), false);
  assert.equal(isPriorityPledge("savings", { finance: { grade: "A" } }), false);
  assert.equal(isPriorityPledge("learning", { personalGoals: null }), false, "ungraded is not priority");
  assert.equal(isPriorityPledge("notATemplate", {}), false, "an unknown template is never priority");
});

// --- Finding #4: duty-of-care mental-health notice ---
// Fires on the established clinical cutoffs, silent otherwise:
//   WHO-5 raw <= 12 / 25  (depression-screening cutoff)
//   ST-5  raw >= 8  / 15  (Thai DMH high-stress band)

test("mental-health notice: none without a baseline", () => {
  assert.equal(getMentalHealthNotice(null), null);
  assert.equal(getMentalHealthNotice({}), null);
  assert.equal(getMentalHealthNotice({ baseline: null }), null);
});

test("mental-health notice: healthy screeners stay silent", () => {
  assert.equal(getMentalHealthNotice({ baseline: { who5: 20, st5: 3 } }), null);
});

test("mental-health notice: low WHO-5 (raw 12, the cutoff) fires", () => {
  const n = getMentalHealthNotice({ baseline: { who5: 12, st5: 3 } });
  assert.ok(n, "expected a notice at WHO-5 raw 12");
  assert.equal(n.lowWellbeing, true);
  assert.equal(n.highStress, false);
  assert.equal(n.resources[0].tel, "1323"); // DMH hotline first
});

test("mental-health notice: WHO-5 raw 13 is above the cutoff — silent", () => {
  assert.equal(getMentalHealthNotice({ baseline: { who5: 13, st5: 3 } }), null);
});

test("mental-health notice: high ST-5 (raw 8, band floor) fires", () => {
  const n = getMentalHealthNotice({ baseline: { who5: 20, st5: 8 } });
  assert.ok(n, "expected a notice at ST-5 raw 8");
  assert.equal(n.highStress, true);
  assert.equal(n.lowWellbeing, false);
});

test("mental-health notice: ST-5 raw 7 is below the band — silent", () => {
  assert.equal(getMentalHealthNotice({ baseline: { who5: 20, st5: 7 } }), null);
});

test("mental-health notice: both screeners flag together; each resource has a phone", () => {
  const n = getMentalHealthNotice({ baseline: { who5: 4, st5: 12 } });
  assert.ok(n);
  assert.equal(n.lowWellbeing, true);
  assert.equal(n.highStress, true);
  assert.equal(n.resources.length, 3);
  for (const r of n.resources) {
    assert.ok(r.label, "resource has a label");
    assert.ok(r.tel, "resource has a tel");
  }
  assert.deepEqual(n.resources.map(r => r.tel), ["1323", "02-113-6789", "1669"]);
});

test("mental-health notice: NaN/absent screener is ignored, not treated as concern", () => {
  assert.equal(getMentalHealthNotice({ baseline: { who5: NaN, st5: undefined } }), null);
  assert.ok(getMentalHealthNotice({ baseline: { st5: 10 } }), "a single high screener still fires");
});

test("mental-health notice: the weak default profile (who5 8 / st5 8) triggers", () => {
  assert.ok(getMentalHealthNotice(makeState()), "weak baseline crosses both cutoffs");
});
