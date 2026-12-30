// The six regions' pages (place.html?place=<id>, region-page.js), 2026-11-28. Each is a
// point-and-click plate like the Market's: its keeper, its sign and its star glass are click spots.
// Until brief 21's painting is chosen, a region stands on a stand-in: a soft sky and ground in its
// colour, the keeper's approved chibi front cut out (tools/cut-keeper-standins.py), and a plain sign.
// When the painting comes, set `plate` and measure the keeper, sign and glass on it (frame px), then add
// its reactions; nothing else changes.
// Words: label, place and story are the A2 islands' (words/islands.js, with approved Thai).
// grass: the island's pastel of the region's app colour (islands.js); elder: the keeper never shows the
// look-away "thinking" face (owner, 2026-11-04: it reads as hesitation).
// Since round 33 (2026-12-01) the Market and the Still Water are region pages too, on their recoloured
// paintings: Lumi and Nim stand in their painted wave's first frame and wave when pointed at (wave: their
// puppets/<name>/poses/wave), and talk with their own portraits (portraits).
import { EXPRESSIONS } from "../shared/lumi-chat/script.js";
import { KEEPERS } from "../words/keepers.js";

const FRAME = [1664, 936];   // the stand-in's frame: the Still Water's painting size
const STANDIN = {
  plate: null,
  frame: FRAME,
  standin: { foot: [760, 720], height: 210 },
  sign: [430, 600, 530, 760],
  glass: { foot: [1130, 700], height: 100 }
};

// The regions repainted under ART-DIRECTION.md (the Commons and the Highlands: brief 25's refined
// commons-2 and highlands-2, round 29; the Workshop and the Wildwood: brief 26's workshop-1 and
// wildwood-1, round 31), each on its clean plate (briefs 27 and 29) with its own star glass and its three
// reactions (rounds 30 and 32), all cut and measured by tools/cut-region-pieces.py; the engine is
// region-life.js. Painting px. life: the region's reactions module; reactions: { id, label, said }, the
// name on the label and the line a screen reader hears when one plays. (The round 3 Highlands, brief 22's
// plate with its alpacas, banners and splash, highlands-reactions.js, is retired; the files stay, as do
// each region's plate-collage.webp.)
const HIGHLANDS = {
  plate: "highlands/plate-clean.webp",
  // Round 50 (AGREEMENT.md section 63): rebuilt from brief 41's kit, a 3D floor with every thing a cut-out on
  // it and a slight drift (region-world.js); ?world=off shows the painting above.
  world: "layout/highlands-world.js",
  living: { waves: { px: 1.6, top: 445, span: 500 }, float: { x: 6, y: 0, speed: 0.22 } },   // round 46: its painting moves (living-plate.js; maps by tools/region-motion.py)
  frame: [1672, 941],
  standin: { foot: [737, 476], height: 118 },   // Kao beside the track, right of the arch
  sign: [628, 580, 912, 812],                   // the stone cairn with its slate slab
  glass: { foot: [1020, 720], height: 112, kind: "highlands-2" },   // on the open turf right of the cairn
  life: "highlands-life.js",
  wave: "physical",   // the keeper's painted wave (brief 36, round 45; teal runner since round 47, brief 37)
  act: true,   // now and then the keeper does one small thing (puppets/<wave>/poses/act, brief 38, round 47)
  // Kao walks the meadow and the stone path (round 48, keeper-walk.js). Since the round 49 pilot (AGREEMENT.md
  // section 62) the ground is measured from the things on it, not from the path: the meadow's white flowers
  // (74 measured, 12 px across at row 440 to 17-20 px at rows 800-840) and the alpacas (Kao as tall as an
  // alpaca's raised head: 115 px at row 506, 124 px at row 563) both put the horizon about 430 px above the
  // frame, a high camera looking down; the path's border cobbles (14 px at row 430, 56 px at row 880) are
  // painted steeper, a leading line. f: the path's flat stones, about 0.27 as deep as wide at row 700.
  // `before`: round 48's ground (the cobbles' horizon), shown with ?floor=old to compare.
  roam: {
    horizon: -430,
    f: 4200,
    ground: [[[430, 432], [700, 430], [1090, 430], [1100, 480], [1210, 530], [1215, 580], [1105, 600], [1080, 700],
      [1150, 730], [1150, 775], [640, 775], [645, 830], [310, 830], [290, 700], [330, 600], [395, 520]]],
    // The near flagpole's foot; the cairn's footing; the arch's right pillar (its front face at row 493, about as
    // deep as it is wide), which Kao can now pass behind on the way to the path.
    block: [[1008, 420, 1028, 438], [640, 745, 910, 808], [560, 465, 692, 493]],
    before: {
      horizon: 280, f: 1200,
      ground: [[[430, 432], [540, 432], [565, 500], [695, 500], [700, 430], [1090, 430], [1100, 480], [1210, 530],
        [1215, 580], [1105, 600], [1080, 700], [1150, 730], [1150, 775], [640, 775], [645, 830], [310, 830],
        [290, 700], [330, 600], [395, 520]]],
      block: [[1008, 420, 1028, 438], [640, 745, 910, 808]]
    },
    covers: "highlands/covers/",   // the cairn and the arch: Kao passes behind them (tools/cut-covers.py)
    things: [
      { id: "alpaca", at: [1035, 574], face: "right", reaction: "alpacas" },   // pats the white alpaca
      { id: "flagpole", at: [1046, 448], face: "left" },                        // a calf stretch at the near pole
      // looks through the telescope, bent to its eyepiece (the crouched drawings put it on Kao's headband)
      { id: "telescope", at: [947, 752], face: "right", play: [[1, 2.4], [4, 1]] },
      { id: "path", route: [[485, 445], [455, 800]], at: [490, 520], face: "front", pace: 1.7, use: false }   // jogs the path (the jog is the walk)
    ]
  },
  reactions: [
    { id: "alpacas", label: "Alpacas", said: "The black alpaca looks up and chews while the white one takes a step." },
    { id: "banners", label: "Banners", said: "A gust snaps the banners out, then they settle." },
    { id: "condor", label: "Condor", said: "The condor glides out in a slow arc and comes back." }
  ]
};
const COMMONS = {
  plate: "commons/plate-clean.webp",
  // Rebuilt from brief 47's kit (round 59): the courtyard's earth as a 3D ground with every thing on it a
  // painted cut-out (region-world.js); ?world=off shows the painting.
  world: "layout/commons-world.js",
  living: { float: { x: 6, y: 0, speed: 0.22 } },
  topShare: 0.15,   // a short wide window keeps the tops of the roofs; the foreground gives way
  frame: [1672, 941],
  standin: { foot: [877, 512], height: 118 },   // Aun at the table's end
  sign: [1118, 644, 1302, 846],                 // the rose pillar with its white board
  glass: { foot: [440, 772], height: 112, kind: "commons" },        // on the open ground at the front left
  life: "commons-life.js",
  wave: "relationships",   // the keeper's painted wave (brief 36, round 45)
  act: true,
  // Aun walks the courtyard (round 48, keeper-walk.js). Horizon: the savanna's far edge beyond the wall.
  roam: {
    horizon: 295,
    ground: [[[450, 400], [1050, 400], [1100, 430], [1100, 570], [1220, 600], [1440, 612], [1440, 680], [1310, 690],
      [1120, 740], [640, 745], [500, 790], [310, 790], [300, 640], [250, 620], [320, 505], [330, 470]]],
    block: [[470, 398, 850, 550], [330, 410, 450, 505]],   // the long table and its benches; the pot on its fire
    things: [
      // lifts the spoon from the pot and tastes (the low stirring drawing reached the fire, not the pot)
      { id: "pot", at: [448, 516], face: "left", play: [[1, 1], [3, 1.6], [1, 0.8]] },
      // lays cups along the table; from the pot's side she rounds the benches' end, from her own she goes straight
      { id: "table", route: [[560, 562]], fromLeft: true, at: [762, 562], face: "back",
        leaves: { file: "./commons/pieces/table-cup.webp", at: [793.7, 444.5], width: 17.2, row: 556, frame: 4 } }
    ]
  },
  reactions: [
    { id: "lovebirds", label: "Lovebirds", said: "The lovebirds lean together, then one flutters its wings." },
    { id: "fowl", label: "Guinea fowl", said: "The guinea fowl hurry a few steps, then peck again." },
    { id: "goats", label: "Goat and kid", said: "The kid gets up, nuzzles its mother, then lies down again." }
  ]
};
// The Crossroads and the Lookout: brief 28's crossroads-3 and lookout-2 (round 33) on brief 30's clean
// plates, with their own star glasses and their round 34 reactions (their collages stay as files).
const CROSSROADS = {
  plate: "crossroads/plate-clean.webp",
  // Rebuilt from brief 48's kit (round 61): the plaza's paving as a 3D ground with its violet bands, every
  // thing on it a painted cut-out (region-world.js); ?world=off shows the painting.
  world: "layout/crossroads-world.js",
  living: { float: { x: 6, y: 0, speed: 0.22 } },
  frame: [1672, 941],
  standin: { foot: [875, 525], height: 118 },   // Pun between the well and the donkey's trough
  sign: [1250, 520, 1475, 835],                 // the dark fingerpost with its violet boards
  // on the paving in front of the well; its tag at its right (quality round 1: above it, the tag lay on the well's step)
  glass: { foot: [740, 788], height: 112, kind: "crossroads", tag: [892, 744] },
  life: "crossroads-life.js",
  wave: "socialContribution",   // the keeper's painted wave (brief 36, round 45)
  act: true,
  // Pun walks the plaza (round 48, keeper-walk.js). Horizon: the paving's rows, 14 px deep at row 560 and
  // 29 px at row 880, meet at row 261.
  roam: {
    horizon: 261,
    ground: [[[840, 470], [1330, 470], [1460, 600], [1460, 830], [400, 830], [390, 700], [434, 680], [840, 680]]],
    block: [[434, 205, 831, 675], [940, 500, 1160, 600]],   // the well under its roof; the trough
    things: [
      // a hand on the well's post, looking in; the keeper's tag beside the head, off the bucket and its rope
      { id: "well", at: [610, 690], face: "back", tagBy: [-104, 40] },
      // holds bread up to the donkey over the trough; the keeper's tag to the left, off its ears
      { id: "donkey", at: [1018, 610], face: "right", reaction: "donkey", tagBy: [-92, 52] }
    ]
  },
  reactions: [
    { id: "doves", label: "Doves", said: "The doves flutter up from the well and settle on its rim again." },
    { id: "camel", label: "Camel", said: "The camel turns its head and chews." },
    { id: "donkey", label: "Donkey", said: "The donkey lifts its head, flicks its ears and drinks again." }
  ]
};
const LOOKOUT = {
  plate: "lookout/plate-clean.webp",
  // Rebuilt from brief 49's kit (round 63): the terrace's paving as a 3D ground, every thing on it a painted
  // cut-out (region-world.js); ?world=off shows the painting.
  world: "layout/lookout-world.js",
  living: {},
  frame: [1672, 941],
  standin: { foot: [930, 676], height: 118 },   // Tawan on the open terrace
  sign: [1298, 608, 1458, 865],                 // the white plaque on its iron post
  glass: { foot: [1110, 666], height: 112, kind: "lookout" },       // on the terrace by the observatory's steps
  life: "lookout-life.js",
  wave: "humanityFuture",   // the keeper's painted wave (brief 36, round 45)
  act: true,
  // Tawan walks the terrace (round 48, keeper-walk.js). Horizon: the world's (layout/lookout-world.js, round
  // 66), measured on the painting's slabs and planters; round 48 had put it at the far mountains' foot (405),
  // which grew him up to 14% too tall at the front of the terrace.
  roam: {
    horizon: 300,
    ground: [[[200, 760], [560, 590], [1000, 575], [1235, 580], [1240, 770], [905, 780], [870, 900], [250, 900],
      [150, 860]]],
    block: [[608, 530, 843, 651]],   // the lavender planter
    things: [
      { id: "railing", at: [430, 684], face: "back", tagBy: [88, 36] },             // leans on the railing; the tag off the kites' knots
      { id: "lavender", at: [722, 666], face: "back" }                              // tends the lavender
    ]
  },
  reactions: [
    { id: "owl", label: "Owl", said: "The owl turns its head and ruffles its wings." },
    { id: "swifts", label: "Swifts", said: "The swifts dart across the sky in a loop." },
    { id: "kites", label: "Kites", said: "The kites dip and sway on their strings." }
  ]
};
const WORKSHOP = {
  plate: "workshop/plate-clean.webp",
  // Rebuilt from brief 50's kit (round 63): the yard's cobbles as a 3D ground, every thing on it a painted
  // cut-out (region-world.js); ?world=off shows the painting.
  world: "layout/workshop-world.js",
  living: {},
  topShare: 0.15,   // a short wide window keeps the tops of the roofs; the foreground gives way
  frame: [1672, 941],
  standin: { foot: [898, 558], height: 118 },   // Fah in front of the workshop, left of the bench
  sign: [198, 612, 400, 920],                   // the copper gear on its iron bracket
  glass: { foot: [1180, 774], height: 112, kind: "workshop" },      // on the open cobbles at the front right
  life: "workshop-life.js",
  wave: "personalGoals",   // the keeper's painted wave (brief 36, round 45)
  act: true,
  // Fah walks the yard (round 48, keeper-walk.js). Horizon: the setting sun on the hills.
  roam: {
    horizon: 267,
    ground: [[[420, 585], [580, 550], [940, 550], [1150, 560], [1170, 665], [1350, 680], [1330, 820], [1100, 870],
      [400, 870], [330, 700]]],
    block: [[478, 500, 570, 582], [940, 465, 1130, 556], [1160, 460, 1515, 662]],   // the anvil; the bench; the timber
    things: [
      { id: "anvil", at: [592, 588], face: "left" },                                // taps metal on the anvil
      { id: "timber", at: [1240, 674], face: "right" }                              // measures a plank
    ]
  },
  reactions: [
    { id: "storks", label: "Storks", said: "The storks throw their heads back and clatter their bills." },
    { id: "robin", label: "Robin", said: "The robin hops along the bench and sings." },
    { id: "tabby", label: "Tabby cat", said: "The cat stretches, yawns and curls up again." }
  ]
};
const WILDWOOD = {
  plate: "wildwood/plate-clean.webp",
  // Rebuilt from brief 51's kit (round 64): the clearing's earth and the river as a 3D ground, every thing on
  // it a painted cut-out (region-world.js); ?world=off shows the painting.
  world: "layout/wildwood-world.js",
  living: { float: { x: 8, y: 0, speed: 0.18 } },
  frame: [1672, 941],
  standin: { foot: [759, 677], height: 118 },   // Ton in the clearing by the stepping stones
  sign: [343, 662, 537, 900],                   // the teak board wrapped in a vine
  glass: { foot: [1000, 786], height: 112, kind: "wildwood" },      // on the wet earth right of the clearing
  life: "wildwood-life.js",
  wave: "environment",   // the keeper's painted wave (brief 36, round 45)
  act: true,
  // Ton walks the clearing (round 48, keeper-walk.js). Horizon: the river's far reaches in the mist.
  roam: {
    horizon: 422,
    glassFoot: [950, 764, 1050, 801],   // its tripod with room before it: he passed through its near foot (round 2)
    // its right edge goes round the flowers and the row of stones below them (round 3: they walked over both)
    ground: [[[560, 600], [1000, 595], [1044, 690], [1050, 748], [1110, 752], [1180, 757], [1235, 766], [1345, 760], [1335, 790], [1290, 815], [560, 815], [540, 700]]],
    things: [
      // Scratches the buffalo's head: close by its cheek, behind the tall grass (quality round 3: at [1305, 796]
      // they scratched the air 70 px short of it), just in front of it (it is drawn at row 763).
      { id: "buffalo", at: [1262, 767], face: "right", then: "front", reaction: "buffalo" },
      { id: "rice", at: [960, 612], face: "back" }                                  // checks the rice
    ]
  },
  reactions: [
    { id: "hornbill", label: "Hornbill", said: "The hornbill hops along its branch and calls." },
    { id: "egrets", label: "Egrets", said: "The egrets lift off and settle back in the paddy." },
    { id: "buffalo", label: "Water buffalo", said: "The buffalo flicks its ears, lifts its head and lies back." }
  ]
};
// Brief 26's market-2 and still-water-1 (round 31), on brief 29's clean plates (round 33). The Market keeps
// brief 20's brass star glass; the Still Water has its new lacquer one.
const MARKET = {
  plate: "market/plate-clean.webp",
  // Rebuilt from brief 45's kit (round 56): the square, the harbour and the sea as a 3D ground with every
  // thing on it a painted cut-out (region-world.js); ?world=off shows the painting.
  world: "layout/market-world.js",
  living: { waves: { px: 2.6, top: 231, span: 290 } },
  frame: [1672, 941],
  standin: { foot: [988, 473], height: 118 },   // Lumi in front of the stall's dark door
  sign: [1216, 515, 1432, 770],                 // the brass plate on its iron bracket
  signTag: [1258, 508],                         // its name tag's foot: over the post, clear of the chalkboard's feet
  glass: { foot: [1080, 726], height: 112, kind: "market" },        // on the open paving left of the sign
  wave: "lumi",
  act: true,
  // Lumi walks the square (round 48, keeper-walk.js). Horizon: the sea's edge; f: the fountain's rim, 0.30 as
  // deep as wide at row 650.
  roam: {
    horizon: 216,
    f: 1447,
    // With the fountain's front steps (quality round 1): a strip in front of the near pot (its foot at row 826)
    // to the open step left of it, below the basin's front rim (row 805).
    ground: [[[800, 472], [1060, 472], [1360, 475], [1450, 500], [1500, 520], [1500, 700], [1390, 720], [1380, 860],
      [700, 860], [430, 868], [430, 808], [545, 812], [560, 842], [690, 842], [690, 740], [800, 730]]],
    // The stall (its corner posts stand at row 476) and the two lemon baskets on the ground before it, at their
    // rows in layout/market-world.js (round 66): Lumi walks in front of them, never along the counter behind
    // the big basket.
    block: [[1012, 140, 1490, 476], [1088, 370, 1192, 480], [1280, 419, 1350, 488]],
    things: [
      // weighs a lemon: it stays in the left pan once let go
      { id: "scales", at: [1210, 480], face: "back",
        leaves: { file: "./market/kit/pieces/pan-lemon.webp", at: [1189.5, 343.6], width: 16, row: 472, frame: 4 } },
      // a hand in the fountain, from its front step (quality round 1: from row 742 by the near-right pot, she
      // seemed to stand in it and reach into its flowers)
      { id: "fountain", at: [468, 818], face: "back" }
    ]
  },
  life: "market-life.js",
  reactions: [
    { id: "gulls", label: "Gulls", said: "The gulls lift off their posts, wheel over the water and settle again." },
    { id: "cat", label: "Black cat", said: "The black cat stretches, yawns and curls up again." },
    { id: "carp", label: "Carp", said: "The carp swim a loop and one leaps from the pool." }
  ]
};
const SW_STONES = [[1235, 587], [1212, 618], [1132, 647], [1012, 670], [906, 709]];
const STILL_WATER = {
  plate: "still-water/plate-clean.webp",
  // Rebuilt from brief 52's kit (round 65): the raked gravel, the pond and the lake as a 3D ground, every
  // thing on it a painted cut-out (region-world.js); ?world=off shows the painting.
  world: "layout/still-water-world.js",
  living: { waves: { px: 1.2, top: 260, span: 440 }, float: { x: 8, y: 0, speed: 0.18 } },
  frame: [1672, 941],
  standin: { foot: [1177, 529], height: 118 },  // Nim by the pavilion's steps
  sign: [1188, 636, 1502, 802],                 // the black stone slab
  glass: { foot: [560, 812], height: 112, kind: "still-water-2" },  // on the raked gravel at the front left
  wave: "nim",
  act: true,
  // Nim walks the gravel (round 48, keeper-walk.js). Horizon: the lake's far shore; f: the stepping stones,
  // about 0.33 as deep as wide.
  roam: {
    horizon: 315,
    f: 1300,
    ground: [[[400, 665], [1000, 660], [1100, 560], [1110, 510], [1440, 515], [1430, 640], [1510, 800], [1450, 880],
      [300, 880], [280, 760], [400, 730]]],
    // Nim keeps to the stepping stones over the raked gravel (round 66): from the stone by the pavilion's steps
    // down to the stone before the pond's front (their middles, measured on the painting), and home the same way.
    things: [
      // rakes the gravel from the end of a stone; the two drawings whose hands keep their places on the handle
      { id: "gravel", route: SW_STONES, along: true, at: [785, 766], face: "left", play: [[2, 1.1], [3, 1.1], [2, 1.1], [3, 0.9]] },
      { id: "koi", route: SW_STONES, along: true, at: [780, 670], face: "back", reaction: "koi" }   // feeds the koi
    ]
  },
  life: "still-water-life.js",
  reactions: [
    { id: "egret", label: "Egret", said: "The egret steps forward and spears at the water." },
    { id: "kingfisher", label: "Kingfisher", said: "The kingfisher dives from its post and comes back with a fish." },
    { id: "koi", label: "Koi", said: "The white koi and the black koi circle each other." }
  ]
};

// The Star Dial, the opening scene (round 39, 2026-12-02): brief 32's star-dial-1 on brief 33's clean plate,
// with its four living things (star-dial-life.js). Lumi asks the opening questions here (chat "opening", no
// recap). No star glass: the dial opens the night sky, and each socket lights when its region is finished
// (star-dial.js, with brief 33's painted lit sockets and short pointer). Sockets measured on the painting, in
// the app's order of the areas (round 37's wheel); its collage stays as star-dial/plate-collage.webp.
const STAR_DIAL = {
  plate: "star-dial/plate-clean.webp",
  // Rebuilt from brief 53's kit (round 65): the court's marble as a 3D ground, every thing on it a painted
  // cut-out, the dial in bands so Lumi walks round it (region-world.js); ?world=off shows the painting.
  world: "layout/star-dial-world.js",
  living: { float: { x: 10, y: 0, speed: 0.15 } },
  life: "star-dial-life.js",
  reactions: [
    { id: "moths", label: "Star moths", said: "The star moths spiral up round the lantern and settle." },
    { id: "rabbit", label: "Rabbit", said: "The rabbit hops round the reading table and sits again." },
    { id: "swallows", label: "Swallows", said: "A swallow loops out over the court and lands back beside the other." },
    { id: "cranes", label: "Cranes", said: "The cranes bow and dance a few hops with their wings open." }
  ],
  frame: [1672, 941],
  titleWidth: "200px",   // its card keeps left of the chimney (quality round 2)
  topShare: 0.2,   // a short wide window keeps the sky and its stars; the marble in front gives way
  // Lumi in front of the lantern-keeper's house, right of its door (quality round 1: under the lantern, her
  // name tag sat in the star moths' click box, and kept clear of it, it floated far above her)
  standin: { foot: [600, 478], height: 118 },
  sign: [1282, 632, 1602, 840],                 // the white tablet in its black iron frame
  dial: {
    box: [648, 376, 1230, 644],
    tag: [939, 412],   // its name tag's foot: on the paving below the balcony, clear of the cranes (round 40)
    pieces: "star-dial/pieces/",
    // With its world (layout/star-dial-world.js), the row the glows and pointer stack at: over all the
    // dial's bands (its front ones held at 644), under Lumi in front of it (roam.glassFoot's foot, 644).
    z: 645,
    sockets: [
      { chat: "finance", box: [912, 587, 973, 613], colour: "#f4c54f" },
      { chat: "physical", box: [1098, 558, 1157, 582], colour: "#3fc2b0" },
      { chat: "mental", box: [1152, 486, 1208, 511], colour: "#5b8cf0" },
      { chat: "relationships", box: [1072, 440, 1118, 457], colour: "#f07fa0" },
      { chat: "personalGoals", box: [918, 420, 965, 435], colour: "#f59a45" },
      { chat: "socialContribution", box: [758, 435, 804, 455], colour: "#a77cf0" },
      { chat: "environment", box: [668, 486, 721, 509], colour: "#5cc46a" },
      { chat: "humanityFuture", box: [725, 557, 783, 582], colour: "#6f73e6" }
    ]
  },
  act: true,
  // Lumi walks the terrace (round 48, keeper-walk.js). Horizon: the cloud sea's far edge; f: the dial's
  // ring, 0.386 as deep as wide at row 528.
  roam: {
    horizon: 165,
    f: 940,
    // Its far edge kept in front of the house and of each gate by the gate's cut-out (layout/star-dial-world.js,
    // round 65): stepped, so she stands in front of whichever gate she is by (her width either side).
    ground: [[[330, 440], [589, 430], [598, 382], [1169, 382], [1169, 391], [1263, 391], [1263, 403], [1363, 403],
      [1363, 415], [1460, 415], [1460, 435], [1612, 435], [1660, 456], [1660, 620], [1290, 640], [1260, 820],
      [1000, 900], [843, 880], [578, 831], [301, 759], [330, 560]]],
    block: [[205, 500, 425, 655]],   // the little table with its books
    // The dial kept clear: its ring on the floor (top row 418 at the middle, read off a 20 px grid), not the
    // whole dial box, whose top reaches the pointer's glow; behind the ring is open floor up to the arches.
    glassFoot: [648, 415, 1230, 644],
    things: [
      { id: "book", at: [315, 668], face: "back" },                                 // reads the open book
      { id: "arch", at: [1165, 390], face: "back" }                                 // looks out through an arch
    ]
  },
  wave: "lumi-dial"   // Lumi's Star Dial outfit (brief 34, round 41; plain gold sash since round 42, brief 35)
};
// Lumi's portraits in her Star Dial outfit (brief 34's picks, cut to the Market portraits' frames).
const LUMI_DIAL_FACES = { calm: "c1-lumi-dial-1.webp", warm: "c1-lumi-dial-2.webp", thinking: "c1-lumi-dial-3.webp",
  surprised: "c1-lumi-dial-4.webp", kind: "c1-lumi-dial-5.webp" };

export const REGIONS = {
  "star-dial": { ...STAR_DIAL, chat: "opening", keeper: "Lumi", portraits: LUMI_DIAL_FACES, grass: "#dde5f1", sky: "#fbfaf7",
    label: "Before you set out", place: "The Star Dial",
    story: "Every journey starts here: the whole of a life on one dial, eight parts around one centre." },
  market: { ...MARKET, chat: "finance", keeper: "Lumi", portraits: EXPRESSIONS, grass: "#f2d68a", sky: "#f8efd8",
    label: "Finance", place: "The Market",
    story: "Everyday life starts with what we have, what we need, and the room between." },
  "still-water": { ...STILL_WATER, chat: "mental", keeper: "Nim", portraits: KEEPERS.mental.script.expressions,
    grass: "#9cbff5", sky: "#e4ecf8", label: "Mental", place: "The Still Water",
    story: "A quieter place to notice what is on your mind, without needing to solve everything." },
  // Kao's teal faces: calm, thinking, kind from brief 37, warm from brief 37b (round 47).
  highlands: { ...HIGHLANDS, chat: "physical", keeper: "Kao", grass: "#8fd0bd", sky: "#dceff2",
    label: "Physical", place: "The Highlands",
    story: "Some days ask for a climb. Others ask for rest. Your body carries you through both." },
  commons: { ...COMMONS, chat: "relationships", keeper: "Aun", elder: true, grass: "#ebb6c4", sky: "#f8e6dc",
    label: "Relationships", place: "The Commons",
    story: "The people you turn to. The people who turn to you. A place for those connections." },
  workshop: { ...WORKSHOP, chat: "personalGoals", keeper: "Fah", grass: "#f0c58e", sky: "#f3ece0",
    label: "Personal Goals", place: "The Workshop",
    story: "A place for something you want to learn, make, or become. Small beginnings belong here." },
  crossroads: { ...CROSSROADS, chat: "socialContribution", keeper: "Pun", grass: "#c9b7ea", sky: "#f5ebdc",
    label: "Social Contribution", place: "The Crossroads",
    story: "The small ways your everyday choices reach other people and the world around you." },
  wildwood: { ...WILDWOOD, chat: "environment", keeper: "Ton", grass: "#7cc27a", sky: "#e2f0dc",
    label: "Environment", place: "The Wildwood",
    story: "The places that hold your life, and the mark your ordinary days leave on them." },
  lookout: { ...LOOKOUT, chat: "humanityFuture", keeper: "Tawan", elder: true, grass: "#9ea5ea", sky: "#e4ebf8",
    label: "Humanity's Future", place: "The Lookout",
    story: "A little perspective on what is ahead, with room for the things you cannot predict." }
};

// A keeper's chat portraits (assets/k-<chat>-<face>.webp, cut by tools/prep-keepers.py), or the region's
// own (Lumi's and Nim's).
export function portraitsOf(region) {
  if (region.portraits) return region.portraits;
  const face = (name) => `k-${region.chat}-${region.elder && name === "thinking" ? "calm" : name}.webp`;
  return Object.fromEntries(["warm", "calm", "thinking", "kind"].map((name) => [name, face(name)]));
}
