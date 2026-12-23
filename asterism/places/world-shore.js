// A world's lake rim and ripples (round 54, brief 44's Sheet J; AGREEMENT.md section 68), for
// region-world.js. Where the open shore meets the grass, foam lips lap along it and the bank's dark
// reflection lies in the water beside it; each rock standing in the lake has a curved lip of foam round
// the front of its foot; and light ripples lie on the open water, each fading in and out as it drifts
// toward the shore, then showing again somewhere else. All of it lies flat on the water, under everything
// standing (region-world's z FLAT); a rock's lip stands with its rock.
//
// world.shore: { line: the open shore, [x, row] far to near (rows rising); lips: { straight, curved: piece
// names, every: rows between two straight lips, across: [narrowest, widest] m, lap: the share of a lip
// that lies over the bank }; reflections: { pieces, every, across, opacity }; ripples: { pieces, step: m between
// them on a grid, near and far: m away, across, period: [shortest, longest] s a ripple shows for, drift:
// [across, toward the camera] m over that time, peak: its strongest opacity, seed } }. The Market (round 56)
// has no reflections, and three sets of ripples, each run by createRipples: the sea's light ripples, the gold
// glints on its sunset path and the rings on the fountain's pool.

const LIP_DOWN = 0.18;   // a curved lip's foot this share of its height below its rock's foot (foam in front)
const ON_LAKE = 0.95;    // how sure the lake mask must be under both ends of a ripple
const TRIES = 30;        // spots tried for a ripple before it waits a cycle

// Painting px a width in metres takes at a row of level ground (the camera is level: px per m there is
// (row - horizon) / eye).
const across = ({ horizon, eye }, row, metres) => (metres * (row - horizon)) / eye;

// The straight lips and the dark reflections along the open shore, far to near. place(entry, name): a kit
// piece placed as a layout entry; xAtRow: where the shore line crosses a row; random: seeded.
export function shoreAlong(world, { place, xAtRow, random, flat }) {
  const { line, lips, reflections } = world.shore, out = [];
  const [top, bottom] = [line[0][1], line.at(-1)[1]];
  const lay = (spec, names, offset, lap) => {
    for (let row = top + offset; row <= bottom; row += spec.every) {
      const [a, b] = spec.across, metres = a + (b - a) * random(), width = across(world.lens, row, metres);
      const name = names[Math.floor(random() * names.length)];
      const x = xAtRow(line, row) - lap * width + width / 2;
      out.push({ name, opacity: spec.opacity, ...place({ foot: [x, row], width, flip: random() < 0.5, z: flat }, name) });
    }
  };
  if (reflections) lay(reflections, reflections.pieces, reflections.every / 2, 0.05);
  if (lips.straight.length) lay(lips, lips.straight, 0, lips.lap);   // none: a sea wall, its painted edge enough
  return out;
}

// A curved lip of foam round the front of a rock standing in the lake, `ring` times as wide as it stands.
export function lipAt(thing, ring, world, { place, random }) {
  const names = world.shore.lips.curved, name = names[Math.floor(random() * names.length)];
  const [x0, x1] = thing.base, width = (x1 - x0) * ring;
  const lip = place({ foot: [(x0 + x1) / 2, thing.foot], width, flip: random() < 0.5, z: thing.z }, name);
  const down = LIP_DOWN * lip.h;
  return { name, ...lip, t: lip.t + down, foot: thing.foot, base: thing.base };
}

// A set of ripples (spec: world.shore.ripples unless given; set: its name): their entries (each `ripple`:
// its index, `set`: the set's name) and update(cutouts, dt), which fades each in and out over its cycle while
// it drifts, and when its cycle ends shows it again elsewhere. With reduced motion update never runs, so
// each rests where it starts at the strength its cycle gives it there. lakeAt(x, row): how sure the masks
// are of the set's water there (0 to 1).
export function createRipples(world, { spec = world.shore.ripples, set = "ripples", place, random, lakeAt, flat }) {
  const { f, cx, horizon, eye } = world.lens;
  const where = (wx, gz) => [cx + (f * wx) / gz, horizon + (f * eye) / gz];
  const fits = (wx, gz, metres) => {
    const [x, row] = where(wx, gz), half = across(world.lens, row, metres) / 2;
    return lakeAt(x - half, row) >= ON_LAKE && lakeAt(x + half, row) >= ON_LAKE && lakeAt(x, row) >= ON_LAKE;
  };
  const sized = () => spec.across[0] + (spec.across[1] - spec.across[0]) * random();
  const spots = [];
  for (let gz = spec.near; gz < spec.far; gz += spec.step) {
    const [left, right] = [-cx, cx].map((px) => (px * gz) / f);   // the frame's width (cx is its middle)
    for (let wx = left; wx < right; wx += spec.step) {
      const at = [wx + (random() - 0.5) * spec.step, gz + (random() - 0.5) * spec.step], metres = sized();
      if (fits(at[0], at[1], metres)) spots.push({ at, metres });
    }
  }
  const box = { x: [Math.min(...spots.map((s) => s.at[0])), Math.max(...spots.map((s) => s.at[0]))],
    z: [spec.near, spec.far] };
  const state = spots.map(({ at, metres }) => ({ at, metres, phase: random(), period: spec.period[0] +
    (spec.period[1] - spec.period[0]) * random(), name: spec.pieces[Math.floor(random() * spec.pieces.length)],
    flip: random() < 0.5 }));

  const strength = (phase) => spec.peak * Math.sin(Math.PI * phase) ** 1.5;
  const at = (s) => [s.at[0] + spec.drift[0] * s.phase, s.at[1] - spec.drift[1] * s.phase];
  const laid = (s) => {
    const [wx, gz] = at(s), [x, row] = where(wx, gz);
    return place({ foot: [x, row], width: across(world.lens, row, s.metres), flip: s.flip, z: flat }, s.name);
  };
  // A new spot on the lake for a ripple whose cycle ended (it keeps its piece and size).
  const respawn = (s) => {
    for (let i = 0; i < TRIES; i++) {
      const spot = [box.x[0] + (box.x[1] - box.x[0]) * random(), box.z[0] + (box.z[1] - box.z[0]) * random()];
      if (fits(spot[0], spot[1], s.metres)) return { ...s, at: spot };
    }
    return s;
  };
  const entries = state.map((s, i) => ({ name: s.name, ripple: i, set, opacity: strength(s.phase), ...laid(s) }));
  let mine = null;

  return {
    entries,
    update(cutouts, dt) {
      mine ??= cutouts.filter((c) => c.set === set);
      for (const c of mine) {
        let s = state[c.ripple];
        s = { ...s, phase: s.phase + dt / s.period };
        if (s.phase >= 1) s = respawn({ ...s, phase: s.phase - 1 });
        state[c.ripple] = s;
        Object.assign(c, laid(s));
        c.moves = c.foot;
        c.img.style.opacity = String(strength(s.phase));
      }
    }
  };
}
