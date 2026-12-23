// The Star Dial rebuilt from brief 53's kit (round 65, AGREEMENT.md section 81), as the other places were from
// theirs: the court's white marble is a 3D ground, every thing stands on it as a painted cut-out, and the far
// view (the dawn sky with its last stars over the sea of clouds) hangs behind. Built by region-world.js.
// Everything is measured on the approved painting (star-dial/plate-clean.webp) in its px (1672 x 941).
//
// The marble is the painting's own (ground "painted"): its slabs and the black lines inlaid across the court
// run to the dial, which brief 53's marble tile (plain slabs) cannot follow; ?ground=tiles lays that tile.
//
// Cut from the painting (tools/region-standins.py): the colonnade with its shelves of books, the
// lantern-keeper's house, the eight gates and the balustrades between them, the dial (in bands of rows, so
// Lumi walks round it), the reading table with its books, the sign and the front railing on its parapet
// (brief 53's Sheet A paints these straight on; the painting shows them at a slant). From the kit
// (tools/region-kit-cut.py): the far view, the marble tile (?ground=tiles), and Sheet B's last stars
// twinkling and mist turning in the gates (its cloud banks, soft and grey over the moving sea, went in round 3). Its Sheet C shadows are
// not used: the painting's ground has its own.
//
// lens: the camera Lumi's walk already uses (regions.js STAR_DIAL.roam): level, its horizon row 165 (the sea
// of clouds' far edge), f 940 px; eye: its height in metres with Lumi 1.2 m tall (118 px at row 476).
const SKY = 165;    // the lens's horizon: a mote at this row holds still with the far view
const CLOUD = 2;    // the cloud banks, behind everything standing
// Each gate's foot (the kerb under its nearer pillar), and the mist turning in its opening just in front of it.
const GATES = [
  { piece: "plate-gates-left", z: 358, mist: [[658, 312], [750, 312], [841, 312]] },
  { piece: "plate-gate-1", z: 377, mist: [[1167, 318]] },
  { piece: "plate-gate-2", z: 386, mist: [[1261, 325]] },
  { piece: "plate-gate-3", z: 398, mist: [[1358, 332]] },
  { piece: "plate-gate-4", z: 410, mist: [[1457, 340]] },
  { piece: "plate-gate-5", z: 430, mist: [[1558, 352]] }
];
// The eight doors' openings, cut from the painting up to their coloured rings (tools/star-dial-cuts.py, quality
// round 3; measured round heads left the orange and the violet door's clouds over their rings), and the foot of
// the gate each is in.
const DOORS = [358, 358, 358, 377, 386, 398, 410, 430].map((z, i) => ({ shape: `door-${i + 1}`, z }));
// The night's last stars, where the far view was painted with them (tools/star-dial-sky.py lifts them off it and
// lists them): x, row, star piece, px across. The brightest are the largest.
const STARS = [
  ...[[441, 12], [1551, 11], [698, 23], [942, 14], [1216, 29], [1331, 24]].map((at, i) => [...at, `star-${5 + (i % 2)}`, 25]),
  ...[[826, 15], [761, 27], [1454, 38], [655, 42], [1107, 31], [1570, 20], [1062, 47], [1405, 45], [266, 23]].map((at, i) => [...at, `star-${3 + (i % 2)}`, 20]),
  ...[[1500, 61], [1290, 19], [638, 75], [130, 35], [555, 40], [328, 55], [218, 47], [1135, 66], [671, 23], [251, 39], [629, 24],
    [497, 34], [1379, 66], [1209, 88], [1528, 53], [345, 45], [1467, 13]].map((at, i) => [...at, `star-${1 + (i % 2)}`, 15])
];

export const WORLD = {
  kit: "star-dial/kit/",
  lens: { f: 940, horizon: SKY, cx: 836, eye: 3.163 },
  drift: { x: [6, 23], y: [2, 17] },
  // The ground's plane (m): from in front of the camera (the frame's foot is 3.8 m away) to past the court's
  // far edge (the gates' feet, 16 m away).
  plane: { width: 60, near: 3, far: 20 },
  floorTiles: { turf: "marble", path: "marble", lake: "marble", earth: "marble" },
  tiles: { turf: 3, path: 3, lake: 3, earth: 3 },   // metres one copy of the marble covers (four slabs across)
  ground: "painted",                    // the painting's own marble (?ground=tiles: brief 53's tile)
  plate: "../plate-clean-2x.webp",        // the painting, for it (from the kit's folder)
  // The dawn sun, low on the right: the painted shadows run left and a little down, somewhat shorter than a thing is
  // tall, violet on the marble (measured on the table and the sign: 180, 180, 200 on 222, 214, 222; quality round 3).
  sun: { way: [-0.85, 0.1], colour: "rgb(131, 140, 174)", opacity: 0.46, blur: 0.9, lit: "lit-ground.webp", pool: "62 62 100" },
  lakeFlow: [0, 0],
  contact: false,
  // The court, from a few px behind the feet of the house, gates and balustrades (their pieces cover the
  // seam) to past the frame; beyond, the far view's sea of clouds.
  floor: {
    turf: [[-100, 1010], [-100, 425], [332, 425], [589, 416], [592, 380], [600, 352], [1108, 352], [1212, 362],
      [1309, 372], [1406, 384], [1506, 396], [1612, 416], [1684, 438], [1772, 445], [1772, 1010]]
  },
  pieces: [
    // Back to front. Lumi walks the court in front of the gates and the house (regions.js STAR_DIAL.roam), so
    // all of those stand behind her; the dial by its bands (each by its top row: whoever stands beside it is
    // in front of the bands behind her feet), the table, the sign and the railing by their feet.
    { piece: "plate-balustrade-back", z: 358 },
    ...GATES.map(({ piece, z }) => ({ piece, z })),
    { piece: "plate-house", z: 417 },   // its front edge by the gates (Lumi passes its corner there)
    { piece: "plate-balustrade-right", z: 452 },
    { piece: "plate-colonnade", z: 437 },   // its last pillar's plinth (nothing walks by the rest)
    { piece: "plate-dial-1", z: 501 },
    // (its front two held at 644, so its lit sockets' glows, at 645 by regions.js STAR_DIAL.dial.z, lie
    // over them and under whoever stands in front of the dial, kept to row 645 on by roam.glassFoot)
    ...[531, 561, 591, 621, 644, 644].map((z, i) => ({ piece: `plate-dial-${i + 2}`, z })),
    { piece: "plate-table", z: 646 },
    { piece: "plate-sign", z: 874 },
    { piece: "plate-railing", z: 941 }
  ],
  // The small moving details (world-motes.js, brief 53's Sheet B): the last stars twinkling in the far view's
  // sky (on its own stars) and mist turning in each gate's opening. Quality round 1 (2026-12-18): the sea of
  // clouds itself slides by in two bands (the nearer faster), clouds pass through every door, each at its
  // own pace. Round 2: every star twinkles and drifts, one shoots now and then, and the clouds go faster, those in the
  // doors smaller.
  motes: [
    { kind: "stars", stars: STARS, span: [-40, 1712], speed: 1.5, period: [2.6, 5.8], opacity: [0.18, 1], grow: 0.4, row: SKY, z: CLOUD },
    { kind: "shoot", area: [620, 8, 1560, 46], angle: 14, length: 96, reach: 250, life: 1.1, every: 9, row: SKY, z: CLOUD, seed: 65 },
    { kind: "scroll", tile: "../cloud-sea-far.webp", box: [-60, 160, 1732, 240], speed: 3.2, fade: [0.35, 0.3], row: SKY, z: CLOUD },
    { kind: "scroll", tile: "../cloud-sea-near.webp", box: [-60, 222, 1732, 342], speed: 5.4, phase: 400, fade: [0.25, 0.2], row: SKY, z: CLOUD },
    ...DOORS.map(({ shape, z }, i) => (
      { kind: "scroll", tile: "../cloud-door.webp", shape,
        speed: 4.4 + (i % 3) * 1.6, phase: i * 97, fade: [0, 0.14], opacity: 0.75, row: z, z: z + 1 })),
    ...GATES.flatMap(({ z, mist }) => mist.map((at, i) => (
      { kind: "drift", piece: `wisp-${1 + ((at[0] + i) % 3)}`, at, width: 46, reach: 4, period: 9 + (at[0] % 5),
        phase: (at[0] % 7) / 7, opacity: [0.1, 0.4], row: z, z: z + 1 })))
  ]
};
