// A world's floor (region-world.js): its areas painted in frame px, read back for each point of the ground,
// and the 3D ground three.js draws in the kit's tiles. Moved out of region-world.js when the Market was
// built from brief 45's kit (round 56); the Highlands' floor is the same as before.
//
// The areas share one mask texture: red the main ground (the Highlands' meadow, the Market's paving), green
// the path (the Market's harbour walk), blue the water (the lake, the sea), alpha the Highlands' hill outline,
// or the Market's fountain pool. world.floorTiles says which kit tile each takes (by default the Highlands'
// own names: turf, path, lake, earth).
//
// The Market's sea (world.sea): "painted" (its default) lays the kit's far view on the ground, so the sea is
// the one Codex painted round the plate, its gold path where the painting has it, wobbling a little where it
// lies; "tiles" (?sea=tiles) lays brief 45's open-sea tile and its sunlit twin, blended by the painting's gold
// path as measured (kit.json light), fading into the far view with distance. Neither is tinted: all of it
// is painted. Its pools (world.pool, round 57): "painted" lays the painting's own water there (world.plate,
// read where the still camera sees the point, wobbling a little less than the sea, so the rims and the
// fountain's foot never smear into it), ?pool=tiles brief 45's pool tile. The Crossroads' violet bands
// (world.bands, round 61): brief 48's band tile laid along straight lines on the paving (bandsOf); and
// world.tileTurn (degrees): the tiles laid turned, their rows along the painted slab rows (seen from above, turned
// from the frame's across toward the camera). world.shade: the painting's own shade on its ground, measured
// (kit.json shade, tools/region-shade.py), laid over the tiles where the painting paints it. The Still
// Water's ground (world.ground, round 65): "painted" lays the painting's own raked gravel on the main ground
// (read where the still camera sees the point, never wobbling; its shadows are painted in it, so no shade
// is laid over it), ?ground=tiles the kit's raked tile.
import * as THREE from "../vendor/three.module.js";
import { hillGeometry } from "./world-ground.js";

export const MASK = { x: -100, y: 0, w: 1872, h: 1010 };   // the floor masks' area, painting px (a margin round the frame)
// px each floor area fades over at its edge. The lake's is crisp (round 54): the painting's water meets the
// grass in a clean line, and a wide fade read as a pale band of grass seen through water.
const SOFT = { turf: 6, path: 2, lake: 1.5, hill: 2, pool: 1.5 };
// The lake's painted ripples (brief 44's tile) wobble a little where they lie: m each way, the wobble's
// wave length (m) and the seconds one takes (world.wobble, if set, instead).
export const WOBBLE = { reach: 0.035, length: 2.4, period: 3.2 };
// The level ground's plane (m): how wide, and from how near to how far it reaches (world.plane, if set).
const PLANE = { width: 80, near: 5, far: 125 };
const TILE_NAMES = { turf: "turf", path: "path", lake: "lake", earth: "earth" };

// What the masks hold at a painting px: { turf, path, lake, hill } (hill: the alpha channel, which is the
// Market's pool as well), each 0 to 1; null outside them.
export function maskAt(data, x, row) {
  const mx = Math.round(x - MASK.x), my = Math.round(row - MASK.y);
  if (mx < 0 || my < 0 || mx >= MASK.w || my >= MASK.h) return null;
  const i = (my * MASK.w + mx) * 4;
  return { turf: data[i] / 255, path: data[i + 1] / 255, lake: data[i + 2] / 255, hill: data[i + 3] / 255,
    pool: data[i + 3] / 255 };
}

// One channel of the floor masks: the area's polygon (or polygons), white on black, softened at its edge;
// all black where a world has no such area (the Commons has no path or water).
function maskChannel(points, soft) {
  if (!points) return new Uint8ClampedArray(MASK.w * MASK.h * 4);
  const canvas = document.createElement("canvas");
  canvas.width = MASK.w;
  canvas.height = MASK.h;
  const g = canvas.getContext("2d");
  g.filter = `blur(${soft}px)`;
  g.fillStyle = "#fff";
  for (const polygon of Array.isArray(points[0][0]) ? points : [points]) {
    g.beginPath();
    polygon.forEach(([x, y], i) => (i ? g.lineTo(x - MASK.x, y - MASK.y) : g.moveTo(x - MASK.x, y - MASK.y)));
    g.closePath();
    g.fill();
  }
  return g.getImageData(0, 0, MASK.w, MASK.h).data;
}

// The masks as one texture: red the main ground, green the path, blue the water, alpha the hill's outline
// (its top line and its foot on the meadow) or the pool (row 0 at the painting's top). Gives the texture and
// its data (the scatter and the ripples read it).
export function floorMasks(floor, hill) {
  const [turf, path, lake] = ["turf", "path", "lake"].map((name) => maskChannel(floor[name], SOFT[name]));
  const outline = hill ? maskChannel([...hill.top, ...[...hill.foot].reverse()], SOFT.hill)
    : floor.pool ? maskChannel(floor.pool, SOFT.pool) : null;
  const data = new Uint8Array(MASK.w * MASK.h * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = turf[i];
    data[i + 1] = path[i];
    data[i + 2] = lake[i];
    data[i + 3] = outline ? outline[i] : 255;
  }
  const texture = new THREE.DataTexture(data, MASK.w, MASK.h);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return { texture, data };
}

const FLOOR_VERTEX = `
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}`;
// Each point of the ground finds where the painting has it (the still camera's view, so the areas stay put
// on the ground as the camera moves), reads the masks there and blends the tiles: path over water over pool
// over the main ground. On the hill (hill 1) the outline mask says where it is; its tops are turf (or path),
// its steep faces earth. A soft sun from the upper right, front, shades the ground by its slope; level ground
// keeps the tiles' colour. The grass blends from its sunlit tile to its shaded twin as the painting's light
// on it says (brief 44, round 54: light, the share of shade at each painting px, measured by
// tools/highlands-kit4-cut.py; both tiles are painted, so nothing is tinted), and the water's painted ripples
// wobble a little where they lie. The Market's (round 56): the pool (POOL), and the sea as painted round the
// plate (SEA_PAINTED: the far view, read where the still camera sees the wobbled point) or brief 45's tiles
// (SEA_SUN: the open sea and its sunlit twin blended by the gold path measured by tools/market-kit-cut.py),
// and the ground fading out far away (FADE: m from, m to) into the far view.
const FLOOR_FRAGMENT = `
uniform sampler2D turf, shade, light, path, lake, earth, mask;
#ifdef POOL
uniform sampler2D pool;
uniform vec2 poolFlow;
uniform float poolTile;
#endif
#ifdef SEA_PAINTED
uniform sampler2D far;
#endif
#ifdef SHIMMER
uniform vec3 shimmer;   // px each way, its wave a row (2 pi / rows), its pace against the wobble's
#endif
#ifdef POOL_PAINTED
uniform sampler2D plate;
#endif
#if defined(TURF_PAINTED) || defined(PATH_PAINTED)
uniform sampler2D groundPlate;
#endif
#ifdef POOL_PAINTED
const float POOL_SWAY = 0.2;
#endif
#ifdef SEA_SUN
uniform sampler2D sun, glow;
#endif
#ifdef FADE
uniform vec2 fade;
#endif
#ifdef TURN
uniform vec2 turn;
#endif
#ifdef SHADE
uniform sampler2D shadeMap;
#endif
#ifdef BANDS
const float BAND_EDGE = 0.385;   // the painted band's half height in the band tile, with its outer lines' rim
const float BAND_KERB = 1.3;     // the light stone kerb along each side, as painted: out to this many half heights
const vec3 KERB = vec3(0.76, 0.75, 0.78);
uniform sampler2D band;
uniform vec4 bandLine[BANDS];
uniform vec3 bandSize[BANDS];
#endif
uniform vec3 lit;
uniform vec3 wobble;
uniform vec4 tile;
uniform vec4 lens;
uniform vec4 maskBox;
uniform vec2 flow;
uniform float hill;
varying vec3 vWorld;
varying vec3 vNormal;
const vec3 SUN = vec3(0.4804, 0.8006, 0.3603);
void main() {
  float depth = -vWorld.z;
  vec2 painted = vec2(lens.x + lens.z * vWorld.x / depth, lens.y + lens.z * (lens.w - vWorld.y) / depth);
  vec4 m = texture2D(mask, (painted - maskBox.xy) / maskBox.zw);
  vec3 n = normalize(vNormal);
  float face = 1.0 - smoothstep(0.35, 0.75, n.y);
  vec2 ground = vWorld.xz, front = vec2(vWorld.x, -vWorld.y);
  float onPath, onLake, onTurf, cover;
  float onPool = 0.0;
  if (hill > 0.5) {
    onPath = m.g * (1.0 - face);
    onLake = 0.0;
    onTurf = 1.0 - onPath;
    cover = m.a;
  } else {
    onPath = m.g;
    onLake = m.b * (1.0 - onPath);
    onTurf = m.r * (1.0 - onPath) * (1.0 - m.b);
    #ifdef POOL
    onPool = m.a * (1.0 - onPath) * (1.0 - m.b);
    onTurf *= 1.0 - m.a;
    #endif
    cover = onPath + onLake + onTurf + onPool;
  }
  float share = lit.x > 0.5 ? texture2D(light, painted / lit.yz).r : 0.0;
  #ifdef TURN
  vec2 laid = vec2(dot(ground, turn), dot(ground, vec2(-turn.y, turn.x)));
  #else
  vec2 laid = ground;
  #endif
  #ifdef TURF_PAINTED
  vec3 sward = texture2D(groundPlate, painted / lit.yz).rgb;
  #else
  vec3 sward = mix(texture2D(turf, laid / tile.x).rgb, texture2D(shade, laid / tile.x).rgb, share);
  #endif
  vec3 grass = mix(sward, texture2D(earth, front / tile.w).rgb, face);
  vec2 sway = wobble.x * vec2(sin(ground.y * wobble.y + wobble.z), sin(ground.x * wobble.y * 0.8 + wobble.z * 1.3));
  #if defined(SEA_PAINTED)
  vec2 moved = ground + sway;
  vec2 seen = vec2(lens.x + lens.z * moved.x / -moved.y, lens.y + lens.z * lens.w / -moved.y);
  #ifdef SHIMMER
  // The same few px on every row, near or far (the wobble, in m, is under a px out on a far lake): its rows slide
  // side to side, so what the water reflects breaks into wavering strands.
  float beat = wobble.z * shimmer.z;
  seen.x += shimmer.x * sin(painted.y * shimmer.y + beat) * (0.6 + 0.4 * sin(painted.y * shimmer.y * 0.31 + painted.x * 0.01 - beat * 0.7));
  #endif
  #ifdef SEA_GROUND
  vec3 water = texture2D(groundPlate, seen / lit.yz).rgb;   // the painting's own sea, with what it reflects
  #else
  vec3 water = texture2D(far, seen / lit.yz).rgb;
  #endif
  #elif defined(SEA_SUN)
  vec2 at = (ground + flow + sway) / tile.z;
  vec3 water = mix(texture2D(lake, at).rgb, texture2D(sun, at).rgb, texture2D(glow, painted / lit.yz).r);
  #else
  vec3 water = texture2D(lake, (ground + flow + sway) / tile.z).rgb;
  #endif
  #ifdef PATH_PAINTED
  vec3 paved = texture2D(groundPlate, painted / lit.yz).rgb;
  #else
  vec3 paved = texture2D(path, laid / tile.y).rgb;
  #endif
  vec3 colour = grass * onTurf + paved * onPath + water * onLake;
  #ifdef POOL
  #ifdef POOL_PAINTED
  vec2 still = ground + sway * POOL_SWAY;
  colour += texture2D(plate, vec2(lens.x + lens.z * still.x / -still.y, lens.y + lens.z * lens.w / -still.y) / lit.yz).rgb * onPool;
  #else
  colour += texture2D(pool, (ground + poolFlow + sway) / poolTile).rgb * onPool;
  #endif
  #endif
  colour /= max(onPath + onLake + onTurf + onPool, 1e-4);
  #ifdef SHADE
  // The painting's own shade on its ground (tools/region-shade.py), where the painting paints it: a share of
  // full light per colour, painted (so in display values; squared out of them here, near enough).
  vec3 shaded = texture2D(shadeMap, painted / lit.yz).rgb;
  #endif
  #ifdef BANDS
  // The bands' kerbs first, then the bands over them, so where two meet in a corner neither's kerb crosses
  // the other's diamonds.
  float bandOn = onTurf / max(onPath + onLake + onTurf + onPool, 1e-4);   // the bands lie on the paving
  for (int pass = 0; pass < 2; pass++) {
    for (int i = 0; i < BANDS; i++) {
      vec2 d = ground - bandLine[i].xy, u = bandLine[i].zw;
      float along = dot(d, u), across = d.y * u.x - d.x * u.y, edge = BAND_EDGE * bandSize[i].y;
      float ends = smoothstep(0.0, 0.04, along) * (1.0 - smoothstep(bandSize[i].x - 0.04, bandSize[i].x, along));
      if (pass == 0) {
        float kerb = (1.0 - smoothstep(edge * BAND_KERB, edge * BAND_KERB + 0.01, abs(across))) * ends;
        colour = mix(colour, KERB, kerb * bandOn * 0.8);
      } else {
        float on = (1.0 - smoothstep(edge * 0.94, edge, abs(across))) * ends;
        vec3 tiled = texture2D(band, vec2(along / bandSize[i].z, 0.5 + across / bandSize[i].y)).rgb;
        colour = mix(colour, tiled, on * bandOn);
      }
    }
  }
  #endif
  #ifdef SHADE
  colour *= pow(shaded, vec3(2.2));
  #endif
  colour *= 0.78 + 0.275 * max(dot(n, SUN), 0.0);
  float alpha = clamp(cover, 0.0, 1.0);
  #ifdef FADE
  alpha *= 1.0 - smoothstep(fade.x, fade.y, depth);
  #endif
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(colour, alpha);
  #include <colorspace_fragment>
}`;

async function loadTile(loader, url) {
  const texture = await loader.loadAsync(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

// An image read in painting px with row 0 at the top (kit.json `light`, or the far view): colour if it is a
// picture, else data.
async function loadPainted(loader, url, colour = false) {
  const texture = await loader.loadAsync(url);
  texture.flipY = false;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  if (colour) texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// How the sea is laid (world.sea): ?sea=tiles or ?sea=painted on the page's address picks one.
function seaOf(world, kit) {
  if (!world.sea) return null;
  const asked = new URLSearchParams(location.search).get("sea");
  const look = asked === "tiles" || asked === "painted" ? asked : world.sea;
  return look === "tiles" && kit.light?.tile && kit.tiles[kit.light.tile] ? "tiles" : "painted";
}

// And its pools (world.pool): ?pool=tiles or ?pool=painted.
function poolOf(world) {
  const asked = new URLSearchParams(location.search).get("pool");
  const look = asked === "tiles" || asked === "painted" ? asked : world.pool;
  return look === "painted" && world.plate ? "painted" : "tiles";
}

// And its main ground (world.ground): ?ground=tiles or ?ground=painted. Painted, it reads world.groundPlate
// (the painting with its standing things filled in, tools/ground-plate.py) if it has one, else world.plate.
export function groundOf(world) {
  if (!world.ground) return "tiles";
  const asked = new URLSearchParams(location.search).get("ground");
  const look = asked === "tiles" || asked === "painted" ? asked : world.ground;
  return look === "painted" && (world.groundPlate || world.plate) ? "painted" : "tiles";
}

// And its path (world.path, quality round 1: the Market's quay): ?path=tiles or ?path=painted, from the same
// ground plate. With ?ground=tiles it goes back to its tile too, so one switch shows the kit's whole floor.
function pathOf(world) {
  if (!world.path || groundOf(world) !== "painted") return "tiles";
  const asked = new URLSearchParams(location.search).get("path");
  return (asked === "tiles" || asked === "painted" ? asked : world.path) === "painted" ? "painted" : "tiles";
}

// The level ground under a painting px (x, row): [m across, m forward] (z is negative, ahead).
function groundAt([x, row], { f, horizon, cx, eye }) {
  const gz = (f * eye) / (row - horizon);
  return [((x - cx) * gz) / f, -gz];
}

// The bands laid in the paving (world.bands, round 61, the Crossroads' violet diamonds): each a straight band
// on the ground between two painting px, `width` metres wide as painted (outer line to outer line, measured
// on the painting's paving rectified to a top view). The band tile's painted band is BAND_SHARE of its height
// (the rest its margins of paving) and it repeats along the band every BAND_ASPECT heights. Gives the shader's
// lines (from: x, z; along: x, z) and sizes (length, tile height, tile length), metres.
const BAND_SHARE = 0.746, BAND_ASPECT = 3;
function bandsOf(world) {
  const lines = [], sizes = [];
  for (const { from, to, width } of world.bands) {
    const [a, b] = [groundAt(from, world.lens), groundAt(to, world.lens)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]), tile = width / BAND_SHARE;
    lines.push(new THREE.Vector4(a[0], a[1], (b[0] - a[0]) / length, (b[1] - a[1]) / length));
    sizes.push(new THREE.Vector3(length, tile, tile * BAND_ASPECT));
  }
  return { lines, sizes };
}

// The ground: the level ground (a plane wide and deep enough for every floor area, with the drift's margin)
// and the raised hill (world-ground.js), drawn after it, in one shader. With brief 44 in the kit, the grass
// has its shaded twin and the painting's light to blend them by; with brief 45's, the pool and the sea.
// Gives { meshes, flow, wobble, period, poolFlow, sea, pool, ground } (the vectors update() moves; sea, pool
// and ground: how they are laid).
export async function buildFloor(world, base, masks, kit, frame) {
  const loader = new THREE.TextureLoader();
  const names = { ...TILE_NAMES, ...world.floorTiles };
  const tileUrl = (role) => new URL(kit.tiles[names[role]].file, base).href;
  const [turf, path, lake, earth] = await Promise.all(["turf", "path", "lake", "earth"].map((n) => loadTile(loader, tileUrl(n))));
  const lighting = kit.tiles["turf-shade"] && kit.light;
  const [shade, light] = lighting ? await Promise.all([loadTile(loader, new URL(kit.tiles["turf-shade"].file, base).href),
    loadPainted(loader, new URL(kit.light.file, base).href)]) : [turf, turf];
  const { f, horizon, cx, eye } = world.lens;
  const wobble = { ...WOBBLE, ...world.wobble };
  const uniforms = { turf: { value: turf }, shade: { value: shade }, light: { value: light }, path: { value: path },
    lake: { value: lake }, earth: { value: earth }, mask: { value: masks },
    lit: { value: new THREE.Vector3(lighting ? 1 : 0, frame[0], frame[1]) },
    wobble: { value: new THREE.Vector3(wobble.reach, (2 * Math.PI) / wobble.length, 0) },
    tile: { value: new THREE.Vector4(world.tiles.turf, world.tiles.path, world.tiles.lake, world.tiles.earth) },
    lens: { value: new THREE.Vector4(cx, horizon, f, eye) }, maskBox: { value: new THREE.Vector4(MASK.x, MASK.y, MASK.w, MASK.h) },
    flow: { value: new THREE.Vector2() }, hill: { value: 0 } };
  const defines = {};
  const pool = world.floor.pool ? poolOf(world) : null;
  if (pool) {
    defines.POOL = 1;
    Object.assign(uniforms, { pool: { value: await loadTile(loader, tileUrl("pool")) }, poolFlow: { value: new THREE.Vector2() },
      poolTile: { value: world.tiles.pool } });
  }
  const ground = groundOf(world), paths = pathOf(world);
  if (pool === "painted") {
    defines.POOL_PAINTED = 1;
    uniforms.plate = { value: await loadPainted(loader, new URL(world.plate, base).href, true) };
  }
  if (ground === "painted") {
    defines.TURF_PAINTED = 1;
    if (paths === "painted") defines.PATH_PAINTED = 1;
    const url = new URL(world.groundPlate ?? world.plate, base).href;
    uniforms.groundPlate = world.groundPlate || !uniforms.plate ? { value: await loadPainted(loader, url, true) } : uniforms.plate;
  }
  const sea = seaOf(world, kit);
  if (sea === "painted") {
    if (world.seaFrom === "ground" && ground === "painted") defines.SEA_GROUND = 1;   // its boats' reflections and all (round 2)
    defines.SEA_PAINTED = 1;
    uniforms.far = { value: await loadPainted(loader, new URL(kit.far.file, base).href, true) };
    if (world.shimmer) {   // { px, rows, period }: the even shimmer (fragment's SHIMMER), its period in seconds
      defines.SHIMMER = 1;
      const { px, rows, period } = world.shimmer;
      uniforms.shimmer = { value: new THREE.Vector3(px, (2 * Math.PI) / rows, wobble.period / period) };
    }
  } else if (sea === "tiles") {
    defines.SEA_SUN = 1;
    const [sun, glow] = await Promise.all([loadTile(loader, new URL(kit.tiles[kit.light.tile].file, base).href),
      loadPainted(loader, new URL(kit.light.file, base).href)]);
    Object.assign(uniforms, { sun: { value: sun }, glow: { value: glow } });
  }
  if (world.bands?.length && kit.tiles[world.bandTile ?? "band"] && ground !== "painted") {   // painted ground has its own
    defines.BANDS = world.bands.length;
    const { lines, sizes } = bandsOf(world);
    Object.assign(uniforms, { band: { value: await loadTile(loader, new URL(kit.tiles[world.bandTile ?? "band"].file, base).href) },
      bandLine: { value: lines }, bandSize: { value: sizes } });
  }
  if (world.shade && kit.shade && ground !== "painted") {
    defines.SHADE = 1;
    uniforms.shadeMap = { value: await loadPainted(loader, new URL(kit.shade.file, base).href) };
  }
  if (world.tileTurn) {
    defines.TURN = 1;
    const turn = (world.tileTurn * Math.PI) / 180;
    uniforms.turn = { value: new THREE.Vector2(Math.cos(turn), Math.sin(turn)) };
  }
  const plane = { ...PLANE, ...world.plane };
  if (plane.fade) {
    defines.FADE = 1;
    uniforms.fade = { value: new THREE.Vector2(...plane.fade) };
  }
  const material = (isHill) => new THREE.ShaderMaterial({ uniforms: { ...uniforms, hill: { value: isHill ? 1 : 0 } }, defines,
    vertexShader: FLOOR_VERTEX, fragmentShader: FLOOR_FRAGMENT, transparent: true, depthWrite: false });
  const geometry = new THREE.PlaneGeometry(plane.width, plane.far - plane.near);
  geometry.rotateX(-Math.PI / 2);
  const meadow = new THREE.Mesh(geometry, material(false));
  meadow.position.set(0, 0, -(plane.near + plane.far) / 2);
  const meshes = [meadow];
  if (world.hill) {
    const hill = new THREE.Mesh(hillGeometry(world.hill, world.lens), material(true));
    hill.renderOrder = 1;
    meshes.push(hill);
  }
  return { meshes, flow: uniforms.flow.value, wobble: uniforms.wobble.value, period: wobble.period,
    poolFlow: uniforms.poolFlow?.value ?? null, sea, pool, ground };
}
