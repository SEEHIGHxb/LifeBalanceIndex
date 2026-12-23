// The water in a world's painted kit, flowing the way its painting's did (living-plate.js, round 46): each
// water piece (a fall, a stream) is redrawn every frame with its water read a little upstream, two cycles
// half a turn apart blended, and soft light ripples running downstream, with the same numbers as the plates.
// Where the water is, is found in the piece by its colour (the tests of tools/region-motion.py: turquoise
// water and white foam), pulled in from the rocks so they never move; white water falls, the rest runs the
// piece's way (WORLD.water). One small WebGL canvas draws every piece and each is copied into its own canvas
// in the page, laid over its still image, so it keeps its place in the stacking. Nothing new is painted.
import { LIVING_DEFAULTS, compile } from "./living-plate.js";

const ROCK_MARGIN = 2;   // px of a piece's own (about 1 painting px) the water stops short of a rock
const SOFT = 2;          // px the water's edge fades over
const THIN = 40;         // the least opacity white water may have: a fountain's thin jets are half see-through
const PULSE = 0.9;       // how much more solid white water is where a light ripple passes (its pulses run down)

const VERTEX = `
attribute vec2 corner;
varying vec2 uv;
void main() {
  uv = vec2(corner.x * 0.5 + 0.5, 0.5 - corner.y * 0.5);
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const n = (value, digits = 3) => Number(value).toFixed(digits);
function fragment({ flow, ripple }) {
  return `
precision highp float;
varying vec2 uv;
uniform sampler2D piece, water;
uniform vec2 size, way;
uniform float scale, time, fall;   // fall: how strongly streaks run down it (a jet falling through the air)
const float CYCLE = ${n(flow.cycle)}, TRAVEL = ${n(flow.px)};
const float RIPPLE_LIGHT = ${n(ripple.light)}, RIPPLE_K = ${n(2 * Math.PI / ripple.apart, 4)}, RIPPLE_SPEED = ${n(ripple.speed, 1)};
const float PULSE = ${n(PULSE)};
// A smooth noise, 0 to 1: the streaks of falling water.
float hash(vec2 p) {
  p = mod(p, 289.0);
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// The piece is premultiplied (texture()), so a texel read part off its edge filters right; each read is
// turned back to its colour, and one wholly off the piece (quality round 1: the Highlands' foam, whose top
// edge read the clear rows above it and went black) keeps this pixel's own.
vec3 colourOf(vec4 texel, vec3 own) {
  return texel.a > 0.004 ? texel.rgb / texel.a : own;
}
void main() {
  vec4 still = texture2D(piece, uv);
  vec3 own = colourOf(still, vec3(0.0));
  vec2 m = texture2D(water, uv).rg;                         // r: water here, g: it is white (a fall, foam)
  vec2 dir = normalize(mix(way, vec2(0.0, 1.0), m.g));
  vec2 step = dir * m.r * TRAVEL / (scale * size);          // painting px a cycle, in the piece's uv
  float a = fract(time / CYCLE), b = fract(time / CYCLE + 0.5);
  vec3 one = colourOf(texture2D(piece, uv - step * a), own);
  vec3 two = colourOf(texture2D(piece, uv - step * b), own);
  vec3 colour = mix(one, two, abs(a - 0.5) * 2.0);
  vec2 p = uv * size * scale;
  // The light ripples run down each strand at its own time (quality round 3: level with each other, they ran down a
  // curtain of water as straight grey bars).
  float across = dot(p, vec2(-dir.y, dir.x)), lag = 11.0 * noise(vec2(across * 0.17, 3.7)) + 5.0 * noise(vec2(across * 0.05, 9.1));
  float band = pow(0.5 + 0.5 * sin(dot(p, dir) * RIPPLE_K - time * RIPPLE_SPEED * RIPPLE_K + lag), 4.0);
  colour = mix(colour, vec3(1.0), RIPPLE_LIGHT * band);
  colour = mix(own, colour, m.r);
  float alpha = mix(still.a, min(1.0, still.a * (1.0 + PULSE * band)), m.r * m.g);
  if (fall > 0.0) {   // long streaks and short ones, running down at their own speeds
    float run = 0.6 * noise(vec2(p.x * 0.8, p.y * 0.032 - time * 3.6)) + 0.4 * noise(vec2(p.x * 1.1 + 40.0, p.y * 0.09 - time * 7.0));
    run = smoothstep(0.25, 0.75, run);
    alpha = mix(still.a, min(1.0, still.a * mix(0.4, 1.7, run)), fall);
    colour = mix(own, vec3(1.0), fall * 0.6 * run);
  }
  gl_FragColor = vec4(colour * alpha, alpha);
}`;
}

function hsv(r, g, b) {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const v = max / 255, s = max ? d / max : 0;
  if (!d) return [0, s, v];
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, v];
}

// The least of each run of 2r + 1 along rows, then along columns: the water pulled in from what is not.
function shrink(a, w, h, r) {
  const pass = (src, along, across, at) => {
    const out = new Uint8Array(src.length);
    for (let j = 0; j < across; j++) {
      for (let i = 0; i < along; i++) {
        let least = 255;
        for (let k = Math.max(0, i - r); k <= Math.min(along - 1, i + r) && least; k++) least = Math.min(least, src[at(k, j)]);
        out[at(i, j)] = least;
      }
    }
    return out;
  };
  return pass(pass(a, w, h, (i, j) => j * w + i), h, w, (i, j) => i * w + j);
}

// The piece's water map, its size: red where water is, green where it is white. margin: px the water stops
// short of what is not (ROCK_MARGIN; 0 for a fountain's jets, thinner than that). all: every px of it is water.
// dry: an outline (the piece's px) of white stone that would pass for foam.
function waterMap(image, margin = ROCK_MARGIN, all = false, dry = []) {
  const w = image.naturalWidth, h = image.naturalHeight;
  const read = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d", { willReadFrequently: true });
  read.drawImage(image, 0, 0);
  const px = read.getImageData(0, 0, w, h).data;
  let water = new Uint8Array(w * h);
  const white = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const alpha = px[i * 4 + 3];
    if (alpha < THIN) continue;
    const [hue, s, v] = hsv(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
    const foam = v > 0.68 && s < 0.32 && ((hue >= 150 && hue <= 260) || s < 0.08);
    const turquoise = alpha >= 128 && hue >= 158 && hue <= 235 && s > 0.12 && v > 0.5;
    if (all || foam || turquoise) water[i] = 255;
    if (all || foam) white[i] = 255;
  }
  if (margin) water = shrink(water, w, h, margin);
  const map = read.createImageData(w, h);
  for (let i = 0; i < w * h; i++) map.data.set([water[i], white[i], 0, 255], i * 4);
  read.putImageData(map, 0, 0);
  read.beginPath();
  for (const [x, y] of dry) read.lineTo(x, y);
  read.fill();
  const soft = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d");
  soft.filter = `blur(${SOFT}px)`;
  soft.drawImage(read.canvas, 0, 0);
  return soft.canvas;
}

function texture(gl, source, isData) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, isData ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !isData);   // the piece premultiplied (fragment's colourOf)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  return t;
}

// pieces: the world's water cut-outs ({ name, l, t, w, h, flip, img }); ways: WORLD.water (the way each piece's
// water runs, painting px, x right and y down, its margin if not ROCK_MARGIN, its fall, 0 to 1, if it is a jet
// in the air: streaks run down it, and dry, an outline in painting px of white stone in it); tune: the place's living tune; onLost(): the GPU dropped it.
// Gives { size(v), draw(seconds), running(on), isRunning() }, or null without WebGL.
export function createWater({ pieces, ways, tune, onLost }) {
  const gl = document.createElement("canvas").getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl || !pieces.length) return null;
  const t = Object.fromEntries(["flow", "ripple"].map((key) => [key, { ...LIVING_DEFAULTS[key], ...(tune?.[key] ?? {}) }]));
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment(t)));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "shader did not link");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(["piece", "water", "size", "way", "scale", "time", "fall"].map((k) => [k, gl.getUniformLocation(program, k)]));
  gl.uniform1i(at.piece, 0);
  gl.uniform1i(at.water, 1);

  const flowing = pieces.map((p) => {
    const canvas = Object.assign(document.createElement("canvas"), { className: "world-piece world-water", hidden: true });
    canvas.dataset.piece = p.name;
    Object.assign(canvas.style, { position: "absolute", left: "0", top: "0", pointerEvents: "none", zIndex: p.img.style.zIndex });
    p.img.after(canvas);   // the same depth, drawn over its still image
    const [x, y, margin, fall = 0, dry = []] = ways[p.name], length = Math.hypot(x, y) || 1;
    return { ...p, canvas, out: canvas.getContext("2d"), way: [(p.flip ? -x : x) / length, y / length], fall,
      still: texture(gl, p.img, false), water: texture(gl, waterMap(p.img, margin, fall > 0,
        dry.map(([a, b]) => [(p.flip ? p.l + p.w - a : a - p.l) / p.w * p.img.naturalWidth, (b - p.t) / p.h * p.img.naturalHeight])), true) };
  });
  let lost = false, on = false;
  gl.canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    for (const f of flowing) { f.canvas.hidden = true; f.img.style.visibility = ""; }
    onLost?.();
  });
  return {
    // Each piece's canvas as many device px as it shows; the shared one as big as the biggest.
    size(v) {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      for (const f of flowing) {
        f.canvas.width = Math.max(1, Math.round(f.w * v.s * ratio));
        f.canvas.height = Math.max(1, Math.round(f.h * v.s * ratio));
      }
      gl.canvas.width = Math.max(...flowing.map((f) => f.canvas.width));
      gl.canvas.height = Math.max(...flowing.map((f) => f.canvas.height));
    },
    draw(seconds) {
      if (lost || !on) return;
      gl.uniform1f(at.time, seconds % 3600);
      for (const f of flowing) {
        const { width, height } = f.canvas;
        const { width: cw, height: ch, transform } = f.img.style;   // where its still image is now
        Object.assign(f.canvas.style, { width: cw, height: ch, transform });
        gl.viewport(0, 0, width, height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, f.still);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, f.water);
        gl.uniform2f(at.size, f.img.naturalWidth, f.img.naturalHeight);
        gl.uniform2f(at.way, f.way[0], f.way[1]);
        gl.uniform1f(at.scale, f.w / f.img.naturalWidth);
        gl.uniform1f(at.fall, f.fall);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        f.out.clearRect(0, 0, width, height);
        f.out.drawImage(gl.canvas, 0, gl.canvas.height - height, width, height, 0, 0, width, height);
      }
    },
    // Flowing, or (paused, reduced motion) the still images as painted.
    running(next) {
      on = next && !lost;
      for (const f of flowing) {
        f.canvas.hidden = !on;
        f.img.style.visibility = on ? "hidden" : "";
      }
    },
    isRunning: () => on
  };
}
