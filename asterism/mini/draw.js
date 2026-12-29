// What the mini apps share for drawing: their painted pieces and poses (brief 62, tools/mini-cut.py), the places' own poses,
// soft light, and a canvas laid over the scene.
import { PIECES as CUT } from "./art/pieces.js";
import { AUN_SET } from "./art/table.js";
const PIECES = { ...CUT, "aun-set": AUN_SET };
const P = new URL("../places/puppets/", import.meta.url).href, ART = new URL("art/", import.meta.url).href;
// The places' poses. name: [folder, how many, foot x, foot y, top of the head], measured in each folder's pose.json.
const SETS = { "kao-front": ["physical/poses/front", 3, 153.5, 672, 16], "nim-act": ["nim/poses/act", 4, 177, 692, 19], "lumi-front": ["lumi/poses/front", 3, 160.5, 637, 16],
  "aun-act": ["relationships/poses/act", 4, 193, 708, 17] };
const kept = new Map();
export const picture = (src) => { if (!kept.has(src)) { const im = new Image(); im.src = src; im.decode?.().catch(() => {}); kept.set(src, im); } return kept.get(src); };
export const ready = (im) => im.complete && im.naturalWidth > 0;
export const piece = (name) => picture(`${ART}${name}.webp`);
const poseOf = (key) => {
  const [set, n] = key.split("/"), own = PIECES[set];
  if (own) { const im = piece(`${set}-${n}`), h = im.naturalHeight; return { im, fx: im.naturalWidth / 2, fy: own.foot[n - 1] * h, top: own.top * h, hold: own.held?.[n - 1] }; }
  const [folder, , fx, fy, top] = SETS[set]; return { im: picture(`${P}${folder}/${n}.webp`), fx, fy, top };
};
export const load = (...sets) => sets.forEach((set) => { for (let n = 1; n <= (PIECES[set]?.n ?? SETS[set][1]); n++) poseOf(`${set}/${n}`); });
// A piece drawn wide units across, its middle at x and its foot at y.
export const put = (c, im, x, y, wide, more = 1) => { if (!ready(im)) return 0; const tall = (wide * im.naturalHeight) / im.naturalWidth; if (more > 0) { const a = c.globalAlpha; c.globalAlpha = a * Math.min(1, more); c.drawImage(im, x - wide / 2, y - tall, wide, tall); c.globalAlpha = a; } return tall; };

export const glow = (c, x, y, r, col, a) => { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

// A keeper on the canvas: one painted pose at a time, each melting into the next in a tenth of a second. held: the picture that lies
// behind the pose where its hands were left open for it.
export function actor(first) {
  let now = first, was = null, since = 1;
  return {
    to(key, melt = true) { if (key !== now) { was = melt ? now : null; now = key; since = 0; } },
    get pose() { return now; },
    draw(c, x, y, tall, dt, { stretch = 1, lean = 0, held = null } = {}) {
      since += dt; const k = Math.min(1, since / 0.1);
      c.save(); c.translate(x, y); c.scale(1, 0.24); glow(c, 0, 0, tall * 0.2, "26,20,32", 0.55); c.restore();
      for (const [key, a] of [[was, k < 0.6 ? 1 : (1 - k) / 0.4], [now, was ? Math.min(1, k * 1.7) : 1]]) { if (!key || a <= 0) continue; const p = poseOf(key); if (!ready(p.im)) continue; const s = tall / (p.fy - p.top); c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(lean); c.scale(s, s * stretch); if (held && p.hold && ready(held)) { const [u, v, wide, high] = p.hold.map((q) => q * (p.fy - p.top)); c.drawImage(held, u - wide / 2, -v - high, wide, high); } c.drawImage(p.im, -p.fx, -p.fy); c.restore(); }
    }
  };
}

// paint(ctx, w, h, seconds, dt) runs until the returned stop() is called.
export function stage(canvas, paint) {
  const c = canvas.getContext("2d"); let last = 0, t = 0, id;
  const tick = (now) => {
    id = requestAnimationFrame(tick); const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
    const D = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * D) || canvas.height !== Math.round(h * D)) { canvas.width = Math.round(w * D); canvas.height = Math.round(h * D); }
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, w, h); c.imageSmoothingQuality = "high"; paint(c, w, h, t, dt);
  };
  id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
}
