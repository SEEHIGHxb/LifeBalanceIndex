// The wide paintings move too, on a computer: the open strip of the first page and the top of the app's pages. The engine
// and the maps are the wide places' own (places/living-plate.js): water flows, lakes and the sea run in waves, clouds
// and boats drift, the wind stirs leaves and flowers. A painting says where its maps are:
//   <img class="painting" data-living="market" data-maps="…/wide" data-scale="1.49">
// for wide-motion.webp and wide-flow.webp, cut to the same frame (tools/phone-cuts.py, tools/app-wide.py). data-scale: how
// much bigger than its maps' 1672 px frame it is drawn. Without WebGL, or with reduced motion, the painting stands still.
import { createLivingPlate, LIVING_DEFAULTS as USUAL } from "../places/living-plate.js";

const LIVELY = 1.7, FRAME_MS = 1000 / 31;   // a painting here is smaller than on its own page, so it moves more
// Each place's own movement, as on its page (places/regions.js living).
const CLOUDS = { float: { x: 7, y: 0, speed: 0.22 } };
const TUNE = { market: { waves: { px: 1.6, top: 445, span: 500 }, float: { x: 6, y: 0, speed: 0.22 } }, highlands: CLOUDS, "still-water": { waves: { px: 2.6, top: 231, span: 290 } },
  crossroads: CLOUDS, wildwood: CLOUDS, workshop: CLOUDS, commons: CLOUDS, lookout: { waves: { px: 1.2, top: 260, span: 440 }, float: { x: 8, y: 0, speed: 0.18 } } };
function tuneFor(place, k) {
  const own = { ...USUAL, ...TUNE[place] }, waves = { ...USUAL.waves, ...own.waves }, drift = { ...USUAL.float, ...own.float };
  return { wind: own.wind * k * LIVELY, waves: { px: waves.px * k * LIVELY, top: waves.top * k, span: waves.span * k }, float: { x: drift.x * k * LIVELY, y: drift.y * k * LIVELY, speed: drift.speed },
    flow: { ...own.flow, px: own.flow.px * k }, ripple: { ...own.ripple, apart: own.ripple.apart * k, speed: own.ripple.speed * k } };
}

async function liven(image) {
  await image.decode();
  const canvas = document.createElement("canvas"), { living, maps, scale } = image.dataset;
  canvas.className = "living";
  const plate = await createLivingPlate({ canvas, plate: image, reduced: false, tune: tuneFor(living, Number(scale)), maps: { motion: `${maps}-motion.webp`, flow: `${maps}-flow.webp` }, onLost: () => canvas.remove() });
  if (!plate) return null;
  image.after(canvas);
  return { plate, canvas, wide: 0 };
}

// Moves the paintings under root that can be seen, until they are gone. still(): the reader wants no movement now.
export function movePaintings(root, still) {
  const images = [...root.querySelectorAll("img[data-living]")];
  if (!images.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const made = new Map();
  let last = 0;
  const seen = (image) => {
    const strip = image.closest(".strip"), box = image.getBoundingClientRect();
    return image.complete && image.naturalWidth && image.offsetParent && (!strip || strip.classList.contains("open")) && box.bottom > 0 && box.top < innerHeight;
  };
  const frame = (now) => {
    if (!images.some((image) => image.isConnected)) return;
    requestAnimationFrame(frame);
    if (now - last < FRAME_MS || still()) return;
    last = now;
    for (const image of images.filter(seen)) {
      if (!made.has(image)) {
        made.set(image, null);
        liven(image).then((it) => made.set(image, it), (e) => console.error(`${image.dataset.living} stands still:`, e));
      }
      const it = made.get(image);
      if (!it) continue;
      if (it.wide !== image.clientWidth) it.plate.size(it.wide = image.clientWidth, image.clientHeight);
      it.plate.draw(now / 1000);
    }
  };
  requestAnimationFrame(frame);
}
