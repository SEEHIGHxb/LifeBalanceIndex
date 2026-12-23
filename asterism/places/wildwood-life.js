// The Wildwood's living things (owner, rounds 32 and 35, AGREEMENT.md sections 43 and 47). Always: the
// hornbill perches, breathing, looks round, hops a little up its branch and calls; the egrets stand in the
// paddy, look round and now and then hop up a wingbeat; the buffalo lies breathing, flicking its ears and
// sometimes lifting its head. A click: the hornbill hops along its branch and calls; the two egrets lift and
// resettle in the paddy; the buffalo flicks its ears, lifts its head and lies back. Pieces: brief 29's
// sheets A and B, cut and fitted by tools/cut-region-pieces.py; the engine is region-life.js.
import { lifeFor, routine } from "./region-life.js";

// Two hops up the branch (it rises a little to the right), a call, a turn, two hops back, a turn home.
const HORNBILL = {
  hold: 1.6,
  members: [{ fit: "hornbill", still: "hornbill-call",
    idle: routine({ wait: [2, 5], breath: [1.6, 0.015], acts: [
      [2, [["hornbill-perch", 2.5, { flip: true }], ["hornbill-perch", 0.1]]],
      [2, [["hornbill-hop", 0.25, { to: [6, -5] }], ["hornbill-perch", 1.2, { to: [8, -2] }], ["hornbill-perch", 0.25, { flip: true }],
        ["hornbill-hop", 0.25, { to: [0, -3], flip: true }], ["hornbill-perch", 0.2, { to: [0, 0], flip: true }], ["hornbill-perch", 0.15]]],
      [1, [["hornbill-call", 1.0], ["hornbill-perch", 0.1]]]] }),
    keys: [["hornbill-hop", 0.3, { to: [10, -8] }], ["hornbill-perch", 0.2, { to: [16, -3] }],
      ["hornbill-hop", 0.25, { to: [26, -10] }], ["hornbill-perch", 0.2, { to: [32, -5] }], ["hornbill-call", 1.4],
      ["hornbill-perch", 0.3, { flip: true }], ["hornbill-hop", 0.25, { to: [18, -8], flip: true }],
      ["hornbill-perch", 0.2, { to: [14, -2], flip: true }], ["hornbill-hop", 0.25, { to: [4, -6], flip: true }],
      ["hornbill-perch", 0.2, { to: [0, 0], flip: true }], ["hornbill-perch", 0.25]] }]
};

// Each egret lifts off ahead of itself (dir: its facing), turns in the air, glides back and lands where it
// stood; the second a moment after the first.
const flight = (dir, reach) => [["egret-lift", 0.35, { to: [dir * 8, -16] }], ["egret-fly", 0.6, { to: [dir * reach * 0.65, -62] }],
  ["egret-fly", 0.5, { to: [dir * reach, -74] }], ["egret-lift", 0.35, { to: [dir * reach * 0.94, -70], flip: true }],
  ["egret-fly", 0.8, { to: [dir * reach * 0.35, -52], flip: true }], ["egret-land", 0.5, { to: [0, -12], flip: true }],
  ["egret-stand", 0.3, { to: [0, 0], flip: true }], ["egret-stand", 0.25]];
const EGRET_DAY = routine({ wait: [3, 7], breath: [1.8, 0.012], acts: [
  [2, [["egret-stand", 3, { flip: true }], ["egret-stand", 0.1]]],
  [1, [["egret-lift", 0.3, { to: [0, -8] }], ["egret-land", 0.3, { to: [0, -2] }], ["egret-stand", 0.2, { to: [0, 0] }]]]] });
const EGRETS = {
  hold: 1.4,
  members: [{ fit: "egret-1", still: "egret-lift", idle: EGRET_DAY, keys: flight(1, 85) },
    { fit: "egret-2", still: "egret-lift", start: 0.25, idle: EGRET_DAY, keys: flight(-1, 70) }]
};

const BUFFALO = {
  hold: 1.6,
  members: [{ fit: "buffalo", shadow: 0.52, shadowAt: [0, 0.012], cast: true, z: 763, still: "buffalo-up",
    idle: routine({ wait: [4, 9], breath: [2.6, 0.015], acts: [
      [3, [["buffalo-turn", 0.35], ["buffalo-rest", 0.25], ["buffalo-turn", 0.3], ["buffalo-rest", 0.1]]],
      [1, [["buffalo-up", 1.6], ["buffalo-rest", 0.1]]]] }),
    keys: [["buffalo-turn", 0.4], ["buffalo-rest", 0.15], ["buffalo-turn", 0.3], ["buffalo-up", 1.4], ["buffalo-turn", 0.5],
      ["buffalo-rest", 0.1]] }]
};

export const createReactions = lifeFor(new URL("./wildwood/pieces/", import.meta.url),
  { hornbill: HORNBILL, egrets: EGRETS, buffalo: BUFFALO });
