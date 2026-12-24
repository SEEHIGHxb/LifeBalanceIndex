// The Market rebuilt from brief 45's kit (round 56, AGREEMENT.md section 72): the square, the harbour walk
// and the sea are a 3D ground in the kit's tiles, every thing stands on it as a painted cut-out, and the far
// view (the sea at sunset and the hill town across the bay) lies behind. Built by region-world.js, as the
// Highlands. Everything here is measured on the approved painting (market/plate-clean.webp) in its px
// (1672 x 941): where each thing stands (its foot) and how tall or wide it is painted there, or the box it
// fills. The kit was cut by tools/market-kit-cut.py.
//
// lens: the camera Lumi's walk already uses (regions.js MARKET.roam): level, its horizon the sea's edge at
// row 216, f 1447 px; eye: its height in metres with Lumi 1.2 m tall (118 px at row 473).
// A piece: as in layout/highlands-world.js, and cast: its painted shadow (brief 45's Sheet H) { piece,
// width (painting px), at (where the shadow's contact lies, if not under the thing's foot), flip }; reflect:
// its reflection in the sea (the boats). The sun is low over the sea on the left, so shadows reach right
// and a little toward the camera. No other shadows (contact false): the painting has none under the rest.
// Round 2 of the quality review (2026-12-22): every thing is now cut from the sharp painting itself
// (tools/market-cuts.py), so nothing stands beside its own painted copy; the kit gives the boats, the water's
// life and the ?ground=tiles floor. (The kit's version: previews/quality-review/round-2/before/market-world.js.)
// Where the fountain's jets land (painting px): the two broad falls splash; every one spreads rings.
const FALLS = [[345, 641], [547, 629]];
const JETS = [...FALLS, [371, 633], [391, 640], [500, 638], [520, 632]];
// The sea wall's edge on the sea side, near to far (painting px): the sea ends and its foam laps there.
const SEA_WALL = [[0, 562], [40, 555], [110, 534], [150, 522], [190, 512], [240, 502], [270, 496], [300, 489], [340, 481],
  [365, 476], [400, 461]];

// The white kerb and wall round the cascade's pool: stone, though as white as foam.
const POOL_KERB = [[530, 546], [549.5, 540], [573.4, 532.9], [584.4, 527.6], [598.7, 525], [619.6, 520.6], [618, 490], [618, 440], [682, 440], [682, 570], [530, 570]];

export const WORLD = {
  kit: "market/kit/",
  lens: { f: 1447, horizon: 216, cx: 836, eye: 2.614 },
  drift: { x: [6, 23], y: [2, 17] },
  // The ground's plane (m): wide and deep enough for the sea out to near the horizon; far off it fades
  // into the far view (which is the same sea), so its edge never shows.
  plane: { width: 900, near: 3, far: 700, fade: [90, 600] },
  // The kit's tiles by role: the square's paving, the harbour walk's, the sea's and the fountain's pool's
  // (no hill here, so no earth; its slot takes the paving).
  floorTiles: { turf: "paving", path: "quay", lake: "sea", earth: "paving", pool: "pool" },
  tiles: { turf: 1.9, path: 1.5, lake: 10, earth: 1.9, pool: 1.2 },   // metres one copy of each tile covers
  sea: "painted",                           // "tiles" to lay brief 45's sea tiles (?sea=tiles compares)
  // From the ground plate, so the sea is the painting's own with the boats' reflections in it, their strands
  // wavering (world-floor.js SHIMMER; round 2: the far view's sea was smoother and reflected nothing).
  seaFrom: "ground",
  shimmer: { px: 1.2, rows: 6, period: 3.2 },
  pool: "painted",                          // the painting's own pool water (?pool=tiles: brief 45's tile)
  // The painting, for that (from the kit's folder), at twice its size with GPT's finer detail laid in (round
  // 2, brief 54: tools/sharpen-merge.py); the far view, the ground and the repainted pieces likewise.
  plate: "../plate-clean-2x.webp",
  // The square and the quay are the painting's own sunlit cobbles (quality round 1: the kit's paving tile read
  // pale lilac with smaller stones, and its shadows as blobs), from the ground plate: the painting with every
  // standing thing filled in from the ground round it (tools/standing-mask.cjs, tools/ground-plate.py), so the
  // drift never shows a painted copy. Its painted shadows come with it, so the kit's casts are left out.
  // ?ground=tiles shows the kit's floor to compare.
  ground: "painted",
  path: "painted",
  groundPlate: "../plate-ground.webp",
  lakeFlow: [0.04, 0.1],                    // metres a second the sea's tile drifts (tiles only)
  poolFlow: [0.02, 0.03],                   // and the pool's
  wobble: { reach: 0.05, length: 3.2, period: 3.6 },
  contact: false,
  // The evening sun, low on the left: the painted shadows run right and a little down, about one and a half times
  // a thing's height (measured on the sign's post). Lumi and the star glass throw theirs the same way (sun-cast.js).
  sun: { way: [1.45, 0.24], colour: "rgb(86, 88, 139)", opacity: 0.46, blur: 0.9, lit: "lit-ground.webp" },
  // The water's life (world-shore.js). line: the sea's edge along the harbour wall, far to near; the kit's
  // foam rings lie along it (lips.straight is empty: straight lips read as cut paper). ripples: light ripples on the open sea; glints: gold glints on the sunset's path across
  // it (gold: the least share of the path where one lies, kit.json light); rings: rings spreading on the
  // fountain's pool.
  shore: {
    line: [[500, 384], [470, 400], [440, 425], ...[...SEA_WALL].reverse()],
    lips: { straight: [], curved: ["foam-ring"], every: 14, across: [0.8, 1.2], lap: 0.3 },
    ripples: { pieces: ["ripple-1", "ripple-2", "ripple-3", "ripple-4"], step: 2.6, near: 12, far: 60,
      across: [0.9, 2.2], period: [6, 10], drift: [-0.2, 0.5], peak: 0.7, seed: 45 },
    glints: { pieces: ["glint-1", "glint-2", "glint-3", "glint-4"], step: 1.6, near: 12, far: 70, gold: 0.5,
      across: [0.6, 1.6], period: [2.5, 4.5], drift: [0.1, 0.2], peak: 0.95, seed: 46 },
    rings: { on: "pool", pieces: ["pool-ring-1", "pool-ring-2", "pool-ring-3"], step: 0.45, near: 7.6, far: 10,
      across: [0.35, 0.7], period: [2.5, 4], drift: [0, 0], peak: 0.8, seed: 47 }
  },
  // Brief 45's Sheet I, flat on the square's paving (round 56): a few hairline cracks with a sprig in them,
  // a grid `step` m apart from `near` to `far` m away, each [piece, weight, [narrowest, widest] m across].
  // (Its worn patches read as smudges on the painted paving, so they are left out.) Only on the kit's tile
  // (?ground=tiles): the painting's own cobbles have their own wear, and the cracks read as dirt there.
  scatter: [{ ground: "tiles", seed: 56, step: 3, near: 5.5, far: 15, flat: true, pieces: [["crack-1", 1, [0.6, 0.9]], ["crack-2", 1, [0.6, 0.9]]] }],
  water: { "plate-cascade": [-0.4, 1, 2, 0, POOL_KERB], "plate-fountain-jets": [0, 1, 0, 1] },   // the cascade runs down to the left; the fountain's jets fall in streaks
  // The fountain (quality round 1): where its jets land the water splashes (the kit's two splashes in turn) and
  // rings spread on the pool.
  motes: [
    // The clouds drift by behind the mountain and the town (tools/market-sky.py: the far view taken apart).
    { kind: "scroll", tile: "../sky-clouds.webp", box: [-60, 0, 1732, 172], speed: 1.4, row: 231, z: 2 },
    ...FALLS.map(([x, y], i) => ({ kind: "flicker", pieces: ["splash-1", "splash-2"], box: [x - 17, y - 14, x + 17, y + 5], fps: 5, phase: i * 0.37, z: 652 })),
    ...JETS.map((at, i) => ({ kind: "spray", at, count: i < 2 ? 12 : 4, up: i < 2 ? [34, 72] : [16, 34], out: i < 2 ? 26 : 12,
      size: i < 2 ? [1.3, 2.9] : [1, 1.7], z: 653, seed: 60 + i })),
    ...JETS.map(([x, y], i) => ({ kind: "ring", pieces: ["pool-ring-1", "pool-ring-2"], at: [x, y + 1], size: i < 2 ? [10, 46] : [5, 26],
      period: 1.5, count: 2, opacity: 0.55, z: 645 })),
    // Rings run out over the fountain's upper bowl from its column, and over the cascade's pool from its foot (round 3).
    { kind: "ring", pieces: ["pool-ring-1", "pool-ring-2"], at: [447, 529], size: [58, 156], flat: 0.2, period: 3.2, count: 3, opacity: 0.6, z: 650, row: 652,
      within: [[371.5, 531], [378, 525], [392, 520], [417, 517], [418, 531], [437, 534], [463, 534], [475, 530], [475, 517], [500, 519], [516, 525.5],
        [521, 531], [514, 537], [495, 541], [470, 543.4], [447, 544], [420, 543.4], [395, 540.4], [378, 535.6]] },
    { kind: "ring", pieces: ["pool-ring-2", "pool-ring-1"], at: [506, 497], size: [36, 128], flat: 0.22, period: 3.4, count: 3, opacity: 0.5, z: 453, row: 500,
      within: [[472, 495], [500, 499.5], [540, 500], [582, 503], [577, 511], [563, 514], [560, 523], [574, 528], [548, 535], [543, 526], [529, 514], [505, 508], [480, 506]] }
  ],
  // The wind (world-wind.js): the trees, potted flowers and near bushes sway from their feet, the vines hang
  // and stir, the awnings' scalloped hems flutter, and the boats' sails belly between yard and boom.
  // The lemon tree, the quince tree and the near bough are hung together from their own leaves and fruit
  // (tools/tree-rig.py, tools/crown-rig.py), so the wind does not bend them.
  rigs: [{ piece: "plate-lemon", rig: "rig-lemon" }, { piece: "plate-quince", rig: "rig-quince" }, { piece: "plate-branch", rig: "rig-branch" }],
  wind: [
    { piece: "plate-bush", where: [100, 718, 285, 834], anchor: 850, test: "plant", shape: "sway", px: 2.4, pace: 0.6 },
    { piece: "plate-bush", where: [252, 795, 378, 876], anchor: 896, test: "plant", shape: "sway", px: 2.4, pace: 0.6 },
    { piece: "plate-pot-near", where: [545, 690, 682, 774], anchor: 782, test: "plant", shape: "sway", px: 2.8, pace: 0.6 },
    { piece: "plate-pot-left", where: [136, 588, 254, 670], anchor: 678, test: "plant", shape: "sway", px: 2.8, pace: 0.6 },
    { piece: "plate-pot-right", where: [660, 562, 810, 662], anchor: 670, test: "plant", shape: "sway", px: 2.8, pace: 0.6 },
    { piece: "plate-stairs", where: [556, 202, 682, 262], anchor: 268, test: "bloom", shape: "sway", px: 1.6, pace: 0.6 },
    { piece: "plate-cascade", where: [488, 288, 572, 344], anchor: 350, test: "bloom", shape: "sway", px: 1.6, pace: 0.6 },
    // the house: the shrub by its door, the vines over the wall and the flowers on its balconies, the stall's hem
    { piece: "plate-house", where: [1022, 310, 1068, 362], anchor: 368, test: "leaves", shape: "sway", px: 1.6, pace: 0.6 },
    { piece: "plate-vine-left", top: 4, reach: 90, test: "any", shape: "hang", px: 3.4, pace: 0.5 },
    { piece: "plate-vine-right", top: 4, reach: 90, test: "any", shape: "hang", px: 3.4, pace: 0.5 },
    { piece: "plate-house", where: [1146, 92, 1262, 198], top: 92, reach: 70, test: "leaves", shape: "hang", px: 3, pace: 0.5 },
    { piece: "plate-house", where: [1532, 24, 1690, 182], top: 24, reach: 90, test: "leaves", shape: "hang", px: 3, pace: 0.5 },
    { piece: "plate-stall-hem", top: 232, reach: 26, test: "any", shape: "hang", px: 4.2, pace: 0.8 },
    { piece: "plate-awning", where: [-12, 704, 118, 772], top: 706, reach: 50, test: "any", shape: "hang", px: 4, pace: 0.8 },
    // The boats' sails fill and slacken between yard and boom, held at their masts.
    { piece: "plate-boat-near", where: [206, 142, 318, 300], fills: "left", mast: [317, 40], test: "light", shape: "billow", px: 5, pace: 0.3 },
    { piece: "plate-boat-near", where: [327, 168, 406, 311], fills: "right", mast: [328, -24], test: "light", shape: "billow", px: 4.5, pace: 0.3 },
    { piece: "plate-boat-mid", where: [456, 184, 504, 256], fills: "left", mast: [503, 20], test: "light", shape: "billow", px: 2.6, pace: 0.35 },
    { piece: "plate-boat-mid", where: [508, 194, 550, 256], fills: "right", mast: [508, -14], test: "light", shape: "billow", px: 2.4, pace: 0.35 },
    { piece: "plate-boat-far", where: [388, 170, 434, 231], fills: "left", mast: [433, 18], test: "light", shape: "billow", px: 2.2, pace: 0.4 },
    { piece: "plate-boat-far", where: [438, 190, 468, 232], fills: "right", mast: [438, -10], test: "light", shape: "billow", px: 1.8, pace: 0.4 }
  ],
  // The floor, painted in frame px: the square's paving (red) with the fountain's steps, the harbour walk with
  // the sea wall on it (green), the sea from the horizon to the wall (blue) and the fountain's pool with the pool
  // under the cascade.
  floor: {
    turf: [[-100, 380], [1772, 380], [1772, 1010], [-100, 1010]],
    path: [[500, 384], [470, 400], [440, 425], ...[...SEA_WALL].reverse(),
      [-100, 588], [-100, 750], [0, 715], [100, 680], [212, 640], [450, 566], [452, 488], [500, 420]],
    lake: [[-100, 214], [592, 214], [592, 290], [530, 330], [500, 384], [470, 400], [440, 425], ...[...SEA_WALL].reverse(),
      [-100, 588]],
    pool: [Array.from({ length: 48 }, (_, i) => [452 + 200 * Math.cos((2 * Math.PI * i) / 48), 656 + 60 * Math.sin((2 * Math.PI * i) / 48)]),
      [[452, 484], [470, 488], [545, 488], [582, 498], [566, 514], [572, 523], [630, 519], [600, 528], [548, 540], [520, 545], [440, 530], [440, 500]]]
  },
  // Far to near. row: the ground row a cut moves with in the drift. The house with the stall and its baskets
  // stands at the square's back, under Lumi's row; the lemon tree, the stair and the cascade in front of it.
  pieces: [
    { piece: "far-land", box: [300, 6.5, 1672, 231], z: 3, row: 231 },
    // The boats, cut from the painting; the sea they ride on keeps the painting's own reflections of them.
    { piece: "plate-boat-far", z: 249, row: 249, bob: [0.6, 4.6, 0.5] },
    { piece: "plate-boat-mid", z: 277, row: 277, bob: [0.8, 5.2, 0.6] },
    { piece: "plate-boat-near", z: 355, row: 355, bob: [1.4, 5.8, 0.7] },
    { piece: "plate-moorings", z: 358, row: 358 },
    { piece: "plate-house", z: 440, row: 472 },
    ...["stall-hem", "vine-left", "vine-right"].map((name) => ({ piece: `plate-${name}`, z: 441, row: 472 })),   // what the wind moves on it
    { piece: "plate-cascade", z: 452, row: 500 },
    { piece: "plate-stairs", z: 455, row: 500 },
    { piece: "plate-lemon", z: 460, row: 432 },
    { piece: "plate-post-3", z: 484, row: 484 },
    { piece: "plate-post-2", z: 518, row: 518 },
    { piece: "plate-post-1", z: 558, row: 558 },
    // The fountain: the carp swim between its back rim and its front one.
    { piece: "plate-basin-back", z: 640, row: 650 },
    { piece: "plate-fountain-centre", z: 650, row: 652 },
    { piece: "plate-fountain-jets", z: 651, row: 652 },
    { piece: "plate-quince", z: 668, row: 666 },
    { piece: "plate-pot-left", z: 723, row: 722 },
    { piece: "plate-sign", z: 765, row: 766 },
    { piece: "plate-basin-front", z: 805, row: 760 },
    // The pot by the fountain stands behind Lumi as she walks in front of it; only its leaves over the rim lie on that.
    { piece: "plate-pot-right", z: 721, row: 722 },
    { piece: "plate-pot-right", z: 806, row: 722, within: [640, 694] },
    { piece: "plate-pot-near", z: 826, row: 828 },
    { piece: "plate-branch", z: 945, row: 945 },
    // The near left corner, moving together.
    { piece: "plate-bush", z: 974, row: 900 },
    { piece: "plate-railing-left", z: 975, row: 900 },
    { piece: "plate-awning", z: 976, row: 900 },
    { piece: "plate-railing-right", z: 977, row: 940 }
  ]
};
