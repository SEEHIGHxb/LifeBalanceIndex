// The Still Water's living things (owner, rounds 32 and 35, AGREEMENT.md sections 43 and 47). Always: the
// egret stands in the shallows, breathing, poising its neck, shifting a step, looking round and now and then
// striking; the kingfisher perches, looks round and bobs up a wingbeat; the koi swim slow loops of their
// own. A click: the egret steps and spears at the water; the kingfisher dives from its post and comes back;
// the white and black koi circle each other. Pieces: brief 29's sheets A and B, cut and fitted by
// tools/cut-region-pieces.py; the engine is region-life.js. (The round 3 garden's lake, sparrows and rabbit,
// garden-places.js, retired with its 3D page in round 33; the files stay.)
import { lifeFor, routine } from "./region-life.js";

// A slow step forward, poised, a strike and a second look, then back to where it stood.
const EGRET = {
  hold: 1.6,
  // wade: a ring on the water round its legs (quality round 1: it read as floating on open water); mirror: the
  // lake shows it upside down, as it shows the islets.
  members: [{ fit: "egret", wade: 0.46, feet: 0.345, mirror: 0.34, still: "egret-poise",
    idle: routine({ wait: [3, 7], breath: [2, 0.012], acts: [
      [3, [["egret-poise", 1.4], ["egret-stand", 0.2]]],
      [2, [["egret-step", 0.7, { to: [5, 0] }], ["egret-stand", 1.2], ["egret-step", 0.7, { to: [0, 0] }], ["egret-stand", 0.1]]],
      [2, [["egret-stand", 2.5, { flip: true }], ["egret-stand", 0.1]]],
      [1, [["egret-poise", 0.6], ["egret-strike", 0.3], ["egret-poise", 0.5], ["egret-stand", 0.2]]]] }),
    keys: [["egret-step", 0.6, { to: [8, 0] }], ["egret-stand", 0.3, { to: [12, 0] }], ["egret-poise", 0.7],
      ["egret-strike", 0.35], ["egret-strike", 0.4], ["egret-poise", 0.4], ["egret-stand", 0.5],
      ["egret-step", 0.7, { to: [0, 0] }], ["egret-stand", 0.2]] }]
};

// Off the post, a dive into the lake (a ripple where it goes in), up again with a fish, a turn in the air,
// back onto the post facing home, then the fish is gone and it perches as painted.
const DIVE = [34, 40];   // painting px from the post where it meets the water
const KINGFISHER = {
  hold: 1.6,
  // z: it perches on the fence's post, a cut-out of layout/still-water-world.js (680), so in front of it
  members: [{ fit: "kingfisher", still: "kingfisher-fish", z: 681,
    idle: routine({ wait: [2, 6], breath: [1.4, 0.015], acts: [
      [3, [["kingfisher-perch", 2, { flip: true }], ["kingfisher-perch", 0.1]]],
      [2, [["kingfisher-fly", 0.2, { to: [0, -7] }], ["kingfisher-perch", 0.2, { to: [0, 0] }]]]] }),
    keys: [["kingfisher-fly", 0.3, { to: [12, -16] }], ["kingfisher-dive", 0.35, { to: [DIVE[0] - 2, DIVE[1] - 12] }],
      [null, 0.3, { to: DIVE }], ["kingfisher-fly", 0.3, { to: [30, 8] }], ["kingfisher-fly", 0.3, { to: [22, -14], flip: true }],
      ["kingfisher-fly", 0.3, { to: [6, -8], flip: true }], ["kingfisher-fish", 0.25, { to: [0, 0], flip: true }],
      ["kingfisher-fish", 1.2], ["kingfisher-perch", 0.2]] },
  { fit: "kingfisher", rest: null, z: 681, keys: [[null, 0.62, { to: [DIVE[0], DIVE[1] + 4] }], ["ripple", 0.15], ["ripple", 0.9, { opacity: 0 }]] }]
};

// The koi swim round flattened rings (the pond is seen at a slant), each turned along its path. Both were
// painted facing right. Their homes are where the fit put them (still-water/pieces/sprites.json).
const KOI_HOME = { white: [717, 511], black: [765, 548] };
// The pond lies flat and is seen at a slant: a circle on it shows this share of its depth. The koi turn on it
// (region-life.js `flat`), so one swimming toward you or away looks as short as it should.
const POND_FLAT = 0.45;
const RING = { centre: [741, 529.5], radius: 40, steps: 24, seconds: 4.4, join: 0.7 };
const named = (fish, keys) => keys.map(([time, move]) => [`koi-${fish}`, time, move]);
// A click: one loop round each other on the shared ring (radius: across; heading: along the ring), then home.
function circling(home) {
  const [cx, cy] = RING.centre, r = RING.radius;
  const start = Math.atan2((home[1] - cy) / POND_FLAT, home[0] - cx);
  const at = (a) => [cx + r * Math.cos(a) - home[0], cy + r * POND_FLAT * Math.sin(a) - home[1]];
  const upright = Math.PI * 2 * Math.round((start + Math.PI / 2) / (Math.PI * 2));   // unwound, so it never spins the long way
  const keys = [[RING.join, { to: at(start), turn: start + Math.PI / 2 - upright }]];
  for (let i = 1; i <= RING.steps; i++) {
    const a = start + (i / RING.steps) * 2 * Math.PI;
    keys.push([RING.seconds / RING.steps, { to: at(a), turn: a + Math.PI / 2 - upright, even: true }]);
  }
  return [...keys, [RING.join * 1.4, { to: [0, 0], turn: 2 * Math.PI }]];
}
// Always: each swims a long slow loop on its own side of the pond, in one bend at each end (quality round 3: until
// then they turned about where they were, squashed to a stub), the white one away toward the falls and back, the black
// one toward you, so they never meet. ahead, back: painting px it goes right and left of home; r: the bend's
// radius; way: -1 bends away first, 1 toward you; pace: painting px a second.
const LOOP = { steps: 48, pace: 19 };
const loop = (fish, { ahead, back, r, way }) => (rand) => {
  const on = ahead * (0.7 + 0.3 * rand()), off = back * (0.7 + 0.3 * rand());
  const bend = Math.PI * r, long = on + off, length = 2 * (bend + long), keys = [];
  const at = (d) => {   // d painting px along the loop: where, and heading
    if (d < on) return [[d, 0], 0];
    if (d < on + bend) return round(on, (d - on) / r);
    if (d < on + bend + long) return [[on - (d - on - bend), 2 * r * way * POND_FLAT], Math.PI * way];
    if (d < length - off) return round(-off, Math.PI + (d - on - bend - long) / r);
    return [[d - length, 0], 2 * Math.PI * way];
  };
  const round = (x, a) => [[x + r * Math.sin(a), r * way * POND_FLAT * (1 - Math.cos(a))], a * way];
  const seconds = length / (LOOP.pace * (0.9 + 0.2 * rand()));
  for (let i = 1; i <= LOOP.steps; i++) {
    const [to, turn] = at((i / LOOP.steps) * length);
    keys.push([seconds / LOOP.steps, { to, turn, even: true }]);
  }
  return named(fish, keys);
};
// alpha: the pond shows through them a little, so they swim in it rather than on it (quality round 1: they read as
// stickers).
const KOI_LOOK = { flat: POND_FLAT, alpha: 0.82 };
const KOI = {
  hold: 1.4,
  roam: [38, 16, 24, 16],
  members: [{ fit: "koi-white", ...KOI_LOOK, still: "koi-white", idle: loop("white", { ahead: 22, back: 32, r: 16, way: -1 }), keys: named("white", circling(KOI_HOME.white)) },
    { fit: "koi-black", ...KOI_LOOK, still: "koi-black", idle: loop("black", { ahead: 14, back: 46, r: 16, way: 1 }), keys: named("black", circling(KOI_HOME.black)) }]
};

export const createReactions = lifeFor(new URL("./still-water/pieces/", import.meta.url),
  { egret: EGRET, kingfisher: KINGFISHER, koi: KOI });
