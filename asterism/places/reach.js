// Walk shapes and the reach check: every interactable must be reachable on foot from the start.
// Shapes are in stage metres (x right, z toward the camera).
const TRAVELLER = 0.28;   // the traveller's radius: blockers are grown by this much

export function insidePolygon(points, x, z) {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, zi] = points[i];
    const [xj, zj] = points[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}

function segmentDistance(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - (ax + t * dx), z - (az + t * dz));
}

// Distance from a point to a shape's edge (0 or less inside it).
export function shapeDistance(shape, x, z) {
  switch (shape.kind) {
    case "circle": return Math.hypot(x - shape.x, z - shape.z) - shape.r;
    case "box": {
      const c = Math.cos(shape.rot ?? 0), s = Math.sin(shape.rot ?? 0);
      const lx = (x - shape.x) * c - (z - shape.z) * s;
      const lz = (x - shape.x) * s + (z - shape.z) * c;
      const qx = Math.abs(lx) - shape.hw, qz = Math.abs(lz) - shape.hd;
      return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0);
    }
    case "ellipse": {
      // Close enough for blocking: scaled radial distance in metres along the smaller radius.
      const k = Math.hypot((x - shape.x) / shape.rx, (z - shape.z) / shape.rz);
      return (k - 1) * Math.min(shape.rx, shape.rz);
    }
    case "band": {
      let d = Infinity;
      for (let i = 0; i < shape.points.length - 1; i++) d = Math.min(d, segmentDistance(x, z, shape.points[i], shape.points[i + 1]));
      return d - shape.hw;
    }
    default: return Infinity;
  }
}

const STEPS_8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const SAMPLE = 0.05;   // metres between the checks along a straight run

// The walkable ground on a grid of `cell` metres, worked out once, for finding walking routes.
// findPath(from, to): the turning points of a route from `from` to `to` (both [x, z]), ending
// on `to`, or null when `to` cannot be reached. The grid finds the way round (8 neighbours, no
// corner cutting); each straight run between turning points is checked against walkable itself.
export function walkGrid(walkable, area, { cell = 0.15 } = {}) {
  const xs = area.map((p) => p[0]), zs = area.map((p) => p[1]);
  const x0 = Math.min(...xs), z0 = Math.min(...zs);
  const w = Math.ceil((Math.max(...xs) - x0) / cell) + 1, h = Math.ceil((Math.max(...zs) - z0) / cell) + 1;
  const at = (k) => [x0 + (k % w) * cell, z0 + Math.floor(k / w) * cell];
  const open = new Uint8Array(w * h);
  for (let k = 0; k < open.length; k++) open[k] = walkable(...at(k)) ? 1 : 0;
  const cellOf = ([x, z]) => {
    const i = Math.round((x - x0) / cell), j = Math.round((z - z0) / cell);
    return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i;
  };
  const clear = (a, b) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / SAMPLE));
    for (let s = 1; s <= n; s++) {
      if (!walkable(a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n)) return false;
    }
    return true;
  };

  // Breadth-first from `from` until a cell next to `to` from which `to` is a clear step.
  function cellsTo(from, to) {
    const start = cellOf(from);
    if (start < 0) return null;
    const came = new Int32Array(w * h).fill(-1);
    came[start] = start;
    const queue = [start];
    for (let head = 0; head < queue.length; head++) {
      const k = queue[head];
      const p = at(k);
      if (Math.hypot(p[0] - to[0], p[1] - to[1]) <= cell * 1.5 && clear(p, to)) {
        const cells = [];
        for (let c = k; c !== start; c = came[c]) cells.push(at(c));
        return cells.reverse();
      }
      const i = k % w, j = Math.floor(k / w);
      for (const [di, dj] of STEPS_8) {
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= w || nj >= h) continue;
        const n = nj * w + ni;
        if (came[n] >= 0 || !open[n]) continue;
        if (di && dj && !(open[j * w + ni] && open[nj * w + i])) continue;
        came[n] = k;
        queue.push(n);
      }
    }
    return null;
  }

  return {
    findPath(from, to) {
      if (!walkable(to[0], to[1])) return null;
      if (clear(from, to)) return [to];
      const cells = cellsTo(from, to);
      if (!cells) return null;
      // Keep only the turning points: from each one, run straight on while the way stays clear.
      const points = [...cells, to];
      const route = [];
      let anchor = from;
      for (let i = 0; i < points.length;) {
        let far = i;
        for (let j = i + 1; j < points.length && clear(anchor, points[j]); j++) far = j;
        route.push(points[far]);
        anchor = points[far];
        i = far + 1;
      }
      return route;
    }
  };
}

export function makeWalkable(area, blockers) {
  return (x, z) => insidePolygon(area, x, z) && blockers.every((b) => shapeDistance(b, x, z) > TRAVELLER);
}

// Flood-fills a grid from start and reports, per item, whether some reached spot lies within
// `near` metres of the item's footprint. items: [{ id, shape }].
export function reachReport(walkable, area, start, items, { cell = 0.1, near = 1.0 } = {}) {
  const xs = area.map((p) => p[0]), zs = area.map((p) => p[1]);
  const x0 = Math.min(...xs), z0 = Math.min(...zs);
  const w = Math.ceil((Math.max(...xs) - x0) / cell) + 1, h = Math.ceil((Math.max(...zs) - z0) / cell) + 1;
  const at = (i, j) => [x0 + i * cell, z0 + j * cell];
  const seen = new Uint8Array(w * h);
  const si = Math.round((start[0] - x0) / cell), sj = Math.round((start[1] - z0) / cell);
  const queue = [[si, sj]];
  seen[sj * w + si] = 1;
  const reached = [];
  while (queue.length) {
    const [i, j] = queue.pop();
    reached.push(at(i, j));
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= w || nj >= h || seen[nj * w + ni]) continue;
      const [x, z] = at(ni, nj);
      if (!walkable(x, z)) continue;
      seen[nj * w + ni] = 1;
      queue.push([ni, nj]);
    }
  }
  const startOk = walkable(start[0], start[1]);
  return {
    start: startOk,
    cells: reached.length,
    items: items.map(({ id, shape }) => {
      let best = Infinity;
      for (const [x, z] of reached) best = Math.min(best, shapeDistance(shape, x, z));
      return { id, reachable: startOk && best <= near, gap: +best.toFixed(2) };
    })
  };
}
