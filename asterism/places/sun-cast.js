// The long shadow a figure throws on the ground in a low sun (round 2 of the quality review, the Market: every
// painted thing threw one, the keeper and the star glass none; round 3: the Star Dial, its animals too). Its own drawing's outline, in the painting's
// shadow colour, laid on the ground: its height runs along the light's way, its width along the ground's depth.
//
// sun: the layout's `sun` { way: [x, y] (painting px the shadow runs, right and down, for each px of height),
//   colour, opacity, blur (CSS px at one CSS px a painting px), lit (a mask of the ground the sun lights,
//   tools/lit-ground.py: the shadow falls only there, never twice in a painted one), frame: [w, h] (painting px),
//   pool ("r g b", the soft pools' colour under its feet there: --pool, else black) }.
// Gives { el, put({ src, left, top, width, height, foot: [x, y] (in the box), mirror, flat, scale, origin }) }: the
// drawing's url and its box on screen, CSS px; side: a broad animal drawn from its side; flat: how flat a ground circle looks there; scale: CSS px a painting
// px; origin: where the painting's corner is on screen for the ground at the foot (it drifts with the camera).
const DEEP = 1;       // how much of its width a figure shows the sun
const FLAT = 0.32;    // and the least that lies in depth: the painting keeps a far thing's shadow broad

// The soft pool under a keeper `height` px tall: half its width and depth. Under their long shadow it only grounds the
// feet, where a place says its colour (sun.pool).
export const poolUnder = (height, v) => (v.sun?.pool ? [0.24 * height, 0.045 * height] : [0.4 * height, 0.08 * height]);

// An animal seen from its side lies along the light: its length keeps its way, its body's thickness makes the depth.
const SIDE = { along: 0.92, turn: 0.06, thick: 0.5 };

export function createSunCast(layer, sun) {
  const el = Object.assign(document.createElement("div"), { className: "sun-cast" });
  el.setAttribute("aria-hidden", "true");
  const fitted = { position: "absolute", pointerEvents: "none", maskRepeat: "no-repeat", webkitMaskRepeat: "no-repeat", maskSize: "100% 100%", webkitMaskSize: "100% 100%" };
  Object.assign(el.style, fitted, { background: sun.colour, opacity: String(sun.opacity) });
  const ground = Object.assign(document.createElement("div"), { className: "sun-ground" });
  Object.assign(ground.style, fitted, { zIndex: "2" });
  if (sun.lit) ground.style.maskImage = ground.style.webkitMaskImage = `url("${sun.lit}")`;
  ground.append(el);
  layer.prepend(ground);
  let shown = "";
  return {
    el,
    hide() { ground.hidden = true; },
    put({ src, left, top, width, height, foot: [x, y], mirror = false, side = false, flat, scale, origin }) {
      ground.hidden = false;
      Object.assign(ground.style, { left: `${origin[0]}px`, top: `${origin[1]}px`, width: `${sun.frame[0] * scale}px`, height: `${sun.frame[1] * scale}px` });
      if (src !== shown) el.style.maskImage = el.style.webkitMaskImage = `url("${src}")`;
      shown = src;
      const [along, down] = sun.way, deep = DEEP * Math.max(FLAT, flat);
      const lay = side ? [SIDE.along, SIDE.turn, -along, -down - SIDE.thick * flat] : [deep * 0.5, deep, -along, -down];
      Object.assign(el.style, { left: `${left - origin[0]}px`, top: `${top - origin[1]}px`, width: `${width}px`, height: `${height}px`,
        filter: `blur(${(sun.blur * scale).toFixed(2)}px)`, transformOrigin: `${x}px ${y}px`,
        transform: `matrix(${lay.join(", ")}, 0, 0)${mirror ? ` translateX(${width - 2 * x}px) scaleX(-1)` : ""}` });
    }
  };
}
