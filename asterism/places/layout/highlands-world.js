// The Highlands rebuilt from brief 41's kit (round 50, AGREEMENT.md section 63): the floor is a 3D ground
// in the kit's tiles and every thing stands on it as a painted cut-out, as in the Still Water's kit. Built
// by region-world.js. Everything here is measured on the approved painting (highlands/plate-clean.webp) in
// its px (1672 x 941): where each thing stands (its foot) and how tall or wide it is painted there.
// Round 52: the hill's huts, walls, steps, blanket, crags and trees are brief 42's pieces, the hill's
// outline and walls re-measured on the painting itself, and the rocks, the stream and the plants placed
// one by one where the painting has them (brief 41's second takes for variety).
//
// lens: the camera the walk already uses (regions.js HIGHLANDS.roam): level, its horizon 430 px above the
// frame, f 4200 px; eye: its height in metres with Kao 1.2 m tall (118 px at row 476).
// A piece: { piece (kit.json), foot: [x, row] where its foot stands, height (its top to its foot) or width,
// or box: [l, t, r, b] it fills (stretched to the painted thing), flip, z: the row whose depth it stands at
// (its foot's, unless set), ring: a foam ring round it this many times as wide as it stands (a rock in
// the lake), shadow: false for none }.
export const WORLD = {
  kit: "highlands/kit/",
  lens: { f: 4200, horizon: -430, cx: 836, eye: 9.214 },
  // The slight drift (owner, round 50): px the frame's bottom row moves each way, and seconds a sway takes.
  // Held still while the owner judged the 3D ground (round 51); back on once brief 43's ground was approved.
  drift: { x: [8, 23], y: [3, 17] },
  tiles: { turf: 7, path: 3, lake: 10, earth: 2.5 },   // metres one copy of each tile covers
  lakeFlow: [0.05, 0.12],                   // metres a second the lake's ripples drift (across, toward)
  // Scattered over the meadow's and the hill's grass at an even density per square metre (round 52): a grid
  // `step` m apart from `near` to `far` m away, each point [piece, weight, [narrowest, widest] m across].
  // First brief 43's flat drifts of combed grass strokes lying on the turf, then the painting's many small
  // grass tufts and white flowers standing in it.
  scatter: [
    { seed: 43, step: 1.7, near: 26, far: 75, flat: true,
      pieces: [["stroke-l1", 1, [1.5, 2.2]], ["stroke-l2", 1, [1.5, 2.2]], ["stroke-l3", 1, [1.5, 2.2]],
        ["stroke-l4", 1, [1.5, 2.2]], ["stroke-d1", 1, [1.5, 2.2]], ["stroke-d2", 1, [1.5, 2.2]],
        ["stroke-d3", 1, [1.5, 2.2]], ["stroke-d4", 1, [1.5, 2.2]], ["stroke-m1", 1, [1.5, 2.2]],
        ["stroke-m2", 1, [1.5, 2.2]], ["stroke-m3", 1, [1.5, 2.2]], ["stroke-m4", 1, [1.5, 2.2]]] },
    { seed: 52, step: 2.3, near: 26, far: 75,
      pieces: [["turf-tuft", 2, [0.6, 1.0]], ["turf-tuft-2", 2, [0.6, 1.0]], ["flowers-s", 2, [0.3, 0.55]],
        ["cushion-s", 0.6, [0.4, 0.7]], ["tuft-s", 0.6, [0.3, 0.5]]] }
  ],
  // Nothing is scattered over the painted hillside, nor on Kao's own spot (round 2: a tuft hid their feet).
  clear: [[[395, 130], [470, 95], [670, 170], [760, 225], [830, 280], [920, 325], [1010, 350], [1005, 392], [640, 392], [420, 380], [395, 300]],
    [[672, 452], [802, 452], [812, 500], [662, 500]]],
  // The way each water piece runs (painting px, x right, y down); its white water falls (world-water.js).
  // Brief 44 (round 54, world-shore.js): the lake's ripples, light ones on the open water, fading in and out as they
  // drift toward the shore. Its foam lips and the bank's reflection went with the bare shore they lay along (quality
  // round 3): the painting's own rocks stand there now, each with its line of foam (tools/highlands-hillside.py).
  shore: {
    line: [[1262, 618], [1400, 945]],
    lips: { straight: [], curved: ["lip-2", "lip-4", "lip-6"], every: 22, across: [0.35, 0.6], lap: 0.2 },
    ripples: { pieces: ["ripple-1", "ripple-2", "ripple-3", "ripple-4", "ripple-5", "ripple-6", "ripple-7", "ripple-8"],
      step: 1.3, near: 28.5, far: 41.5, across: [0.35, 0.8], period: [5, 9], drift: [-0.25, 0.6], peak: 0.85, seed: 44 }
  },
  // Brief 44's painted shadows on the grass (round 54): walls and steps cast long low ones, low plants round
  // pools, everything else standing one stretching left (the sun is on the right). Pieces by name.
  shadows: { long: ["shade-long-1", "shade-long-2", "shade-long-3"],
    round: ["shade-round-1", "shade-round-2", "shade-round-3", "shade-round-4"],
    left: ["shade-left-1", "shade-left-2", "shade-left-3"],
    lying: "^(wall|steps|hill-.*(wall|steps))", low: "^(tuft|cushion|flowers|bush|shrub|turf-tuft)" },
  // The sky's clouds drift by, lifted whole off the far view (round 2, tools/highlands-clouds.py), held to it.
  motes: [
    { kind: "scroll", tile: "../sky-clouds.webp", box: [-60, 0, 1732, 140], speed: 2, phase: 60, row: -430, z: 2 }
  ],
  // The wind (world-wind.js; quality round 1): the trees and bushes, the white flowers, the grass tufts and
  // the blanket on its rail.
  wind: [
    ...["tree-b", "tree-c", "tree-d"].map((piece) => ({ piece, test: "leaves", shape: "sway", hold: 0.95, px: 1.8, pace: 0.4 })),
    ...["bush", "bush-2", "cushion-l", "cushion-l2", "cushion-s", "cushion-s2", "cushion-wide", "cushion-wide-2"].map((piece) => (
      { piece, test: "leaves", shape: "sway", px: 1, pace: 0.5 })),
    ...["flowers-l", "flowers-l2", "flowers-s", "flowers-s2"].map((piece) => ({ piece, test: "plant", shape: "sway", px: 1.6, pace: 0.6 })),
    ...["tuft-l", "tuft-l2", "tuft-m", "tuft-m2", "tuft-s", "tuft-s2"].map((piece) => ({ piece, test: "any", shape: "sway", px: 2.2, pace: 0.55 })),
    { piece: "blanket", part: [0, 0.12, 1, 1], hold: 0.12, test: "any", shape: "hang", px: 1.2, pace: 0.5 },
    // The hillside's own trees and bushes (round 3: they stood rigid), each box down to its foot, painting px.
    ...[[350, 92, 402, 144], [398, 118, 470, 168], [658, 202, 722, 233]].map(([l, t, r, b]) => (
      { piece: "plate-hillside", where: [l, t, r, b], anchor: b + 4, test: "leaves", shape: "sway", px: 1.1, pace: 0.4 })),
    ...[[646, 278, 692, 299], [728, 284, 782, 312], [694, 300, 736, 317], [792, 285, 872, 315], [882, 345, 942, 374], [746, 360, 782, 388],
      [862, 372, 1000, 400]].map(([l, t, r, b]) => (
      { piece: "plate-hillside", where: [l, t, r, b], anchor: b + 2, test: "plant", shape: "sway", px: 1, pace: 0.55 }))
  ],
  water: { "cascade-upper": [1, 0.4], "cascade-upper-2": [1, 0.4], run: [1, 0.55], "run-2": [1, 0.3],
    "cascade-lower": [1, 0.4], "cascade-lower-2": [1, 0.4], foam: [1, 0.3], "foam-2": [1, 0.3] },
  // The floor, painted in frame px and softened at its edges (region-world.js): the meadow (its back edge
  // is the ridge against the far valley), the path (the outer edge of its border cobbles, on to the
  // hillside's own path behind the arch) and the lake (its shore under the boulders standing in it).
  floor: {
    turf: [[-80, 300], [780, 330], [880, 346], [960, 368], [1040, 382], [1110, 393], [1200, 406], [1300, 428],
      [1390, 456], [1450, 474], [1500, 505], [1525, 540], [1560, 580], [1600, 700], [1600, 1000], [-80, 1000]],   // (under the lake's rim, not behind it)
    // The path between its cobble lines (round 52), its tile the joints round the big flat stones laid on it;
    // then on up the hill.
    path: [[[396, 462], [404, 478], [417, 494], [437, 502], [452, 511], [465, 521], [477, 532], [486, 546],
      [482, 559], [472, 571], [455, 584], [427, 595], [395, 609], [365, 624], [340, 637], [316, 652], [297, 670],
      [270, 690], [260, 712], [262, 732], [278, 758], [310, 786], [365, 815], [400, 850], [440, 890], [480, 941],
      [500, 965], [520, 1000], [1010, 1000], [990, 955], [930, 935], [865, 917], [785, 897], [737, 875],
      [695, 850], [640, 825], [595, 805], [565, 780], [537, 752], [520, 722], [512, 710], [515, 695], [525, 680],
      [540, 662], [552, 647], [565, 631], [582, 620], [602, 607], [627, 591], [640, 576], [644, 562], [640, 547],
      [622, 530], [605, 519], [585, 509], [562, 499], [550, 491], [525, 482], [510, 475], [499, 466]],
      // On behind the arch, round the bend to where it slips behind the bank (round 3, as painted).
      // (Its edges run under the cobbles, which stand on the lines below: past them its mask shows in steps.)
      [[392, 492], [394, 456], [413, 441], [434, 433], [465, 425], [497, 421], [525, 416], [541, 411], [547, 402], [537, 393],
        [514, 385], [532, 391], [553, 396], [568, 402], [600, 410], [600, 411], [568, 413], [545, 420], [518, 430], [501, 440], [492, 455],
        [495, 465], [506, 473], [521, 481], [516, 492]]],
    // Its shore runs behind the rocks along it (round 3), so no bare edge shows.
    lake: [[1425, 464], [1752, 464], [1752, 1000], [1400, 1000], [1400, 945], [1380, 935], [1345, 922], [1330, 890], [1298, 862], [1310, 840],
      [1385, 822], [1400, 765], [1350, 735], [1325, 717], [1305, 712], [1262, 706], [1225, 695], [1205, 688], [1212, 676], [1280, 664],
      [1270, 640], [1258, 618], [1290, 610], [1340, 603], [1420, 598], [1500, 590], [1538, 578], [1540, 562], [1530, 538], [1508, 513],
      [1490, 492], [1462, 474]]
  },
  // White border cobbles along both edges of the path (from where it leaves the arch), each as long as
  // the painted ones at its row.
  cobbles: {
    // Measured cobble by cobble on the painting (round 52); down the left the cliff hides them.
    left: [[518, 386], [533, 391], [541, 398], [542, 404], [533, 410], [509, 415], [480, 418.5], [455, 423], [434, 429], [413, 437],
      [400, 446], [396, 456], [402, 478], [417, 494], [437, 502], [452, 511], [465, 521], [477, 532], [486, 546], [482, 559], [472, 571], [455, 584],
      [427, 595], [395, 609], [365, 624], [340, 637], [316, 652], [297, 670], [270, 690], [260, 712], [262, 732],
      [278, 758], [310, 786], [365, 815], [400, 850], [440, 890], [480, 941], [500, 965]],
    right: [[568, 417], [553, 421], [535, 427], [518, 434], [506, 441], [498, 451], [495, 460], [500, 468], [510, 475], [525, 482], [550, 491], [562, 499], [585, 509], [605, 519], [622, 530], [640, 547], [644, 562], [640, 576],
      [627, 591], [602, 607], [582, 620], [565, 631], [552, 647], [540, 662], [525, 680], [515, 695], [512, 710],
      [520, 722], [537, 752], [565, 780], [595, 805], [640, 825], [695, 850], [737, 875], [785, 897], [865, 917],
      [930, 935], [990, 955]],
    more: [[[470, 369.5], [486, 374], [500, 378], [520, 384], [545, 390], [568, 398]]],   // the bend's far side, behind the arch
    sizes: [[380, 11], [420, 14], [460, 18], [540, 28], [600, 36], [700, 48], [800, 60], [900, 76], [960, 84]],   // [row, px long]
    pieces: ["cobble-1", "cobble-3", "cobble-2", "cobble-4"]
  },
  // The path's big flat stones between the cobbles (round 52), from just under the arch, each as wide as
  // the painted ones at its row, overlapping a little so only thin dark joints show (region-world paversOn).
  pavers: { from: 476, sizes: [[480, 45], [540, 65], [620, 88], [700, 115], [800, 140], [880, 170], [960, 190]],
    pieces: ["paver-1", "paver-3", "paver-2", "paver-4"], gap: -0.06, step: 0.68 },
  // The hill as real 3D ground (round 51, world-ground.js): its outline (top against the sky and crags, foot
  // on the meadow) and the walls along its terraces, each a foot line [x, row, painted px tall], measured on
  // the painting (round 52); region-world.js lays brief 42's wall sections along them, an end stone where
  // an end shows (open: an end hidden by the steps or the arch). Between them it goes back `slope` m a row.
  hill: {
    // (Its ridge a few px under the painted hillside's, which stands in front of it: round 2.)
    top: [[-150, 104], [59, 100], [110, 62], [230, 58], [300, 95], [326, 138], [356, 140], [390, 153], [425, 166], [460, 180], [480, 190],
      [560, 222], [660, 230], [700, 240], [743, 256], [790, 293], [807, 307], [853, 328], [907, 346], [935, 353],
      [965, 364], [978, 388]],
    foot: [[-150, 472], [53, 450], [143, 461], [263, 469], [383, 462], [503, 444], [683, 414], [800, 394], [852, 392],
      [907, 390], [978, 388]],
    walls: [
      { foot: [[18, 338, 58], [240, 338, 58], [300, 340, 52]], open: [false, true] },     // the near wall, the blanket on it
      // Quality round 1: these three keep their foot lines (the hill's terraces), but their stones are the
      // painting's own walls, cut whole (tools/region-standins.py highlands): brief 42's sections, laid level,
      // read as short block rows and stacked into a pile on a bare slope (lay: false).
      { foot: [[470, 370, 22], [560, 368, 24], [650, 354, 26], [723, 352, 34], [907, 350, 32]], lay: false },   // the long wall, through the arch
      { foot: [[600, 293, 38], [760, 293, 36], [790, 297, 30]], open: [true, false], lay: false },    // the back wall
      { foot: [[612, 256, 26], [743, 256, 20]], lay: false }                                          // the upper hut's wall
    ],
    slope: 0.035
  },
  pieces: [
    // The crags over the hill and the trees behind the huts (brief 42), then the huts on their terraces,
    // measured by their doors and wall spans (round 52), the steps up to the near hut and the blanket.
    { piece: "crag-m2", foot: [70, 100], width: 210 },
    { piece: "crag-l", foot: [135, 75], width: 330 },
    { piece: "crag-m", foot: [236, 112], width: 190 },
    { piece: "flowers-s", foot: [160, 92], width: 40 },
    { piece: "cushion-s", foot: [205, 98], width: 34 },
    { piece: "crag-s2", foot: [292, 152], width: 120 },
    { piece: "snow-rock-l", foot: [5, 152], width: 140 },
    // The upper hillside is the painting's own (round 2 of the quality review, tools/highlands-hillside.py): the hut on
    // its terraces, their walls and grass ledges, the trees and the shrubs, and the wall seen through the arch. (Brief
    // 42's hut-upper, trees and wall sections, and round 1's cut-out walls, lay on the smooth slope as stacked slabs.)
    { piece: "plate-hillside", z: 222, row: 300, shadow: false },
    { piece: "plate-hillside-arch", z: 223, row: 370, shadow: false },
    { piece: "hut-near", foot: [228, 291], width: 345 },
    { piece: "steps", foot: [300, 357], height: 67 },
    { piece: "blanket", box: [141, 272, 259, 362] },
    // The hill's cushions, bushes and white flowers, where the painting has them.
    { piece: "cushion-s", foot: [20, 217], width: 40 },
    { piece: "flowers-s2", foot: [60, 262], width: 50 },
    { piece: "cushion-s2", foot: [12, 274], width: 40 },
    { piece: "flowers-s", foot: [120, 281], width: 38 },
    { piece: "flowers-s", foot: [412, 401], width: 25 },
    { piece: "cushion-s", foot: [762, 388], width: 28 },
    { piece: "flowers-s", foot: [880, 393], width: 40 },
    { piece: "cushion-wide-2", foot: [915, 394], width: 90 },
    { piece: "bush", foot: [962, 388], width: 50 },
    { piece: "cushion-s2", foot: [88, 386], width: 60 },
    { piece: "flowers-l", foot: [128, 387], width: 105 },
    { piece: "cushion-s2", foot: [228, 400], width: 70 },
    { piece: "cushion-l2", foot: [210, 444], width: 120 },
    // Round 3: the painting's own arch and poles, which cover just what they hid of the hillside behind them.
    { piece: "plate-arch", z: 497, row: 497 },
    { piece: "plate-pole-1", z: 427, row: 427 },
    { piece: "plate-pole-2", z: 439, row: 439 },
    { piece: "cairn", box: [630, 580, 912, 813] },
    // The stream, far to near: a small fall off the ridge, a fall, a run, the stepped falls into the lake
    // and their foam, lined with rocks on both banks.
    { piece: "rock-cluster-2", foot: [1095, 425], width: 55 },
    { piece: "cascade-upper-2", foot: [1135, 442], width: 100 },
    { piece: "boulder-s2", foot: [1086, 447], width: 34 },
    { piece: "cascade-upper", foot: [1188, 472], width: 135 },
    { piece: "run-2", foot: [1270, 507], width: 165 },
    { piece: "boulder-m", foot: [1232, 524], width: 60 },
    { piece: "rock-cluster", foot: [1290, 560], width: 70 },
    { piece: "cascade-lower-2", foot: [1408, 600], width: 300 },
    { piece: "foam-2", foot: [1440, 610], width: 190 },
    { piece: "boulder-l2", foot: [1490, 585], width: 105, ring: 1.2 },
    { piece: "boulder-m2", foot: [1548, 578], width: 55, ring: 1.3 },
    { piece: "boulder-s", foot: [1585, 579], width: 34, ring: 1.4 },
    { piece: "boulder-s2", foot: [1606, 581], width: 22, ring: 1.5 },
    // The shore: the painting's own rocks (round 3), far to near, and their dark reflections in the water.
    { piece: "plate-shore-0", z: 610, row: 610, shadow: false },
    { piece: "plate-shore-1", z: 676, row: 676, shadow: false },
    { piece: "plate-shore-2", z: 715, row: 715, shadow: false },
    { piece: "plate-shore-3", z: 850, row: 850, shadow: false },
    { piece: "plate-shore-4", z: 925, row: 925, shadow: false },
    { piece: "reflect-2", foot: [1258, 694], width: 84, z: 2, shadow: false, opacity: 0.55 },
    { piece: "reflect-4", foot: [1366, 886], width: 120, z: 2, shadow: false, opacity: 0.6 },
    { piece: "reflect-1", foot: [1446, 846], width: 90, z: 2, shadow: false, opacity: 0.55 },
    { piece: "reflect-5", foot: [1522, 838], width: 76, z: 2, shadow: false, opacity: 0.55 },
    // The snowy crags down the near left, the painting's own (tools/highlands-hillside.py), with the silver tufts
    // rising from behind them, as painted.
    { piece: "tuft-l", foot: [92, 524], height: 158 },
    { piece: "tuft-l2", foot: [196, 590], height: 140, z: 720 },
    { piece: "tuft-l2", foot: [284, 818], height: 190, flip: true },
    { piece: "plate-crags", z: 941, row: 880, shadow: false },
    // The meadow's plants: silver tufts, cushions and white flowers where the painting has them.
    { piece: "flowers-s", foot: [255, 506], width: 80 },
    { piece: "flowers-s2", foot: [330, 512], width: 80 },
    { piece: "cushion-l", foot: [336, 603], width: 125 },
    { piece: "flowers-s", foot: [418, 566], width: 26 },
    { piece: "flowers-s", foot: [728, 456], width: 50 },
    { piece: "cushion-s", foot: [1080, 402], width: 45 },
    { piece: "cushion-l", foot: [794, 535], width: 90 },
    { piece: "flowers-s2", foot: [678, 535], width: 26 },
    { piece: "flowers-s", foot: [846, 531], width: 18 },
    { piece: "flowers-l2", foot: [735, 574], width: 95 },
    { piece: "cushion-l2", foot: [905, 570], width: 100 },
    { piece: "flowers-s", foot: [946, 535], width: 35 },
    { piece: "flowers-s2", foot: [1142, 570], width: 65 },
    { piece: "flowers-s", foot: [1155, 488], width: 30 },
    { piece: "cushion-s2", foot: [1025, 622], width: 65 },
    { piece: "flowers-s", foot: [1022, 624], width: 40 },
    { piece: "flowers-s2", foot: [1100, 680], width: 76 },
    { piece: "flowers-s", foot: [652, 648], width: 35 },
    { piece: "tuft-m", foot: [600, 775], height: 105 },
    { piece: "flowers-s2", foot: [955, 836], width: 80 },
    { piece: "flowers-l", foot: [1195, 822], width: 120 },
    { piece: "flowers-s2", foot: [1300, 740], width: 62 },
    { piece: "cushion-l", foot: [880, 872], width: 150 },
    { piece: "tuft-l", foot: [1092, 934], height: 118 },
    { piece: "cushion-wide-2", foot: [930, 935], width: 160 },
    { piece: "flowers-s", foot: [462, 940], width: 70 },
    { piece: "tuft-m", foot: [522, 948], height: 90, flip: true }
  ]
};
