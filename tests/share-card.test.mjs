// The card a reader shares (views/share-card.js): their constellation over the lake, and a panel of words. The drawing talks only to a 2D
// context, so a stand-in that writes down what it is told is enough to test it without a browser.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { DEFAULT_STATE } from "../defaults.js";
import { loadLang, setLang } from "../i18n.js";
import { installDom } from "./dom-stub.mjs";

installDom();
const { cardData, drawCard, placeFigure, LAKE_PIECES, CARD_W, CARD_H, SAFE } = await import("../views/share-card.js");
const { openShareSheet } = await import("../views/share.js");
const { LAKE, FIGURE_ART } = await import("../views/sky-page.js");
const { FIGURES } = await import("../asterism/sky/figures.js");
const { REGION_LETTER } = await import("../constellation.js");
const { PATTERNS } = await import("../asterism/shared/stars/patterns.js");
const { RADAR_KEYS } = await import("../chart.js");
const { characterFor } = await import("../characters.js");
const { wrap } = await import("../views/card-words.js");
await loadLang("th");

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
  span: [0.1, 0.9, 0.1, 0.9]
};

// A reader who is the same one of the four characters in every region, with two regions leading.
const reader = (index, pair, rest = 40) => {
  const first = index < 2, second = index % 2 === 0;
  return {
    ...STATE,
    profile: {
      ...STATE.profile, income: first ? 90000 : 4000, sleepHours: second ? 8 : 5, weeklyVigorousDays: first ? 4 : 0, weeklyVigorousMins: 60, weeklyModerateDays: 0, weeklyWalkingDays: 0,
      weeklyLearningHours: second ? 5 : 0, savingsRate: first ? 20 : 0, monthlyDonations: first ? 3000 : 0, volunteeringHours: 0, singleUsePlastics: second ? 1 : 9
    },
    baseline: { cfpb: second ? 16 : 2, who5: first ? 20 : 5, st5: second ? 1 : 9, lsns: first ? 22 : 6, ucla: second ? 3 : 9, citacc: first ? 14 : 5, citlearn: second ? 15 : 3, ptm: second ? 22 : 3, geb: first ? 20 : 4 },
    aspects: Object.fromEntries(RADAR_KEYS.map((key, i) => [key, pair.includes(REGION_LETTER[i]) ? 85 : rest]))
  };
};

function recorder() {
  const said = [], drawn = [];
  const c = new Proxy({}, {
    get(kept, key) {
      if (key === "canvas") return image("card");
      if (key === "measureText") return (words) => ({ width: words.length * Number(/(\d+)px/.exec(kept.font)[1]) * 0.55 });
      if (key === "fillText") return (words, x, y) => said.push({ words, x, y, align: kept.textAlign, font: kept.font, size: Number(/(\d+)px/.exec(kept.font)[1]) });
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

test("it tells the constellation, its sky and the two strongest areas, and nothing of the reader's answers", () => {
  const { c, said } = recorder(), data = cardData(STATE);
  drawCard(c, data, ART);
  const words = said.map(s => s.words).join(" ");
  for (const part of ["Asterism", data.title, data.subtitle, data.story, data.sky, "Mental", "Poet", "Personal Goals", "Artisan", "Which constellation are you?", "asterism.plainpoint.net"]) {
    assert.ok(words.includes(part), `"${part}" is not on the card`);
  }
  assert.doesNotMatch(words, /\d/, "no score, no date");
  assert.doesNotMatch(words, /Fixture/, "no name");
});

test("every word stays clear of the edges, of Instagram's buttons and of its neighbours, for all 28 figures and 32 characters", () => {
  for (const lang of ["en", "th"]) {
    setLang(lang);
    for (const { pair } of FIGURES) for (const index of [0, 1, 2, 3]) for (const rest of [40, 60, 75, 20]) {
      const { c, said } = recorder(), data = cardData(reader(index, pair, rest));
      assert.equal(data.pair, pair);
      drawCard(c, data, ART);
      const boxes = said.map(({ words, x, y, size, align, font }) => {
        assert.equal(align, "center");
        const wide = words.length * size * 0.55, left = x - wide / 2;
        assert.ok(left >= 60 && left + wide <= CARD_W - 60, `${lang}: "${words}" (${font}) is wider than the card allows`);
        assert.ok(x === CARD_W / 2 || (x < CARD_W / 2 ? left + wide < CARD_W / 2 - 10 : left > CARD_W / 2 + 10), `${lang}: "${words}" crosses into the other half of the ticket`);
        assert.ok(y - size >= SAFE - 1 && y <= CARD_H - SAFE, `${lang}: "${words}" is under Instagram's buttons`);
        return { words, left, right: left + wide, top: y - size, foot: y };
      });
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => {
        const apart = a.right <= b.left || b.right <= a.left || a.foot <= b.top + 0.01 || b.foot <= a.top + 0.01;
        assert.ok(apart, `${lang}: "${a.words}" runs into "${b.words}"`);
      }));
    }
  }
});

test("a line that names a weakness is kinder on the card, and every other character keeps its own", () => {
  const pinches = /hasn't|never quite|faded|fewer|short nights|not |plastic|lot right now/;
  for (const index of [0, 1, 2, 3]) for (const { pair } of FIGURES) {
    const state = reader(index, pair);
    for (const { name, line } of cardData(state).strongest) assert.doesNotMatch(line, pinches, name);
  }
  const [poet] = cardData(STATE).strongest;
  assert.equal(poet.line, characterFor(STATE, "mental").line);
});

test("each strongest area wears its own character's star pattern", () => {
  assert.deepEqual(cardData(STATE).strongest.map(s => s.pattern), ["quill", "hammer"]);
  for (const index of [0, 1, 2, 3]) for (const { pair } of FIGURES) for (const { pattern } of cardData(reader(index, pair)).strongest) assert.ok(PATTERNS[pattern], pattern);
});

test("the sky's sentence follows the gap between the highest and lowest area", () => {
  assert.equal(new Set([80, 60, 45, 10].map(rest => cardData(reader(0, "MH", rest)).sky)).size, 4);
});

test("a Thai heading is set in Mitr at the one weight it has, so it is never thickened by the browser", () => {
  setLang("th");
  const { c, said } = recorder();
  drawCard(c, cardData(STATE), ART);
  for (const { words, font } of said.filter(s => /Mitr/.test(s.font) && /[\u0E00-\u0E7F]/.test(s.words))) assert.match(font, /^500 /, words);
  assert.match(said.find(s => s.words === "กลุ่มดาวพิณ").font, /^500 89px 'Fredoka', 'Mitr'/);
});

test("the name stands with its figure above the ticket, and the question under it", () => {
  const { c, said } = recorder(), data = cardData(STATE);
  drawCard(c, data, ART);
  const at = (words) => said.find(s => s.words === words).y;
  assert.ok(at(data.title) < at(data.subtitle) && at(data.subtitle) < Math.min(...said.filter(s => data.story.includes(s.words)).map(s => s.y)));
  assert.ok(at("Which constellation are you?") > Math.max(...data.strongest.map(({ name }) => at(name))));
});

test("long words break into even lines, Thai at a phrase", () => {
  const c = { measureText: (s) => ({ width: s.length * 10 }) };
  const lines = wrap(c, "The weaver and the cowherd: love, and the work of your hands.", 400);
  assert.equal(lines.length, 2);
  assert.ok(Math.abs(lines[0].length - lines[1].length) < 10, lines.join(" / "));
  assert.deepEqual(wrap(c, "หญิงทอผ้ากับหนุ่มเลี้ยงวัว ความรัก และงานจากสองมือของคุณ", 400), ["หญิงทอผ้ากับหนุ่มเลี้ยงวัว", "ความรัก และงานจากสองมือของคุณ"]);
  assert.deepEqual(wrap(c, "Short.", 400), ["Short."]);
});

test("all eight stars stand on the figure, and the lake is drawn, with nobody on it", () => {
  const { c, drawn } = recorder();
  drawCard(c, cardData(STATE), ART);
  const names = drawn.map(d => d.name);
  for (const letter of REGION_LETTER) assert.equal(names.filter(n => n === `star ${letter}`).length, 1);
  for (const piece of LAKE_PIECES) assert.ok(names.includes(piece), `${piece} was not drawn`);
  assert.ok(!names.some(n => /lumi|keeper/.test(n)));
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

test("every figure fills its part of the sky and stays inside it, wherever its painting sits in its square", () => {
  for (const figure of FIGURES) for (const span of [[0.1, 0.9, 0.3, 0.94], [0.2, 0.7, 0, 0.5]]) {
    const { size, x, y } = placeFigure(figure, span, 800), side = size / 0.76;
    const ys = [...span.slice(2).map(v => y + (v - 0.5) * side), ...figure.stars.map(([, v]) => y + (v - 0.5) * size)];
    const xs = [...span.slice(0, 2).map(v => x + (v - 0.5) * side), ...figure.stars.map(([u]) => x + (u - 0.5) * size)];
    assert.ok(Math.min(...ys) >= 344.9 && Math.max(...ys) <= 800.1, `${figure.art} leaves its sky`);
    assert.ok(Math.min(...xs) >= 149.9 && Math.max(...xs) <= CARD_W - 149.9, `${figure.art} is too wide`);
  }
});
