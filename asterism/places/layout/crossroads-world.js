// The Crossroads rebuilt from brief 48's kit (round 61, AGREEMENT.md section 77), as the Commons was from
// brief 47's: the plaza's paving is a 3D ground in the kit's paving tile with its violet bands laid along their
// painted lines, every thing stands on it as a painted cut-out, and the far view (the violet sky, the far
// jacaranda beyond the wall, the hills, and through the gateway the road and the white town) lies behind.
// Built by region-world.js. Everything is measured on the approved painting (crossroads/plate-clean.webp) in
// its px (1672 x 941).
//
// Cut from the painting (tools/region-standins.py, as brief 48 named): the arcade in two stretches (the wing
// with the market stall in front, and the back with its arches, lanterns, planters and the young jacaranda),
// the big jacaranda overhanging both, the gateway, the well, the cart, and also the trough (the donkey's
// drinking cover is the painting's trough front) and the flowering shrub at the front left (Sheet C's mound
// reaches its tall cut-off side only stretched) and the fingerpost (Sheet A's is smaller, its boards
// narrower). From the kit (tools/region-kit-cut.py): the far view, the paving, the band, the fallen blossoms
// and leaves (Sheet F), and the moving details (Sheet D).
//
// lens: the camera Pun's walk already uses (regions.js CROSSROADS.roam): level, its horizon row 261 (where
// the paving's rows meet; the bands' lines meet there too, at x -964 and 2054), f 1200 px (the walk's); eye:
// its height in metres with Pun 1.2 m tall (118 px at row 525).
// The paving measured on the painting rectified to a top view with this lens (the bands come out straight and
// the long two parallel, so the lens holds): the bands' centre lines (fitted to their violet diamonds along
// their length) and their width (world-floor.js bandsOf), the slab rows and size (tileTurn, tiles).
// Shadows: the painting's own, measured on its paving (shade), not brief 48's Sheet E pools (those lay round
// each thing's foot, where the painting's fall to the left).
const BAND = 0.15;       // m, a band's painted width, outer line to outer line (its diamonds as far apart)
const FLAT_DETAIL = 4;   // the fallen blossoms lie on the paving, over the painted shadows (3) and under all else

export const WORLD = {
  kit: "crossroads/kit/",
  lens: { f: 1200, horizon: 261, cx: 836, eye: 2.685 },
  drift: { x: [6, 23], y: [2, 17] },
  // The ground's plane (m): from just in front of the camera to past the arcade's foot (17.5 m away).
  plane: { width: 60, near: 3, far: 30 },
  floorTiles: { turf: "paving", path: "paving", lake: "paving", earth: "paving" },
  tiles: { turf: 1.75, path: 1.75, lake: 1.75, earth: 1.75 },   // metres one copy of the paving covers
  lakeFlow: [0, 0],
  contact: false,
  // The plaza is the painting's own paving (quality round 1: brief 48's tile with its fallen blossoms laid in
  // clumps, where the painting spreads its petals evenly), from the ground plate: the painting with every
  // standing thing filled in from the paving round it (tools/standing-mask.cjs, tools/ground-plate.py). Its
  // bands, tile turn and shade below are the kit ground's (?ground=tiles), as are the fallen blossoms.
  ground: "painted",
  groundPlate: "../plate-ground.webp",
  // The plaza's paving, from the arcade's foot (and through the gateway, to its foot) to past the frame.
  floor: { turf: [[-100, 440], [1772, 440], [1772, 1010], [-100, 1010]] },
  // The paving's slab rows, seen from above: turned 19 degrees from the frame's across toward the camera
  // (the long band runs at 33.7, the rows rise 15 degrees off it); its slabs about 0.40 x 0.25 m as painted,
  // 7 rows to the tile.
  tileTurn: 19,
  // The bands as painted: they do not cross but turn in two corners (each band carried a little past its
  // corner, so the two meet without a notch).
  bands: [
    // The long band from left of the well (the stall hides the rest), behind the well, to just short of the
    // corners.
    { from: [290, 528], to: [922, 662], width: BAND },
    // From the far corner to past the frame at the right, behind the trough and through the sign's foot; and
    // from the same corner up to the gateway.
    { from: [958, 670], to: [1772, 843], width: BAND },
    { from: [977, 668], to: [1500, 474], width: BAND },
    // From the near corner (0.6 m nearer) to past the frame at the right; and from the same corner down to in
    // front of the well's right side.
    { from: [902, 695], to: [1772, 897], width: BAND },
    { from: [648, 803], to: [920, 693], width: BAND },
    // The short band in front of the well's base.
    { from: [632, 672], to: [818, 702], width: BAND }
  ],
  // The painting's own shade on the paving (tools/region-shade.py): low light from the right, so each thing's
  // soft shade falls to its left and a little back, the jacaranda's dapple lies over the front left, and the
  // stall's and the arcade's shade along their feet; laid where the painting paints it.
  shade: true,
  pieces: [
    // The jacaranda on the horizon, lifted off the far view (round 2, tools/sky-lift.py): the clouds pass behind it.
    { piece: "far-tree", z: 3, row: 261 },
    // The arcade's two stretches: the wing with the stall (it stands where the stall's crates stand) and the
    // back (at its wall's foot).
    { piece: "plate-wing", z: 560 },
    { piece: "plate-back", z: 450 },
    // The road through the gateway, cut from the painting (it fades into the far view and the floor), behind it.
    { piece: "plate-road", z: 472 },
    { piece: "plate-gateway", z: 474 },
    // The trough stands behind the donkey (crossroads-life.js stacks it at 563, the trough's front cover at
    // 597), so its muzzle dips into the water over the trough's back rim.
    { piece: "plate-trough", z: 540 },
    { piece: "plate-cart", z: 640 },
    { piece: "plate-well", z: 682 },
    // The fingerpost, cut from the painting (its boards are the page's sign).
    { piece: "plate-sign", z: 890 },
    { piece: "plate-shrub", z: 1000 },
    // (On the kit's tile only, ?ground=tiles.) Fallen blossoms and leaves, where the painting has them: scattered, not heaped (Sheet F's heap,
    // fallen-4, is left out), each blossom about the painted ones' size (14 px at row 580, 21-31 px at 710).
    { ground: "tiles", piece: "fallen-3", foot: [215, 712], width: 155, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-2", foot: [400, 722], width: 120, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-2", foot: [620, 752], width: 110, z: FLAT_DETAIL, flip: true },
    { ground: "tiles", piece: "fallen-1", foot: [1000, 832], width: 110, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-2", foot: [1150, 832], width: 100, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-3", foot: [1480, 722], width: 140, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-1", foot: [1600, 722], width: 100, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-2", foot: [1460, 832], width: 120, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-1", foot: [1530, 602], width: 80, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-1", foot: [330, 580], width: 85, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-1", foot: [470, 712], width: 100, z: FLAT_DETAIL, flip: true },
    { ground: "tiles", piece: "fallen-3", foot: [1215, 812], width: 120, z: FLAT_DETAIL, flip: true },
    { ground: "tiles", piece: "fallen-1", foot: [1465, 872], width: 90, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-2", foot: [1540, 652], width: 110, z: FLAT_DETAIL, flip: true },
    { ground: "tiles", piece: "fallen-one-1", foot: [560, 830], width: 34, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-one-2", foot: [880, 790], width: 34, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-one-3", foot: [1210, 905], width: 38, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-one-1", foot: [1250, 640], width: 26, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-one-2", foot: [880, 560], width: 24, z: FLAT_DETAIL },
    { ground: "tiles", piece: "leaves-1", foot: [520, 880], width: 90, z: FLAT_DETAIL },
    { ground: "tiles", piece: "leaves-2", foot: [1590, 905], width: 100, z: FLAT_DETAIL }
  ],
  // The wind (world-wind.js; quality round 1): the jacarandas, the stall's awning and hanging rug, the shrub
  // in front and the pots along the wall.
  // The big jacaranda (over the west wing, and on into the back) and the near shrub are hung together from their own
  // handfuls of blossom (tools/crown-rig.py), so the wind does not bend them.
  rigs: [{ piece: "plate-wing", rig: "rig-jacaranda-l" }, { piece: "plate-back", rig: "rig-jacaranda-r" }, { piece: "plate-shrub", rig: "rig-shrub" }],
  wind: [
    { piece: "plate-back", where: [880, 255, 1012, 385], test: "bloom", minV: 0.4, shape: "sway", px: 1.4, pace: 0.45 },
    { piece: "plate-wing", where: [0, 292, 330, 385], test: "light", shape: "hang", px: 1.6, pace: 0.7 },
    { piece: "plate-wing", where: [130, 404, 174, 516], test: "any", shape: "hang", px: 1.1, pace: 0.6 },
    { piece: "plate-wing", where: [418, 376, 476, 450], test: "bloom", shape: "sway", px: 1.2, pace: 0.6 },
    { piece: "plate-back", where: [795, 375, 1115, 445], test: "bloom", shape: "sway", px: 1.2, pace: 0.6 },
    { piece: "plate-back", where: [1258, 360, 1364, 460], test: "bloom", shape: "sway", px: 1.2, pace: 0.6 },
    { piece: "far-tree", test: "bloom", minV: 0.35, shape: "sway", px: 1.4, pace: 0.35 }
  ],
  // The small moving details (world-motes.js, brief 48's Sheet D): the lanterns' glow, blossoms falling from
  // the big jacaranda, and rings spreading on the well's and the trough's water.
  motes: [
    // The sky's clouds drift by (round 2: lifted whole off the far view, tools/sky-lift.py), behind the far jacaranda.
    { kind: "scroll", tile: "../sky-clouds.webp", box: [-60, 0, 1732, 178], speed: 1.6, row: 261, z: 2 },
    { kind: "glow", piece: "glow-1", at: [64, 402], size: 70, period: 3.6, opacity: [0.35, 0.6], z: 561 },
    { kind: "glow", piece: "glow-2", at: [351, 308], size: 60, period: 4.2, opacity: [0.35, 0.6], z: 561 },
    { kind: "glow", piece: "glow-2", at: [842, 328], size: 56, period: 3.9, opacity: [0.35, 0.6], z: 451 },
    { kind: "glow", piece: "glow-1", at: [967, 320], size: 60, period: 4.6, opacity: [0.35, 0.6], z: 451 },
    { kind: "glow", piece: "glow-2", at: [1068, 333], size: 56, period: 3.4, opacity: [0.35, 0.6], z: 451 },
    { kind: "glow", piece: "glow-1", at: [1287, 315], size: 62, period: 4.0, opacity: [0.35, 0.6], z: 451 },
    { kind: "fall", pieces: ["blossom-1", "blossom-2", "blossom-3", "blossom-4", "blossom-5"], area: [20, 80, 900, 300],
      ground: [480, 900], size: [13, 21], speed: [20, 34], count: 8, seed: 48 },
    { kind: "ring", pieces: ["ripple-1", "ripple-2", "ripple-3"], at: [652, 537], size: [24, 96], period: 4.5, count: 2,
      opacity: 0.7, z: 683 },
    { kind: "ring", pieces: ["ripple-1", "ripple-2"], at: [1050, 513], size: [18, 70], period: 5.2, count: 2, opacity: 0.6, z: 541 }
  ]
};
