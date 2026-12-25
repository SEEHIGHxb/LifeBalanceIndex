// The Market: a savings jar. Thai notes, rolled and tied, in their own four colours but with nothing printed on them. A roll's size is its
// value, so the jar is full when the goal is reached, and then the cork goes on. Jar, cork, rolls and Lumi's hands are Codex's (brief 62).
import { PIECES } from "./art/pieces.js";
import { actor, glow, load, piece, ready, stage } from "./draw.js";
export const NOTES = { 20: "#63ad72", 50: "#5a93d6", 100: "#d8655c", 500: "#8d6cc0", 1000: "#a08a78" };
const JAR = { x: 0.7, foot: 0.918, w: 0.41, h: PIECES.jar.ratio * (1 - PIECES.jar.rim) }, LUMI = [0.25, 0.885, 0.405], HAND = [0.33, 0.655], LONG = 2.6;   // shares of the picture; the jar's height, from the rim, of its own width; Lumi's open hand, of their height

const nearSeg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return { k, x: a.x + dx * k, y: a.y + dy * k }; };
// Rolls fall and settle: each is two points a fixed length apart. x from the jar's middle, y up from its floor.
function settle(rolls, wide, dt) {
  for (const r of rolls) for (const p of r.p) { const vx = (p.x - p.ox) * 0.985, vy = (p.y - p.oy) * 0.99; p.ox = p.x; p.oy = p.y; p.x += vx; p.y += vy - 1500 * dt * dt; }
  for (let n = 0; n < 7; n++) {
    for (const r of rolls) { const [a, b] = r.p, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - r.r * LONG) / d / 2; a.x += dx * k; a.y += dy * k; b.x -= dx * k; b.y -= dy * k; }
    for (let i = 0; i < rolls.length; i++) for (let j = i + 1; j < rolls.length; j++) { const A = rolls[i], B = rolls[j], min = A.r + B.r, share = (B.r * B.r) / (A.r * A.r + B.r * B.r);
      for (const [one, two, s] of [[A, B, share], [B, A, 1 - share]]) for (const p of one.p) { const q = nearSeg(p, two.p[0], two.p[1]), dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 0.01; if (d >= min) continue; const o = (min - d) / d; p.x += dx * o * s; p.y += dy * o * s; two.p[0].x -= dx * o * (1 - s) * (1 - q.k); two.p[0].y -= dy * o * (1 - s) * (1 - q.k); two.p[1].x -= dx * o * (1 - s) * q.k; two.p[1].y -= dy * o * (1 - s) * q.k; one.hit = two.hit = true; } }
    for (const r of rolls) for (const p of r.p) { if (p.y < r.r) { p.y = r.r; r.hit = true; } const e = wide / 2 - r.r; if (p.x < -e) p.x = -e; else if (p.x > e) p.x = e; }
  }
  for (const r of rolls) { if (r.hit) for (const p of r.p) { p.ox += (p.x - p.ox) * 0.35; if (Math.abs(p.y - p.oy) < 0.25) p.oy = p.y; } r.hit = false; }
}

function roll(c, x, y, r, turn, v) {
  const im = piece(`roll-${v}`), long = 2 * r * PIECES.roll[v]; if (!ready(im)) return;
  c.save(); c.translate(x, y); c.rotate(turn); c.drawImage(im, -long / 2, -r, long, 2 * r); c.restore();
}

// What lies in the jar: the notes as they were put in, or, past so many, the same sum in the fewest notes.
const MOST = 40;
export const rollsOf = (notes) => {
  if (notes.length <= MOST) return notes; let left = notes.reduce((a, b) => a + b, 0); const out = [];
  for (const v of [1000, 500, 100, 50, 20]) while (left >= v) { out.push(v); left -= v; } return out;
};

export function save(canvas, quiet, week) {
  let calm = quiet();
  load("lumi-give", "lumi-front"); const back = piece("jar-back"), front = piece("jar-front"), cork = piece("cork"); for (const v in NOTES) piece(`roll-${v}`);
  const lumi = actor("lumi-front/1"); let rolls = [], flying = [], size = 0, act = 9, thump = 0, lid = 0;
  const room = () => ({ w: JAR.w * size * 0.86, h: JAR.w * size * JAR.h * 0.8 }), radius = (v) => { const { w, h } = room(); return Math.max(size * 0.013, Math.min(w / (LONG + 2.4), Math.sqrt((w * h * 0.6 * v) / week.goal.save / (Math.PI + 2 * LONG)))); };
  const make = (v, x, y, turn = (Math.random() - 0.5) * 2.2) => { const r = radius(v), dx = (Math.cos(turn) * r * LONG) / 2, dy = (Math.sin(turn) * r * LONG) / 2; return { v, r, p: [-1, 1].map((s) => ({ x: x + s * dx, y: y + s * dy, ox: x + s * dx, oy: y + s * dy })) }; };
  const fill = () => { const { w } = room(); rolls = []; rollsOf(week.notes).forEach((v, i) => { rolls.push(make(v, (((i * 37) % 11) / 10 - 0.5) * w * 0.5, room().h * 0.9)); for (let n = 0; n < 45; n++) settle(rolls, w, 1 / 60); }); for (let n = 0; n < 120; n++) settle(rolls, w, 1 / 60); };
  const total = () => week.notes.reduce((a, b) => a + b, 0);
  const stop = stage(canvas, (c, w, h, t, dt) => {
    calm = quiet();
    if (size !== w) { size = w; fill(); lid = total() >= week.goal.save ? 1 : 0; } if (dt) for (let i = 0; i < 2; i++) settle(rolls, room().w, Math.min(dt, 1 / 40) / 2);
    act += dt; lumi.to(act < 0.2 ? "lumi-give/1" : act < 0.5 ? "lumi-give/2" : act < 1.05 ? "lumi-give/3" : act < 2 ? "lumi-give/4" : act < 3.6 ? "lumi-give/5" : "lumi-front/1"); const lx = LUMI[0] * w, ly = LUMI[1] * h, tall = LUMI[2] * h; lumi.draw(c, lx, ly, tall, dt, { stretch: calm ? 1 : 1 + 0.008 * Math.sin(t * 1.5) });
    thump = Math.max(0, thump - dt * 3.2); const sq = calm ? 0 : 0.03 * thump * Math.sin(thump * 14), jw = JAR.w * w * (1 + sq), jh = JAR.w * w * JAR.h * (1 - sq), x = JAR.x * w, foot = JAR.foot * h, top = foot - jh, floor = foot - jw * 0.068;
    c.save(); c.translate(x + jw * 0.12, foot); c.scale(1, 0.2); glow(c, 0, 0, jw * 0.72, "61,33,13", 0.6); c.restore();
    const glass = (im) => { if (ready(im)) c.drawImage(im, x - jw * 0.503, foot - jh / (1 - PIECES.jar.rim), jw, jh / (1 - PIECES.jar.rim)); };
    glass(back);
    for (const r of rolls) { const [a, b] = r.p; roll(c, x + (a.x + b.x) / 2, floor - (a.y + b.y) / 2, r.r, -Math.atan2(b.y - a.y, b.x - a.x), r.v); }
    // From Lumi's hand, over the rim, into the jar.
    flying.forEach((f) => { f.go = calm ? 1 : f.go + dt / 0.5; const k = Math.min(1, Math.max(0, f.go)), sx = lx + tall * HAND[0], sy = ly - tall * HAND[1], ex = x + f.dx, ey = top + jh * 0.04, r = radius(f.v); if (f.go >= 0) roll(c, sx + (ex - sx) * k, sy + (ey - sy) * k - Math.sin(k * Math.PI) * h * 0.075, r, -0.5 + k * 6.6, f.v); if (f.go >= 1) { f.in = true; const n = make(f.v, f.dx, jh * 0.9, 0.2 + 0.4 * Math.random()); if (!calm) n.p.forEach((p) => { p.oy = p.y + 3; }); rolls.push(n); if (calm) for (let i = 0; i < 160; i++) settle(rolls, room().w, 1 / 60); thump = 1; } }); flying = flying.filter((f) => !f.in);
    const full = total() >= week.goal.save && !flying.length && act > 1.6; lid = calm ? Number(full) : Math.max(0, Math.min(1, lid + (full ? dt : -dt) * 1.8));
    if (lid > 0 && ready(cork)) { const cw = PIECES.jar.cork * jw, ch = (cw * cork.naturalHeight) / cork.naturalWidth; c.globalAlpha = Math.min(1, lid * 3); c.drawImage(cork, x - cw / 2, top + jw * 0.135 - ch - h * 0.16 * (1 - lid ** 2), cw, ch); c.globalAlpha = 1; }
    glass(front);
  });
  return { stop, add(v) { const again = act < 1.05; act = again ? 0.4 : 0; flying.push({ v, go: calm ? 1 : again ? -0.2 : -1, dx: (Math.random() - 0.5) * room().w * 0.5 }); }, undo() { if (flying.length) flying.pop(); else rolls.pop(); } , refill() { fill(); } };
}
