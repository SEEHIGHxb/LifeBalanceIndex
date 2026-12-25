// The Highlands: Kao walks up the path as far as you moved this week, seen from behind, and turns round to wait for you. Five way-marks
// stand in the grass beside the path, a fifth of the week each. The way-marks are stand-ins until Codex's (brief 62).
import { actor, glow, load, stage } from "./draw.js";
const PATH = [[0.47, 0.955], [0.44, 0.89], [0.43, 0.827], [0.39, 0.778], [0.39, 0.745], [0.43, 0.715], [0.5, 0.685], [0.525, 0.664], [0.49, 0.645], [0.455, 0.627]];
const MARKS = [[0.8, 0.808], [0.115, 0.752], [0.67, 0.72], [0.3, 0.676], [0.592, 0.628]];   // in the grass, clear of the edge stones
export const onPath = (m) => { const f = Math.max(0, Math.min(1, m)) * (PATH.length - 1), i = Math.min(PATH.length - 2, Math.floor(f)), k = f - i; return [0, 1].map((n) => PATH[i][n] + (PATH[i + 1][n] - PATH[i][n]) * k); };
const tallAt = (y) => 0.115 + (y - 0.627) * 0.86;   // Kao's height as a share of the picture: 0.115 under the arch, 0.4 at our feet
export const nearest = (u, v) => { let best = 0, d = 9; for (let m = 0; m <= 1; m += 0.0125) { const [a, b] = onPath(m), s = Math.hypot((a - u) * 0.4, b - v); if (s < d) { d = s; best = m; } } return best; };

function mark(c, x, y, s, up, t) {   // a small pile of flat stones, and a pennant that goes up when Kao passes
  c.save(); c.translate(x, y); c.lineJoin = "round"; c.strokeStyle = "#1d2f3a"; c.lineWidth = Math.max(1, s * 0.035); c.save(); c.scale(1, 0.3); glow(c, 0, 0, s * 0.62, "12,40,40", 0.5); c.restore();
  if (up > 0) { const top = -s * (0.6 + 0.75 * up); c.beginPath(); c.moveTo(0, -s * 0.5); c.lineTo(0, top); c.stroke(); c.fillStyle = "#ffd34d"; c.beginPath(); c.moveTo(0, top); for (let k = 0; k <= 6; k++) c.lineTo((k / 6) * s * 0.72 * up, top + s * 0.05 * Math.sin(t * 5 - k) * (k / 6) + s * 0.17 * (k / 6)); c.lineTo(0, top + s * 0.36); c.closePath(); c.fill(); c.stroke(); }
  for (const [px, py, rx, ry, col] of [[0, -0.1, 0.4, 0.15, "#77858f"], [0.03, -0.3, 0.3, 0.13, "#93a0a8"], [-0.03, -0.47, 0.2, 0.1, "#b4bfc4"]]) { c.fillStyle = col; c.beginPath(); c.ellipse(px * s, py * s, rx * s, ry * s, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#ffffff55"; c.beginPath(); c.ellipse(px * s - rx * s * 0.2, py * s - ry * s * 0.45, rx * s * 0.5, ry * s * 0.3, 0, 0, 7); c.fill(); }
  c.restore();
}

// at() gives how far along the week is, 0 to 1 (already saved plus what the person is adding).
export function walk(canvas, quiet, at) {
  let calm = quiet();
  load("kao-back", "kao-act", "kao-front"); const kao = actor("kao-front/1"), ups = MARKS.map((_, i) => (at() >= (i + 1) / 5 - 0.001 ? 1 : 0)), flowers = []; let shown = at(), step = 0, waited = 0, cheered = shown >= 1;
  // In a window too short for the whole path the view follows Kao (--foot, scene.css), but never under the reader's finger.
  const scene = canvas.closest(".scene"), foot = Number(scene.style.getPropertyValue("--foot")) || 0.9; let held = false;
  const hold = (on) => () => { held = on; }; canvas.addEventListener("pointerdown", hold(true)); for (const up of ["pointerup", "pointercancel"]) canvas.addEventListener(up, hold(false));
  const follow = (y, h) => { if (!held) scene.style.setProperty("--foot", Math.min(foot, y - tallAt(y) + (0.73 * scene.clientHeight) / h).toFixed(3)); };
  const stop = stage(canvas, (c, w, h, t, dt) => {
    calm = quiet();
    const goal = Math.min(1, at()), gap = goal - shown, going = Math.abs(gap) > 0.002 && !calm; if (calm) shown = goal; else if (going) shown += Math.sign(gap) * Math.min(Math.abs(gap), dt * Math.max(0.1, Math.min(0.34, Math.abs(gap) * 1.1)));
    const [x, y] = onPath(shown), tall = tallAt(y) * h; follow(y, h); waited = going ? 0 : waited + dt;
    if (going) { step += dt * 6.4; const n = [2, 1, 3, 1][Math.floor(step) % 4]; kao.to(`${gap > 0 ? "kao-back" : "kao-front"}/${n}`, false); }
    else if (shown >= 0.999) { const k = (waited % 7.2); kao.to(waited < 0.25 ? "kao-back/1" : k < 0.7 ? "kao-act/1" : k < 2.6 ? "kao-act/2" : k < 4.4 ? "kao-act/3" : "kao-act/4"); if (!cheered) { cheered = true; if (!calm) for (let i = 0; i < 26; i++) flowers.push({ x: x * w + (i % 2 ? 1 : -1) * w * (0.05 + 0.15 * Math.random()), y: y * h - h * 0.2 * Math.random() - h * 0.08, v: 12 + 22 * Math.random(), r: 1.6 + 2.2 * Math.random(), a: Math.random() * 6 }); } }
    else { kao.to(waited < 0.22 ? "kao-back/1" : waited > 0.22 && waited < 0.5 ? "kao-front/1" : "kao-act/4"); cheered = false; }
    const things = MARKS.map(([u, v], i) => ({ y: v, draw() { const on = shown >= (i + 1) / 5 - 0.004; ups[i] = calm ? Number(on) : Math.max(0, Math.min(1, ups[i] + (on ? dt : -dt) * 3)); const k = ups[i]; mark(c, u * w, v * h, tallAt(v) * h * 0.36, k + 0.25 * Math.sin(k * Math.PI), calm ? 0 : t + i); } }));
    things.push({ y, draw() { const bob = going ? Math.abs(Math.sin((step * Math.PI) / 2)) * tall * 0.018 : 0; kao.draw(c, x * w, y * h - bob, tall, dt, { stretch: going || calm ? 1 : 1 + 0.008 * Math.sin(t * 1.6), lean: going ? 0.018 * Math.sin((step * Math.PI) / 2) : 0 }); } });
    things.sort((a, b) => a.y - b.y).forEach((o) => o.draw());
    flowers.forEach((f) => { f.y += f.v * dt; f.x += Math.sin(t * 1.4 + f.a) * 14 * dt; f.a += dt; c.fillStyle = "#fffdf2"; for (let k = 0; k < 5; k++) { const a = f.a + (k * 6.28) / 5; c.beginPath(); c.arc(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r, f.r * 0.8, 0, 7); c.fill(); } c.fillStyle = "#ffcf4d"; c.beginPath(); c.arc(f.x, f.y, f.r * 0.6, 0, 7); c.fill(); }); while (flowers.length && flowers[0].y > h) flowers.shift();
  });
  return { stop };
}
