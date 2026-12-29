// The Commons: the long table. Aun sets one bowl for each person you spent time with; when the goal is reached the lanterns light
// up and Aun drinks with you. Table, bowls, steam, ground and Aun's hands are Codex's (brief 66), cut by tools/table-cut.py.
import { AUN_SET, TABLE } from "./art/table.js";
import { actor, glow, load, piece, put, ready, stage } from "./draw.js";
export const KINDS = ["family", "friend", "work", "other"];
// Where a bowl stands on the table's picture, and how wide, in its px: the near seats fill first. After that they stack.
const SEATS = [[718, 420, 128], [1130, 406, 122], [573, 376, 124], [900, 434, 128], [430, 328, 118], [980, 350, 112], [290, 284, 112], [490, 262, 104], [196, 252, 104]];
const MOST = SEATS.length * 2, LAY = 0.5, WAIT = 0.62;            // bowls drawn at most; seconds a bowl flies, and before it leaves Aun's hands
const AUN = [0.795, 0.793, 0.324], HAND = AUN_SET.held[2];         // shares of the picture; the bowl as Aun lets go of it, in shares of their height
const LAMPS = [[359, 460], [479, 527], [628, 462], [809, 522]].map(([x, y]) => [x / 1024, y / 1536]);

export function table(canvas, quiet, week) {
  let calm = quiet(), act = 9, joy = week.bowls.length >= week.goal.table ? 1 : 0, set = week.bowls.map((kind) => ({ kind, go: 9 }));
  load("aun-set", "aun-act"); const board = piece("table"), floor = piece("table-ground"), bowls = Object.fromEntries(KINDS.map((k) => [k, piece(`bowl-${k}`)])), steams = [1, 2, 3].map((n) => piece(`steam-${n}`)), aun = actor("aun-set/5");
  const stop = stage(canvas, (c, w, h, t, dt) => {
    calm = quiet(); const x0 = TABLE.at[0] * w, y0 = TABLE.at[1] * h, wide = TABLE.size[0] * w, s = wide / TABLE.box[0], tall = TABLE.box[1] * s;
    const full = set.length >= week.goal.table && set.every((b) => b.go >= WAIT + LAY); joy = calm ? Number(full) : Math.max(0, Math.min(1, joy + (full ? dt : -dt) * 1.4)); act += dt;
    if (ready(floor)) c.drawImage(floor, 0, TABLE.ground * h, w, h - TABLE.ground * h);
    if (joy) for (const [i, [u, v]] of LAMPS.entries()) glow(c, u * w, v * h, w * 0.12 * joy, "255,214,130", 0.5 * joy * (calm ? 1 : 0.9 + 0.1 * Math.sin(t * 1.7 + i * 2)));

    const [ax, ay, at] = [AUN[0] * w, AUN[1] * h, AUN[2] * h], sip = (act - 2) % 7;
    // Letting go is a cut, not a melt: for that moment there must be one bowl, not two.
    aun.to(act < 0.16 ? "aun-set/1" : act < 0.36 ? "aun-set/2" : act < WAIT ? "aun-set/3" : act < 1.2 ? "aun-set/4" : full && act > 1.8 ? (sip > 2.2 && sip < 4 ? "aun-act/3" : "aun-act/2") : "aun-set/5", act < WAIT || act > 1);
    aun.draw(c, ax, ay, at, dt, { stretch: calm ? 1 : 1 + 0.008 * Math.sin(t * 1.4), held: set.length ? bowls[set.at(-1).kind] : null });
    if (ready(board)) c.drawImage(board, x0, y0, wide, tall);

    const laid = set.slice(0, MOST).map((b, i) => { const [x, y, bw] = SEATS[i % SEATS.length], up = i >= SEATS.length ? bw * 0.26 : 0; return { b, i, x: x0 + x * s, y: y0 + (y - up) * s, bw: bw * s, depth: y + up / 100 }; }).sort((p, q) => p.depth - q.depth);
    for (const p of laid) {
      const { b } = p; b.go = calm ? 9 : b.go + dt; const k = Math.min(1, Math.max(0, (b.go - WAIT) / LAY)); if (k <= 0) continue;
      const hx = ax + HAND[0] * at, hy = ay - HAND[1] * at, bw = HAND[2] * at + (p.bw - HAND[2] * at) * k, x = hx + (p.x - hx) * k, y = hy + (p.y - hy) * k - Math.sin(k * Math.PI) * h * 0.035, since = b.go - WAIT - LAY, hit = since > 0 && since < 0.5 ? 0.13 * Math.sin(since * 22) * (1 - since / 0.5) : 0;
      if (k === 1 && p.i < SEATS.length) { c.save(); c.translate(x - p.bw * 0.1, y - p.bw * 0.05); c.scale(1, 0.2); glow(c, 0, 0, p.bw * 0.75, "74,40,70", 0.5); c.restore(); }
      c.save(); c.translate(x, y); c.scale(1 + hit, 1 - hit); put(c, bowls[b.kind], 0, 0, bw); c.restore();
      if (k < 1) continue;   // Steam: thick when it lands, then a thread; thicker again when the table is full.
      const strong = Math.max(0.3, 1 - since / 3, 0.62 * joy), im = steams[p.i % 3], rise = calm ? 0.5 : (t * 0.32 + p.i * 0.37) % 1;
      c.save(); c.translate(x + (calm ? 0 : p.bw * 0.05 * Math.sin(t * 1.3 + p.i)), y - p.bw * (0.42 + 0.22 * rise)); put(c, im, 0, 0, p.bw * 0.3 * (0.8 + 0.3 * rise), strong * Math.sin(Math.PI * Math.min(0.98, 0.06 + rise))); c.restore();
    }
  });
  return { stop, add(kind) { act = act < WAIT ? 0.16 : 0; set.push({ kind, go: calm ? 9 : 0 }); }, undo() { set.pop(); act = 9; } };
}
