// tests/place-scene.test.mjs - the painted places on the app's own pages
// (views/place-scene.js, v196).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { installDom } from "./dom-stub.mjs";

installDom();
const {
  PATTERN, LAKE_PLACE, placeOf, starImg, character, smallScene, wideScene, heroScene, lakeTop, meter
} = await import("../views/place-scene.js");
const { ASPECT_KEYS } = await import("../aspects.js");
const { TALL } = await import("../asterism/upright/places.js");
const { PATTERNS } = await import("../asterism/shared/stars/patterns.js");

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
// The app's own pictures by their path, the shared scenes' by their full address.
const pictures = (html) => [...html.matchAll(/(?:src|href)="([^"?#]+)|url\((?:&quot;|["'])?([^"'&)?#]+)/g)].map(m => new URL(m[1] ?? m[2], new URL("../index.html", import.meta.url)));

// The four names of each region's cast, in the order written.
const castNames = (src, region) => {
  const from = src.search(new RegExp(`\\n  "?${region}"?: \\{`));
  assert.ok(from > -1, `no cast for ${region}`);
  return [...src.slice(from).matchAll(/\{ name: (?:t\()?"([^"]+)"/g)].slice(0, 4).map(m => m[1]);
};

test("the app's characters stand in the same order as the places' own, so a star pattern never lands on the wrong one", () => {
  const app = read("characters.js");
  const places = read("asterism/shared/stars/characters.js");
  for (const key of ASPECT_KEYS) {
    const names = castNames(app, key);
    assert.deepEqual(names, castNames(places, key), `${key}'s casts differ`);
    // And the pattern the places give each of them is the one drawn here.
    const drawn = names.map(name => places.match(new RegExp(`name: "${name}"[^\\n]*pattern: "([a-z]+)"`))[1]);
    assert.deepEqual(PATTERN[key], drawn, `${key}'s patterns`);
    for (const [i, id] of drawn.entries()) {
      assert.ok(PATTERNS[id], `no pattern is called ${id}`);
      assert.match(character(key, i), /^<svg/);
    }
  }
});

test("every area has its place, in the app's order, with a keeper and two colours", () => {
  assert.deepEqual(TALL.map(p => p.chat), ASPECT_KEYS);
  for (const key of ASPECT_KEYS) {
    const p = placeOf(key);
    assert.equal(p.chat, key);
    assert.ok(p.keeper);
    for (const colour of [p.deep, p.key]) assert.match(colour, /^#[0-9a-f]{6}$/);
  }
  assert.equal(LAKE_PLACE.keeper, "Lumi");
});

test("every picture the pages ask for is there", () => {
  const html = [lakeTop(), starImg(null), ...ASPECT_KEYS.flatMap(key => {
    const p = placeOf(key);
    return [starImg(key), smallScene(p), wideScene(p), heroScene(p)];
  })].join("");
  const files = [...new Set(pictures(html).map(String))];
  assert.ok(files.length > 40, `${files.length} pictures`);
  for (const file of files) assert.ok(existsSync(new URL(file)), `${file} is missing`);
});

test("the scenes are decoration: hidden from a screen reader, every picture with an empty alt", () => {
  for (const html of [smallScene(placeOf("finance")), wideScene(placeOf("finance")), heroScene(placeOf("finance")), lakeTop()]) {
    assert.match(html, /aria-hidden="true"/);
    for (const [img] of html.matchAll(/<img [^>]*>/g)) assert.match(img, /alt=""/);
  }
});

test("a bar shows its score and, where there is one, the average", () => {
  assert.match(meter(62), /^<span class="meter[^"]*" aria-hidden="true"><i style="width:62%"><\/i><\/span>$/);
  assert.match(meter(62, 50), /<em style="left:50%"><\/em>/);
});
