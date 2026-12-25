// What drifts through an upright place, over its painting (pieces.js): petals, leaves and seeds in the wind, rings and
// light on the water, lanterns that glow, sparks from the forge, a star that falls (owner, 2026-12-25: "more animation
// for the background scene"). Every one is a painted piece from the wide places, made small (tools/life-cut.py).
// Numbers are painting px (1024 x 1536) and seconds. Where a thing is depends only on the clock, so a pause holds it.
import { windAt } from "../places/rig.js";

const names = (kind, ...n) => n.map((i) => `${kind}-${i}`);
const SEEDS = { pieces: names("seed", 1, 2, 3, 5), size: [54, 78] };
// fall: from (where they let go: left, top, right, bottom), ground (the rows they land on), count.
// float: seeds carried across, between two rows. rings, lights: how many at once on the open water, whose spots
// tools/life-cut.py measured (life.json open: x, row, half its width).
const LIFE = {
  market: { fall: { pieces: names("leaf", 2, 3, 5), from: [0, 120, 560, 420], ground: [1120, 1460], size: [36, 52], count: 6 }, lights: 8, glow: /^lamp/ },
  highlands: { float: { ...SEEDS, rows: [420, 1150], count: 5 }, rings: 3, lights: 6 },
  "still-water": { float: { ...SEEDS, rows: [560, 1150], count: 3 }, rings: 5, lights: 14, glow: /^lantern/ },
  commons: { fall: { pieces: names("bract", 1, 2, 3), from: [0, 160, 1000, 380], ground: [1130, 1490], size: [38, 56], count: 10 }, glow: /^lantern/ },
  workshop: { fall: { pieces: names("maple", 1, 2, 3, 4, 5), from: [600, 60, 1024, 340], ground: [1080, 1480], size: [42, 64], count: 8 }, glow: /^lantern/, fire: [437, 922] },
  crossroads: { fall: { pieces: names("violet", 1, 2, 3, 4, 5), from: [0, 120, 640, 400], ground: [1080, 1480], size: [38, 56], count: 9 }, glow: /^lantern/ },
  wildwood: { fall: { pieces: names("leaf", 1, 2, 3, 4, 5), from: [40, 80, 1000, 330], ground: [1130, 1480], size: [40, 60], count: 8 }, rings: 3, lights: 6 },
  lookout: { float: { ...SEEDS, rows: [600, 1200], count: 3 }, shoot: { from: [260, 90, 760, 300], every: 8 } }
};

const hash = (n) => { const x = Math.sin(n * 91.7 + 4.3) * 24634.6345; return x - Math.floor(x); };
const mix = (a, b, m) => a + (b - a) * m;
const ease = (v) => Math.max(0, Math.min(1, v));

let sheet = null;   // asked for once, by the first place that comes into sight
const loadSheet = () => (sheet ??= Promise.all([
  fetch(new URL("./kit/life.json", import.meta.url)).then((r) => { if (!r.ok) throw new Error(`${r.url}: ${r.status}`); return r.json(); }),
  new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error("life.webp did not load")); im.src = new URL("./kit/life.webp", import.meta.url).href; })
]).catch((e) => { sheet = null; throw e; }));

// Gives { sky, water, front }, each (ctx, seconds) => void, drawn on a canvas set to painting px.
export async function createLife(kit, rig) {
  const life = LIFE[kit], [{ at, open }, image] = await loadSheet(), spots = open[kit] ?? [], wide = spots.filter(([, , half]) => half > spots[0][2] * 0.4);
  function put(ctx, name, x, y, wide, { turn = 0, flat = 1, alpha = 1 } = {}) {
    const [sx, sy, w, h] = at[name], tall = (wide * h) / w;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y); ctx.rotate(turn); ctx.scale(1, flat);
    ctx.drawImage(image, sx, sy, w, h, -wide / 2, -tall / 2, wide, tall);
    ctx.restore();
  }
  // A petal lets go, is carried a little downwind as it rocks and turns over, lies where it lands and fades.
  function fall(ctx, s, { pieces, from: [l, t, r, b], ground, size, count }) {
    for (let i = 0; i < count; i++) {
      const pace = mix(80, 125, hash(i + 1)), life = (ground[1] - t) / pace + 4, turn = s / life + hash(i + 9), n = Math.floor(turn) * 37 + i;
      const now = (turn % 1) * life, x0 = mix(l, r, hash(n + 3)), y0 = mix(t, b, hash(n + 5)), low = mix(ground[0], ground[1], hash(n + 7));
      const drop = (low - y0) / pace, m = Math.min(now, drop), own = 6.3 * hash(n + 11), rock = m * 1.7 + own;
      const alpha = ease(now / 0.5) * ease((drop + 3 - now) / 1.4);
      if (alpha > 0) put(ctx, pieces[n % pieces.length], x0 + 26 * m + 34 * Math.sin(rock), y0 + pace * m, mix(size[0], size[1], hash(n + 13)), { turn: 0.7 * Math.cos(rock) + own, flat: now < drop ? 0.35 + 0.65 * Math.abs(Math.cos(m * 1.1 + own)) : 0.5, alpha });
    }
  }
  function float(ctx, s, { pieces, rows, size, count }) {
    for (let i = 0; i < count; i++) {
      const span = 30 + 9 * hash(i + 2), turn = s / span + i / count, n = Math.floor(turn) * 17 + i, m = turn % 1, x = -80 + 1184 * m, own = 6.3 * hash(n + 4);
      const y = mix(rows[0], rows[1], hash(n + 6)) + 60 * Math.sin(s * 0.42 + own) - 46 * windAt(x, s) - 60 * m;
      put(ctx, pieces[n % pieces.length], x + 18 * Math.sin(s * 0.8 + own), y, mix(size[0], size[1], hash(n + 8)), { turn: 0.32 * Math.sin(s * 0.7 + own) + 0.15 });
    }
  }
  const lamps = life?.glow ? rig.pieces.filter((p) => p.kind === "lamp" && life.glow.test(p.name)) : [];
  return {
    // A star that falls, now and then: a thin line with a bright head.
    sky(ctx, s) {
      if (!life?.shoot) return;
      const { from: [l, t, r, b], every } = life.shoot, n = Math.floor(s / every), m = ((s / every) % 1) * every / 1.1;
      if (m >= 1) return;
      const x = mix(l, r, hash(n + 1)) + 330 * m, y = mix(t, b, hash(n + 2)) + 120 * m, line = ctx.createLinearGradient(x - 150, y - 55, x, y);
      line.addColorStop(0, "#fff0"); line.addColorStop(1, "#fff8dc");
      ctx.save();
      ctx.globalAlpha = Math.sin(Math.PI * m); ctx.strokeStyle = line; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x - 150, y - 55); ctx.lineTo(x, y); ctx.stroke();
      ctx.restore();
    },
    // Rings that open and fade, and strokes of light that come and go, each time at another spot of the open water.
    water(ctx, s) {
      if (!spots.length) return;
      for (let i = 0; i < (life.lights ?? 0); i++) {
        const turn = s / (3.2 + 3 * hash(i)) + hash(i + 7), n = Math.floor(turn) * 23 + i, m = turn % 1, [x, y, half] = spots[Math.floor(spots.length * hash(n + 1))];
        put(ctx, `light-${[1, 3, 4, 5, 6][n % 5]}`, x + half * 0.3 * (m - 0.5), y, half * 1.5, { alpha: 0.85 * Math.sin(Math.PI * m) });
      }
      for (let i = 0; i < (life.rings ?? 0); i++) {
        const turn = s / (6 + 2 * hash(i + 2)) + i / life.rings, [x, y, half] = wide[Math.floor(wide.length * hash(Math.floor(turn) * 31 + i + 5))];
        for (const late of [0, 0.22]) {   // two, one inside the other
          const m = ((turn % 1) - late) / (1 - 0.22);
          if (m > 0 && m < 1) put(ctx, `ring-${m < 0.3 ? 1 : m < 0.6 ? 2 : 3}`, x, y, 2 * half * (0.15 + 0.85 * m), { alpha: ease(m / 0.1) * ease((1 - m) / 0.6) });
        }
      }
    },
    front(ctx, s) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      lamps.forEach((p, i) => put(ctx, "glow", p.at[0] + p.cut[2] / 2, p.at[1] + p.cut[3] * 0.66, 2.6 * p.cut[2], { alpha: 0.62 + 0.3 * Math.sin(s * (1.5 + 0.2 * i) + 2 * i) }));
      ctx.restore();
      if (life?.fire) {
        const [x, y] = life.fire;
        ctx.save();
        ctx.globalCompositeOperation = "soft-light";
        put(ctx, "forge", x, y - 20, 300, { alpha: 0.4 + 0.25 * Math.sin(s * 5.1) * Math.sin(s * 2.3) });
        ctx.restore();
        for (let i = 0; i < 9; i++) {   // each thrown up from the coals, drifting as it cools
          const turn = s / (1.5 + hash(i)) + hash(i + 3), n = Math.floor(turn) * 13 + i, m = turn % 1;
          put(ctx, `spark-${1 + (n % 4)}`, x + 70 * (hash(n) - 0.5) + 50 * m * (hash(n + 1) - 0.3), y - 190 * m * (0.6 + 0.6 * hash(n + 2)), 17 * (1 - 0.5 * m), { turn: -1.2 + hash(n + 4), alpha: 1 - m });
        }
      }
      if (life?.fall) fall(ctx, s, life.fall);
      if (life?.float) float(ctx, s, life.float);
    }
  };
}
