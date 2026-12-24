// The Commons rebuilt from brief 47's kit (round 59, AGREEMENT.md section 75): the courtyard's swept earth
// is a 3D ground in the kit's tile, every thing stands on it as a painted cut-out, and the far view (the rose
// sky, the savanna with its baobabs and the roofs beyond the wall) lies behind. Built by region-world.js, as
// the Highlands and the Market. Everything here is measured on the approved painting
// (commons/plate-clean.webp) in its px (1672 x 941): where each thing stands and the box it fills, each kit
// piece fitted to the painted thing by its colours (the clay pots, the sign, the cooking pot, the table, the
// shrubs) or by the painted thing's edges (the walls, read column by column). The kit was cut by
// tools/commons-kit-cut.py. Since round 2 of the quality review every standing thing is cut from the painting
// instead (tools/commons-cuts.py), its far view mended by tools/heal-cuts.py; brief 47's drawings stay in the kit.
//
// lens: the camera Aun's walk already uses (regions.js COMMONS.roam): level, its horizon the savanna's far
// edge at row 295, f 1200 px (the walk's); eye: its height in metres with Aun 1.2 m tall (118 px at row 512).
// A piece: as in layout/market-world.js; turn: degrees clockwise (the near wall's sections follow its curve).
// Shadows are the painting's own, on the ground plate. No others (contact false), save Aun's and the animals'.
const FLAT_DETAIL = 4;   // the fallen blossoms lie on the earth, over the painted shadows (3) and under all else

export const WORLD = {
  kit: "commons/kit/",
  lens: { f: 1200, horizon: 295, cx: 836, eye: 2.207 },
  drift: { x: [6, 23], y: [2, 17] },
  // The ground's plane (m): from just in front of the camera to past the back wall (26 m away).
  plane: { width: 60, near: 3, far: 40 },
  floorTiles: { turf: "earth", path: "earth", lake: "earth", earth: "earth" },
  tiles: { turf: 2.5, path: 2.5, lake: 2.5, earth: 2.5 },   // metres one copy of the swept earth covers
  lakeFlow: [0, 0],
  contact: false,
  // The yard is the painting's own swept earth (quality round 1: the table's kit shadow lay forward past the
  // benches as a stripy slab), from the ground plate: the painting with every standing thing filled in from the
  // earth round it (tools/standing-mask.cjs, tools/ground-plate.py). Its painted shade comes with it, so the
  // kit's casts are left out. ?ground=tiles shows the kit's earth to compare.
  ground: "painted",
  groundPlate: "../plate-ground.webp",
  // The courtyard's earth, from under the back wall's foot to past the frame (painting px).
  floor: { turf: [[-100, 396], [1772, 396], [1772, 1010], [-100, 1010]] },
  pieces: [
    // Every standing thing is cut from the painting (round 2 of the quality review: tools/commons-cuts.py), so it
    // lies exactly where it is painted, over its own painted shade; brief 47's drawings of them stay in the kit.
    // The back wall with its four pillars; the bushes against it; the bush growing up behind it with its hibiscus
    // over the cap.
    { piece: "plate-wall", z: 400, row: 412 },
    { piece: "plate-back-hedge", z: 416 },
    { piece: "plate-bush-r", z: 432 },
    { piece: "plate-bush-small", z: 438, row: 490 },
    { piece: "plate-bush-l", z: 440 },
    // The pink trumpet tree: it stands at its trunk's foot, in front of the wall, the bushes and the cooking pot,
    // behind the table and the goats lying by its roots.
    { piece: "plate-tree", z: 520 },
    // The cooking pot on its stones; the long table with its far bench, and the two benches along its near side.
    { piece: "plate-cook-pot", z: 502 },
    { piece: "plate-table", z: 521 },
    { piece: "plate-bench-left", z: 522 },
    { piece: "plate-bench-near", z: 544 },
    // The two round houses, the hibiscus between them, the clay pots by the near house's door. The near house
    // stands at its left side's foot, so Aun walking in front of it is in front.
    { piece: "plate-house-far", z: 455 },
    { piece: "plate-hibiscus", z: 562 },
    { piece: "plate-house-near", z: 580 },
    { piece: "plate-pot-l", z: 660 },
    { piece: "plate-pot-s", z: 672 },
    // The sign: its white board is the page's sign.
    { piece: "plate-sign", z: 848 },
    // Fallen blossoms on the earth, thickest under the tree: only on the kit's earth (?ground=tiles); the painting's
    // own petals come with its ground.
    { ground: "tiles", piece: "fallen-1", foot: [300, 478], width: 190, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-4", foot: [175, 668], width: 250, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-3", foot: [95, 712], width: 200, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-2", foot: [440, 612], width: 230, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-one-1", foot: [512, 690], width: 32, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-one-3", foot: [800, 660], width: 34, z: FLAT_DETAIL },
    { ground: "tiles", piece: "fallen-one-2", foot: [905, 616], width: 30, z: FLAT_DETAIL },
    // The near low wall, its foot past the frame, and the bougainvillea spilling over it.
    { piece: "plate-near-wall", z: 990 },
    { piece: "plate-bougain-l", z: 996 },
    { piece: "plate-bougain-m", z: 996 },
    { piece: "plate-bougain-r", z: 997 }
  ],
  // The great tree and the bougainvillea in front are hung together from their own handfuls of blossom
  // (tools/crown-rig.py), each moved by its own weight.
  rigs: [{ piece: "plate-tree", rig: "rig-commons" }, ...["l", "m", "r"].map((side) => ({ piece: `plate-bougain-${side}`, rig: `rig-bougain-${side}` }))],
  // The wind (world-wind.js; quality round 1): the hibiscus, the flowers on the table and its cloth's hem.
  wind: [
    { piece: "plate-back-hedge", test: "bloom", shape: "sway", anchor: 346, px: 1.6, pace: 0.55 },   // from the cap up
    ...["plate-bush-l", "plate-bush-r", "plate-hibiscus", "plate-bush-small"].map((piece) => ({ piece, test: "bloom", shape: "sway", px: 1.6, pace: 0.55 })),
    { piece: "plate-table", where: [598, 338, 696, 404], anchor: 400, test: "bloom", shape: "sway", px: 1.2, pace: 0.6 },
    { piece: "plate-table", where: [478, 440, 650, 536], top: 436, test: "light", shape: "hang", px: 1, pace: 0.6 },
    { piece: "plate-table", where: [640, 470, 828, 536], top: 462, test: "light", shape: "hang", px: 1.2, pace: 0.6 }
  ],
  // The small moving details (world-motes.js, brief 47's Sheet F): the pot's steam, its fire, the lanterns'
  // glow, blossoms falling from the tree and a few bracts from the bougainvillea over the near wall.
  motes: [
    // The sky's clouds drift by (round 2: lifted whole off the far view, tools/sky-lift.py).
    { kind: "scroll", tile: "../sky-clouds.webp", box: [-60, 0, 1732, 168], speed: 1.4, row: 295, z: 2 },
    // Quality round 1: the steam from the kit pot's mouth (row 418), a tall wisp that barely lifts (it hung
    // loose above the pot); the flames in the gap between its stones, their foot on the front stone's top
    // (row 481: they were drawn over it).
    { kind: "rise", pieces: ["steam-1", "steam-2", "steam-3"], from: [394, 421], height: 88, rise: 10, period: 5, count: 3, z: 502 },
    { kind: "flicker", pieces: ["flame-1", "flame-2", "flame-3"], box: [381, 453, 406, 481], fps: 6, z: 502 },
    { kind: "glow", piece: "glow-1", at: [1103, 360], size: 64, period: 3.4, opacity: [0.35, 0.6], z: 456 },
    { kind: "glow", piece: "glow-2", at: [1308, 430], size: 96, period: 4.1, opacity: [0.35, 0.6], z: 581 },
    { kind: "fall", pieces: ["blossom-1", "blossom-2", "blossom-3", "blossom-4"], area: [40, 120, 1100, 330], ground: [430, 720],
      size: [14, 22], speed: [22, 38], count: 7, seed: 47 },
    { kind: "fall", pieces: ["bract-1", "bract-2", "bract-3"], area: [0, 700, 1672, 780], ground: [800, 870],
      size: [10, 15], speed: [14, 22], count: 3, z: 998, seed: 48 }
  ]
};
