// This week (views/week.js): the mini apps, your other goals, where to start, the weeks before and your effort so far.
// The goals' own rules on the page are in weekly-loop.test.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";

import { DEFAULT_STATE } from "../defaults.js";
import { installDom } from "./dom-stub.mjs";

installDom();
const { weekPage } = await import("../views/week.js");
const { mondayOf, dayKey } = await import("../week.js");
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

test("the page goes from the mini apps to your other goals, where to start, the weeks before, and your effort", () => {
  const html = weekPage({ ...STATE, reviews: [{ date: "2026-09-08T00:00:00.000Z", goals: [], xp: 50, shifts: {} }] });
  const order = ["wk-apps", "goals-mine", "goals-start", "rv-past", "goals-effort", "goals-notes"].map(c => html.indexOf(`class="part-of ${c}"`));
  assert.ok(order.every((at, i) => at > (i ? order[i - 1] : 0)), order.join(" "));
  assert.equal((html.match(/<ul class="start-rail">/g) || []).length, 1);
  // The whole tip is in the card, not a one-line excerpt.
  assert.match(html, /<span class="start-text">[^<]{40,}<\/span>/);
});

test("the three mini apps are always there, each with its goal, its count this week and its star once met", () => {
  const on = dayKey(mondayOf(new Date()));
  const tiles = (state) => [...weekPage(state).matchAll(/<a class="wk-tile" href="#\/week\/(\w+)"[\s\S]*?<\/a>/g)];
  const fresh = tiles(STATE);
  assert.deepEqual(fresh.map(m => m[1]), ["breathe", "walk", "save"]);
  assert.match(fresh[1][0], /0 of 150 minutes/);
  assert.ok(fresh.every(m => /star\.webp/.test(m[0]) && !/Goal reached/.test(m[0])), "no star before the goal");
  const done = tiles({ ...STATE, weekLog: [{ on, type: "move", n: 160, how: "walk" }, { on, type: "jar", n: 100 }, { on, type: "breathe", n: 1 }] });
  assert.match(done[1][0], /160 of 150 minutes[\s\S]*star-2\.webp[\s\S]*Goal reached/);
  assert.match(done[2][0], /฿100 of ฿[\d,]+/);
  assert.match(done[0][0], /1 of 4 days/);
  assert.equal((done[0][0].match(/<i class="on">/g) || []).length, 1, "a dot for the day breathed");
});

test("the mini apps' goals are not repeated among your other goals, nor offered", () => {
  const html = weekPage({ ...STATE, goals: [{ id: "a", templateId: "moving", target: 150 }, { id: "b", templateId: "water", target: 2 }] });
  assert.deepEqual([...html.matchAll(/data-pledge="(\w+)"/g)].map(m => m[1]), ["b"]);
  assert.doesNotMatch(html, /data-template="(breathing|moving|jar)"/);
});

test("each goal kept has its area's star lit; one never graded claims nothing", () => {
  const last = (value, met) => ({ week: "2026-W39", value, met });
  const goals = [
    { id: "a", templateId: "sleep", target: 7, lastResult: last(8, true) },
    { id: "b", templateId: "water", target: 2, lastResult: last(1, false) },
    { id: "c", templateId: "exerciseDays", target: 3 }
  ];
  const html = weekPage({ ...STATE, goals });
  const mine = html.slice(html.indexOf("goals-mine"), html.indexOf("goals-offers"));
  assert.deepEqual([...mine.matchAll(/<img src="[^"]*\/(star[^"]*)\.webp"/g)].map(m => m[1]), ["star-2", "star", "star"]);
  assert.equal((mine.match(/pledge-result/g) || []).length, 2);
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
  const html = weekPage(state);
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
