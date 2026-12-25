// The Market: a savings jar. Thai notes, rolled and tied, in their own four colours but with nothing printed on them. A roll's size is its
// value, so the jar is full when the goal is reached, and then the cork goes on. Jar and rolls are stand-ins until Codex's (brief 62).
import { actor, glow, load, stage } from "./draw.js";
export const NOTES = { 20: "#63ad72", 50: "#5a93d6", 100: "#d8655c", 500: "#8d6cc0", 1000: "#a08a78" };
const JAR = { x: 0.7, foot: 0.918, w: 0.41, h: 0.285 }, LUMI = [0.27, 0.885, 0.405], INK = "#5a3412", LONG = 2.6;   // shares of the picture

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

function roll(c, x, y, r, turn, col) {
  const L = r * LONG, half = L / 2 + r * 0.55; c.save(); c.translate(x, y); c.rotate(turn); c.strokeStyle = INK; c.lineWidth = Math.max(1, r * 0.13); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, "#fff"); g.addColorStop(0.28, col); g.addColorStop(1, `color-mix(in srgb, ${col} 72%, #2b1a3a)`);
  c.fillStyle = g; c.beginPath(); c.moveTo(-half, -r); c.lineTo(half, -r); c.ellipse(half, 0, r * 0.42, r, 0, -Math.PI / 2, Math.PI / 2); c.lineTo(-half, r); c.ellipse(-half, 0, r * 0.42, r, 0, Math.PI / 2, -Math.PI / 2); c.fill(); c.stroke();
  c.fillStyle = "#fff6e2"; c.beginPath(); c.ellipse(half, 0, r * 0.42, r, 0, 0, 7); c.fill(); c.stroke(); c.lineWidth *= 0.75; c.beginPath(); c.ellipse(half, 0, r * 0.24, r * 0.6, 0, 0, 5.2); c.stroke(); c.beginPath(); c.ellipse(half, 0, r * 0.1, r * 0.25, 0, 0, 4.6); c.stroke();
  c.strokeStyle = "#fff1cf"; c.lineWidth = Math.max(1.4, r * 0.26); c.beginPath(); c.ellipse(-r * 0.1, 0, r * 0.42, r, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); c.restore();
}

// What lies in the jar: the notes as they were put in, or, past so many, the same sum in the fewest notes.
const MOST = 40;
export const rollsOf = (notes) => {
  if (notes.length <= MOST) return notes; let left = notes.reduce((a, b) => a + b, 0); const out = [];
  for (const v of [1000, 500, 100, 50, 20]) while (left >= v) { out.push(v); left -= v; } return out;
};

export function save(canvas, quiet, week) {
  let calm = quiet();
  load("lumi-act", "lumi-front"); const lumi = actor("lumi-front/1"); let rolls = [], flying = [], size = 0, act = 9, thump = 0, lid = 0;
  const room = () => ({ w: JAR.w * size * 0.86, h: JAR.h * size * 1.5 * 0.84 }), radius = (v) => { const { w, h } = room(); return Math.max(size * 0.013, Math.min(w / (LONG + 2.4), Math.sqrt((w * h * 0.6 * v) / week.goal.save / (Math.PI + 2 * LONG)))); };
  const make = (v, x, y, turn = Math.random() * 3) => { const r = radius(v), dx = (Math.cos(turn) * r * LONG) / 2, dy = (Math.sin(turn) * r * LONG) / 2; return { v, r, p: [-1, 1].map((s) => ({ x: x + s * dx, y: y + s * dy, ox: x + s * dx, oy: y + s * dy })) }; };
  const fill = () => { const { w } = room(); rolls = []; rollsOf(week.notes).forEach((v, i) => { rolls.push(make(v, (((i * 37) % 11) / 10 - 0.5) * w * 0.5, room().h * 0.9)); for (let n = 0; n < 45; n++) settle(rolls, w, 1 / 60); }); for (let n = 0; n < 120; n++) settle(rolls, w, 1 / 60); };
  const total = () => week.notes.reduce((a, b) => a + b, 0);
  const stop = stage(canvas, (c, w, h, t, dt) => {
    calm = quiet();
    if (size !== w) { size = w; fill(); lid = total() >= week.goal.save ? 1 : 0; } if (dt) for (let i = 0; i < 2; i++) settle(rolls, room().w, Math.min(dt, 1 / 40) / 2);
    act += dt; lumi.to(act < 0.12 ? "lumi-act/1" : act < 0.75 ? "lumi-act/2" : act < 2 ? "lumi-act/3" : act < 2.3 ? "lumi-act/4" : "lumi-front/1"); const lx = LUMI[0] * w, ly = LUMI[1] * h, tall = LUMI[2] * h; lumi.draw(c, lx, ly, tall, dt, { stretch: calm ? 1 : 1 + 0.008 * Math.sin(t * 1.5) });
    thump = Math.max(0, thump - dt * 3.2); const sq = calm ? 0 : 0.03 * thump * Math.sin(thump * 14), jw = JAR.w * w * (1 + sq), jh = JAR.h * h * (1 - sq), x = JAR.x * w, foot = JAR.foot * h, top = foot - jh, half = jw / 2, neck = jw * 0.36, tip = jw * 0.075;
    c.save(); c.translate(x + jw * 0.12, foot); c.scale(1, 0.2); glow(c, 0, 0, jw * 0.72, "61,33,13", 0.6); c.restore();
    const side = () => { c.beginPath(); c.moveTo(x - neck, top); c.lineTo(x - neck, top + jh * 0.07); c.bezierCurveTo(x - neck, top + jh * 0.15, x - half, top + jh * 0.13, x - half, top + jh * 0.27); c.lineTo(x - half, foot - tip); c.ellipse(x, foot - tip, half, tip * 1.5, 0, Math.PI, 0, true); c.lineTo(x + half, top + jh * 0.27); c.bezierCurveTo(x + half, top + jh * 0.13, x + neck, top + jh * 0.15, x + neck, top + jh * 0.07); c.lineTo(x + neck, top); };
    side(); c.ellipse(x, top, neck, tip * 0.8, 0, 0, Math.PI, true); c.fillStyle = "#eef7f452"; c.fill(); c.fillStyle = "#c9e2df55"; c.beginPath(); c.ellipse(x, foot - tip, half * 0.93, tip * 1.25, 0, 0, 7); c.fill(); c.strokeStyle = `${INK}88`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, top, neck, tip * 0.8, 0, Math.PI, 0); c.stroke();
    for (const r of rolls) { const [a, b] = r.p; roll(c, x + (a.x + b.x) / 2, foot - tip * 0.9 - (a.y + b.y) / 2, r.r, -Math.atan2(b.y - a.y, b.x - a.x), NOTES[r.v]); }
    // From Lumi's hand, over the rim, into the jar.
    flying.forEach((f) => { f.go = calm ? 1 : f.go + dt / 0.5; const k = Math.min(1, Math.max(0, f.go)), sx = lx + tall * 0.12, sy = ly - tall * 0.44, ex = x + f.dx, ey = top - tip, r = radius(f.v); if (f.go >= 0) roll(c, sx + (ex - sx) * k, sy + (ey - sy) * k - Math.sin(k * Math.PI) * h * 0.07, r, 0.4 + k * 5.4, NOTES[f.v]); if (f.go >= 1) { f.in = true; const n = make(f.v, f.dx, jh * 0.98, 0.6 + Math.random()); if (!calm) n.p.forEach((p) => { p.oy = p.y + 3; }); rolls.push(n); if (calm) for (let i = 0; i < 160; i++) settle(rolls, room().w, 1 / 60); thump = 1; } }); flying = flying.filter((f) => !f.in);
    side(); c.strokeStyle = INK; c.lineWidth = Math.max(1.6, w * 0.0055); c.lineJoin = "round"; c.stroke(); c.lineWidth *= 0.8; c.beginPath(); c.ellipse(x, top, neck, tip * 0.8, 0, 0, Math.PI); c.stroke(); c.beginPath(); c.ellipse(x, top + jh * 0.045, neck * 1.03, tip * 0.8, 0, 0, Math.PI); c.stroke();
    c.strokeStyle = "#ffffffc8"; c.lineCap = "round"; c.lineWidth = jw * 0.028; c.beginPath(); c.moveTo(x - half * 0.86, top + jh * 0.32); c.lineTo(x - half * 0.86, foot - jh * 0.26); c.stroke(); c.lineWidth = jw * 0.016; c.beginPath(); c.moveTo(x - half * 0.72, top + jh * 0.29); c.lineTo(x - half * 0.72, top + jh * 0.5); c.stroke(); c.beginPath(); c.moveTo(x + half * 0.88, foot - jh * 0.4); c.lineTo(x + half * 0.88, foot - jh * 0.18); c.stroke(); c.lineCap = "butt";
    const full = total() >= week.goal.save && !flying.length && act > 1.1; lid = calm ? Number(full) : Math.max(0, Math.min(1, lid + (full ? dt : -dt) * 1.8)); if (lid > 0) { const drop = lid ** 2, cy = top - h * 0.16 * (1 - drop), ch = jh * 0.09; c.globalAlpha = Math.min(1, lid * 3); c.fillStyle = "#c98f52"; c.strokeStyle = INK; c.lineWidth = Math.max(1.6, w * 0.005); c.beginPath(); c.moveTo(x - neck * 0.92, cy + tip * 0.2); c.lineTo(x - neck, cy - ch); c.ellipse(x, cy - ch, neck, tip * 0.8, 0, Math.PI, 0); c.lineTo(x + neck * 0.92, cy + tip * 0.2); c.ellipse(x, cy + tip * 0.2, neck * 0.92, tip * 0.75, 0, 0, Math.PI); c.fill(); c.stroke(); c.fillStyle = "#e2b178"; c.beginPath(); c.ellipse(x, cy - ch, neck, tip * 0.8, 0, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1; }
  });
  return { stop, add(v) { act = 0; flying.push({ v, go: calm ? 1 : -0.35, dx: (Math.random() - 0.5) * room().w * 0.3 }); }, undo() { if (flying.length) flying.pop(); else rolls.pop(); } , refill() { fill(); } };
}
