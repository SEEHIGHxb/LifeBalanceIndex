// The sky over the Mirror Lake (AGREEMENT.md sections 99 and 102): the night that holds the 28 figures a constellation can
// be. Yours is lit in your own colours, a star as large as its score. Drag to look around, touch a figure to bring it near.
// The app's page (views/sky-page.js) and this mock-up's (sky.js) both draw with it; the words are theirs.
// The lake is the first page's own (upright/lake.js): its painted sky, shore, water, jetty, reeds and cut-glass stars (brief 60).
// A figure painted by Codex (brief 61) lies behind its lines; the page says which there are.
import { FIGURES } from "./figures.js";

export const COUNT = FIGURES.length;
export const indexOf = (pair) => FIGURES.findIndex((f) => f.pair === pair);
export const pairAt = (i) => FIGURES[i].pair;

// The sky is a band that closes on itself: two rows of figures, COLS wide. Positions are in cells.
const COLS = 14, FULL = 2 * Math.PI, GLASS = [64, 128, 256, 420], FIT = 0.76, PLAIN = "plain";
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const wrap = (v) => ((v % COLS) + COLS) % COLS;
const near = (d) => { const w = wrap(d); return w > COLS / 2 ? w - COLS : w; };
const HOME = FIGURES.map((_, i) => ({ x: (i * 5) % COLS + (i < COLS ? 0 : 0.5) + 0.16 * (hash(i) - 0.5), row: Math.floor(i / COLS), y: 0.05 * (hash(i + 40) - 0.5) }));
const ORDER = FIGURES.map((_, i) => i).sort((a, b) => HOME[a].x - HOME[b].x);   // left to right, for the arrows
const sheet = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, FULL); g.fill(); };
const LAKE = ["sky-wide", "water-wide", "hills-far", "hills-near", "mist-1", "mist-2", "jetty", "post", "mooring", "lumi-1", "reed-1", "reed-2", "reed-4", "reed-5"];
// What grows in the two near corners: piece, from which side, how far in, how far below the foot, height (shares of Lumi's).
const REEDS = [["reed-2", 0, 0.1, 0.03, 0.62], ["reed-1", 0, 0.32, 0.08, 0.7], ["reed-5", 0, 0.62, 0.1, 0.4], ["reed-2", 1, 0.08, 0.03, 0.6], ["reed-1", 1, 0.3, 0.1, 0.72], ["reed-4", 1, 0.6, 0.12, 0.42]];
const picture = (src) => Object.assign(new Image(), { src });
const ready = (im) => im.complete && im.naturalWidth > 0;

// canvas: fills its box. mine: which figure is yours (null: none yet). order: your aspects' letters, the strongest first.
// colours, scores: by letter. pictures: { stars: by letter, plain, lumi }. still(): no movement now. name(i), yours(): the
// words under a figure. room(): { base, wide }, how far down the panel leaves the picture free. changed(): the figure in
// front is another one, or it was let go. In pictures: lake, the folder of the lake's pieces; figures, the folder of their paintings.
export function night(canvas, { mine, order, colours, scores, pictures, still, name, yours, room, changed }) {
  const c = canvas.getContext("2d", { alpha: false });
  let W = 0, H = 0, D = 1, BASE = 0, WIDE = false, SKY = 0, CELL = 0, band, shore, mirror, turned;
  let view = mine === null ? 0 : HOME[mine].x, speed = 0, chosen = mine, target = mine === null ? null : view, zoom = 0, joinAt = 0, clock = 0, last = 0;
  let drag = null, touched = false, dirty = true, frame = 0, odd = false;

  // One painted star with its own light round it, drawn once in each of a few sizes and reused: `wide` is how many of the
  // screen's own dots it will cover, so no large picture is shrunk again in every frame.
  const glass = new Map(), art = Object.fromEntries(LAKE.map((n) => [n, picture(`${pictures.lake}${n}.webp`)]));
  // A figure's painting is fetched when the figure first comes into view: together they weigh more than the rest of the page.
  const paintings = new Map();
  const paintingOf = (name) => {
    if (pictures.figures && !paintings.has(name)) {
      const im = picture(`${pictures.figures}${name}.webp`); im.addEventListener("load", () => { im.since = clock; dirty = true; }); paintings.set(name, im);
    }
    return paintings.get(name);
  };
  const paints = { [PLAIN]: picture(pictures.plain), ...Object.fromEntries(Object.entries(pictures.stars).map(([k, src]) => [k, picture(src)])) };
  for (const im of Object.values(paints)) im.addEventListener("load", () => { dirty = true; });
  for (const im of Object.values(art)) im.addEventListener("load", () => { W = 0; dirty = true; });   // the sky and the shore are put together again
  const star = (key, wide) => {
    const S = GLASS.find((n) => n >= wide) ?? GLASS.at(-1), id = key + S, kept = glass.get(id);
    if (kept?.painted || (kept && !ready(paints[key]))) return kept.sheet;
    const half = 0.3 * S, o = sheet(S, S), g = o.getContext("2d"), m = S / 2, col = colours[key] ?? "#a9c4ff", light = g.createRadialGradient(m, m, 0, m, m, m);
    light.addColorStop(0, col); light.addColorStop(0.45, `${col}55`); light.addColorStop(1, `${col}00`);
    g.globalAlpha = key === PLAIN ? 0.4 : 0.9; g.fillStyle = light; g.fillRect(0, 0, S, S); g.globalAlpha = 1;
    if (ready(paints[key])) { g.imageSmoothingQuality = "high"; g.drawImage(paints[key], m - half, m - half, 2 * half, 2 * half); }
    glass.set(id, { sheet: o, painted: ready(paints[key]) });
    return o;
  };

  // What never changes is drawn once: the band of the sky's colours, small stars and the Milky Way, as wide as the whole sky; the far shore.
  function build() {
    ({ base: BASE, wide: WIDE } = room()); W = canvas.clientWidth; H = canvas.clientHeight; D = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
    SKY = BASE * (WIDE ? 0.74 : 0.8); CELL = Math.max(60, Math.min(W / 1.75, SKY / 2.1, 330)); mirror = sheet(W / 2, SKY / 2); turned = sheet(W * D, (H - SKY) * D);
    const BW = Math.round(COLS * CELL);
    band = sheet(BW, SKY); let g = band.getContext("2d", { alpha: false }); const fall = g.createLinearGradient(0, 0, 0, SKY);
    for (const [o, s] of [[0, "#04174f"], [0.5, "#0b3a86"], [1, "#4a9ddd"]]) fall.addColorStop(o, s);
    g.fillStyle = fall; g.fillRect(0, 0, BW, SKY);
    tiled(g, art["sky-wide"], BW, 0, SKY, SKY * 3);   // drawn out wide, so the Milky Way rises and falls slowly
    for (let i = 0; i < BW * 0.55; i++) { g.fillStyle = `rgba(${hash(i) > 0.7 ? "255,236,200" : "220,232,255"},${0.25 + 0.6 * hash(i + 70)})`; circle(g, BW * hash(i + 1), SKY * hash(i + 500) ** 1.15 * 0.96, 0.5 + 1.6 * hash(i + 900) ** 5); }
    shore = sheet(BW, 90); g = shore.getContext("2d");
    tiled(g, art["hills-far"], BW, 28, 58, 1300); tiled(g, art["hills-near"], BW, 10, 80, 1040);
  }
  // A painted strip laid side by side round the whole sky, every second one turned round: the ends always meet.
  function tiled(g, im, wide, y, tall, each) {
    if (!ready(im)) return;
    const n = 2 * Math.max(1, Math.round(wide / each / 2)), w = wide / n;
    for (let i = 0; i < n; i++) { g.save(); g.translate(i * w + (i % 2 ? w : 0), y); g.scale(i % 2 ? -1 : 1, 1); g.drawImage(im, -0.5, 0, w + 1, tall); g.restore(); }
  }
  const resized = () => { const now = room(); return canvas.clientWidth !== W || canvas.clientHeight !== H || now.base !== BASE || now.wide !== WIDE; };
  const across = (img, y, h) => { const off = (((view * CELL) % img.width) + img.width) % img.width; for (let x = W / 2 - off - img.width; x < W; x += img.width) if (x > -img.width) c.drawImage(img, x, y, img.width, h); };

  // --- the figures ---
  const pickOf = (i) => (i === chosen ? zoom : 0);
  const faintOf = (i) => 1 - 0.75 * (chosen !== null && i !== chosen ? zoom : 0);
  // Lumi on the jetty: where their feet are, and how tall. The figure in front keeps clear of their head.
  const standing = () => { const foot = WIDE ? H - 26 : BASE + 6; return { foot, tall: Math.min(WIDE ? 210 : 150, (foot - SKY) * 1.35 + 34) }; };
  const front = () => { const { foot, tall } = standing(), head = foot - tall, size = Math.min(W * 0.82, SKY * 0.68, (head - 50) * 1.1); return { size, y: Math.min(SKY * 0.53, head - size * 0.46) }; };
  const at = (i) => {
    const h = HOME[i], pick = pickOf(i), x = W / 2 + near(h.x - view) * CELL, y = SKY * (h.row ? 0.68 : 0.27) + h.y * SKY, size = CELL * (i === mine ? 0.86 : 0.7);
    if (!pick) return { x, y, size };
    const to = front();
    return { x: x + (W / 2 - x) * pick, y: y + (to.y - y) * pick, size: size + (to.size - size) * pick };
  };
  const outside = ({ x, size }) => x < -size || x > W + size;
  function figure(i) {
    const f = FIGURES[i], spot = at(i), { x, y, size } = spot, pick = pickOf(i), own = i === mine, faint = faintOf(i);
    if (outside(spot)) return;
    const put = ([u, v]) => [x + (u - 0.5) * size, y + (v - 0.5) * size];
    const grow = i === chosen && !still() ? Math.min(1, (clock - joinAt) / 1.6) : 1;
    const painting = paintingOf(f.art);
    if (painting && ready(painting)) {   // made of light: it only adds to the sky
      const s = size / FIT, come = still() ? 1 : Math.min(1, (clock - (painting.since ?? clock)) / 0.6);
      c.globalCompositeOperation = "lighter"; c.globalAlpha = faint * grow * come * (own ? 0.72 : 0.42) * (1 + 0.38 * pick); c.drawImage(painting, x - s / 2, y - s / 2, s, s); c.globalCompositeOperation = "source-over";
    }
    c.globalAlpha = faint * (own ? 0.95 : 0.35 + 0.5 * pick); c.strokeStyle = own ? "#ffeebc" : "#bcd0ff"; c.lineWidth = (own ? 1.8 : 1.1) + pick; c.lineCap = "round";
    f.lines.forEach(([a, b], k) => {
      const m = Math.max(0, Math.min(1, grow * f.lines.length - k)), p = put(f.stars[a]), r = put(f.stars[b]);
      if (!m) return;
      c.beginPath(); c.moveTo(...p); c.lineTo(p[0] + (r[0] - p[0]) * m, p[1] + (r[1] - p[1]) * m); c.stroke();
    });
    f.stars.forEach((p, k) => {
      const [sx, sy] = put(p), beat = still() ? 1 : 0.92 + 0.08 * Math.sin(clock * (0.9 + 0.5 * hash(i * 9 + k)) + 7 * hash(i + k * 5));
      const s = size * (own ? 0.2 + 0.26 * (scores[order[k]] / 100) : k ? 0.17 : 0.25);
      c.globalAlpha = faint * beat * (own ? 1 : 0.7 + 0.3 * pick); c.drawImage(star(own ? order[k] : PLAIN, s * D), sx - s / 2, sy - s / 2, s, s);
    });
    c.globalAlpha = 1;
  }
  function label(i) {
    const spot = at(i), own = i === mine, seen = chosen === null ? 1 : 1 - zoom;   // with a figure in front, the panel has its name
    if (outside(spot) || seen < 0.02) return;
    c.globalAlpha = seen * (own ? 1 : 0.8); c.fillStyle = own ? "#ffd86b" : "#dce7ff"; c.textAlign = "center";
    c.font = `${own ? "700 17px" : "600 15px"} Fredoka, Sarabun, sans-serif`; c.fillText(own ? yours() : name(i), spot.x, spot.y + spot.size * 0.5 + 18); c.globalAlpha = 1;
  }

  // --- the picture ---
  function meteor() {
    const t = clock % 11, n = Math.floor(clock / 11); if (t >= 0.9) return;
    const x = W * (0.15 + 0.6 * hash(n)) + t * 260, y = SKY * (0.08 + 0.3 * hash(n + 9)) + t * 110, g = c.createLinearGradient(x - 90, y - 38, x, y);
    g.addColorStop(0, "#fff0"); g.addColorStop(1, `rgba(255,255,255,${Math.sin((t / 0.9) * Math.PI)})`); c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 90, y - 38); c.lineTo(x, y); c.stroke();
  }
  // The lake: the sky turned over in rows that sway, over the painted water's own dark.
  function lake() {
    const deep = H - SKY, o = turned.getContext("2d"), ROW = 3;
    c.fillStyle = "#04174f"; c.fillRect(0, SKY, W, deep);
    if (ready(art["water-wide"])) c.drawImage(art["water-wide"], 0, SKY, W, Math.max(deep, W * 0.3));
    mirror.getContext("2d").drawImage(canvas, 0, 0, W * D, SKY * D, 0, 0, mirror.width, mirror.height);
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, turned.width, turned.height);
    for (let y = 0; y < deep; y += ROW) {
      const d = y / deep, from = SKY - 2 - y * 1.25 - ROW; if (from < 0) break;
      o.setTransform(D, 0, 0, -D, 0, (2 * y + ROW) * D);
      o.drawImage(mirror, 0, from / 2, mirror.width, ROW / 2, (still() ? 0 : (0.6 + 5 * d) * Math.sin(y * 0.11 - clock * 1.05)) - 8, y, W + 16, ROW);
    }
    const fades = o.createLinearGradient(0, 0, 0, turned.height); fades.addColorStop(0, "#000000cc"); fades.addColorStop(1, "#0000004d");
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "destination-in"; o.fillStyle = fades; o.fillRect(0, 0, turned.width, turned.height);
    c.drawImage(turned, 0, SKY, W, deep);
    const line = c.createLinearGradient(0, SKY - 5, 0, SKY + 6); line.addColorStop(0, "#cfe4ff00"); line.addColorStop(0.45, "#cfe4ff66"); line.addColorStop(1, "#cfe4ff00"); c.fillStyle = line; c.fillRect(0, SKY - 5, W, 11);
  }
  // The end of the jetty with its lantern, and Lumi on it, looking up; reeds in the corners.
  function jetty() {
    const { foot, tall } = standing(), m = W / 2, wide = tall * 1.48;
    const put = (name, x, y, h, turn = 0, flip = 1) => { const im = art[name]; if (!ready(im)) return; const w = (h * im.naturalWidth) / im.naturalHeight; c.save(); c.translate(x, y); c.rotate(turn); c.scale(flip, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore(); };
    const lamp = [m - tall * 0.34, foot - tall * 0.86], flicker = still() ? 1 : 0.9 + 0.06 * Math.sin(clock * 2.3) + 0.04 * Math.sin(clock * 5.9), light = c.createRadialGradient(...lamp, 0, ...lamp, tall * 0.46);
    light.addColorStop(0, "#ffd98a99"); light.addColorStop(0.45, "#ffb94a38"); light.addColorStop(1, "#ffb94a00");
    c.globalAlpha = flicker; c.fillStyle = light; c.fillRect(lamp[0] - tall / 2, lamp[1] - tall / 2, tall, tall); c.globalAlpha = 1;
    put("post", m - tall * 0.34, foot - tall * 0.38, tall * 0.62); put("mooring", m + tall * 0.35, foot - tall * 0.36, tall * 0.21);
    if (ready(art.jetty)) c.drawImage(art.jetty, m - wide / 2, foot - tall * 0.45, wide, (wide * art.jetty.naturalHeight) / art.jetty.naturalWidth);
    put("lumi-1", m, foot, tall);
    REEDS.forEach(([name, side, x, y, h], i) => { const sway = still() ? 0 : 0.035 * Math.sin(clock * (0.8 + 0.07 * i) + i * 1.3) + 0.02 * Math.sin(clock * 0.31 + i); put(name, side ? W - x * tall : x * tall, foot + (0.12 + y) * tall, h * tall, sway, side ? -1 : 1); });
  }
  function draw() {
    if (!canvas.clientWidth || !canvas.clientHeight) return;   // not on the page yet
    if (resized()) build();
    dirty = false; c.setTransform(D, 0, 0, D, 0, 0); across(band, 0, SKY);
    FIGURES.forEach((_, i) => { if (i !== chosen) figure(i); });
    if (chosen !== null) figure(chosen);
    if (!still()) meteor();
    across(shore, SKY - 58, 60); lake(); FIGURES.forEach((_, i) => label(i)); jetty();
  }

  // --- looking around ---
  function choose(i) { chosen = i; target = HOME[i].x; speed = 0; joinAt = clock; touched = true; dirty = true; changed(); }
  function leave() { if (target === null) return; target = null; touched = true; dirty = true; changed(); }
  function step(n) {
    if (chosen !== null) return choose(ORDER[(ORDER.indexOf(chosen) + n + COUNT) % COUNT]);
    choose(ORDER.reduce((best, i) => (Math.abs(near(HOME[i].x - view)) < Math.abs(near(HOME[best].x - view)) ? i : best)));
  }
  const spotOf = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener("pointerdown", (e) => { const [x, y] = spotOf(e); canvas.setPointerCapture(e.pointerId); drag = { x, y, view, moved: 0, last: x, at: performance.now() }; });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const [x, y] = spotOf(e), now = performance.now(); drag.moved = Math.max(drag.moved, Math.hypot(x - drag.x, y - drag.y));
    if (drag.moved < 7) return;
    leave(); view = drag.view - (x - drag.x) / CELL; if (now > drag.at) speed = -((x - drag.last) / CELL) / ((now - drag.at) / 1000);
    drag.last = x; drag.at = now; dirty = true;
  });
  function drop(e) {
    if (!drag) return;
    const tap = drag.moved < 7 && e.type === "pointerup", [x, y] = spotOf(e);
    if (tap || performance.now() - drag.at > 90) speed = 0;
    drag = null; if (!tap) return;
    const hit = FIGURES.map((_, i) => ({ i, ...at(i) })).map((p) => ({ i: p.i, d: Math.hypot(p.x - x, p.y - y) / p.size })).sort((a, b) => a.d - b.d)[0];
    if (hit.d < 0.62 && !(hit.i === chosen && zoom > 0.5)) choose(hit.i); else leave();
  }
  canvas.addEventListener("pointerup", drop); canvas.addEventListener("pointercancel", drop);

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (still()) {   // no movement: a figure is simply there, and the picture is drawn again only when something changed
      if (target !== null) { view = target; zoom = 1; } else zoom = 0;
      speed = 0; if (dirty || resized()) draw();
      return;
    }
    const ease = 1 - Math.exp(-dt * 3.4); clock += dt; zoom += ((target === null ? 0 : 1) - zoom) * ease;
    if (target !== null) view += near(target - view) * ease;
    else if (!drag) { view += speed * dt; speed *= Math.exp(-dt * 2.2); if (touched) view += dt * 0.02; }
    view = wrap(view); odd = !odd;
    const travelling = drag || Math.abs(speed) > 0.01 || clock - joinAt < 1.7 || (target !== null && Math.abs(near(target - view)) > 0.002);
    if (travelling || dirty || odd) draw();   // at rest only the stars and the water move: half the frames show that as well
  }
  frame = requestAnimationFrame(tick);
  return {
    choose, step, at, redraw: () => { dirty = true; }, stop: () => cancelAnimationFrame(frame),
    get chosen() { return chosen; }, get centred() { return target !== null; }, get zoom() { return zoom; }, get view() { return view; }
  };
}
