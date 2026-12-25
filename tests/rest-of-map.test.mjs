// The rest of the map (redesign R5): Your year, the text pages,
// Lumi's panel and the share poster. Rendered into the DOM stub and read back
// as HTML; the motion is covered by tests/moments-e2e.mjs.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { DEFAULT_STATE } from "../defaults.js";
import { installDom } from "./dom-stub.mjs";

const MAIN = "main-view";
const ROOT = new URL("../", import.meta.url);
const read = (f) => readFileSync(new URL(f, ROOT), "utf8");
let dom;
beforeEach(() => { dom = installDom(); });

installDom();
const { yearMarkup } = await import("../views/yearreview.js");
const { renderProfile } = await import("../views/profile.js");
const { renderMethodology } = await import("../views/methodology.js");
const { lumiMarkup, lowestAspect, getLumiTip } = await import("../views/lumi.js");
const { REGION_HUES } = await import("../story-card.js");
const { TALL } = await import("../asterism/upright/places.js");
const { CHAPTERS } = await import("../views/journey.js");

const ASPECTS = {
  finance: 55, physical: 62, mental: 71, relationships: 48,
  personalGoals: 70, socialContribution: 30, environment: 58, humanityFuture: 51
};
const STATE = {
  ...DEFAULT_STATE,
  onboarded: true,
  profile: { ...DEFAULT_STATE.profile, name: "Fixture", age: 34, level: 34 },
  aspects: ASPECTS,
  friends: []
};
const html = () => dom.html[MAIN] || "";
const person = (id, name, v) => ({ id, name, aspects: Object.fromEntries(Object.keys(ASPECTS).map(k => [k, v])) });

// --- Your year ----------------------------------------------------------------

test("the year's top is your year's number, and a loss reads with a real minus", () => {
  const state = {
    ...STATE,
    profile: { ...STATE.profile, birthMonth: 3, birthDay: 14, season: { startDate: "2026-03-13T17:00:00.000Z", earnedXp: 10, possibleXp: 40 } },
    snapshots: [
      { date: "2026-03-15T00:00:00.000Z", aspects: { ...ASPECTS, finance: 60 } },
      { date: "2026-07-01T00:00:00.000Z", aspects: ASPECTS }
    ]
  };
  const out = yearMarkup(state, new Date("2026-09-25T00:00:00Z"));
  assert.match(out, /<h2 class="page-top-word">Year 34 <small>Your year<\/small><\/h2>/);
  assert.match(out, /class="newsrow-delta">−5</, "finance 60 -> 55 is shown as −5");
  assert.match(out, /id="year-birthday-form"/, "the day your year turns stays on the page");
});

test("the years filed are listed newest first", () => {
  const out = yearMarkup({ ...STATE, levelYears: [{ level: 32, xp: 5, possible: 9, ratio: 0.5 }, { level: 33, xp: 7, possible: 9, ratio: 0.7 }] });
  const years = [...out.matchAll(/class="newsrow-title">Year (\d+)</g)].map(m => m[1]);
  assert.deepEqual(years, ["33", "32"]);
});

// --- the text pages -------------------------------------------------------------

test("before the journey the menu's Start opens the assessment and About the first page", async () => {
  const { renderMenu } = await import("../views/menu.js");
  renderMenu({ onboarded: false });
  const menu = dom.html["site-menu"] || "";
  const tops = [...menu.matchAll(/<a class="menu-top" href="([^"]*)"><span class="sr-only">([^<]*)</g)].map(m => [m[1], m[2]]);
  assert.deepEqual(tops, [["#/journey", "Start"], ["#/", "About"]]);
  assert.match(menu, /href="\.\/privacy\.html"/);
});

test("Profile is a text page that keeps every field and control", () => {
  renderProfile(MAIN, STATE, () => {});
  const out = html();
  assert.match(out, /class="stage-page textpage profile-view"/);
  assert.doesNotMatch(out, /class="hero"/, "a text page has no hero");
  for (const id of ["pf-name", "pf-age", "pf-gender", "pf-birthday-month", "pf-birthday-day", "pf-region", "pf-employment",
    "pf-relationship", "pf-income", "pf-height", "pf-weight", "pf-family", "pf-save",
    "pf-reduce-motion", "btn-export-data", "btn-import-data", "btn-reset-data", "import-file-input"]) {
    assert.match(out, new RegExp(`id="${id}"`), `Profile lost #${id}`);
  }
});

// v150, the owner's cut list: plain labels on the page, the explanations as
// numbered notes at its end.
test("Profile shows plain labels and keeps its explanations in notes", () => {
  renderProfile(MAIN, STATE, () => {});
  const out = html();
  for (const [id, text] of [["pf-gender", "Gender"], ["pf-region", "Where you live"], ["pf-employment", "Work"],
    ["pf-relationship", "Relationship"], ["pf-income", "Monthly income after tax (baht)"],
    ["pf-family", "Sent to family a month (baht)"]]) {
    assert.match(out, new RegExp(`<label for="${id}">${text.replace(/[()]/g, "\\$&")}</label>`), `#${id} is not labelled "${text}"`);
  }
  assert.match(out, /class="page-top-word">Profile</);
  assert.match(out, /id="pf-save" class="pill">Save</);
  assert.match(out, /id="btn-reset-data" class="pill pill-danger">Reset</);
  assert.doesNotMatch(out, /class="profile-note">(?!Stored only)/, "an explanation is still on the page, not in a note");
  assert.doesNotMatch(out, /conn-fills|field-note/);
  for (const id of ["about", "birthday", "life", "money", "apps", "motion"]) {
    assert.match(out, new RegExp(`href="#fn-${id}"`), `no note mark for ${id}`);
    assert.match(out, new RegExp(`<li id="fn-${id}"`), `no note ${id} at the page's end`);
  }
  assert.match(out, /<li id="fn-apps"[\s\S]*?Pre-fills: /);
});

test("Methodology is a text page with its full text", () => {
  renderMethodology(MAIN, { checkins: [] });
  const out = html();
  assert.match(out, /class="stage-page textpage methodology"/);
  assert.doesNotMatch(out, /class="hero"|aspect-back/, "no hero and no old back link");
  // The full formula, not the prototype's first sentence.
  assert.match(out, /Savings is entered as an amount in baht/);
  assert.doesNotMatch(out, /dashboard radar/, "no line still points at the retired radar");
});

// --- Lumi ---------------------------------------------------------------------------

test("Lumi's tip is for your lowest aspect and links to it", () => {
  assert.equal(lowestAspect(ASPECTS), "socialContribution");
  const out = lumiMarkup(ASPECTS);
  assert.match(out, /href="#\/aspect\/socialContribution"/);
  assert.match(out, /class="sr-only">Small acts of giving/, "the whole tip is there for a screen reader");
  assert.match(out, /id="lumi-title"/);
});

test("Lumi falls back to the weekly review when there is no aspect to speak about", () => {
  assert.equal(lowestAspect({}), null);
  assert.match(getLumiTip({}), /weekly review/);
  assert.match(lumiMarkup({}), /href="#\/review"/);
});

test("the floating bubble is gone and the header's star opens Lumi's panel", () => {
  const page = read("index.html");
  assert.doesNotMatch(page, /assistant-mount|speech-bubble/);
  assert.match(page, /id="btn-lumi"[^>]*aria-controls="lumi-panel"/);
  assert.match(page, /<aside id="lumi-panel" class="lumi-panel" role="dialog" aria-labelledby="lumi-title"[^>]*hidden>/);
  assert.doesNotMatch(read("app.js"), /triggerLumiMessage|LUMI_PHONE_MAX_PX/);
  assert.doesNotMatch(read("index.css"), /assistant-wrapper|speech-bubble/);
});

// --- the share poster ---------------------------------------------------------------

test("the poster's region dots are the regions' own hues", () => {
  // The places' own colours, as on every page (v196).
  for (const { chat: aspect, key } of TALL) {
    assert.equal(REGION_HUES[aspect], key, `${aspect}'s dot drifted from its region`);
  }
});
