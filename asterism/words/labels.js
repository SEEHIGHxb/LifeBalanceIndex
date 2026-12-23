// Name labels over an island. They never cover each other or the page's title and bars: when
// two would touch, the one higher on the screen (farther away) moves up or down, whichever is shorter. They stay faint until the traveller is
// close, then turn solid (owner, 2026-11-06). Hover and keyboard focus are always solid (CSS).
const GAP = 4;              // px kept between labels
const FAINT = 0.55;         // opacity far away
const CLOSE = 1.6;          // metres: solid within this
const FAR = 5;              // metres: faint beyond this
const EASE = 14;            // how quickly a nudged label settles
const EDGE = 8;             // px kept clear at the top of the screen

const offsets = new WeakMap();   // label element -> its current nudge in px, [across, down]

// Moves a box (up or down) until it clears everything already placed.
function settle(box, placed, up) {
  let y = box.y;
  for (let moved = true, guard = 0; moved && guard < 24; guard += 1) {
    moved = false;
    for (const other of placed) {
      const sideBySide = Math.abs(box.x - other.x) >= (box.w + other.w) / 2 + GAP;
      const clear = sideBySide || y - box.h >= other.bottom + GAP || y <= other.top - GAP;
      if (!clear) { y = up ? other.top - GAP : other.bottom + GAP + box.h; moved = true; }
    }
  }
  return y;
}

// Boxes nearest the bottom of the screen are placed first and keep their spots; each of the rest
// moves up or down, whichever keeps it closer to its prop (never off the top of the screen).
const placedOf = (r) => ({ x: (r.left + r.right) / 2, w: r.right - r.left, top: r.top, bottom: r.bottom });
// The nearest place beside what stands on the box's spot, at its own height, within its `aside` px (else null).
function beside(box, placed) {
  const free = (x) => placed.every((o) => Math.abs(x - o.x) >= (box.w + o.w) / 2 + GAP - 0.5 || box.y - box.h >= o.bottom + GAP || box.y <= o.top - GAP);
  const spots = placed.flatMap((o) => [-1, 1].map((side) => o.x + side * ((box.w + o.w) / 2 + GAP)))
    .filter((x) => Math.abs(x - box.x) <= box.aside && free(x));
  return spots.length ? spots.reduce((a, b) => (Math.abs(b - box.x) < Math.abs(a - box.x) ? b : a)) : null;
}

function nudges(boxes, obstacles, top = EDGE) {
  const placed = obstacles.map(placedOf);
  for (const box of [...boxes].sort((a, b) => b.y - a.y)) {
    const put = (near) => {
      const from = { ...box, y: Math.max(box.y, top + box.h) };   // never off the top of the screen
      const up = settle(from, near, true), down = settle(from, near, false);
      const below = box.own ? down - box.h - box.own.bottom : down - from.y;   // how far off its thing, or its place
      return up - box.h >= top && from.y - up <= below ? up : down;
    };
    const all = box.extra?.length ? [...placed, ...box.extra.map(placedOf)] : placed;   // its own obstacles too
    let y = put(all), x = null;
    if (box.reach && Math.abs(y - box.y) > box.reach) {   // too far from its own: beside them, or clear of only the page's
      x = box.aside ? beside(box, all) : null;
      if (x === null) y = put(placed);
    } else if (box.aside && !box.reach && y !== box.y) x = beside(box, placed);
    if (x !== null) y = box.y;
    placed.push({ x: x ?? box.x, w: box.w, top: y - box.h, bottom: y });
    box.target = [(x ?? box.x) - box.x, y - box.y];
  }
}

// labels: [{ el, x, y, dist, avoid?, own?, reach?, aside? }], x/y the label's anchor (bottom centre) in px, dist in metres, avoid: page
// elements only this label keeps clear of; reach?: px it may move for those (farther, it stays by its own); own?:
// its thing's element: the tag goes above it or below it, whichever leaves it nearer. aside?: px it may step
// sideways first, where moving up or down would lay it on its own thing (the star glass's, round 3); with a reach,
// sideways only when that is not enough (a keeper's, whose tag lay on the alpaca beside them).
// avoid: page elements the labels must not cover (title, bars); hidden ones are skipped.
// shiftY: how far the labels' layer is moved down the screen (shared/frame-fit.js), so the obstacles and the
// screen's top are read in the labels' own px.
export function layoutLabels(labels, dt, reduced, avoid = [], shiftY = 0) {
  const rects = (els) => els.filter(Boolean).map((el) => el.getBoundingClientRect()).filter((r) => r.width && r.height)
    .map((r) => ({ left: r.left, right: r.right, top: r.top - shiftY, bottom: r.bottom - shiftY }));
  const boxes = labels.map((label) => ({ ...label, w: label.el.offsetWidth, h: label.el.offsetHeight,
    extra: label.avoid ? rects(label.avoid) : null, own: label.own ? rects([label.own])[0] : null }));
  const obstacles = rects(avoid);
  nudges(boxes, obstacles, EDGE - shiftY);
  for (const box of boxes) {
    const before = offsets.get(box.el) ?? box.target;
    const [dx, dy] = box.target.map((to, i) => (reduced ? to : before[i] + (to - before[i]) * (1 - Math.exp(-EASE * dt))));
    offsets.set(box.el, [dx, dy]);
    box.el.style.transform = `translate(${box.x + dx}px, ${box.y + dy}px)`;
    const closeness = Math.min(1, Math.max(0, (FAR - box.dist) / (FAR - CLOSE)));
    box.el.style.opacity = (FAINT + (1 - FAINT) * closeness).toFixed(2);
  }
}
