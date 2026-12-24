// The pieces of an upright place that do more than swing (pieces.js): cloths and hanging roots bend, sails fill, water
// falls, fire and steam rise, mist drifts, small stars twinkle. Each is still the painting's own piece (tools/scene-cut.py),
// drawn row by row. Every painter gets the canvas in painting px, the piece, its sheet, how far the wind has pushed it
// (rig.js) and the clock in seconds.
import { windAt } from "../places/rig.js";

const ROW = 3;                 // rows drawn together, painting px
const LAP = 1;                 // and how far a row of falling water goes on under the next, so no seam shows
const RAD = Math.PI / 180;
const SIDE = 24;               // how far a row may reach past the piece's own box
const own = (p) => (p.at[0] * 0.37 + p.at[1] * 0.11) % 6.28;   // each at its own moment

// A piece in rows from its top: across(d) how far each row goes sideways, d from 0 at the held end to 1 at the free one.
// It is bent on a canvas of its own, px on px, and drawn from there whole, so no line shows between two rows. Bending is
// the dear part, so each is bent afresh every second frame, half of them on one and half on the other.
const desks = new WeakMap();
let made = 0;
function rows(ctx, p, sheet, across, { up = false, tall = 1 } = {}) {
  const [cx, cy, w, h] = p.cut, [x, y] = p.at;
  let desk = desks.get(p);
  if (!desk) {
    const canvas = Object.assign(document.createElement("canvas"), { width: w + SIDE * 2, height: h });
    desks.set(p, desk = { canvas, bent: canvas.getContext("2d"), turn: made % 2, fresh: true });
    made += 1;
  }
  desk.turn = 1 - desk.turn;
  if (desk.fresh || desk.turn) {
    desk.fresh = false;
    desk.bent.clearRect(0, 0, w + SIDE * 2, h);
    for (let j = 0; j < h; j += ROW) {
      const part = Math.min(ROW, h - j);
      desk.bent.drawImage(sheet, cx, cy + j, w, part, SIDE + across(up ? 1 - j / h : j / h), j, w, part);
    }
  }
  ctx.drawImage(desk.canvas, x - SIDE, up ? y + h - h * tall : y, w + SIDE * 2, h * tall);
}

export const PAINTERS = {
  // Held along its top: the wind leans it, more towards the hem, and one low fold runs down it.
  cloth(ctx, p, sheet, turn, s) {
    const h = p.cut[3], lean = Math.tan(turn * RAD) * h, wind = windAt(p.pivot[0], s), t = own(p);
    rows(ctx, p, sheet, (d) => lean * d ** 1.4 + h * 0.022 * wind * d * Math.sin(5.4 * d - s * 4.2 + t));
  },
  // A hanging root: stiff at the top, its thin end trailing.
  root(ctx, p, sheet, turn, s) {
    const lean = Math.tan(turn * RAD) * p.cut[3], t = own(p);
    rows(ctx, p, sheet, (d) => lean * d ** 1.8 + 1.6 * d * d * Math.sin(s * 1.7 + t));
  },
  // A wind sail filling and easing round its mast, which is the pivot.
  sail(ctx, p, sheet, turn, s) {
    const [cx, cy, w, h] = p.cut, wide = 1.02 - turn / 100 - 0.05 * Math.sin(s * 0.5 + own(p));
    ctx.translate(p.pivot[0], 0); ctx.scale(wide, 1); ctx.translate(-p.pivot[0], 0);
    ctx.drawImage(sheet, cx, cy, w, h, p.at[0], p.at[1], w, h);
  },
  // Its painted streaks run down for ever between its two measured edges.
  fall(ctx, p, sheet, turn, s) {
    const [cx, cy, w, h] = p.cut, run = (s * p.speed) % h;
    let k = 0;
    const [first, last] = [p.edges[0][0], p.edges.at(-1)[0]];
    for (let y = first; y < last; y += ROW) {
      while (k < p.edges.length - 2 && y >= p.edges[k + 1][0]) k += 1;
      const [y0, l0, r0] = p.edges[k], [y1, l1, r1] = p.edges[k + 1], m = (y - y0) / (y1 - y0);
      const left = l0 + (l1 - l0) * m, right = r0 + (r1 - r0) * m, from = (y - first - run + h * 9) % h;
      ctx.drawImage(sheet, cx, cy + Math.min(from, h - ROW - LAP), w, ROW + LAP, left, y, right - left, ROW + LAP);
    }
  },
  // Foam at a fall's foot: thrown up and falling back, twice, one after the other.
  splash(ctx, p, sheet, turn, s) {
    const [cx, cy, w, h] = p.cut, [px, py] = p.pivot, t = own(p);
    for (const late of [0, 0.5]) {
      const m = (s * 1.3 + late + t) % 1;
      ctx.save();
      ctx.globalAlpha = 0.85 * Math.sin(Math.PI * m);
      ctx.translate(px, py); ctx.scale(0.94 + 0.12 * m, 0.7 + 0.5 * Math.sin(Math.PI * Math.min(1, m * 1.2))); ctx.translate(-px, -py);
      ctx.drawImage(sheet, cx, cy, w, h, p.at[0], p.at[1], w, h);
      ctx.restore();
    }
  },
  // Tongues of fire: the tips run and lick, the foot stays.
  flame(ctx, p, sheet, turn, s) {
    const w = p.cut[2], t = own(p), tall = 1 + 0.1 * Math.sin(s * 7.3 + t) + 0.07 * Math.sin(s * 12.7);
    rows(ctx, p, sheet, (d) => w * 0.05 * d * (Math.sin(7 * d - s * 9 + t) + 0.6 * Math.sin(13 * d - s * 15)), { up: true, tall });
  },
  steam(ctx, p, sheet, turn, s) {
    const lean = Math.tan(turn * RAD) * p.cut[3];
    ctx.globalAlpha = 0.86 + 0.14 * Math.sin(s * 0.9);
    rows(ctx, p, sheet, (d) => lean * d + 5 * Math.sqrt(d) * Math.sin(6 * d - s * 1.7), { up: true, tall: 1 + 0.05 * Math.sin(s * 0.6) });
    ctx.globalAlpha = 1;
  },
  // A bank of mist drifting before the hills, over its own painted place.
  mist(ctx, p, sheet, turn, s) {
    const [cx, cy, w, h] = p.cut, t = own(p);
    ctx.globalAlpha = 0.75;
    ctx.drawImage(sheet, cx, cy, w, h, p.at[0] + 22 * Math.sin(s * 0.09 + t), p.at[1] + 2 * Math.sin(s * 0.21 + t), w, h);
    ctx.globalAlpha = 1;
  },
  // A leaf lying on the water: it slides and turns a hair with the ripples.
  float(ctx, p, sheet, turn, s) {
    const [cx, cy, w, h] = p.cut, t = own(p);
    ctx.translate(p.pivot[0] + 3 * Math.sin(s * 0.33 + t), p.pivot[1] + 1.1 * Math.sin(s * 0.9 + t)); ctx.rotate(0.012 * Math.sin(s * 0.6 + t)); ctx.translate(-p.pivot[0], -p.pivot[1]);
    ctx.drawImage(sheet, cx, cy, w, h, p.at[0], p.at[1], w, h);
  },
  twinkle(ctx, p, sheet, turn, s) {
    const [cx, cy, w, h] = p.cut;
    ctx.globalAlpha = 0.35 + 0.65 * Math.sin(s * 0.8 + own(p) * 5) ** 2;
    ctx.drawImage(sheet, cx, cy, w, h, p.at[0], p.at[1], w, h);
    ctx.globalAlpha = 1;
  }
};
