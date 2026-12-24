// The Workshop rebuilt from brief 50's kit (round 63, AGREEMENT.md section 79), as the Crossroads and the
// Lookout were from theirs: the yard's cobbles are a 3D ground in the kit's cobble tile, every thing stands on
// it as a painted cut-out, and the far view (the morning sky, the sun on the hills, the town with its clock
// tower) lies behind. Built by region-world.js. Everything is measured on the approved painting
// (workshop/plate-clean.webp) in its px (1672 x 941).
//
// Cut from the painting (tools/region-standins.py): everything at the back as brief 50 named it (the tower
// and houses with the copper still, the crane with its bundle, the forge shed, the house frame and scaffold,
// the back workshop with its chimney and nest, the maple), and the yard's things too (the anvil, the bench,
// the two timber pieces, the low walls with their pots and the sign), as the plate's own shapes fit best.
// From the kit (tools/region-kit-cut.py): the far view, the cobbles, the forge's flames, glow and sparks, the
// lantern's glow and the falling maple leaves (Sheet D), and the fallen leaves, shavings, coal and the forge's
// light on the cobbles (Sheet F).
//
// lens: the camera Fah's walk already uses (regions.js WORKSHOP.roam): level, its horizon row 267 (the sun on
// the hills), f 1200 px (the walk's); eye: its height in metres with Fah 1.2 m tall (118 px at row 558). On
// it the painted cobbles keep one size from the back of the yard to the front (about 0.2 m across, 26 px
// at row 650), about nine and a half to the kit's tile (tiles).
// Shadows: the painting's own, measured on its cobbles (shade): the maple's and the wall's shade over the
// right, the timber's at its foot and the walls' along theirs (brief 50's Sheet E pools are not used).
const FLAT_DETAIL = 4;   // things lying on the cobbles, over the painted shadows (3) and under all else
const FORGE = 551;       // just in front of the back (550): the forge's fire, glow and sparks

export const WORLD = {
  kit: "workshop/kit/",
  lens: { f: 1200, horizon: 267, cx: 836, eye: 2.96 },
  drift: { x: [6, 23], y: [2, 17] },
  // The ground's plane (m): from in front of the camera (the frame's foot is 5.2 m away) to past the back
  // workshop's foot (14 m away).
  plane: { width: 50, near: 3, far: 24 },
  floorTiles: { turf: "cobble", path: "cobble", lake: "cobble", earth: "cobble" },
  tiles: { turf: 1.9, path: 1.9, lake: 1.9, earth: 1.9 },   // metres one copy of the cobbles covers
  lakeFlow: [0, 0],
  contact: false,
  // The yard is the painting's own cobbles (quality round 1: the kit's cobble tile was flatter than the painted
  // stones, and the anvil's stump, cut from the painting, carried a rim of its lit cobbles onto the tile), from
  // the ground plate: the painting with every standing thing filled in from the cobbles round it
  // (tools/standing-mask.cjs, tools/ground-plate.py). ?ground=tiles shows the kit's cobble to compare.
  ground: "painted",
  groundPlate: "../plate-ground.webp",
  // The yard: from 4 px under the back's foot (the back piece covers the seam) to past the frame.
  floor: { turf: [[-100, 1010], [-100, 597], [112, 597], [115, 619], [170, 619], [172, 596], [186, 593], [250, 593],
    [250, 582], [318, 582], [322, 577], [376, 577], [378, 585], [424, 585], [424, 567], [452, 565], [452, 535],
    [602, 533], [602, 550], [643, 550], [643, 546], [703, 546], [703, 529], [762, 529], [764, 519], [940, 519],
    [940, 554], [1125, 554], [1125, 527], [1190, 527], [1190, 501], [1250, 496], [1300, 490], [1400, 486],
    [1415, 497], [1474, 540], [1512, 564], [1550, 588], [1585, 618], [1615, 653], [1772, 656], [1772, 1010]] },
  // The painting's own shade on the cobbles (tools/region-shade.py).
  shade: true,
  pieces: [
    // Back to front. Fah walks the yard from row 550 (regions.js WORKSHOP.roam), so everything at the back
    // stands behind them; the anvil, the timber and the walls by their feet.
    { piece: "plate-back", z: 550 },
    { piece: "plate-stacks", z: 572 },
    { piece: "plate-anvil", z: 584 },
    { piece: "plate-timber", z: 660 },
    { piece: "plate-left", z: 925 },
    { piece: "plate-right", z: 934 },
    // The forge's light lying on the cobbles in front of the shed, as painted (the cobble tile is unlit); it and
    // the fallen leaves, shavings and coal below lie only on the kit's tile: the painted ground has its own.
    { ground: "tiles", piece: "forge-light", foot: [468, 616], width: 330, z: FLAT_DETAIL },
    // Fallen maple leaves where the painting has them (by the timber and along the right wall), each leaf
    // about the painted ones' size (about 18 px at row 700); wood shavings by the bench and the timber, and coal
    // crumbs by the coal barrel.
    { ground: "tiles", piece: "leaves-2", foot: [1335, 690], width: 100, z: FLAT_DETAIL },
    { ground: "tiles", piece: "leaves-1", foot: [1525, 744], width: 70, z: FLAT_DETAIL },
    { ground: "tiles", piece: "leaves-1", foot: [1430, 712], width: 64, z: FLAT_DETAIL, flip: true },
    { ground: "tiles", piece: "leaves-2", foot: [1585, 700], width: 84, z: FLAT_DETAIL, flip: true },
    { ground: "tiles", piece: "fallen-1", foot: [1440, 664], width: 22, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-2", foot: [1240, 612], width: 20, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-3", foot: [1620, 790], width: 24, z: FLAT_DETAIL },
    { ground: "tiles", piece: "shavings-2", foot: [1035, 578], width: 80, z: FLAT_DETAIL },
    { ground: "tiles", piece: "shavings-1", foot: [1255, 598], width: 80, z: FLAT_DETAIL },
    { ground: "tiles", piece: "coal", foot: [395, 598], width: 70, z: FLAT_DETAIL }
  ],
  // The maple's leaves are hung over its boughs in their own handfuls (tools/crown-rig.py).
  rigs: [{ piece: "plate-back", rig: "rig-maple" }],
  // The wind (world-wind.js; quality round 1): the crane's bundle and the marigolds in their pots.
  wind: [
    { piece: "plate-back", where: [478, 100, 592, 246], top: 108, reach: 124, test: "any", shape: "hang", load: true, px: 4, pace: 0.35 },   // the crane's bundle
    { piece: "plate-left", where: [-12, 555, 60, 605], test: "bloom", shape: "sway", px: 1.3, pace: 0.6 },
    { piece: "plate-left", where: [40, 665, 155, 745], test: "bloom", shape: "sway", px: 1.4, pace: 0.6 },
    { piece: "plate-left", where: [245, 790, 350, 865], test: "bloom", shape: "sway", px: 1.4, pace: 0.6 },
    { piece: "plate-right", where: [1340, 775, 1440, 865], test: "bloom", shape: "sway", px: 1.4, pace: 0.6 },
    { piece: "plate-right", where: [1515, 560, 1590, 630], test: "bloom", shape: "sway", px: 1.3, pace: 0.6 },
    { piece: "plate-right", where: [1618, 540, 1684, 615], test: "bloom", shape: "sway", px: 1.3, pace: 0.6 }
  ],
  // The small moving details (world-motes.js, brief 50's Sheet D): the forge's fire flickering in its mouth,
  // its glow and the lantern's breathing, sparks rising from the fire, and maple leaves falling.
  motes: [
    // The sky's clouds drift by (quality round 1: a seamless strip of the far view's own sky, tools/cloud-strips.py).
    { kind: "scroll", tile: "../sky-clouds.webp", box: [-60, 0, 1732, 142], speed: 1.2, fade: [0, 0.35], row: 267, z: 2 },
    { kind: "flicker", pieces: ["flame-1", "flame-2", "flame-3"], box: [426, 465, 464, 500], fps: 7, z: FORGE },
    { kind: "glow", piece: "glow-forge", at: [446, 488], size: 170, period: 2.4, opacity: [0.25, 0.5], z: FORGE },
    { kind: "glow", piece: "glow-forge", at: [516, 578], size: 300, flat: 0.3, period: 2.4, opacity: [0, 0.3], row: 578, z: 4 },   // its light on the cobbles
    { kind: "glow", piece: "glow-lantern", at: [648, 437], size: 64, period: 3.4, opacity: [0.3, 0.6], z: FORGE },
    // Six sparks in their own lanes, fanning out as they rise (quality round 1: three in one column, too small to see).
    { kind: "rise", pieces: ["spark-1", "spark-2", "spark-3", "spark-4"], from: [446, 478], height: 11, rise: 44,
      period: 1.6, count: 6, spread: 12, z: FORGE },
    { kind: "fall", pieces: ["leaf-1", "leaf-2", "leaf-3", "leaf-4", "leaf-5"], area: [1150, 60, 1640, 380],
      ground: [600, 800], size: [16, 26], speed: [24, 38], count: 6, seed: 50 }
  ]
};
