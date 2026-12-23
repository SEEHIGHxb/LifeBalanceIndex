// Home (redesign R3, views/dashboard.js): your star, the headline, the news
// list, the pledge wall, and the rules it keeps (escaping, the notice first).
// Rendered into the DOM stub and read back as HTML.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

import { DEFAULT_STATE } from "../defaults.js";
import { installDom } from "./dom-stub.mjs";

const MAIN = "main-view";
let dom;
beforeEach(() => { dom = installDom(); });

installDom();
const { renderDashboard, yourStarSvg, litSkySlots, effortCounts } = await import("../views/dashboard.js");
const { yearMarkup } = await import("../views/yearreview.js");
const { CHAPTERS } = await import("../views/journey.js");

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
const render = (state) => {
  renderDashboard(MAIN, state, () => {});
  return dom.html[MAIN] || "";
};

// --- your star ------------------------------------------------------------------

const polygons = (svg) => [...svg.matchAll(/<polygon points="([^"]+)"/g)].map(m => m[1].split(" ").map(Number));
const radius = (pts, k) => Math.hypot(pts[k * 2] - 50, pts[k * 2 + 1] - 50);

test("your star's outline is the same symmetric star whatever the scores", () => {
  const lopsided = polygons(yourStarSvg([100, 5, 80, 30, 60, 70, 40, 90]))[0];
  const even = polygons(yourStarSvg([50, 50, 50, 50, 50, 50, 50, 50]))[0];
  assert.deepEqual(lopsided, even, "the outline must not follow the scores");
  // 8 tips at the rim, 8 valleys at S1's depth.
  for (let i = 0; i < 8; i++) {
    assert.ok(Math.abs(radius(lopsided, i * 2) - 47) < 0.01, `tip ${i} is off the rim`);
    assert.ok(Math.abs(radius(lopsided, i * 2 + 1) - 47 * 13 / 46) < 0.01, `valley ${i} is off S1's depth`);
  }
});

test("each ray fills from the centre to its score", () => {
  const [, ...rays] = polygons(yourStarSvg([100, 50, 80, 30, 60, 70, 40, 0]));
  assert.equal(rays.length, 9, "the ground, eight rays, then the outline on top");
  // A ray is centre, valley, tip, valley: its tip is the fill level.
  const level = (i) => radius(rays[i], 2) / 47;
  assert.ok(Math.abs(level(0) - 1) < 0.001, "a full score fills the ray");
  assert.ok(Math.abs(level(1) - 0.5) < 0.001, "half a score fills half the ray");
  assert.ok(level(7) < 0.001, "a zero leaves the ray empty");
});

test("your star never breaks on a missing or junk score", () => {
  assert.doesNotMatch(yourStarSvg([null, undefined, "x", -5, 50, 50, 50, 50]), /NaN/);
});

// --- the page -------------------------------------------------------------------

// v164 (the owner's Overview plan): the headline's regions as
// chips, Where to start as a rail of whole tips, the pledges as cards on the
// sky, and the notes folded at every width.
test("v164: Overview's chips, rail and pledge cards, on a static page", async () => {
  const goals = [
    { id: "a", templateId: "sleep", target: 8, lastResult: { week: "2026-W39", value: 8, met: true } },
    { id: "b", templateId: "water", target: 2 }
  ];
  const html = render({ ...STATE, goals });
  // v172 (the owner): the region chips left with the headline.
  assert.doesNotMatch(html, /region-chip|home-regions/);
  assert.match(html, /<ul class="start-rail">/);
  assert.doesNotMatch(html, /class="newslist"/);
  // The whole tip is in the card, not a one-line excerpt.
  assert.match(html, /<span class="start-text">[^<]{40,}<\/span>/);
  assert.equal((html.match(/class="pledge-card[ "]/g) || []).length, 2);
  assert.equal((html.match(/class="pledge-card is-kept"/g) || []).length, 1);
  assert.match(html, /Average at least 8 hours of sleep per night\./);
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../css/home.css", import.meta.url), "utf8");
  // v165 (the owner): Overview stays a static page, no stacked sheets.
  assert.doesNotMatch(css, /position: sticky/);
  const src = await readFile(new URL("../views/dashboard.js", import.meta.url), "utf8");
  assert.doesNotMatch(src, /bindSheets/);
  assert.match(src, /bindFootnotes\(container, \{ fold: "always" \}\)/);
  assert.match(src, /onRouteEnd\(\(\) => ctl\.abort\(\)\)/);
});

test("the top names the Balance Index for readers, and keeps no headline (v172)", async () => {
  const html = render(STATE);
  assert.match(html, /<h2 class="sr-only">Your star — Balance Index \d+<\/h2>/);
  // The owner, v172: the top stays minimal, the star, the index, the constellation.
  assert.doesNotMatch(html, /home-headline|Strongest in|is asking for more/);
  assert.match(html, /<a class="star-hit" href="#\/star" aria-label="Open your star">/);
  // On a laptop Where to start is three cards side by side; only a phone scrolls.
  const { readFile } = await import("node:fs/promises");
  const css = await readFile(new URL("../css/home.css", import.meta.url), "utf8");
  const base = css.match(/\n\.start-rail \{[^}]*\}/)[0];
  assert.match(base, /grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.doesNotMatch(base, /overflow-x/);
});

test("every aspect is one row that links to its aspect and ticks its average", () => {
  const html = render(STATE);
  assert.equal((html.match(/class="aspect-row"/g) || []).length, 8);
  for (const chapter of CHAPTERS) {
    assert.match(html, new RegExp(`class="aspect-row" href="#/aspect/${chapter.aspect}"`));
  }
  assert.equal((html.match(/<em style="left: \d+%;"><\/em>/g) || []).length, 8);
});

// v141 (the owner): Overview keeps to what a first-time reader needs; the
// standing, the band and the grade are on each aspect page, and the method
// and sources are notes at the end, reached by footnote marks.
test("Overview leaves the rankings to the aspect pages and the method to the notes", () => {
  const html = render(STATE);
  for (const gone of ["percentile-band", "grade-badge", "benchmark-plain-lead", "balance-band", "balance-index-caption", "level-note", "Points:", "Office Worker", "news-note"]) {
    assert.ok(!html.includes(gone), `Overview still shows ${gone}`);
  }
  assert.match(html, /<sup class="fn-ref"><a id="fnref-index" href="#fn-index" data-jump="fn-index"/);
  assert.match(html, /<li id="fn-index" tabindex="-1">/);
  assert.match(html, /this app's own summary figure/, "the index must still say it is the app's own figure");
  assert.ok(html.indexOf("home-notes") > html.indexOf("home-aspects"), "the notes come at the end");
  assert.match(html, /class="fn-sources"><li><a href="https?:/, "the sources are listed in the notes");
});

test("Home is compact: no full-screen hero, photo band or repeated panels", () => {
  const html = render(STATE);
  for (const gone of ['class="hero"', 'class="panel mission"', "photoband", "home-you", "panel careers", "region-card"]) {
    assert.ok(!html.includes(gone), `Home still renders ${gone}`);
  }
});

test("Overview asks for a name until there is one, then shows it, escaped", () => {
  // The owner, 2026-12-23: asked here once everything is done, not before it.
  const named = (name) => render({ ...STATE, profile: { ...STATE.profile, name } });
  assert.match(named("Guest"), /<label for="home-name">Your name<\/label>\s*<input type="text" id="home-name" maxlength="40"/);
  assert.ok(!named("Guest").includes("Guest"), "nobody is called Guest on the page");
  assert.match(named("Ploy"), /<p class="home-name">Ploy<\/p>/);
  assert.ok(!named("Ploy").includes("home-name-form"));
  assert.ok(!named("<b>x</b>").includes("<b>x</b>"));
});

test("Overview shows your effort, not chores: no To do, Recent or level (v157)", () => {
  // The owner, 2026-10-01: the page rewards what you have done; what is due
  // is a dot on the nav, the level and year are on Profile, Recent on Your year.
  const html = render({ ...STATE, reviews: [{ date: new Date().toISOString(), goals: [], xp: 0, shifts: {} }] });
  for (const gone of ["home-todo", "(To do)", "(Recent)", 'href="#/year"', "backup-nudge-export", "birthday-prompt-dismiss"]) {
    assert.ok(!html.includes(gone), `Overview still renders ${gone}`);
  }
  assert.match(html, /class="panel home-effort"/);
  assert.ok(html.indexOf("home-top") < html.indexOf("home-effort"), "the effort row follows your star");
  assert.ok(html.indexOf("home-effort") < html.indexOf("home-aspects"), "and comes before the aspects");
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
  const html = render(state);
  assert.match(html, /data-count="20">20<\/b>/, "the figure is printed whole, for a still page");
});

test("a hostile name and pledge id are escaped or dropped", () => {
  const html = render({
    ...STATE,
    profile: { ...STATE.profile, name: "<img src=x onerror=alert(1)>" },
    goals: [{ id: "g1", templateId: "constructor", target: 1 }, { id: "g2", templateId: "water", target: 2 }]
  });
  assert.doesNotMatch(html, /<img src=x/);
});

test("Your year's Recent list is newest first, at most five, escaped, and skips bad dates", () => {
  const reviews = Array.from({ length: 7 }, (_, i) => ({
    date: `2026-09-0${i + 1}T00:00:00.000Z`, goals: [], xp: 10, shifts: {}
  }));
  const html = yearMarkup({ ...STATE, reviews: [...reviews, { date: "not a date", goals: [], xp: 1, shifts: {} }] });
  const recent = html.slice(html.indexOf("year-recent"), html.indexOf("year-filed"));
  const dates = [...recent.matchAll(/class="newsrow-date">([^<]*)</g)].map(m => m[1]);
  assert.deepEqual(dates, ["2026.09.07", "2026.09.06", "2026.09.05", "2026.09.04", "2026.09.03"]);
  assert.doesNotMatch(html, /NaN/);
  const hostile = yearMarkup({ ...STATE, reviews: [{ date: "2026-09-01T00:00:00.000Z", goals: [], xp: 5, shifts: { "<b>": 3 } }] });
  assert.match(hostile, /&lt;b&gt; \+3/, "an unknown shift key must print escaped");
  assert.doesNotMatch(hostile, /<b> \+3/);
});

test("the pledge wall appears only with pledges, and says in words what it shows", () => {
  assert.doesNotMatch(render(STATE), /class="wall"/);
  const html = render({ ...STATE, goals: [{ id: "g", templateId: "sleep", target: 7 }] });
  // v164: the sky fills the pledges' own sheet, behind the count and cards.
  assert.match(html, /<section class="panel home-pledges">\s*<div class="wall" aria-hidden="true">/);
  assert.match(html, /1 active this week/);
  // A strip, not a screen: a few stars per column, not a wall of them.
  const perColumn = html.split('class="wall-col"').slice(1).map(c => (c.match(/class="sky-star/g) || []).length);
  assert.equal(perColumn.length, 6);
  assert.ok(perColumn.every(n => n <= 3), `columns hold ${perColumn.join(",")} stars`);
  // Never reviewed: nothing lit, and no claim about keeping anything.
  assert.doesNotMatch(html, /is-lit/);
  assert.doesNotMatch(html, /kept at your last review/);
});

// The night sky (v127): one gilt star lit per pledge kept at the last review.
test("the night sky lights one star for each pledge kept, and says so in words", () => {
  const goals = [
    { id: "a", templateId: "sleep", target: 7, lastResult: { week: "2026-W39", value: 8, met: true } },
    { id: "b", templateId: "water", target: 2, lastResult: { week: "2026-W39", value: 1, met: false } },
    { id: "c", templateId: "exerciseDays", target: 3, lastResult: { week: "2026-W39", value: 4, met: true } }
  ];
  const html = render({ ...STATE, goals });
  assert.equal((html.match(/class="sky-star is-lit"/g) || []).length, 2);
  assert.match(html, /2 kept at your last review/);
});

test("the lit stars spread across the sky and never exceed it", () => {
  assert.equal(litSkySlots(0).size, 0);
  assert.deepEqual([...litSkySlots(1)], [9]);
  const six = [...litSkySlots(6)];
  assert.equal(six.length, 6);
  assert.equal(new Set(six.map(n => Math.floor(n / 3))).size, 6, "six kept pledges, one star in each column");
  assert.equal(litSkySlots(99).size, 18);
});

test("the care notice leads the page, before your star", () => {
  const html = render({ ...STATE, baseline: { ...STATE.baseline, who5: 0, st5: 20 } });
  const notice = html.indexOf("care-banner");
  assert.ok(notice > -1, "the fixture must cross the cutoff or this test proves nothing");
  assert.ok(notice < html.indexOf("home-top"), "the notice must come before your star");
});

// A slim strip that can be closed (the owner, 2026-09-27), for this visit only.
test("on Home the care notice can be closed, and stays closed for the visit", () => {
  const low = { ...STATE, baseline: { ...STATE.baseline, who5: 0, st5: 20 } };
  assert.match(render(low), /id="care-banner-close"/);
  globalThis.sessionStorage = { store: {}, getItem(k) { return this.store[k] ?? null; }, setItem(k, v) { this.store[k] = String(v); } };
  try {
    globalThis.sessionStorage.setItem("lifequest_care_closed", "1");
    assert.doesNotMatch(render(low), /care-banner/, "closed this visit, so it stays closed");
  } finally { delete globalThis.sessionStorage; }
  assert.match(render(low), /care-banner/, "a new visit shows it again");
});

// Your character in each region sits beside its name (characters.js, v122).
test("each aspect row names your character there", () => {
  const html = render(STATE);
  const names = html.match(/class="ar-character">([^<]+)</g) || [];
  // The fixture skips the goal, giving and green questionnaires: no character there.
  assert.equal(names.length, 5, `${names.length} rows named a character`);
});

test("on a phone the buttons shorten, but keep their full words as their names", () => {
  // v156, the owner's phone cut list: a to-do row ends on a short "Start",
  // and sharing is an icon; the full label stays readable to a screen reader.
  const html = render({ ...STATE, reviews: [] });
  assert.match(html, /<span class="pill-long">Start in-depth assessment<\/span><span class="pill-short" aria-hidden="true">Start<\/span>/);
  assert.match(html, /id="btn-share-radar"[^>]*><svg class="share-ico"[^>]*aria-hidden="true"/);
  assert.match(html, /<span class="share-text">Share your star<\/span>/);
});

// A probe once showed "0 pledges kept" and it was the probe's own data: the
// count is every pledge met at every review, not the active pledges.
test("your effort counts every pledge kept at every review", () => {
  const reviews = [{ goals: [{ met: true }, { met: false }, { met: true }] }, { goals: [{ met: true }] }, { goals: [] }];
  const counts = effortCounts({ reviews, goals: [] });
  assert.equal(counts.reviews, 3);
  assert.equal(counts.kept, 3);
});

// --- your constellation (v171) --------------------------------------------------

test("Overview shows your constellation's name, subtitle and code once every region has a character (v190)", () => {
  const full = {
    ...STATE,
    profile: { ...STATE.profile, sleepHours: 8, weeklyLearningHours: 3, singleUsePlastics: 2 },
    baseline: { ...STATE.baseline, citacc: 12, citlearn: 12, ptm: 14, geb: 14 }
  };
  const html = render(full);
  assert.match(html, /<p class="home-type-name">[^<]+<\/p>\s*<p class="home-type-sub">The \w+ \w+<\/p>/);
  // v192: the code moved to note 3; the top is the name and subtitle only.
  const top = html.match(/<div class="home-type">[\s\S]*?<\/div>/)[0];
  assert.doesNotMatch(top, /home-type-code|65,536/);
  assert.match(html, /<p><span class="home-type-code">[A-Z]{4}-[A-Z]{4}<\/span> · 1 of 65,536 possible constellations<\/p>/);
  // Note 3 tells the story of each part of the name, from the scores.
  assert.match(html, /<ul class="home-type-why">(<li><b>[^<]+<\/b> [^<]+<\/li>){3}<\/ul>/);
  assert.match(html, /Your two strongest regions are The [\w ]+ \(\d+\) and The [\w ]+ \(\d+\)\./);
  assert.match(html, /\d+ points between your highest and lowest region: /);
  assert.match(html, /In The [\w ]+, your strongest, you are the \w+: /);
  assert.ok(html.includes("1 of 65,536 possible constellations"), "says how many there could be");
  assert.ok(!/rare/i.test(html), "claims no rarity");
  assert.ok(html.includes('id="fn-type"'), "explains how it is worked out in a note");
});

test("Overview counts the regions left until your constellation appears", () => {
  const html = render({ ...STATE, baseline: null });
  assert.ok(!html.includes("home-type-code"), "no code is drawn from missing answers");
  assert.match(html, /Your constellation appears once all eight regions have a character\. \d to go\./);
});
