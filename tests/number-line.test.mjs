// The line to drag for a number (asterism/shared/number-line.js), used by the
// places' keepers and by the app's own forms (views/number-lines.js): where it
// stops, and that every question it stands under accepts what it gives.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { installDom } from "./dom-stub.mjs";

installDom();
const { LINES, grouped, nearestStop, numberIn, stopBeside, stopsOf } = await import("../asterism/shared/number-line.js");
const { AREAS } = await import("../asterism/shared/questionnaire/areas.js");
const { LINE_OF } = await import("../views/number-lines.js");
const { FIELD_CONSTRAINTS } = await import("../validation.js");

test("income goes up in steps that grow with the amount", () => {
  const stops = stopsOf(LINES.income);
  assert.deepEqual([stops[0], stops[1], stops.at(-1)], [0, 1000, 1000000]);
  const after = (n) => stops[stops.indexOf(n) + 1] - n;
  assert.deepEqual([after(30000), after(100000), after(200000), after(500000)], [1000, 5000, 10000, 50000]);
});

test("every line rises, stop by stop, with no rounding dust", () => {
  for (const [name, spec] of Object.entries(LINES)) {
    const stops = stopsOf(spec);
    assert.ok(stops.every((s, i) => i === 0 || s > stops[i - 1]), name);
    assert.ok(stops.every((s) => String(s).length <= 7), `${name}: ${stops.find((s) => String(s).length > 7)}`);
    assert.ok(spec.start >= stops[0] && spec.start <= stops.at(-1), `${name}: the waiting handle is off the line`);
  }
});

test("savings end at the income, once it is known", () => {
  assert.deepEqual(stopsOf(LINES.savings, 1700), [0, 500, 1000, 1500, 1700]);
  assert.equal(stopsOf(LINES.savings, 47000).at(-1), 47000);
  for (const unknown of [null, 0]) assert.equal(stopsOf(LINES.savings, unknown).at(-1), 1000000);
  assert.equal(stopsOf(LINES.savings, 5000000).at(-1), 1000000, "an income past the line leaves the line as it is");
});

test("a typed number finds its place, and the buttons go to the stop beside it", () => {
  const stops = stopsOf(LINES.income);
  assert.equal(stops[nearestStop(stops, 30400)], 30000);
  assert.deepEqual([stopBeside(stops, 30400, 1), stopBeside(stops, 30400, -1)], [31000, 30000]);
  assert.deepEqual([stopBeside(stops, 0, -1), stopBeside(stops, 2000000, 1)], [null, null]);
  assert.equal(stops[nearestStop(stops, 2000000)], 1000000);
});

test("numbers are read with or without their commas", () => {
  assert.deepEqual(["30,000", " 7.5 ", "", "abc", null].map(numberIn), [30000, 7.5, null, null, null]);
  assert.equal(grouped(1250000), "1,250,000");
});

test("every number a keeper asks for has a line, inside what the question accepts", () => {
  for (const [chat, { groups }] of Object.entries(AREAS)) {
    for (const { input, field, statement } of groups.flatMap((g) => g.items)) {
      if (!input) continue;
      const stops = stopsOf(LINES[input.line]);
      assert.ok(stops[0] >= input.min && stops.at(-1) <= input.max, `${chat}: ${field ?? statement}`);
    }
  }
});

test("the app's own boxes ask with the same lines, inside their limits", () => {
  for (const [field, line] of Object.entries(LINE_OF)) {
    const { min, max = Infinity } = field === "age" ? { min: 15, max: 100 } : FIELD_CONSTRAINTS[field];
    const stops = stopsOf(LINES[line]);
    assert.ok(stops[0] >= min && stops.at(-1) <= max, field);
    if (field === "age") continue;
    const journey = readFileSync(new URL("../views/journey.js", import.meta.url), "utf8");
    assert.match(journey, new RegExp(`field: "${field}"[^}]*line: "${line}"`), field);
  }
});
