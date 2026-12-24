// The Wildwood rebuilt from brief 51's kit (round 64, AGREEMENT.md section 80), as the Crossroads, the
// Lookout and the Workshop were from theirs: the clearing's wet earth is a 3D ground in the kit's earth tile,
// the river the painting's own water laid on the ground (as the Market's pool), every thing stands on them as
// a painted cut-out, and the far view (the misty karst mountains, the forest, the river's far reaches) lies
// behind. Built by region-world.js. Everything is measured on the approved painting
// (wildwood/plate-clean.webp) in its px (1672 x 941).
//
// Cut from the painting (tools/region-standins.py): everything at the back (the banyan, the stilt hut with
// its ladder and jar, the bamboo, the young tree, the flowering bushes and the rice paddies), the banyan's
// roots over the clearing, the moss bank with its tufts, flowers and rocks in thin bands of rows, the rocks in
// the river, the front (the ferns, boulders, white flowers and the sign) and the stepping stones (brief 51's
// stones are painted from higher up, rounder than this low view shows them). From the kit
// (tools/region-kit-cut.py): the far view, the earth tile (and the river tile, ?pool=tiles), the fallen
// leaves on the earth, and the falling leaves, the mist, the river's white water and the rings in the puddles
// (Sheets C and F). The rainwater and pebbles on the earth are the painting's own (brief 51's puddles are
// rounder than the painted ones).
//
// lens: the camera Ton's walk already uses (regions.js WILDWOOD.roam): level, its horizon row 422 (the
// river's far reaches in the mist), f 1200 px (the walk's); eye: its height in metres with Ton 1.2 m tall
// (118 px at row 677). On it the painted stepping stones come out about 1.1 to 1.2 m across, near and far.
// Shadows: the painting's own, measured on its earth (shade): the banyan's shade on its left, and each
// stepping stone's on the earth at its foot.
const FLAT_DETAIL = 4;   // things lying on the earth, over the painted shadows (3) and under all else
const PUDDLE = 3;        // the puddles, under the stones
const BEHIND = 300;      // the back: under the hornbill on its branch (row 321) and everything standing
const MIST = 299;        // the far mist, under the back (so behind the paddies and the crown)
const WATER = 940;       // the river's white water, under the rocks it runs round

export const WORLD = {
  kit: "wildwood/kit/",
  lens: { f: 1200, horizon: 422, cx: 836, eye: 2.59 },
  drift: { x: [6, 23], y: [2, 17] },
  // The ground's plane (m): from in front of the camera (the frame's foot is 6 m away) out to the river's
  // far end at row 446 (130 m away), wide enough for the river's far reach on the right.
  plane: { width: 230, near: 4, far: 140 },
  floorTiles: { turf: "earth", path: "earth", lake: "river", earth: "earth", pool: "river" },
  tiles: { turf: 1.6, path: 1.6, lake: 6, earth: 1.6, pool: 6 },   // metres one copy of each tile covers
  // The river: the painting's own water, its streaks and white water where they are painted, wobbling a
  // little (wobble); ?pool=tiles lays brief 51's river tile, flowing toward the camera (poolFlow).
  pool: "painted",
  plate: "../plate-clean-2x.webp",            // the painting, for that (from the kit's folder)
  poolFlow: [0.08, 0.3],
  wobble: { reach: 0.2, length: 3, period: 4 },
  lakeFlow: [0, 0],
  contact: false,
  // The floor, painted in frame px: the earth under all of the clearing and the bank (red), the river from
  // its far reach to the frame's foot round the bank and its rocks (alpha, the pool's channel), its edge a
  // few px inside the bank's cut so no earth shows in the water, taking in the inlet between the bank's lobes.
  floor: {
    turf: [[290, 953], [290, 740], [330, 712], [380, 690], [440, 662], [455, 650], [410, 625], [380, 600], [380, 584],
      [700, 590], [985, 584], [1300, 584], [1560, 578], [1620, 550], [1684, 560], [1684, 953]],
    pool: [[1330, 452], [1684, 446], [1772, 446], [1772, 1010], [1062, 1010], [1062, 941], [1072, 890], [1100, 866],
      [1170, 856], [1240, 826], [1290, 808], [1340, 804], [1398, 800], [1436, 794], [1474, 784], [1505, 772], [1540, 762],
      [1583, 762], [1612, 760], [1608, 754], [1570, 742], [1525, 728], [1455, 708], [1395, 702], [1378, 660], [1440, 648],
      [1476, 633], [1526, 630], [1570, 626], [1600, 612], [1628, 596], [1650, 578], [1618, 556], [1600, 542],
      [1574, 526], [1512, 507], [1495, 490], [1460, 476], [1340, 458]]
  },
  // The painting's own shade on the earth (tools/region-shade.py), laid over the tiles (?ground=tiles).
  shade: true,
  // The clearing is the painting's own wet grey earth (quality round 1: the kit's earth tile read lighter and
  // pinker than the painting, and the sign and roots carried boxes of the painted earth onto it), from the
  // ground plate: the painting with its standing things filled in from the earth round them, so the drift never
  // shows their painted copy (tools/ground-plate.py). ?ground=tiles shows the tile to compare.
  ground: "painted",
  groundPlate: "../plate-ground.webp",
  pieces: [
    { piece: "far-peaks", z: 3, row: 422 },   // the mountains, lifted off the far view: the clouds pass behind them
    // Back to front. Ton walks the clearing from row 595 (regions.js WILDWOOD.roam): the back stands behind
    // everything, the clearing's back rocks just in front of it; each band of the bank is stacked by its top
    // row, so whoever stands in the bank is in front of what lies behind their feet.
    { piece: "plate-back-1", z: BEHIND },
    { piece: "plate-back-2", z: 605 },
    { piece: "plate-roots", z: 599 },
    { piece: "plate-bank-1", z: 557 },
    { piece: "plate-bank-2", z: 611 },
    { piece: "plate-bank-3", z: 641 },
    { piece: "plate-bank-4", z: 671 },
    { piece: "plate-bank-5", z: 701 },
    { piece: "plate-bank-6", z: 731 },
    { piece: "plate-bank-7", z: 761 },
    { piece: "plate-bank-8", z: 791 },
    { piece: "plate-rocks", z: 941 },
    { piece: "plate-front", z: 942 },
    // The rainwater lying on the earth and its pale pebbles, as painted (cut in bands of rows: brief 51's
    // puddles are rounder than this low view and the painting's long thin ones), then the stepping stones
    // over them, far to near.
    ...Array.from({ length: 5 }, (_, i) => ({ piece: `plate-puddles-${i + 1}`, z: PUDDLE })),
    ...Array.from({ length: 12 }, (_, i) => ({ piece: `plate-stone-${i + 1}`, z: FLAT_DETAIL })),
    // Fallen leaves on the earth, each about the painted ones' size.
    { piece: "fallen-2", foot: [846, 748], width: 18, z: FLAT_DETAIL },
    { piece: "fallen-1", foot: [592, 757], width: 16, z: FLAT_DETAIL },
    { piece: "fallen-2", foot: [1012, 724], width: 15, z: FLAT_DETAIL, flip: true },
    { piece: "fallen-3", foot: [520, 700], width: 15, z: FLAT_DETAIL }
  ],
  // The wind (world-wind.js; quality round 1): the great tree's leaves and vines, the bamboo, the flowering
  // bush, the rice and the ferns in front.
  // The banyan's leaves are hung over its boughs in their own handfuls (tools/crown-rig.py); the wind has the bamboo
  // behind it, which it bends.
  rigs: [{ piece: "plate-back-1", rig: "rig-banyan" }],
  wind: [
    { piece: "plate-back-1", where: [540, 170, 700, 335], test: "leaves", minV: 0.35, shape: "sway", anchor: 350, px: 1.6, pace: 0.4 },
    { piece: "plate-back-1", where: [456, 330, 720, 500], test: "leaves", shape: "sway", anchor: 520, px: 1.6, pace: 0.5 },
    { piece: "plate-back-1", where: [410, 343, 455, 406], test: "light", shape: "hang", px: 1.7, pace: 0.5 },   // the curtain in the hut's door
    { piece: "plate-back-1", where: [690, 470, 910, 595], test: "plant", shape: "sway", anchor: 600, px: 1.4, pace: 0.6 },
    { piece: "plate-back-1", where: [830, 430, 1570, 600], test: "leaves", shape: "even", px: 0.9, pace: 0.75 },
    { piece: "plate-front", where: [-12, 600, 235, 815], test: "leaves", shape: "sway", anchor: 820, px: 2, pace: 0.5 },
    { piece: "plate-front", where: [470, 760, 780, 941], test: "leaves", shape: "sway", anchor: 950, px: 2, pace: 0.5 }
  ],
  // The small moving details (world-motes.js, brief 51's Sheet C): banyan leaves falling into the clearing,
  // the far mist drifting slowly (its row the horizon's, so it holds still with the far view), the river's
  // white water round its rocks, and rings in two puddles where drops fall from the banyan.
  motes: [
    // The sky's clouds drift by (quality round 1: a seamless strip of the far view's own sky, tools/cloud-strips.py).
    { kind: "scroll", tile: "../sky-clouds.webp", box: [-60, 0, 1190, 112], speed: 1.2, fade: [0, 0.35], fadeX: [0, 0.1], row: 422, z: 2 },
    // And the great clouds over the mountains (round 3: they stood still), behind the peaks (tools/wildwood-sky.py).
    { kind: "scroll", tile: "../sky-clouds-far.webp", box: [1080, 0, 1732, 140], speed: 1.2, fadeX: [0.12, 0], row: 422, z: 2 },
    { kind: "fall", pieces: ["leaf-1", "leaf-2", "leaf-3", "leaf-4", "leaf-5"], area: [250, 30, 1150, 330],
      ground: [600, 860], size: [14, 22], speed: [22, 36], count: 5, seed: 51 },
    { kind: "drift", piece: "mist-1", at: [1080, 285], width: 420, reach: 26, period: 46, opacity: [0.25, 0.6], row: 422, z: MIST },
    { kind: "drift", piece: "mist-2", at: [1450, 355], width: 460, reach: 30, period: 52, phase: 0.4, opacity: [0.25, 0.55], row: 422, z: MIST },
    { kind: "drift", piece: "mist-3", at: [1000, 400], width: 380, reach: 22, period: 40, phase: 0.7, opacity: [0.2, 0.5], row: 422, z: MIST },
    { kind: "flicker", pieces: ["foam-1", "foam-2", "foam-3"], box: [1060, 880, 1190, 920], fps: 4, z: WATER },
    { kind: "flicker", pieces: ["foam-2", "foam-3", "foam-1"], box: [1350, 800, 1480, 839], fps: 4, z: WATER },
    { kind: "flicker", pieces: ["foam-3", "foam-1", "foam-2"], box: [1380, 858, 1480, 888], fps: 4, z: WATER },
    { kind: "flicker", pieces: ["foam-1", "foam-3", "foam-2"], box: [1500, 808, 1610, 841], fps: 4, z: WATER },
    { kind: "ring", pieces: ["ring-1", "ring-2", "ring-3"], at: [905, 708], size: [10, 44], period: 2.8, count: 2, opacity: 0.6, z: PUDDLE },
    { kind: "ring", pieces: ["ring-1", "ring-2", "ring-3"], at: [948, 653], size: [8, 34], period: 3.4, count: 1, opacity: 0.55, z: PUDDLE }
  ]
};
