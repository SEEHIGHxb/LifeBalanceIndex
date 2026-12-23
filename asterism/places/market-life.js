// The Market's living things (owner, rounds 32 and 35, AGREEMENT.md sections 43 and 47). Always: the gulls
// stand on their posts, breathing, shuffling, looking round and now and then hopping up a wingbeat; the
// black cat sleeps, breathing, and sometimes yawns or stretches; the carp swim slow loops. A click: the
// gulls lift off their posts and settle; the cat stretches and curls back; the carp circle and one leaps.
// Pieces: brief 29's sheets A and B, cut and fitted by tools/cut-region-pieces.py; the engine is
// region-life.js. (The round 3 Market's fountain, lemon tree and pigeons, market-reactions.js, retired
// with its plate in round 33; the file stays.)
import { lifeFor, routine } from "./region-life.js";

// A gull crouches, beats up and out over the water, turns in the air, glides back and lands on its post.
// reach and rise: how far out and up it goes (painting px).
const flight = (reach, rise) => [["gull-crouch", 0.3],
  ["gull-up", 0.18, { to: [reach * 0.12, -rise * 0.35] }], ["gull-down", 0.18, { to: [reach * 0.3, -rise * 0.65] }],
  ["gull-up", 0.18, { to: [reach * 0.55, -rise * 0.9] }], ["gull-down", 0.2, { to: [reach * 0.85, -rise] }],
  ["gull-up", 0.22, { to: [reach, -rise * 0.95], flip: true }], ["gull-down", 0.2, { to: [reach * 0.7, -rise * 0.85], flip: true }],
  ["gull-up", 0.2, { to: [reach * 0.4, -rise * 0.6], flip: true }], ["gull-down", 0.2, { to: [reach * 0.15, -rise * 0.35], flip: true }],
  ["gull-land", 0.3, { to: [0, -4], flip: true }], ["gull-stand", 0.3, { to: [0, 0], flip: true }], ["gull-stand", 0.2]];
const GULL_DAY = routine({ wait: [3, 8], breath: [1.6, 0.015], acts: [
  [3, [["gull-crouch", 0.35], ["gull-stand", 0.2]]],
  [3, [["gull-stand", 2.6, { flip: true }], ["gull-stand", 0.1]]],
  [1, [["gull-crouch", 0.25], ["gull-up", 0.15, { to: [0, -9] }], ["gull-down", 0.15, { to: [0, -13] }], ["gull-up", 0.15, { to: [0, -9] }],
    ["gull-land", 0.25, { to: [0, 0] }], ["gull-stand", 0.2]]]] });
// z: in the rebuilt Market (round 56, layout/market-world.js) each gull stacks just in front of the post it
// stands on (the post's foot row), not at its own feet's row, which is the post's top.
const GULLS = {
  hold: 1.4,
  members: [{ fit: "gull-1", z: 559, still: "gull-crouch", idle: GULL_DAY, keys: flight(100, 75) },
    { fit: "gull-2", z: 519, still: "gull-crouch", start: 0.3, idle: GULL_DAY, keys: flight(110, 85) },
    { fit: "gull-3", z: 485, still: "gull-crouch", start: 0.55, idle: GULL_DAY, keys: flight(90, 70) }]
};

// z: on the stall's counter, so just in front of the stall (its foot row 476), behind the basket below it.
const CAT = {
  hold: 1.6,
  members: [{ fit: "cat", z: 478, still: "cat-yawn",
    idle: routine({ wait: [8, 16], breath: [2.4, 0.025], acts: [[2, [["cat-yawn", 1.2], ["cat-sleep", 0.1]]], [1, [["cat-stretch", 1.0], ["cat-sleep", 0.1]]]] }),
    keys: [["cat-stretch", 1.2], ["cat-yawn", 1.3], ["cat-stretch", 0.4], ["cat-sleep", 0.1]] }]
};

// The first and third carp swim a short loop and come home; the second leaps (side on) and drops back in
// with a ring splash, then swims home.
const loop = (dir) => [["carp-turn", 0.35, { to: [dir * 6, 2] }], ["carp-swim", 0.6, { to: [dir * 20, 3] }],
  ["carp-turn", 0.35, { to: [dir * 24, 1], flip: true }], ["carp-swim", 0.9, { to: [dir * 2, -3], flip: true }],
  ["carp-turn", 0.35, { to: [-dir * 3, 0] }], ["carp-swim", 0.4, { to: [0, 0] }]];
const LEAP = [["carp-turn", 0.3, { to: [-6, 1] }], ["carp-swim", 0.3, { to: [-12, 1] }],
  ["carp-leap", 0.3, { to: [-18, -22], turn: -0.2 }], ["carp-leap", 0.3, { to: [-26, -14], turn: 0.25 }],
  [null, 0.35, { to: [-28, 2], turn: 0 }], ["carp-turn", 0.35, { to: [-30, 1], flip: true }],
  ["carp-swim", 0.8, { to: [-4, 0], flip: true }], ["carp-turn", 0.3, { to: [0, 0] }], ["carp-swim", 0.2]];
// Always: a slow swim out and back on its own side (round 36: nose first, the first two swam into each
// other). ahead: the way the carp faces as painted (1 right, -1 left; the sheet's carp face left, and the
// first is fitted mirrored); way: the way it swims out, away from its neighbours (turning about first when
// that is behind it); reach: [min, max] painting px; dy: how far it drifts across the basin meanwhile.
const drift = (ahead, way, [low, high], dy = 0) => (rand) => {
  const reach = low + rand() * (high - low), s = 1 + rand() * 0.4, back = way !== ahead;
  const keys = back ? [["carp-turn", 0.5 * s, { to: [way * 2, 0], flip: true }]] : [];
  keys.push(["carp-swim", 1.1 * s, { to: [way * reach * 0.5, dy * 0.6], flip: back }], ["carp-swim", 1.0 * s, { to: [way * reach, dy], flip: back }],
    ["carp-turn", 0.5 * s, { to: [way * (reach + 3), dy * 0.8], flip: !back }], ["carp-swim", 1.2 * s, { to: [way * reach * 0.45, dy * 0.3], flip: !back }],
    ["carp-swim", 1.0 * s, { to: [way * 2, 0], flip: !back }]);
  if (!back) keys.push(["carp-turn", 0.5 * s, { to: [0, 0] }]);
  keys.push(["carp-swim", 0.8 * s, { to: [0, 0] }]);
  return keys;
};
// alpha: the pool shows through them a little, so they swim in it, not on it (as Still Water's koi; round 2).
const CARP_LOOK = { alpha: 0.86 };
const CARP = {
  hold: 1.4,
  roam: [24, 6, 24, 6],
  members: [{ fit: "carp-1", ...CARP_LOOK, still: "carp-turn", idle: drift(1, -1, [10, 16]), keys: loop(1) },
    { fit: "carp-2", ...CARP_LOOK, still: "carp-leap", idle: drift(-1, 1, [6, 10], 2), keys: LEAP },
    { fit: "carp-2", rest: null, keys: [[null, 1.15, { to: [-28, 3] }], ["splash", 0.12], ["splash", 0.7, { opacity: 0 }]] },
    { fit: "carp-3", ...CARP_LOOK, still: "carp-turn", start: 0.2, idle: drift(-1, 1, [6, 10], -3), keys: loop(-1) }]
};

export const createReactions = lifeFor(new URL("./market/pieces/", import.meta.url),
  { gulls: GULLS, cat: CAT, carp: CARP });
