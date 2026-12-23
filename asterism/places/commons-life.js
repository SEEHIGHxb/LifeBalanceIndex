// The Commons' living things (owner, rounds 30 and 35, AGREEMENT.md sections 41 and 47). Always: the
// lovebirds sit close, breathing, now and then leaning together or ruffling; the guinea fowl and chicks
// peck, look round and wander a few steps; the goat and kid lie breathing, the goat turning her head to
// chew, the kid sometimes getting up to look round. A click: the lovebirds lean together, then one
// flutters; the guinea fowl hurry a few steps together, then peck again; the kid gets up, nuzzles its
// mother, then lies down again. Pieces: brief 27's sheets A and B, cut and fitted by
// tools/cut-region-pieces.py; the engine is region-life.js.
import { lifeFor, routine } from "./region-life.js";

// A few hurried steps of `stride` px in the bird's facing (dir: 1 right, -1 left), bobbing between two
// poses, a turn, the same steps back, a turn home, then pecking again.
function hurry(a, b, dir, steps, stride, step = 0.16) {
  const keys = [];
  for (let i = 1; i <= steps; i++) keys.push([i % 2 ? a : b, step, { to: [dir * stride * i, 0] }]);
  keys.push([b, 0.22, { flip: true }]);
  for (let i = steps - 1; i >= 0; i--) keys.push([i % 2 ? b : a, step, { to: [dir * stride * i, 0], flip: true }]);
  return keys;
}

const LOVEBIRDS = {
  hold: 1.6,
  // z: in the rebuilt Commons (round 59, layout/commons-world.js) on the tree's branch, so just in front of
  // the tree (its z 520).
  members: [{ fit: "lovebirds", z: 530, still: "lovebirds-kiss",
    idle: routine({ wait: [3, 7], breath: [1.5, 0.015], acts: [
      [3, [["lovebirds-kiss", 1.5], ["lovebirds-sit", 0.1]]], [1, [["lovebirds-flutter", 0.25], ["lovebirds-sit", 0.2]]]] }),
    keys: [["lovebirds-kiss", 1.4], ["lovebirds-sit", 0.3], ["lovebirds-flutter", 0.3], ["lovebirds-sit", 0.15],
      ["lovebirds-flutter", 0.3], ["lovebirds-sit", 0.3]] }]
};

// A bird's day (walk, stand, peck: its poses): peck and look up, look the other way, or wander two steps
// one way and back. The sheet's birds face right; a fitted-mirrored one faces left, and `flip` turns it to
// face the way it walks.
const scratch = (walk, stand, peck) => routine({ wait: [0.8, 2.5], breath: [1.2, 0.01], acts: [
  [3, [[peck, 0.35], [stand, 0.3], [peck, 0.35], [stand, 0.2], [peck, 0.1]]],
  [1, [[stand, 1.6, { flip: true }], [peck, 0.1]]],
  [2, (rand, m) => {
    const way = rand() < 0.5 ? 1 : -1, facing = m.flip ? -1 : 1, out = way !== facing;
    return [[walk, 0.18, { to: [way * 5, 0], flip: out }], [stand, 0.18, { to: [way * 9, 0], flip: out }], [peck, 0.7],
      [walk, 0.18, { to: [way * 4, 0], flip: !out }], [stand, 0.18, { to: [0, 0], flip: !out }], [peck, 0.1]];
  }]] });
const FOWL_DAY = scratch("fowl-walk", "fowl-stand", "fowl-peck");
const CHICK_DAY = scratch("chick-walk", "chick-walk", "chick-peck");
const FOWL_SIZE = 0.78;   // of their fitted size: beside the table they stood as tall as its front
// fowl-1 faces right; the other three face left (the fit mirrored them), so they hurry toward each other.
const FOWL = {
  hold: 1.4,
  roam: [10, 2, 10, 2],
  members: [
    { fit: "fowl-1", scale: FOWL_SIZE, shadow: 0.42, still: "fowl-stand", start: 0, idle: FOWL_DAY,
      keys: [["fowl-stand", 0.3], ...hurry("fowl-walk", "fowl-stand", 1, 4, 7), ["fowl-stand", 0.2], ["fowl-peck", 0.5]] },
    { fit: "fowl-2", scale: FOWL_SIZE, shadow: 0.42, still: "chick-walk", start: 0.12, idle: CHICK_DAY,
      keys: [["chick-walk", 0.3], ...hurry("chick-walk", "chick-peck", -1, 4, 5), ["chick-walk", 0.2], ["chick-peck", 0.5]] },
    { fit: "fowl-3", scale: FOWL_SIZE, shadow: 0.42, still: "chick-walk", start: 0.2, idle: CHICK_DAY,
      keys: [["chick-walk", 0.3], ...hurry("chick-walk", "chick-peck", -1, 4, 5), ["chick-walk", 0.2], ["chick-peck", 0.5]] },
    { fit: "fowl-4", scale: FOWL_SIZE, shadow: 0.42, still: "fowl-stand", start: 0.06, idle: FOWL_DAY,
      keys: [["fowl-stand", 0.3], ...hurry("fowl-walk", "fowl-stand", -1, 4, 7), ["fowl-stand", 0.2], ["fowl-peck", 0.5]] }
  ]
};

// The kid faces left, toward its mother: it stands, steps up to her, nuzzles; she turns her head to it.
const GOATS = {
  hold: 1.6,
  members: [
    { fit: "goat", shadow: 0.45, still: "goat-turn", start: 1.2,
      idle: routine({ wait: [4, 9], breath: [2.4, 0.02], acts: [[1, [["goat-turn", 2.2], ["goat-lie", 0.1]]]] }),
      keys: [["goat-turn", 1.7]] },
    { fit: "kid", shadow: 0.45, still: "kid-nuzzle",
      idle: routine({ wait: [6, 12], breath: [2, 0.02], acts: [[1, [["kid-stand", 1.6], ["kid-lie", 0.1]]]] }),
      // (round 36: the kid lies 20 px further from her than painted, so it walks 20 px further to nuzzle)
      keys: [["kid-stand", 0.7], ["kid-stand", 0.7, { to: [-34, 0] }], ["kid-nuzzle", 1.4, { to: [-38, 0] }],
        ["kid-stand", 0.5, { to: [-20, 0] }], ["kid-stand", 0.5, { to: [0, 0] }], ["kid-lie", 0.2]] }
  ]
};

export const createReactions = lifeFor(new URL("./commons/pieces/", import.meta.url),
  { lovebirds: LOVEBIRDS, fowl: FOWL, goats: GOATS });
