// The three views of your eight scores (v134): the geometry they share
// (chart.js shapeKite), the figure and its switch (views/shape.js), and the Landing the ASTERISM wordmark now leads to.
import { test } from "node:test";
import assert from "node:assert/strict";
import { shapeKite, shapeRim, radarPoints, starOutline, starRay, STAR_VALLEY, SHAPE_VIEWS, RADAR_KEYS } from "../chart.js";

const store = new Map();
globalThis.localStorage = {
  getItem: k => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: k => store.delete(k)
};
const { shapeFigure, shapeSwitchMarkup, readShapeView, saveShapeView, shapeDial, viewAtTurn, turnFor, settleTurn } = await import("../views/shape.js");

const SCORES = [55, 62, 71, 48, 70, 44, 58, 51];
const close = (a, b) => Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9;

test("every view puts each score's tip in the same place", () => {
  for (let i = 0; i < 8; i++) {
    const tips = SHAPE_VIEWS.map(v => shapeKite(v, i, SCORES, 50, 50, 47)[2]);
    assert.ok(close(tips[0], tips[1]) && close(tips[1], tips[2]), `tip ${i} moves between views`);
  }
});

test("the radar's kites tile its polygon: each kite's after is the next one's before", () => {
  for (let i = 0; i < 8; i++) {
    const kite = shapeKite("radar", i, SCORES, 50, 50, 47);
    const next = shapeKite("radar", (i + 1) % 8, SCORES, 50, 50, 47);
    assert.ok(close(kite[3], next[1]), `kite ${i} leaves a gap`);
  }
});

test("a kite always has four points, halves included, so any view morphs into any other", () => {
  for (const view of SHAPE_VIEWS) {
    for (const half of ["both", "start", "end"]) {
      assert.equal(shapeKite(view, 3, SCORES, 50, 50, 47, half).length, 4, `${view}/${half}`);
    }
  }
});

test("scores outside 0-100, or missing, stay inside the rim", () => {
  const wild = [150, -20, null, undefined, "x", 100, 0, 50];
  for (const view of SHAPE_VIEWS) {
    for (let i = 0; i < 8; i++) {
      for (const p of shapeKite(view, i, wild, 50, 50, 47)) {
        assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), `${view} ${i} is not a number`);
        assert.ok(Math.hypot(p.x - 50, p.y - 50) <= 47 + 1e-9, `${view} ${i} escapes the rim`);
      }
    }
  }
});

test("the radar's rim is an octagon through the eight axes; the asterism has none", () => {
  assert.equal(shapeRim("radar", 50, 50, 47).length, RADAR_KEYS.length);
  assert.equal(shapeRim("star", 50, 50, 47).length, 16);
  assert.deepEqual(shapeRim("asterism", 50, 50, 47), []);
});

test("the figure draws eight kites per reading in the view asked for, with no NaN", () => {
  const solo = shapeFigure({ view: "radar", you: [null, 50, 50, 50, 50, 50, 50, 50] });
  assert.match(solo, /data-view="radar"/);
  assert.equal((solo.match(/<g class="sh-fill">/g) || []).length, 1);
  const fill = solo.slice(solo.indexOf("<g class=\"sh-fill\">"), solo.indexOf("<polygon class=\"sh-line\""));
  assert.equal((fill.match(/<polygon points=/g) || []).length, 8);
  assert.doesNotMatch(solo, /NaN/);
  const duo = shapeFigure({ view: "asterism", you: SCORES, them: SCORES, avg: SCORES });
  assert.match(duo, /class="shape shape-duo"/);
  assert.match(duo, /sh-them/);
  assert.match(duo, /sh-avg-ring/);
});

// v179, the owner: a ring to turn rather than a bar of buttons, and it goes
// round, so the asterism turns straight on into the star.
test("the dial goes round: every whole turn is a view, and past the asterism comes the star", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(viewAtTurn), ["star", "radar", "asterism", "star", "radar"]);
  assert.deepEqual([-1, -2, -3].map(viewAtTurn), ["asterism", "radar", "star"]);
  assert.equal(viewAtTurn(0.49), "star");
  assert.equal(viewAtTurn(0.51), "radar");
});

test("a dot turns the short way: from the star, the asterism is one step back", () => {
  assert.equal(turnFor("asterism", 0), -1);
  assert.equal(turnFor("radar", 0), 1);
  assert.equal(turnFor("star", 2), 3, "from the asterism, on round to the star");
  assert.equal(turnFor("star", 0), 0);
});

test("a let-go ring lands on the nearest view, or one on when flung, never further", () => {
  assert.equal(settleTurn(0.3), 0);
  assert.equal(settleTurn(0.6), 1);
  assert.equal(settleTurn(-0.6), -1, "backwards past halfway: the asterism");
  assert.equal(settleTurn(0.2, 0.01), 1, "a fling carries on");
  assert.equal(settleTurn(0.2, 1), 1, "however hard, one view at a time");
  assert.equal(settleTurn(0.2, -1), -1);
});

test("the dial wraps the figure in a ring with a grip, its symbols and a marker", () => {
  const html = shapeDial(shapeFigure({ view: "radar", you: SCORES }), "radar");
  assert.match(html, /^<div class="shape-dial"><div class="dial-fig"><svg class="shape"/);
  assert.match(html, /class="dial-turn" transform="rotate\(120\.00 50 50\)"/, "turned so the radar is at the top");
  assert.equal((html.match(/class="dial-icon"/g) || []).length, 3);
  assert.match(html, /class="dial-mark"/);
  assert.match(html, /class="dial-hit"/);
  assert.match(html, /class="dial-ring"[^>]*aria-hidden="true"/, "the dots are what a screen reader uses");
  assert.doesNotMatch(html, /NaN/);
});

test("the switch offers the three views and marks the current one", () => {
  const html = shapeSwitchMarkup("asterism");
  for (const view of SHAPE_VIEWS) assert.match(html, new RegExp(`data-shape="${view}"`));
  assert.match(html, /data-shape="asterism" aria-pressed="true"/);
  assert.match(html, /data-shape="star" aria-pressed="false"/);
  assert.match(html, /class="shape-dots" role="group"/);
  assert.match(html, /<\/div><span class="dial-hint" hidden>/, "the hint waits for the first ring, on a line of its own under the dots");
});

test("the chosen view is remembered, and anything else reads as the star", () => {
  store.clear();
  assert.equal(readShapeView(), "star");
  saveShapeView("radar");
  assert.equal(readShapeView(), "radar");
  store.set("lifequest_shape_view", "pie");
  assert.equal(readShapeView(), "star");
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
