// The first page's scene, the Mirror Lake (AGREEMENT.md sections 99 and 104): a night so still that the lake is a second
// sky. Eight cut-glass stars hang over it, unlit until their place is done, each with its double in the water, and Lumi
// stands at the end of a jetty among them. Every thing is its own painted piece (brief 60, cut by tools/lake-cut.py into
// kit/lake). A canvas behind draws the sky, the shore, the water and what floats on it; the stars, the jetty, Lumi and the
// reeds stand before it, the reeds in rig.js's wind. A touch on the water leaves a ring.
import { createSprings } from "../places/rig.js";

const KIT = new URL("kit/lake", import.meta.url).href;
const img = (name, more = "") => `<img src="${KIT}/${name}.webp" alt="" ${more}>`;

const SHORE = 0.534;       // where the water begins, share of the height, as in the painting
// Where each star hangs: x, y (share of the scene), size (share of its height).
const STARS = [[0.13, 0.41, 0.16], [0.293, 0.335, 0.12], [0.441, 0.25, 0.09], [0.625, 0.29, 0.105], [0.787, 0.24, 0.125], [0.885, 0.375, 0.165], [0.73, 0.425, 0.09], [0.165, 0.245, 0.085]];   // all below the buttons at the top
const RING = [7, 2, 4, 3, 5, 6, 0, 1];   // your asterism, once all eight are lit: from star to star, crossing nothing
// What grows in the two near corners: piece, x %, foot % of the height, its height % of the scene, 1 = turned round.
const REEDS = [["rush-2", 3, 99, 25], ["reed-2", 8, 101, 25], ["rush-1", 15, 102, 20], ["reed-1", 1, 104, 31], ["reed-4", 12, 105, 21], ["reed-5", 20, 106, 15], ["reed-3", 5, 106, 13],
  ["rush-3", 96, 99, 24, 1], ["reed-6", 90, 101, 22, 1], ["reed-1", 99, 104, 30, 1], ["reed-2", 91, 105, 23, 1], ["reed-4", 83, 106, 16, 1], ["reed-3", 96, 106, 13]];
// What lies on the water: piece, x (0 to 1), y (0 to 1), its height (share of the scene's).
const AFLOAT = [["pad-2", 0.13, 0.735, 0.026], ["lily-1", 0.2, 0.725, 0.04], ["pad-4", 0.24, 0.79, 0.036], ["lily-3", 0.115, 0.79, 0.055], ["pad-1", 0.86, 0.79, 0.028], ["pad-3", 0.78, 0.86, 0.036], ["lily-2", 0.87, 0.855, 0.05]];
const BOAT = { x: 0.84, y: 0.7, wide: 0.27 };
const PICTURES = ["sky-tall", "sky-wide", "water-tall", "water-wide", "hills-far", "hills-near", "mist-1", "mist-2", "mist-3", "boat", ...new Set(AFLOAT.map(([n]) => n)), "star", ...STARS.map((_, i) => `star-${i + 1}`)];

const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const TWINKLES = Array.from({ length: 150 }, (_, i) => ({ x: hash(i + 1), y: hash(i + 500) ** 1.2 * 0.9, r: 0.55 + 1.5 * hash(i + 900) ** 5, a: 0.35 + 0.6 * hash(i + 70), pace: i % 3 ? 0 : 0.5 + hash(i + 7) }));

const threads = () => `<svg class="threads" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">${RING.map((n, i) => {
  const [x1, y1] = STARS[n], [x2, y2] = STARS[RING[(i + 1) % RING.length]];
  return `<line style="--i:${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}).join("")}</svg>`;

// Lumi's painted poses: 1 looking up at the stars, 2 turning, 3 seeing you, 4 a hand held out, 5 the same with a smile; and
// the wave as you part. [seconds from the start, pose]; then every BLINK seconds the smile, for SMILE seconds.
const POSES = [1, 2, 3, 4, 5].map((n) => `lumi-${n}`), WAVE = [1, 2, 3, 4, 5].map((n) => `wave-${n}`), AT_REST = "lumi-4", SMILING = "lumi-5";
const told = (...steps) => steps.map(([from, n]) => [from, typeof n === "number" ? `lumi-${n}` : n]);
const STORIES = {
  greeting: told([0, 1], [1.8, 2], [2.02, 3], [2.6, 4]),
  watching: told([0, 1], [3.1, 2], [3.32, 5], [5.2, 4]),   // a star lights
  ending: told([0, 1], [7.4, 2], [7.62, 5], [9.6, 4]),     // the last one, and all eight are joined
  goodbye: told([0, "wave-1"], [0.6, "wave-2"], [0.8, "wave-3"], [1, "wave-4"], [1.25, "wave-3"], [1.5, "wave-4"], [1.75, "wave-3"], [2, "wave-5"], [3.6, "wave-1"])
};
const BLINK = 7, SMILE = 1.3;
function poseAt(t, story) {
  const [since, pose] = story.findLast(([from]) => t >= from), last = story.at(-1)[0], into = (t - last) % BLINK;
  if (pose !== AT_REST || t <= last + BLINK - SMILE) return { pose, since };
  return into > BLINK - SMILE ? { pose: SMILING, since: t - into + BLINK - SMILE } : { pose, since: t - into };
}

// lit: which of the eight are lit, in order; keys: their colours; lumi: whether they stand there. rising: the star that
// comes up to the middle of the sky now, lights there and goes back among the others; joined: the eight are joined.
export function lakeScene({ lit, keys, lumi = true, rising = -1, joined = false, parting = false }) {
  const story = parting ? "goodbye" : rising < 0 ? "greeting" : joined ? "ending" : "watching", poses = parting ? WAVE : POSES, first = parting ? "wave-1" : AT_REST;
  return `<div class="scene lake" data-lit="${lit.map(Number).join("")}" data-keys="${keys.join()}" data-rising="${rising}"${joined ? " data-joined" : ""}>
  <canvas class="night-lake"></canvas>
  ${joined ? threads() : ""}
  ${STARS.map(([x, y, s], i) => `<span class="low-star${lit[i] ? " lit" : ""}${i === rising ? " rising" : ""}" data-n="${i}" style="left:${x * 100}%;top:${y * 100}%;height:${s * 100}%;--key:${keys[i]}">${i === rising ? img("star") : ""}${lit[i] ? img(`star-${i + 1}`, 'class="glass"') : img("star")}</span>`).join("")}
  <div class="jetty"><i class="lamp-light"></i>${img("post", 'class="post"')}${img("mooring", 'class="mooring"')}${img("jetty", 'class="deck"')}</div>
  ${lumi ? `<div class="keeper lumi" data-story="${story}" style="left:50%;top:93.5%;height:50%">${poses.map((n) => img(n, `data-pose="${n}"${n === first ? ' class="now"' : ""}`)).join("")}</div>` : ""}
  ${REEDS.map(([name, x, foot, tall, turned]) => `<span class="blade" data-x="${x}" data-tall="${tall}" style="left:${x}%;top:${foot}%;height:${tall}%">${img(name, turned ? 'class="turned"' : "")}</span>`).join("")}
  <span class="moth">${img("moth-open")}${img("moth-shut")}</span></div>`;
}

const pictures = new Map();   // loaded once, for every lake on the page
const picture = (name) => {
  if (!pictures.has(name)) pictures.set(name, Object.assign(new Image(), { src: `${KIT}/${name}.webp` }));
  return pictures.get(name);
};
const painted = (im) => im.complete && im.naturalWidth > 0;

// Moves the lake under root, each thing by itself, until the scene is gone. still(): paused or reduced motion.
export function moveLake(root, still) {
  const scene = root.querySelector(".lake");
  if (!scene) return;
  const all = (q) => [...scene.querySelectorAll(q)];
  const blades = all(".blade"), stars = all(".low-star"), moth = scene.querySelector(".moth"), deck = scene.querySelector(".jetty");
  const lumi = scene.querySelector(".lumi"), story = STORIES[lumi?.dataset.story], rising = Number(scene.dataset.rising), joined = "joined" in scene.dataset;
  const lit = [...scene.dataset.lit].map(Number), keys = scene.dataset.keys.split(","), art = Object.fromEntries(PICTURES.map((n) => [n, picture(n)]));
  const springs = createSprings(blades.map((el) => ({ kind: "blade", area: 34 * el.dataset.tall ** 2, x: Number(el.dataset.x) * 9 })), (p) => p.x);
  const canvas = scene.querySelector(".night-lake"), c = canvas.getContext("2d", { alpha: false }), double = document.createElement("canvas"), m = double.getContext("2d", { alpha: false });
  const turned = document.createElement("canvas"), o = turned.getContext("2d");
  const rings = [];   // { x, y (share), from }
  let W = 0, H = 0, look = 0, eased = 0, clock = 20, since = 0, last = null, seen = true, fresh = true, bobs = STARS.map(() => 0);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(scene);
  for (const im of Object.values(art)) if (!painted(im)) im.addEventListener("load", () => { fresh = true; }, { once: true });
  const share = (e) => { const r = scene.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  scene.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") look = share(e)[0] - 0.5; });
  scene.addEventListener("pointerdown", (e) => { const [x, y] = share(e); if (y > SHORE + 0.03 && !still()) rings.push({ x, y, from: clock, big: 1 }); });

  function size() {
    const D = Math.min(2, devicePixelRatio || 1), w = Math.round(scene.clientWidth * D), h = Math.round(scene.clientHeight * D);
    if (!w || !h) return false;
    if (canvas.width !== w || canvas.height !== h) { Object.assign(canvas, { width: w, height: h }); Object.assign(double, { width: Math.ceil(w / 2), height: Math.ceil((h * SHORE) / 2) }); Object.assign(turned, { width: w, height: Math.ceil(h * (1 - SHORE)) }); fresh = true; }
    [W, H] = [w, h];
    return true;
  }
  const put = (g, name, ...box) => { if (painted(art[name])) g.drawImage(art[name], ...box); };
  // A band as wide as the scene, or as tall as its place in it needs.
  const band = (name, foot, tall, slide = 0) => { const im = art[name]; if (!painted(im)) return; const h = Math.max(tall * H, (W * 1.06 * im.naturalHeight) / im.naturalWidth), w = (h * im.naturalWidth) / im.naturalHeight; c.drawImage(im, (W - w) / 2 + slide, foot * H - h, w, h); };

  function above(side) {
    const shore = H * SHORE, u = H / 560;
    put(c, W > H * 1.1 ? "sky-wide" : "sky-tall", 0, 0, W, shore + 1);
    c.fillStyle = "#eaf2ff";
    for (const s of TWINKLES) { c.globalAlpha = s.a * (s.pace ? 0.55 + 0.45 * Math.sin(clock * s.pace * 1.6 + s.x * 40) : 1); c.beginPath(); c.arc(s.x * W, s.y * shore, s.r * u, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    const t = clock % 13, n = Math.floor(clock / 13);   // a falling star now and then
    if (t < 0.9 && !still()) {
      const x = W * (0.12 + 0.6 * hash(n)) + t * 240 * u, y = shore * (0.1 + 0.35 * hash(n + 9)) + t * 100 * u, g = c.createLinearGradient(x - 84 * u, y - 35 * u, x, y);
      g.addColorStop(0, "#fff0"); g.addColorStop(1, `rgba(255,255,255,${(0.9 * Math.sin((t / 0.9) * Math.PI)).toFixed(3)})`);
      c.strokeStyle = g; c.lineWidth = 1.8 * u; c.beginPath(); c.moveTo(x - 84 * u, y - 35 * u); c.lineTo(x, y); c.stroke();
    }
    band("hills-far", SHORE - 0.004, 0.05, side * 0.1);
    band("hills-near", SHORE + 0.002, 0.085, side * 0.2);
    ["mist-1", "mist-3"].forEach((name, i) => { c.globalAlpha = 0.62 + 0.14 * Math.sin(clock * 0.17 + i * 2); band(name, SHORE + 0.008, 0.04 - 0.012 * i, side * 0.25 + W * 0.02 * Math.sin(clock * 0.06 + i * 2.4)); });
    c.globalAlpha = 1;
  }
  // The other sky: what is above, turned over, with the stars in it, in rows that sway.
  function below() {
    const shore = Math.round(H * SHORE), deep = H - shore, u = H / 560, row = Math.max(2, Math.round(2.4 * u));
    put(c, W > H * 1.1 ? "water-wide" : "water-tall", 0, shore, W, deep);
    m.drawImage(canvas, 0, 0, W, shore, 0, 0, double.width, double.height);
    m.save(); m.scale(0.5, 0.5);
    if (joined && (rising < 0 || since > 7)) { m.globalAlpha = 0.7; m.strokeStyle = "#fff3c4"; m.lineWidth = 2.4 * u; m.beginPath(); RING.forEach((n, i) => m[i ? "lineTo" : "moveTo"](STARS[n][0] * W, STARS[n][1] * H + bobs[n] * u)); m.closePath(); m.stroke(); }
    STARS.forEach(([x, y, s], i) => {
      let [sx, sy, tall] = [x * W, y * H + bobs[i] * u, s * H], on = lit[i];
      if (i === rising) { const r = stars[i].getBoundingClientRect(), o = scene.getBoundingClientRect(), k = W / o.width; [sx, sy, tall] = [(r.left + r.width / 2 - o.left) * k, (r.top + r.height / 2 - o.top) * k, r.height * k]; on = since > 1.7 || still(); }
      if (on) { const g = m.createRadialGradient(sx, sy, 0, sx, sy, tall * 0.95); g.addColorStop(0, `${keys[i]}cc`); g.addColorStop(1, `${keys[i]}00`); m.globalAlpha = 0.8; m.fillStyle = g; m.fillRect(sx - tall, sy - tall, 2 * tall, 2 * tall); }
      m.globalAlpha = on ? 1 : 0.75;
      put(m, on ? `star-${i + 1}` : "star", sx - tall / 2, sy - tall / 2, tall, tall);
    });
    m.restore();
    o.globalCompositeOperation = "source-over";
    for (let y = 0; y < deep; y += row) {
      const d = y / deep, from = (shore - y - row) / 2;
      if (from < 0) break;
      const sway = (0.4 + 5 * d) * u * (Math.sin((y / u) * 0.12 - clock * 1.05) + 0.5 * Math.sin((y / u) * 0.053 + clock * 0.7));
      o.setTransform(1, 0, 0, -1, 0, 2 * y + row);   // each row turned over in its own place
      o.drawImage(double, 0, from, double.width, row / 2, sway - 8 * u, y, W + 16 * u, row);
    }
    o.setTransform(1, 0, 0, 1, 0, 0);
    const fades = o.createLinearGradient(0, 0, 0, deep);   // the nearer, the more of the water's own dark
    fades.addColorStop(0, "#000000cc"); fades.addColorStop(1, "#00000060");
    o.globalCompositeOperation = "destination-in"; o.fillStyle = fades; o.fillRect(0, 0, W, turned.height);
    c.drawImage(turned, 0, Math.round(shore));
    // A moon-pale line where the water meets the shore.
    const g = c.createLinearGradient(0, shore - 5 * u, 0, shore + 7 * u);
    g.addColorStop(0, "#cfe4ff00"); g.addColorStop(0.45, "#cfe4ff66"); g.addColorStop(1, "#cfe4ff00");
    c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, shore - 5 * u, W, 12 * u);
  }
  function afloat(side) {
    const u = H / 560;
    if (!still() && rings.filter((r) => !r.big).length < 2 && hash(Math.floor(clock * 2)) < 0.02) rings.push({ x: 0.08 + 0.84 * hash(clock), y: SHORE + 0.08 + 0.3 * hash(clock + 3), from: clock, big: 0 });
    for (let i = rings.length - 1; i >= 0; i--) {
      const { x, y, from, big } = rings[i], near = (y - SHORE) / (1 - SHORE), t = (clock - from) / 3.4;
      if (t >= 1) { rings.splice(i, 1); continue; }
      for (const late of big ? [0, 0.16, 0.32] : [0, 0.2]) {
        const k = t - late; if (k <= 0) continue;
        const wide = (10 + 90 * near + 30 * big) * (1 - (1 - k) ** 2) * u;
        c.globalAlpha = 0.55 * (1 - t) * Math.min(1, k * 8); c.strokeStyle = "#cfe4ff"; c.lineWidth = (0.8 + 1.1 * near) * u;
        c.beginPath(); c.ellipse(x * W, y * H, wide, wide * (0.16 + 0.12 * near), 0, 0, 7); c.stroke();
      }
    }
    c.globalAlpha = 1;
    const boat = art.boat;
    if (painted(boat)) {
      const w = BOAT.wide * H, h = (w * boat.naturalHeight) / boat.naturalWidth, x = Math.min(BOAT.x * W, W - w * 0.3) + side * 0.5 + 5 * u * Math.sin(clock * 0.13), y = BOAT.y * H + 1.6 * u * Math.sin(clock * 0.8), lean = 0.016 * Math.sin(clock * 0.62);
      c.save(); c.translate(x, y - 1); c.scale(1, -0.62); c.rotate(-lean); c.globalAlpha = 0.34; c.drawImage(boat, -w / 2, -h, w, h); c.restore();
      c.save(); c.translate(x, y); c.rotate(lean); c.drawImage(boat, -w / 2, -h, w, h); c.restore();
    }
    AFLOAT.forEach(([name, x, y, tall], i) => {
      const im = art[name]; if (!painted(im)) return;
      const h = tall * H * 1.35, w = (h * im.naturalWidth) / im.naturalHeight, px = x * W + side * 0.7 + 3 * u * Math.sin(clock * 0.31 + i * 1.7), py = y * H + 1.3 * u * Math.sin(clock * 0.85 + i * 2.1), lily = name.startsWith("lily");
      c.globalAlpha = 0.3; c.save(); c.translate(px, py); c.scale(1, lily ? -0.7 : -0.3); c.drawImage(im, -w / 2, -h, w, h); c.restore();
      c.globalAlpha = 1; c.save(); c.translate(px, py); c.rotate(0.02 * Math.sin(clock * 0.6 + i)); c.drawImage(im, -w / 2, -h, w, h); c.restore();
    });
    // Fireflies over the reeds: they glow, go out and come on again.
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 7; i++) {
      const t = clock * 0.2 + i * 2.7, x = (i % 2 ? 0.84 : 0.13) + 0.11 * Math.sin(t * 1.3 + i) + 0.03 * Math.sin(t * 3.1), y = 0.79 - 0.09 * Math.sin(t * 0.9 + i * 1.4) - 0.012 * i, a = Math.max(0, Math.sin(clock * (0.7 + 0.09 * i) + i * 2)) ** 2, r = 9 * u;
      if (a < 0.02) continue;
      const g = c.createRadialGradient(x * W, y * H, 0, x * W, y * H, r); g.addColorStop(0, "#fff3b8"); g.addColorStop(0.22, "#ffd873aa"); g.addColorStop(1, "#ffc04000");
      c.globalAlpha = a; c.fillStyle = g; c.fillRect(x * W - r, y * H - r, 2 * r, 2 * r);
    }
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  }

  const place = () => {
    const w = scene.clientWidth, h = scene.clientHeight, u = h / 560, side = 5 * Math.sin(clock * 0.19) - 24 * eased;   // the view drifts a little: near things slide further than far ones
    springs.step(clock);
    blades.forEach((el, i) => { el.style.transform = `translateX(${(side * (el.dataset.tall > 18 ? 1.5 : 1.8)).toFixed(2)}px) rotate(${springs.turn[i].toFixed(2)}deg)`; });
    bobs = STARS.map(([, , s], i) => Math.sin(clock * (0.42 + 0.06 * i) + i * 1.9) * (2 + 24 * s));
    stars.forEach((el, i) => { el.style.transform = `translate(${(side * STARS[i][2] * 3).toFixed(2)}px, ${(bobs[i] * u).toFixed(2)}px) rotate(${(3 * Math.sin(clock * (0.27 + 0.04 * i) + i)).toFixed(2)}deg)`; });
    if (size()) { above(side * (W / w)); below(); afloat(side * (W / w)); }
    if (lumi && !still()) {
      const { pose, since: from } = poseAt(since, story), t = since - from;
      for (const el of lumi.children) el.classList.toggle("now", el.dataset.pose === pose);
      const lift = 1 + 0.004 * Math.sin(clock * 1.7) - (from && !pose.startsWith("wave") ? 0.022 * Math.exp(-9 * t) * Math.cos(18 * t) : 0);   // breathing, and settling after each turn
      lumi.style.transform = `scale(${(2 - lift).toFixed(4)}, ${lift.toFixed(4)})`;
    }
    // The moth goes round the lantern, wings beating, and rests on the post for a while each time round.
    const round = (clock * 0.11) % 1, rest = Math.max(0, Math.min(1, (round - 0.72) * 12, (1 - round) * 12)), a = (Math.min(round, 0.72) / 0.72) * 6.283, far = 1 - rest;
    const mx = w / 2 + (deck.dataset.lamp ?? -0.17) * h + (0.075 * Math.sin(a) + 0.02 * Math.sin(a * 3)) * far * h, my = (0.535 - (0.045 * Math.cos(a * 2) + 0.06) * far) * h;
    moth.style.transform = `translate(${mx.toFixed(1)}px, ${my.toFixed(1)}px) rotate(${(rest ? -14 : 16 * Math.cos(a)).toFixed(1)}deg)`;
    moth.classList.toggle("shut", rest > 0.9 ? Math.sin(clock * 1.3) > -0.6 : false);
    moth.firstElementChild.style.transform = `scaleX(${(rest > 0.9 ? 1 : 0.55 + 0.45 * Math.cos(clock * 21)).toFixed(2)})`;
    fresh = false;
  };
  const frame = (ms) => {
    if (!scene.isConnected) return;
    requestAnimationFrame(frame);
    const dt = last === null ? 0 : Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (!seen || !scene.clientWidth) return;
    if (still()) { if (fresh || Math.round(scene.clientWidth * Math.min(2, devicePixelRatio || 1)) !== W) place(); return; }   // drawn again only when a picture has come or the size changed
    clock += dt;
    if (lumi && [...lumi.children].every((el) => el.complete)) since += dt;   // the greeting waits for its pictures
    eased += (look - eased) * Math.min(1, dt * 2.5);
    place();
  };
  place();   // also stands right with no motion
  requestAnimationFrame(frame);
}
