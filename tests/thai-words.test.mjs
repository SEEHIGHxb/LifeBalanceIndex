// Thai has no spaces, and a browser cut "ดาวอัลแตร์" as "ดา / วอัลแตร์" at a line's end (the owner's phone, v202).
import { test } from "node:test";
import assert from "node:assert/strict";
import { TH } from "../th.js";
import { TH as PLACES } from "../asterism/words/th.js";
import { bare, keepAll, keepWords, wordRuns } from "../asterism/shared/thai-words.js";
import { wrap } from "../views/card-words.js";

const J = "\u2060", B = "\u200b";

test("a name is held together and parted from the word before it", () => {
  assert.equal(keepWords("ดาวเวกาและดาวอัลแตร์"), `ดาว${B}เว${J}กา${B}และดาว${B}อัล${J}แตร์`);
  assert.equal(keepWords("กลุ่มดาวเฮอร์คิวลีส"), `กลุ่มดาว${B}เฮ${J}อร์${J}คิว${J}ลีส`);
  assert.equal(keepWords("Lumi 8"), "Lumi 8");
});

test("no letter of either dictionary changes", () => {
  for (const words of [TH, PLACES]) {
    const kept = keepAll(words);
    for (const [key, text] of Object.entries(words)) assert.equal(bare(kept[key]), text, key);
  }
});

test("a text kept twice is the text kept once", () => {
  for (const text of Object.values(keepAll(TH))) assert.equal(keepWords(text), text);
});

test("the share card keeps names whole and draws no marks", () => {
  assert.deepEqual(wordRuns(keepWords("และดาวอัลแตร์")).map(r => [r.text, r.whole]), [["และดาว", false], ["อัลแตร์", true]]);
  const canvas = { measureText: (s) => ({ width: bare(s).length * 10 }) };
  const lines = wrap(canvas, keepWords("ดาวเวกาและดาวอัลแตร์"), 120);
  assert.equal(lines.join(""), "ดาวเวกาและดาวอัลแตร์");
  assert.ok(lines.some(line => line.includes("อัลแตร์")) && lines.some(line => line.includes("เวกา")), lines.join(" / "));
});
