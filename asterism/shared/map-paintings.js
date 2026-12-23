// The world map, painted by GPT. 4 is the map: brief 56's repaint in the places' present looks and colours
// (codex-out/map-2/). 1 to 3 are brief 19's (codex-out/map/), kept to compare: ?map=1|2|3. Each place's box was
// measured on that painting by hand (painting px, [left, top, right, bottom]): the box is what a click on the
// painted place hits, and its bottom middle is where the game puts the place's name. Bottoms stay at or above
// 815 so a three-line name still fits inside the frame.
const SIZE = [1672, 941];

export const PAINTINGS = {
  // m3.3: the softest colours, the most pastel of the set.
  1: { file: "map-1.jpg", from: "render-m3.3.png", size: SIZE, boxes: {
    "star-dial": [690, 40, 1030, 215], market: [300, 360, 640, 575], highlands: [100, 175, 410, 370],
    "still-water": [1280, 370, 1650, 570], commons: [190, 625, 555, 815], workshop: [500, 180, 770, 345],
    crossroads: [880, 405, 1210, 585], wildwood: [1000, 600, 1510, 815], lookout: [1140, 180, 1400, 310] } },
  // m2.2: Codex's pick; the richest detail, a stronger blue sea.
  2: { file: "map-2.jpg", from: "render-m2.2.png", size: SIZE, boxes: {
    "star-dial": [690, 15, 1000, 185], market: [375, 420, 720, 605], highlands: [70, 225, 420, 440],
    "still-water": [1270, 370, 1660, 585], commons: [190, 640, 610, 815], workshop: [545, 205, 835, 370],
    crossroads: [870, 400, 1240, 600], wildwood: [890, 620, 1600, 815], lookout: [1070, 160, 1330, 305] } },
  // m4.4: a pale clearing painted below each place, where the names sit.
  3: { file: "map-3.jpg", from: "render-m4.4.png", size: SIZE, boxes: {
    "star-dial": [690, 15, 1000, 200], market: [360, 400, 740, 580], highlands: [20, 220, 400, 400],
    "still-water": [1290, 360, 1580, 560], commons: [180, 610, 620, 810], workshop: [450, 170, 780, 335],
    crossroads: [880, 370, 1240, 560], wildwood: [930, 610, 1400, 800], lookout: [1060, 140, 1410, 300] } },
  // Brief 56, map-2.png: the Still Water's pavilion and pine and the Wildwood's house stand as in the places, and
  // every place has a clear patch below it for its name.
  4: { file: "map-4.webp", from: "map-2/map-2.png", size: SIZE, boxes: {
    "star-dial": [668, 10, 1044, 180], market: [345, 440, 715, 603], highlands: [20, 285, 450, 440],
    "still-water": [1255, 350, 1640, 545], commons: [120, 640, 660, 815], workshop: [535, 215, 875, 372],
    crossroads: [865, 440, 1215, 600], wildwood: [880, 625, 1600, 815], lookout: [1045, 150, 1400, 300] } }
};
export const DEFAULT_PAINTING = "4";   // since 2026-12-23 (2 was the owner's choice of brief 19's, round 19)

// The painting this page shows: ?map=N when it names one, else the default. Gives { id, ...painting }.
export function paintingFor(search = location.search) {
  const asked = new URLSearchParams(search).get("map");
  const id = asked in PAINTINGS ? asked : DEFAULT_PAINTING;
  return { id, ...PAINTINGS[id] };
}
