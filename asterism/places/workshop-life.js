// The Workshop's living things (owner, rounds 32 and 35, AGREEMENT.md sections 43 and 47). Always: the
// storks stand on their nest, breathing, now and then bowing or clattering a little; the robin bobs, hops
// a little along the bench, looks round and sings; the tabby sleeps, breathing, and sometimes yawns or
// stretches. A click: the storks clatter their bills, heads thrown back; the robin hops along the bench and
// sings; the tabby stretches, yawns and curls up again. Pieces: brief 29's sheets A and B, cut and fitted by
// tools/cut-region-pieces.py; the engine is region-life.js.
import { lifeFor, routine } from "./region-life.js";

const STORKS = {
  hold: 1.6,
  // z (here and below): each stands on a cut-out of layout/workshop-world.js, so in front of it: the storks on
  // the back's chimney (550), the robin on its bench, the cat on the front timber (660)
  members: [{ fit: "storks", still: "storks-clatter", z: 551,
    idle: routine({ wait: [3, 7], breath: [1.8, 0.01], acts: [
      [2, [["storks-bow", 1.0], ["storks-stand", 0.2]]],
      [1, [["storks-clatter", 0.3], ["storks-stand", 0.15], ["storks-clatter", 0.3], ["storks-stand", 0.1]]]] }),
    keys: [["storks-clatter", 0.35], ["storks-stand", 0.15], ["storks-clatter", 0.35], ["storks-stand", 0.15],
      ["storks-clatter", 0.5], ["storks-bow", 0.6], ["storks-stand", 0.2]] }]
};

// Two hops to the right along the bench, a song, a turn, two hops back, a turn home. Always: a hop one
// way and back, a look round, or a short song.
const ROBIN = {
  hold: 1.4,
  roam: [10, 6, 10, 0],
  members: [{ fit: "robin", scale: 0.45, shadow: 0.4, still: "robin-sing", z: 551,
    idle: routine({ wait: [1.5, 4], breath: [1, 0.02], acts: [
      [3, (rand) => {
        const way = rand() < 0.5 ? 1 : -1, out = way < 0;   // it faces right as painted
        return [["robin-hop", 0.18, { to: [way * 5, -4], flip: out }], ["robin-stand", 0.8, { to: [way * 8, 0], flip: out }],
          ["robin-hop", 0.18, { to: [way * 3, -4], flip: !out }], ["robin-stand", 0.16, { to: [0, 0], flip: !out }], ["robin-stand", 0.1]];
      }],
      [2, [["robin-stand", 1.5, { flip: true }], ["robin-stand", 0.1]]],
      [1, [["robin-sing", 1.2], ["robin-stand", 0.1]]]] }),
    keys: [["robin-hop", 0.3, { to: [7, -5] }], ["robin-stand", 0.14, { to: [11, 0] }], ["robin-hop", 0.18, { to: [18, -5] }],
      ["robin-stand", 0.14, { to: [22, 0] }], ["robin-sing", 1.3], ["robin-stand", 0.25, { flip: true }],
      ["robin-hop", 0.18, { to: [15, -5], flip: true }], ["robin-stand", 0.14, { to: [11, 0], flip: true }],
      ["robin-hop", 0.18, { to: [4, -5], flip: true }], ["robin-stand", 0.14, { to: [0, 0], flip: true }], ["robin-stand", 0.2]] }]
};

const TABBY = {
  hold: 1.6,
  members: [{ fit: "tabby", scale: 0.85, shadow: 0.4, still: "tabby-yawn", z: 661,
    idle: routine({ wait: [10, 18], breath: [2.6, 0.025], acts: [[1, [["tabby-yawn", 1.2], ["tabby-sleep", 0.1]]],
      [1, [["tabby-stretch", 1.0], ["tabby-sleep", 0.1]]]] }),
    keys: [["tabby-stretch", 1.1], ["tabby-yawn", 1.3], ["tabby-stretch", 0.5], ["tabby-sleep", 0.1]] }]
};

export const createReactions = lifeFor(new URL("./workshop/pieces/", import.meta.url),
  { storks: STORKS, robin: ROBIN, tabby: TABBY });
