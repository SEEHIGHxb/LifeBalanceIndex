// The Still Water rebuilt from brief 52's kit (round 65, AGREEMENT.md section 81), as the other places were from theirs: the garden's
// raked gravel is a 3D ground, the pond and the lake its water, every thing stands on them as a painted
// cut-out, and the far view (the lake, its islets and the misty hills at dawn) lies behind. Built by
// region-world.js. Everything is measured on the approved painting (still-water/plate-clean.webp) in its px
// (1672 x 941).
//
// The gravel is the painting's own (ground "painted"): its raking curves round each stepping stone and
// across the garden, which brief 52's raked tile (straight grooves) cannot follow; ?ground=tiles lays that
// tile instead, with the painted stepping stones as flat pieces on it. The pond is the painting's own water
// too, the lake brief 52's far view laid on the ground (as the Market's sea), both barely wobbling: this is
// the still water.
//
// Cut from the painting (tools/region-standins.py): everything standing (brief 52's Sheets A and B paint the
// rocks and hydrangeas as close approximations): the front's hydrangeas and rocks, the sign on its rock, the
// bush and rock by the pavilion's steps, the big pine, the pavilion, the fence along the lake's edge, the
// falls (their own piece, so they flow, world-water.js) and the pond's rocks, small pine and bushes (its back
// whole, its rim in bands of rows). From the kit (tools/region-kit-cut.py): the far view, the raked gravel
// and pond tiles (?ground=tiles, ?pool=tiles), the mist drifting on the lake and the rings on the pond
// (Sheet C).
//
// lens: the camera Nim's walk already uses (regions.js STILL_WATER.roam): level, its horizon row 315 (the
// lake's far shore), f 1300 px; eye: its height in metres with Nim 1.2 m tall (118 px at row 529). On it the
// painted stepping stones come out about 0.6 to 0.7 m across, near and far.
const FLAT_DETAIL = 4;   // things lying on the gravel, under all else
const RING = 3;          // the rings on the pond, under its rocks
const MIST = 2;          // the mist on the far lake, under everything standing

export const WORLD = {
  kit: "still-water/kit/",
  lens: { f: 1300, horizon: 315, cx: 836, eye: 2.176 },
  drift: { x: [6, 23], y: [2, 17] },
  // The ground's plane (m): wide and deep enough for the lake out to near the horizon; far off it fades
  // into the far view (which is the same lake), so its edge never shows.
  plane: { width: 900, near: 3, far: 700, fade: [90, 600] },
  floorTiles: { turf: "raked", path: "raked", lake: "pond", earth: "raked", pool: "pond" },
  tiles: { turf: 0.9, path: 0.9, lake: 6, earth: 0.9, pool: 1.5 },   // metres one copy of each tile covers
  ground: "painted",                        // the painting's own gravel (?ground=tiles: brief 52's raked tile)
  pool: "painted",                          // the painting's own pond (?pool=tiles: brief 52's pond tile)
  sea: "painted",                           // the lake: brief 52's far view laid on the ground
  plate: "../plate-clean-2x.webp",            // the painting, for those (from the kit's folder)
  wobble: { reach: 0.02, length: 3, period: 5 },
  // The lake shimmering, the same px near and far (world-floor.js; quality round 1: in m the wobble was under a
  // px out there, so the islets' reflections never moved).
  shimmer: { px: 2.5, rows: 5, period: 3 },
  lakeFlow: [0, 0],
  poolFlow: [0.02, 0.05],
  contact: false,
  // The floor, painted in frame px: the gravel under all of the garden (red), the lake from the horizon down
  // to the bank behind the fence (blue; 25 px short of the gravel, the bank between is the painting's), the
  // pond under its rocks (alpha).
  floor: {
    turf: [[-100, 440], [1772, 440], [1772, 1010], [-100, 1010]],
    // (Its near edge runs just inside the pond's rocks, so their pieces hide it: round 1 review saw the
    // painting's lighter water as a box where the edge once ran straight down the open water at x 392.)
    lake: [[-100, 316], [1772, 316], [1772, 445], [540, 445], [512, 460], [496, 478], [452, 494], [444, 506], [432, 526],
      [430, 538], [452, 552], [430, 570], [404, 582], [398, 600], [396, 632], [360, 637], [320, 641],
      [280, 650], [240, 657], [200, 669], [160, 684], [120, 699], [80, 712], [0, 725], [-100, 740]],
    pool: [[555, 462], [1000, 462], [1050, 505], [1100, 560], [1092, 598], [990, 606], [700, 606], [555, 606]]
  },
  // The falls run straight down, as painted.
  water: { "plate-falls": [0, 1] },
  pieces: [
    // Back to front. Nim walks the gravel from row 510 (regions.js STILL_WATER.roam): the pond's back stands
    // at the water's far edge, each band of its rim by its top row, so whoever stands by the pond is in front
    // of what lies behind their feet. The bush by the steps stands in front of the pine's trunk, as painted.
    { piece: "plate-pond-1", z: 470 },
    { piece: "plate-falls", z: 471 },
    ...[475, 501, 531, 561, 591, 621, 651].map((z, i) => ({ piece: `plate-pond-${i + 2}`, z })),
    { piece: "plate-pavilion", z: 512 },
    { piece: "plate-pine", z: 575 },
    { piece: "plate-steps", z: 610 },
    { piece: "plate-fence", z: 680 },
    { piece: "plate-sign", z: 801 },
    { piece: "plate-front-right", z: 941 },
    { piece: "plate-front-left", z: 941 },
    // The stepping stones on the gravel, far to near, only on the kit's tile (the painting's gravel has them).
    ...Array.from({ length: 11 }, (_, i) => ({ piece: `plate-stone-${i + 1}`, z: FLAT_DETAIL, ground: "tiles" }))
  ],
  // The near pine is hung together from its own pads of needles (tools/crown-rig.py), stiff and slow.
  rigs: [{ piece: "plate-pine", rig: "rig-pine" }],
  // The wind (world-wind.js; quality round 1): the far pine's needles, the hydrangeas and reeds, the pavilion's
  // noren.
  wind: [
    { piece: "plate-pond-1", where: [728, 162, 1000, 338], test: "needles", shape: "sway", anchor: 340, px: 1.1, pace: 0.35 },
    { piece: "plate-pond-1", where: [935, 268, 1150, 358], test: "lush", minV: 0.35, shape: "sway", anchor: 360, px: 1.2, pace: 0.55 },
    { piece: "plate-pond-1", where: [555, 360, 720, 465], test: "lush", minV: 0.35, shape: "sway", anchor: 466, px: 1.4, pace: 0.6 },
    // (quality round 3: these four stood stiff beside the rest) the reeds and the hydrangea before the pond, which its
    // bands (the stones round it) carry between them; the white flowers; the hydrangea by the steps; the lake's reeds
    ...[3, 4, 5, 6, 7].map((n) => ({ piece: `plate-pond-${n}`, where: [452, 500, 700, 640], test: "lush", minV: 0.35, shape: "sway", anchor: 640, px: 1.6, pace: 0.55 })),
    { piece: "plate-pond-1", where: [910, 378, 1036, 440], test: "plant", minV: 0.35, shape: "sway", anchor: 446, px: 1.1, pace: 0.6 },
    { piece: "plate-steps", where: [1462, 462, 1612, 596], test: "lush", minV: 0.35, shape: "sway", anchor: 600, px: 1.5, pace: 0.55 },
    { piece: "plate-fence", where: [-12, 482, 108, 592], test: "leaves", minV: 0.3, shape: "sway", anchor: 592, px: 2, pace: 0.6 },
    { piece: "plate-front-left", where: [-12, 755, 270, 941], test: "lush", minV: 0.35, shape: "sway", anchor: 950, px: 1.6, pace: 0.55 },
    { piece: "plate-front-right", where: [1470, 600, 1684, 941], test: "lush", minV: 0.4, shape: "sway", anchor: 950, reach: 300, px: 1.6, pace: 0.55 },
    { piece: "plate-pavilion", where: [1243, 297, 1402, 362], test: "any", shape: "hang", px: 1.3, pace: 0.6 }
  ],
  // The small moving details (world-motes.js, brief 52's Sheet C): the mist drifting slowly on the far lake
  // (its row the horizon's, so it holds still with the far view) and rings spreading on the pond.
  motes: [
    { kind: "drift", piece: "mist-1", at: [260, 312], width: 440, reach: 24, period: 48, opacity: [0.2, 0.5], row: 315, z: MIST },
    { kind: "drift", piece: "mist-2", at: [640, 322], width: 360, reach: 20, period: 54, phase: 0.4, opacity: [0.2, 0.45], row: 315, z: MIST },
    { kind: "drift", piece: "mist-3", at: [420, 298], width: 400, reach: 28, period: 44, phase: 0.7, opacity: [0.15, 0.4], row: 315, z: MIST },
    { kind: "ring", pieces: ["ring-1", "ring-2", "ring-3"], at: [690, 515], size: [10, 46], period: 3.2, count: 2, opacity: 0.5, z: RING },
    { kind: "ring", pieces: ["ring-1", "ring-2", "ring-3"], at: [800, 548], size: [8, 40], period: 3.8, count: 1, opacity: 0.45, z: RING }
  ]
};
