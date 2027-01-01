// What GPT's review of v204 found, each held here so it cannot come back.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
  key: (i) => [...store.keys()][i] ?? null,
  get length() { return store.size; }
};
const { bmiScore, calculatePhysicalScore } = await import("../scoring.js");
const { DEEP_INSTRUMENTS, DEEP_SECTIONS, deepAskIndices } = await import("../surveys.js");
const { GameStateManager } = await import("../state.js");
const { clearAnswers, putDraft } = await import("../draft.js");
const { DEFAULT_STATE } = await import("../defaults.js");
const { readFileSync } = await import("node:fs");

beforeEach(() => store.clear());

const BASELINE = { cfpb: 12, who5: 14, st5: 6, lsns: 16, ucla: 5, ras: 11, gse: 18, citacc: 15, citlearn: 11, grit: 14, answered: {} };
function manager(extra = {}) {
  const m = new GameStateManager();
  m.state.onboarded = true;
  m.state.profile.relationshipStatus = "In a relationship";
  m.state.profile.age = 35;
  m.state.baseline = { ...BASELINE, ...extra };
  for (const key of Object.keys(m.state.aspects)) m.state.aspects[key] = 55;
  return m;
}
// Answers to one section: how far along each question's list, taken in turn so no list is answered in one straight line.
const answersTo = (section, b, turn) => Object.fromEntries(section.instruments.map(({ key }) =>
  [key, deepAskIndices(key, b).map((i, n) => DEEP_INSTRUMENTS[key].items[i].options.at((n + turn) % 2 ? 0 : -1).v)]));

test("the body-weight score never passes 100, and falls or stays as weight rises past the ideal", () => {
  for (let height = 140; height <= 200; height++) {
    let before = 100;
    for (let weight = 30; weight <= 160; weight += 0.5) {
      const score = bmiScore({ height, weight }), bmi = weight / (height / 100) ** 2;
      assert.ok(score >= 25 && score <= 100, `${height} cm, ${weight} kg: ${score}`);
      if (bmi >= 18.5) { assert.ok(score <= before, `${height} cm, ${weight} kg: ${score} after ${before}`); before = score; }
    }
  }
  assert.deepEqual([64, 68, 69].map(weight => bmiScore({ height: 165, weight })), [75, 75, 50]);
});

test("a save scored with the old bands is put right once, and only where a band was missed", () => {
  const saved = (weight, bmiBandsFixed) => ({ ...structuredClone(DEFAULT_STATE), onboarded: true, bmiBandsFixed,
    profile: { ...DEFAULT_STATE.profile, height: 165, weight }, aspects: { ...DEFAULT_STATE.aspects, physical: 69 } });
  const m = new GameStateManager();
  assert.equal(m.mergeSavedState(saved(68, undefined)).aspects.physical, 57);
  assert.equal(m.mergeSavedState(saved(69, undefined)).aspects.physical, 69);
  assert.equal(m.mergeSavedState(m.mergeSavedState(saved(68, undefined))).aspects.physical, 57, "once");
  assert.equal(typeof calculatePhysicalScore({ height: 165, weight: 68 }, [3, 3, 3, 3]), "number");
});

test("the same in-depth answers always come to the same score, in every section", () => {
  for (const section of DEEP_SECTIONS) {
    const m = manager(), { aspect } = section;
    const save = (turn) => m.submitDeepAssessment(aspect, answersTo(section, m.state.baseline, turn)).score;
    const points = () => m.state.profile.lifetimeXp;
    const first = save(0), earned = points();
    assert.ok(earned > 0, `${aspect} earns its points once`);
    assert.equal(save(0), first, `${aspect}: saved again`);
    const other = save(1);
    assert.equal(save(0), first, `${aspect}: changed to ${other} and back`);
    assert.equal(points(), earned, `${aspect}: and only once`);
  }
});

test("a section saved before the app kept what it added is replaced too, not added to", () => {
  const section = DEEP_SECTIONS.find(s => s.aspect === "environment");
  const m = manager();
  const first = m.submitDeepAssessment("environment", answersTo(section, m.state.baseline, 0)).score;
  delete m.state.baseline.deepShift;
  const again = m.submitDeepAssessment("environment", answersTo(section, m.state.baseline, 0)).score;
  assert.ok(Math.abs(again - first) <= 1, `${first} then ${again}`);
});

test("erasing leaves no answers in the browser, and keeps its settings", () => {
  const m = manager();
  m.saveState();
  for (const name of ["onboarding", "checkin", "review", "deep-mental"]) putDraft(name, { named: { "demo-q0": "3" }, ids: {} });
  for (const key of ["lifequest_state_recovery", "lifequest_plastic_items", "lifequest_week_days", "lifequest_care_closed"]) store.set(key, "old");
  for (const key of ["lifequest_lang", "lifequest_connections"]) store.set(key, "kept");
  m.resetState();
  clearAnswers();
  assert.deepEqual([...store.keys()].sort(), ["lifequest_connections", "lifequest_lang", "lifequest_state"]);
  assert.equal(JSON.parse(store.get("lifequest_state")).baseline, null);
});

test("erasing where the browser refuses the fresh save takes the old one away", () => {
  const m = manager();
  m.saveState();
  const { setItem } = localStorage, { error } = console;
  localStorage.setItem = () => { throw new Error("full"); };
  console.error = () => {};
  m.resetState();
  Object.assign(localStorage, { setItem });
  console.error = error;
  assert.equal(store.has("lifequest_state"), false);
});

test("a backup asked for before erasing is not followed by the erasing itself", () => {
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const asked = app.slice(app.indexOf('.btn-reset-export").addEventListener'), app.indexOf('.btn-reset-confirm").addEventListener'));
  assert.ok(asked.includes("downloadBackup();") && !asked.includes("wipe()"));
});

test("an app that is switched off is not read", () => {
  for (const file of ["views/review.js", "views/profile.js"]) {
    const text = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    for (const line of text.split("\n").filter(l => l.includes("readConnection(source"))) {
      assert.match(line, /prefs\[source\]|next\[source\]/, `${file}: ${line.trim()}`);
    }
  }
});
