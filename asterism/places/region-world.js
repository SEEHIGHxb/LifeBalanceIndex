// A region rebuilt from its painted kit (round 50, AGREEMENT.md section 63; the Highlands first, brief 41),
// the way the Still Water's kit and Don't Starve Together build a world: the floor is a 3D ground in the
// kit's tiles, every thing stands on it as an upright painted cut-out, and the far view hangs behind.
//
// The camera is the one the keeper's walk already uses (keeper-walk.js groundOf): level, looking at the
// painting's horizon with a shifted lens, so the frame is the lower part of its view. Seen from it, a
// cut-out standing on the ground is only scaled by its depth, never turned, so the cut-outs are plain
// images in the page, stacked by the row their foot stands on (nearer is lower in the frame), sharing that
// stacking with the keeper and the animals (region-page.js puts them all in #life). Only the floor needs
// 3D: three.js draws it, its tiles in true perspective, each laid where the painting has that ground
// (masks drawn in the painting's px and softened at the edges, read back for each point of the ground).
//
// The slight drift (owner, round 50): the camera sways a little side to side and up and down, never
// turning, so near things slide more than far ones. shift(row) says how far, in painting px, a thing
// standing at that row moves now; with reduced motion, or motion paused, it holds still.
import * as THREE from "../vendor/three.module.js";
import { createWater } from "./world-water.js";
import { createWind } from "./world-wind.js";
import { createRigs } from "./world-rigs.js";
import { along, hillDepthAt, hillRowAt } from "./world-ground.js";
import { MASK, buildFloor, floorMasks, groundOf, maskAt } from "./world-floor.js";
import { createRipples, lipAt, shoreAlong } from "./world-shore.js";
import { createMotes } from "./world-motes.js";

const FRAME_ROWS = 941;           // the painting's height: the drift is given at its bottom row
const COBBLE_STEP = 0.72;         // of a cobble's length between cobbles along the path's edges (they touch)
// A thing's contact shadow on the ground (round 52; the painting grounds every thing in a soft dark pool,
// as the keeper's and the animals' .contact-shadow do): across, a share of where it stands (its kit
// `base`); deep, a share of a ground circle's look from the camera; back, how much of it lies behind the
// foot; sun, its slide left (the sun is on the right). The water and the path's cobbles cast none.
const SHADOW = { wide: 1.15, deep: 0.8, back: 0.62, sun: -0.1 };
// Brief 44's painted shadows (round 54, world.shadows): each kind's width and depth as shares of the code
// pool's (the painted ones fade out over a wide soft edge); back: the share of a painted one behind its
// thing's foot (the rest lies in front, where it shows); a left-cast one's darkest part (dark, a share
// across it, measured on Sheet K) lies under its thing's left side (at, a share of where it stands), so
// it darkens the base and stretches left (the sun is on the right).
const CAST = { round: [1.4, 1.5], left: [1.8, 1.3], long: [1.1, 1.4], back: 0.5, dark: 0.75, at: 0.25 };
// The painted shadows are the grass's own shade, so a shadow whose front part (from its thing's foot down),
// or a thing whose foot, lies more than this share on the path stays the CSS pool, which darkens stone
// without turning it green.
const ON_PATH = 0.25;
const NO_SHADOW = /^(cobble|foam|cascade|run)/;
const FLAT = 2;                   // the depth row flat ground pieces (the path's stones) stack at: under all
const RING_BACK = 0.62;           // a foam ring's share behind the rock's foot (the rock hides that part)
// The grass scattered over the turf (round 52) keeps to where the masks are this sure of grass, and off the
// path and the lake by this much.
const ON_GRASS = 0.9, OFF = 0.05;
// The terrace walls laid stone section by section along their foot lines (brief 42's pieces): an end
// stone where an end shows, long sections with a short one every third between, stretched together to fit.
const WALL = { long: "wall-long", short: "wall-short", left: "wall-end-l", right: "wall-end-r", lap: 0.03 };

const loadImage = (src) => new Promise((ok, no) => {
  const image = new Image();
  image.onload = () => ok(image);
  image.onerror = () => no(new Error(`${src} did not load`));
  image.src = src;
});

// --- Where things stand: frame boxes from the layout ------------------------------------------------
// A piece's box in painting px ({ l, t, w, h }), its depth row, its facing, the row its foot stands on and
// the span it stands on (its kit `base`, painting px). A boxed piece may turn (degrees, clockwise, round its
// middle): the Market's harbour kerb follows the painted wall's slope, steeper than the kit's kerb. `row`: the
// ground row a boxed piece stands on and moves with, where its box ends lower (a cut with a long kerb).
function placed(entry, piece) {
  const flip = Boolean(entry.flip);
  const box = entry.box ?? (entry.foot ? null : piece.box);   // a stand-in stands where the kit cut it from
  const [pw, ph] = piece.size, [b0, b1] = piece.base ?? [0, pw];
  const span = (l, k) => (flip ? [l + (pw - b1) * k, l + (pw - b0) * k] : [l + b0 * k, l + b1 * k]);
  if (box) {
    const [l, t, r, b] = box;
    return { l, t, w: r - l, h: b - t, z: entry.z ?? b, flip, foot: entry.row ?? b, base: span(l, (r - l) / pw), turn: entry.turn };
  }
  const [fu, fv] = piece.foot;
  const k = entry.height ? entry.height / fv : entry.width / pw;
  const u = flip ? pw - fu : fu;
  const [x, y] = entry.foot;
  const l = x - u * k;
  return { l, t: y - fv * k, w: pw * k, h: ph * k, z: entry.z ?? y, flip, foot: y, base: span(l, k) };
}

// How flat a ground circle looks at a row: its height over its width (the camera is level).
const flatness = (row, { f, horizon }) => (row - horizon) / f;

// A soft dark pool on the ground under a thing, in its depth (drawn just under it). With painted shadows
// (casts: world.shadows, round 54) walls and steps cast a long low one, low plants a round pool and
// everything else standing one stretching left; without, the pool is drawn in CSS (.world-shadow).
function shadowOf(thing, lens, casts) {
  const [x0, x1] = thing.base, w = (x1 - x0) * SHADOW.wide, h = w * flatness(thing.foot, lens) * SHADOW.deep;
  const pool = { kind: "shadow", l: (x0 + x1) / 2 - w / 2 + SHADOW.sun * w, t: thing.foot - SHADOW.back * h, w, h,
    z: thing.z, foot: thing.foot, base: thing.base };   // foot and base: it moves with the drift as its thing does
  if (!casts) return pool;
  const kind = casts.lying.test(thing.name) ? "long" : casts.low.test(thing.name) ? "round" : "left";
  const names = casts[kind], name = names[Math.floor(casts.random() * names.length)];
  const [width, depth] = [w * CAST[kind][0], h * CAST[kind][1]];
  const l = kind === "left" ? x0 + CAST.at * (x1 - x0) - CAST.dark * width : (x0 + x1) / 2 - width / 2;
  const t = thing.foot - CAST.back * depth;
  const onPath = Math.max(casts.pathUnder(l, width, [thing.foot, t + depth]),   // the part in front, where it shows
    casts.pathUnder(x0, x1 - x0, [thing.foot, thing.foot]));                      // and what it stands across (an arch)
  if (onPath > ON_PATH) return pool;
  return { ...pool, name, l, w: width, h: depth, t, flip: false };
}

// The painted foam ring round a rock standing in the lake, `across` times as wide as the rock stands.
function ringOf(thing, across, lens) {
  const [x0, x1] = thing.base, w = (x1 - x0) * across, h = w * flatness(thing.foot, lens);
  return { name: "foam-ring", l: (x0 + x1) / 2 - w / 2, t: thing.foot - RING_BACK * h, w, h, z: thing.z, flip: false,
    foot: thing.foot, base: thing.base };
}

// A rock's reflection in the lake: the rock turned over about its foot, faint (CSS .world-reflection).
function reflectionOf(thing) {
  return { ...thing, kind: "reflection", t: 2 * thing.foot - thing.t - thing.h };
}

// A thing's painted shadow, as the Market lays them (brief 45's Sheet H, round 56): the shadow piece flat on
// the ground with its contact (kit.json, where its thing stands on it) at the thing's foot, or at `at`,
// `width` painting px wide; under everything standing (z FLAT + 1 unless set), moving with its thing.
function castOf(thing, { piece: name, width, at, z = FLAT + 1, opacity, flip = false }, kit) {
  const p = kit.pieces[name], [x0, x1] = thing.base, k = width / p.size[0];
  const [cx, cy] = p.contact ?? p.foot, u = flip ? p.size[0] - cx : cx;
  const [ax, ay] = at ?? [(x0 + x1) / 2, thing.foot];
  return { kind: "shadow", name, l: ax - u * k, t: ay - cy * k, w: width, h: p.size[1] * k, z, flip, opacity,
    foot: thing.foot, base: thing.base };
}

// The painting's gold path on its sea (kit.json light, the Market's): (x, row) => its share, 0 to 1.
async function goldOf(url, [w, h]) {
  const image = await loadImage(url);
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.drawImage(image, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h).data;
  return (x, row) => {
    const px = Math.round(x), py = Math.round(row);
    return px < 0 || py < 0 || px >= w || py >= h ? 0 : data[(py * w + px) * 4] / 255;
  };
}

// A small seeded random (mulberry32), so the scattered grass is the same on every visit.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Where a point of level ground (wx m across, gz m away) shows: on the hill if the hill stands in front of
// it in its column (then where the hill has ground that far away), else on the meadow. Gives [x, row] if it
// lands on grass, else null.
function grassAt(world, data, wx, gz) {
  const { f, horizon, cx, eye } = world.lens, x = cx + (f * wx) / gz;
  const foot = world.hill ? along(world.hill.foot, x) : null;
  if (foot && gz >= (f * eye) / (foot[1] - horizon)) {
    const row = hillRowAt(world.hill, world.lens, x, gz), on = row === null ? null : maskAt(data, x, row);
    return on && on.hill >= ON_GRASS && on.path <= OFF ? [x, row] : null;
  }
  const row = horizon + (f * eye) / gz, on = maskAt(data, x, row);
  return on && on.turf >= ON_GRASS && on.path <= OFF && on.lake <= OFF && (!world.hill || on.hill <= OFF)
    && (!world.floor.pool || on.pool <= OFF) ? [x, row] : null;
}

// Whether a stroke lying flat at a foot [x, row] lies on grass all over (quality round 3: strokes near an edge ran on
// over the path, the lake and the valley behind the ridge).
function liesOnGrass(world, data, [x, row], width, height) {
  return [-0.5, 0, 0.5].every((across) => [0, 0.5, 1].every((up) => {
    const on = maskAt(data, x + across * width, row - up * height);
    return on && Math.max(on.turf, on.hill) >= ON_GRASS && on.path <= OFF && on.lake <= OFF && (!world.floor.pool || on.pool <= OFF);
  }));
}

// Whether painting px (x, row) lies inside a polygon (ray casting).
function inside([x, row], polygon) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
    if (yi > row !== yj > row && x < xi + ((xj - xi) * (row - yi)) / (yj - yi)) hit = !hit;
  }
  return hit;
}

// Grass over the ground at an even density per square metre (round 52, the painting's many small tufts and
// white flowers): a jittered grid `step` m apart on the level ground from `near` to `far` m away, each
// point a piece picked by weight, [name, weight, [narrowest, widest] m across], kept where it shows on grass
// and off the path between its cobbles (keepOff: polygons). flat: pieces lying on the ground (brief 43's
// grass strokes), stacked under everything standing.
function scatterOn(world, s, kit, data, keepOff) {
  const { f, cx } = world.lens, random = seeded(s.seed);
  const total = s.pieces.reduce((sum, p) => sum + p[1], 0);
  const out = [];
  for (let gz = s.near; gz < s.far; gz += s.step) {
    const [left, right] = [MASK.x - cx, MASK.x + MASK.w - cx].map((px) => (px * gz) / f);
    for (let wx = left; wx < right; wx += s.step) {
      const [jz, jx, which, size, turn] = [random(), random(), random() * total, random(), random()];
      const z = gz + (jz - 0.5) * s.step, at = grassAt(world, data, wx + (jx - 0.5) * s.step, z);
      if (!at || keepOff.some((polygon) => inside(at, polygon))) continue;
      let pick = s.pieces.at(-1);
      for (let r = which, i = 0; i < s.pieces.length; i++) if ((r -= s.pieces[i][1]) <= 0) { pick = s.pieces[i]; break; }
      const [name, , [w0, w1]] = pick, metres = w0 + (w1 - w0) * size, width = (metres * f) / z, [pw, ph] = kit.pieces[name].size;
      if (s.flat && !liesOnGrass(world, data, at, width, (width * ph) / pw)) continue;
      out.push({ name, ...placed({ foot: at, width, flip: turn < 0.5, z: s.flat ? FLAT : undefined }, kit.pieces[name]) });
    }
  }
  return out;
}

// A terrace wall's sections along its foot line ([x, row, painted px tall]); open: [left, right], an end
// hidden by something in front, so it needs no end stone.
function wallRun(wall, kit) {
  const line = wall.foot, x0 = line[0][0], x1 = line.at(-1)[0];
  const [openLeft, openRight] = wall.open ?? [false, false];
  const at = (x) => along(line, x, true);
  const natural = (name, x) => {
    const p = kit.pieces[name];
    return (at(x)[2] * p.size[0]) / p.foot[1];
  };
  const out = [];
  const lay = (name, l, w) => {
    const p = kit.pieces[name], [, row, px] = at(l + w / 2), k = px / p.foot[1];
    out.push({ name, l, t: row - px, w, h: p.size[1] * k, z: row, flip: false, foot: row, base: [l, l + w] });
  };
  let x = x0;
  if (!openLeft) {
    const w = natural(WALL.left, x0);
    lay(WALL.left, x0, w);
    x += w * (1 - WALL.lap);
  }
  const rightW = openRight ? 0 : natural(WALL.right, x1);
  const end = x1 - rightW * (1 - WALL.lap);
  const names = [];
  for (let used = 0, k = 0; ; k++) {
    const left = end - x - used;
    const name = k % 3 === 2 || natural(WALL.long, x + used) > 1.15 * left ? WALL.short : WALL.long;
    const w = natural(name, x + used) * (1 - WALL.lap);
    if (names.length && w > 1.6 * left) break;
    names.push(name);
    used += w;
    if (used >= end - x) break;
  }
  const natural0 = names.reduce((sum, name, i) => sum + natural(name, x + (i * (end - x)) / names.length) * (1 - WALL.lap), 0);
  const stretch = (end - x) / natural0;
  for (const name of names) {
    const w = natural(name, x) * stretch;
    lay(name, x, w);
    x += w * (1 - WALL.lap);
  }
  if (!openRight) lay(WALL.right, x1 - rightW, rightW);
  return out;
}

// The painted length of a border cobble at a row (between the measured rows, in a straight line).
function cobbleAt(sizes, row) {
  if (row <= sizes[0][0]) return sizes[0][1];
  for (let i = 1; i < sizes.length; i++) {
    const [r0, s0] = sizes[i - 1], [r1, s1] = sizes[i];
    if (row <= r1) return s0 + ((s1 - s0) * (row - r0)) / (r1 - r0);
  }
  return sizes.at(-1)[1];
}

// Cobbles along a line of points, each as long as the painted ones at its row, abutting.
function cobblesAlong(line, { sizes, pieces }, kit, seed) {
  const out = [];
  let n = seed, carry = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    const length = Math.hypot(bx - ax, by - ay);
    let d = carry;
    while (d < length) {
      const p = d / length, x = ax + (bx - ax) * p, y = ay + (by - ay) * p;
      const name = pieces[n % pieces.length], piece = kit.pieces[name];
      const long = cobbleAt(sizes, y);
      out.push({ name, ...placed({ foot: [x, y + 0.3 * long * piece.size[1] / piece.size[0]], width: long, flip: n % 3 === 1 }, piece) });
      // The stone's reach along the edge (an oval as long as `long` and as deep as painted), so stones on a
      // steep stretch of edge touch as they do on a level one.
      const ux = (bx - ax) / length, uy = ((by - ay) / length) * (piece.size[0] / piece.size[1]);
      d += (long / Math.hypot(ux, uy)) * COBBLE_STEP;
      n += 1;
    }
    carry = d - length;
  }
  return out;
}

// Where a line of points running down the frame (rows rising) crosses a row; past its ends, its end's x.
function xAtRow(line, row) {
  if (row <= line[0][1]) return line[0][0];
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    if (row <= by) return ax + ((bx - ax) * (row - ay)) / (by - ay);
  }
  return line.at(-1)[0];
}

// The path's big flat stones (round 52, as painted: two or so across, staggered row on row, between the
// border cobbles), each as wide as the painted ones at its row; gap: the share of a stone's width between it
// and the next (below 0, they overlap); step: the share of a row's depth to the next row. They lie flat, so they stack under
// everything standing (z FLAT) but still move with the drift by the row they lie at.
function paversOn({ left, right, sizes: cobbleSizes }, { from, sizes, pieces, gap, step }, kit) {
  const out = [];
  for (let row = from, band = 0, n = 0; row < FRAME_ROWS + 60; band++) {
    const edge = cobbleAt(cobbleSizes, row) * 0.45;
    const x0 = xAtRow(left, row) + edge, x1 = xAtRow(right, row) - edge, wide = cobbleAt(sizes, row);
    const across = Math.max(1, Math.ceil((x1 - x0) / wide - 0.25)), w = (x1 - x0) / across;
    const shift = band % 2 ? w / 2 : 0;
    let deepest = 0;
    for (let i = band % 2 ? -1 : 0; i < across; i++, n++) {
      const name = pieces[n % pieces.length], piece = kit.pieces[name];
      const l = Math.max(x0, x0 + i * w + shift), r = Math.min(x1, x0 + (i + 1) * w + shift);
      if (r - l < 0.45 * w) continue;
      const width = (r - l) * (1 - gap), h = (width * piece.size[1]) / piece.size[0];
      out.push({ name, ...placed({ foot: [(l + r) / 2, row + h], width, flip: n % 3 === 1, z: FLAT }, piece) });
      deepest = Math.max(deepest, h);
    }
    row += deepest * step;
  }
  return out;
}

// The still camera: level at eye height, its lens shifted so the frame is the view below the horizon. The
// full view is centred on the horizon and reaches the frame's foot, so it is twice that tall; the frame
// starts `half - horizon` rows down it.
function lensCamera({ f, horizon, cx, eye }, [fw, fh]) {
  const half = fh - horizon;
  const camera = new THREE.PerspectiveCamera((2 * Math.atan(half / f) * 180) / Math.PI, fw / (2 * half), 0.5, 5000);
  camera.position.set(0, eye, 0);
  camera.setViewOffset(fw, 2 * half, cx - fw / 2, half - horizon, fw, fh);
  return camera;
}

// --- The world -------------------------------------------------------------------------------------
// layer: where the cut-outs go (#life); canvas: the floor's; url: the layout module (WORLD); frame: the
// painting's size; moving(): whether the drift may play. Gives { backdrop, shift(row), size(v), update(t, v),
// report() }.
// moving(): what lives may move now; steady(): the camera holds still (a keeper is talking), the rest goes on.
export async function createWorld({ layer, canvas, url, frame, reduced, moving = () => true, steady = () => false }) {
  const { WORLD: world } = await import(url);
  const base = new URL(world.kit, new URL("../", url));
  const response = await fetch(new URL("kit.json", base));
  if (!response.ok) throw new Error(`The kit's notes did not load (${response.status})`);
  const kit = await response.json();

  // Each thing, its shadow just before it (so under it at the same depth), and if it stands in the lake its
  // reflection and a foam ring; then the terrace walls section by section, the path's cobbles and the grass.
  // Brief 44 (round 54), when the kit has it: painted shadows, and the lake's rim and ripples (world-shore.js).
  // The Market (brief 45, round 56): a painted shadow only where a thing has one (cast; world.contact false:
  // no CSS pools), reflections of the boats (reflect), and its ripple sets: the sea's, the gold glints on its
  // sunset path (gold: the least share of the path they lie on) and the pool's rings (on: "pool").
  const masks = floorMasks(world.floor, world.hill);
  const random = seeded(world.shore?.ripples.seed ?? 44);
  const put = (entry, name) => placed(entry, kit.pieces[name]);   // a kit piece placed as a layout entry
  const casts = world.shadows && kit.pieces[world.shadows.round[0]]
    ? { ...world.shadows, lying: new RegExp(world.shadows.lying), low: new RegExp(world.shadows.low), random,
      pathUnder: (l, w, [top, bottom]) => Array.from({ length: 27 }, (_, i) => maskAt(masks.data, l + (w * ((i % 9) + 0.5)) / 9,
        top + ((bottom - top) * Math.floor(i / 9)) / 2)?.path ?? 0).reduce((sum, v) => sum + v, 0) / 27 }
    : null;
  const shore = world.shore && kit.pieces[world.shore.lips.curved[0]] ? world.shore : null;
  const contact = world.contact !== false;
  const entries = [];
  const ground = groundOf(world);
  for (const entry of world.pieces) {
    // ground: laid only on that ground (the Still Water's stepping stones are in its painted gravel already)
    if (entry.ground && entry.ground !== ground) continue;
    // trim: the share of its height, from its foot, left out (the Market's quince, quality round 1: its kit pot
    // would show beside the painted planter it stands in).
    // clip: the share of a piece's height, from its top, left out (the Market's fountain steps, round 57:
    // the far side of their ring would show across the pool, which the basin hides in the painting).
    // bob: [px, seconds, degrees] a boat rises and falls and rolls on the water (its reflection the other way)
    const thing = { name: entry.piece, ...placed(entry, kit.pieces[entry.piece]), clip: entry.clip, trim: entry.trim, within: entry.within, opacity: entry.opacity, bob: entry.bob };
    const inLake = Boolean(entry.ring);   // a painted shadow is the grass's: the lake has the reflection
    // On the painting's own ground (world.ground "painted"), the painting's shadows lie in it already.
    if (entry.cast && kit.pieces[entry.cast.piece]) {
      if (ground !== "painted") entries.push(castOf(thing, entry.cast, kit));
    }
    else if (contact && entry.shadow !== false && !NO_SHADOW.test(entry.piece) && !(inLake && casts)) {
      entries.push(shadowOf(thing, world.lens, casts));
    }
    if (entry.reflect || inLake) entries.push(reflectionOf(thing));
    if (inLake && !shore) entries.push(ringOf(thing, entry.ring, world.lens));
    entries.push(thing);
    if (inLake && shore) entries.push(lipAt(thing, entry.ring, world, { place: put, random }));
  }
  for (const wall of world.hill?.walls ?? []) {
    if (wall.lay === false) continue;
    for (const section of wallRun(wall, kit)) entries.push(shadowOf(section, world.lens, casts), section);
  }
  if (world.cobbles) {
    entries.push(...cobblesAlong(world.cobbles.left, world.cobbles, kit, 0), ...cobblesAlong(world.cobbles.right, world.cobbles, kit, 1),
      ...(world.cobbles.more ?? []).flatMap((line, i) => cobblesAlong(line, world.cobbles, kit, i)));   // more: lines that edge no paving
  }
  if (world.pavers && world.cobbles) entries.push(...paversOn(world.cobbles, world.pavers, kit));
  const between = world.cobbles ? [[...world.cobbles.left, ...[...world.cobbles.right].reverse()]] : [];
  between.push(...(world.clear ?? []));   // clear: outlines (painting px) nothing is scattered in
  // ground: scattered only on that ground (the Market's cracks are for the kit's tile, not the painting's cobbles)
  for (const spec of [].concat(world.scatter ?? [])) {
    if (!spec.ground || spec.ground === ground) entries.push(...scatterOn(world, spec, kit, masks.data, between));
  }
  const ripples = [];
  if (shore) {
    entries.push(...shoreAlong(world, { place: put, xAtRow, random, flat: FLAT }));
    const water = { lake: (x, row) => maskAt(masks.data, x, row)?.lake ?? 0, pool: (x, row) => maskAt(masks.data, x, row)?.pool ?? 0 };
    const gold = shore.glints && kit.light?.tile ? await goldOf(new URL(kit.light.file, base).href, frame) : null;
    ["ripples", "glints", "rings"].forEach((set, i) => {
      const spec = shore[set], on = water[spec?.on ?? "lake"];
      if (!spec || !kit.pieces[spec.pieces[0]]) return;
      const lakeAt = spec.gold && gold ? (x, row) => (gold(x, row) >= spec.gold ? on(x, row) : 0) : on;
      const made = createRipples(world, { spec, set, place: put, flat: FLAT, lakeAt,
        random: set === "ripples" ? random : seeded(spec.seed ?? 44 + i) });
      ripples.push(made);
      entries.push(...made.entries);
    });
  }
  const sources = Object.fromEntries(Object.entries(kit.pieces).map(([name, p]) => [name, new URL(p.file, base).href]));
  await Promise.all([...new Set(entries.filter((e) => e.name).map((e) => e.name))].map((name) => loadImage(sources[name])));
  layer.classList.add("world-waiting");   // painted-ui.css hides the pieces until each has its place: the wind and the floor still load
  const cutouts = entries.map((e) => {
    const img = e.kind === "shadow" && !e.name
      ? Object.assign(document.createElement("div"), { className: "world-shadow contact-shadow" })
      : Object.assign(document.createElement("img"), { alt: "", draggable: false, src: sources[e.name],
        className: e.kind === "reflection" ? "world-piece world-reflection" : e.kind === "shadow" ? "world-piece world-cast" : "world-piece" });
    if (e.name) img.dataset.piece = e.name;
    if (e.opacity !== undefined) img.style.opacity = String(e.opacity);
    if ((e.clip || e.trim) && e.kind !== "reflection") img.style.clipPath = `inset(${(e.clip ?? 0) * 100}% 0 ${(e.trim ?? 0) * 100}% 0)`;
    if (e.within) {   // only its part between two columns, painting px (a pot's leaves over a rim, the pot itself behind)
      const [from, to] = e.within.map((x) => Math.max(0, Math.min(100, ((x - e.l) / e.w) * 100)));
      img.style.clipPath = `inset(0 ${100 - to}% 0 ${from}%)`;
    }
    img.style.zIndex = String(Math.round(e.z));
    layer.append(img);
    return { ...e, img };
  });

  // The water and the wind read each piece's own picture: undecoded it had no size, and they stayed still for good.
  await Promise.all(cutouts.filter((c) => c.name).map((c) => c.img.decode().catch(() => {})));

  // The falls and the stream flow as the painting's did (world-water.js); paused or reduced, they stand still.
  let water = null, playing = false;
  if (!reduced && world.water) {
    try {
      water = createWater({ pieces: cutouts.filter((c) => world.water[c.name]), ways: world.water, tune: world.living });
    } catch (error) {
      console.warn("The world's water stays still:", error);
    }
  }

  // What is hung together from separate pieces, each moved by its own weight (world.rigs, world-rigs.js; round 72).
  let rigs = null;
  if (!reduced && world.rigs) {
    try {
      rigs = await createRigs({ cutouts, specs: world.rigs, base });
    } catch (error) {
      console.warn("The world's rigs stay still:", error);
    }
  }

  // The wind in the leaves, flowers, cloth and sails (world.wind, world-wind.js; quality round 1).
  let wind = null;
  if (!reduced && world.wind) {
    try {
      wind = await createWind({ cutouts, specs: world.wind });
    } catch (error) {
      console.warn("The world's wind stays still:", error);
    }
  }

  // The small moving details (world.motes, world-motes.js; round 59): steam, a fire, lanterns, falling
  // blossoms. With reduced motion they stand in a quiet pose; else they start where they are at time 0.
  const motes = world.motes ? createMotes({ specs: world.motes, kit, sources, layer, base }) : null;
  if (reduced) motes?.still();
  else motes?.step(0);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = lensCamera(world.lens, frame);
  const floor = await buildFloor(world, base, masks.texture, kit, frame);
  scene.add(...floor.meshes);

  const { f, eye, horizon } = world.lens;
  const span = FRAME_ROWS - horizon;
  let driftTime = 0, cameraTime = 0, last = null, at = [0, 0];   // at: the drift now, painting px at the bottom row
  // A thing moves by its ground's depth: on the meadow that is its row's; on the hill (round 53) the
  // hill's at that point, nearer than the meadow's at the same row, so it keeps to the 3D hill under it.
  const moves = (row, x) => {
    const gz = x === undefined || !world.hill ? null : hillDepthAt(world.hill, world.lens, x, row);
    return gz ? horizon + (f * eye) / gz : row;
  };
  // shift(row, x): how far (painting px) a thing standing at that row, and column x if given, has moved now.
  const by = (row) => [(at[0] * (row - horizon)) / span, (at[1] * (row - horizon)) / span];
  const shift = (row, x) => by(moves(row, x));
  for (const c of cutouts) c.moves = moves(c.foot ?? c.z, c.base ? (c.base[0] + c.base[1]) / 2 : c.l + c.w / 2);

  // A boat's bob now: [px down, degrees turned], each boat on its own beat (its foot row sets it).
  const bobOf = ({ bob: [px, period, roll], foot, kind }) => {
    const turn = (2 * Math.PI * driftTime) / period + foot * 0.37, way = kind === "reflection" ? -1 : 1;
    return [way * px * Math.sin(turn), way * roll * Math.sin(turn + 1.1)];
  };
  function place(v) {
    for (const c of cutouts) {
      const [sx, sy] = by(c.moves);
      const [dy, roll] = c.bob ? bobOf(c) : [0, 0];
      const turn = (c.turn ?? 0) + roll;
      Object.assign(c.img.style, { width: `${c.w * v.s}px`, height: `${c.h * v.s}px`,
        transform: `translate(${v.x + (c.l + sx) * v.s}px, ${(c.t + sy + dy) * v.s}px)${turn ? ` rotate(${turn.toFixed(3)}deg)` : ""}${
          c.flip ? " scaleX(-1)" : ""}${
          c.kind === "reflection" ? " scaleY(-1)" : ""}` });
    }
    motes?.place(v, by);
    layer.classList.remove("world-waiting");
  }
  // A thing on the ground moves by the drift times its depth's scale: the camera moves the other way.
  function render() {
    camera.position.x = (-at[0] * eye) / span;
    camera.position.y = eye + (at[1] * eye) / span;
    renderer.render(scene, camera);
  }
  if (world.sun?.pool) layer.style.setProperty("--pool", world.sun.pool);   // the soft pools under everybody's feet
  return {
    backdrop: new URL(kit.far.file, base).href,
    lens: world.lens,   // the camera (the page sizes ground pools by it)
    // the low sun that throws the keeper's shadow (sun-cast.js), and the mask of the ground it lights
    sun: world.sun ? { ...world.sun, frame, lit: world.sun.lit && new URL(world.sun.lit, base).href } : null,
    shift,
    size(v) {
      const ratio = Math.min(devicePixelRatio, 2);
      renderer.setPixelRatio(ratio);
      renderer.setSize(frame[0] * v.s, frame[1] * v.s, false);
      // shown at just the px it has (the size above is rounded down to whole ones), so it is never stretched soft
      Object.assign(canvas.style, { width: `${canvas.width / ratio}px`, height: `${canvas.height / ratio}px`,
        imageRendering: ratio === devicePixelRatio ? "pixelated" : "" });   // px for px: at 150% the browser still softened it
      water?.size(v);
      wind?.size(v);
      rigs?.size(v);
      place(v);
      render();
    },
    // Each frame: the drift and the lake's ripples move on while motion plays.
    update(seconds, v) {
      const dt = last === null ? 0 : Math.min(seconds - last, 0.05);
      last = seconds;
      const on = !reduced && moving();
      if (on && dt === 0) return;   // the first frame only starts the clock: shown now, the wind's canvases would have no place yet
      if (on !== playing) {
        playing = on;
        water?.running(on);
        wind?.running(on);
        rigs?.running(on);
      }
      if (!on) return;
      driftTime += dt;
      if (!steady()) cameraTime += dt;
      const { x: [ax, tx], y: [ay, ty] } = world.drift;
      at = [ax * Math.sin((2 * Math.PI * cameraTime) / tx), ay * Math.sin((2 * Math.PI * cameraTime) / ty + 1.3)];
      floor.flow.set(world.lakeFlow[0] * driftTime, world.lakeFlow[1] * driftTime);
      floor.wobble.z = (2 * Math.PI * driftTime) / floor.period;
      if (floor.poolFlow) floor.poolFlow.set(world.poolFlow[0] * driftTime, world.poolFlow[1] * driftTime);
      for (const set of ripples) set.update(cutouts, dt);
      motes?.step(driftTime);
      place(v);
      render();
      water?.draw(driftTime);
      wind?.draw(driftTime);
      rigs?.draw(driftTime);
    },
    living: () => Boolean(water?.isRunning()) || Boolean(wind?.isRunning()) || Boolean(motes && playing),
    report: () => ({ cutouts: cutouts.filter((c) => c.name && c.kind !== "shadow").length,
      shadows: cutouts.filter((c) => c.kind === "shadow").length,
      lips: cutouts.filter((c) => c.name?.startsWith("lip")).length,
      ripples: cutouts.filter((c) => c.ripple !== undefined).length,
      reflections: cutouts.filter((c) => c.kind === "reflection").length,
      glints: cutouts.filter((c) => c.set === "glints").length, rings: cutouts.filter((c) => c.set === "rings").length,
      sea: floor.sea, pool: floor.pool, ground: floor.ground,
      cobbles: cutouts.filter((c) => c.name?.startsWith("cobble")).length,
      pavers: cutouts.filter((c) => c.name?.startsWith("paver")).length,
      strokes: cutouts.filter((c) => c.name?.startsWith("stroke")).length, motes: motes?.count ?? 0, wind: wind?.count ?? 0, rigs: rigs?.count ?? 0,
      drift: at.map((d) => Math.round(d * 10) / 10), time: Math.round(driftTime * 10) / 10, water: Boolean(water?.isRunning()) })
  };
}
