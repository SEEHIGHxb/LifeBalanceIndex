// Goals (views/quests.js): where to start, your pledges under the night sky, more to add, and your effort so far, which
// were on Overview until v197 (the owner, 2026-12-25). The pledges' own rules are in weekly-loop.test.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";

import { DEFAULT_STATE } from "../defaults.js";
import { installDom } from "./dom-stub.mjs";

installDom();
const { goalsMarkup } = await import("../views/quests.js");
const { effortCounts } = await import("../views/effort.js");

const STATE = {
  ...DEFAULT_STATE,
  onboarded: true,
  profile: {
    ...DEFAULT_STATE.profile,
    name: "Fixture", level: 34, age: 34,
    gender: "female", region: "Provinces", employment: "Office Worker",
    relationshipStatus: "Single", income: 30000, savingsRate: 10
  },
  aspects: {
    finance: 55, physical: 62, mental: 71, relationships: 48,
    personalGoals: 70, socialContribution: 44, environment: 58, humanityFuture: 51
  },
  baseline: {
    ...DEFAULT_STATE.baseline,
    date: "2026-08-01T00:00:00.000Z",
    cfpb: 10, jss: 12, st5: 5, who5: 15, lsns: 15, ucla: 5
  },
  reviews: [],
  checkins: [],
  goals: []
};

test("the page goes from where to start to your pledges, more to add, and your effort", () => {
  const html = goalsMarkup(STATE);
  const order = ["goals-start", "goals-mine", "goals-catalog", "goals-effort", "goals-notes"].map(c => html.indexOf(`class="part-of ${c}"`));
  assert.ok(order.every((at, i) => at > (i ? order[i - 1] : 0)), order.join(" "));
  assert.equal((html.match(/<ul class="start-rail">/g) || []).length, 1);
  // The whole tip is in the card, not a one-line excerpt.
  assert.match(html, /<span class="start-text">[^<]{40,}<\/span>/);
});

test("no pledges: the sky says so, and counts nothing", () => {
  const html = goalsMarkup(STATE);
  assert.match(html, /<p class="goals-none">No pledges yet\.<\/p>/);
  assert.doesNotMatch(html, /pledge-count/);
});

test("a pledge never reviewed: its star is not lit, and nothing claims it was kept", () => {
  const html = goalsMarkup({ ...STATE, goals: [{ id: "g", templateId: "sleep", target: 7 }] });
  assert.match(html, /1 active this week/);
  assert.match(html, /class="pledge-sticker" aria-hidden="true"><i><img src="[^"]*\/star\.webp"/);
  assert.doesNotMatch(html, /kept at your last review/);
});

test("each pledge kept has its area's star lit, and the count says so in words", () => {
  const last = (value, met) => ({ week: "2026-W39", value, met });
  const goals = [
    { id: "a", templateId: "sleep", target: 7, lastResult: last(8, true) },
    { id: "b", templateId: "water", target: 2, lastResult: last(1, false) },
    { id: "c", templateId: "exerciseDays", target: 3, lastResult: last(4, true) }
  ];
  const html = goalsMarkup({ ...STATE, goals });
  const mine = html.slice(html.indexOf("goals-mine"), html.indexOf("goals-catalog"));
  assert.deepEqual([...mine.matchAll(/<img src="[^"]*\/(star[^"]*)\.webp"/g)].map(m => m[1]), ["star-2", "star", "star-2"], "sleep and exercise are The Highlands', the second star");
  assert.match(html, /2 kept at your last review/);
});

test("the effort row counts regions, questions, reviews and pledges kept", () => {
  const state = {
    ...STATE,
    baseline: { ...STATE.baseline, answered: { cfpb: true, who5: true, jss: false } },
    checkins: [{ date: "2026-09-01T00:00:00.000Z", sums: { who5: 14, st5: 4, ras: null }, shifts: {} }],
    reviews: [
      { date: "2026-09-08T00:00:00.000Z", goals: [{ met: true }, { met: false }], xp: 10, shifts: {} },
      { date: "2026-09-15T00:00:00.000Z", goals: [{ met: true }, { met: true }], xp: 10, shifts: {} }
    ]
  };
  const e = effortCounts(state, []);
  // cfpb 5 + who5 5 at the journey; who5 5 + st5 5 at the re-assessment; ras skipped.
  assert.deepEqual(e, { regions: 8, questions: 20, reviews: 2, kept: 3 });
  assert.equal(effortCounts(state, ["finance", "mental"]).regions, 6, "an estimated region is not explored");
  assert.deepEqual(effortCounts({ ...STATE, baseline: null, reviews: [], checkins: [] }, []), { regions: 0, questions: 0, reviews: 0, kept: 0 });
  const html = goalsMarkup(state);
  assert.match(html, /data-count="20">20<\/b>/, "the figure is printed whole, for a still page");
});

// A probe once showed "0 pledges kept" and it was the probe's own data: the
// count is every pledge met at every review, not the active pledges.
test("your effort counts every pledge kept at every review", () => {
  const reviews = [{ goals: [{ met: true }, { met: false }, { met: true }] }, { goals: [{ met: true }] }, { goals: [] }];
  const counts = effortCounts({ reviews, goals: [] });
  assert.equal(counts.reviews, 3);
  assert.equal(counts.kept, 3);
});
