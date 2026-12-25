// Still Water: hold to breathe in, let go to breathe out. The lantern fills with light, Nim breathes with you, and each breath out
// lets one little lotus light go, out onto the water. The lotus is a stand-in until Codex's (brief 62).
import { actor, glow, load, picture, ready, stage } from "./draw.js";
export const BREATHS = 6; const IN = 4, OUT = 6;
const FROM = [0.37, 0.748], SPOTS = [[0.2, 0.7], [0.3, 0.672], [0.14, 0.652], [0.585, 0.672], [0.245, 0.628], [0.6, 0.625]], NIM = [0.76, 0.895, 0.415];

const lotus = (() => { let o; return () => { if (o) return o; o = new OffscreenCanvas(160, 120); const g = o.getContext("2d"); g.translate(80, 86); g.lineWidth = 3; g.strokeStyle = "#3a3f78"; g.lineJoin = "round";
  const petal = (a, len, wide, col) => { g.save(); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(-wide, -len * 0.55, 0, -len); g.quadraticCurveTo(wide, -len * 0.55, 0, 6); g.fill(); g.stroke(); g.restore(); };
  for (const a of [-1.35, 1.35]) petal(a, 62, 20, "#4e8a78"); for (const a of [-1.02, 1.02, -0.52, 0.52]) petal(a, 56, 22, "#f3b9cf"); petal(0, 52, 22, "#fbd3e0"); for (const a of [-0.75, 0.75]) petal(a, 38, 18, "#fdeaf0"); 
  g.fillStyle = "#fff3cf"; g.beginPath(); g.moveTo(0, -58); g.quadraticCurveTo(-11, -36, 0, -28); g.quadraticCurveTo(11, -36, 0, -58); g.fill(); return o; }; })();
const lit = (() => { let o; return (im) => { if (o) return o; o = new OffscreenCanvas(im.naturalWidth, im.naturalHeight); const g = o.getContext("2d"); g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-atop"; const f = g.createRadialGradient(54, 172, 4, 54, 172, 64); f.addColorStop(0, "rgba(255,232,150,0.95)"); f.addColorStop(0.7, "rgba(255,196,84,0.75)"); f.addColorStop(1, "rgba(255,170,60,0.2)"); g.fillStyle = f; g.fillRect(0, 100, 112, 130); return o; }; })();

// air: how full the breath is, 0 to 1. on.change(phase) when a breath turns, on.done() after the sixth.
export function breathe(canvas, quiet, on) {   // quiet(): the reader wants no movement, asked every frame
  let calm = quiet();
  load("nim-act"); const lantern = picture(new URL("art/lantern.webp", import.meta.url).href), nim = actor("nim-act/4"), lights = []; let air = 0, holding = false, led = false, high = 0, phase = "rest", done = 0;
  const enter = (next) => { if (phase === next) return; if (next === "out" && high > 0.55 && lights.length < BREATHS) lights.push({ go: 0 }); phase = next; on.change(next); };
  const stop = stage(canvas, (c, w, h, t, dt) => {
    calm = quiet();
    if (led) holding = phase === "in" ? air < 1 : air <= 0; const was = air; air = Math.max(0, Math.min(1, air + (holding ? dt / IN : -dt / OUT))); high = Math.max(high, air);
    if (done < BREATHS) { if (air > was) enter("in"); else if (air > 0) enter("out"); else if (was > 0) { if (high > 0.55) done += 1; high = 0; enter("rest"); if (done === BREATHS) { led = holding = false; on.done(); } } }
    on.air(holding ? air : 0); const e = air * air * (3 - 2 * air);
    // The lantern hangs from the pine; on a low screen, where the pine is cut off, it hangs a little lower.
    const hidden = Math.max(0, -canvas.getBoundingClientRect().top), lw = w * 0.17 * (1 + 0.1 * e), lh = lw * 2.054, top = Math.max(h * 0.088, hidden + 62 - lh * 0.45), x = w * 0.5, sway = calm ? 0 : 0.022 * Math.sin(t * 0.9), by = top + lh * 0.75;
    glow(c, x, by, w * (0.2 + 0.3 * e), "255,214,120", 0.12 + 0.5 * e);
    if (ready(lantern)) { c.save(); c.translate(x, top); c.rotate(sway); c.strokeStyle = "#27355f"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -h); c.lineTo(0, 4); if (hidden > 0) c.stroke(); c.drawImage(lantern, -lw * 0.482, 0, lw, lh); c.globalAlpha = 0.12 + 0.88 * e; c.drawImage(lit(lantern), -lw * 0.482, 0, lw, lh); c.restore(); }
    lights.forEach((l, i) => { l.go = calm ? 1 : Math.min(1, l.go + dt / 7); const k = 1 - (1 - l.go) ** 2.2, [u, v] = SPOTS[i], lx = (FROM[0] + (u - FROM[0]) * k) * w, ly = (FROM[1] + (v - FROM[1]) * k) * h + (calm ? 0 : 1.2 * Math.sin(t * 1.3 + i * 2)), s = w * (0.075 - 0.3 * (0.75 - (ly / h))), show = Math.min(1, l.go * 9 + (calm ? 1 : 0));
      c.globalAlpha = show; c.save(); c.translate(lx, ly + s * 0.2); c.scale(1, 0.32); glow(c, 0, 0, s * 2.2, "255,206,120", 0.7); c.restore();
      if (!calm) { const o = (t * 0.28 + i * 0.37) % 1; c.strokeStyle = `rgba(232,240,255,${0.5 * (1 - o)})`; c.lineWidth = 1.3; c.beginPath(); c.ellipse(lx, ly + s * 0.16, s * (0.5 + 1.1 * o), s * (0.13 + 0.3 * o), 0, 0, 7); c.stroke(); }
      c.save(); c.translate(lx, ly); c.rotate(calm ? 0 : 0.05 * Math.sin(t * 1.1 + i)); c.drawImage(lotus(), -s * 0.7, -s * 0.72, s * 1.4, s * 1.05); c.restore(); glow(c, lx, ly - s * 0.34, s * 1.1, "255,224,150", 0.55 + (calm ? 0 : 0.08 * Math.sin(t * 7 + i * 3))); c.globalAlpha = 1; });
    nim.to(phase === "in" ? (air < 0.22 ? "nim-act/4" : air < 0.68 ? "nim-act/1" : "nim-act/2") : phase === "out" ? (air > 0.4 ? "nim-act/3" : "nim-act/4") : done >= BREATHS ? "nim-act/3" : "nim-act/4");
    nim.draw(c, NIM[0] * w, NIM[1] * h, NIM[2] * h, dt, { stretch: 1 + 0.014 * e });
  });
  return { stop, press(yes) { if (!led && done < BREATHS) holding = yes; }, lead(yes) { led = yes; holding = false; if (yes) enter("in"); }, get led() { return led; }, get done() { return done; } };
}
