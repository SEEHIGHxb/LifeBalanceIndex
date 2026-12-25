// Still Water: hold to breathe in, let go to breathe out. The lantern fills with light, Nim breathes with you, and each breath out
// lets one little lotus light go, out onto the water. Lantern, lotuses and flames are Codex's (brief 62).
import { PIECES } from "./art/pieces.js";
import { actor, glow, load, piece, put, ready, stage } from "./draw.js";
export const BREATHS = 6; const IN = 4, OUT = 6;
const FROM = [0.37, 0.748], SPOTS = [[0.2, 0.7], [0.3, 0.672], [0.14, 0.652], [0.585, 0.672], [0.245, 0.628], [0.6, 0.625]], NIM = [0.76, 0.895, 0.415];

const WICK = [[0.5, 0.35], [0.505, 0.41], [0.49, 0.38]];   // the top of each lotus's candle, as shares of its picture

// air: how full the breath is, 0 to 1. on.change(phase) when a breath turns, on.done() after the sixth.
export function breathe(canvas, quiet, on) {   // quiet(): the reader wants no movement, asked every frame
  let calm = quiet();
  load("nim-act"); const lamps = [1, 2].map((n) => piece(`lantern-${n}`)), lotuses = [1, 2, 3].map((n) => piece(`lotus-${n}`)), flames = [1, 2, 3].map((n) => piece(`flame-${n}`)), nim = actor("nim-act/4"), lights = []; let air = 0, holding = false, led = false, high = 0, phase = "rest", done = 0;
  const enter = (next) => { if (phase === next) return; if (next === "out" && high > 0.55 && lights.length < BREATHS) lights.push({ go: 0 }); phase = next; on.change(next); };
  const stop = stage(canvas, (c, w, h, t, dt) => {
    calm = quiet();
    if (led) holding = phase === "in" ? air < 1 : air <= 0; const was = air; air = Math.max(0, Math.min(1, air + (holding ? dt / IN : -dt / OUT))); high = Math.max(high, air);
    if (done < BREATHS) { if (air > was) enter("in"); else if (air > 0) enter("out"); else if (was > 0) { if (high > 0.55) done += 1; high = 0; enter("rest"); if (done === BREATHS) { led = holding = false; on.done(); } } }
    on.air(holding ? air : 0); const e = air * air * (3 - 2 * air);
    // The lantern hangs from the pine; on a low screen, where the pine is cut off, it hangs a little lower.
    const hidden = Math.max(0, -canvas.getBoundingClientRect().top), lw = w * 0.17 * (1 + 0.07 * e), lh = lw * PIECES.lantern.ratio, by = Math.max(h * 0.088 + w * 0.262, hidden + 62 + lw * 0.45), top = hidden > 0 ? 0 : h * 0.088, x = w * 0.4825, sway = calm ? 0 : 0.022 * Math.sin(t * 0.9);
    glow(c, x, by, w * (0.2 + 0.3 * e), "255,214,120", 0.12 + 0.5 * e);
    if (ready(lamps[0])) {
      c.save(); c.translate(x, top); c.rotate(sway); c.beginPath(); c.rect(-w, 0, 2 * w, h); c.clip(); const y = by - top - lh * PIECES.lantern.body;
      if (y > 0) { c.strokeStyle = "#27355f"; c.lineWidth = lw * 0.03; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, y + 2); c.stroke(); }
      c.drawImage(lamps[0], -lw / 2, y, lw, lh); if (ready(lamps[1])) { c.globalAlpha = 0.1 + 0.9 * e; c.drawImage(lamps[1], -lw / 2, y, lw, lh); } c.restore();
    }
    lights.forEach((l, i) => { l.go = calm ? 1 : Math.min(1, l.go + dt / 7); const k = 1 - (1 - l.go) ** 2.2, [u, v] = SPOTS[i], lx = (FROM[0] + (u - FROM[0]) * k) * w, ly = (FROM[1] + (v - FROM[1]) * k) * h + (calm ? 0 : 1.2 * Math.sin(t * 1.3 + i * 2)), s = w * (0.075 - 0.3 * (0.75 - (ly / h))), show = Math.min(1, l.go * 9 + (calm ? 1 : 0));
      c.globalAlpha = show; c.save(); c.translate(lx, ly + s * 0.2); c.scale(1, 0.32); glow(c, 0, 0, s * 2.2, "255,206,120", 0.7); c.restore();
      if (!calm) { const o = (t * 0.28 + i * 0.37) % 1; c.strokeStyle = `rgba(232,240,255,${0.5 * (1 - o)})`; c.lineWidth = 1.3; c.beginPath(); c.ellipse(lx, ly + s * 0.16, s * (0.5 + 1.1 * o), s * (0.13 + 0.3 * o), 0, 0, 7); c.stroke(); }
      c.save(); c.translate(lx, ly); c.rotate(calm ? 0 : 0.05 * Math.sin(t * 1.1 + i)); const wide = s * 1.5, kind = i % 3, high = put(c, lotuses[kind], 0, s * 0.32, wide), f = calm ? 0 : (t * 5 + i * 1.7) % 3, tip = [(WICK[kind][0] - 0.5) * wide, s * 0.32 - high * (1 - WICK[kind][1])];
      for (const [n, a] of [[Math.floor(f), 1], [(Math.floor(f) + 1) % 3, f % 1]]) put(c, flames[n], tip[0], tip[1] + wide * 0.02, wide * 0.15, a); c.restore(); glow(c, lx, ly - s * 0.34, s * 1.1, "255,224,150", 0.55 + (calm ? 0 : 0.08 * Math.sin(t * 7 + i * 3))); c.globalAlpha = 1; });
    nim.to(phase === "in" ? (air < 0.22 ? "nim-act/4" : air < 0.68 ? "nim-act/1" : "nim-act/2") : phase === "out" ? (air > 0.4 ? "nim-act/3" : "nim-act/4") : done >= BREATHS ? "nim-act/3" : "nim-act/4");
    nim.draw(c, NIM[0] * w, NIM[1] * h, NIM[2] * h, dt, { stretch: 1 + 0.014 * e });
  });
  return { stop, press(yes) { if (!led && done < BREATHS) holding = yes; }, lead(yes) { led = yes; holding = false; if (yes) enter("in"); }, get led() { return led; }, get done() { return done; } };
}
