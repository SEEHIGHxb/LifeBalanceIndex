// The night sky (#/sky, views/sky-page.js): the 28 figures a constellation can be, and which one is yours.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { DEFAULT_STATE } from "../defaults.js";
import { installDom } from "./dom-stub.mjs";

installDom();
const { skyMarkup, skyWords, yourFigure } = await import("../views/sky-page.js");
const { constellationBlock } = await import("../views/dashboard.js");
const { constellationFor, familyOf, familyRegions, strongestFirst, REGION_LETTER } = await import("../constellation.js");
const { FIGURES } = await import("../asterism/sky/figures.js");
const { indexOf, pairAt } = await import("../asterism/sky/night.js");

const STATE = {
  ...DEFAULT_STATE,
  profile: { ...DEFAULT_STATE.profile, income: 30000, sleepHours: 8, weeklyLearningHours: 3, savingsRate: 15 },
  baseline: { cfpb: 10, who5: 15, st5: 3, lsns: 18, ucla: 4, citacc: 12, citlearn: 12, ptm: 14, geb: 14 },
  aspects: { finance: 55, physical: 62, mental: 71, relationships: 48, personalGoals: 70, socialContribution: 44, environment: 58, humanityFuture: 51 }
};

test("there is one figure for every pair of regions, each with eight stars and joined into one", () => {
  const pairs = REGION_LETTER.flatMap((a, i) => REGION_LETTER.slice(i + 1).map(b => a + b));
  assert.deepEqual(FIGURES.map(f => f.pair).sort(), [...pairs].sort());
  for (const { pair, stars, lines } of FIGURES) {
    assert.equal(familyOf(pair).length, 2, pair);
    assert.equal(stars.length, 8, pair);
    assert.ok(stars.flat().every(v => v >= 0 && v <= 1), pair);
    assert.ok(lines.flat().every(n => n >= 0 && n < 8), pair);
  }
});

test("every figure has its painting, and all of them together stay light", () => {
  const folder = new URL("../asterism/sky/figures/", import.meta.url);
  assert.deepEqual(readdirSync(folder).sort(), FIGURES.map(f => `${f.art}.webp`).sort());
  const total = readdirSync(folder).reduce((sum, file) => sum + statSync(new URL(file, folder)).size, 0);
  assert.ok(total < 400 * 1024, `the paintings are ${Math.round(total / 1024)} KB`);
});

test("your figure is the one your constellation is named after, its largest star your strongest region", () => {
  const { mine, order } = yourFigure(STATE);
  assert.equal(pairAt(mine), "SW");
  assert.equal(familyOf(pairAt(mine))[0], constellationFor(STATE).name.title);
  assert.deepEqual(order, ["S", "W", "H", "D", "M", "L", "C", "X"]);
  assert.deepEqual(familyRegions("SW"), ["mental", "personalGoals"]);
  // A tie goes to the region that comes first, for the name and for the stars alike.
  assert.deepEqual(strongestFirst([70, 70, 70, 70, 70, 70, 70, 70]), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test("the panel names the figure in front, and says when it is yours", () => {
  const { mine } = yourFigure(STATE);
  const plain = (html) => html.replace(/<[^>]+>/g, "");
  assert.match(plain(skyWords(mine, mine).whose), /Your constellation: Mental and Personal Goals/);
  const other = skyWords(indexOf("ML"), mine);
  assert.match(plain(other.whose), /Rises when Finance and Humanity(&#0?39;|')s Future lead/);
  assert.equal(other.title, "Carina");
  const html = skyMarkup(mine, 0);
  assert.match(html, /<h3 class="sky-name">Lyra<\/h3>/);
  assert.match(html, /<canvas[^>]* aria-hidden="true">/);
  for (const name of ["The figure before", "The next figure"]) assert.ok(html.includes(`aria-label="${name}"`), name);
});

test("without a character in every region the sky still opens, and says how many are left", () => {
  const { mine, order, left } = yourFigure({ ...STATE, baseline: null });
  assert.equal(mine, null);
  assert.deepEqual(order, []);
  assert.ok(left > 0);
  const html = skyMarkup(mine, left);
  assert.match(html, /28 constellations/);
  assert.match(html, new RegExp(`${left} to go`));
  assert.match(html, /class="sky-mine" hidden/);
});

test("Overview leads to the sky from your constellation's name", () => {
  assert.match(constellationBlock(constellationFor(STATE)), /<a class="pill home-type-sky" href="#\/sky">/);
});
