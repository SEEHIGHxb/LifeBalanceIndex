// A world's small moving details (round 59, the Commons; brief 47's Sheet F): steam rising from a pot, a
// fire's flicker, lanterns' glow breathing and blossoms drifting down from a tree. Each is one of the kit's
// painted pieces, an <img> in the world's layer (region-world.js) stacked by its z, moving with the camera's
// drift by the row it belongs to. Paused they hold where they are; with reduced motion they stand still in a
// quiet pose and nothing falls.
//
// world.motes, each one of (painting px, seconds):
//   { kind: "rise", pieces, from: [x, row] (where a wisp starts), height (a wisp's), rise (how far it goes),
//     period (one wisp's life), count (wisps at once), z }
//   { kind: "flicker", pieces, box: [l, t, r, b], fps, phase (frames it starts along), z }
//   { kind: "glow", piece, at: [x, row] (its middle), size (across), flat (its height
//     over that: light lying on the ground), period, opacity: [low, high], row (whose
//     drift it takes; its middle's if not set: a star in the far view's sky takes the horizon's), z }
//   { kind: "fall", pieces, area: [l, t, r, b] (where they let go), ground: [top, bottom] (rows they land on),
//     size: [px, px] across, speed: [px/s, px/s], count, z (if not set, the row it lands on), seed }
//   { kind: "ring", pieces, at: [x, row] (the water's middle), size: [px, px] (across, small to wide),
//     period (one ring's life), count (rings at once), opacity (at most), z, flat (its height over its width; the
//     drawing's if not set), row (whose drift it takes; its middle's if not set), within: [[x, row], ...] (the
//     water's outline: the ring shows only there) }
//   { kind: "drift", piece, at: [x, row] (its middle), width, reach (px each way), period (one to and fro),
//     opacity: [low, high], phase (0 to 1, where it starts), row (whose drift it takes; its middle's if not
//     set: far mist above the horizon takes the horizon's, holding still with the far view), z }
//   { kind: "scroll", tile (a seamless strip, from the kit's folder), box: [l, t, r, b], speed (px/s on the
//     painting, to the right), phase (px it starts along), zoom (the strip's height over the box's; 1 if not set), spring (a
//     door's arch: the row its round top starts), fade: [top, bottom], fadeX (each side's, or [left, right]:
//     shares of the box faded out),
//     shape (a kit piece whose outline it fills; its box is then the piece's),
//     opacity, row (whose drift it takes; its foot's if not set), z }
//   { kind: "stars", stars: [[x, row, piece, size], ...], span: [l, r] (they drift round it), speed (px/s, to the
//     right), period: [quickest, slowest] (a twinkle), opacity: [low, high], grow (how much larger at its
//     brightest), row, z }
//   { kind: "shoot", area: [l, t, r, b] (where one starts), angle (degrees down from level, to the left), length
//     (its tail's), reach (px it flies), life (seconds), every (seconds between two), row, z, seed }
//   { kind: "spray", at: [x, row] (where a jet lands), count, up: [px/s, px/s], out (px/s, at most, to either side),
//     size: [px, px], opacity, z, seed }: drops thrown up, falling back

const STILL_AT = 0.45;   // where a still wisp stands in its life (reduced motion)
const SWAY = [10, 3.2];  // a falling blossom's sway: px each way, seconds a sway takes
const LAND = 0.8;        // seconds a blossom takes to fade on the ground before it lets go again

// A small seeded random (mulberry32), so the blossoms fall the same way on every visit.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const within = (random, [a, b]) => a + random() * (b - a);

// One drawn piece: its img, box (painting px), the row whose drift it takes, opacity and turn (degrees).
function mote(layer, src, z, name) {
  const img = Object.assign(document.createElement("img"), { alt: "", draggable: false, src, className: "world-piece world-mote" });
  img.dataset.piece = name;
  img.style.zIndex = String(Math.round(z));
  layer.append(img);
  return { img, l: 0, t: 0, w: 0, h: 0, row: z, opacity: 1, turn: 0 };
}

// Steam: wisps rising from one point, each growing a little and fading in, then out, one after another.
function rise(spec, kit, sources, layer) {
  const items = Array.from({ length: spec.count }, (_, i) => {
    const name = spec.pieces[i % spec.pieces.length], [pw, ph] = kit.pieces[name].size;
    // lane: its own px off the column (spread: px each way; the golden-ratio steps keep neighbours apart)
    const lane = (spec.spread ?? 0) * ((((i * 0.618) % 1) * 2) - 1);
    return { ...mote(layer, sources[name], spec.z, name), name, aspect: pw / ph, offset: i / spec.count, lane };
  });
  const set = (item, life) => {
    const grow = 0.8 + 0.4 * life, h = spec.height * grow, w = h * item.aspect;
    const [x, row] = spec.from;
    Object.assign(item, { w, h, l: x + item.lane * (0.5 + life) - w / 2 + 4 * Math.sin(2 * Math.PI * (life + item.offset)), t: row - h - spec.rise * life,
      row: spec.from[1], opacity: Math.sin(Math.PI * life) ** 1.2 });
  };
  return {
    items,
    step: (time) => items.forEach((item) => set(item, (time / spec.period + item.offset) % 1)),
    still: () => items.forEach((item, i) => (i === 0 ? set(item, STILL_AT) : Object.assign(item, { opacity: 0 })))
  };
}

// A fire: its painted flames shown one after another, each fading into the next.
function flicker(spec, kit, sources, layer) {
  const [l, t, r, b] = spec.box;
  const items = spec.pieces.map((name) => Object.assign(mote(layer, sources[name], spec.z, name), { l, t, w: r - l, h: b - t, row: b }));
  const show = (frame) => {
    const n = items.length, i = Math.floor(frame) % n, k = frame - Math.floor(frame);
    items.forEach((item, j) => { item.opacity = j === i ? 1 - k : j === (i + 1) % n ? k : 0; });
  };
  const phase = spec.phase ?? 0;
  return { items, step: (time) => show(time * spec.fps + phase), still: () => show(phase) };
}

// A lantern's glow breathing between two strengths.
function glow(spec, kit, sources, layer) {
  const [x, row] = spec.at, s = spec.size, tall = s * (spec.flat ?? 1);
  const item = Object.assign(mote(layer, sources[spec.piece], spec.z, spec.piece), { l: x - s / 2, t: row - tall / 2, w: s, h: tall, row: spec.row ?? row });
  item.img.style.mixBlendMode = "screen";   // light added to what it falls on; laid over it, it greyed the painting (round 2, the forge)
  const [low, high] = spec.opacity;
  return {
    items: [item],
    step: (time) => { item.opacity = low + (high - low) * (0.5 + 0.5 * Math.sin((2 * Math.PI * time) / spec.period)); },
    still: () => { item.opacity = (low + high) / 2; }
  };
}

// The night's last stars (round 2 of the quality review: under round 1's faint twinkles the painted ones stood
// still): each dims, flares and dims at its own pace, and all drift together, coming round again out of sight.
const FLARE = 2.4;   // how brief a star's flare is within its twinkle (1: an even swell)
const APART = 0.618; // each star's twinkle starts this share of a turn after the last one's
function stars(spec, kit, sources, layer) {
  const [left, right] = spec.span, span = right - left, [low, high] = spec.opacity, [quick, slow] = spec.period;
  const items = spec.stars.map(([x, y, name, size], i) => ({ ...mote(layer, sources[name], spec.z, name), x, y, size, row: spec.row,
    period: quick + (slow - quick) * ((i * APART * 1.7) % 1), phase: (i * APART) % 1 }));
  const set = (item, time, flare) => {
    const size = item.size * (1 + spec.grow * flare), x = left + ((((item.x - left + spec.speed * time) % span) + span) % span);
    Object.assign(item, { w: size, h: size, l: x - size / 2, t: item.y - size / 2, opacity: low + (high - low) * flare });
  };
  return {
    items,
    step: (time) => items.forEach((item) => set(item, time, (0.5 + 0.5 * Math.sin(2 * Math.PI * (time / item.period + item.phase))) ** FLARE)),
    still: () => items.forEach((item) => set(item, 0, 0.6))
  };
}

// A shooting star now and then: a thin streak, bright at its head, that flies a short way and burns out.
const STREAK = 1.8;  // painting px thick
function shoot(spec, kit, sources, layer) {
  const el = Object.assign(document.createElement("div"), { className: "world-piece world-mote world-streak" });
  el.dataset.piece = "streak";
  Object.assign(el.style, { zIndex: String(Math.round(spec.z)), borderRadius: "50% 0 0 50% / 50%",
    background: "linear-gradient(to right, #fff, rgba(255, 255, 255, 0.75) 12%, rgba(255, 255, 255, 0))" });
  layer.append(el);
  const item = { img: el, l: 0, t: 0, w: spec.length, h: STREAK, row: spec.row, opacity: 0, turn: -spec.angle };
  const lean = (spec.angle * Math.PI) / 180, [l, t, r, b] = spec.area;
  return {
    items: [item],
    step(time) {
      const n = Math.floor(time / spec.every), life = (time - n * spec.every) / spec.life;
      if (life >= 1 || n === 0) {
        item.opacity = 0;
        return;
      }
      const random = seeded((spec.seed ?? 7) + n), x = within(random, [l, r]), y = within(random, [t, b]), far = spec.reach * life;
      // turned about its middle, so its head keeps to the line it flies along
      const mid = [x - Math.cos(lean) * (far - spec.length / 2), y + Math.sin(lean) * (far - spec.length / 2)];
      Object.assign(item, { l: mid[0] - spec.length / 2, t: mid[1] - STREAK / 2, opacity: Math.sin(Math.PI * life) ** 0.7 });
    },
    still: () => { item.opacity = 0; }
  };
}

// Blossoms: each lets go somewhere in the area, falls swaying and turning, lies a moment on the ground,
// fades and lets go again. Stacked by the row it lands on, so whatever stands nearer covers it.
function fall(spec, kit, sources, layer) {
  const random = seeded(spec.seed ?? 59);
  const items = Array.from({ length: spec.count }, (_, i) => {
    const name = spec.pieces[i % spec.pieces.length];
    return { ...mote(layer, sources[name], spec.z ?? spec.ground[1], name), name };
  });
  const start = (item, time, first) => {
    const [l, t, r, b] = spec.area, size = within(random, spec.size), [pw, ph] = kit.pieces[item.name].size;
    const land = within(random, spec.ground);
    Object.assign(item, { x0: within(random, [l, r]), y0: first ? within(random, [t, land]) : within(random, [t, b]), land,
      speed: within(random, spec.speed), spin: within(random, [-60, 60]), phase: random() * 2 * Math.PI, born: time,
      w: size, h: (size * ph) / pw, row: land, landed: null });
    if (spec.z === undefined) item.img.style.zIndex = String(Math.round(land));
  };
  let ready = false;
  return {
    items,
    step: (time) => {
      for (const item of items) {
        if (!ready) start(item, time, true);
        const age = time - item.born, y = Math.min(item.land, item.y0 + item.speed * age);
        if (y >= item.land && item.landed === null) item.landed = time;
        const fading = item.landed === null ? 1 : 1 - (time - item.landed) / LAND;
        if (fading <= 0) {
          start(item, time, false);
          continue;
        }
        const sway = item.landed === null ? SWAY[0] * Math.sin((2 * Math.PI * age) / SWAY[1] + item.phase) : SWAY[0] * Math.sin(item.phase);
        Object.assign(item, { l: item.x0 + sway - item.w / 2, t: y - item.h, opacity: Math.min(1, age / 0.6) * fading,
          turn: item.landed === null ? item.spin * age : item.turn });
      }
      ready = true;
    },
    still: () => items.forEach((item) => { item.opacity = 0; })
  };
}

// Ripples (round 61, the Crossroads' well and trough): rings spreading on still water one after another,
// each growing from small to wide and fading as it goes.
function ring(spec, kit, sources, layer) {
  const items = Array.from({ length: spec.count }, (_, i) => {
    const name = spec.pieces[i % spec.pieces.length], [pw, ph] = kit.pieces[name].size;
    return { ...mote(layer, sources[name], spec.z, name), aspect: spec.flat ?? ph / pw, offset: i / spec.count };
  });
  if (spec.within) for (const item of items) item.paint = (v) => {
    item.img.style.clipPath = `polygon(${spec.within.map(([px, py]) => `${((px - item.l) * v.s).toFixed(1)}px ${((py - item.t) * v.s).toFixed(1)}px`).join(", ")})`;
  };
  const [x, row] = spec.at, [from, to] = spec.size, top = spec.opacity ?? 0.8;
  const set = (item, life) => {
    const w = from + (to - from) * life, h = w * item.aspect;
    Object.assign(item, { l: x - w / 2, t: row - h / 2, w, h, row: spec.row ?? row, opacity: top * Math.sin(Math.PI * Math.min(1, life * 1.6)) ** 0.8 * (1 - life) });
  };
  return {
    items,
    step: (time) => items.forEach((item) => set(item, (time / spec.period + item.offset) % 1)),
    still: () => items.forEach((item, i) => (i === 0 ? set(item, STILL_AT) : Object.assign(item, { opacity: 0 })))
  };
}

// Mist (round 64, the Wildwood's): a soft wisp drifting slowly to and fro where it lies, thinning and
// thickening as it goes.
function drift(spec, kit, sources, layer) {
  const [pw, ph] = kit.pieces[spec.piece].size, [x, row] = spec.at, w = spec.width, h = (w * ph) / pw;
  const item = Object.assign(mote(layer, sources[spec.piece], spec.z, spec.piece), { w, h, t: row - h / 2, row: spec.row ?? row });
  const [low, high] = spec.opacity, phase = spec.phase ?? 0;
  const set = (turn) => {
    item.l = x - w / 2 + spec.reach * Math.sin(2 * Math.PI * (turn + phase));
    item.opacity = low + (high - low) * (0.5 + 0.5 * Math.sin(2 * Math.PI * (turn * 2 + phase)));
  };
  return { items: [item], step: (time) => set(time / spec.period), still: () => set(0) };
}

// Clouds passing (quality round 1, 2026-12-18, the Star Dial's doors and sea of clouds): a seamless painted
// strip (tools/cloud-strips.py) sliding sideways through its box, the box's round top cut as a door's arch
// and its top and bottom softened, so it lies on the painting without an edge.
function scroll(spec, kit, sources, layer, base) {
  const [l, t, r, b] = spec.shape ? kit.pieces[spec.shape].box : spec.box;
  const w = r - l, h = b - t, zoom = spec.zoom ?? 1, phase = spec.phase ?? 0;
  const el = Object.assign(document.createElement("div"), { className: "world-piece world-mote world-scroll" });
  el.dataset.piece = spec.tile;
  Object.assign(el.style, { zIndex: String(Math.round(spec.z)), backgroundImage: `url("${new URL(spec.tile, base).href}")`,
    backgroundRepeat: "repeat-x" });
  if (spec.spring !== undefined) {
    const rise = (100 * (spec.spring - t)) / h;
    el.style.borderRadius = `50% 50% 0 0 / ${rise.toFixed(2)}% ${rise.toFixed(2)}% 0 0`;
  }
  // softened: top and bottom (fade), and each side (fadeX), the two masks meeting
  const soft = (dir, [a, b]) => `linear-gradient(${dir}, transparent, #000 ${(a * 100).toFixed(1)}%, #000 ${(100 - b * 100).toFixed(1)}%, transparent)`;
  const sides = Array.isArray(spec.fadeX) ? spec.fadeX : [spec.fadeX, spec.fadeX];
  const masks = [spec.fade && soft("to bottom", spec.fade), spec.fadeX && soft("to right", sides)].filter(Boolean);
  if (spec.shape) {
    masks.push(`url("${sources[spec.shape]}")`);
    el.style.maskSize = el.style.webkitMaskSize = "100% 100%";
  }
  if (masks.length) {
    el.style.maskImage = el.style.webkitMaskImage = masks.join(", ");
    el.style.maskComposite = "intersect";
    el.style.webkitMaskComposite = "source-in";
  }
  layer.append(el);
  const item = { img: el, l, t, w, h, row: spec.row ?? b, opacity: spec.opacity ?? 1, turn: 0, along: phase,
    // its strip as tall as the box (times zoom), slid along by the px it has travelled
    paint: (v) => {
      const tall = h * zoom * v.s;
      el.style.backgroundSize = `auto ${tall.toFixed(1)}px`;
      el.style.backgroundPosition = `${(item.along * v.s).toFixed(1)}px ${((h * v.s - tall) / 2).toFixed(1)}px`;
    } };
  return { items: [item], step: (time) => { item.along = phase + time * spec.speed; }, still: () => { item.along = phase; } };
}

// Drops thrown up where a jet lands (round 2, the Market's fountain): each leaps, arcs and falls back in its own time.
const PULL = 170;   // painting px/s a second
function spray(spec, kit, sources, layer) {
  const items = Array.from({ length: spec.count }, (_, i) => {
    const el = Object.assign(document.createElement("div"), { className: "world-piece world-mote world-drop" });
    el.dataset.piece = "drop";
    Object.assign(el.style, { zIndex: String(Math.round(spec.z)), borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #fff 45%, rgba(214, 232, 244, 0.85))" });
    layer.append(el);
    return { img: el, l: 0, t: 0, w: 0, h: 0, row: spec.at[1], opacity: 0, turn: 0, i, shift: i / spec.count };
  });
  const [x, row] = spec.at, mean = (spec.up[0] + spec.up[1]) / PULL;   // about the seconds one is in the air
  const set = (item, time) => {
    const turns = time / (mean * 1.25) + item.shift, n = Math.floor(turns), random = seeded((spec.seed ?? 11) + 97 * item.i + n);
    const up = within(random, spec.up), out = within(random, [-spec.out, spec.out]), size = within(random, spec.size);
    const age = (turns - n) * mean * 1.25, high = up * age - (PULL * age * age) / 2;
    Object.assign(item, { w: size, h: size * 1.15, l: x + out * age - size / 2, t: row - high - size, opacity: high < 0 ? 0 : spec.opacity ?? 0.95 });
  };
  return { items, step: (time) => items.forEach((item) => set(item, time)), still: () => items.forEach((item) => { item.opacity = 0; }) };
}

const KINDS = { rise, flicker, glow, fall, ring, drift, scroll, stars, shoot, spray };

// specs: world.motes; sources: piece name => url; base: the kit's folder (a scroll's strip is found from it).
// Gives { place(v, by), step(seconds), still(), count }.
export function createMotes({ specs, kit, sources, layer, base }) {
  const sets = specs.map((spec) => {
    const make = KINDS[spec.kind];
    if (!make) throw new Error(`A world's moving detail of an unknown kind: ${spec.kind}`);
    return make(spec, kit, sources, layer, base);
  });
  sets.forEach((set) => set.step(0));   // where they start, for a page opened paused
  const items = sets.flatMap((set) => set.items);
  return {
    count: items.length,
    step: (seconds) => sets.forEach((set) => set.step(seconds)),
    still: () => sets.forEach((set) => set.still()),
    // by(row): the drift at that row now, painting px.
    place(v, by) {
      for (const item of items) {
        const [sx, sy] = by(item.row);
        Object.assign(item.img.style, { width: `${item.w * v.s}px`, height: `${item.h * v.s}px`, opacity: String(item.opacity),
          transform: `translate(${v.x + (item.l + sx) * v.s}px, ${(item.t + sy) * v.s}px)${item.turn ? ` rotate(${item.turn}deg)` : ""}` });
        item.paint?.(v);
      }
    }
  };
}
