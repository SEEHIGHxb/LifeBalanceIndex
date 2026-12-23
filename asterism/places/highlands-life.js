// The Highlands' living things (owner, rounds 30 and 35, AGREEMENT.md sections 41 and 47). Always: the
// alpacas graze, breathing, the black one now and then lifting its head to chew, the white one stepping or
// standing to look; the banners wave in the wind; the condor circles slowly over the peaks. A click: the
// black alpaca lifts its head and chews while the white one takes a step; a gust snaps both banners out,
// then they settle (moving cloth, cloth.js); the condor glides across the sky in a wide arc and back. Pieces: brief 27's sheets C
// and D, cut and fitted by tools/cut-region-pieces.py (the banners take the painted cloth's length and
// hoist); the engine is region-life.js. (The round 3 Highlands' reactions, highlands-reactions.js, are
// retired; the file stays.)
import { lifeFor, routine } from "./region-life.js";

// The painting's sun is high on the right: each alpaca's shadow is a dark pool as wide as its body, lying out
// to its left (quality round 1: they had faint round ones). Shares of the body's width.
const SUN_LEFT = [-0.22, -0.01];

const ALPACAS = {
  hold: 1.6,
  members: [
    { fit: "black", shadow: 0.55, shadowAt: SUN_LEFT, cast: true, still: "black-chew",
      idle: routine({ wait: [2, 5], breath: [2, 0.012], acts: [
        [3, [["black-up", 1.0], ["black-chew", 0.3], ["black-up", 0.3], ["black-chew", 0.3], ["black-up", 0.6], ["black-graze", 0.1]]],
        [1, [["black-graze", 3, { flip: true }], ["black-graze", 0.1]]]] }),
      keys: [["black-up", 0.6], ["black-chew", 0.25], ["black-up", 0.25], ["black-chew", 0.25], ["black-up", 0.25],
        ["black-chew", 0.25], ["black-up", 0.6]] },
    { fit: "white", shadow: 0.55, shadowAt: SUN_LEFT, cast: true, still: "white-stand", start: 0.3,
      idle: routine({ wait: [3, 6], breath: [2, 0.012], acts: [
        [2, [["white-stand", 1.6], ["white-graze", 0.1]]],
        [2, [["white-step", 0.6, { to: [-3, 0] }], ["white-graze", 2.5], ["white-step", 0.6, { to: [0, 0] }], ["white-graze", 0.1]]]] }),
      keys: [["white-step", 0.6], ["white-stand", 1.6]] }
  ]
};

// Both banners fly from their poles (anchored at the hoist), waving as cloth (cloth.js); a click is a gust, which
// the right one catches a moment later. at, scale, stretch: measured on the approved collage (quality round 3):
// the cloth starts at the pole's right side, 150 and 117 px long, its hoist 126 and 110 px. (The fit had counted
// the cord under each hoist as cloth, so they hung a quarter and two fifths too tall, into the stream's rocks.)
// z: each hangs at its pole's foot row (layout/highlands-world.js), so it drifts with its pole, plus one so
// the cloth always draws in front of the pole (at the same row the page's load order decided, round 56).
const POLE_ROWS = [427, 439];
const CLOTH = { waves: 1.15, swing: 0.045, pace: 0.42, gust: { swing: 1.9, pace: 2.4, lift: 0.1 } };
const PLACED = [{ at: [835, 159], scale: 0.945, stretch: 1.43 }, { at: [1015, 226], scale: 0.904, stretch: 1.6 }];
const GUST = 2.2;   // seconds
const BANNERS = {
  hold: 1.2,
  members: ["banner-1", "banner-2"].map((fit, i) => ({ fit, ...PLACED[i], z: POLE_ROWS[i] + 1, cloth: CLOTH, still: "banner-snap",
    start: i * 0.2, keys: [["banner-gentle", GUST]] }))
};

// From where it was painted (banking, facing right): on to the right, a wide turn, back across the sky
// over the peaks, a few slow beats, a turn, and home. Always: the same circling, smaller and slower.
const soar = (s) => [["condor-glide", 3 * s, { to: [70 * s, -10] }], ["condor-bank", 1.2, { to: [90 * s, 0], flip: true }],
  ["condor-glide", 3.5 * s, { to: [-60 * s, 14], flip: true }], ["condor-beat", 0.6, { to: [-75 * s, 15], flip: true }],
  ["condor-bank", 1.2, { to: [-90 * s, 6] }], ["condor-glide", 3 * s, { to: [0, 0] }]];
const CONDOR = {
  hold: 1.4,
  roam: [80, 0, 80, 16],   // none up: it is painted against the frame's top edge
  // z: far off in the sky (near the horizon's row), behind everything and barely drifting.
  // It circles over the left peaks (quality round 1: from its painted spot, x 1400, its arcs passed under the
  // Map and Pause buttons, which cover the painting right of x 1395 down to row 155 in the windows we fit):
  // its widest reach, a click's 140 px right plus half its 200 px wings, stays left of x 1395. And a little
  // lower, in front of the ridge, so the shortest wide window (which shows the painting from row 77) sees it.
  members: [{ fit: "condor", at: [1150, 140], z: -400, still: "condor-glide", idle: (rand) => soar(0.6 + rand() * 0.3),
    keys: [["condor-glide", 1.4, { to: [110, -18] }], ["condor-bank", 0.7, { to: [140, 0], flip: true }],
      ["condor-glide", 2.2, { to: [-240, 36], flip: true }], ["condor-beat", 0.5, { to: [-290, 40], flip: true }],
      ["condor-bank", 0.7, { to: [-310, 22] }], ["condor-glide", 2.2, { to: [0, 0] }]] }]
};

export const createReactions = lifeFor(new URL("./highlands/pieces/", import.meta.url),
  { alpacas: ALPACAS, banners: BANNERS, condor: CONDOR });
