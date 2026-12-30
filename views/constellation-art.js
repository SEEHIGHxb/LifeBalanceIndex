// views/constellation-art.js - your constellation as Overview shows it (the owner, 2026-12-30): the painted figure, its
// lines, and your eight stars, each in its area's colour and as large as its score. The share card draws the same on a
// canvas (share-card.js).

import { FIGURES } from "../asterism/sky/figures.js";
import { REGION_LETTER, strongestFirst } from "../constellation.js";
import { ASPECT_KEYS } from "../aspects.js";
import { placeOf } from "./place-scene.js";

const LAKE = "./asterism/upright/kit/lake/", ART = "./asterism/sky/figures/";
const PAINTED = 100 / 0.76;       // a painting is drawn round its stars: their square is 0.76 of its own
const PAD = 7;                    // room for the light of a star that stands on the edge
const SPECKS = 70;

// Where each figure lies in its stars' square, painting and stars together, in hundredths: left, right, top, bottom.
// They do not all fill it alike, so each is shown as large as its own shape allows. A new painting needs its line again.
export const FRAMES = {
  bull: [-3, 94, 23, 108], scales: [9, 90, 4, 86], dipper: [5, 94, 6, 59], dragon: [11, 93, 15, 83], traveller: [12, 79, 7, 87],
  wheat: [26, 74, 1, 88], ship: [4, 96, 9, 75], swan: [8, 95, 11, 88], twins: [12, 85, 3, 86], plough: [5, 103, 10, 83],
  strong: [10, 89, 9, 93], herdsman: [7, 87, 3, 94], eagle: [1, 99, 15, 86], crown: [4, 96, 34, 84], lyre: [19, 78, 1, 85],
  centaur: [2, 95, 4, 90], dolphin: [8, 99, 7, 78], stillstar: [12, 86, 10, 81], lovers: [-3, 100, 8, 84], hen: [12, 89, 13, 63],
  goat: [7, 93, 12, 72], bear: [10, 93, 8, 81], cross: [2, 84, 3, 92], horse: [5, 102, -4, 94], hero: [2, 88, 0, 93],
  bearer: [5, 80, 4, 94], dove: [4, 96, 1, 74], dog: [13, 94, 5, 77]
};

const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const specks = () => Array.from({ length: SPECKS }, (_, i) =>
  `<circle cx="${(hash(i + 1) * 400).toFixed(1)}" cy="${(hash(i + 500) * 400).toFixed(1)}" r="${(0.5 + 1.1 * hash(i + 900) ** 4).toFixed(2)}" opacity="${(0.25 + 0.6 * hash(i + 70)).toFixed(2)}"/>`).join("");

// The sky with the figure of this pair of strongest areas (constellation.js). Decoration: the words beside it say it all.
export function constellationArt(state, pair) {
  const figure = FIGURES.find(f => f.pair === pair);
  const [left, right, top, foot] = FRAMES[figure.art];
  const scores = ASPECT_KEYS.map(key => Math.max(0, Math.min(100, Number(state.aspects?.[key]) || 0)));
  const at = figure.stars.map(([x, y]) => [x * 100, y * 100]);
  const lines = figure.lines.map(([a, b]) => `<path d="M${at[a].join(" ")}L${at[b].join(" ")}"/>`).join("");
  const stars = strongestFirst(scores).map((i, k) => {
    const { star, key } = placeOf(ASPECT_KEYS[i]), light = (17 + 0.23 * scores[i]) / 2, size = light * 1.2, [x, y] = at[k];
    return `<g data-area="${REGION_LETTER[i]}" style="--i:${k}">
        <radialGradient id="ca-${k}"><stop stop-color="${key}"/><stop offset=".45" stop-color="${key}" stop-opacity=".33"/><stop offset="1" stop-color="${key}" stop-opacity="0"/></radialGradient>
        <circle cx="${x}" cy="${y}" r="${light.toFixed(1)}" fill="url(#ca-${k})"/>
        <image href="${LAKE}star-${star}.webp" x="${(x - size / 2).toFixed(1)}" y="${(y - size / 2).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}"/></g>`;
  }).join("");
  const box = `viewBox="${left - PAD} ${top - PAD} ${right - left + 2 * PAD} ${foot - top + 2 * PAD}"`;
  return `
      <a class="home-sky" href="#/sky" tabindex="-1" aria-hidden="true">
        <svg class="ca-specks" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">${specks()}</svg>
        <svg class="ca-figure ca-painting" ${box}>
          <image href="${ART}${figure.art}.webp" x="${(50 - PAINTED / 2).toFixed(2)}" y="${(50 - PAINTED / 2).toFixed(2)}" width="${PAINTED.toFixed(2)}" height="${PAINTED.toFixed(2)}"/>
        </svg>
        <svg class="ca-figure" ${box}>
          <g class="ca-lines">${lines}</g>
          <g class="ca-stars">${stars}</g>
        </svg>
      </a>`;
}
