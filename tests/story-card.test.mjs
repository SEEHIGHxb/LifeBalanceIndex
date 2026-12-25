// tests/story-card.test.mjs - the shareable card.
//
// No canvas is needed anywhere here. drawStoryCard() only ever talks to a 2D
// context, so a RECORDING STUB standing in for one turns "what got drawn"
// into a plain array that can be asserted against. That is what lets a
// pixel-producing feature be tested in Node with no browser and no snapshots.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import {
  drawStoryCard, storyCardData, fitText, wrapText, stickerPose, STAR_VALLEY,
  THEMES, DETAIL_LEVELS, STORY_W, STORY_H, SAFE_TOP, SAFE_LOW
} from "../story-card.js";
import { radarPoints, starOutline, starRay, RADAR_KEYS } from "../chart.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const ASPECTS = {
  finance: 62, physical: 48, mental: 71, relationships: 55,
  personalGoals: 60, socialContribution: 30, environment: 44, humanityFuture: 38
};
const AVERAGE = {
  finance: 55, physical: 62, mental: 69, relationships: 70,
  personalGoals: 59, socialContribution: 32, environment: 50, humanityFuture: 44
};
const GRADES = {
  finance: { grade: "B" }, physical: { grade: "C" }, mental: { grade: "A" },
  relationships: null, personalGoals: { grade: "C" },
  socialContribution: { grade: "D" }, environment: { grade: "C" },
  humanityFuture: { grade: "F" }
};

// Records every call and every coordinate. measureText returns a plausible
// width so the wrapping and truncation paths execute for real.
function stubContext() {
  const calls = [];
  const points = [];
  const texts = [];
  const mark = (x, y) => { if (Number.isFinite(x) && Number.isFinite(y)) points.push({ x, y }); };
  return {
    calls, points, texts,
    fillStyle: "", strokeStyle: "", lineWidth: 0, font: "",
    textAlign: "", textBaseline: "",
    save() { calls.push(["save"]); },
    restore() { calls.push(["restore"]); },
    beginPath() { calls.push(["beginPath"]); },
    closePath() { calls.push(["closePath"]); },
    fill() { calls.push(["fill"]); },
    stroke() { calls.push(["stroke"]); },
    setLineDash(d) { calls.push(["setLineDash", d]); },
    fillRect(x, y, w, h) { calls.push(["fillRect", x, y, w, h]); },
    moveTo(x, y) { calls.push(["moveTo", x, y]); mark(x, y); },
    lineTo(x, y) { calls.push(["lineTo", x, y]); mark(x, y); },
    arc(x, y, r) { calls.push(["arc", x, y, r]); mark(x, y - r); mark(x, y + r); },
    fillText(s, x, y) {
      calls.push(["fillText", s, x, y]);
      texts.push(String(s));
      // Record the drawn EXTENT, not just the anchor. An earlier version of
      // this stub tracked only (x, y), which let three long axis labels ship
      // clipped off the left edge of the canvas — the anchor was comfortably
      // inside while the text ran past it.
      const w = this.measureText(s).width;
      const left = this.textAlign === "left" ? x
        : this.textAlign === "right" ? x - w : x - w / 2;
      texts.extents = texts.extents || [];
      texts.extents.push({ s: String(s), left, right: left + w, y });
      mark(x, y);
    },
    measureText(s) { return { width: String(s).length * 14 }; }
  };
}

const draw = (opts, extra = {}) => {
  const ctx = stubContext();
  const data = storyCardData({
    name: "Jojo", date: new Date("2026-07-31T00:00:00Z"),
    aspects: ASPECTS, average: AVERAGE, index: 58,
    bandLabel: "Steady balance", standing: { count: 5, total: 8 }, grades: GRADES,
    ...extra
  });
  drawStoryCard(ctx, data, opts);
  return ctx;
};

test("nothing is drawn under Instagram's own chrome, at any detail level", () => {
  for (const detail of DETAIL_LEVELS) {
    for (const theme of Object.keys(THEMES)) {
      const ctx = draw({ theme, detail });
      // fillRect is excluded deliberately: the only one is the full-bleed
      // background, which is SUPPOSED to cover the reserved bands.
      const stray = ctx.points.filter(p => p.y < SAFE_TOP || p.y > SAFE_LOW);
      assert.deepEqual(stray, [], `${theme}/${detail} drew outside the safe band`);
      const sideways = ctx.points.filter(p => p.x < 0 || p.x > STORY_W);
      assert.deepEqual(sideways, [], `${theme}/${detail} drew outside the canvas width`);
    }
  }
});

test("no drawn text runs off either edge of the card", () => {
  // The regression this exists for: at the `full` detail level the long
  // left-hand labels ("Social Contribution  D", "Humanity's Future  C") were
  // anchored inside the canvas but rendered past its left edge, so the words
  // arrived on the exported PNG with their first letters missing.
  for (const detail of DETAIL_LEVELS) {
    for (const theme of Object.keys(THEMES)) {
      const ctx = draw({ theme, detail });
      const clipped = (ctx.texts.extents || [])
        .filter(e => e.left < 0 || e.right > STORY_W)
        .map(e => `${e.s} [${Math.round(e.left)}..${Math.round(e.right)}]`);
      assert.deepEqual(clipped, [], `${theme}/${detail} clipped text at the canvas edge`);
    }
  }
});

// The owner, 2026-09-28: each region shows its score or its character.
test("the detail level decides what each region's label shows", () => {
  const full = draw({ detail: "full" }).texts;
  const labels = { mental: { region: "The Still Water", character: "Boatman" } };
  const character = draw({ detail: "character" }, { labels }).texts;
  assert.ok(full.includes("The Market") === false && full.some(s => s.startsWith("Mental")), "without labels the aspect is named");
  assert.ok(full.includes("71") && full.includes("30"), "Score printed every score");
  assert.ok(character.includes("The Still Water") && character.includes("Boatman"), "Character left out the character");
  assert.ok(!character.includes("71"), "a region with a character still printed its score");
  assert.ok(!character.includes("30") && character.includes("–"), "a region with no character shows a dash, not its score (v182)");
});

test("the card prints no grade letters", () => {
  const full = draw({ detail: "full" }).texts;
  assert.ok(!full.some(s => /\s{2}[A-F]$/.test(s)), `a grade letter was drawn: ${full.join(" | ")}`);
});

test("the card drops the band, the standing line and the old subtitle", () => {
  for (const detail of DETAIL_LEVELS) {
    const texts = draw({ detail }).texts;
    assert.ok(!texts.includes("Steady balance"), `${detail} still drew the band`);
    assert.ok(!texts.some(s => s.includes("5 of 8")), `${detail} still drew the standing line`);
    assert.ok(!texts.includes("LIFE BALANCE INDEX"), `${detail} still drew the old subtitle`);
  }
});

// The labels sit round the star (v138), so none may overlap another, the
// sticker's rim, or the lines above and below.
test("no two drawn lines of text overlap", () => {
  for (const detail of DETAIL_LEVELS) {
    const lines = draw({ detail }, { labels: { mental: { region: "The Still Water", character: "Boatman" } } }).texts.extents;
    const clash = [];
    lines.forEach((a, i) => lines.slice(i + 1).forEach(b => {
      if (Math.abs(a.y - b.y) < 26 && a.left < b.right && b.left < a.right) clash.push(`${a.s} / ${b.s}`);
    }));
    assert.deepEqual(clash, [], `${detail}: overlapping text`);
  }
});

test("each region's label sits outside the star, never on it", () => {
  const ctx = draw({ detail: "full" });
  const cx = 540, cy = 950, rim = 226 + 18;
  const names = ctx.texts.extents.filter(e => /^(Finance|Physical|Mental|Relationships|Personal|Social|Environment|Humanity)/.test(e.s));
  assert.equal(names.length, 8);
  for (const e of names) {
    const nearestX = Math.max(e.left, Math.min(cx, e.right));
    assert.ok(Math.hypot(nearestX - cx, e.y - cy) > rim, `${e.s} sits on the star`);
  }
});

test("both themes resolve to literal colors, never CSS variables", () => {
  // A `var(--…)` here would survive lint and tests but render as transparent
  // black on the exported PNG, because a canvas has no cascade to resolve it.
  const src = readFileSync(join(root, "story-card.js"), "utf8");
  assert.ok(!/var\(--/.test(src), "story-card.js must not reference CSS custom properties");

  for (const [name, theme] of Object.entries(THEMES)) {
    for (const [token, value] of Object.entries(theme)) {
      assert.match(value, /^(#[0-9a-f]{6}|rgba?\()/i, `${name}.${token} is not a literal color`);
    }
  }
});

test("an unknown theme or detail falls back rather than drawing nothing", () => {
  const ctx = draw({ theme: "chartreuse", detail: "everything-please" });
  assert.ok(ctx.texts.includes("58"), "a bad option set produced an empty card");
  assert.ok(ctx.texts.includes("71"), "the fallback detail level should be Score");
});

test("radarPoints puts 0 at the centre and 100 on the rim, in chart order", () => {
  const zero = radarPoints({}, RADAR_KEYS, 500, 500, 300);
  zero.forEach(pt => {
    assert.ok(Math.abs(pt.x - 500) < 1e-9 && Math.abs(pt.y - 500) < 1e-9, "0 should sit at the centre");
  });

  const rim = radarPoints(
    Object.fromEntries(RADAR_KEYS.map(k => [k, 100])), RADAR_KEYS, 500, 500, 300
  );
  rim.forEach(pt => {
    const dist = Math.hypot(pt.x - 500, pt.y - 500);
    assert.ok(Math.abs(dist - 300) < 1e-9, "100 should sit on the rim");
  });

  // First axis points straight up; the eight are evenly spaced clockwise.
  assert.equal(rim[0].key, "finance");
  assert.ok(Math.abs(rim[0].x - 500) < 1e-9 && rim[0].y < 500, "the first axis should point up");
  assert.equal(rim.length, 8);
});

test("out-of-range and missing scores are clamped, never escaping the rim", () => {
  const pts = radarPoints(
    { finance: 250, physical: -40, mental: NaN, relationships: "oops" },
    RADAR_KEYS, 500, 500, 300
  );
  assert.equal(pts[0].value, 100);
  assert.equal(pts[1].value, 0);
  assert.equal(pts[2].value, 0);
  assert.equal(pts[3].value, 0);
  pts.forEach(pt => {
    assert.ok(Math.hypot(pt.x - 500, pt.y - 500) <= 300 + 1e-9, "a point escaped the rim");
  });
});

// The owner, 2026-10-03: the card needs neither the name nor the date.
test("the card draws neither your name nor the date", () => {
  for (const detail of DETAIL_LEVELS) {
    const texts = draw({ detail }, { name: "Jojo" }).texts;
    assert.ok(!texts.some(s => s.includes("Jojo")), `${detail} drew the name`);
    assert.ok(!texts.some(s => /2026|July/.test(s)), `${detail} drew the date`);
  }
  const data = storyCardData({ name: "Jojo", date: new Date("2026-07-31T00:00:00Z") });
  assert.equal(data.name, undefined);
  assert.equal(data.dateText, undefined);
});

test("fitText leaves a name that already fits completely alone", () => {
  const ctx = stubContext();
  assert.equal(fitText(ctx, "Jojo", 1000), "Jojo");
  assert.equal(fitText(ctx, "", 1000), "");
});

test("wrapText breaks Thai, which has no spaces to break on", () => {
  const ctx = stubContext();
  // One space-free token far wider than the line: word wrapping alone would
  // overflow, so it has to fall back to breaking by character.
  const thai = "ก".repeat(120);
  const lines = wrapText(ctx, thai, 280, 2);
  assert.equal(lines.length, 2);
  lines.forEach(line => assert.ok(ctx.measureText(line).width <= 280, "a wrapped line still overflows"));
  assert.ok(lines[1].endsWith("…"), "the overflowing tail should be ellipsised");
});

test("the card is a 9:16 story frame with the reserved bands accounted for", () => {
  assert.equal(STORY_W, 1080);
  assert.equal(STORY_H, 1920);
  assert.equal(STORY_W / STORY_H, 9 / 16);
  assert.equal(SAFE_TOP, 250);
  assert.equal(SAFE_LOW, 1670);
});

test("storyCardData survives missing fields", () => {
  const bare = storyCardData({});
  assert.deepEqual(bare.aspects, {});
  assert.deepEqual(bare.labels, {});
  assert.equal(bare.shape, "star");
  assert.equal(bare.constellation, null);
});

// --- the card as the map (Phase 4): the symmetric Lumi Star -------------------

const CX = 540;
const CY = 880;
const R = 260;
const dist = (pt) => Math.hypot(pt.x - CX, pt.y - CY);

test("the star's outline is symmetric: every tip on the rim, every valley at S1's depth", () => {
  const pts = starOutline(CX, CY, R);
  assert.equal(pts.length, 16);
  pts.forEach((pt, i) => {
    const want = pt.tip ? R : STAR_VALLEY * R;
    assert.ok(Math.abs(dist(pt) - want) < 1e-9, `point ${i} is off the symmetric star`);
    assert.equal(pt.tip, i % 2 === 0);
  });
});

test("a ray fills to its score and never leaves the outline", () => {
  for (const score of [0, 12, 50, 100, 140, -3, "junk"]) {
    const [centre, before, tip, after] = starRay(3, score, CX, CY, R);
    const f = Math.max(0, Math.min(100, Number(score) || 0)) / 100;
    assert.deepEqual(centre, { x: CX, y: CY });
    assert.ok(Math.abs(dist(tip) - R * f) < 1e-9, `score ${score}: the tip is not at its level`);
    for (const v of [before, after]) assert.ok(dist(v) <= STAR_VALLEY * R + 1e-9, "a valley escapes the outline");
  }
  // The halves share the tip: one reading on each side of the ray.
  const start = starRay(0, 60, CX, CY, R, "start");
  const end = starRay(0, 60, CX, CY, R, "end");
  assert.equal(start.length, 3);
  assert.deepEqual(start[2], end[1]);
  assert.ok(start[1].x < CX && end[2].x > CX, "the top ray's start side is its left");
});

test("the sticker drops in large and turned, and is exactly at rest at the end", () => {
  const start = stickerPose(0);
  assert.ok(start.scale > 1.3 && start.turn < -30, `the drop starts at ${JSON.stringify(start)}`);
  assert.deepEqual(stickerPose(1), { scale: 1, turn: -4 }, "at rest it sits at its tilt");
  const late = stickerPose(0.9);
  assert.ok(Math.abs(late.scale - 1) < 0.02 && Math.abs(late.turn + 4) < 1, "it has all but settled by the end");
});

test("the card is drawn whole unless asked for a stage of the assembly", () => {
  const whole = draw({ detail: "full" });
  const same = draw({ detail: "full", grow: 1 });
  assert.deepEqual(whole.texts, same.texts);
  assert.deepEqual(whole.points, same.points);
  const early = draw({ detail: "full", grow: 0.2 });
  assert.notDeepEqual(early.points, whole.points, "mid-assembly the shape is still growing");
});

test("one draw's canvas state never carries into the next (the sheet reuses its context)", () => {
  // Record the join and the alpha in force at every stroke and fill.
  const strokes = (ctx) => ctx.calls.filter(c => c[0] === "stroke" || c[0] === "fill");
  const tracking = () => {
    const ctx = stubContext();
    ctx.lineJoin = "miter";
    ctx.globalAlpha = 1;
    for (const name of ["stroke", "fill"]) {
      const orig = ctx[name];
      ctx[name] = function () { orig.call(this); this.calls.at(-1).push(this.lineJoin, this.globalAlpha); };
    }
    return ctx;
  };
  const data = storyCardData({ name: "Jojo", aspects: ASPECTS, average: AVERAGE, index: 58, grades: GRADES });
  const fresh = tracking();
  drawStoryCard(fresh, data, { detail: "full" });
  const reused = tracking();
  drawStoryCard(reused, data, { detail: "character", grow: 0.8 });
  reused.calls.length = 0;
  drawStoryCard(reused, data, { detail: "full" });
  assert.deepEqual(strokes(reused), strokes(fresh), "a second draw on the same context came out different");
});

// The owner, v171-v172: the card carries the code only, never the answers.
// And 2026-10-03: Score shows the Balance Index; Character shows the code
// under its own heading, and no Balance Index.
test("the line under the star follows the labels: the index with Score, your constellation with Character", () => {
  const constellation = { complete: true, code: "TGPE-AWRC", left: 0 };
  const score = draw({ detail: "full" }, { constellation }).texts;
  assert.ok(score.includes("Balance Index") && score.includes("58"), "Score dropped the Balance Index");
  assert.ok(!score.includes("TGPE-AWRC") && !score.includes("Your constellation"), "Score drew the constellation");

  const ctx = draw({ detail: "character" }, { constellation });
  assert.ok(ctx.texts.includes("Your constellation"), "Character left out the heading");
  assert.ok(ctx.texts.includes("TGPE-AWRC"), "Character left out the code");
  assert.ok(!ctx.texts.includes("Balance Index") && !ctx.texts.includes("58"), "Character still drew the Balance Index");
  assert.deepEqual(ctx.points.filter(p => p.y < SAFE_TOP || p.y > SAFE_LOW), []);
});

// v190: with a name, Character shows it, the subtitle, then the code, small,
// all inside the safe band.
test("Character draws your constellation's name and subtitle above its code", () => {
  const constellation = { complete: true, code: "TGPE-AWRC", left: 0, name: { title: "Pleiades", subtitle: "The Bright Hearth" } };
  assert.deepEqual(storyCardData({ constellation }).constellation, { code: "TGPE-AWRC", name: "Pleiades", subtitle: "The Bright Hearth" });
  const ctx = draw({ detail: "character" }, { constellation });
  for (const s of ["Your constellation", "Pleiades", "The Bright Hearth", "TGPE-AWRC"]) assert.ok(ctx.texts.includes(s), `missing ${s}`);
  assert.deepEqual(ctx.points.filter(p => p.y < SAFE_TOP || p.y > SAFE_LOW), []);
  const score = draw({ detail: "full" }, { constellation }).texts;
  assert.ok(!score.includes("Pleiades"), "Score drew the name");
});

// v192: Thai has no italic, so its name and subtitle draw upright. Since v196
// no language's do: the app's own faces have no italic either.
test("a constellation's name draws upright, never a fake italic", () => {
  const constellation = { complete: true, code: "TGPE-AWRC", left: 0, name: { title: "ดาวลูกไก่", subtitle: "เตาไฟที่สว่างไสว" } };
  const fontOf = (title, subtitle) => {
    const ctx = stubContext();
    const drawn = {};
    const fillText = ctx.fillText;
    ctx.fillText = function (s, x, y) { drawn[s] = this.font; return fillText.call(this, s, x, y); };
    drawStoryCard(ctx, storyCardData({ aspects: ASPECTS, index: 58, constellation: { ...constellation, name: { title, subtitle } } }), { detail: "character" });
    return drawn;
  };
  const th = fontOf("ดาวลูกไก่", "เตาไฟที่สว่างไสว");
  assert.doesNotMatch(th["เตาไฟที่สว่างไสว"], /italic/);
  assert.match(th["ดาวลูกไก่"], /^700 /);
  assert.doesNotMatch(fontOf("Pleiades", "The Bright Hearth")["The Bright Hearth"], /italic/);
});

test("before every region has a character, Character shows a dash under the heading", () => {
  const partial = draw({ detail: "character" }, { constellation: { complete: false, code: null, left: 3 } }).texts;
  assert.ok(partial.includes("Your constellation"));
  assert.ok(!partial.some(s => /^[A-Z]{4}-[A-Z]{4}$/.test(s)), "no constellation before all eight regions");
  assert.ok(partial.filter(s => s === "–").length >= 1);
  assert.ok(!partial.includes("58"), "the Balance Index stood in for the code");
  assert.equal(storyCardData({ constellation: { complete: true, code: 5 } }).constellation, null);
});
