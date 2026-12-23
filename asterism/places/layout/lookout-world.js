// The Lookout rebuilt from brief 49's kit (round 63, AGREEMENT.md section 79), as the Crossroads was from
// brief 48's: the terrace's paving is a 3D ground in the kit's paving tile, every thing stands on it as a
// painted cut-out, and the far view (the night-blue sky with its stars, the hills, and below the railing the
// white town in its gardens) lies behind. Built by region-world.js. Everything is measured on the approved
// painting (lookout/plate-clean.webp) in its px (1672 x 941).
//
// Cut from the painting (tools/region-standins.py): the observatory with its steps, glass wing and curved
// railing, the three wind sails with the garden and long planter at their feet, and the big front planter
// with the sign standing in it (as brief 49 named); also the railing along the left (Sheet B's is drawn
// square on and cannot follow the painted curve; its bars are cut as iron only, so the town shows between
// them) and the two oval planters (Sheet A's are drawn rounder). From the kit (tools/region-kit-cut.py): the
// far view, the paving, the fallen jasmine and lavender (Sheet E), and the stars and window glows (Sheet C).
//
// lens: the painting's slabs and planters meet a horizon well above the far mountains' foot (row 405, where
// Tawan's walk puts it, regions.js LOOKOUT.roam): rectified to a top view at row 300 the slabs come out
// square-cornered and the oval planters round; f 1200 px (the walk's); eye: its height in metres with Tawan
// 1.2 m tall (118 px at row 676). The slabs on that top view: about 0.85 m long, laid in courses turned
// about 20 degrees off the frame's across (tileTurn, tiles: the tile is four slabs long).
// Shadows: the painting's own, measured on its paving (shade): a dusk light from the front, so only a soft
// shade along the railing's kerb and round the planters' feet (brief 49's Sheet D pools are not used).
const FLAT_DETAIL = 4;   // fallen flowers lie on the paving, over the painted shadows (3) and under all else
const SKY = 300;         // the lens's horizon: a mote at this row does not move with the drift (the far view)
const STAR = { period: [3.1, 4.7], opacity: [0.15, 0.85] };

export const WORLD = {
  kit: "lookout/kit/",
  lens: { f: 1200, horizon: SKY, cx: 836, eye: 3.82 },
  drift: { x: [6, 23], y: [2, 17] },
  // The ground's plane (m): from in front of the camera (the frame's foot is 7.2 m away) to past the
  // terrace's back (the sails' planter, 24 m away).
  plane: { width: 60, near: 3, far: 32 },
  floorTiles: { turf: "paving", path: "paving", lake: "paving", earth: "paving" },
  tiles: { turf: 3.4, path: 3.4, lake: 3.4, earth: 3.4 },   // metres one copy of the paving covers
  lakeFlow: [0, 0],
  contact: false,
  // The terrace is the painting's own paving (quality round 1: the kit's fallen florets wore soft halos), from
  // the ground plate: the painting with every standing thing filled in from the paving round it
  // (tools/standing-mask.cjs, tools/ground-plate.py). The tile, its turn and shade are ?ground=tiles's, as are
  // the fallen flowers below.
  ground: "painted",
  groundPlate: "../plate-ground.webp",
  // The terrace's paving: from just behind the railing's kerb foot (4 px under it, so the railing piece covers
  // the seam; never past its kerb, where the town shows between the bars) round to the sails' planter and the
  // observatory's foot.
  floor: { turf: [[-100, 1010], [-100, 940], [0, 915], [28, 890], [60, 864], [92, 842], [124, 823], [156, 812],
    [182, 799], [188, 785], [252, 752], [324, 720], [396, 690], [468, 664], [540, 639], [620, 613], [700, 588],
    [770, 556], [842, 527], [870, 525], [1000, 486], [1200, 500], [1772, 540], [1772, 1010]] },
  tileTurn: 20,
  // The painting's own shade on the paving (tools/region-shade.py).
  shade: true,
  pieces: [
    // Back to front. Nothing walks behind the railing, so it stands just in front of the sails' garden; the
    // small oval planter stands in front of the railing's panels, as painted.
    { piece: "plate-garden", z: 529 },
    { piece: "plate-railing", z: 540 },
    { piece: "plate-observatory", z: 560 },
    { piece: "plate-small", z: 581 },
    { piece: "plate-middle", z: 654 },
    // The big front planter with the sign (the page's sign) standing in it.
    { piece: "plate-planter", z: 941 },
    // (On the kit's tile only.) A few fallen jasmine flowers and lavender florets by the planters (Sheet E), each flower about the
    // painted ones' size (about 30 px across at row 800).
    { ground: "tiles", piece: "jasmine-1", foot: [690, 676], width: 90, z: FLAT_DETAIL },
    { ground: "tiles", piece: "florets-2", foot: [812, 640], width: 26, z: FLAT_DETAIL },
    { ground: "tiles", piece: "jasmine-2", foot: [1000, 812], width: 150, z: FLAT_DETAIL, flip: true },
    { ground: "tiles", piece: "florets-1", foot: [1180, 790], width: 120, z: FLAT_DETAIL },
    { ground: "tiles", piece: "jasmine-3", foot: [1290, 730], width: 120, z: FLAT_DETAIL },
    { ground: "tiles", piece: "leaves-1", foot: [930, 880], width: 100, z: FLAT_DETAIL }
  ],
  // The wind (world-wind.js; quality round 1): the three sails fill and ease,
  // each held at its mast, the flowers in the planters sway.
  wind: [
    { piece: "plate-garden", where: [925, 90, 1005, 325], mast: [1002, 56], test: "light", shape: "billow", px: 6, pace: 0.25 },
    { piece: "plate-garden", where: [828, 180, 893, 350], mast: [890, 44], test: "light", shape: "billow", px: 5, pace: 0.25 },
    { piece: "plate-garden", where: [748, 240, 805, 375], mast: [803, 34], test: "light", shape: "billow", px: 4, pace: 0.25 },
    // The garden between the masts, which stand still.
    ...[[735, 385, 803], [818, 385, 887], [911, 375, 1000], [1028, 335, 1095]].map(([l, t, r]) => (
      { piece: "plate-garden", where: [l, t, r, 525], test: "lush", minV: 0.3, shape: "sway", anchor: 530, reach: 190, px: 1.3, pace: 0.55 })),
    { piece: "plate-planter", where: [1240, 555, 1684, 805], test: "lush", minV: 0.3, skip: [[1288, 598, 1466, 704], [1356, 690, 1404, 885]], shape: "sway", anchor: 810, px: 1.5, pace: 0.55 },
    { piece: "plate-planter", where: [930, 760, 1400, 941], test: "lush", minV: 0.3, skip: [[1288, 598, 1466, 704], [1356, 690, 1404, 885]], shape: "sway", anchor: 950, px: 1.5, pace: 0.55 },
    { piece: "plate-middle", test: "lush", minV: 0.3, shape: "sway", px: 1.1, pace: 0.6 },
    { piece: "plate-small", test: "lush", minV: 0.3, shape: "sway", px: 1, pace: 0.6 }
  ],
  // The small moving details (world-motes.js, brief 49's Sheet C): the far view's stars twinkling, and the
  // observatory's lit windows and door breathing.
  motes: [
    // The sky's clouds drift by (round 2: lifted whole off the far view, tools/sky-lift.py).
    { kind: "scroll", tile: "../sky-clouds.webp", box: [-60, 0, 1732, 352], speed: 1.4, row: SKY, z: 2 },
    { kind: "glow", piece: "star-3", at: [683, 45], size: 22, period: STAR.period[0], opacity: STAR.opacity, row: SKY, z: SKY },
    { kind: "glow", piece: "star-1", at: [784, 80], size: 15, period: 4.1, opacity: STAR.opacity, row: SKY, z: SKY },
    { kind: "glow", piece: "star-2", at: [709, 108], size: 14, period: 3.6, opacity: STAR.opacity, row: SKY, z: SKY },
    { kind: "glow", piece: "star-4", at: [210, 136], size: 20, period: STAR.period[1], opacity: STAR.opacity, row: SKY, z: SKY },
    { kind: "glow", piece: "star-1", at: [1177, 29], size: 15, period: 3.9, opacity: STAR.opacity, row: SKY, z: SKY },
    { kind: "glow", piece: "star-2", at: [1525, 42], size: 14, period: 4.4, opacity: STAR.opacity, row: SKY, z: SKY },
    { kind: "glow", piece: "star-3", at: [1591, 80], size: 20, period: 3.3, opacity: STAR.opacity, row: SKY, z: SKY },
    { kind: "glow", piece: "glow-2", at: [1114, 377], size: 44, period: 4.2, opacity: [0.25, 0.5], z: 561 },
    { kind: "glow", piece: "glow-2", at: [1241, 380], size: 46, period: 3.7, opacity: [0.25, 0.5], z: 561 },
    { kind: "glow", piece: "glow-2", at: [1336, 374], size: 44, period: 4.6, opacity: [0.25, 0.5], z: 561 }
  ]
};
