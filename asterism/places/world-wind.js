// The wind in a world's painted kit (round 1 quality review, 2026-12-18: in world mode no leaf, flower,
// cloth or sail moved; the living plate's wind had stayed behind on the old flat page). Each piece the
// layout names (WORLD.wind) is redrawn every frame with its leaves, flowers, cloth or sails moved by the
// living plate's wind (a slow sway with a quicker rustle, in gusts that pass across the place), weighted by
// a map made here from the piece's own colours inside the layout's regions, and shaped so what holds a
// thing never moves: a plant's foot, a cloth's top, a sail's yard and boom. Only the part of a piece that
// moves is redrawn; the rest is the still image, copied once. Like the water (world-water.js), one small
// WebGL canvas draws for every piece, each copied into its own canvas over its still image at its depth.
import { compile } from "./living-plate.js";

const PX = 6;            // painting px: the most any region may sway (its own px is a share of this)
const FEATHER = 14;      // painting px a region's edge fades over
const REACH = [4, 12];   // piece px the moving map spreads past the leaves, so their edges can move out: as far as they sway, within these
const GUST = 1.4;        // the furthest a leaf moves, of its px (the shader's two waves together)
const SOFT = 3;          // piece px the map is softened over
const BUDGET = 18;       // pieces redrawn a frame, in turn (the sway is slow: a piece a few frames old is unseen)
const MIN_AREA = 500;    // painting px a piece must cover to move at all (a far tuft's sway cannot be seen)

// What a region moves as, in the map's blue: a leaf, a sail out to the right or the left, a load on a rope, a cloud.
const KIND = { leaf: 0, right: 64, left: 96, load: 128, cloud: 255 };

const VERTEX = `
attribute vec2 corner;
varying vec2 uv;
void main() {
  uv = vec2(corner.x * 0.5 + 0.5, 0.5 - corner.y * 0.5);
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D piece, wind;
uniform vec4 sub;       // the redrawn part: its corner and size, in the piece's uv
uniform vec2 size;      // the piece's px
uniform vec2 origin;    // painting px of the piece's corner, so gusts pass across the whole place
uniform float scale;    // painting px per piece px
uniform float time;
uniform vec2 paces;     // the piece's slower and quicker pace
const float PX = ${PX.toFixed(1)};
// Where a point p of the kind b (KIND) has moved to at its own time t, in shares of how far it may.
vec2 moved(float t, vec2 p, float b) {
  float gust = 0.6 + 0.4 * sin(time * 0.37 + p.x * 0.0035);
  vec2 leaf = gust * vec2(
    sin(t * 1.5 + p.x * 0.021 + p.y * 0.013) + 0.4 * sin(t * 2.8 + p.x * 0.09 - p.y * 0.07),
    0.3 * sin(t * 2.1 + p.x * 0.04 + p.y * 0.03));
  // A cloud drifts and slowly swells: wide, smooth moves with no rustle.
  vec2 cloud = vec2(sin(t * 0.21 + p.y * 0.011 + p.x * 0.003) + 0.5 * sin(t * 0.33 + p.x * 0.012),
    0.4 * sin(t * 0.27 + p.x * 0.009 - p.y * 0.006));
  // A load on its rope swings whole, to and fro (its map grows down the rope).
  vec2 load = vec2(sin(t * 1.3) + 0.25 * sin(t * 0.47 + 1.0), 0.0);
  // A sail fills and slackens as one sheet, always out from its mast (to the left or the right of it).
  float full = gust * (0.6 + 0.4 * sin(t * 1.5) + 0.12 * sin(t * 3.1 + p.y * 0.02));
  vec2 sail = vec2(b > 0.31 ? -full : full, 0.1 * sin(t * 1.5 + 0.8));
  return b > 0.75 ? cloud : b > 0.44 ? load : b > 0.12 ? sail : leaf;
}
void main() {
  vec2 u = sub.xy + uv * sub.zw;
  vec3 m = texture2D(wind, u).rgb;             // r: how far it may move (of PX); g: the quicker pace's share; b: KIND
  vec2 p = origin + u * size * scale;
  // The two paces' moves are blended, never the paces: a pace that changed from px to px (the map is soft at its
  // edges) pulled neighbours apart as the seconds grew, and shed bits of outline within a minute (quality round 3).
  vec2 d = m.r * PX * mix(moved(time * (0.5 + paces.x), p, m.b), moved(time * (0.5 + paces.y), p, m.b), m.g);
  gl_FragColor = texture2D(piece, u - d / (size * scale));
}`;

function hsv(r, g, b) {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const v = max / 255, s = max ? d / max : 0;
  if (!d) return [0, s, v];
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, v];
}

// What moves in a region, by colour. leaves: greens, teals and leaf yellows; bloom: leaves and blossoms
// (pinks, reds, purples, oranges); plant: bloom and white petals; lush: leaves and any strong colour (blue
// hydrangeas, lupins; not grey stone or white plaster); autumn: bright maple reds and oranges, not the dark
// trunk; needles: a pine's dark blue-green, not the pale sky round it; light: pale cloth and sails; any: all. A region's minV leaves out what is darker.
const TESTS = {
  leaves: (h, s, v) => h >= 38 && h <= 195 && s > 0.15 && v > 0.08,
  bloom: (h, s, v) => TESTS.leaves(h, s, v) || ((h <= 35 || h >= 235) && s > 0.25 && v > 0.3),
  plant: (h, s, v) => TESTS.bloom(h, s, v) || (v > 0.8 && s < 0.2),
  lush: (h, s, v) => TESTS.leaves(h, s, v) || (s > 0.3 && v > 0.3),
  autumn: (h, s, v) => h <= 48 && s > 0.45 && v > 0.5,
  needles: (h, s, v) => h >= 150 && h <= 245 && s > 0.15 && v > 0.06 && v < 0.5,
  light: (h, s, v) => v > 0.55 && s < 0.45,
  any: () => true
};

// How much a point of a region moves, by its shape: a plant sways from its foot (anchor row) up, a hanging
// cloth from its top down, a sail bellies between its yard and its boom; even moves alike all over.
function shapeAt(spec, [, t, , b], y) {
  const clamp = (x) => Math.max(0, Math.min(1, x));
  if (spec.shape === "arch") return 1;
  if (spec.shape === "hang") return clamp((y - (spec.top ?? t)) / (spec.reach ?? b - (spec.top ?? t)));
  if (spec.shape === "billow") return Math.sin(Math.PI * clamp((y - t) / (b - t)));
  if (spec.shape === "even") return 1;
  const anchor = spec.anchor ?? b;
  return clamp((anchor - y) / (spec.reach ?? anchor - t)) ** 0.8;   // sway
}

// How far (painting px) a point lies inside a region: its box, or for an arch (a door's opening, spring:
// the row where its round top starts) the box below the spring and the half ellipse above it.
function inside(spec, [l, t, r, b], x, y) {
  const box = Math.min(x - l, r - x, y - t, b - y);
  if (spec.shape !== "arch" || y >= spec.spring) return box;
  const hw = (r - l) / 2, rise = spec.spring - t;
  const n = Math.hypot((x - (l + r) / 2) / hw, (y - spec.spring) / rise);
  return Math.min((1 - n) * Math.min(hw, rise), b - y);
}

// A sail held at its mast ([x, ease], painting px: the mast's near side, and how far out from it the cloth moves in
// full): still there and beyond it, so the mast stands straight while the belly fills.
function heldAt(mast, x) {
  if (!mast) return 1;
  const k = Math.max(0, Math.min(1, (mast[0] - x) / mast[1]));
  return k * k * (3 - 2 * k);
}

// The greatest of each run of 2r + 1 along rows, then along columns. Each line's runs are doubled up (1, 2, 4 ...
// long) rather than searched px by px: on the 2x pieces that search held the page for two seconds as it opened.
export function spread(a, w, h, r) {
  const run = 2 * r + 1;
  const pass = (src, along, across, step, next) => {
    const out = new Uint8Array(src.length), line = new Uint8Array(along + 2 * r + run);
    for (let j = 0; j < across; j++) {
      const start = j * next;
      let some = 0;
      line.fill(0);
      for (let i = 0; i < along; i++) some |= line[i + r] = src[start + i * step];
      if (!some) continue;
      let long = 1;
      for (; long * 2 <= run; long *= 2) for (let i = 0; i < along + 2 * r; i++) if (line[i + long] > line[i]) line[i] = line[i + long];
      for (let i = 0; i < along; i++) out[start + i * step] = Math.max(line[i], line[i + run - long]);
    }
    return out;
  };
  return pass(pass(a, w, h, 1, w), h, w, w, 1);
}

// A region given in the piece's own terms, in painting px: part, a box in shares of the piece's box as
// drawn (unflipped); hold, the share of its height where the thing is held (a plant's foot, a cloth's top).
function inPiece(spec, c) {
  const out = { ...spec };
  if (spec.part) {
    const [a, b, d, e] = spec.part, [x0, x1] = c.flip ? [1 - d, 1 - a] : [a, d];
    out.where = [c.l + x0 * c.w, c.t + b * c.h, c.l + x1 * c.w, c.t + e * c.h];
  }
  if (spec.hold !== undefined) out[spec.shape === "hang" ? "top" : "anchor"] = c.t + spec.hold * c.h;
  return out;
}

// The piece's wind map (r: how far, g: which of its two paces, b: KIND), those paces and the box (piece px) of what
// moves, or null.
// c: the placed cut-out ({ l, t, w, h, flip, img }); specs: its regions.
function windMap(c, specs) {
  const image = c.img, W = image.naturalWidth, H = image.naturalHeight;
  const read = Object.assign(document.createElement("canvas"), { width: W, height: H }).getContext("2d", { willReadFrequently: true });
  read.drawImage(image, 0, 0);
  const px = read.getImageData(0, 0, W, H).data;
  const kx = c.w / W, ky = c.h / H;
  const frameX = (i) => c.l + (c.flip ? W - 1 - i : i) * kx, frameY = (j) => c.t + j * ky;
  const far = new Uint8Array(W * H), pace = new Uint8Array(W * H), kind = new Uint8Array(W * H);
  const all = specs.map((spec) => spec.pace ?? 0.5), paces = [Math.min(...all), Math.max(...all)];
  let any = false;
  for (const given of specs) {
    const spec = inPiece(given, c);
    const where = spec.where ?? [c.l, c.t, c.l + c.w, c.t + c.h];
    const [l, t, r, b] = where, test = TESTS[spec.test ?? "plant"], amount = Math.min(1, (spec.px ?? 2) / PX);
    const feather = given.where || given.part ? FEATHER : 1;   // a whole piece moves to its edges
    const i0 = Math.max(0, Math.floor(c.flip ? W - 1 - (r - c.l) / kx : (l - c.l) / kx));
    const i1 = Math.min(W - 1, Math.ceil(c.flip ? W - 1 - (l - c.l) / kx : (r - c.l) / kx));
    const j0 = Math.max(0, Math.floor((t - c.t) / ky)), j1 = Math.min(H - 1, Math.ceil((b - c.t) / ky));
    const asKind = KIND[spec.cloud ? "cloud" : spec.load ? "load" : spec.fills ?? "leaf"];
    // a sail's way out is one over its whole region: softened with the map's edge, it would turn about there
    if (spec.fills) for (let j = j0; j <= j1; j++) kind.fill(asKind, j * W + i0, j * W + i1 + 1);
    for (let j = j0; j <= j1; j++) {
      const y = frameY(j), shape = shapeAt(spec, where, y);
      if (shape <= 0) continue;
      for (let i = i0; i <= i1; i++) {
        const n = j * W + i;
        if (px[n * 4 + 3] < 96) continue;
        const x = frameX(i);
        const edge = inside(spec, where, x, y) / feather;
        if (edge <= 0) continue;
        const [h, sat, val] = hsv(px[n * 4], px[n * 4 + 1], px[n * 4 + 2]);
        if (val < (spec.minV ?? 0) || !test(h, sat, val)) continue;
        const value = Math.round(255 * amount * shape * Math.min(1, edge) * heldAt(spec.mast, x));
        if (value > far[n]) {
          far[n] = value;
          pace[n] = (spec.pace ?? 0.5) - paces[0] > paces[1] - (spec.pace ?? 0.5) ? 255 : 0;
          kind[n] = asKind;
          any = true;
        }
      }
    }
  }
  if (!any) return null;
  const sway = Math.max(...specs.map((spec) => spec.px ?? 2)), reach = Math.min(REACH[1], Math.max(REACH[0], Math.ceil((GUST * sway) / Math.min(kx, ky)) + 1));
  const wide = spread(far, W, H, reach), paced = spread(pace, W, H, reach), kinds = spread(kind, W, H, reach);
  // What must hold still inside a region (a sign among flowers), kept still after the spread too.
  const holds = specs.flatMap((spec) => spec.skip ?? []);
  if (holds.length) {
    for (let n = 0; n < W * H; n++) {
      if (!wide[n]) continue;
      const i = n % W, x = frameX(i), y = frameY((n - i) / W);
      if (holds.some(([l, t, r, b]) => x >= l && x <= r && y >= t && y <= b)) wide[n] = 0;
    }
  }
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  const map = read.createImageData(W, H);
  for (let n = 0; n < W * H; n++) {
    map.data.set([wide[n], paced[n], kinds[n], 255], n * 4);
    if (!wide[n]) continue;
    const i = n % W, j = (n - i) / W;
    x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j);
  }
  read.putImageData(map, 0, 0);
  const soft = Object.assign(document.createElement("canvas"), { width: W, height: H }).getContext("2d");
  soft.filter = `blur(${SOFT}px)`;
  soft.drawImage(read.canvas, 0, 0);
  const pad = Math.ceil(PX / Math.min(kx, ky)) + SOFT + 2;
  return { map: soft.canvas, paces, box: [Math.max(0, x0 - pad), Math.max(0, y0 - pad), Math.min(W, x1 + pad + 1), Math.min(H, y1 + pad + 1)] };
}

function texture(gl, source, premultiply) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, premultiply ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  return t;
}

// cutouts: the world's placed cut-outs ({ name, l, t, w, h, flip, img }); specs: WORLD.wind, a list of
// regions { piece, where?: [l, t, r, b] painting px, or part?: [x0, y0, x1, y1] shares of the piece (else the
// whole piece), test, minV?, skip? (boxes in painting px that hold still), shape (sway, hang, billow, even,
// arch with spring), px, hold? (share of its height), anchor?/top? (painting px), reach?, pace?, cloud? (drifts
// as a cloud), load? (swings on its rope), fills? ("left" or "right": a sail filling that way out), mast? }, several to a piece. Every cut-out of a named piece moves.
// Gives (a promise of) { size(v), draw(seconds), running(on), isRunning(), count }, or null without WebGL or nothing to move.
export async function createWind({ cutouts, specs }) {
  const byPiece = new Map();
  for (const spec of specs) byPiece.set(spec.piece, [...(byPiece.get(spec.piece) ?? []), spec]);
  const chosen = cutouts.filter((c) => c.kind !== "shadow" && c.kind !== "reflection" && byPiece.has(c.name) && c.w * c.h >= MIN_AREA);
  if (!chosen.length) return null;
  const gl = document.createElement("canvas").getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "shader did not link");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(["piece", "wind", "sub", "size", "origin", "scale", "time", "paces"].map((k) => [k, gl.getUniformLocation(program, k)]));
  gl.uniform1i(at.piece, 0);
  gl.uniform1i(at.wind, 1);

  const moving = [];
  for (const c of chosen) {
    await new Promise((done) => setTimeout(done));   // the page answers between one piece's map and the next
    const made = windMap(c, byPiece.get(c.name));
    if (!made) continue;
    const canvas = Object.assign(document.createElement("canvas"), { className: "world-piece world-wind", hidden: true });
    canvas.dataset.piece = c.name;
    Object.assign(canvas.style, { position: "absolute", left: "0", top: "0", pointerEvents: "none", zIndex: c.img.style.zIndex });
    c.img.after(canvas);
    moving.push({ ...c, canvas, out: canvas.getContext("2d"), box: made.box, paces: made.paces, part: null,
      still: texture(gl, c.img, true), wind: texture(gl, made.map, false) });
  }
  if (!moving.length) return null;
  let lost = false, on = false, next = 0;
  gl.canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    for (const m of moving) { m.canvas.hidden = true; m.img.style.visibility = ""; }
  });
  return {
    count: moving.length,
    // Each piece's canvas as many device px as it shows, its still image copied in; the moving part's box in
    // those px; the shared canvas as big as the biggest moving part.
    size(v) {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      for (const m of moving) {
        const W = m.img.naturalWidth, H = m.img.naturalHeight;
        m.canvas.width = Math.max(1, Math.round(m.w * v.s * ratio));
        m.canvas.height = Math.max(1, Math.round(m.h * v.s * ratio));
        const fx = m.canvas.width / W, fy = m.canvas.height / H;
        const [x0, y0, x1, y1] = [Math.floor(m.box[0] * fx), Math.floor(m.box[1] * fy), Math.ceil(m.box[2] * fx), Math.ceil(m.box[3] * fy)];
        m.part = [x0, y0, Math.min(m.canvas.width, x1) - x0, Math.min(m.canvas.height, y1) - y0];
        m.out.clearRect(0, 0, m.canvas.width, m.canvas.height);
        m.out.drawImage(m.img, 0, 0, m.canvas.width, m.canvas.height);
      }
      gl.canvas.width = Math.max(...moving.map((m) => m.part[2]));
      gl.canvas.height = Math.max(...moving.map((m) => m.part[3]));
    },
    draw(seconds) {
      if (lost || !on) return;
      for (const m of moving) {
        const { width: cw, height: ch, transform, opacity, clipPath } = m.img.style;   // where its still image is now
        Object.assign(m.canvas.style, { width: cw, height: ch, transform, opacity, clipPath });
      }
      gl.uniform1f(at.time, seconds % 3600);
      const count = Math.min(moving.length, BUDGET);
      for (let k = 0; k < count; k++) {
        const m = moving[(next + k) % moving.length];
        const [x, y, w, h] = m.part;
        if (w <= 0 || h <= 0) continue;
        gl.viewport(0, 0, w, h);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, m.still);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, m.wind);
        gl.uniform4f(at.sub, x / m.canvas.width, y / m.canvas.height, w / m.canvas.width, h / m.canvas.height);
        gl.uniform2f(at.size, m.img.naturalWidth, m.img.naturalHeight);
        gl.uniform2f(at.origin, m.l, m.t);
        gl.uniform1f(at.scale, m.w / m.img.naturalWidth);
        gl.uniform2f(at.paces, ...m.paces);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        m.out.clearRect(x, y, w, h);
        m.out.drawImage(gl.canvas, 0, gl.canvas.height - h, w, h, x, y, w, h);
      }
      next = (next + count) % moving.length;
    },
    // Moving, or (paused, reduced motion) the still images as painted.
    running(next) {
      on = next && !lost;
      for (const m of moving) {
        m.canvas.hidden = !on;
        m.img.style.visibility = on ? "hidden" : "";
      }
    },
    isRunning: () => on
  };
}
