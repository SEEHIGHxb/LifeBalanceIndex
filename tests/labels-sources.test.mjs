// tests/labels-sources.test.mjs - the section labels' size and the quiet
// source list (v187).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sourceList, splitSourceLabel } from "../views/helpers.js";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("section labels read at 15px or more", () => {
  assert.match(read("css/stage-page.css"), /\.stage-page \.label \{[^}]*font-size: max\(15px,/);
});

test("a source's bracketed detail moves to its own grey line", () => {
  assert.deepEqual(splitSourceLabel("NSO Survey (avg. wage ~15,972 THB, Q3 2025)"), { name: "NSO Survey", detail: "avg. wage ~15,972 THB, Q3 2025" });
  assert.deepEqual(splitSourceLabel("Survey (2014). Table 2 notes"), { name: "Survey (2014). Table 2 notes", detail: "" });
  assert.deepEqual(splitSourceLabel("Plain name"), { name: "Plain name", detail: "" });
  const html = sourceList([{ url: "https://example.org", label: "A <b> (detail)" }]);
  assert.match(html, /<span class="fn-src-name">A &lt;b&gt;<\/span><span class="fn-src-detail">detail<\/span>/);
  assert.match(html, /<span class="fn-src-arrow" aria-hidden="true">↗<\/span>/);
  assert.doesNotMatch(read("css/home.css"), /\.fn-sources \{[^}]*padding-left/, "no bullet indent");
});
