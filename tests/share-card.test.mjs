// The card a reader shares (views/share-card.js): their constellation over the lake. The drawing talks only to a 2D
// context, so a stand-in that writes down what it is told is enough to test it without a browser.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { DEFAULT_STATE } from "../defaults.js";
import { setLang } from "../i18n.js";
import { installDom } from "./dom-stub.mjs";

installDom();
const { cardData, drawCard, figureY, LAKE_PIECES, CARD_W, CARD_H, SAFE } = await import("../views/share-card.js");
const { openShareSheet } = await import("../views/share.js");
const { LAKE, FIGURE_ART } = await import("../views/sky-page.js");
const { FIGURES } = await import("../asterism/sky/figures.js");
const { REGION_LETTER } = await import("../constellation.js");

const STATE = {
  ...DEFAULT_STATE,
  profile: { ...DEFAULT_STATE.profile, name: "Fixture", income: 30000, sleepHours: 8, weeklyLearningHours: 3, savingsRate: 15 },
  baseline: { cfpb: 10, who5: 15, st5: 3, lsns: 18, ucla: 4, citacc: 12, citlearn: 12, ptm: 14, geb: 14 },
  aspects: { finance: 55, physical: 62, mental: 71, relationships: 48, personalGoals: 70, socialContribution: 44, environment: 58, humanityFuture: 51 }
};

const image = (name) => ({ name, naturalWidth: 640, naturalHeight: 480 });
const ART = {
  lake: Object.fromEntries(LAKE_PIECES.map(name => [name, image(name)])),
  stars: Object.fromEntries(REGION_LETTER.map(letter => [letter, image(`star ${letter}`)])),
  figure: image("figure"),
  span: [0.1, 0.9]
};

function recorder() {
  const said = [], drawn = [];
  const c = new Proxy({}, {
    get(kept, key) {
      if (key === "canvas") return image("card");
      if (key === "measureText") return (words) => ({ width: words.length * Number(/(\d+)px/.exec(kept.font)[1]) * 0.55 });
      if (key === "fillText") return (words, x, y) => said.push({ words, x, y, font: kept.font, size: Number(/(\d+)px/.exec(kept.font)[1]) });
      if (key === "drawImage") return (im, ...at) => drawn.push({ name: im.name, at });
      if (/Gradient$/.test(String(key))) return () => ({ addColorStop() {} });
      return kept[key] ?? (() => {});
    },
    set(kept, key, value) { kept[key] = value; return true; }
  });
  return { c, said, drawn };
}

beforeEach(() => {
  installDom();
  const { c } = recorder();
  globalThis.document.createElement = () => ({ getContext: () => c });
  setLang("en");
});

test("the card is the reader's own figure: the two strongest areas raise it, the strongest star first", () => {
  const data = cardData(STATE);
  assert.equal(data.pair, "SW", "mental and personal goals lead");
  assert.equal(data.title, "Lyra");
  assert.match(data.subtitle, /^The \w+ \w+$/);
  assert.deepEqual(data.order.slice(0, 2), ["S", "W"]);
  assert.equal(data.scores.S, 71);
  for (const colour of Object.values(data.colours)) assert.match(colour, /^#[0-9a-f]{6}$/i, "the glow adds two digits to it");
});

test("there is no card, and no sheet, until every region has a character", () => {
  assert.equal(cardData({ ...STATE, baseline: null }), null);
  assert.equal(openShareSheet({ ...STATE, baseline: null }), null);
});

test("it says the app, its address and the constellation, and nothing of the reader's answers", () => {
  const { c, said } = recorder(), data = cardData(STATE);
  drawCard(c, data, ART);
  assert.deepEqual(said.map(s => s.words), ["Asterism", "asterism.plainpoint.net", data.title, data.subtitle]);
});

test("every word stays inside the card and clear of Instagram's own buttons, in both languages", () => {
  for (const lang of ["en", "th"]) {
    setLang(lang);
    for (const { pair } of FIGURES) {
      const { c, said } = recorder();
      drawCard(c, { ...cardData(STATE), pair, title: lang === "th" ? "กลุ่มดาวมงกุฎเหนือกลุ่มดาวมงกุฎเหนือ" : "Corona Borealis Australis" }, ART);
      for (const { words, y, size } of said) {
        assert.ok(words.length * size * 0.55 <= CARD_W - 120, `"${words}" is wider than the card allows`);
        assert.ok(y - size >= SAFE && y <= CARD_H - SAFE, `"${words}" is under Instagram's buttons`);
      }
    }
  }
});

test("a Thai name is set in the Thai face", () => {
  const { c, said } = recorder();
  drawCard(c, { ...cardData(STATE), title: "กลุ่มดาวพิณ" }, ART);
  assert.match(said[2].font, /^700 84px 'Sarabun'/);
});

test("all eight stars stand on the figure, and the lake and Lumi are drawn", () => {
  const { c, drawn } = recorder();
  drawCard(c, cardData(STATE), ART);
  const names = drawn.map(d => d.name);
  for (const letter of REGION_LETTER) assert.equal(names.filter(n => n === `star ${letter}`).length, 1);
  for (const piece of LAKE_PIECES) assert.ok(names.includes(piece), `${piece} was not drawn`);
});

test("a stronger area has a larger star", () => {
  const { c, drawn } = recorder();
  drawCard(c, cardData(STATE), ART);
  const wide = (letter) => drawn.find(d => d.name === `star ${letter}`).at[2];
  assert.ok(wide("S") > wide("X"), "mental at 71 over giving at 44");
});

test("every picture the card can ask for is in the app", () => {
  const { stars } = cardData(STATE);
  for (const name of [...LAKE_PIECES, ...Object.values(stars)]) assert.ok(existsSync(new URL(`../${LAKE}${name}.webp`, import.meta.url)), name);
  for (const { art } of FIGURES) assert.ok(existsSync(new URL(`../${FIGURE_ART}${art}.webp`, import.meta.url)), art);
});

test("a figure painted low in its square is lifted clear of the name", () => {
  const bull = FIGURES.find(f => f.pair === "MH");
  const foot = (y, span) => y + (span[1] - 0.5) * 1000;
  assert.ok(foot(figureY(bull, [0.3, 0.94]), [0.3, 0.94]) < 1145);
});
