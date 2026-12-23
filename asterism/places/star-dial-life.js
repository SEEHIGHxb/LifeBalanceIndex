// The Star Dial's living things (owner, round 39, AGREEMENT.md section 50). Always: the star moths flutter
// round the black lantern; the white rabbit sniffs and looks round by the reading table; the swallows sit
// on the front railing, looking round; the cranes stand on the back balcony, bowing and stepping now and
// then. A click: the moths spiral up round the lantern and settle; the rabbit hops round in front of the
// reading table and sits again; one swallow loops out over the court and lands back beside the other; the
// two cranes bow and do a short hopping dance with wings open. Pieces: brief 33's sheets A to C, cut and
// fitted by tools/cut-region-pieces.py (its pointer and lit sockets belong to the dial, star-dial.js); the
// engine is region-life.js.
import { lifeFor, routine } from "./region-life.js";

const LANTERN = [455, 282];   // the lantern's middle on the painting (px): the moths circle it
const FLAP = 0.07;            // seconds a moth's wingbeat half takes
const BEAT = 0.12;            // seconds a swallow's wingbeat half takes

// A flight from `start` ([dx, dy] from home) through waypoints, beating between two poses, facing the way
// it flies (the pieces face right). Each leg takes `perLeg` wingbeat halves.
function flight(points, [up, down], beat, perLeg = 2, start = [0, 0]) {
  const keys = [];
  let from = start;
  for (const p of points) {
    for (let j = 1; j <= perLeg; j++) {
      const to = [from[0] + ((p[0] - from[0]) * j) / perLeg, from[1] + ((p[1] - from[1]) * j) / perLeg];
      keys.push([keys.length % 2 ? down : up, beat, { to, flip: p[0] < from[0] }]);
    }
    from = p;
  }
  return keys;
}

// A loop of `turns` circles of radius r round `centre` ([dx, dy] from home), flattened for the view, rising
// by `lift` px at the top, from and back to home.
function around(centre, r, turns, lift) {
  const start = Math.atan2(-centre[1], -centre[0]);
  const n = Math.round(10 * turns), points = [];
  for (let i = 1; i <= n; i++) {
    const a = start + (i / n) * turns * 2 * Math.PI, up = Math.sin((i / n) * Math.PI) * lift;
    points.push([centre[0] + Math.cos(a) * r, centre[1] + Math.sin(a) * r * 0.6 - up]);
  }
  points.push([0, 0]);
  return points;
}

// The four moths fly as one small swarm: every moth makes the same moves from its own place at the same
// time (one shared round after another, as the Lookout's swifts), so none ever crosses another (they did
// by up to 66 px on loops of their own). Idle: a hover, then a small loop; a click: the swarm spirals twice
// up round the lantern and settles.
const MOTH_FITS = ["moth-1", "moth-2", "moth-3", "moth-4"];
const SWARM = [476.4, 297.9];   // the four moths' middle on the painting
const BEATS = ["moth-up", "moth-down"];
function swarm() {
  const rounds = [];
  return () => {
    let n = 0;
    return (rand) => {
      rounds[n] ??= [["moth-spread", 0.4 + rand() * 0.8],
        ...flight(around([rand() < 0.5 ? -9 : 9, -4], 9 + rand() * 5, 1, 3 + rand() * 4), BEATS, FLAP), ["moth-spread", 0.15]];
      if (n >= 2) delete rounds[n - 2];
      return rounds[n++];
    };
  };
}
const flutterTogether = swarm();
const SPIRAL = [...flight(around([LANTERN[0] - SWARM[0], LANTERN[1] - SWARM[1]], 44, 2, 60), BEATS, FLAP), ["moth-spread", 0.2]];
const MOTHS = {
  // roam: round the swarm's own flutter (quality round 1: the whole spiral's reach made a focus box over the
  // lantern and the house front that swallowed Lumi's tag; the spiral only plays after a click)
  hold: 1.2, roam: [16, 26, 16, 10],
  // z: round the house's lantern, in front of the house (its cut-out, layout/star-dial-world.js, 425)
  members: MOTH_FITS.map((fit) => ({ fit, still: "moth-up", z: 426, idle: flutterTogether(), keys: SPIRAL }))
};

// A hop of [dx, dy] px from `at`, crouching first and landing after.
const hop = ([dx, dy], at, flip) => [["rabbit-crouch", 0.12, { flip }],
  ["rabbit-hop", 0.22, { to: [at[0] + dx * 0.55, at[1] + dy * 0.55 - 14], flip }], ["rabbit-land", 0.14, { to: [at[0] + dx, at[1] + dy], flip }]];
// Round in front of the reading table: four hops left along its front, a look round, four hops back.
function roundTheTable() {
  const out = [[-48, 14], [-50, 10], [-50, -4], [-46, -12]];
  const keys = [["rabbit-sniff", 0.35]];
  let at = [0, 0];
  for (const step of out) {
    keys.push(...hop(step, at, true));
    at = [at[0] + step[0], at[1] + step[1]];
  }
  keys.push(["rabbit-sit", 0.35, { flip: true }], ["rabbit-sniff", 0.4, { flip: true }]);
  for (const [dx, dy] of [...out].reverse()) {
    keys.push(...hop([-dx, -dy], at, false));
    at = [at[0] - dx, at[1] - dy];
  }
  keys.push(["rabbit-sit", 0.3, { to: [0, 0] }]);
  return keys;
}
const RABBIT = {
  hold: 1.2, roam: [24, 10, 6, 6],   // its small hop at rest; not the whole way round the table (round 2: the ring framed that)
  members: [{ fit: "rabbit", shadow: 0.42, long: "side", still: "rabbit-sniff",
    idle: routine({ wait: [2, 5], breath: [1.1, 0.02], acts: [
      [3, [["rabbit-sniff", 0.5], ["rabbit-sit", 0.2], ["rabbit-sniff", 0.4], ["rabbit-sit", 0.1]]],
      [2, [["rabbit-sit", 1.4, { flip: true }], ["rabbit-sniff", 0.5, { flip: true }], ["rabbit-sit", 0.1]]],
      [1, [...hop([-22, 4], [0, 0], true), ["rabbit-sit", 0.8, { flip: true }], ...hop([22, -4], [-22, 4], false),
        ["rabbit-sit", 0.1, { to: [0, 0] }]]]] }),
    keys: roundTheTable() }]
};

// The swallows sit close on the railing: the right one's open wings reach back over the left one, so it
// opens them only once it has side-hopped right along the rail (SWALLOW_ROOM px, measured clear of the left
// one's every pose), and it flies out from there and back in from the right. The left one may open its
// wings at home: they reach away from its neighbour.
const SWALLOW_ROOM = 38;
const sideHops = (from, to) => {
  const mid = (from + to) / 2;
  return [["swallow-perch", 0.14, { to: [mid, -4] }], ["swallow-perch", 0.12, { to: [mid, 0] }],
    ["swallow-perch", 0.14, { to: [to, -4] }], ["swallow-perch", 0.12, { to: [to, 0] }]];
};
// The right swallow's loop out over the court and round, back down from the right (waypoints from home).
const TAKE_OFF = [SWALLOW_ROOM + 10, -26];
const SWALLOW_LOOP = [[70, -80], [150, -170], [200, -260], [120, -320], [10, -290], [-40, -210], [-10, -130], [60, -80], [56, -20]];
const swallowDay = (moveAct) => routine({ wait: [2, 6], breath: [1.2, 0.015], acts: [
  [3, [["swallow-look", 1.4], ["swallow-perch", 0.1]]],
  [2, [["swallow-perch", 0.12, { turn: -0.08 }], ["swallow-perch", 0.12, { turn: 0.04 }], ["swallow-perch", 0.12, { turn: 0 }]]],
  [1, moveAct]] });
const SWALLOWS = {
  hold: 1.3, roam: [20, 60, 30, 10],
  members: [
    // z: perched on the front railing's rail (its cut-out, layout/star-dial-world.js, 941), in front of it
    { fit: "swallow-1", still: "swallow-up", z: 942,
      idle: swallowDay([["swallow-up", 0.16, { to: [0, -10] }], ["swallow-land", 0.18, { to: [0, -4] }], ["swallow-perch", 0.12, { to: [0, 0] }]]),
      keys: [["swallow-look", 1.2], ["swallow-perch", 0.6], ["swallow-look", 1.4], ["swallow-perch", 0.4], ["swallow-look", 0.8], ["swallow-perch", 0.2]] },
    { fit: "swallow-2", still: "swallow-look", z: 942,
      idle: swallowDay([...sideHops(0, 12), ["swallow-look", 1], ...sideHops(12, 0)]),
      keys: [...sideHops(0, SWALLOW_ROOM), ["swallow-up", 0.18, { to: TAKE_OFF }],
        ...flight(SWALLOW_LOOP, ["swallow-spread", "swallow-down"], BEAT, 2, TAKE_OFF),
        ["swallow-land", 0.24, { to: [SWALLOW_ROOM + 2, -3] }], ["swallow-perch", 0.2, { to: [SWALLOW_ROOM, 0] }],
        ...sideHops(SWALLOW_ROOM, 0)] }
  ]
};

// The cranes stand close on the balcony, so each steps aside before opening its wings (measured on the
// pieces: two bows need 19 px more room, two open-winged dances 33 px; dir -1 is the left crane, +1 the right).
const BOW_ROOM = 11;
const DANCE_ROOM = 20;
// The dance: a step aside, bow, hop with wings open, land, hop again, bow, stand, and back.
const dance = (who, dir, lift) => [[`${who}-stand`, 0.2, { to: [dir * DANCE_ROOM, 0] }], [`${who}-bow`, 0.5], [`${who}-stand`, 0.25],
  [`${who}-dance`, 0.32, { to: [dir * DANCE_ROOM, -lift] }], [`${who}-land`, 0.3, { to: [dir * DANCE_ROOM, 0] }],
  [`${who}-dance`, 0.3, { to: [dir * DANCE_ROOM, -lift * 0.7] }], [`${who}-land`, 0.32, { to: [dir * DANCE_ROOM, 0] }],
  [`${who}-bow`, 0.5], [`${who}-stand`, 0.3], [`${who}-stand`, 0.35, { to: [0, 0] }]];
const craneDay = (who, dir) => routine({ wait: [3, 7], breath: [2.2, 0.012], acts: [
  [2, [[`${who}-stand`, 0.3, { to: [dir * BOW_ROOM, 0] }], [`${who}-bow`, 0.7], [`${who}-stand`, 0.2], [`${who}-stand`, 0.3, { to: [0, 0] }]]],
  [2, [[`${who}-stand`, 0.6, { to: [dir * 4, 0] }], [`${who}-stand`, 0.6, { to: [0, 0] }]]]] });
// Held with reduced motion: the left crane dances to the right one's bow (the two poses that do not touch).
const CRANES = {
  hold: 1.4, roam: [10, 40, 10, 6],
  // z: on the court just in front of the balustrade at its far edge (its cut-out, layout/star-dial-world.js, 358)
  members: [{ fit: "cranel", shadow: 0.22, long: true, still: "cranel-dance", z: 359, idle: craneDay("cranel", -1), keys: dance("cranel", -1, 14) },
    { fit: "craner", shadow: 0.22, long: true, still: "craner-bow", z: 359, start: 0.25, idle: craneDay("craner", 1), keys: dance("craner", 1, 12) }]
};

export const createReactions = lifeFor(new URL("./star-dial/pieces/", import.meta.url),
  { moths: MOTHS, rabbit: RABBIT, swallows: SWALLOWS, cranes: CRANES });
