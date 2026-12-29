// views/share-card.js - the card a reader shares: their own constellation over the Mirror Lake, 1080 x 1920.
//
// The owner, 2026-12-29: every person has a star of their own, so the card shows that "instead of radar or graph". The
// first of its kind had only the name, "too plain to share": now a ticket under the figure tells its story and how the sky
// is lit, and below its tear line the reader's two strongest areas, each with its character's own star pattern. The name
// stays up with its figure, and the question to whoever sees the card stands on the water. No people are on it (the
// owner's wish), and no score, name or date. The figure is the one those two areas raise; each of its eight stars wears
// its area's colour and grows with its score.
//
// Drawing only: the sheet round it is views/share.js. Instagram lays its own buttons over the top and bottom 250 px,
// so every word stays between them. A canvas cannot read a CSS variable, so the colours and faces are written here.
import { FIGURES } from "../asterism/sky/figures.js";
import { PATTERNS } from "../asterism/shared/stars/patterns.js";
import { constellationFor, GAP_BANDS } from "../constellation.js";
import { characterFor } from "../characters.js";
import { ASPECT_LABELS } from "../chart.js";
import { t } from "../i18n.js";
import { yourFigure, byLetter, share, LAKE, FIGURE_ART } from "./sky-page.js";
import { PATTERN, placeOf } from "./place-scene.js";
import { fitted, fontOf, say, wrap } from "./card-words.js";

export const CARD_W = 1080, CARD_H = 1920, SAFE = 250;
const MID = CARD_W / 2, FULL = 2 * Math.PI;
const SKY = { top: 345, wide: 780, fit: 0.76, largest: 900 }; // the figure's part of the sky; its painting is drawn round its stars
const PROBE = 64, LIT = 60;                                 // how small a figure is measured, and how bright counts as painted
const TICKET = { x: 36, wide: CARD_W - 72, foot: 1520, round: 44, notch: 26 }; // the question and the address stand under its foot
const SHORE = 42;                                           // the lake begins this far under the ticket's head
const HALF = 252;                                           // the middle of each half of the ticket, from the card's own
const ROLE = { r: 76, reach: 58, wide: 432 };               // a strongest area: its star pattern (the window, and how far the stars reach in it), and its words under it
const INK = "#2b2118", SOFT = "#5a4b3b", CREAM = "#fbf5e6", GOLD = "#ffd86b", TEAR = "#c9b68c";
// Mitr is the round Thai face beside Fredoka, here in one weight.
const HEADING = "'Fredoka', 'Mitr', 'Sarabun', sans-serif";
const WORDS = "'Nunito', 'Sarabun', sans-serif";
const THAI = /[\u0E00-\u0E7F]/;
const JPEG_QUALITY = 0.92;   // the painted sky is near 3 MB as a PNG, a tenth of that here, and looks the same

export const LAKE_PIECES = ["sky-tall", "water-tall", "hills-far", "hills-near", "reed-1", "reed-2"];
// Piece, side (1 = the right), how far in, how far below the card's foot, height.
const REEDS = [["reed-2", 0, 40, 20, 200], ["reed-1", 0, 150, 40, 210], ["reed-2", 1, 40, 20, 200], ["reed-1", 1, 150, 40, 220]];

// How the sky is lit, in the order of GAP_BANDS (constellation.js): the gap between the highest and lowest area.
const skies = () => [
  t("Eight stars, all of nearly the same light."),
  t("One or two stars are climbing above the rest."),
  t("The strongest stars shine clearly above the others."),
  t("A sky lit by a few very bright stars.")
];

// Some characters' own lines tell a reader where it still pinches. That is for them, not for everyone they share with,
// so those say it differently here. The numbers are the cast's (characters.js); any other keeps its own line.
const kinder = () => ({
  finance: { 1: t("Good at trade, and always on the move.") },
  physical: { 1: t("All energy, aimed at the summit.") },
  mental: { 1: t("Rows hard, and feels good doing it."), 2: t("Still water, and patience for the tide."), 3: t("Walks on, with a light in hand.") },
  relationships: { 1: t("Brings everyone to the same table."), 3: t("At the door, ready to meet new people.") },
  personalGoals: { 2: t("Always starting something new."), 3: t("A bench full of ideas.") },
  socialContribution: { 2: t("A heart that wants to help."), 3: t("Walks a road of their own.") },
  environment: { 1: t("Cares a lot, even in the middle of the city."), 2: t("Treads lightly, without even trying."), 3: t("At the edge of the woods, ready to explore.") }
});

const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

const roleOf = (state, key) => {
  const { index, name, line } = characterFor(state, key);
  return { area: t(ASPECT_LABELS[key]), name, line: kinder()[key]?.[index] ?? line, pattern: PATTERN[key][index], colour: placeOf(key).key, deep: placeOf(key).deep };
};

// What the card says and draws, or null until all eight regions have a character.
export function cardData(state) {
  const c = constellationFor(state);
  if (!c?.complete) return null;
  return {
    pair: c.name.pair, title: c.name.title, subtitle: c.name.subtitle, story: c.name.line,
    sky: skies()[GAP_BANDS.findIndex(below => c.name.gap < below)],
    strongest: c.name.strongest.map(key => roleOf(state, key)),
    order: yourFigure(state).order,
    scores: byLetter(key => share(state.aspects?.[key])),
    colours: byLetter(key => placeOf(key).key),
    stars: byLetter(key => `star-${placeOf(key).star}`)
  };
}

// A heading: Mitr stands taller than Fredoka and is a weight lighter.
const heading = (c, words, size, colour, wide) =>
  fitted(c, words, THAI.test(words) ? { size: Math.round(size * 0.86), weight: 500, face: HEADING, colour, wide } : { size, weight: 600, face: HEADING, colour, wide });

const figureOf = (pair) => FIGURES.find(f => f.pair === pair);

const picture = (src) => new Promise((resolve, reject) => {
  const im = new Image();
  im.onload = () => resolve(im);
  im.onerror = () => reject(new Error(`not loaded: ${src}`));
  im.src = src;
});
const pictures = async (list) => Object.fromEntries(await Promise.all(list.map(async ([name, src]) => [name, await picture(src)])));

async function loadArt({ pair, stars }) {
  const [lake, lights, figure] = await Promise.all([
    pictures(LAKE_PIECES.map(name => [name, `${LAKE}${name}.webp`])),
    pictures(Object.entries(stars).map(([letter, name]) => [letter, `${LAKE}${name}.webp`])),
    picture(`${FIGURE_ART}${figureOf(pair).art}.webp`)
  ]);
  return { lake, stars: lights, figure, span: paintedSpan(figure) };
}

// The part of a figure's picture with paint on it, as shares of its square: left, right, top, bottom.
function paintedSpan(im) {
  const small = document.createElement("canvas");
  small.width = PROBE;
  small.height = PROBE;
  const g = small.getContext("2d");
  g.drawImage(im, 0, 0, PROBE, PROBE);
  const { data } = g.getImageData(0, 0, PROBE, PROBE), xs = [], ys = [];
  for (let i = 0; i < data.length; i += 4) {
    if ((Math.max(data[i], data[i + 1], data[i + 2]) * data[i + 3]) / 255 <= LIT) continue;
    xs.push((i / 4) % PROBE);
    ys.push(Math.floor(i / 4 / PROBE));
  }
  if (!xs.length) return [0, 1, 0, 1];
  return [Math.min(...xs), Math.max(...xs) + 1, Math.min(...ys), Math.max(...ys) + 1].map(v => v / PROBE);
}

// The figure as large as its part of the sky allows, in the middle of it: the middle and side of the stars' square. The
// paintings do not all fill their squares alike, so painting and stars are measured together.
export function placeFigure(figure, span, bottom) {
  const paint = span.map(v => (v - 0.5) / SKY.fit);
  const xs = [paint[0], paint[1], ...figure.stars.map(([u]) => u - 0.5)], ys = [paint[2], paint[3], ...figure.stars.map(([, v]) => v - 0.5)];
  const [left, right, top, foot] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const size = Math.min(SKY.wide / (right - left), (bottom - SKY.top) / (foot - top), SKY.largest);
  return { size, x: MID - (size * (left + right)) / 2, y: (SKY.top + bottom) / 2 - (size * (top + foot)) / 2 };
}

// A canvas does not ask for a face by itself: without this the first card of a visit is set in a fallback.
const loadFaces = (words) => Promise.all([`600 98px ${HEADING}`, `500 84px ${HEADING}`, `600 34px ${WORDS}`, `700 41px ${WORDS}`]
  .map(face => document.fonts?.load(face, `Asterism${words}`)));

// Draws the whole card on `canvas` and gives it back as a picture file's contents.
export async function paintCard(canvas, data) {
  const [art] = await Promise.all([loadArt(data), loadFaces(data.title + data.subtitle + data.story)]);
  drawCard(canvas.getContext("2d"), data, art);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!blob) throw new Error("the card could not be saved as a picture");
  return blob;
}

export function drawCard(c, data, art) {
  c.imageSmoothingQuality = "high";
  const ticket = ticketWords(c, data), head = TICKET.foot - ticket.tall, shore = head + SHORE, thai = THAI.test(data.title);
  const name = heading(c, data.title, 104, GOLD, 920), nameY = head - (thai ? 126 : 116), ask = t("Which constellation are you?");
  drawSky(c, art.lake, shore);
  drawFigure(c, data, art, placeFigure(figureOf(data.pair), art.span, nameY - name.size - (thai ? 30 : 14)));
  drawLake(c, art.lake, shore);
  c.shadowColor = "#04174fcc";
  c.shadowBlur = 18;
  say(c, "Asterism", MID, 300, heading(c, "Asterism", 46, "#ffffff", 900));
  say(c, data.title, MID, nameY, name);
  say(c, data.subtitle, MID, head - 46, heading(c, data.subtitle, 48, "#ffffff", 900));
  say(c, ask, MID, TICKET.foot + 88, heading(c, ask, 56, GOLD, 940));
  say(c, "asterism.plainpoint.net", MID, TICKET.foot + 142, { size: 34, weight: 600, face: WORDS, colour: "#ffffff" });
  c.shadowColor = "transparent";
  c.shadowBlur = 0;
  drawTicket(c, ticket, head);
}

function drawSky(c, lake, shore) {
  const fall = c.createLinearGradient(0, 0, 0, shore);
  for (const [at, colour] of [[0, "#04174f"], [0.5, "#0b3a86"], [1, "#4a9ddd"]]) fall.addColorStop(at, colour);
  c.fillStyle = fall;
  c.fillRect(0, 0, CARD_W, shore);
  const im = lake["sky-tall"], h = Math.max(shore, (CARD_W * im.naturalHeight) / im.naturalWidth);
  c.drawImage(im, 0, shore - h, CARD_W, h);
  for (let i = 0; i < 420; i++) {
    c.fillStyle = `rgba(${hash(i) > 0.7 ? "255,236,200" : "220,232,255"},${0.25 + 0.6 * hash(i + 70)})`;
    c.beginPath();
    c.arc(CARD_W * hash(i + 1), shore * hash(i + 500) ** 1.15 * 0.96, 1 + 3 * hash(i + 900) ** 5, 0, FULL);
    c.fill();
  }
}

function drawFigure(c, { pair, order, scores, colours }, art, { x, y, size }) {
  const wide = size / SKY.fit, figure = figureOf(pair);
  const put = ([u, v]) => [x + (u - 0.5) * size, y + (v - 0.5) * size];
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = 0.95;
  c.drawImage(art.figure, x - wide / 2, y - wide / 2, wide, wide);
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
  c.strokeStyle = "#ffeebc";
  c.lineWidth = size / 150;
  c.lineCap = "round";
  for (const [a, b] of figure.lines) {
    c.beginPath();
    c.moveTo(...put(figure.stars[a]));
    c.lineTo(...put(figure.stars[b]));
    c.stroke();
  }
  figure.stars.forEach((spot, k) => {
    const [sx, sy] = put(spot), letter = order[k], colour = colours[letter];
    const r = (size * (0.17 + 0.23 * (scores[letter] / 100))) / 2;
    const light = c.createRadialGradient(sx, sy, 0, sx, sy, r);
    light.addColorStop(0, colour);
    light.addColorStop(0.45, `${colour}55`);
    light.addColorStop(1, `${colour}00`);
    c.globalAlpha = 0.9;
    c.fillStyle = light;
    c.fillRect(sx - r, sy - r, 2 * r, 2 * r);
    c.globalAlpha = 1;
    c.drawImage(art.stars[letter], sx - 0.6 * r, sy - 0.6 * r, 1.2 * r, 1.2 * r);
  });
}

function drawLake(c, lake, shore) {
  const water = lake["water-tall"];
  c.drawImage(lake["hills-far"], 0, shore - 62, CARD_W * 1.5, 66);
  c.drawImage(lake["hills-near"], -CARD_W * 0.35, shore - 84, CARD_W * 1.5, 90);
  c.drawImage(water, 0, shore, CARD_W, Math.max(CARD_H - shore, (CARD_W * water.naturalHeight) / water.naturalWidth));
  for (const [name, right, x, y, h] of REEDS) {
    const im = lake[name], w = (h * im.naturalWidth) / im.naturalHeight;
    c.save();
    c.translate(right ? CARD_W - x : x, CARD_H + y);
    c.scale(right ? -1 : 1, 1);
    c.drawImage(im, -w / 2, -h, w, h);
    c.restore();
  }
}

// The ticket's words and star patterns, measured from its head: where its tear line falls, and how tall it is. The story
// is above the line; below it the two strongest areas stand side by side, each in its own half.
function ticketWords(c, { story, sky, strongest }) {
  const lines = [], put = (words, x, y, style) => lines.push({ words, x, y, style });
  const lay = (words, x, y, wide, style) => {
    c.font = fontOf(style);
    const step = style.size * (THAI.test(words) ? 1.45 : 1.36), rows = wrap(c, words, wide);
    rows.forEach((row, i) => put(row, x, y + i * step, style));
    return y + (rows.length - 1) * step;
  };
  const body = { size: 34, weight: 600, face: WORDS, colour: SOFT };
  const told = lay(story, MID, 80, 890, { size: 41, weight: 700, face: WORDS, colour: INK });
  const tear = lay(sky, MID, told + 58, 890, body) + 46;
  const roles = strongest.map((role, i) => ({ ...role, x: MID + (i ? HALF : -HALF), y: tear + 104 }));
  const ends = roles.map(({ x, area, name, line, deep }) => {
    put(area, x, tear + 230, fitted(c, area, { size: 31, weight: 700, face: WORDS, colour: deep, wide: ROLE.wide }));
    put(name, x, tear + 286, heading(c, name, 52, INK, ROLE.wide));
    return lay(line, x, tear + 342, ROLE.wide, body);
  });
  return { lines, roles, tear, tall: Math.max(...ends) + 46 };
}

// The ticket's paper: a notch in each side where the tear line meets it.
function drawTicket(c, { lines, roles, tear, tall }, head) {
  const { x, wide, round, notch } = TICKET, right = x + wide, foot = head + tall, y = head + tear;
  c.fillStyle = CREAM;
  c.beginPath();
  c.moveTo(x + round, head);
  c.arcTo(right, head, right, foot, round);
  c.arc(right, y, notch, -FULL / 4, FULL / 4, true);
  c.arcTo(right, foot, x, foot, round);
  c.arcTo(x, foot, x, head, round);
  c.arc(x, y, notch, FULL / 4, -FULL / 4, true);
  c.arcTo(x, head, right, head, round);
  c.fill();
  c.strokeStyle = TEAR;
  c.lineWidth = 4;
  c.lineCap = "round";
  c.setLineDash([4, 16]);
  c.beginPath();
  c.moveTo(x + 48, y);
  c.lineTo(right - 48, y);
  c.moveTo(MID, y + 44);
  c.lineTo(MID, foot - 40);
  c.stroke();
  c.setLineDash([]);
  for (const role of roles) drawPattern(c, role, role.x, head + role.y);
  for (const { words, x: at, y: down, style } of lines) say(c, words, at, head + down, style);
}

// A character's own star pattern, the one on its area's page, in a round window of night.
function drawPattern(c, { pattern, colour }, x, y) {
  const { stars, lines } = PATTERNS[pattern], { r } = ROLE, middle = (of) => (Math.min(...of) + Math.max(...of)) / 2;
  const mx = middle(stars.map(s => s[0])), my = middle(stars.map(s => s[1]));
  const scale = ROLE.reach / Math.max(...stars.map(([u, v]) => Math.hypot(u - mx, v - my)));
  const at = ([u, v]) => [x + (u - mx) * scale, y + (v - my) * scale];
  const night = c.createLinearGradient(0, y - r, 0, y + r);
  night.addColorStop(0, "#04174f");
  night.addColorStop(1, "#12468f");
  c.fillStyle = night;
  c.strokeStyle = colour;
  c.lineWidth = 5;
  c.beginPath();
  c.arc(x, y, r, 0, FULL);
  c.fill();
  c.stroke();
  c.strokeStyle = "#ffeebc";
  c.lineWidth = 3;
  for (const [a, b] of lines) {
    c.beginPath();
    c.moveTo(...at(stars[a]));
    c.lineTo(...at(stars[b]));
    c.stroke();
  }
  for (const star of stars) {
    const [sx, sy] = at(star), wide = star[2] ? 14 : 10;
    const light = c.createRadialGradient(sx, sy, 0, sx, sy, wide);
    light.addColorStop(0, colour);
    light.addColorStop(0.5, `${colour}aa`);
    light.addColorStop(1, `${colour}00`);
    c.fillStyle = light;
    c.fillRect(sx - wide, sy - wide, 2 * wide, 2 * wide);
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(sx, sy, star[2] ? 5 : 3.6, 0, FULL);
    c.fill();
  }
}
