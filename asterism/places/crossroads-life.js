// The Crossroads' living things (owner, rounds 34 and 35, AGREEMENT.md sections 45 and 47). Always: the
// doves sit on the well's rim, breathing, looking round, crouching and now and then hopping up a wingbeat;
// the camel chews its cud, turning its head; the donkey drinks, now and then lifting its head. A click:
// the doves flutter up from the well's rim and settle; the camel turns its head and chews; the donkey lifts
// its head from the trough, flicks its ears and drinks again. Pieces: brief 30's sheets A and B, cut and
// fitted by tools/cut-region-pieces.py; the engine is region-life.js. The trough's near wall is a cover cut
// from the clean plate, drawn in front of the donkey, so its muzzle dips into the water behind it.
import { lifeFor, routine } from "./region-life.js";

// A dove crouches, beats up and out (reach: across, - to the left; rise: up; painting px), turns in the
// air and comes back down onto the rim, facing the way it flies.
function flutter(reach, rise) {
  const out = reach < 0, back = !out;   // flip: facing left (the doves are fitted facing right)
  return [["dove-crouch", 0.25, { flip: out }],
    ["dove-up", 0.16, { to: [reach * 0.15, -rise * 0.4], flip: out }], ["dove-down", 0.16, { to: [reach * 0.35, -rise * 0.7], flip: out }],
    ["dove-up", 0.16, { to: [reach * 0.6, -rise * 0.95], flip: out }], ["dove-down", 0.18, { to: [reach * 0.85, -rise], flip: out }],
    ["dove-up", 0.2, { to: [reach, -rise * 0.9], flip: back }], ["dove-down", 0.18, { to: [reach * 0.7, -rise * 0.75], flip: back }],
    ["dove-up", 0.18, { to: [reach * 0.4, -rise * 0.5], flip: back }], ["dove-down", 0.18, { to: [reach * 0.15, -rise * 0.25], flip: back }],
    ["dove-land", 0.28, { to: [0, -3], flip: back }], ["dove-sit", 0.3, { to: [0, 0], flip: back }], ["dove-sit", 0.2]];
}
const DOVE_DAY = routine({ wait: [2, 6], breath: [1.3, 0.015], acts: [
  [3, [["dove-sit", 2.4, { flip: true }], ["dove-sit", 0.1]]],
  [2, [["dove-crouch", 0.3], ["dove-sit", 0.2]]],
  [1, [["dove-crouch", 0.2], ["dove-up", 0.15, { to: [0, -8] }], ["dove-down", 0.15, { to: [0, -10] }], ["dove-land", 0.2, { to: [0, 0] }],
    ["dove-sit", 0.15]]]] });
const DOVES = {
  hold: 1.4,
  // z: in the rebuilt Crossroads (round 61, layout/crossroads-world.js) on the well's rim, so just in front
  // of the well (its z 682). at: 28 px right of their fits, clear of Pun's hand as she draws water.
  members: [{ fit: "dove-1", at: [659, 554.5], z: 690, still: "dove-crouch", idle: DOVE_DAY, keys: flutter(-45, 42) },
    { fit: "dove-2", at: [700, 547.5], z: 690, still: "dove-crouch", start: 0.15, idle: DOVE_DAY, keys: flutter(50, 48) }]
};

// The painting's light is low from the right: a thing's soft shade lies out to its left (tools/region-shade.py
// measures it on the paving), so the animals' faint contact shadows lean that way too.
const SHADE_LEFT = [-0.1, -0.02];   // shares of the body's width (the lying camel's lies under its belly, close to it: half as dark and higher since quality round 3)

// Always: the camel chews its cud, head turned to the viewer, with short pauses.
const CAMEL = {
  hold: 1.6,
  members: [{ fit: "camel", shadow: 0.47, shadowAt: [-0.03, -0.028], still: "camel-chew",
    idle: routine({ wait: [1, 3], breath: [2.4, 0.012], acts: [
      [3, [["camel-chew", 0.4], ["camel-chomp", 0.35], ["camel-chew", 0.35], ["camel-chomp", 0.35], ["camel-chew", 0.6], ["camel-lie", 0.1]]],
      [1, [["camel-chew", 1.8], ["camel-lie", 0.1]]]] }),
    keys: [["camel-chew", 0.45], ["camel-chomp", 0.35], ["camel-chew", 0.35], ["camel-chomp", 0.35], ["camel-chew", 0.35],
      ["camel-chomp", 0.4], ["camel-chew", 0.5], ["camel-lie", 0.2]] }]
};

const TROUGH_FRONT_Z = 597;   // the near wall's foot (painting px), so it stands in front of the donkey
const DONKEY = {
  hold: 1.6,
  // at: its fit moved right and down (quality round 1: at the fit's [1214, 563] its front hooves stood halfway up
  // the trough's diamond band; the painting stands them on the paving past the trough's end).
  members: [{ fit: "donkey", at: [1229, 567], shadow: 0.42, shadowAt: SHADE_LEFT, still: "donkey-flick",
    idle: routine({ wait: [3, 7], breath: [2, 0.01], acts: [
      [3, [["donkey-up", 0.9], ["donkey-drink", 0.1]]], [1, [["donkey-up", 0.6], ["donkey-flick", 0.35], ["donkey-drink", 0.1]]]] }),
    // still while Pun holds up the bread (use-donkey's second drawing, to 1.6 s), then a toss, then a stroke
    keys: [["donkey-up", 1.6], ["donkey-flick", 0.4], ["donkey-up", 0.9]] },
    { fit: "trough-front", cover: true, z: TROUGH_FRONT_Z, keys: [] }]
};

export const createReactions = lifeFor(new URL("./crossroads/pieces/", import.meta.url),
  { doves: DOVES, camel: CAMEL, donkey: DONKEY });
