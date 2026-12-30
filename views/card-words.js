// views/card-words.js - setting words on the share card (views/share-card.js). A canvas neither breaks a line nor
// keeps a last word company, and Thai has no spaces to break at, so both are done here.

import { bare, wordRuns } from "../asterism/shared/thai-words.js";

const SMALLEST = 28;
// A mark or a closing sign stays with the word before it, and so does the Thai repeat sign.
const CLINGS = /^[\s,.:;!?ๆฯ]+$/;

const segmenter = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? new Intl.Segmenter("th", { granularity: "word" }) : null;
const cut = (text) => (segmenter ? [...segmenter.segment(text)].map(s => s.segment) : text.split(/(?<=\s)/));
const wordsOf = (text) => wordRuns(text).flatMap(run => (run.whole ? [run.text] : cut(run.text)));

function fill(c, words, width) {
  const lines = [""];
  for (const word of words) {
    const next = lines.at(-1) + word;
    if (lines.at(-1).trim() && !CLINGS.test(word) && c.measureText(next.trimEnd()).width > width) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines.map(l => l.trim()).filter(Boolean);
}

// Thai puts a space only between phrases, so two lines read best when they part at one. The most even such pair that fits,
// or null: a dictionary's word can still be half of a compound (the love in "ความรัก").
const THAI = /[\u0E00-\u0E7F]/, UNEVEN = 0.4;
function phrases(c, text, width) {
  const words = text.split(" "), measure = (s) => c.measureText(s).width;
  const pairs = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")])
    .map(pair => ({ pair, short: Math.min(...pair.map(measure)), long: Math.max(...pair.map(measure)) }))
    .filter(({ short, long }) => long <= width && short >= UNEVEN * long);
  return pairs.sort((a, b) => a.long - b.long)[0]?.pair ?? null;
}

// Even lines: the narrowest measure that keeps the same number of them, so that no last line is left with one word.
export function wrap(c, text, width) {
  const words = wordsOf(text), count = fill(c, words, width).length;
  if (count === 1) return [bare(text)];
  const parted = count === 2 && THAI.test(text) ? phrases(c, bare(text), width) : null;
  if (parted) return parted;
  let low = width / 2, high = width;
  for (let i = 0; i < 9; i++) {
    const middle = (low + high) / 2;
    if (fill(c, words, middle).length > count) low = middle; else high = middle;
  }
  return fill(c, words, high);
}

export const fontOf = ({ weight, size, face }) => `${weight} ${size}px ${face}`;

// The style at the largest size that sets `text` on one line.
export function fitted(c, text, style) {
  for (let size = style.size; ; size -= 2) {
    c.font = fontOf({ ...style, size });
    if (size <= SMALLEST || c.measureText(text).width <= style.wide) return { ...style, size };
  }
}

// One line of words.
export function say(c, text, x, y, style) {
  c.textAlign = style.align ?? "center";
  c.textBaseline = "alphabetic";
  c.font = fontOf(style);
  c.fillStyle = style.colour;
  c.fillText(bare(text), x, y);
}
