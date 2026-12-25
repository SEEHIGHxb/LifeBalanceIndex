// What the three mini apps share for drawing: the painted poses we already own, soft light, and a canvas laid over the scene.
const P = new URL("../places/puppets/", import.meta.url).href;
// name: [folder, how many, foot x, foot y, top of the head], measured in each folder's pose.json.
const SETS = { "kao-back": ["physical/poses/back", 3, 149, 672, 16], "kao-act": ["physical/poses/act", 4, 189, 776, 88], "kao-front": ["physical/poses/front", 3, 153.5, 672, 16], "nim-act": ["nim/poses/act", 4, 177, 692, 19], "lumi-act": ["lumi/poses/act", 4, 178, 692, 16], "lumi-front": ["lumi/poses/front", 3, 160.5, 637, 16] };
const kept = new Map();
export const picture = (src) => { if (!kept.has(src)) { const im = new Image(); im.src = src; im.decode?.().catch(() => {}); kept.set(src, im); } return kept.get(src); };
export const ready = (im) => im.complete && im.naturalWidth > 0;
const poseOf = (key) => { const [set, n] = key.split("/"), [folder, , fx, fy, top] = SETS[set]; return { im: picture(`${P}${folder}/${n}.webp`), fx, fy, top }; };
export const load = (...sets) => sets.forEach((set) => { for (let n = 1; n <= SETS[set][1]; n++) poseOf(`${set}/${n}`); });

export const glow = (c, x, y, r, col, a) => { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

// A keeper on the canvas: one painted pose at a time, each melting into the next in a tenth of a second.
export function actor(first) {
  let now = first, was = null, since = 1;
  return {
    to(key, melt = true) { if (key !== now) { was = melt ? now : null; now = key; since = 0; } },
    get pose() { return now; },
    draw(c, x, y, tall, dt, { stretch = 1, lean = 0 } = {}) {
      since += dt; const k = Math.min(1, since / 0.1);
      c.save(); c.translate(x, y); c.scale(1, 0.24); glow(c, 0, 0, tall * 0.2, "26,20,32", 0.55); c.restore();
      for (const [key, a] of [[was, k < 0.6 ? 1 : (1 - k) / 0.4], [now, was ? Math.min(1, k * 1.7) : 1]]) { if (!key || a <= 0) continue; const p = poseOf(key); if (!ready(p.im)) continue; const s = tall / (p.fy - p.top); c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(lean); c.scale(s, s * stretch); c.drawImage(p.im, -p.fx, -p.fy); c.restore(); }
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
