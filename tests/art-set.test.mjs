// The app's picture set and its budget (docs/interactive-web-plan.md §6). Since
// v196 every page is dressed from the painted places: a star and a small scene
// for each area, a wide painting for a computer, and the keepers. The budget
// is held here rather than checked once by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { installDom } from "./dom-stub.mjs";

installDom();
const { CHAPTERS } = await import("../views/journey.js");
const { RADAR_KEYS } = await import("../chart.js");
const { TALL } = await import("../asterism/upright/places.js");

const url = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(url(path), "utf8");
const bytes = (path) => statSync(url(path)).size;
const KIT = "asterism/upright/kit";
const KB = 1024;

// Raised from "motion.js ≤ 6 KB" to "the motion modules together ≤ 20 KB" for
// the redesign, approved by the owner on 2026-09-25 (docs/redesign-build-plan.md
// §4, decision 2): the prototype's motion is far bigger than Phase 4's. Views
// that animate (views/dashboard.js) are views and count like
// any other; the stage page's sections (views/stage-page.js) are motion code.
const MOTION_MODULES = ["motion.js", "views/motion-mount.js", "views/stage.js", "views/stage-page.js", "views/place-scene.js"];

test("budget: the motion modules are at most 20 KB gzipped together", () => {
  const size = MOTION_MODULES
    .map(f => gzipSync(readFileSync(url(f)), { level: 9 }).length)
    .reduce((a, b) => a + b, 0);
  assert.ok(size <= 20 * 1024, `the motion modules are ${size} bytes gzipped`);
});

test("every area has its place, in the app's own order", () => {
  assert.deepEqual(TALL.map(p => p.chat), RADAR_KEYS);
  assert.deepEqual(CHAPTERS.map(c => c.aspect), RADAR_KEYS);
});

test("budget: every area's star, small scene, keeper and wide painting is there and light enough", () => {
  const isWebp = (path) => {
    assert.ok(existsSync(url(path)), `${path} is missing`);
    const head = readFileSync(url(path)).subarray(0, 12);
    assert.equal(head.toString("latin1", 0, 4) + head.toString("latin1", 8, 12), "RIFFWEBP", `${path} is not WebP`);
  };
  TALL.forEach((p, i) => {
    for (const [path, most] of [
      [`${KIT}/hill/star-${i + 1}.webp`, 30], [`${KIT}/${p.kit}/small.webp`, 125],
      [`${KIT}/${p.kit}/keeper-1.webp`, 50], [`assets/places/${p.id}.webp`, 300]
    ]) {
      isWebp(path);
      assert.ok(bytes(path) <= most * KB, `${path} is ${bytes(path)} bytes, over ${most} KB`);
    }
  });
});

test("offline: the worker keeps every star, small scene and keeper, and the whole kept set stays under 1.8 MB", () => {
  const sw = read("sw.js");
  TALL.forEach((p, i) => {
    for (const path of [`${KIT}/hill/star-${i + 1}.webp`, `${KIT}/${p.kit}/small.webp`, `${KIT}/${p.kit}/keeper-1.webp`]) {
      assert.ok(sw.includes(`"./${path}"`), `${path} is not precached`);
    }
  });
  const kept = [...sw.matchAll(/"\.\/([^"?]+\.(?:webp|png|jpg))(?:\?[^"]*)?"/g)].map(m => m[1]);
  const total = kept.reduce((sum, path) => sum + bytes(path), 0);
  assert.ok(total < 1.8 * KB * KB, `the kept pictures are ${Math.round(total / KB)} KB`);
});

test("offline: the worker stores the places' files where it looks for them", () => {
  const sw = read("sw.js");
  assert.match(sw, /const isArt = cacheFor\(full\) === ART_CACHE;/);
  assert.match(sw, /\(isArt \? art : shell\)\.put\(url, res\)/);
});

test("the site is published with the wide paintings", () => {
  assert.match(read(".github/workflows/ci.yml"), /cp assets\/places\/\*\.webp _site\/assets\/places\//);
  // Each with the two maps that move it (asterism/upright/wide.js).
  assert.equal(readdirSync(url("assets/places")).length, 3 * TALL.length);
});

test("the bursts fly the area's own painted star", () => {
  assert.match(read("views/stage.js"), /starImg\(/);
});

test("the questions' pictures load only when their screen opens", async () => {
  // Every question screen has its place and keeper beside it; all but the
  // open one are hidden, hence lazy.
  const dom = installDom();
  const { renderOnboarding } = await import("../views/onboarding.js");
  renderOnboarding("main-view", () => {});
  const html = dom.html["main-view"] || "";
  const sides = html.split('<div class="q-keeper">').slice(1).map(s => s.slice(0, s.indexOf('<p class="label">')));
  assert.ok(sides.length > CHAPTERS.length, `${sides.length} question screens with a keeper`);
  for (const side of sides) {
    for (const [img] of side.matchAll(/<img [^>]*>/g)) {
      assert.match(img, /loading="lazy"/);
      assert.match(img, /alt="/);
    }
  }
  assert.equal((html.match(/class="ending-photo"/g) || []).length, CHAPTERS.length, "one place per chapter ending");
});
