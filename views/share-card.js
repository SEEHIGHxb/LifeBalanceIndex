// views/share-card.js - the card a reader shares: their own constellation over the Mirror Lake, 1080 x 1920.
//
// The owner, 2026-12-29: every person has a star of their own, so the card shows that "instead of radar or graph". It
// took the place of story-card.js (light and dark, three shapes, scores or characters). The figure is the one the
// reader's two strongest areas raise; each of its eight stars wears its area's colour and grows with its score. No
// score is written on it, nor a name, nor a date.
//
// Drawing only: the sheet round it is views/share.js. Instagram lays its own buttons over the top and bottom 250 px,
// so every word stays between them. A canvas cannot read a CSS variable, so the colours and faces are written here.
import { FIGURES } from "../asterism/sky/figures.js";
import { constellationFor } from "../constellation.js";
import { yourFigure, byLetter, share, LAKE, FIGURE_ART } from "./sky-page.js";
import { placeOf } from "./place-scene.js";

export const CARD_W = 1080, CARD_H = 1920, SAFE = 250;
const MID = CARD_W / 2, FULL = 2 * Math.PI;
const SHORE = 1385;                                         // where the lake begins
const FIGURE = { x: MID, size: 760, fit: 0.76 };            // the figure's square; its painting is drawn round it
const NIGHT = { top: 385, bottom: 1145 };                   // the sky between the address and the name, the figure's own
const PROBE = 64, LIT = 60;                                 // how small a figure is measured, and how bright counts as painted
const JETTY = { foot: 1745, tall: 330 };
const HEADING = "'Fredoka', 'Sarabun', sans-serif";
const WORDS = "'Nunito', 'Sarabun', sans-serif";
const THAI_HEADING = "'Sarabun', sans-serif";
const THAI = /[\u0E00-\u0E7F]/;
const SMALLEST = 28;
const JPEG_QUALITY = 0.92;   // the painted sky is near 3 MB as a PNG, a tenth of that here, and looks the same

export const LAKE_PIECES = ["sky-tall", "water-tall", "hills-far", "hills-near", "jetty", "post", "mooring", "lumi-1", "reed-1", "reed-2", "reed-5"];
// Piece, side (1 = the right), how far in, how far below the jetty's foot, height: all shares of the jetty's own height.
const REEDS = [["reed-2", 0, 0.12, 0.45, 0.8], ["reed-1", 0, 0.5, 0.5, 0.86], ["reed-2", 1, 0.1, 0.45, 0.78], ["reed-1", 1, 0.48, 0.52, 0.9], ["reed-5", 1, 0.95, 0.56, 0.5]];

const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// What the card says and draws, or null until all eight regions have a character.
export function cardData(state) {
  const c = constellationFor(state);
  if (!c?.complete) return null;
  return {
    pair: c.name.pair, title: c.name.title, subtitle: c.name.subtitle,
    order: yourFigure(state).order,
    scores: byLetter(key => share(state.aspects?.[key])),
    colours: byLetter(key => placeOf(key).key),
    stars: byLetter(key => `star-${placeOf(key).star}`)
  };
}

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

// The first and last row of a figure's picture with paint on it, as shares of its height.
function paintedSpan(im) {
  const small = document.createElement("canvas");
  small.width = PROBE;
  small.height = PROBE;
  const g = small.getContext("2d");
  g.drawImage(im, 0, 0, PROBE, PROBE);
  const { data } = g.getImageData(0, 0, PROBE, PROBE), rows = [];
  for (let i = 0; i < data.length; i += 4) {
    if ((Math.max(data[i], data[i + 1], data[i + 2]) * data[i + 3]) / 255 > LIT) rows.push(Math.floor(i / 4 / PROBE));
  }
  return rows.length ? [rows[0] / PROBE, (rows.at(-1) + 1) / PROBE] : [0, 1];
}

// Where the middle of the figure's square goes, so that its painting and its stars stand midway in their part of the sky.
// The paintings do not all fill their squares alike: the bull's feet would reach into its name.
export function figureY(figure, span) {
  const { size, fit } = FIGURE, wide = size / fit;
  const ends = [...span.map(v => (v - 0.5) * wide), ...figure.stars.map(([, v]) => (v - 0.5) * size)];
  return (NIGHT.top + NIGHT.bottom) / 2 - (Math.min(...ends) + Math.max(...ends)) / 2;
}

// A canvas does not ask for a face by itself: without this the first card of a visit is set in a fallback.
const loadFaces = (words) => Promise.all([`600 98px ${HEADING}`, `600 27px ${WORDS}`, `700 42px ${WORDS}`, `700 84px ${THAI_HEADING}`]
  .map(face => document.fonts?.load(face, `Asterism${words}`)));

// Draws the whole card on `canvas` and gives it back as a picture file's contents.
export async function paintCard(canvas, data) {
  const [art] = await Promise.all([loadArt(data), loadFaces(data.title + data.subtitle)]);
  drawCard(canvas.getContext("2d"), data, art);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!blob) throw new Error("the card could not be saved as a picture");
  return blob;
}

export function drawCard(c, data, art) {
  c.imageSmoothingQuality = "high";
  drawSky(c, art.lake);
  drawFigure(c, data, art);
  drawHills(c, art.lake);
  drawLake(c, art.lake);
  drawJetty(c, art.lake);
  drawWords(c, data);
}

function drawSky(c, lake) {
  const fall = c.createLinearGradient(0, 0, 0, SHORE);
  for (const [at, colour] of [[0, "#04174f"], [0.5, "#0b3a86"], [1, "#4a9ddd"]]) fall.addColorStop(at, colour);
  c.fillStyle = fall;
  c.fillRect(0, 0, CARD_W, SHORE);
  const im = lake["sky-tall"], h = Math.max(SHORE, (CARD_W * im.naturalHeight) / im.naturalWidth);
  c.drawImage(im, 0, SHORE - h, CARD_W, h);
  for (let i = 0; i < 420; i++) {
    c.fillStyle = `rgba(${hash(i) > 0.7 ? "255,236,200" : "220,232,255"},${0.25 + 0.6 * hash(i + 70)})`;
    c.beginPath();
    c.arc(CARD_W * hash(i + 1), SHORE * hash(i + 500) ** 1.15 * 0.96, 1 + 3 * hash(i + 900) ** 5, 0, FULL);
    c.fill();
  }
}

function drawFigure(c, { pair, order, scores, colours }, art) {
  const { x, size, fit } = FIGURE, wide = size / fit, figure = figureOf(pair), y = figureY(figure, art.span);
  const put = ([u, v]) => [x + (u - 0.5) * size, y + (v - 0.5) * size];
  c.globalCompositeOperation = "lighter";
  c.globalAlpha = 0.95;
  c.drawImage(art.figure, x - wide / 2, y - wide / 2, wide, wide);
  c.globalCompositeOperation = "source-over";
  c.strokeStyle = "#ffeebc";
  c.lineWidth = 5;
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

function drawHills(c, lake) {
  c.drawImage(lake["hills-far"], 0, SHORE - 62, CARD_W * 1.5, 66);
  c.drawImage(lake["hills-near"], -CARD_W * 0.35, SHORE - 84, CARD_W * 1.5, 90);
}

// The water carries what stands above it, a row at a time, upside down and a little broken.
function drawLake(c, lake) {
  const deep = CARD_H - SHORE, water = lake["water-tall"];
  const mirror = document.createElement("canvas");
  mirror.width = CARD_W;
  mirror.height = deep;
  const m = mirror.getContext("2d");
  c.drawImage(water, 0, SHORE, CARD_W, (CARD_W * water.naturalHeight) / water.naturalWidth);
  for (let y = 0; y < deep; y += 2) m.drawImage(c.canvas, 0, SHORE - 2 - y * 1.9, CARD_W, 2, (1 + (9 * y) / deep) * Math.sin(y * 0.09), y, CARD_W, 2);
  const fade = m.createLinearGradient(0, 0, 0, deep);
  fade.addColorStop(0, "#000000c0");
  fade.addColorStop(1, "#00000030");
  m.globalCompositeOperation = "destination-in";
  m.fillStyle = fade;
  m.fillRect(0, 0, CARD_W, deep);
  c.drawImage(mirror, 0, SHORE);
  const line = c.createLinearGradient(0, SHORE - 8, 0, SHORE + 10);
  line.addColorStop(0, "#cfe4ff00");
  line.addColorStop(0.45, "#cfe4ff66");
  line.addColorStop(1, "#cfe4ff00");
  c.fillStyle = line;
  c.fillRect(0, SHORE - 8, CARD_W, 18);
}

// Lumi at the jetty's end, under its lamp, with the reeds in front.
function drawJetty(c, lake) {
  const { foot, tall } = JETTY, wide = tall * 1.48;
  const put = (name, x, y, h, flip = 1) => {
    const im = lake[name], w = (h * im.naturalWidth) / im.naturalHeight;
    c.save();
    c.translate(x, y);
    c.scale(flip, 1);
    c.drawImage(im, -w / 2, -h, w, h);
    c.restore();
  };
  const lamp = [MID - tall * 0.34, foot - tall * 0.86];
  const light = c.createRadialGradient(...lamp, 0, ...lamp, tall * 0.5);
  light.addColorStop(0, "#ffd98a99");
  light.addColorStop(0.45, "#ffb94a38");
  light.addColorStop(1, "#ffb94a00");
  c.fillStyle = light;
  c.fillRect(lamp[0] - tall, lamp[1] - tall, 2 * tall, 2 * tall);
  put("post", MID - tall * 0.34, foot - tall * 0.38, tall * 0.62);
  put("mooring", MID + tall * 0.35, foot - tall * 0.36, tall * 0.21);
  c.drawImage(lake.jetty, MID - wide / 2, foot - tall * 0.45, wide, (wide * lake.jetty.naturalHeight) / lake.jetty.naturalWidth);
  put("lumi-1", MID, foot, tall);
  for (const [name, right, x, y, h] of REEDS) put(name, right ? CARD_W - x * tall : x * tall, foot + y * tall, h * tall, right ? -1 : 1);
}

// One centred line, set smaller until it fits.
function line(c, words, y, { size, weight, face, colour, wide = 920 }) {
  c.fillStyle = colour;
  for (let s = size; ; s -= 2) {
    c.font = `${weight} ${s}px ${face}`;
    if (s <= SMALLEST || c.measureText(words).width <= wide) break;
  }
  c.fillText(words, MID, y);
}

function drawWords(c, { title, subtitle }) {
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.shadowColor = "#04174fcc";
  c.shadowBlur = 18;
  line(c, "Asterism", 318, { size: 58, weight: 600, face: HEADING, colour: "#ffffff" });
  line(c, "asterism.plainpoint.net", 362, { size: 27, weight: 600, face: WORDS, colour: "#dce7ff" });
  const thai = THAI.test(title);
  line(c, title, 1236, thai ? { size: 84, weight: 700, face: THAI_HEADING, colour: "#ffd86b" } : { size: 98, weight: 600, face: HEADING, colour: "#ffd86b" });
  line(c, subtitle, 1300, { size: 42, weight: 700, face: WORDS, colour: "#ffffff", wide: 900 });
  c.shadowColor = "transparent";
  c.shadowBlur = 0;
}
