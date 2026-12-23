// The star glass (owner, round 20, 2026-11-28: "a sign or something for each aspect scene"): a small
// telescope standing on each place's ground. Its click spot lifts the view into the night sky
// (sky-star.js); it glows while a new star is waiting there. Painted by brief 20 (sheet G 1, 2026-11-28):
// the Market's brass one and the Still Water's dark wood one, cut by tools/cut-star-glasses.py. The six
// regions on stand-ins borrow the Market's until their own paintings come.
// Placed in painting px on a painting fitted to the window's height and centred, as the region pages
// show theirs (the Market's plate, the Still Water's lens, the stand-ins' frame).
import { freshStars } from "./sky-star.js";
import { frameView, sceneLayer } from "../frame-fit.js";

const ART_DIR = new URL("../../places/stars/", import.meta.url);
// Each cut's size and its foot (the middle of the tripod's feet), in the cut's px: places/stars/glass.json.
const PAINTED = {
  market: { size: [283, 420], foot: [121, 417.9] },
  "still-water": { size: [287, 420], foot: [127.7, 417.9] },
  highlands: { size: [284, 420], foot: [124.1, 417.8] },   // brief 22's sheet A (tools/cut-highlands-sheets.py)
  // Briefs 27 and 29 (tools/cut-region-pieces.py): each recoloured region's own.
  commons: { size: [309, 420], foot: [156.8, 417.9] },
  "highlands-2": { size: [312, 420], foot: [150.0, 417.1] },
  workshop: { size: [291, 420], foot: [138.7, 418.5] },
  wildwood: { size: [275, 420], foot: [130.7, 418.1] },
  "still-water-2": { size: [295, 420], foot: [141.8, 418.2] },  // brief 29's lacquer one, for the recoloured Still Water
  crossroads: { size: [300, 420], foot: [138.6, 418.1] },       // brief 30's carved wood with violet tiles
  lookout: { size: [268, 420], foot: [126.3, 417.8] }           // brief 30's indigo enamel on a white tripod
};
const MIN_SPOT = 44;    // px: the smallest click spot, across and up (WCAG 2.5.5)
export const GLASS_WORDS = ["Look at the stars", "A new star is waiting."];

// The spark that shows by the lens while a star waits.
const SPARK = `<svg class="glass-spark" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
  <path d="M9 0 L11.2 6.8 L18 9 L11.2 11.2 L9 18 L6.8 11.2 L0 9 L6.8 6.8 Z"/></svg>`;

// frame: the painting's size; foot: where the tripod stands on it; height: its height there (painting px);
// kind: which painted glass ("market" or "still-water").
// Gives { box, rect, refresh, isNew, state }.
export function createStarGlass({ frame, foot, height, kind = "market" }) {
  const painted = PAINTED[kind];
  if (!painted) throw new Error(`No painted star glass "${kind}"`);
  const art = Object.assign(document.createElement("div"), { className: "star-glass" });
  const img = Object.assign(document.createElement("img"), { alt: "", draggable: false, src: new URL(`glass-${kind}.webp`, ART_DIR).href });
  img.addEventListener("error", () => console.warn(`The star glass "${kind}" could not load; its click spot still works.`));
  art.append(img);
  art.insertAdjacentHTML("beforeend", SPARK);
  art.setAttribute("aria-hidden", "true");
  art.style.setProperty("--foot-x", `${(painted.foot[0] / painted.size[0]) * 100}%`);
  sceneLayer().append(art);
  const scale = height / painted.size[1];
  const left = foot[0] - painted.foot[0] * scale, top = foot[1] - painted.foot[1] * scale;
  const box = [left, top, left + painted.size[0] * scale, top + height];
  let fresh = false;

  // The drawing's box on screen.
  function screenBox() {
    const { s, x } = frameView(frame);
    return { left: x + box[0] * s, top: box[1] * s, right: x + box[2] * s, bottom: box[3] * s };
  }
  function place() {
    const r = screenBox();
    Object.assign(art.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.right - r.left}px`, height: `${r.bottom - r.top}px` });
  }
  // The click spot on screen: the drawing's box, grown to at least MIN_SPOT each way.
  function rect() {
    const r = screenBox();
    const gx = Math.max(0, MIN_SPOT - (r.right - r.left)) / 2, gy = Math.max(0, MIN_SPOT - (r.bottom - r.top)) / 2;
    return { left: r.left - gx, right: r.right + gx, top: r.top - gy, bottom: r.bottom + gy };
  }
  // Reads the saved chats again: glows while a finished chat's star has not been watched lighting.
  function refresh() {
    fresh = freshStars().length > 0;
    art.classList.toggle("is-new", fresh);
    return fresh;
  }

  addEventListener("resize", place);
  place();
  refresh();
  return { box: () => box, rect, refresh, isNew: () => fresh,
    state: () => ({ isNew: fresh, rect: art.getBoundingClientRect().toJSON() }) };
}
