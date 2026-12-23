// A place's painting, always a little alive (owner, round 14 for the Market; round 46 for every place):
// its water flows, its lakes and sea move in slow waves, boats bob, clouds and mist drift, and the wind
// stirs the leaves and flowers. One WebGL pass draws the plate with each pixel moved by two maps measured
// from it (tools/region-motion.py, or tools/market-motion.py for the old Market page):
//   motion: R water flows here (of the fastest), G waves, B wind;
//   flow:   RG the water's way (0.5 + 0.5 * unit vector), B it floats.
// Nothing is painted over the plate and nothing is downloaded but the two small maps.
// Water uses a flow map: the plate is read a little upstream, by an offset that grows through a cycle,
// and two cycles half a turn apart are blended so the offset never visibly jumps back.
// With reduced motion, or without WebGL, the page keeps the still plate (createLivingPlate gives null).

// How each kind of movement looks; a place's `tune` (regions.js `living`) overrides any part.
export const LIVING_DEFAULTS = Object.freeze({
  wind: 1.8,                                   // plate px: the most a leaf or flower sways
  // Waves: the most they move the water (plate px) near the viewer, less toward the horizon: from row
  // `top`, growing over `span` rows (a quarter of it at the horizon).
  waves: { px: 2.6, top: 140, span: 520 },
  // Floating things: how far across and up and down (plate px), and how fast (radians a second).
  float: { x: 0, y: 1.8, speed: 1.1 },
  flow: { cycle: 1.0, px: 16 },                // seconds per flow cycle; plate px the fastest water travels in one
  // Soft light ripples that run downstream on moving water, so the flow reads: how much they lighten it
  // (of white), how far apart (plate px) and how fast they run (plate px a second).
  ripple: { light: 0.16, apart: 11, speed: 40 }
});

const VERTEX = `
attribute vec2 corner;
varying vec2 uv;
void main() {
  uv = vec2(corner.x * 0.5 + 0.5, 0.5 - corner.y * 0.5);
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const n = (value, digits = 3) => Number(value).toFixed(digits);
function fragment(t) {
  return `
precision highp float;
varying vec2 uv;
uniform sampler2D plate, motion, flow;
uniform vec2 size;
uniform float time;
const float WIND = ${n(t.wind)}, WAVE = ${n(t.waves.px)}, WAVE_TOP = ${n(t.waves.top, 1)}, WAVE_SPAN = ${n(t.waves.span, 1)};
const float FLOAT_X = ${n(t.float.x)}, FLOAT_Y = ${n(t.float.y)}, FLOAT_SPEED = ${n(t.float.speed)};
const float CYCLE = ${n(t.flow.cycle)}, TRAVEL = ${n(t.flow.px)};
const float RIPPLE_LIGHT = ${n(t.ripple.light)}, RIPPLE_K = ${n(2 * Math.PI / t.ripple.apart, 4)}, RIPPLE_SPEED = ${n(t.ripple.speed, 1)};
void main() {
  vec3 m = texture2D(motion, uv).rgb;
  vec3 f = texture2D(flow, uv).rgb;
  vec2 p = uv * size;
  // Wind: a slow sway with a quicker rustle on top, in gusts that pass across the place.
  float gust = 0.65 + 0.35 * sin(time * 0.41 + p.x * 0.004);
  vec2 wind = m.b * WIND * gust * vec2(
    sin(time * 1.6 + p.x * 0.031 + p.y * 0.017) + 0.45 * sin(time * 2.9 + p.x * 0.11 - p.y * 0.08),
    0.35 * sin(time * 2.2 + p.x * 0.05 + p.y * 0.03));
  // Waves: long low ones, smaller toward the horizon.
  float far = clamp((p.y - WAVE_TOP) / WAVE_SPAN, 0.25, 1.0);
  vec2 waves = m.g * WAVE * far * vec2(0.5 * sin(time * 0.8 + p.y * 0.21),
    sin(time * 1.15 + p.x * 0.035 + p.y * 0.16) + 0.4 * sin(time * 1.9 - p.x * 0.07 + p.y * 0.3));
  // Floating: boats bob, clouds and mist drift to and fro.
  vec2 drift = f.b * vec2(FLOAT_X * sin(time * FLOAT_SPEED * 0.8 + p.y * 0.012), FLOAT_Y * sin(time * FLOAT_SPEED + p.x * 0.021));
  vec2 q = p - wind - waves - drift;
  // Water: read upstream by a growing offset, two cycles half a turn apart, blended.
  vec2 way = (f.rg * 2.0 - 1.0) * m.r * TRAVEL;
  float a = fract(time / CYCLE), b = fract(time / CYCLE + 0.5);
  vec3 one = texture2D(plate, (q - way * a) / size).rgb;
  vec3 two = texture2D(plate, (q - way * b) / size).rgb;
  vec3 colour = mix(one, two, abs(a - 0.5) * 2.0);
  // Light ripples crossing the water, running downstream (faster water, more of them).
  vec2 dir = f.rg * 2.0 - 1.0;
  float band = pow(0.5 + 0.5 * sin(dot(p, dir) * RIPPLE_K - time * RIPPLE_SPEED * RIPPLE_K), 4.0);
  colour = mix(colour, vec3(1.0), m.r * RIPPLE_LIGHT * band);
  gl_FragColor = vec4(colour, 1.0);
}`;
}

// The defaults with a place's own parts laid over them (one level deep).
function tuned(tune = {}) {
  return Object.fromEntries(Object.entries(LIVING_DEFAULTS).map(([key, base]) =>
    [key, typeof base === "object" ? { ...base, ...(tune[key] ?? {}) } : (tune[key] ?? base)]));
}

const loadImage = (src) => new Promise((ok, no) => {
  const image = new Image();
  image.onload = () => ok(image);
  image.onerror = () => no(new Error(`${src} did not load`));
  image.src = src;
});

export function compile(gl, type, source) {   // also world-water.js's
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader did not compile");
  return shader;
}

function texture(gl, unit, image, data) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  // The maps are numbers, not colours: no colour management on them.
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, data ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
}

// canvas: where the living plate is drawn (laid over the still one). plate: the loaded plate image.
// maps: { motion, flow } (URLs). tune: the place's own movement (see LIVING_DEFAULTS).
// onLost(): the GPU dropped the canvas; the page shows the still plate again.
// Gives { size(width, height), draw(seconds) }, or null with reduced motion or without WebGL.
export async function createLivingPlate({ canvas, plate, reduced, maps, tune, onLost }) {
  if (reduced) return null;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const [motion, flow] = await Promise.all([loadImage(maps.motion), loadImage(maps.flow)]);
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment(tuned(tune))));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "shader did not link");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  texture(gl, 0, plate, false);
  texture(gl, 1, motion, true);
  texture(gl, 2, flow, true);
  ["plate", "motion", "flow"].forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(program, name), unit));
  gl.uniform2f(gl.getUniformLocation(program, "size"), plate.naturalWidth, plate.naturalHeight);
  const time = gl.getUniformLocation(program, "time");
  let lost = false;
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    onLost?.();
  });
  return {
    // The canvas's drawing size in device px (CSS lays it over the still plate).
    size(width, height) {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(seconds) {
      if (lost) return;
      gl.uniform1f(time, seconds % 3600);   // kept small so the sines stay precise
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };
}
