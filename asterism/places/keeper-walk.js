// The keepers walk their place (owner, round 48, AGREEMENT.md sections 59 and 60): from their spot to the
// things in it and back, toward and away from the visitor too, growing as they come nearer. The camera stays
// fixed; only the keeper moves inside the painting.
//
// The ground (REGION.roam, painting px): `horizon`, the row where the ground's parallel lines meet, measured
// on each painting from things of one size at two depths (cobbles, tiles, the sea's edge); `f`, how much
// the ground foreshortens (a round thing on it, else 1200). A level camera: a keeper's height grows with
// their foot's distance below the horizon, from the owner's approved size on their spot. `ground`: where a
// keeper may walk (polygons); `block`: solid things on it ([left, top, right, bottom] boxes, like the animals'
// resting boxes added by the page); `things`: { id, at, face, then?, reaction?, route?, fromLeft?, pace?, along?,
// tagBy? }. `then`: how they stand once done; `route`: points walked through on the way (fromLeft: only when they
// come from its left); with `along` it is a path (the Still Water's stepping stones over its raked
// gravel, round 66): the keeper joins it at its point nearest them and walks home back along it.
//
// Walking is done on the ground plane, in keeper heights (so a step toward the visitor covers less of the
// screen than a step across), half a stride per drawing so the planted foot stays put (brief 39's sheets,
// cut by tools/pose-cut.py). The route goes round the blocks on a grid, then runs straight where it can.
import { insidePolygon } from "./reach.js";

const STEP = 0.14;           // seconds per walk drawing at a walk (a jog plays them faster)
const CELL = 8;              // painting px: the route grid
const HOME_STAY = [10, 18];  // seconds on their spot before setting off (an activity may play meanwhile)
const THING_STAY = [5, 8];   // seconds at a thing
const ON_AGAIN = 0.4;        // the chance of going on to another thing rather than home
const TALK_REST = 2;         // seconds standing after a chat before walking on
const TOWARD = 1.3;          // facing the visitor (or away) when the step in depth is this much the larger
const KEEP_OFF = 0.16;       // keeper heights kept between a keeper's feet and a block
const IN_FRONT = 3;          // painting px below a block's foot where a keeper may stand
const LOOK = 4;              // painting px between the checks along a straight run

const within = (rand, [a, b]) => a + rand() * (b - a);

// The ground as a level camera sees it: painting px to ground (keeper heights, x across, z away) and back.
export function groundOf({ horizon, f = 1200 }, home, height, width) {
  const eye = (home[1] - horizon) / height;   // the camera's height above the ground, in keeper heights
  const cx = width / 2;
  return {
    heightAt: (y) => (height * (y - horizon)) / (home[1] - horizon),
    // How flat a round thing on the ground looks at this row (its height over its width).
    squash: (y) => Math.min(1, (y - horizon) / f),
    toGround: ([x, y]) => [((x - cx) * eye) / (y - horizon), (f * eye) / (y - horizon)],
    toPlate: ([gx, gz]) => [cx + (gx * f) / gz, horizon + (f * eye) / gz]
  };
}

// Where a keeper may stand: on the ground, never inside or behind a block (grown by KEEP_OFF on the ground
// at the sides and behind). Just in front of one is fine: the keeper is drawn over it, as they should be.
function standable(roam, ground, blocks) {
  return (x, y) => {
    if (y <= roam.horizon + 1 || !roam.ground.some((poly) => insidePolygon(poly, x, y))) return false;
    const h = ground.heightAt(y), mx = KEEP_OFF * h, my = KEEP_OFF * h * ground.squash(y);
    return blocks().every(([l, t, r, b]) => x < l - mx || x > r + mx || y < t - my || y > b + IN_FRONT);
  };
}

// A binary heap of [priority, value]: pop gives the value with the lowest priority.
function heap() {
  const items = [];
  const swap = (i, j) => { [items[i], items[j]] = [items[j], items[i]]; };
  return {
    size: () => items.length,
    push(priority, value) {
      items.push([priority, value]);
      for (let i = items.length - 1; i > 0;) {
        const up = (i - 1) >> 1;
        if (items[up][0] <= items[i][0]) break;
        swap(i, up);
        i = up;
      }
    },
    pop() {
      const top = items[0], last = items.pop();
      if (items.length) {
        items[0] = last;
        for (let i = 0; ;) {
          const l = 2 * i + 1, r = l + 1;
          let m = i;
          if (l < items.length && items[l][0] < items[m][0]) m = l;
          if (r < items.length && items[r][0] < items[m][0]) m = r;
          if (m === i) break;
          swap(i, m);
          i = m;
        }
      }
      return top[1];
    }
  };
}

// A route from `from` to `to` (painting px): its turning points, ending on `to` (or, when it cannot be
// reached, the nearest point to it that can), or null. A* over the grid in ground distance, then
// straightened where the way is clear.
function routeFinder(roam, ground, ok) {
  const xs = roam.ground.flat().map((p) => p[0]), ys = roam.ground.flat().map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const w = Math.ceil((Math.max(...xs) - x0) / CELL) + 1, h = Math.ceil((Math.max(...ys) - y0) / CELL) + 1;
  const at = (k) => [x0 + (k % w) * CELL, y0 + Math.floor(k / w) * CELL];
  const far = (a, b) => { const p = ground.toGround(a), q = ground.toGround(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
  const clear = (a, b) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / LOOK));
    for (let s = 1; s <= n; s++) if (!ok(a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n)) return false;
    return true;
  };
  const nearest = (p) => {
    let best = -1, d = Infinity;
    for (let k = 0; k < w * h; k++) {
      const c = at(k), e = Math.hypot(c[0] - p[0], c[1] - p[1]);
      if (e < d && ok(...c)) { best = k; d = e; }
    }
    return best;
  };
  const cellOf = (p) => {
    const i = Math.round((p[0] - x0) / CELL), j = Math.round((p[1] - y0) / CELL);
    const k = j * w + i;
    return i >= 0 && j >= 0 && i < w && j < h && ok(...at(k)) ? k : nearest(p);
  };
  function cells(from, to) {
    const start = cellOf(from), goal = cellOf(to);
    if (start < 0 || goal < 0) return null;
    const cost = new Float64Array(w * h).fill(Infinity), came = new Int32Array(w * h).fill(-1), done = new Uint8Array(w * h);
    cost[start] = 0;
    const open = heap();
    open.push(far(at(start), at(goal)), start);
    let best = start;   // the reached cell nearest the goal, if the goal itself cannot be reached
    while (open.size()) {
      const k = open.pop();
      if (done[k]) continue;
      done[k] = 1;
      if (far(at(k), at(goal)) < far(at(best), at(goal))) best = k;
      if (k === goal) break;
      const i = k % w, j = Math.floor(k / w);
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        const ni = i + di, nj = j + dj, n = nj * w + ni;
        if ((!di && !dj) || ni < 0 || nj < 0 || ni >= w || nj >= h || done[n] || !ok(...at(n))) continue;
        if (di && dj && !(ok(...at(j * w + ni)) && ok(...at(nj * w + i)))) continue;   // no cutting corners
        const c = cost[k] + far(at(k), at(n));
        if (c < cost[n]) { cost[n] = c; came[n] = k; open.push(c + far(at(n), at(goal)), n); }
      }
    }
    const end = done[goal] ? goal : best;
    const list = [];
    for (let k = end; k !== start; k = came[k]) list.push(at(k));
    return { list: list.reverse(), end: end === goal && ok(...to) ? to : at(end) };
  }
  return (from, to) => {
    const found = cells(from, to);
    if (!found) return null;
    const points = [...found.list, found.end], route = [];
    let anchor = from;
    for (let i = 0; i < points.length;) {
      let reach = i;
      for (let j = i + 1; j < points.length && clear(anchor, points[j]); j++) reach = j;
      route.push(points[reach]);
      anchor = points[reach];
      i = reach + 1;
    }
    return route;
  };
}

// The walker. pose({ view, frame, mirror }) shows a drawing (view: side, front or back, frame: its number in
// that view's sheet, 1 standing); onArrive(thing) when a keeper reaches a thing. The page reads `foot`,
// `height` and `mirror` to place the figure, and calls update(dt) each frame while motion plays.
export function createWalker({ roam, home, height, width, walks, blocks, pose, onArrive, rand = Math.random }) {
  const ground = groundOf(roam, home, height, width);
  const ok = standable(roam, ground, blocks);
  const findRoute = routeFinder(roam, ground, ok);
  const half = (walks.side.stride / (walks.side.foot[1] - walks.side.top)) / 2;   // keeper heights per drawing
  const things = roam.things ?? [];
  const me = { foot: [...home], height, mirror: false, view: "front", frame: 1 };
  let state = "home", wait = within(rand, HOME_STAY), target = null, legs = [], travelled = 0, pace = 1, last = null;

  // walking: a frame of the walk cycle, never swapped for a standing drawing (quality round 1: facing the camera,
  // the cycle's passing frame showed the wave's standing pose, so Lumi slid with her feet together)
  const show = (view, frame, mirror = me.mirror, walking = false) => {
    Object.assign(me, { view, frame, mirror, walking });
    pose({ view, frame, mirror, walking });
  };
  const stand = () => show(me.view, me.view === "front" ? 1 : walks[me.view].stand ?? 1);
  const faceTo = (face) => face === "left" || face === "right" ? show("side", walks.side.stand ?? 1, face === "left")
    : show(face === "back" ? "back" : "front", 1, false);

  // Sets off along a route through `points` (painting px), ending at the target.
  function go(points, next) {
    const route = [];
    let from = me.foot;
    for (const p of points) {
      const part = findRoute(from, p);
      if (!part) return false;
      route.push(...part);
      from = part.at(-1);
    }
    legs = [me.foot, ...route].map((p) => ground.toGround(p));
    travelled = 0;
    target = next;
    state = "walking";
    return true;
  }
  function choose() {
    const others = things.filter((t) => t !== last);
    if (!others.length) return null;
    return others[Math.floor(rand() * others.length)];
  }
  // A path's points from the one nearest the keeper on (so going on from one thing to another never walks
  // back over its start).
  function fromNearest(points) {
    const far = (p) => Math.hypot(p[0] - me.foot[0], p[1] - me.foot[1]);
    const k = points.reduce((best, p, i) => (far(p) < far(points[best]) ? i : best), 0);
    return points.slice(k);
  }
  function visit(thing) {
    pace = thing.pace ?? 1;
    const past = thing.fromLeft && me.foot[0] > thing.route[0][0];   // already on the near side: straight there
    const route = !thing.route || past ? [] : thing.along ? fromNearest(thing.route) : thing.route;
    return go([...route, thing.at], thing);
  }
  function goHome() {
    pace = 1;
    const from = target ?? last;
    const back = from?.along && from.route ? fromNearest([...from.route].reverse()) : [];
    return go([...back, home], null);
  }
  function arrive() {
    if (target) {
      last = target;
      state = "at";
      wait = within(rand, THING_STAY);
      faceTo(target.face);
      onArrive?.(target);
    } else {
      state = "home";
      wait = within(rand, HOME_STAY);
      me.foot = [...home];
      me.height = height;
      faceTo("front");
    }
  }

  // One step along the route: the drawing changes every half stride, the view with the way it goes.
  function walk(dt) {
    let left = (half / STEP) * pace * dt;
    while (left > 0 && legs.length > 1) {
      const [a, b] = legs, span = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const step = Math.min(left, span);
      const t = span ? step / span : 1;
      legs[0] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      left -= step;
      travelled += step;
      if (span - step < 1e-6) legs.shift();
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const view = Math.abs(dz) > TOWARD * Math.abs(dx) ? (dz < 0 ? "front" : "back") : "side";
      me.view = view;
      me.mirror = view === "side" && dx < 0;
    }
    me.foot = ground.toPlate(legs[0]);
    me.height = ground.heightAt(me.foot[1]);
    if (legs.length < 2) return arrive();
    const cycle = walks[me.view].cycle;
    show(me.view, cycle[Math.floor(travelled / half) % cycle.length], me.mirror, true);
  }

  return {
    me,
    ground,
    get state() { return state; },
    get target() { return target?.id ?? (state === "walking" ? "home" : null); },
    isHome: () => state === "home",
    // Each frame while motion plays (busy: waving or doing their activity, which holds them where they are).
    update(dt, { busy = false } = {}) {
      if (state === "talking" || busy) return;
      if (state === "walking") return walk(dt);
      wait -= dt;
      if (wait > 0) return;
      if (state === "home") {
        const thing = choose();
        if (!(thing && visit(thing))) wait = within(rand, HOME_STAY);
      } else if (state === "at") {
        const thing = rand() < ON_AGAIN ? choose() : null;
        if (!(thing && visit(thing)) && !goHome()) wait = within(rand, THING_STAY);
      } else if (state === "rest") {
        if (!goHome()) arrive();
      }
    },
    // Motion paused: stands still where they are.
    freeze: stand,
    // Clicked: stops where they are and turns to the visitor; after the chat, rests, then goes home.
    talk() {
      state = "talking";
      faceTo("front");
    },
    talked() {
      if (me.foot[0] === home[0] && me.foot[1] === home[1]) {
        state = "home";
        wait = within(rand, HOME_STAY);
      } else {
        state = "rest";
        wait = TALK_REST;
      }
    },
    // Done with a thing: turns as it asks (`then`: "front", so they do not rest with their face in an animal's).
    used: () => (state === "at" && target?.then ? faceTo(target.then) : stand()),
    // Shows their present drawing again (after a wave, played over it).
    again: () => pose({ view: me.view, frame: me.frame, mirror: me.mirror, walking: Boolean(me.walking) }),
    // For the tests: walk to a thing (or home) now.
    goTo(id) {
      if (state === "talking") return false;
      if (id === "home") return goHome();
      const thing = things.find((t) => t.id === id);
      return Boolean(thing) && visit(thing);
    },
    standable: ok
  };
}
