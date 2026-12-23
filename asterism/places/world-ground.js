// A world's raised ground as real 3D (round 51, AGREEMENT.md section 64): the Highlands' terraced hill, its
// slopes rising from the meadow, each terrace wall a vertical face, built so every point of it lands on the
// painting pixel where the painting has that ground.
//
// The camera is level at eye height (region-world.js lensCamera), so a point at depth gz and height h shows
// at row = horizon + f (eye - h) / gz. The hill is built pixel by pixel: for each painting pixel on it we
// choose its depth, and its height follows from its row. Between the measured lines (the hill's foot on the
// meadow, each wall's foot) the ground goes back `slope` metres of depth for each row it rises; across a wall's
// painted height it keeps one depth, which makes the wall's face vertical; above it the terrace's top goes back
// faster (RECOVER) until it has made up the depth the face skipped, so a terrace is a wall and a flat top, and
// beside a wall's end the ground never stays a step deeper all the way up the hill. So the terraces have real
// tops and fronts, the walls the painting measures stand on real ground, and nothing moves from where it is
// painted.
import * as THREE from "../vendor/three.module.js";

const STEP = 4;          // painting px between the hill's grid points
const TAPER = 24;        // px over which a wall's face dies into the slope at each end
const RECOVER = 1.5;     // how much faster than `slope` a terrace's top goes back, until its wall's step is made up

// A line's point at x (between its points, in straight lines: [x, row, ...]); null outside its span unless
// `clamp`, which gives its nearest end. (region-world.js lays the walls' stones along the same lines.)
export function along(line, x, clamp = false) {
  if (x < line[0][0]) return clamp ? line[0] : null;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    if (x <= b[0]) {
      const p = (x - a[0]) / (b[0] - a[0] || 1);
      return a.map((v, k) => v + (b[k] - v) * p);
    }
  }
  return clamp ? line.at(-1) : null;
}

// The walls standing at column x, nearest (lowest in the frame) first: { row: its foot, px: painted height }.
function wallsAt(walls, x) {
  const out = [];
  for (const wall of walls) {
    const at = along(wall.foot, x);
    if (!at) continue;
    const [x0, x1] = [wall.foot[0][0], wall.foot.at(-1)[0]];
    const fade = Math.min(1, (x - x0) / TAPER, (x1 - x) / TAPER);
    out.push({ row: at[1], px: at[2] * Math.max(0, fade) });
  }
  return out.sort((a, b) => b.row - a.row);
}

// The depth (m) of the hill's ground at painting px (x, row), for this column's foot row and walls.
function depthAt(row, footRow, walls, { f, horizon, eye }, slope) {
  if (row >= footRow) return (f * eye) / (row - horizon);   // the meadow
  let gz = (f * eye) / (footRow - horizon), prev = footRow, owed = 0;
  // Going up from row `from` to row `to`: the slope's depth, and as much of the walls' owed step as fits.
  const climb = (from, to) => {
    const extra = Math.min(owed, RECOVER * slope * (from - to));
    return [slope * (from - to) + extra, extra];
  };
  for (const wall of walls) {
    const foot = Math.min(wall.row, prev);
    if (row >= foot) return gz + climb(prev, row)[0];        // the slope up to this wall
    const [gain, extra] = climb(prev, foot);
    gz += gain;
    owed -= extra;
    const top = foot - wall.px;
    if (row >= top) return gz;                               // its face: one depth
    owed += slope * wall.px;
    prev = top;
  }
  return gz + climb(prev, row)[0];                            // above the last wall, up to the top
}

// The depth (m) of the hill's ground at painting px (x, row), or null off it (on the meadow, above its top
// or beside it). Region-world moves what stands there with the drift by this depth (round 53).
export function hillDepthAt(hill, lens, x, row) {
  const foot = along(hill.foot, x), top = along(hill.top, x);
  if (!foot || !top || row >= foot[1] || row <= top[1]) return null;
  return depthAt(row, foot[1], wallsAt(hill.walls, x), lens, hill.slope);
}

// Where on the hill a point of ground `gz` m away shows in column x: its row, or null where the hill has no
// gently sloping ground at that depth (in front of its foot, past its top, or on a wall's face). Region-world
// scatters the grass with it (round 52).
export function hillRowAt(hill, lens, x, gz) {
  const footRow = along(hill.foot, x, true)[1], topRow = along(hill.top, x, true)[1];
  const walls = wallsAt(hill.walls, x);
  let before = depthAt(footRow, footRow, walls, lens, hill.slope);
  if (gz < before) return null;
  for (let row = footRow - 1; row > topRow; row--) {
    const depth = depthAt(row, footRow, walls, lens, hill.slope);
    if (depth >= gz) return depth - before > 0.004 ? row : null;
    before = depth;
  }
  return null;
}

// The hill as a grid over the painting px it covers (its outline mask cuts the edges). lens: { f, horizon,
// cx, eye }. Gives a BufferGeometry in world metres (the camera at x 0, looking down -z).
export function hillGeometry(hill, lens) {
  const { f, horizon, cx, eye } = lens;
  const xs = [...hill.top, ...hill.foot].map((p) => p[0]);
  const rows = [...hill.top, ...hill.foot].map((p) => p[1]);
  const [x0, x1] = [Math.min(...xs) - STEP, Math.max(...xs) + STEP];
  const [r0, r1] = [Math.min(...rows) - STEP, Math.max(...rows) + 3 * STEP];
  const cols = Math.ceil((x1 - x0) / STEP) + 1, lines = Math.ceil((r1 - r0) / STEP) + 1;
  const position = new Float32Array(cols * lines * 3);
  for (let c = 0; c < cols; c++) {
    const x = x0 + c * STEP;
    const footRow = along(hill.foot, x, true)[1];
    const walls = wallsAt(hill.walls, x);
    for (let l = 0; l < lines; l++) {
      const row = r0 + l * STEP;
      const gz = depthAt(row, footRow, walls, lens, hill.slope);
      const k = (l * cols + c) * 3;
      position[k] = ((x - cx) * gz) / f;
      position[k + 1] = eye - ((row - horizon) * gz) / f;
      position[k + 2] = -gz;
    }
  }
  const index = [];
  for (let l = 0; l < lines - 1; l++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = l * cols + c, b = a + 1, d = a + cols, e = d + 1;
      index.push(a, d, b, b, d, e);   // wound so the ground faces up and the walls face the camera
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
