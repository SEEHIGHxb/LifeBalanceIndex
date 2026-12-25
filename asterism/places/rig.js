// Things made of separate painted pieces, moved by one wind (owner, 2026-12-23: a tree must not sway "like some kind
// of liquid"; each leaf has its own angle and weight). A rig is a sheet of cut pieces (atlas.webp) and rig.json: for
// each piece where it sits, the point it hangs or grows from (pivot), its kind, its size, and the piece it hangs on.
// Every piece turns stiffly about its own pivot and is never bent. Each is a small weight on a spring: a gust crosses
// the scene, reaches one piece after another, pushes a broad light spray far and fast and a heavy lemon little and
// late, and each swings back at its own pace.

// By kind. pace: swings a second for a middle-sized piece; push: how far a full gust turns it (degrees); damp: how
// soon it comes to rest; flutter: a leaf's own small quick shake while the wind blows; lift: how much it rides up.
const KINDS = {
  spray: { pace: 0.62, push: 4.2, damp: 0.34, flutter: 0.75 },
  fruit: { pace: 0.95, push: 6.5, damp: 0.12, flutter: 0 },
  blade: { pace: 0.8, push: 8, damp: 0.3, flutter: 0.9 },
  bloom: { pace: 0.55, push: 6, damp: 0.2, flutter: 0.5 },
  pad: { pace: 0.42, push: 2.2, damp: 0.3, flutter: 0.3 },       // a pine's stiff needles
  lamp: { pace: 0.42, push: 3.4, damp: 0.05, flutter: 0 },      // iron on a hook: slow, and long in coming to rest
  bell: { pace: 0.8, push: 7, damp: 0.07, flutter: 0 },
  pan: { pace: 0.6, push: 3.2, damp: 0.08, flutter: 0 },
  flap: { pace: 1.15, push: 15, damp: 0.24, flutter: 1.6 },     // the hanging edge of an awning: per cent shorter, not degrees
  cloth: { pace: 0.5, push: 5.5, damp: 0.24, flutter: 0.5 },     // held along its top
  root: { pace: 0.5, push: 2.6, damp: 0.1, flutter: 0.1 },
  sail: { pace: 0.3, push: 22, damp: 0.3, flutter: 0.4 },       // per cent narrower, not degrees
  steam: { pace: 0.5, push: 12, damp: 0.5, flutter: 0 },
  still: null
};
const MIDDLE = 2600;        // px of a middle-sized piece: a bigger one swings slower
const GUST_SPEED = 0.16;    // scene px a millisecond the wind travels
const STEP = 1 / 60;        // seconds a spring is worked out for

const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// The wind at a point (scene px) and time (seconds): a light breeze from the left, with gusts every few seconds that
// pass across from left to right. About 0.2 between gusts, up to 1 in one.
export function windAt(x, seconds) {
  const s = seconds - x / (GUST_SPEED * 1000);
  const swell = 0.5 + 0.5 * Math.sin(s * 0.71 + 1.3 * Math.sin(s * 0.23));
  const gust = Math.max(0, Math.sin(s * 0.47) + 0.45 * Math.sin(s * 1.13 + 0.8)) / 1.45;
  return 0.12 + 0.2 * swell + 0.68 * gust * gust;
}

// The springs of a rig's pieces. at(piece): the scene x its wind is read at. Gives { step(seconds), turn: degrees by
// index }; the clock can stop and start again: a long gap is skipped, not caught up with. force: how much harder this wind
// blows (the upright places are seen small, upright/pieces.js).
export function createSprings(pieces, at, force = 1) {
  const parts = pieces.map((p, i) => {
    const kind = KINDS[p.kind];
    if (!kind) return null;
    const heavy = Math.sqrt(Math.max(200, p.area) / MIDDLE);
    // Which way it turns: a spray to the right of its pivot dips as the wind lifts one to the left.
    const side = p.lean ?? (p.kind === "spray" || p.kind === "pad" ? 0.55 + 0.45 * hash(i + 3) : 1);
    return { p, x: at(p), side, w: 2 * Math.PI * (kind.pace * (0.8 + 0.4 * hash(i))) / heavy ** 0.45, push: force * kind.push * (0.75 + 0.5 * hash(i + 50)) / heavy ** 0.35,
      damp: kind.damp, flutter: force * kind.flutter, own: 5 + 4 * hash(i + 90), phase: 6.3 * hash(i + 20), a: 0, v: 0 };
  });
  const turn = new Float32Array(pieces.length);
  let last = null;
  return {
    turn,
    step(seconds) {
      const gap = last === null ? 0 : seconds - last;
      last = seconds;
      if (gap <= 0) return;
      const steps = Math.min(6, Math.max(1, Math.round(gap / STEP))), dt = Math.min(gap, 0.1) / steps;
      parts.forEach((q, i) => {
        if (!q) return;
        for (let k = 1; k <= steps; k++) {
          const wind = windAt(q.x, seconds - gap + (gap * k) / steps);
          q.v += (q.w * q.w * (q.push * q.side * wind - q.a) - 2 * q.damp * q.w * q.v) * dt;
          q.a += q.v * dt;
        }
        turn[i] = q.a + q.flutter * windAt(q.x, seconds) * Math.sin(seconds * q.own + q.phase);
      });
    }
  };
}

export async function loadRig(base) {
  const [rig, sheet] = await Promise.all([
    fetch(new URL("rig.json", base)).then((r) => { if (!r.ok) throw new Error(`${r.url}: ${r.status}`); return r.json(); }),
    new Promise((ok, no) => { const image = new Image(); image.onload = () => ok(image); image.onerror = () => no(new Error(`${base}atlas.webp did not load`)); image.src = new URL("atlas.webp", base); })
  ]);
  return { ...rig, sheet };
}

// A rig drawn on a canvas as big as its thing. x: the scene x of its left edge; scale: scene px a rig px; only: which of
// its pieces. A fruit goes where its spray goes and swings from there; an awning's edge hangs from a slanting line
// (slope) and is pushed in and out, which seen from the front makes it shorter and longer. side: how far the view has
// drifted (rig px): each piece slides by its own nearness (near). painters: how a kind is drawn that does not just turn
// (upright/living.js), by its name.
export function createRig(rig, { x = 0, scale = 1, only = () => true, painters = {}, force = 1 } = {}) {
  const { sheet, size: [W, H] } = rig, pieces = rig.pieces.filter(only);
  const springs = createSprings(pieces, (p) => x + p.pivot[0] * scale, force);
  const holder = pieces.map((p) => (p.on ? pieces.findIndex((q) => q.name === p.on) : -1));
  const rad = Math.PI / 180;
  function about(ctx, i) {
    const [px, py] = pieces[i].pivot;
    ctx.translate(px, py);
    ctx.rotate(springs.turn[i] * rad);
    ctx.translate(-px, -py);
  }
  return {
    size: [W, H],
    turns: () => Array.from(springs.turn),
    draw(ctx, seconds, { side = 0, shift = null, keep = false } = {}) {
      springs.step(seconds);
      const kx = ctx.canvas.width / W, ky = keep ? kx : ctx.canvas.height / H;   // keep: over what is drawn there already
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (!keep) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      pieces.forEach((p, i) => {
        const [cx, cy, w, h] = p.cut;
        ctx.setTransform(kx, 0, 0, ky, side * (p.near ?? 0) * kx, 0);
        shift?.(ctx, p);
        if (holder[i] >= 0) about(ctx, holder[i]);
        if (painters[p.kind]) { painters[p.kind](ctx, p, sheet, springs.turn[i], seconds); return; }
        if (p.kind === "flap") {
          const short = 1 - springs.turn[i] / 100;
          ctx.transform(1, (1 - short) * p.slope, 0, short, 0, (1 - short) * (p.pivot[1] - p.slope * p.pivot[0]));
        } else if (KINDS[p.kind]) about(ctx, i);
        ctx.drawImage(sheet, cx, cy, w, h, p.at[0], p.at[1], w, h);
      });
    }
  };
}
