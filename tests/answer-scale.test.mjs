// The answers to a question, read as a scale (the owner, 2026-09-27): "on the
// PC web ... order from low-high, left-right ... on the mobile phone ... from
// low-high, bottom-top", and the chosen answer's "color is too dark and make
// the text hard to read. I think softer shade of color would help."
//
// Every instrument lists its options from the lowest wording to the highest
// (Never ... Always), so the order is laid out by the stylesheet alone: the
// markup, the tab order and what a screen reader hears stay low to high.
//
// On a phone the owner then chose "the best answer on top" (2026-12-23), as the
// keepers' chats list them: the markup says which end that is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TALL } from "../asterism/upright/places.js";
import { INSTRUMENTS, DEEP_INSTRUMENTS, firstOnTop, isBestAnswerFirst } from "../surveys.js";
import { DEEP_NORM } from "../scoring.js";
import { AREAS } from "../asterism/shared/questionnaire/areas.js";
import { keeperChat } from "../asterism/shared/lumi-chat/keeper-chat.js";
import { instrumentBlock, deepInstrumentBlock } from "../views/instrument-forms.js";

const css = readFileSync(new URL("../css/journey.css", import.meta.url), "utf8");
const base = readFileSync(new URL("../index.css", import.meta.url), "utf8");
const phoneAt = css.indexOf("@media (max-width: 900px)");
const desktop = css.slice(0, phoneAt);
const phone = css.slice(phoneAt, css.indexOf("\n}\n", phoneAt));

const body = (src, selector) => {
  const at = src.indexOf(`${selector} {`);
  assert.ok(at >= 0, `no "${selector}" rule`);
  return src.slice(at, src.indexOf("}", at));
};

test("on a computer the answers run left to right in one row, lowest first", () => {
  const group = body(desktop, ".journey .radio-group");
  assert.match(group, /display: grid;/);
  assert.match(group, /grid-auto-flow: column;/, "one row: a wrapped second row breaks the scale");
  // Each step as wide as its words (the owner, 2026-09-27: one line, smaller
  // boxes). Equal columns wrapped "Describes me completely" onto two lines.
  assert.match(group, /grid-auto-columns: auto;/, "steps sized to their words");
  const option = body(desktop, ".journey .radio-option");
  // Two lines: the radio, then the words on one line (the owner, 2026-09-27).
  assert.match(option, /flex-direction: column;/, "the radio above its words");
});

test("on a phone the answer that scores best is on top", () => {
  const group = body(phone, ".journey .radio-group");
  assert.match(group, /display: flex;/);
  assert.match(group, /flex-direction: column-reverse;/);
  assert.match(body(phone, '.journey .radio-group[data-best="first"]'), /flex-direction: column;/);
});

test("the phone's top answer is the keeper's number 1, question for question", () => {
  // A couple, so the partner questions are asked too.
  const from = (chat, id) => (id === "about-6" ? AREAS.opening.groups[0].items.at(-1).options.at(-1).v : undefined);
  for (const [chat, area] of Object.entries(AREAS)) {
    for (const { key } of area.groups.filter((g) => INSTRUMENTS[g.key])) {
      const steps = keeperChat(chat, { from }).steps.filter((step) => step.id?.startsWith(`${key}-`));
      const onTop = firstOnTop(key, INSTRUMENTS[key].items);
      INSTRUMENTS[key].items.forEach(({ options }, i) => {
        const top = onTop[i] ? options[0] : options.at(-1);
        assert.equal(top.v, steps[i].options[0].v, `${key} ${i + 1}: ${top.l}`);
      });
    }
  }
});

test("the longer questionnaires agree with their scoring on which end is best", () => {
  for (const [key, { items }] of Object.entries(DEEP_INSTRUMENTS)) {
    const ends = (pick) => items.reduce((sum, { options }) => sum + pick(...options.map((o) => o.v)), 0);
    const topped = items.reduce((sum, { options }) => sum + (isBestAnswerFirst(key, options) ? options[0] : options.at(-1)).v, 0);
    const score = (raw) => DEEP_NORM[key](raw, 35);
    assert.equal(score(topped), Math.max(score(ends(Math.min)), score(ends(Math.max))), key);
  }
});

// The owner, 2026-12-30: "for the same set we can make the choice to be the same format".
test("questions with the same words to choose from keep one order within a questionnaire, the first one's best on top", () => {
  for (const [key, { items }] of Object.entries({ ...INSTRUMENTS, ...DEEP_INSTRUMENTS })) {
    const seen = new Map();
    firstOnTop(key, items).forEach((onTop, i) => {
      const words = items[i].options.map((o) => o.l).join("|");
      if (!seen.has(words)) seen.set(words, isBestAnswerFirst(key, items[i].options));
      assert.equal(onTop, seen.get(words), `${key} ${i + 1}`);
    });
  }
});

test("a carried-over question decides nothing: the first one asked does", () => {
  const marks = (html) => [...html.matchAll(/<div class="radio-group"( data-best="first")?>/g)].map((m) => Boolean(m[1]));
  assert.deepEqual(marks(deepInstrumentBlock("pss10", [3, 0, 1])), [false, false, false]);
});

test("relatives and friends are marked where the questions differ by that word, and nowhere else", () => {
  assert.equal((instrumentBlock("lsns").match(/<mark>(relatives|friends)<\/mark>/g) || []).length, 6);
  assert.match(deepInstrumentBlock("lsnsR"), /<mark>friends<\/mark>/);
  assert.doesNotMatch(instrumentBlock("ptm"), /<mark>/);
});

test("the form marks the questions whose list runs from its first answer", () => {
  const marks = (html) => [...html.matchAll(/<div class="radio-group"( data-best="first")?>/g)].map((m) => Boolean(m[1]));
  assert.deepEqual(marks(instrumentBlock("cfpb")), [true, true, true, false, false]);
  assert.deepEqual(marks(instrumentBlock("gse")), Array(6).fill(false));
  assert.deepEqual(marks(instrumentBlock("st5")), Array(5).fill(true));
  assert.deepEqual(marks(deepInstrumentBlock("pss10")), Array(10).fill(true));
});

const hex = (n) => n.toString(16).padStart(2, "0");
const mix = (a, pct, b) => "#" + [1, 3, 5].map(i => {
  const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16);
  return hex(Math.round((x * pct + y * (100 - pct)) / 100));
}).join("");
const lum = (h) => {
  const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("the chosen answer is a soft tint of its region, with dark ink that reads easily", () => {
  const chosen = body(css, ".journey .radio-option:has(input:checked)");
  assert.doesNotMatch(chosen, /--frame-dark|#ffffff;/, "the near-black fill with white text is gone");
  const [, pct] = chosen.match(/background: color-mix\(in srgb, var\(--chapter-hue[^)]*\) (\d+)%, #ffffff\);/) ?? [];
  assert.ok(pct, "the fill is the region's hue mixed with white");
  const ink = base.match(/--ink: (#[0-9a-f]{6});/i)[1];
  const wash = base.match(/--cream: (#[0-9a-f]{6});/i)[1];
  // The place's own colour (v196), which every question page sets as its hue.
  assert.match(css, /--chapter-hue: var\(--key\);/);
  for (const { id: region, key } of TALL) {
    const fill = mix(key, Number(pct), "#ffffff");
    assert.ok(ratio(ink, fill) >= 7, `${region}: ink on the chosen answer is ${ratio(ink, fill).toFixed(2)}:1, under 7:1`);
    // Still tells itself apart from the page and the white answers around it.
    assert.ok(lum(fill) < lum(wash), `${region}: the chosen answer is paler than the page behind it`);
  }
});
