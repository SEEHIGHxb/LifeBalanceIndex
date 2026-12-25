// views/place-scene.js - the places on the app's own pages (owner, 2026-12-24: the app in the look of the places).
// Each area stands in its place: its painting, its keeper, its colours and its painted star. The pictures are the
// places' own (asterism/upright/kit), plus eight wide paintings for a computer (assets/places). Nothing here is
// needed to read a page: a picture that does not come leaves the words and the solid colour behind it.

import { TALL } from "../asterism/upright/places.js";
import { lakeScene, moveLake } from "../asterism/upright/lake.js";
import { movePieces, pieceScene } from "../asterism/upright/pieces.js";
import { movePaintings } from "../asterism/upright/wide.js";
import { bustMarkup, wake } from "../asterism/upright/bust.js";
import { TALK } from "../asterism/upright/talk.js";
import { patternSvg } from "../asterism/shared/stars/patterns.js";
import { ASPECT_KEYS } from "../aspects.js";
import { isReduced } from "../motion.js";
import { escapeHtml } from "./helpers.js";
import { t } from "../i18n.js";

const KIT = "./asterism/upright/kit/";
const WAVE = [1, 2, 3, 4, 3, 4, 3, 5, 1], WAVE_MS = 200, MET = "asterism-met";
// Where the keeper stands in the wide painting: across, down (shares), and how tall (per cent).
const WIDE = { market: [0.504, 0.8, 40], highlands: [0.286, 0.84, 40], "still-water": [0.694, 0.8, 40], commons: [0.6, 0.78, 40], workshop: [0.421, 0.82, 40], crossroads: [0.252, 0.86, 40], wildwood: [0.403, 0.8, 40], lookout: [0.666, 0.82, 40] };
// Each character's star pattern, in the order characterFor() counts them (tests/place-scene.test.mjs holds the two lists together).
export const PATTERN = {
  finance: ["key", "cart", "scales", "stall"], physical: ["compass", "iceaxe", "crook", "mountain"], mental: ["quill", "oar", "rod", "lantern"],
  relationships: ["tree", "teapot", "flame", "door"], personalGoals: ["hammer", "anvil", "ladder", "gear"], socialContribution: ["signpost", "jar", "bucket", "road"],
  environment: ["leaf", "can", "hut", "sapling"], humanityFuture: ["wheel", "sheaf", "sailboat", "telescope"]
};

const PLACES = Object.fromEntries(TALL.map((p, i) => [p.chat, { ...p, star: i + 1 }]));
// The lake's keeper and colours, for a page that belongs to no single area.
export const LAKE_PLACE = { id: "lake", keeper: "Lumi", who: "lumi-lake", chat: "opening", deep: "#142b66", key: "#ffd86b" };
export const placeOf = (aspect) => PLACES[aspect];
export const colours = (p) => `--deep:${p.deep};--key:${p.key}`;

const img = (src, more = "") => `<img src="${src}" alt="" ${more}>`;
export const starImg = (aspect, more = 'loading="lazy"') => img(`${KIT}lake/${aspect ? `star-${PLACES[aspect].star}` : "star"}.webp`, more);
export const character = (aspect, index) => patternSvg(PATTERN[aspect][index]);

const keeperIn = (p, [x, y, tall]) => `<div class="keeper" style="left:${x * 100}%;top:${y * 100}%;height:${tall}%">${img(`${KIT}${p.kit}/keeper-1.webp`, `data-poses="${KIT}${p.kit}/keeper-" loading="lazy"`)}</div>`;

// A place seen small: its whole tall painting in one picture.
export const smallScene = (p, who = true) => `<div class="scene" aria-hidden="true" style="--foot:${p.stand[1]}"><div class="cut" style="--ratio:0.6667">${img(`${KIT}${p.kit}/small.webp`, 'class="painting" loading="lazy" style="translate:-50% 0"')}${who ? keeperIn(p, p.stand) : ""}</div></div>`;
// The same place, wide, for a computer.
export const wideScene = (p) => `<div class="scene is-wide" aria-hidden="true" style="--foot:${WIDE[p.id][1]};--at:${WIDE[p.id][0]}"><div class="cut" style="--ratio:1.777">${img(`./assets/places/${p.id}.webp`, `data-living="${p.kit}" data-maps="./assets/places/${p.id}" data-scale="0.897" class="painting" loading="lazy" style="translate:-50% 0"`)}${keeperIn(p, WIDE[p.id])}</div></div>`;
// The top of an area's page: in moving pieces on a phone, wide on a computer (css/look.css shows one; the other never loads).
export const heroScene = (p) => `<div class="hero-scene">${wideScene(p)}<div class="scene is-tall" aria-hidden="true" style="--foot:${p.stand[1]}">${pieceScene(p.kit, keeperIn(p, p.stand))}</div></div>`;
// The Mirror Lake, its eight stars joined. more: what a page lays over it.
export const lakeTop = (more = "") => `<div class="hero-scene" aria-hidden="true">${lakeScene({ lit: TALL.map(() => true), keys: TALL.map((p) => p.key), joined: true })}${more}</div>`;

export const meter = (score, average = null, cls = "") => `<span class="meter ${cls}" aria-hidden="true"><i style="width:${score}%"></i>${average === null ? "" : `<em style="left:${average}%"></em>`}</span>`;

// Your star, from eight painted ones whose rays are all as long as each other (kit/stars): each area gives the ray that points its way, as long as its score, over the unlit star.
const wedge = (i) => `polygon(50% 50%, ${[-22.5, 0, 22.5].map((d) => {
  const a = ((i * 45 + d) * Math.PI) / 180;
  return `${(50 + 75 * Math.sin(a)).toFixed(1)}% ${(50 - 75 * Math.cos(a)).toFixed(1)}%`;
}).join(", ")})`;
export const paintedStar = (scores) => `<div class="your-star" aria-hidden="true">${img(`${KIT}stars/star.webp`)}${ASPECT_KEYS.map((key, i) =>
  img(`${KIT}stars/star-${PLACES[key].star}.webp`, `class="ray" style="--full:${Math.max(0, Math.min(100, scores[key] || 0)) / 100};--i:${i};clip-path:${wedge(i)}"`)).join("")}</div>`;

// What a keeper says, beside them. say: ready-made markup; title: plain text.
export const keeperSays = (p, say, { title = "", scene = true, href = "" } = {}) => {
  const tag = href ? "a" : "div";
  return `<${tag} class="tip${scene ? "" : " is-plain"}" ${href ? `href="${href}"` : ""} style="${colours(p)}" data-tip>${scene ? (p.kit ? smallScene(p, false) : `<div class="scene lake-far" aria-hidden="true"></div>`) : ""}${
    bustMarkup(KIT, p.who, t(p.keeper), TALK[p.chat].pace)}<div class="says">${title ? `<b>${escapeHtml(title)}</b>` : ""}${say}</div></${tag}>`;
};

// Beside a page of questions: the place, its keeper, its name, and what the page adds (its list of screens). No area: the
// lake. The pictures load once that page of the form is open.
export function askSide(aspect, name, more = "") {
  const p = aspect ? placeOf(aspect) : LAKE_PLACE;
  const bust = bustMarkup(KIT, p.who, t(p.keeper), TALK[p.chat].pace).replaceAll("<img ", '<img loading="lazy" ');
  return `
        <div class="q-side">
          <div class="q-keeper">${p.kit ? smallScene(p, false) : `<div class="scene lake-far" aria-hidden="true"></div>`}${bust}</div>
          <p class="label">${escapeHtml(name)}</p>
          ${more}
        </div>`;
}
const voices = new WeakMap();
function voice(page) {
  const bust = page?.querySelector(".q-keeper .bust");
  if (bust && !voices.has(bust)) voices.set(bust, wake(bust, still));
  return voices.get(bust);
}
// The keeper says the question as its screen opens, and nods at every answer, whichever it is.
export const keeperAsks = (page) => voice(page)?.say(page.querySelector(".q-title").textContent, "warm");
export const bindNods = (form) => form.addEventListener("change", (e) => voice(e.target.closest(".survey-page"))?.nod());
// The place's painting alone, in the shape of this screen.
export const placePicture = (aspect) =>
  matchMedia("(min-width: 901px)").matches ? `./assets/places/${placeOf(aspect).id}.webp` : `${KIT}${placeOf(aspect).kit}/small.webp`;

const paused = () => document.body.classList.contains("stopped");
export const still = () => isReduced() || paused();

// Sets a drawn page's scenes going; they stop by themselves once the page is gone.
export function wakeScenes(root, signal) {
  moveLake(root, still);
  movePieces(root, still);
  movePaintings(root, still);
  const tips = [...root.querySelectorAll("[data-tip]")];
  if (tips.length && typeof IntersectionObserver === "function") {
    const eye = new IntersectionObserver((seen) => seen.filter((e) => e.isIntersecting).forEach((e) => {   // each says it once, as it comes into sight
      eye.unobserve(e.target);
      wake(e.target.querySelector(".bust"), still).say(e.target.querySelector(".says").textContent, "warm");
    }), { threshold: 0.6 });
    tips.forEach((el) => eye.observe(el));
    signal?.addEventListener("abort", () => eye.disconnect());
  }
  const keepers = [...root.querySelectorAll("[data-poses]")];
  if (keepers.length && typeof IntersectionObserver === "function") {   // hidden ones (the other size's scene) never come into sight
    const eye = new IntersectionObserver((seen) => seen.filter((e) => e.isIntersecting).forEach((e) => { eye.unobserve(e.target); greet(e.target); }), { threshold: 0.3 });
    keepers.forEach((el) => eye.observe(el));
    signal?.addEventListener("abort", () => eye.disconnect());
  }
}

// A keeper waves once in a visit, as they are first met, here or on the first page (asterism/upright/phone.js keeps the
// same list); after that they stand and breathe (the owner, 2026-12-25).
function metAlready(id) {
  try {
    const met = JSON.parse(sessionStorage.getItem(MET)) ?? [];
    if (met.includes(id)) return true;
    sessionStorage.setItem(MET, JSON.stringify([...met, id]));
  } catch { /* no storage: they wave once on each page */ }
  return false;
}
async function greet(el) {
  const src = (n) => `${el.dataset.poses}${n}.webp`, id = el.dataset.poses.split("/").at(-2);
  if (still() || metAlready(id)) return;
  await Promise.all([...new Set(WAVE)].map((n) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src(n); })));
  for (const pose of WAVE) {
    if (!el.isConnected) return;
    el.setAttribute("src", src(still() ? 1 : pose));
    await new Promise((ok) => { setTimeout(ok, WAVE_MS); });
  }
}
