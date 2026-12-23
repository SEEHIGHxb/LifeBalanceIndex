// The painted regions' living things (AGREEMENT.md sections 41, 43 and 47), one engine for all of them:
// each region gives only data (commons-life.js and the others). Its pieces are cut by
// tools/cut-region-pieces.py into <region>/pieces/, with `fit`: where each painted thing stood on the
// approved painting, measured (its anchor's place, scale and facing).
//
// Since round 35 (owner, 2026-12-01) the animals never stand frozen: each member plays its `idle` routine
// over and over while motion is on (it breathes, looks round, pecks, swims, flies its loops; kites sway on
// their strings). A click plays the part's reaction from wherever the routine has it, then the routine
// starts again. With reduced motion, or with motion paused (region-page.js), every thing rests in its
// painted pose, and a click holds its `still` pose (reduced) or plays its reaction (paused).
//
// A part (one click spot): { members, hold, pad?, box?, roam? } (roam: [left, up, right, down] painting px
// its routine wanders, added to its click box). A member: { fit, rest?, start?, keys, idle?, still?,
// shadow?, shadowAt?, cast?, wade?, feet?, mirror?, blend?, flat?, alpha?, z?, cover?, at?, scale? } (scale: times its fitted size; at: painting px it flies from instead of where it is painted, for a
// flyer kept clear of the title card and the buttons in every window; cast: the darker, flatter pool of a place in full sun; shadowAt: [dx, dy], the shadow moved off the body's middle by these
// shares of its width, toward the side the place's light throws it; long: in a place with a low sun (its layout's
// `sun`), it throws its own long shadow too, sun-cast.js; "side": a broad body drawn from its side). keys: [[pose, seconds, move?]], move: { to: [dx, dy] (painting px from home,
// reached by the key's end, eased), turn (radians), opacity (0 to 1), grow (its height, 1 as fitted: a
// breath), flip (true: facing the other way from its fitted facing) }; a key without `to` stays where the
// last left it; even: true moves at one speed (a step of a longer path), not easing in and out. When the keys end the member rests at home again, so the last keys walk or fly it back.
// idle: keys, or (rand, member) => keys for one round of its routine (start and end at home); routine()
// below makes the usual one. A member with `rest: null` shows only while it plays (a splash, a ripple: it
// borrows its `fit`'s place and scale), and a key whose pose is null hides it for that while. A `cover`
// member is a piece of the plate drawn in front of the others (the Crossroads' trough wall): always shown,
// never clicked. A fit may carry `turn` (radians, round the anchor; the Lookout's kites lean in the wind).
// A fit with a `knot` (round 36: the Lookout's kites) is a kite anchored where its string meets it: its
// string is drawn live from the knot to it each frame, sagging a little, more when the kite drifts nearer
// (member `thread`: the string's width in painting px, else the fit's string width; `knot`: where it is tied,
// painting px, else the fit's).
// Each part's reaction is { box(), busy(), react() }, as the Market's (market-reactions.js).
import { piece, shadow, reactionOf } from "./market-reactions.js";
import { createSunCast } from "./sun-cast.js";
import { cloth } from "./cloth.js";

const SHADOW_FLAT = 0.2;    // a contact shadow's height over its width
const SHADOW_LIFT = 40;     // painting px of lift at which a shadow has faded out
const WADE_FLAT = 0.26;     // a wade ring's height over its width (the water seen at a slant)
const WADE_BREATH = 2.8;    // seconds a wade ring takes to widen and settle back
const MIRROR_WAVE = [0.7, 2.3];   // painting px a reflection sways, and its seconds
const STRING_SAG = 0.025;   // a kite string's sag at its full length, over that length
const STRING_SLACK = 0.7;   // painting px more sag for each px the kite drifts nearer its knot
const SVG = "http://www.w3.org/2000/svg";
const TURN = 2 * Math.PI;
const HOME = { offset: [0, 0], turn: 0, opacity: 1, grow: 1 };

// A kite's string: an SVG line in the layer, drawn by drawString.
function string(layer, colour) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("width", "1");
  svg.setAttribute("height", "1");
  svg.setAttribute("aria-hidden", "true");
  svg.style.overflow = "visible";
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", colour);
  path.setAttribute("stroke-linecap", "round");
  svg.append(path);
  layer.append(svg);
  return { svg, path };
}

// From the knot to the kite at `at` (painting px), hanging below the straight line by its sag.
function drawString(m, at, v, z) {
  const [kx, ky] = m.knot, dx = at[0] - kx, dy = at[1] - ky, length = Math.hypot(dx, dy) || 1;
  const sag = STRING_SAG * length + Math.max(0, m.stringLength - length) * STRING_SLACK;
  const down = dx / length >= 0 ? 1 : -1;   // the side of the line that faces the ground
  const cx = (kx + at[0]) / 2 - down * (dy / length) * 2 * sag, cy = (ky + at[1]) / 2 + down * (dx / length) * 2 * sag;
  const X = (x) => (v.x + x * v.s).toFixed(1), Y = (y) => (y * v.s).toFixed(1);
  m.string.path.setAttribute("d", `M${X(kx)} ${Y(ky)} Q${X(cx)} ${Y(cy)} ${X(at[0])} ${Y(at[1])}`);
  m.string.path.setAttribute("stroke-width", Math.max(1, m.threadWidth * v.s).toFixed(2));
  m.string.svg.style.zIndex = String(Math.round(z) - 1);
  m.string.svg.hidden = false;
}

export async function loadPieces(folder) {
  const response = await fetch(new URL("sprites.json", folder));
  if (!response.ok) throw new Error(`The pieces in ${folder} did not load (${response.status})`);
  const { sprites, fit } = await response.json();
  await Promise.all(Object.values(sprites).map((s) => new Promise((ok, no) => {
    s.href = new URL(s.file, folder).href;
    const image = new Image();
    image.onload = ok;
    image.onerror = () => no(new Error(`${s.file} did not load`));
    image.src = s.href;
    s.image = image;
  })));
  return { sprites, fit };
}

const ease = (p) => p * p * (3 - 2 * p);
const lerp = (a, b, p) => a + (b - a) * p;
const total = (keys) => keys.reduce((sum, [, time]) => sum + time, 0);

// Where a member's keys have it `t` seconds in, setting out from `start` (its home, or where its routine
// had it when a click came): { pose, offset, turn, opacity, grow, flip }, or null once they end.
export function keyAt(keys, t, start = HOME) {
  let from = start.offset, fromTurn = start.turn, fromOpacity = start.opacity, fromGrow = start.grow, end = 0;
  for (const [pose, time, move = {}] of keys) {
    const to = move.to ?? from, turn = move.turn ?? fromTurn, opacity = move.opacity ?? fromOpacity, grow = move.grow ?? fromGrow;
    if (t < end + time) {
      const share = time > 0 ? (t - end) / time : 1, p = move.even ? share : ease(share);
      return { pose, offset: [lerp(from[0], to[0], p), lerp(from[1], to[1], p)], turn: lerp(fromTurn, turn, p),
        opacity: lerp(fromOpacity, opacity, p), grow: lerp(fromGrow, grow, p), flip: Boolean(move.flip) };
    }
    from = to;
    fromTurn = turn;
    fromOpacity = opacity;
    fromGrow = grow;
    end += time;
  }
  return null;
}

// The usual idle routine for an animal at rest: it breathes in its resting pose a while (wait: [min, max]
// seconds; breath: [seconds a breath takes, how much it swells]), then does one of its acts, picked by
// weight ([weight, keys or (rand, member) => keys], starting and ending at home), and starts over.
export function routine({ wait = [2, 6], breath = [1.8, 0.015], acts = [] } = {}) {
  const weights = acts.reduce((sum, [weight]) => sum + weight, 0);
  return (rand, m) => {
    const [period, depth] = breath;
    const breaths = Math.max(1, Math.round((wait[0] + rand() * (wait[1] - wait[0])) / period));
    const keys = [];
    for (let i = 0; i < breaths; i++) keys.push([m.rest, period * 0.45, { grow: 1 + depth }], [m.rest, period * 0.55, { grow: 1 }]);
    let pick = rand() * weights;
    for (const [weight, act] of acts) {
      pick -= weight;
      if (pick < 0) {
        keys.push(...(typeof act === "function" ? act(rand, m) : act));
        break;
      }
    }
    return keys;
  };
}

// A sprite's box on the plate when its anchor stands at [x, y], scaled by k (height by k x stretch),
// mirrored round the anchor when flipped.
export function boxOf(s, [x, y], k, flip = false, stretch = 1) {
  const [ax, ay] = s.anchor, left = flip ? s.size[0] - ax : ax;
  return [x - left * k, y - ay * k * stretch, x + (s.size[0] - left) * k, y + (s.size[1] - ay) * k * stretch];
}
const union = (boxes, pad) => [Math.min(...boxes.map((b) => b[0])) - pad, Math.min(...boxes.map((b) => b[1])) - pad,
  Math.max(...boxes.map((b) => b[2])) + pad, Math.max(...boxes.map((b) => b[3])) + pad];

function memberOf(layer, pieces, m) {
  const f = pieces.fit[m.fit];
  if (!f) throw new Error(`No fitted place for "${m.fit}"`);
  const rest = m.rest === null ? null : m.rest ?? f.sprite;
  const built = { start: 0, ...m, layer, sprites: pieces.sprites, home: m.at ?? f.at, k: f.k * (m.scale ?? 1), flip: Boolean(f.flip), stretch: m.stretch ?? f.stretch ?? 1, lean: f.turn ?? 0, rest,
    sprite: m.cloth ? cloth(layer, pieces.sprites, m.cloth) : piece(layer, pieces.sprites, "animal"), shade: m.shadow ? shadow(layer, m.cast) : null,
    ring: m.wade ? shadow(layer, false, "wade-ring") : null, below: m.mirror ? piece(layer, pieces.sprites, "animal is-mirrored") : null,
    ghost: m.blend ? piece(layer, pieces.sprites, "animal") : null, shown: null, fading: null,
    idleKeys: null, idleAt: 0, lastIdle: null, run: 0, doneRun: 0, from: HOME };
  // The body's middle, across, from the anchor: a piece turns round it (mirroring round a rump anchor
  // would jump it a body length), and its shadow sits under it.
  const b = boxOf(pieces.sprites[rest ?? f.sprite], built.home, built.k, built.flip, built.stretch);
  built.middle = (b[0] + b[2]) / 2 - built.home[0];
  // feet: the share of its width where its legs stand (else its middle): the ring lies round them
  built.stand = m.feet === undefined ? built.middle : b[0] + (b[2] - b[0]) * m.feet - built.home[0];
  if (m.wade) built.ringSize = [(b[2] - b[0]) * m.wade, (b[2] - b[0]) * m.wade * WADE_FLAT];
  if (m.shadow) {
    built.shadowSize = [(b[2] - b[0]) * m.shadow, (b[2] - b[0]) * m.shadow * SHADOW_FLAT];
    built.shadowShift = (m.shadowAt ?? [0, 0]).map((d) => d * (b[2] - b[0]));
  }
  if (f.knot) {
    built.knot = m.knot ?? f.knot;
    built.string = string(layer, f.string?.colour ?? "#f2f2f7");
    built.stringLength = Math.hypot(built.home[0] - built.knot[0], built.home[1] - built.knot[1]);
    built.threadWidth = m.thread ?? (f.string?.width ?? 2) * f.k;
  }
  return built;
}

// Where its routine has a member now (a fresh round when the last one ends), or null when it rests.
function idleState(m, now, moving) {
  if (!m.idle || !moving) {
    m.idleKeys = null;
    return null;
  }
  if (!m.idleKeys || now - m.idleAt >= total(m.idleKeys)) {
    const keys = typeof m.idle === "function" ? m.idle(Math.random, m) : m.idle;
    if (total(keys) <= 0) return null;
    m.idleKeys = keys;
    m.idleAt = now;
  }
  return keyAt(m.idleKeys, now - m.idleAt);
}

// local: seconds into the part's reaction for this member (null: none playing); run: which click it is.
function draw(m, local, run, part, { reduced, moving, now }, v) {
  let state = null, playing = null;   // playing: how far into its reaction (0 to 1), for a cloth's gust
  if (local !== null && local >= 0 && m.doneRun !== run) {
    if (reduced) {
      state = local < part.hold ? { ...HOME, pose: m.still ?? m.rest, flip: false } : null;
    } else {
      if (m.run !== run) {   // the click reaches this member: it sets out from where its routine had it
        m.run = run;
        m.from = m.lastIdle ?? HOME;
        if (m.flat) m.from = { ...m.from, turn: m.from.turn - TURN * Math.round(m.from.turn / TURN) };   // the same heading, the short way round
      }
      state = keyAt(m.keys, local, m.from);
      if (state) playing = local / total(m.keys);
    }
    if (!state) {   // its keys are over: back to its routine, from the start
      m.doneRun = run;
      m.idleKeys = null;
    }
  }
  if (!state) {
    state = idleState(m, now, moving);
    m.lastIdle = state;
  }
  const { pose, offset, turn, opacity, grow, flip } = state ?? { ...HOME, pose: m.rest, flip: false };
  if (!pose) {
    m.sprite.hide();
    m.shade?.hide();
    m.thrown?.hide();
    m.ring?.hide();
    m.below?.hide();
    m.ghost?.hide();
    m.shown = null;
    if (m.string) m.string.svg.hidden = true;
    return;
  }
  const x = m.home[0] + offset[0];
  const at = [x + (flip ? 2 * m.middle : 0), m.home[1] + offset[1]];
  const z = m.z ?? m.home[1];
  const look = { k: m.k, flip: m.flip !== flip, turn: m.lean + turn, opacity: opacity * (m.alpha ?? 1), stretch: m.stretch * grow, z, flat: m.flat ?? 1 };
  if (m.cloth) look.wave = moving && !reduced ? { now, gust: playing === null ? 0 : Math.sin(Math.PI * playing) } : null;
  m.sprite.put(pose, at, v, look);
  if (m.below) {   // mirror: how strongly the still water shows it, turned over at its feet, swaying a little
    const sway = moving && !reduced ? MIRROR_WAVE[0] * Math.sin((2 * Math.PI * now) / MIRROR_WAVE[1]) : 0;
    if (offset[1] > -2) m.below.put(pose, [at[0] + sway, at[1]], v, { ...look, turn: -look.turn, opacity: look.opacity * m.mirror, z: z - 2, upside: true });
    else m.below.hide();
  }
  if (m.ghost) blended(m, pose, look, at, v, moving && !reduced ? now : null);
  if (m.string) drawString(m, at, v, z);
  if (m.long && v.sun) throwLong(m, pose, look, at, v);
  if (m.shade) {
    const lift = Math.max(0, -offset[1]);
    const fade = Math.max(0, 1 - lift / SHADOW_LIFT);
    // the light does not turn with the animal, so neither does the shadow's shift
    const [sx, sy] = m.shadowShift;
    if (fade > 0) m.shade.put([x + m.middle + sx, m.home[1] + sy], m.shadowSize.map((d) => d * (0.6 + 0.4 * fade)), v, fade, z - 1);
    else m.shade.hide();
  }
  if (m.ring) {   // wade: the water round its legs, widening and settling while things move
    const breath = moving && !reduced ? Math.sin((2 * Math.PI * now) / WADE_BREATH) : 0;
    const legs = flip ? 2 * m.middle - m.stand : m.stand;
    if (offset[1] > -2) m.ring.put([x + legs, m.home[1] + offset[1]], m.ringSize.map((d) => d * (1 + 0.1 * breath)), v, 0.75 - 0.15 * breath, z - 1);
    else m.ring.hide();
  }
}

// long: the outline of its drawing thrown on the ground by the low sun, from where its feet would stand under it.
function throwLong(m, pose, look, at, v) {
  m.thrown ??= createSunCast(m.layer, v.sun);
  const s = m.sprites[pose], [sx, sy] = v.shift(look.z, at[0]);
  const f = look.k * v.s, g = f * look.stretch, lift = (m.home[1] - at[1]) * v.s;
  const [ax, ay] = [s.anchor[0] * f, s.anchor[1] * g];
  m.thrown.put({ src: s.href, left: v.x + (at[0] + sx) * v.s - ax, top: (at[1] + sy) * v.s - ay, width: s.size[0] * f, height: s.size[1] * g,
    foot: [ax, ay + Math.max(0, lift)], mirror: look.flip, side: m.long === "side", scale: v.s, origin: [v.x + sx * v.s, sy * v.s], flat: (m.home[1] - v.lens.horizon) / v.lens.f });
}

// blend: when its drawing changes, the last one fades out over the new one for m.blend seconds, moving with it
// (quality round 1: the koi snapped from swimming to their curled turn in one frame). now: null holds it still.
function blended(m, pose, look, at, v, now) {
  if (m.shown && m.shown.pose !== pose && now !== null) m.fading = { ...m.shown, start: now };
  m.shown = { pose, flip: look.flip };
  const t = m.fading && now !== null ? (now - m.fading.start) / m.blend : 1;
  if (t >= 1) {
    m.fading = null;
    m.ghost.hide();
    return;
  }
  m.ghost.put(m.fading.pose, at, v, { ...look, flip: m.fading.flip, opacity: look.opacity * (1 - t), z: look.z + 1 });
}

function partOf(layer, pieces, part, reduced, clock) {
  const members = part.members.map((m) => memberOf(layer, pieces, m));
  const rested = union(members.filter((m) => m.rest && !m.cover)
    .map((m) => boxOf(pieces.sprites[m.rest], m.home, m.k, m.flip, m.stretch)), part.pad ?? 6);
  const [left, up, right, down] = part.roam ?? [0, 0, 0, 0];
  const box = part.box ?? [rested[0] - left, rested[1] - up, rested[2] + right, rested[3] + down];
  const length = Math.max(...members.map((m) => m.start + (reduced ? part.hold : total(m.keys))));
  const { since, reaction } = reactionOf(box, length, clock);
  let run = 0, lastT = null;
  // Each member's resting box (covers too): where a walking keeper must not stand (keeper-walk.js).
  const rests = members.filter((m) => m.rest).map((m) => boxOf(pieces.sprites[m.rest], m.home, m.k, m.flip, m.stretch));
  return { reaction, rests, update(v, motion) {
    const t = since();
    if (t !== null && (lastT === null || t < lastT)) run += 1;   // a new click
    lastT = t;
    const now = clock();
    members.forEach((m) => draw(m, t === null ? null : t - m.start, run, part, { reduced, moving: !reduced && motion(), now }, v));
  } };
}

// A region's createReactions from its pieces' folder and its parts ({ id: part }), for region-page.js:
// createReactions({ layer, reduced, clock, motion }) gives { reaction(id), update(view) }. motion(): true
// while the routines may play (region-page.js's pause button); reduced motion always keeps them still.
export function lifeFor(folder, parts) {
  return async function createReactions({ layer, reduced, clock, motion = () => true }) {
    const pieces = await loadPieces(folder);
    const built = Object.fromEntries(Object.entries(parts).map(([id, part]) => [id, partOf(layer, pieces, part, reduced, clock)]));
    return {
      reaction: (id) => built[id]?.reaction ?? null,
      rests: () => Object.values(built).flatMap((p) => p.rests),
      update(v) { Object.values(built).forEach((p) => p.update(v, motion)); }
    };
  };
}
