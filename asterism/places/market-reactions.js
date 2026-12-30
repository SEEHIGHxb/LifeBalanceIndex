// The Market's three click reactions (AGREEMENT.md round 10): the fountain's jet leaps higher and rings
// spread in its basin; a lemon drops from the tree and rolls to the door step; the pigeons on the open
// paving flutter up and land again. The pieces are brief 17's sheet R, cut by tools/cut-sheet-r.py into
// market/sprites/ (sprites.json gives each one's size and anchor), and are placed in plate px like
// everything else on the Market page. Each reaction is { box(), busy(), react() }, as the Still Water's
// (kit-wildlife.js): react() starts it and returns true, unless it is already playing. With reduced
// motion nothing travels: the jet shows at its height, the lemon lies at the step, the pigeons are
// simply away, then back, and they hold still in between.

const SPRITES = new URL("./market/sprites/", import.meta.url);

// The jet leaves the top of the finial; the tallest frame rises about 62 px (sheet px x scale).
const FOUNTAIN = {
  spout: [668, 298], scale: 0.195,
  play: [["spray-1", 0.1], ["spray-2", 0.12], ["spray-3", 0.55], ["spray-2", 0.12], ["spray-4", 0.4]],
  still: 1.2,                     // reduced motion: the tallest jet shows this long, then stops
  box: [578, 292, 772, 440],      // the click spot: bowl and basin
  // Rings in the basin's water (an ellipse 98 x 17.5 px round [673, 372]), drawn as their near half.
  rings: { at: [673, 372], from: 46, to: 92, flat: 0.18, start: 0.75, every: 0.25, count: 3, life: 1.3, width: 2, strength: 0.8 }
};
// The lemon is as big as the painted ones (about 13 px across). It drops out of the tree's left leaves,
// hops twice, rolls left and rests against the foot of the door step, then fades.
const LEMON = {
  scale: 0.15, radius: 6.5,
  from: [993, 368], land: [994, 451], fall: 0.42, spin: 1.2,
  hops: [{ to: 988, up: 9, time: 0.24 }, { to: 985, up: 3, time: 0.14 }],
  rest: [968, 452], roll: 0.9, stay: 6, fade: 0.6,
  box: [985, 330, 1080, 465],     // the click spot: the tree and its pot
  shadow: [7, 2.5]
};
// Three pigeons at 1.5 times true size, as the Still Water's sparrows (a pecking bird is 34 px long).
// Each flies a small loop: out to the left, over the top to the right, and down home again facing left.
// loop: [how far out (px), how high (px), how long (s)]. The pale one flies on the grey one's wing
// poses, tinted to its colours (market.html's #pale-bird filter).
const PIGEONS = {
  scale: 0.14,
  birds: [
    { home: [820, 592], rest: "pigeon-peck", loop: [44, 70, 2.4] },
    { home: [848, 604], rest: "pigeon-pale", pale: true, loop: [52, 62, 2.6] },
    { home: [874, 590], rest: "pigeon-up", loop: [40, 78, 2.3] }
  ],
  lag: 0.12,                      // seconds between one bird's start and the next
  flap: 0.08,                     // seconds per wing pose
  flare: 0.08,                    // the first and last part of a flight (of 1) on raised wings
  alert: 0.5,                     // seconds standing upright after landing
  idle: [1.8, 4.2],               // seconds between a grey bird's pecking and looking up
  away: 2,                        // reduced motion: seconds simply away
  pad: 6, shadow: [9, 3]
};

const smooth = (p) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(Math.max(p, 0), 1));
const lerp = (a, b, p) => a + (b - a) * p;

// A cut sheet's sprites (a folder with sprites.json and the PNGs it names), all loaded before use. Each
// sprite gets its full address as `href`. market-things.js loads brief 18's sheet S the same way.
// The loaded pictures are kept (s.image), so the browser holds them ready for piece().put.
export async function loadSprites(folder = SPRITES) {
  const response = await fetch(new URL("sprites.json", folder));
  if (!response.ok) throw new Error(`The sprite notes in ${folder} did not load (${response.status})`);
  const { sprites } = await response.json();
  await Promise.all(Object.values(sprites).map((s) => new Promise((ok, no) => {
    s.href = new URL(s.file, folder).href;
    const image = new Image();
    image.onload = ok;
    image.onerror = () => no(new Error(`${s.file} did not load`));
    image.src = s.href;
    s.image = image;
  })));
  return sprites;
}

// One painted piece on the page: put() places it by its anchor at a plate point, scaled, turned
// (radians, round the anchor), facing right when flipped, and shows it. stretch: its height over its
// scaled width's (1 keeps the sprite's own shape; the Highlands' banners hang a little longer).
// A new picture takes its size and place only once it is ready: until then the last one keeps its own, or it
// would show squashed into the new one's box (Codex's review, B1). decoding "sync": drawn in the same frame.
export function piece(layer, sprites, className = "") {
  const el = Object.assign(document.createElement("img"), { alt: "", className, hidden: true, decoding: "sync" });
  layer.append(el);
  let ready = null, again = null;   // the sprite on show; the last put, for a picture that came late
  el.addEventListener("load", () => { if (again && !el.hidden) again(); });
  const self = {
    el,
    put(name, at, v, how) {
      again = el.complete && ready === name ? null : () => self.put(name, at, v, how);
      const [px, py] = at, { k, turn = 0, flip = false, opacity = 1, z = 0, stretch = 1, flat = 1, upside = false } = how;   // flat: it lies on the ground, seen at a slant that shows this share of its depth, and turns there; upside: turned over about its foot
      if (el.dataset.sprite !== name) {
        el.src = sprites[name].href;
        el.dataset.sprite = name;
      }
      if (el.complete || !ready) ready = name;
      const s = sprites[ready];
      const f = k * v.s, g = f * stretch, [ax, ay] = s.anchor;
      const [sx, sy] = v.shift?.(z, px) ?? [0, 0];   // a region's drift (region-world.js), by where it stands
      Object.assign(el.style, {
        width: `${s.size[0] * f}px`, height: `${s.size[1] * g}px`, opacity: String(opacity), zIndex: String(Math.round(z)),
        transformOrigin: `${ax * f}px ${ay * g}px`,
        transform: `translate(${v.x + (px + sx) * v.s - ax * f}px, ${(py + sy) * v.s - ay * g}px) ${flat === 1 ? `rotate(${turn}rad)` : `scaleY(${flat}) rotate(${turn}rad) scaleY(${1 / flat})`} scaleX(${flip ? -1 : 1})${upside ? " scaleY(-1)" : ""}`
      });
      el.hidden = false;
    },
    hide() { el.hidden = true; }
  };
  return self;
}

// A soft round shadow on the ground (as Lumi's), centred at a plate point.
// cast: a sunlit place's darker, flatter cast pool (.is-cast); className: another look (region-life.js's wade ring)
export function shadow(layer, cast = false, className = null) {
  const el = Object.assign(document.createElement("div"), { className: className ?? (cast ? "contact-shadow is-cast" : "contact-shadow"), hidden: true });
  layer.append(el);
  return {
    put([px, py], [hw, hh], v, opacity = 1, z = 0) {
      const [sx, sy] = v.shift?.(z, px) ?? [0, 0];
      Object.assign(el.style, { width: `${2 * hw * v.s}px`, height: `${2 * hh * v.s}px`, opacity: String(opacity), zIndex: String(Math.round(z)),
        transform: `translate(${v.x + (px + sx - hw) * v.s}px, ${(py + sy - hh) * v.s}px)` });
      el.hidden = false;
    },
    hide() { el.hidden = true; }
  };
}

// A reaction that runs `length` seconds from a click. since(): seconds since the click while it
// plays, else null. The Highlands' reactions (highlands-reactions.js) use it too.
export function reactionOf(box, length, clock) {
  let start = -Infinity;
  const busy = () => clock() - start < length;
  return {
    since: () => (busy() ? clock() - start : null),
    reaction: { box: () => box, busy, react() {
      if (busy()) return false;
      start = clock();
      return true;
    } }
  };
}

function fountain(layer, sprites, reduced, clock) {
  const F = FOUNTAIN, R = F.rings;
  const playTime = F.play.reduce((sum, [, time]) => sum + time, 0);
  const length = reduced ? F.still : Math.max(playTime, R.start + (R.count - 1) * R.every + R.life);
  const { since, reaction } = reactionOf(F.box, length, clock);
  const jet = piece(layer, sprites, "spray");
  const rings = Array.from({ length: R.count }, () => {
    const el = Object.assign(document.createElement("div"), { className: "ring", hidden: true });
    layer.append(el);
    return el;
  });
  function frameAt(t) {
    if (reduced) return t < F.still ? "spray-3" : null;
    let end = 0;
    for (const [name, time] of F.play) if (t < (end += time)) return name;
    return null;
  }
  function update(v) {
    const t = since();
    const name = t === null ? null : frameAt(t);
    if (name) jet.put(name, F.spout, v, { k: F.scale });
    else jet.hide();
    rings.forEach((el, i) => {
      const age = t === null || reduced ? -1 : t - R.start - i * R.every;
      el.hidden = !(age >= 0 && age < R.life);
      if (el.hidden) return;
      const grow = 1 - (1 - age / R.life) ** 2;
      const a = lerp(R.from, R.to, grow), b = a * R.flat;
      Object.assign(el.style, { width: `${2 * a * v.s}px`, height: `${2 * b * v.s}px`, borderBottomWidth: `${R.width * v.s}px`,
        opacity: String(R.strength * (1 - age / R.life)), transform: `translate(${v.x + (R.at[0] - a) * v.s}px, ${(R.at[1] - b) * v.s}px)` });
    });
  }
  return { reaction, update };
}

// Where the lemon is t seconds after a click: { at, turn, opacity, down } (down: rolling or resting).
function lemonAt(t) {
  const L = LEMON;
  const rolled = (x) => L.spin + (x - L.land[0]) / L.radius;   // rolling left turns it anticlockwise
  if (t < L.fall) {
    const p = t / L.fall;
    return { at: [lerp(L.from[0], L.land[0], p), lerp(L.from[1], L.land[1], p * p)], turn: L.spin * p, opacity: 1, down: false };
  }
  t -= L.fall;
  let x = L.land[0];
  for (const hop of L.hops) {
    if (t < hop.time) {
      const q = t / hop.time, nx = lerp(x, hop.to, q);
      return { at: [nx, L.land[1] - hop.up * 4 * q * (1 - q)], turn: rolled(nx), opacity: 1, down: false };
    }
    t -= hop.time;
    x = hop.to;
  }
  const q = Math.min(t / L.roll, 1), e = 1 - (1 - q) ** 2, rx = lerp(x, L.rest[0], e);
  t -= L.roll;
  const opacity = t < L.stay ? 1 : 1 - (t - L.stay) / L.fade;
  return { at: [rx, lerp(L.land[1], L.rest[1], e)], turn: rolled(rx), opacity: Math.max(opacity, 0), down: true };
}

function lemon(layer, sprites, reduced, clock) {
  const L = LEMON;
  const hopsTime = L.hops.reduce((sum, h) => sum + h.time, 0);
  const length = reduced ? L.stay : L.fall + hopsTime + L.roll + L.stay + L.fade;
  const { since, reaction } = reactionOf(L.box, length, clock);
  const fruit = piece(layer, sprites, "lemon"), shade = shadow(layer);
  const resting = lemonAt(L.fall + hopsTime + L.roll);
  function update(v) {
    const t = since();
    if (t === null) { fruit.hide(); shade.hide(); return; }
    const where = reduced ? resting : lemonAt(t);
    fruit.put("lemon", where.at, v, { k: L.scale, turn: where.turn, opacity: where.opacity, z: 2 });
    if (where.down) shade.put([where.at[0], where.at[1] + L.radius], L.shadow, v, where.opacity, 1);
    else shade.hide();
  }
  return { reaction, update };
}

function pigeons(layer, sprites, reduced, clock) {
  const P = PIGEONS, k = P.scale;
  const longest = Math.max(...P.birds.map((b) => b.loop[2]));
  const length = reduced ? P.away : P.lag * (P.birds.length - 1) + longest + P.alert;
  // The flock's click spot: round the birds as they rest, padded.
  const rests = P.birds.map((b) => {
    const s = sprites[b.rest], [ax, ay] = s.anchor;
    return [b.home[0] - ax * k, b.home[1] - ay * k, b.home[0] + (s.size[0] - ax) * k, b.home[1] + (s.size[1] - ay) * k];
  });
  const box = [Math.min(...rests.map((r) => r[0])) - P.pad, Math.min(...rests.map((r) => r[1])) - P.pad,
    Math.max(...rests.map((r) => r[2])) + P.pad, Math.max(...rests.map((r) => r[3])) + P.pad];
  const { since, reaction } = reactionOf(box, length, clock);
  const idleGap = () => lerp(P.idle[0], P.idle[1], Math.random());
  const flock = P.birds.map((b) => ({ ...b, sprite: piece(layer, sprites, "pigeon"), shade: shadow(layer), pose: b.rest, next: clock() + idleGap() }));

  // A grey bird at rest now and then looks up from its pecking (not with reduced motion).
  function restPose(bird, now) {
    if (bird.pale || reduced) return bird.rest;
    if (now >= bird.next) {
      bird.pose = bird.pose === "pigeon-peck" ? "pigeon-up" : "pigeon-peck";
      bird.next = now + idleGap();
    }
    return bird.pose;
  }
  function draw(bird, i, t, now, v) {
    const [hx, hy] = bird.home, [out, high, time] = bird.loop;
    const local = t === null ? -1 : t - i * P.lag;
    if (reduced && t !== null) { bird.sprite.hide(); bird.shade.hide(); return; }
    if (local < 0 || local >= time) {
      const landed = local >= time;   // just landed: standing up, alert
      const pose = landed ? (bird.pale ? bird.rest : "pigeon-up") : restPose(bird, now);
      bird.sprite.put(pose, bird.home, v, { k, z: hy });
      bird.sprite.el.style.filter = "";
      bird.shade.put(bird.home, P.shadow, v, 1, hy - 1);
      return;
    }
    const p = local / time, u = smooth(p);
    const x = hx - out * Math.sin(2 * Math.PI * u), lift = high * Math.sin(Math.PI * u);
    const flaring = p < P.flare || p > 1 - P.flare;
    const pose = flaring || Math.floor(local / P.flap) % 2 === 0 ? "pigeon-wings-up" : "pigeon-wings-down";
    // Moving right (the middle of the loop) it faces right.
    bird.sprite.put(pose, [x, hy - lift], v, { k, flip: Math.cos(2 * Math.PI * u) < 0, z: hy });
    bird.sprite.el.style.filter = bird.pale ? "url(#pale-bird)" : "";
    bird.shade.put([x, hy], P.shadow.map((d) => d * (1 - 0.5 * lift / high)), v, 1 - 0.7 * lift / high, hy - 1);
  }
  return { reaction, update: (v) => { const t = since(), now = clock(); flock.forEach((bird, i) => draw(bird, i, t, now, v)); } };
}

// layer: the element the pieces go in (between the plate and Lumi). reduced: prefers reduced motion.
// clock(): seconds.
export async function createMarketReactions({ layer, reduced, clock }) {
  const sprites = await loadSprites();
  const parts = { fountain: fountain(layer, sprites, reduced, clock), lemon: lemon(layer, sprites, reduced, clock),
    pigeons: pigeons(layer, sprites, reduced, clock) };
  return {
    reaction: (id) => parts[id]?.reaction ?? null,
    // Each frame, with the page's view ({ s, x }: plate px to screen px).
    update(v) { Object.values(parts).forEach((part) => part.update(v)); }
  };
}
