// Tests for the methodology page (#/methodology): the score-stability readout
// and the transparency guarantees the page exists to provide — citations for
// validated instruments and an explicit disclosure for app-authored ones.
import { test } from "node:test";
import assert from "node:assert/strict";

// Globals must exist before importing any view (views/helpers.js pulls in
// state.js). Same minimal stub approach as views-xss.test.mjs.
globalThis.localStorage = {
  store: {},
  getItem(k) { return Object.hasOwn(this.store, k) ? this.store[k] : null; },
  setItem(k, v) { this.store[k] = String(v); },
  removeItem(k) { delete this.store[k]; }
};
const captured = { html: "" };
globalThis.document = {
  getElementById: () => ({
    set innerHTML(v) { captured.html = v; },
    get innerHTML() { return captured.html; },
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {}
  })
};

const { scoreStability, renderMethodology, COMPARISON_SAMPLES } = await import("../views/methodology.js");
const { getAllBenchmarks } = await import("../benchmarks.js");
const { methodTag } = await import("../views/helpers.js");

// methodTag falls back to `return tags[method] || method`, so a benchmark
// method with no entry does not render blank — it renders its own raw key.
// That is a quieter failure than a blank, not a safer one: v41's `norms` would
// have printed the untranslated word "norms" to Thai users. Every method
// benchmarks.js can emit must resolve to a real label.
test("every benchmark method has a label, and norms is not just distribution", () => {
  // `estimate` is excluded from the raw-key check because its English label IS
  // the word "estimate" — it is mapped, it just maps to itself in this
  // language. Its Thai coverage is enforced by tests/i18n-coverage.test.mjs.
  for (const m of ["norms", "distribution"]) {
    assert.notEqual(methodTag(m), m, `method "${m}" renders its raw key instead of a label`);
  }
  assert.equal(methodTag("estimate"), "estimate", "still mapped, just to itself in English");
  assert.notEqual(methodTag("norms"), methodTag("distribution"),
    "a table lookup and a normal approximation must not claim to be the same thing");
});

test("scoreStability is null without check-ins and averages absolute shifts with them", () => {
  assert.equal(scoreStability(null), null);
  assert.equal(scoreStability({ checkins: [] }), null);
  assert.equal(scoreStability({ checkins: [{ date: "2026-01-01", sums: {}, shifts: {} }] }), null);

  const state = {
    checkins: [
      { date: "2026-01-01", sums: {}, shifts: { mental: -4, relationships: 2 } },
      { date: "2026-02-01", sums: {}, shifts: { mental: 6 } }
    ]
  };
  // |−4| + |2| + |6| over 3 shifts = 4.
  assert.deepEqual(scoreStability(state), { count: 2, avg: 4 });
});

test("the methodology page cites validated instruments and discloses app-authored ones", () => {
  renderMethodology("main-view", { checkins: [] });
  const html = captured.html;
  assert.match(html, /consumerfinance\.gov/, "CFPB citation present");
  assert.match(html, /Jenkins et al\./, "JSS citation present");
  assert.match(html, /Schwarzer & Jerusalem|Schwarzer &amp; Jerusalem/, "GSE citation present");
  assert.match(html, /This app wrote these questions itself/, "unstandardized aspects are disclosed, not dressed up");
  assert.match(html, /It cannot diagnose anything/, "disclaimer present");
  assert.match(html, /Complete a monthly re-assessment/, "stability placeholder shown without check-ins");
});

// The app's stated non-goal. Deliberately a test and not merely a comment: this
// sentence is the guardrail on every percentile, grade and index the app
// prints, and it must not be quietly dropped in some future copy edit.
test("the methodology page states what the app does not measure", () => {
  renderMethodology("main-view", { checkins: [] });
  const html = captured.html;
  assert.match(html, /does not measure: your worth/, "the non-goal is stated outright");
  assert.match(html, /come from your answers and from what is around you/,
    "it says what the numbers ARE built from, not only what they are not");
  assert.match(html, /does not judge the person in it/,
    "a low score is explicitly disclaimed as a verdict on the person");
  assert.match(html, /class="aspect-blurb methodology-nongoal"/,
    "the statement is set apart, not styled as fine print");
});

// The provenance table is the app's answer to "compared with whom?" — the
// single question a percentile is meaningless without. Pinned as a test for the
// same reason as the non-goal above: it is the honesty guarantee on eight
// printed ranks, and it must not be lost in a future copy edit.
test("the methodology page names the reference sample behind every comparison", () => {
  renderMethodology("main-view", { checkins: [] });
  const html = captured.html;
  assert.match(html, /Who you are actually compared with/, "the section exists");
  assert.match(html, /provenance-table/, "rendered as a table, not buried in prose");
  // Each aspect's row names the sample it is compared against.
  assert.match(html, /Labour Force Survey/, "finance names its Thai wage source");
  assert.match(html, /representative German sample/, "mental names the German WHO-5 sample");
  assert.match(html, /25-country pooled norms/, "personal goals names the pooled GSE norm");
  assert.match(html, /World Giving Index/, "social contribution names CAF");
  // The unranked row is visually and semantically distinct.
  assert.match(html, /provenance-unranked/, "the unranked row is marked, not styled like the rest");
  assert.match(html, /ages 57-85/, "the wrong-population problem is stated with the actual age band");
});

// v43. The relationships row gained a second reference — an all-ages English
// survey whose bands the aspect is now placed against. The risk this test pins
// is that "we found a real population" quietly slides into "so we can rank you
// after all". The row must keep saying it does not rank, and the page must keep
// explaining why three bands cannot become a percentile.
test("the relationships row adds the banded reference without claiming a rank", () => {
  renderMethodology("main-view", { checkins: [] });
  const html = captured.html;
  assert.match(html, /Community and Engagement Survey 2025\/26/, "the banded reference is named");
  assert.match(html, /160,813/, "with the sample size that makes it worth citing");
  assert.match(html, /Tables C4 and C5/, "and the actual tables, so it can be checked");
  assert.match(html, /Not ranked — band placement only/, "the claim column still says no rank");
  assert.match(html, /provenance-unranked/, "the row stays visually marked as unranked");
  assert.match(html, /which of these three groups your score falls in, and nothing finer/, "why a band cannot become a percentile");
  // The age gradient is the empirical case for withholding the rank, not
  // decoration — losing it would leave the refusal looking merely cautious.
  assert.match(html, /11% of people aged 16 to 24/, "the age gradient is stated");
  assert.match(html, /6% of those aged 65 to 74/, "in both directions");
});

// v41. The mental row is now the only one read out of a published percentile
// table, and the only one stratified by the user's age — but the sample is
// still German. The honest-labelling constraint on this release is that better
// precision must not be allowed to read as better relevance, so both halves are
// pinned: the table/age-band claim AND the admission that it changes nothing
// about the population mismatch.
test("the mental row names the age-banded table without overselling it", () => {
  renderMethodology("main-view", { checkins: [] });
  const html = captured.html;
  assert.match(html, /Kliem et al\. 2025, Table 2/, "the table the percentile is read from is named");
  assert.match(html, /Germany · adults, by age band/, "the row says the comparison is age-stratified");
  assert.match(html, /Ranked from a published table/, "the claim is distinguished from a fitted rank");
  assert.match(html, /do not show where you stand among people in Thailand/,
    "precision is not allowed to pass for relevance");
  assert.match(html, /the same as you or lower/, "what the table gives is stated");
});

test("the methodology page states that no representative Thai norm exists", () => {
  renderMethodology("main-view", { checkins: [] });
  const html = captured.html;
  assert.match(html, /we have not found a Thai general-adult table/,
    "the finding that drove this disclosure is stated outright, not implied");
  assert.match(html, /come from older adults in the US and Europe/,
    "the reason for withholding the relationships rank is given in plain language");
});

test("the stability line reports count and average once check-ins exist", () => {
  renderMethodology("main-view", {
    checkins: [{ date: "2026-01-01", sums: {}, shifts: { mental: 3, personalGoals: -5 } }]
  });
  assert.match(captured.html, /shifted by an average of 4 points/, "average |3|,|−5| = 4");
});

// --- v77: THE PROVENANCE TABLE MUST AGREE WITH WHAT THE CODE RETURNS -----

test("no provenance row claims a rank the benchmark does not produce", () => {
  // The defect this exists to catch shipped in v77 itself. Environment's rank
  // was removed from benchmarks.js, and this table went on saying "Band
  // placement" — which RANK_LABELS documents as "placed AND ranked inside the
  // band" — while the aspect page next to it said "Not ranked against a
  // population". Copy asserting a rank the code no longer produces is the same
  // class of defect the release was about, one file over.
  const state = {
    profile: {
      income: 15000, region: "Provinces", gender: "male", weight: 60, height: 170,
      weeklyWalkingDays: 3, weeklyWalkingMins: 20, monthlyDonations: 100,
      volunteeringHours: 2, singleUsePlastics: 3, longTermInvestments: false, age: 40
    },
    baseline: {
      cfpb: 10, jss: 6, st5: 4, who5: 15, lsns: 17, ucla: 4, ras: 9,
      gse: 18, grit: 24, ptm: 10, geb: 12, lfis: 10, lfisItems: 6,
      citacc: 12, citlearn: 9
    }
  };
  const benchmarks = getAllBenchmarks(state);
  const RANKED = new Set(["ranked", "table"]);
  const KEY = {
    Finance: "finance", Physical: "physical", Mental: "mental",
    Relationships: "relationships", "Personal Goals": "personalGoals",
    "Social Contribution": "socialContribution", Environment: "environment",
    "Humanity's Future": "humanityFuture"
  };
  for (const row of COMPARISON_SAMPLES) {
    const key = KEY[row.aspect];
    assert.ok(key, `provenance row "${row.aspect}" does not map to an aspect key`);
    const ranks = Number.isFinite((benchmarks[key] || {}).percentile);
    assert.equal(RANKED.has(row.rank), ranks,
      `provenance says "${row.rank}" for ${row.aspect}, but its benchmark `
      + `${ranks ? "does" : "does not"} return a percentile`);
  }
});
