// The Lookout's living things (owner, rounds 34 to 36, AGREEMENT.md sections 45, 47 and 48). Always: the owl
// perches, breathing, blinking, looking over its shoulder and now and then ruffling; the swifts fly wide
// loops over the city as a flock; the kites drift and tilt on the wind, now and then lifted by a gust. A
// click: the owl turns its head and ruffles its wings; the swifts dart round a tight loop; the kites dip and
// sway. Pieces: brief 30's sheets A and B, cut and fitted by tools/cut-region-pieces.py (each kite's string
// cleared from its piece and drawn live from its knot on the railing); the engine is region-life.js.
import { lifeFor, routine } from "./region-life.js";

const OWL = {
  hold: 1.6,
  // z: it perches on the glass wing's railing, so it stands over the observatory (layout/lookout-world.js, 560)
  members: [{ fit: "owl", still: "owl-look", z: 600,
    idle: routine({ wait: [2, 5], breath: [1.8, 0.012], acts: [
      [4, [["owl-blink", 0.25], ["owl-perch", 0.1]]], [2, [["owl-look", 1.6], ["owl-perch", 0.1]]], [1, [["owl-ruffle", 0.5], ["owl-perch", 0.1]]]] }),
    keys: [["owl-look", 0.9], ["owl-perch", 0.25], ["owl-ruffle", 0.7], ["owl-perch", 0.3], ["owl-blink", 0.35], ["owl-perch", 0.1]] }]
};

// A swift flies once round an upright loop (rx across, ry half its height, painting px; dir 1 sets off to
// the right, -1 to the left) and back home, facing the way it flies: a click darts it round a tight loop,
// and always it cruises round wide, slow ones.
const DART_POSES = ["swift-dart", "swift-bank", "swift-dart", "swift-spread", "swift-glide"];
const CRUISE_POSES = ["swift-glide", "swift-spread", "swift-glide", "swift-bank"];
const LOOP_STEPS = 10;
function loop(rx, ry, dir, step = 0.2, poses = DART_POSES) {
  return Array.from({ length: LOOP_STEPS }, (_, i) => {
    const a = ((i + 1) / LOOP_STEPS) * 2 * Math.PI;
    const across = dir * Math.cos(a - Math.PI / LOOP_STEPS);   // which way it flies in this step
    return [poses[i % poses.length], step, { to: [dir * rx * Math.sin(a), -ry * (1 - Math.cos(a))], flip: across < 0 }];
  });
}
// The three fly as a flock (round 36: apart, their loops crossed and ran off the frame): each round all
// three take the same loop, so each keeps its place in the formation and none crosses another. Loops rise
// at most 2 x 26 px, so the highest swift stays inside the frame.
function flock() {
  const rounds = [];
  return () => {   // one swift's routine: the flock's rounds in turn
    let n = 0;
    return (rand) => {
      rounds[n] ??= loop(70 + rand() * 40, 18 + rand() * 8, rand() < 0.5 ? 1 : -1, 0.45 + rand() * 0.1, CRUISE_POSES);
      if (n >= 2) delete rounds[n - 2];   // the slowest swift is at most a round behind
      return rounds[n++];
    };
  };
}
const together = flock();
// The flock flies 160 px right of and 50 px lower than where it is painted (quality round 1: its widest loops,
// 110 px left of the leftmost swift, passed under the title card, which covers the painting left of about
// x 410 down to row 160 in the windows we fit, and the shortest wide window, which shows the painting from
// row 77, lost its loops' tops); the sky there is as open.
const SWIFT_SIZE = 0.52;   // of their fitted size: as painted they were as big as the kites
const CLEAR = [160, 74];
const DART = loop(64, 26, 1);   // a click: the flock darts round one tight loop, a little apart in time
const SWIFTS = {
  hold: 1.4,
  roam: [115, 50, 115, 8],   // up only as far as the frame's top edge
  members: [{ fit: "swift-1", scale: SWIFT_SIZE, at: [397 + CLEAR[0], 157.5 + CLEAR[1]], still: "swift-dart", idle: together(), keys: DART },
    { fit: "swift-2", scale: SWIFT_SIZE, at: [520 + CLEAR[0], 97.5 + CLEAR[1]], still: "swift-bank", start: 0.15, idle: together(), keys: DART },
    { fit: "swift-3", scale: SWIFT_SIZE, at: [599.5 + CLEAR[0], 164.5 + CLEAR[1]], still: "swift-dart", start: 0.3, idle: together(), keys: DART }]
};

// A kite (round 36): the bare kite, anchored where its string meets it, its string drawn live from the knot
// on the railing (region-life.js), so it can bob and tilt on the wind with the string always tied. amp:
// how far it wanders (painting px for the near kite; the far one less).
const KITE_THREAD = 1.5;   // painting px: the string's width, as painted
// Always: it drifts to and fro and tilts on the wind, and now and then a gust lifts it and lets it down.
const KITE_Z = 545;
const breeze = (kite, amp) => (rand) => {
  const keys = [];
  for (let i = 0, n = 3 + Math.floor(rand() * 3); i < n; i++) {
    keys.push([kite, 1.4 + rand() * 1.2, { to: [(rand() * 2 - 1) * 8 * amp, (rand() * 2 - 1) * 6 * amp], turn: (rand() * 2 - 1) * 0.08 }]);
  }
  if (rand() < 0.3) keys.push([kite, 0.9, { to: [-5 * amp, -14 * amp], turn: 0.1 }], [kite, 1.4, { to: [2 * amp, 5 * amp], turn: -0.05 }]);
  keys.push([kite, 1.6, { to: [0, 0], turn: 0 }]);
  return keys;
};
// A click: it dips on the wind, swings back up past home, and settles.
const sway = (kite, amp) => [[kite, 0.5, { to: [4 * amp, 22 * amp], turn: -0.16 }], [kite, 0.6, { to: [-6 * amp, -12 * amp], turn: 0.12 }],
  [kite, 0.5, { to: [3 * amp, 7 * amp], turn: -0.07 }], [kite, 0.6, { to: [-1 * amp, -3 * amp], turn: 0.03 }], [kite, 0.6, { to: [0, 0], turn: 0 }]];
const KITES = {
  hold: 1.4,
  roam: [10, 16, 10, 24],
  // knot: on the painted loops round each post's cap. The far kite flies 40 px right of where it is painted: its
  // tail lay across the near one's string (quality round 3).
  // z: their strings are tied to the railing's posts, so they are drawn over it (layout/lookout-world.js, 540)
  members: [{ fit: "kite-1", still: "kiteb-kite", z: KITE_Z, thread: KITE_THREAD, knot: [389.5, 553.5], idle: breeze("kiteb-kite", 0.8),
    keys: sway("kiteb-kite", 0.8) },
    { fit: "kite-2", at: [400, 322], still: "kitea-kite", z: KITE_Z, start: 0.3, thread: KITE_THREAD, knot: [465.2, 538], idle: breeze("kitea-kite", 1),
      keys: sway("kitea-kite", 1) }]
};

export const createReactions = lifeFor(new URL("./lookout/pieces/", import.meta.url),
  { owl: OWL, swifts: SWIFTS, kites: KITES });
