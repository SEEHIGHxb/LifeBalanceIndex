// The Star Dial's dial (owner, round 39, 2026-12-02): it does the star glass's job here. Its click spot lifts
// the view into the night sky, and each of its eight star sockets lights when that region's keeper has
// heard you through to the recap (a finished chat, as the sky counts them).
// A lit socket is brief 33's painted lit glass laid over the painted one (sheet D, cut and fitted by
// tools/cut-region-pieces.py into star-dial/pieces/), with a soft glow in its colour behind it; the short
// pointer (sheet B) stands on the dial's centre, so the far orange socket shows whole. Until the pieces
// load (or if they cannot), a lit socket is the glow alone.
// The same shape as star-glass.js gives ({ box, rect, refresh, isNew, state }), so region-page.js treats
// both alike. Placed in painting px on the painting fitted to the window's height and centred.
import { freshStars } from "../shared/stars/sky-star.js";
import { characterForChat } from "../shared/stars/characters.js";
import { loadPieces, boxOf } from "./region-life.js";
import { frameView, sceneLayer } from "../shared/frame-fit.js";

const MIN_SPOT = 44;     // px: the smallest click spot, across and up (WCAG 2.5.5)
const GLOW_GROW = 2.2;   // the glow's size against the socket's painted box
const POINTER = "pointer-short";

const image = (className) => Object.assign(document.createElement("img"), { className, alt: "", draggable: false, hidden: true });

// frame: the painting's size; box: the dial's click box; sockets: [{ chat, box, colour }] in painting px;
// pieces: the folder of the dial's painted pieces (optional).
export function createDial({ frame, box, sockets, pieces = null }) {
  const layer = Object.assign(document.createElement("div"), { className: "dial-glows" });
  layer.setAttribute("aria-hidden", "true");
  const glows = sockets.map((socket) => {
    const el = Object.assign(document.createElement("div"), { className: "dial-glow" });
    el.style.setProperty("--glow", socket.colour);
    const lit = image("dial-socket");
    layer.append(el, lit);
    return { ...socket, el, lit, place: null };
  });
  const pointer = image("dial-pointer");
  layer.append(pointer);
  let pointerPlace = null;
  sceneLayer().append(layer);
  let fresh = false;

  const view = () => frameView(frame);
  const put = (el, [l, t, r, b], { s, x }) => Object.assign(el.style, {
    left: `${x + l * s}px`, top: `${t * s}px`, width: `${(r - l) * s}px`, height: `${(b - t) * s}px` });
  function place() {
    const v = view();
    for (const g of glows) {
      const [l, t, r, b] = g.box;
      const w = (r - l) * GLOW_GROW, h = (b - t) * GLOW_GROW * 1.4, cx = (l + r) / 2, cy = (t + b) / 2;
      put(g.el, [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], v);
      if (g.place) put(g.lit, g.place, v);
    }
    if (pointerPlace) put(pointer, pointerPlace, v);
  }
  // The click spot on screen: the dial's box, grown to at least MIN_SPOT each way.
  function rect() {
    const { s, x } = view();
    const r = { left: x + box[0] * s, top: box[1] * s, right: x + box[2] * s, bottom: box[3] * s };
    const gx = Math.max(0, MIN_SPOT - (r.right - r.left)) / 2, gy = Math.max(0, MIN_SPOT - (r.bottom - r.top)) / 2;
    return { left: r.left - gx, right: r.right + gx, top: r.top - gy, bottom: r.bottom + gy };
  }
  // Reads the saved chats again: which sockets are lit, and whether a star waits to be watched lighting.
  function refresh() {
    for (const g of glows) {
      const lit = Boolean(characterForChat(g.chat));
      g.el.classList.toggle("is-lit", lit);
      g.lit.hidden = !lit || !g.place;
    }
    fresh = freshStars().length > 0;
    layer.classList.toggle("is-new", fresh);
    return fresh;
  }

  // The painted pieces: each lit socket where its painted one lies, and the short pointer on the tall one's
  // foot (its fit), at the same scale.
  if (pieces) {
    loadPieces(pieces).then(({ sprites, fit }) => {
      for (const g of glows) {
        const f = fit[`socket-${g.chat}`];
        if (!f) continue;
        g.lit.src = sprites[f.sprite].href;
        g.place = boxOf(sprites[f.sprite], f.at, f.k);
      }
      const f = fit.pointer;
      if (f && sprites[POINTER]) {
        pointer.src = sprites[POINTER].href;
        pointerPlace = boxOf(sprites[POINTER], f.at, f.k);
        pointer.hidden = false;
      }
      place();
      refresh();
    }, (error) => console.warn("The dial's pieces could not load; its glows and click spot still work.", error));
  }

  // With a world (region-world.js, round 65), the dial is a cut-out that drifts: each glow, lit socket and
  // the pointer move as the floor does at the row it lies on (v.shift, painting px; v.s, the scale).
  function drift(v) {
    const move = (el, [l, , r, b]) => {
      const [sx, sy] = v.shift(b, (l + r) / 2);
      el.style.translate = `${sx * v.s}px ${sy * v.s}px`;
    };
    for (const g of glows) {
      move(g.el, g.box);
      if (g.place) move(g.lit, g.place);
    }
    if (pointerPlace) move(pointer, pointerPlace);
  }

  addEventListener("resize", place);
  place();
  refresh();
  return { box: () => box, rect, refresh, drift, isNew: () => fresh,
    state: () => ({ isNew: fresh, lit: glows.filter((g) => g.el.classList.contains("is-lit")).map((g) => g.chat),
      pointer: !pointer.hidden }) };
}
