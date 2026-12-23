// A painted flag moving as cloth (quality round 3: the Highlands' banners flicked between three drawings).
// One drawing, held along its hoist (its anchor's edge), with a wave running through it to its free end: the
// further from the hoist the wider the wave, and the cloth keeps its length, so the free end draws in as it
// bends. The folds that face away from the sun darken a little as they pass. region-life.js draws it for a
// member with `cloth`, in place of market-reactions.js's piece; without a wave it is the drawing as painted.
//
// cloth: { waves (along its length), swing (share of its length the free end moves up and down), pace (waves a
// second), gust: { swing, pace, lift } (how many times wider and faster in a gust; how far the free end rises,
// as a share of its length) }.
const ROOM = 0.3;          // of its height, above and below, for the wave
const HELD = 1.4;          // the swing grows from the hoist as (share of the length) to this power
const SHADE = 0.22;        // the darkest a fold gets
const FOLD = "0, 40, 48";  // a fold's shade: the cloth's own darkest teal
const STOPS = 24;          // of the folds' shading, across
const RATIO_MOST = 2;

export function cloth(layer, sprites, { waves, swing, pace, gust: strong }) {
  const el = Object.assign(document.createElement("canvas"), { className: "cloth", hidden: true });
  el.setAttribute("aria-hidden", "true");
  Object.assign(el.style, { position: "absolute", left: "0", top: "0", pointerEvents: "none" });
  layer.append(el);
  const g = el.getContext("2d");
  const images = Object.fromEntries(Object.entries(sprites).map(([name, s]) => [name, s.image]));
  let phase = Math.random(), last = null, drawn = "";

  // The wave `d` (share of the length) from the hoist: how far down (share of the length) the cloth is moved.
  const moved = (d, gust) => {
    const wide = swing * (1 + (strong.swing - 1) * gust);
    return Math.pow(d, HELD) * wide * Math.sin(2 * Math.PI * (waves * d - phase)) - strong.lift * gust * d * d;
  };

  function paint(image, W, H, room, gust, waving) {
    g.clearRect(0, 0, W, H + 2 * room);
    if (!waving) {
      g.drawImage(image, 0, room, W, H);
      return;
    }
    const across = image.naturalWidth / W;
    let along = 0, before = 0;   // how much of the cloth is used, and where it was, in px
    for (let x = 0; x < W && along < W; x += 1) {
      const y = moved(along / W, gust) * W;
      const step = Math.hypot(1, y - before);
      g.drawImage(image, along * across, 0, Math.min(step, W - along) * across, image.naturalHeight, x, room + y, 1.02, H);
      along += x ? step : 1;
      before = y;
    }
    const folds = g.createLinearGradient(0, 0, W, 0);
    for (let i = 0; i <= STOPS; i += 1) {
      const d = i / STOPS, slope = (moved(Math.min(1, d + 0.01), gust) - moved(Math.max(0, d - 0.01), gust)) / 0.02;
      folds.addColorStop(d, `rgba(${FOLD}, ${(SHADE * Math.min(1, Math.max(0, slope))).toFixed(3)})`);
    }
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = folds;
    g.fillRect(0, 0, W, H + 2 * room);
    g.globalCompositeOperation = "source-over";
  }

  return {
    el,
    // As a piece's put(), and wave: null for the drawing as painted, else { now (seconds), gust (0 to 1) }.
    put(name, [px, py], v, { k, opacity = 1, z = 0, stretch = 1, wave = null }) {
      const s = sprites[name], f = k * v.s, tall = f * stretch;
      const ratio = Math.min(devicePixelRatio || 1, RATIO_MOST);
      const W = Math.round(s.size[0] * f * ratio), H = Math.round(s.size[1] * tall * ratio), room = Math.round(H * ROOM);
      if (el.width !== W || el.height !== H + 2 * room) {
        el.width = W;
        el.height = H + 2 * room;
        drawn = "";
      }
      if (wave) {
        const quick = pace * (1 + (strong.pace - 1) * wave.gust);
        phase = (phase + Math.min(0.1, Math.max(0, wave.now - (last ?? wave.now))) * quick) % 1;
        last = wave.now;
      } else last = null;
      const look = `${name}${wave ? `~${phase.toFixed(4)}` : ""}`;
      if (look !== drawn) paint(images[name], W, H, room, wave?.gust ?? 0, Boolean(wave));
      drawn = look;
      el.dataset.sprite = name;
      el.dataset.wave = wave ? phase.toFixed(3) : "";
      const [sx, sy] = v.shift?.(z, px) ?? [0, 0];
      Object.assign(el.style, { width: `${W / ratio}px`, height: `${(H + 2 * room) / ratio}px`, opacity: String(opacity), zIndex: String(Math.round(z)),
        transform: `translate(${v.x + (px + sx) * v.s - s.anchor[0] * f}px, ${(py + sy) * v.s - s.anchor[1] * tall - room / ratio}px)` });
      el.hidden = false;
    },
    hide() { el.hidden = true; }
  };
}
