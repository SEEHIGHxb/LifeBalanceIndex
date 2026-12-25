// The Highlands: Kao walks up the path as far as you moved this week, seen from behind, and turns round to wait for you. Five way-marks
// stand in the grass beside the path, a fifth of the week each. Kao's walk, the way-marks and the pennants are Codex's (brief 62).
import { PIECES } from "./art/pieces.js";
import { actor, glow, load, piece, put, ready, stage } from "./draw.js";
const PATH = [[0.47, 0.955], [0.44, 0.89], [0.43, 0.827], [0.39, 0.778], [0.39, 0.745], [0.43, 0.715], [0.5, 0.685], [0.525, 0.664], [0.49, 0.645], [0.455, 0.627]];
const MARKS = [[0.8, 0.808], [0.115, 0.752], [0.67, 0.72], [0.235, 0.712], [0.592, 0.628]];   // in the grass, clear of the edge stones
export const onPath = (m) => { const f = Math.max(0, Math.min(1, m)) * (PATH.length - 1), i = Math.min(PATH.length - 2, Math.floor(f)), k = f - i; return [0, 1].map((n) => PATH[i][n] + (PATH[i + 1][n] - PATH[i][n]) * k); };
const tallAt = (y) => 0.115 + (y - 0.627) * 0.86;   // Kao's height as a share of the picture: 0.115 under the arch, 0.4 at our feet
export const nearest = (u, v) => { let best = 0, d = 9; for (let m = 0; m <= 1; m += 0.0125) { const [a, b] = onPath(m), s = Math.hypot((a - u) * 0.4, b - v); if (s < d) { d = s; best = m; } } return best; };

const LOOP = [1, 2, 6, 4, 5, 3];   // the six drawings in the order the feet really go: right foot back, up, through, then the left
const STAND = [[0.16, "kao-rest/1"], [0.42, "kao-rest/2"]], CHEER = [...STAND, [1.35, "kao-rest/3"], [3.3, "kao-rest/4"]], AGAIN = 9;   // until when, in seconds, which pose
const WAVE = [1, 2, 3, 2];

// A pile of stones by the path, and the pennant that goes up behind it when Kao passes.
function mark(c, i, x, y, s, up, t) {
  c.save(); c.translate(x, y - s * 0.04); c.scale(1, 0.3); glow(c, 0, 0, s * 0.66, "12,40,40", 0.55); c.restore();
  const stones = piece(`cairn-${i + 1}`), wide = s * (PIECES.cairn[i][0] / 228), high = wide * (PIECES.cairn[i][1] / PIECES.cairn[i][0]);
  if (up > 0) {
    const [fw, fh] = PIECES.flag, tall = s * 1.3, w = (tall * fw) / fh, im = piece(`flag-${WAVE[Math.floor(t * 4.5 + i) % 4]}`), foot = y - high * 0.45;
    if (ready(im)) { c.save(); c.beginPath(); c.rect(x - w * 2, y - tall * 3, w * 4, tall * 3 - high * 0.5); c.clip(); c.drawImage(im, x - w * 0.045, foot - tall * up, w, tall); c.restore(); }
  }
  put(c, stones, x, y, wide);
}

// at() gives how far along the week is, 0 to 1 (already saved plus what the person is adding).
export function walk(canvas, quiet, at) {
  let calm = quiet();
  load("kao-walk", "kao-rest", "kao-front"); for (let i = 1; i <= 5; i++) piece(`cairn-${i}`); for (const n of [1, 2, 3]) piece(`flag-${n}`); const kao = actor("kao-rest/5"), ups = MARKS.map((_, i) => (at() >= (i + 1) / 5 - 0.001 ? 1 : 0)), flowers = []; let shown = at(), step = 0, waited = 0, cheered = shown >= 1;
  // In a window too short for the whole path the view follows Kao (--foot, scene.css), but never under the reader's finger.
  const scene = canvas.closest(".scene"), foot = Number(scene.style.getPropertyValue("--foot")) || 0.9; let held = false;
  const hold = (on) => () => { held = on; }; canvas.addEventListener("pointerdown", hold(true)); for (const up of ["pointerup", "pointercancel"]) canvas.addEventListener(up, hold(false));
  const follow = (y, h) => { if (!held) scene.style.setProperty("--foot", Math.min(foot, y - tallAt(y) + (0.73 * scene.clientHeight) / h).toFixed(3)); };
  const stop = stage(canvas, (c, w, h, t, dt) => {
    calm = quiet();
    const goal = Math.min(1, at()), gap = goal - shown, going = Math.abs(gap) > 0.002 && !calm; if (!going) shown = goal; else shown += Math.sign(gap) * Math.min(Math.abs(gap), dt * Math.max(0.1, Math.min(0.34, Math.abs(gap) * 1.1)));
    const [x, y] = onPath(shown), tall = tallAt(y) * h; follow(y, h); waited = going ? 0 : waited + dt;
    const pose = (list, last) => (list.find(([until]) => waited < until) ?? [0, last])[1];
    if (going) { step += dt * 9; const n = Math.floor(step); kao.to(gap > 0 ? `kao-walk/${LOOP[n % 6]}` : `kao-front/${[2, 1, 3, 1][Math.floor(step * 0.7) % 4]}`, false); }
    else if (shown >= 0.999) {
      const late = waited > 3.3 ? (waited - 3.3) % AGAIN : 0; kao.to(calm ? "kao-rest/4" : late > AGAIN - 1.5 ? "kao-rest/4" : pose(CHEER, "kao-rest/5"));
      if (!cheered && waited > 1.35) { cheered = true; if (!calm) for (let i = 0; i < 26; i++) flowers.push({ x: x * w + (i % 2 ? 1 : -1) * w * (0.05 + 0.15 * Math.random()), y: y * h - h * 0.2 * Math.random() - h * 0.08, v: 12 + 22 * Math.random(), r: 1.6 + 2.2 * Math.random(), a: Math.random() * 6 }); }
    } else { kao.to(calm ? "kao-rest/5" : pose(STAND, "kao-rest/5")); cheered = false; }
    const things = MARKS.map(([u, v], i) => ({ y: v, draw() { const on = shown >= (i + 1) / 5 - 0.004; ups[i] = calm ? Number(on) : Math.max(0, Math.min(1, ups[i] + (on ? dt : -dt) * 3)); const k = ups[i]; mark(c, i, u * w, v * h, tallAt(v) * h * 0.36, k + 0.12 * Math.sin(k * Math.PI), calm ? 0 : t); } }));
    things.push({ y, draw() { const bob = going ? [0, -0.006, 0.014][Math.floor(step) % 3] * tall : 0; kao.draw(c, x * w, y * h - bob, tall, dt, { stretch: going || calm ? 1 : 1 + 0.008 * Math.sin(t * 1.6), lean: going ? 0.02 * Math.sin((step * Math.PI) / 3) : 0 }); } });
    things.sort((a, b) => a.y - b.y).forEach((o) => o.draw());
    flowers.forEach((f) => { f.y += f.v * dt; f.x += Math.sin(t * 1.4 + f.a) * 14 * dt; f.a += dt; c.fillStyle = "#fffdf2"; for (let k = 0; k < 5; k++) { const a = f.a + (k * 6.28) / 5; c.beginPath(); c.arc(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r, f.r * 0.8, 0, 7); c.fill(); } c.fillStyle = "#ffcf4d"; c.beginPath(); c.arc(f.x, f.y, f.r * 0.6, 0, 7); c.fill(); }); while (flowers.length && flowers[0].y > h) flowers.shift();
  });
  return { stop };
}
