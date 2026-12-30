// The week's log behind #/week (week.js), the three goals the mini apps count for, and how closing the week reads them.
import test from "node:test";
import assert from "node:assert/strict";
import {
  activityFrom, bowlsSet, breathed, closingMonday, dayKey, jarMonth, logged, mondayOf, sanitizeWeekLog, weekTotals, withoutLast
} from "../week.js";
import { createDefaultPledges, gradeGoal, GOAL_TEMPLATES, isAppGoal } from "../goals.js";

const at = (iso) => new Date(`${iso}T10:00:00`);
const FRI = at("2026-12-25");
const move = (on, n, how = "walk") => ({ on, type: "move", n, how });

test("a week is Monday to Sunday, and Sunday belongs to the week it ends", () => {
  assert.equal(dayKey(mondayOf(FRI)), "2026-12-21");
  assert.equal(dayKey(mondayOf(at("2026-12-27"))), "2026-12-21");
  assert.equal(dayKey(mondayOf(at("2026-12-28"))), "2026-12-28");
});

test("closing on Sunday closes this week; closing late closes the one that ended", () => {
  assert.equal(dayKey(closingMonday(at("2026-12-27"))), "2026-12-21");
  assert.equal(dayKey(closingMonday(at("2026-12-28"))), "2026-12-21");
  assert.equal(dayKey(closingMonday(at("2027-01-02"))), "2026-12-21");
  assert.equal(dayKey(closingMonday(at("2027-01-03"))), "2026-12-28");
});

test("adding to the log leaves the old one alone, and lets go of what is long past", () => {
  const old = [move("2026-10-01", 30), move("2026-12-22", 20)];
  const now = logged(old, { type: "jar", n: 100 }, FRI);
  assert.equal(old.length, 2);
  assert.deepEqual(now, [move("2026-12-22", 20), { on: "2026-12-25", type: "jar", n: 100 }]);
});

test("a breath counts once a day, however often it is done", () => {
  const once = logged([], { type: "breathe" }, FRI);
  assert.equal(logged(once, { type: "breathe" }, FRI), once);
  assert.deepEqual(weekTotals(once, mondayOf(FRI)).days, [false, false, false, false, true, false, false]);
});

test("the days breathed can be put right, both ways", () => {
  const on = breathed([], "2026-12-23", true);
  assert.equal(weekTotals(on, mondayOf(FRI)).breathing, 1);
  assert.equal(weekTotals(breathed(on, "2026-12-23", false), mondayOf(FRI)).breathing, 0);
});

test("the totals read one week only", () => {
  const log = [move("2026-12-20", 90), move("2026-12-21", 30), move("2026-12-27", 45, "vig"), { on: "2026-12-22", type: "jar", n: 500 }, move("2026-12-28", 60)];
  const w = weekTotals(log, mondayOf(FRI));
  assert.equal(w.moving, 75);
  assert.equal(w.jar, 500);
  assert.deepEqual(w.notes, [500]);
});

test("taking one back removes the last of its kind in that week, and nothing from another", () => {
  const log = [{ on: "2026-12-18", type: "jar", n: 50 }, { on: "2026-12-22", type: "jar", n: 20 }, move("2026-12-23", 10), { on: "2026-12-24", type: "jar", n: 100 }];
  const one = withoutLast(log, "jar", mondayOf(FRI));
  assert.deepEqual(weekTotals(one, mondayOf(FRI)).notes, [20]);
  const none = withoutLast(withoutLast(one, "jar", mondayOf(FRI)), "jar", mondayOf(FRI));
  assert.equal(none.filter(e => e.type === "jar").length, 1);
});

test("the six activity answers come from the days and minutes of each kind", () => {
  const log = [move("2026-12-21", 30), move("2026-12-21", 10), move("2026-12-23", 20), move("2026-12-24", 25, "mod")];
  assert.deepEqual(activityFrom(weekTotals(log, mondayOf(FRI))), {
    weeklyVigorousDays: 0, weeklyVigorousMins: 0, weeklyModerateDays: 1, weeklyModerateMins: 25, weeklyWalkingDays: 2, weeklyWalkingMins: 30
  });
  assert.equal(activityFrom(weekTotals([], mondayOf(FRI))), null, "nothing logged answers nothing: not zero days");
});

test("a bowl keeps who it was for and nothing else, and the week's bowls can be put right", () => {
  const monday = mondayOf(FRI);
  assert.deepEqual(sanitizeWeekLog([{ on: "2026-12-22", type: "bowl", n: 9, who: "friend", name: "Mai" }, { on: "2026-12-22", type: "bowl", who: "Mai" }, { on: "2026-12-22", type: "bowl" }]),
    [{ on: "2026-12-22", type: "bowl", n: 1, who: "friend" }]);
  const log = ["family", "friend", "work"].reduce((all, who) => logged(all, { type: "bowl", who }, FRI), [move("2026-12-22", 20)]);
  const bowls = (all) => weekTotals(all, monday).bowls;
  assert.deepEqual(bowls(log), ["family", "friend", "work"]);
  assert.deepEqual(bowls(bowlsSet(log, 1, monday)), ["family"], "the latest go first");
  assert.deepEqual(bowls(bowlsSet(log, 5, monday)), ["family", "friend", "work", "other", "other"]);
  assert.deepEqual(bowlsSet(log, 3, monday), log);
  assert.equal(bowls(bowlsSet(log, 999, monday)).length, 30);
  assert.equal(weekTotals(bowlsSet(log, 0, monday), monday).moving, 20, "nothing else is touched");
  assert.deepEqual(sanitizeWeekLog(bowlsSet(log, 5, monday)), bowlsSet(log, 5, monday), "what it adds passes the gate");
});

test("a month's savings are read from four weeks of jars, and never from fewer", () => {
  const week = (value) => ({ goals: [{ templateId: "jar", value }] });
  assert.equal(jarMonth([week(500), week(500)], 500), null);
  assert.equal(jarMonth([week(500), { goals: [] }, week(500)], 500), null);
  assert.equal(jarMonth([week(9000), week(400), week(600), week(500)], 900), 2600);
});

test("an imported log keeps only what the app itself could have written", () => {
  const good = { on: "2026-12-22", type: "move", n: 30, how: "mod" };
  const out = sanitizeWeekLog([
    good, null, "x", { on: "2026-13-40", type: "move", n: 10, how: "walk" }, { on: "<img>", type: "jar", n: 20 },
    { on: "2026-12-22", type: "constructor", n: 1 }, { on: "2026-12-22", type: "move", n: 1e9, how: "<b>" },
    { on: "2026-12-22", type: "jar", n: "100" }, { on: "2026-12-22", type: "jar", n: -5 }, { on: "2026-12-22", type: "breathe", n: 7, extra: "<script>" }
  ]);
  assert.deepEqual(out, [good, { on: "2026-12-22", type: "jar", n: 100 }, { on: "2026-12-22", type: "breathe", n: 1 }]);
  assert.deepEqual(sanitizeWeekLog({}), []);
});

test("the three goals of the mini apps are graded from the week, the others from the profile", () => {
  const grade = (templateId, target, week, profile = {}) => gradeGoal({ templateId, target }, profile, week);
  assert.deepEqual(grade("breathing", 4, { breathing: 3 }), { value: 3, met: false });
  assert.deepEqual(grade("moving", 150, { moving: 150 }), { value: 150, met: true });
  assert.deepEqual(grade("jar", 500, { jar: 520 }), { value: 520, met: true });
  assert.deepEqual(grade("jar", 500), { value: 0, met: false });
  assert.deepEqual(grade("moving", 60, undefined, { weeklyWalkingDays: 3, weeklyWalkingMins: 20 }), { value: 60, met: true });
  assert.deepEqual(grade("water", 2, { breathing: 7 }, { waterLiters: 1 }), { value: 1, met: false });
});

test("three goals belong to a mini app, and a new start has one of them", () => {
  assert.deepEqual(Object.keys(GOAL_TEMPLATES).filter(isAppGoal), ["breathing", "moving", "jar", "table"]);
  assert.deepEqual(createDefaultPledges().map(g => g.templateId), ["water", "moving", "sleep"]);
});

// --- the state manager -------------------------------------------------------------------------------------------

globalThis.localStorage = { kept: {}, getItem(k) { return this.kept[k] ?? null; }, setItem(k, v) { this.kept[k] = String(v); }, removeItem(k) { delete this.kept[k]; } };
const { GameStateManager } = await import("../state.js");
const { reviewWeekKey } = await import("../season.js");
function fresh(more = {}) {
  localStorage.kept = {};
  const m = new GameStateManager();
  Object.assign(m.state, { onboarded: true, baseline: {}, goals: [] }, more);
  Object.assign(m.state.profile, { income: 30000, savingsRate: 10 });
  return m;
}

test("a mini app's goal is kept from the first thing done there, not before", () => {
  const m = fresh();
  assert.equal(m.appGoal("breathing").target, 4);
  assert.equal(m.state.goals.length, 0);
  m.logWeek({ type: "breathe" });
  assert.deepEqual(m.state.goals.map(g => g.templateId), ["breathing"]);
  m.logWeek({ type: "breathe" });
  assert.equal(m.state.weekLog.length, 1);
});

test("the jar starts at a quarter of a usual month's savings", () => {
  assert.equal(fresh().appGoal("jar").target, 700);
  const none = fresh();
  none.state.profile.savingsRate = 0;
  assert.equal(none.appGoal("jar").target, 500);
});

test("six asked goals leave room for the four mini apps, and all ten survive a reload", () => {
  const m = fresh();
  for (const id of ["water", "sleep", "veg", "learning", "plastics", "donations"]) assert.ok(m.addPledge(id).ok);
  assert.equal(m.addPledge("volunteering").ok, false);
  for (const id of ["breathing", "moving", "jar", "table"]) assert.ok(m.setAppGoal(id, 5));
  assert.equal(m.saveState(), true);
  assert.equal(new GameStateManager().state.goals.length, 10);
});

test("closing the week grades the mini apps from its counts, and they change no score", () => {
  const m = fresh();
  m.setAppGoal("breathing", 3);
  m.setAppGoal("jar", 500);
  const before = structuredClone(m.state.aspects);
  const record = m.submitWeeklyReview({}, { breathing: 3, moving: 0, jar: 200 });
  // Breathing is put away for now (the owner, 2026-12-30): its goal is kept, but neither graded nor worth points.
  assert.deepEqual(record.goals.map(g => [g.templateId, g.value, g.met]), [["jar", 200, false]]);
  assert.equal(record.xp, 60);
  assert.equal(m.state.goals.length, 2);
  assert.equal(record.week, reviewWeekKey(new Date()));
  assert.deepEqual(m.state.aspects, before);
});

test("the log goes out with a backup and comes back checked", () => {
  const m = fresh();
  m.logWeek({ type: "jar", n: 100 });
  m.logWeek({ type: "move", n: 30, how: "mod" });
  const copy = JSON.parse(m.exportState());
  copy.weekLog.push({ on: "<img src=x>", type: "jar", n: 1 });
  assert.equal(m.mergeSavedState(copy).weekLog.length, 2);
  m.undoWeek("jar");
  assert.deepEqual(m.state.weekLog.map(e => e.type), ["move"]);
});
