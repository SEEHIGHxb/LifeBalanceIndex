// Mock-up A3, the regions (2026-11-28): one page for all of them, place.html?place=<id>, built like the
// Market's first page (market-region.js) so each region is only data (regions.js); since round 33
// (2026-12-01) the Market and the Still Water live here too. The keeper asks the app's full
// question set for the area and ends on the app's recap (shared/lumi-chat/keeper-chat.js); every answer
// is saved as it is given; the star glass opens the night sky, where the keeper names your star.
// Until brief 21's painting comes, the region stands on a stand-in (regions.js says what that is).
import { t, lang, translateScript, translatePage, setLang, missingThai } from "../words/i18n.js";
import { prefersReducedMotion } from "../shared/motion.js";
import { layoutLabels } from "../words/labels.js";
import { createLumiChat } from "../shared/lumi-chat/chat.js";
import { keeperChat, recapFor } from "../shared/lumi-chat/keeper-chat.js";
import { savedChat, saveChat, answersKept, canCorrect, settleAnswers } from "../shared/progress.js";
import { createSignCard } from "./sign-card.js";
import { createMap, arriveFromMap, progressOf } from "../shared/map.js";
import { PLACES, answersPage } from "../shared/places.js";
import { createNightSky, starStrings } from "../shared/stars/sky-star.js";
import { createOnward, ONWARD_WORDS } from "../shared/onward.js";
import { createStarGlass, GLASS_WORDS } from "../shared/stars/star-glass.js";
import { createDial } from "./star-dial.js";
import { characterForChat } from "../shared/stars/characters.js";
import { REGIONS, portraitsOf } from "./regions.js";
import { createLivingPlate } from "./living-plate.js";
import { createWalker } from "./keeper-walk.js";
import { createWorld } from "./region-world.js";
import { createMotionButton, MOTION_WORDS } from "../shared/motion-button.js";
import { createSunCast, poolUnder } from "./sun-cast.js";
import { frameView, moveScene } from "../shared/frame-fit.js";

const MIN_SPOT = 44;   // px: the smallest click spot, across and up (WCAG 2.5.5)
const TAG_LIFT = 8;    // px between a spot and its name tag
const GLASS_TAG_ASIDE = 150;   // painting px the star glass's tag may step sideways for the keeper
const KEEPER_TAG_REACH = 44;   // px the keeper's tag may rise or sink for an animal; farther, it would name something else
const KEEPER_TAG_ASIDE = 80;   // px it may step sideways instead
const STANDIN_WORDS = ["A stand-in until its painting comes. Click a thing, or Tab to it and press Enter.",
  "Places in this region", "{place}: a stand-in until its painting comes. {name} is waiting to talk.",
  "Click a thing, or Tab to it and press Enter."];   // on a chosen painting (quality round 1: no "Mock-up A3 ·")

// ?place=<id> picks the region (the map links each one); an unknown one shows the load-error card.
const placeId = new URLSearchParams(location.search).get("place");
const REGION = Object.hasOwn(REGIONS, placeId ?? "") ? REGIONS[placeId] : null;
if (!REGION) {
  window.showLoadError?.(new Error(`No region "${placeId}"`));
  throw new Error(`No region "${placeId}"`);
}
const CHAT_ID = REGION.chat;
const [FW, FH] = REGION.frame;

// --- Language (A2's EN/TH switch: ?lang=, else the last choice) ------------------------------
translatePage();
const langButton = document.getElementById("lang");
langButton.textContent = lang === "th" ? "EN" : "ไทย";
langButton.lang = lang === "th" ? "en" : "th";
langButton.setAttribute("aria-label", lang === "th" ? t("Switch to English") : "Switch to Thai");
langButton.addEventListener("click", () => setLang(lang === "th" ? "en" : "th"));
document.title = `${t(REGION.place)} · Asterism`;
document.getElementById("place-name").textContent = t(REGION.place);
if (REGION.titleWidth) document.getElementById("title").style.maxWidth = REGION.titleWidth;   // clear of what the painting has there
document.getElementById("intro").textContent = REGION.plate ? t(REGION.place)
  : t(STANDIN_WORDS[2], { place: t(REGION.place), name: t(REGION.keeper) });
if (REGION.plate) document.querySelector("#title small").textContent = t(STANDIN_WORDS[3]);
document.getElementById("places").setAttribute("aria-label", t(STANDIN_WORDS[1]));
document.documentElement.style.setProperty("--region-grass", REGION.grass);
document.documentElement.style.setProperty("--region-sky", REGION.sky);

const reduced = prefersReducedMotion();
const arrived = arriveFromMap(reduced, t(REGION.place));
const map = createMap({ t, here: placeId, lang, reduced });
const standin = document.getElementById("standin");
const keeperImg = document.getElementById("keeper");
// The keeper's figure: the approved chibi front cut out (puppets/<chat>/standin), or for Lumi and Nim their
// painted wave (puppets/<name>/poses/wave, brief 15), standing in its first frame.
const STANDIN_URL = new URL(REGION.wave ? `./puppets/${REGION.wave}/poses/wave/` : `./puppets/${CHAT_ID}/`, import.meta.url);
const GREET_GAP = 10;   // seconds before a keeper with a wave waves again when pointed at

const loadImage = (src) => new Promise((ok, no) => {
  const image = new Image();
  image.onload = () => ok(image);
  image.onerror = () => no(new Error(`${src} did not load`));
  image.src = src;
});
const held = [];   // the keeper's loaded drawings, kept so the browser holds them ready to show
async function loadStandin() {
  const response = await fetch(new URL(REGION.wave ? "pose.json" : "standin.json", STANDIN_URL));
  if (!response.ok) throw new Error(`${REGION.keeper}'s stand-in notes did not load (${response.status})`);
  const notes = await response.json();
  const frames = (REGION.wave ? notes.frames : ["standin.webp"]).map((file) => new URL(file, STANDIN_URL).href);
  held.push(...await Promise.all(frames.map(loadImage)));
  const [act, walks] = await Promise.all([REGION.wave && REGION.act ? loadAct() : null,
    REGION.wave && REGION.roam && !reduced ? loadWalks() : null]);
  return { notes, src: frames[0], frames, act, walks };
}
// One of the keeper's painted poses (puppets/<name>/poses/<pose>/): its notes and its frames, loaded.
async function loadPose(pose) {
  const at = new URL(`./puppets/${REGION.wave}/poses/${pose}/`, import.meta.url);
  const response = await fetch(new URL("pose.json", at));
  if (!response.ok) throw new Error(`${pose}: status ${response.status}`);
  const notes = await response.json();
  const frames = notes.frames.map((file) => new URL(file, at).href);
  held.push(...await Promise.all(frames.map(loadImage)));
  return { notes, frames };
}
// The keeper's activity (brief 38): its frames, lined up on the wave's standing frame by tools/pose-cut.py.
// It is extra: if it cannot load, the keeper only stands and waves.
async function loadAct() {
  try {
    return await loadPose("act");
  } catch (error) {
    console.warn(`${REGION.keeper} only stands and waves:`, error);
    return null;
  }
}
// The keeper's walks (brief 39): side-on (facing right; left is mirrored), toward and away, each lined up on
// its own standing drawing. They are extra too: if they cannot load, the keeper stays on their spot.
async function loadWalks() {
  try {
    const [side, front, back, uses] = await Promise.all([...["side", "front", "back"].map(loadPose), loadUses()]);
    return { side, front, back, uses };
  } catch (error) {
    console.warn(`${REGION.keeper} stays on their spot:`, error);
    return null;
  }
}

// The keeper using each thing they walk to (brief 40): its drawings (puppets/<name>/poses/use-<thing>/, lined
// up on the view's standing drawing by tools/pose-cut.py), by the thing's id. Extra too: a thing whose
// drawings cannot load is only visited; a thing with `use: false` has none (Kao's jog is the walk).
async function loadUses() {
  const things = (REGION.roam?.things ?? []).filter((th) => th.use !== false);
  const loaded = await Promise.all(things.map((th) => loadPose(`use-${th.id}`).catch((error) => {
    console.warn(`${REGION.keeper} only visits the ${th.id}:`, error);
    return null;
  })));
  return Object.fromEntries(things.map((th, i) => [th.id, loaded[i]]).filter(([, drawn]) => drawn));
}

// A region rebuilt from its kit (REGION.world, region-world.js; round 50): a 3D floor with every thing a
// cut-out standing on it, and a slight camera drift. ?world=off shows the approved painting instead.
const WORLD_URL = REGION.world && new URLSearchParams(location.search).get("world") !== "off"
  ? new URL(REGION.world, import.meta.url).href : null;
let world = null;

// --- The frame: it covers the window, centred (shared/frame-fit.js); everything else is in frame px -
// shift(row, x): with the world's drift, how far (painting px) a thing standing at that row and column has
// moved now (on a world's raised hill, by the hill's depth there).
const STILL = () => [0, 0];
const view = () => ({ ...frameView([FW, FH], REGION.topShare), shift: world?.shift ?? STILL, sun: world?.sun, lens: world?.lens });   // topShare: of what does not fit, how much is cut at the top
// A box on screen, moved with the drift by the row it stands on (its bottom).
function screenRect([l, t, r, b], v) {
  const [sx, sy] = v.shift(b, (l + r) / 2);
  [l, t, r, b] = [l + sx, t + sy, r + sx, b + sy];
  const rect = { left: v.x + l * v.s, top: t * v.s, right: v.x + r * v.s, bottom: b * v.s };
  const gx = Math.max(0, MIN_SPOT - (rect.right - rect.left)) / 2, gy = Math.max(0, MIN_SPOT - (rect.bottom - rect.top)) / 2;
  return { left: rect.left - gx, right: rect.right + gx, top: rect.top - gy, bottom: rect.bottom + gy };
}
// A spot's rect kept inside the window (its layer is moved down by the view's y): the painting fills wide and
// tall windows by cropping (quality round 1), so a thing at the frame's edge keeps its spot and focus ring
// wholly on screen. zBottom: its own bottom still, so nearer spots stay on top.
function onScreen(r, v) {
  const y = Number(v.y.toFixed(3));   // as moveScene moves the layer
  return { left: Math.max(r.left, 0), right: Math.min(r.right, innerWidth), top: Math.max(r.top, 0.01 - y),
    bottom: Math.min(r.bottom, innerHeight - y - 0.01), zBottom: r.bottom };
}
const place = (el, left, top, width, height) => Object.assign(el.style, {
  left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });

// The painting moving (REGION.living, round 46): drawn over the still plate while it runs.
const livingCanvas = document.getElementById("living");
let living = null;
// The world's floor (REGION.world), over the far view and under the cut-outs; and the star glass, which
// stands among the cut-outs there (moved into #life), drifting with the row it stands on.
const worldCanvas = Object.assign(document.createElement("canvas"), { id: "world", hidden: true });
worldCanvas.setAttribute("aria-hidden", "true");
livingCanvas.after(worldCanvas);
let glassArt = null, glassShadow = null;
let keeperCast = null, glassCast = null;   // their long shadows, where the world has a low sun (sun-cast.js)
// The star glass's tripod stands in a soft pool, as the keeper does (quality round 1: it had none): as wide as
// its legs spread, as deep as a ground circle at its row looks (the camera is level).
const GLASS_POOL = { wide: 0.55, deep: 0.5 };
function placeGlass(v) {
  if (world) glass.drift?.(v);   // the Star Dial's glows and pointer, on its drifting dial
  if (!world || !glassArt) return;
  const [l, , r, row] = glass.box(), [sx, sy] = v.shift(row, (l + r) / 2);
  glassArt.style.translate = `${sx * v.s}px ${sy * v.s}px`;
  glassArt.style.zIndex = String(Math.round(row));
  if (!glassShadow) return;
  const { f, horizon } = world.lens, flat = Math.max(0.12, (row - horizon) / f);
  if (glassCast) {
    const at = glassArt.style, [width, height] = [parseFloat(at.width), parseFloat(at.height)];
    glassCast.put({ src: glassArt.querySelector("img").src, left: parseFloat(at.left) + sx * v.s, top: parseFloat(at.top) + sy * v.s,
      width, height, foot: [(parseFloat(at.getPropertyValue("--foot-x")) / 100) * width, height], flat, scale: v.s, origin: [v.x + sx * v.s, sy * v.s] });
  }
  const hw = GLASS_POOL.wide * (r - l), hh = hw * GLASS_POOL.deep * flat;
  place(glassShadow, v.x + ((l + r) / 2 + sx - hw) * v.s, (row + sy - hh) * v.s, 2 * hw * v.s, 2 * hh * v.s);
  glassShadow.style.zIndex = String(Math.round(row) - 1);
}

const left = new Map();   // what a use left behind, by thing (leaveBehind below)
let figure = null, keeperBox = [0, 0, 0, 0], walker = null;
// The pose on show: its notes (the wave's, the activity's or a walk's: each its own canvas), the notes that
// set its scale (a walk is lined up on its own standing drawing, the activity on the wave's), and its facing.
let shown = { notes: null, scale: null, mirror: false };
// Where the keeper stands, and how tall (painting px): their spot, or wherever their walk has them now.
const onSpot = { foot: REGION.standin.foot, height: REGION.standin.height };
const keeperAt = () => walker?.me ?? onSpot;
// The keeper's picture, its foot where they stand, at the standing figure's size there: an activity's canvas
// can be taller or wider than the wave's (an arm stretched up), but its figure is the same size. Facing
// left, a side walk is the right-facing drawing mirrored round its foot.
function placeKeeper(v, notes, scale, mirror) {
  const { foot: [x, y], height } = keeperAt();
  const [sx, sy] = v.shift(y, x), fx = x + sx, fy = y + sy;
  const k = height / (scale.foot[1] - scale.top);   // pose px to frame px
  const ax = mirror ? notes.size[0] - notes.foot[0] : notes.foot[0];
  place(keeperImg, v.x + (fx - ax * k) * v.s, (fy - notes.foot[1] * k) * v.s, notes.size[0] * k * v.s, notes.size[1] * k * v.s);
  keeperImg.style.transform = mirror ? "scaleX(-1)" : "";
  keeperCast?.put({ src: keeperImg.src, left: v.x + (fx - ax * k) * v.s, top: (fy - notes.foot[1] * k) * v.s, width: notes.size[0] * k * v.s,
    height: notes.size[1] * k * v.s, foot: [ax * k * v.s, notes.foot[1] * k * v.s], mirror, scale: v.s, origin: [v.x + sx * v.s, sy * v.s],
    flat: Math.max(0.12, (y - world.lens.horizon) / world.lens.f) });
}
// The next drawing takes its size and place only once it is ready (Codex's review, B1): until then the last
// one keeps its own, or it would show stretched into the next one's box.
let next = null;
keeperImg.decoding = "sync";
keeperImg.addEventListener("load", settlePose);
function settlePose() {
  if (!next || !keeperImg.complete) return;
  shown = next;
  next = null;
  placeKeeper(view(), shown.notes, shown.scale, shown.mirror);
}
function showPose(notes, src, scale = figure.notes, mirror = false) {
  next = { notes, scale, mirror };
  if (keeperImg.src !== src) keeperImg.src = src;
  settlePose();
}
// The keeper, their shadow and their click box (and so their name tag), where they stand now. In front of
// the star glass's foot they are drawn over it (z 7 against its 6); the covers they are behind show over them.
const keeperShadow = document.getElementById("keeper-shadow");
function placeFigure(v) {
  const { notes } = figure, { foot: [fx, fy], height } = keeperAt();
  const k = height / (notes.foot[1] - notes.top);
  placeKeeper(v, shown.notes ?? notes, shown.scale ?? notes, shown.mirror);
  const shadow = poolUnder(height, v), [sx, sy] = v.shift(fy, fx);
  place(keeperShadow, v.x + (fx + sx - shadow[0]) * v.s, (fy + sy - shadow[1]) * v.s, 2 * shadow[0] * v.s, 2 * shadow[1] * v.s);
  const half = (notes.size[0] * k) / 3;
  keeperBox = [fx - half, fy - height * figure.reach - 4, fx + half, fy + 4];
  if (world) {   // stacked with the cut-outs by the row they stand on, their shadow just under them
    keeperImg.style.zIndex = String(Math.round(fy));
    keeperShadow.style.zIndex = String(Math.round(fy) - 1);
  } else {
    keeperImg.style.zIndex = keeperShadow.style.zIndex = fy > glass.box()[3] ? "7" : "";
  }
  placeCovers(v, fy);
  placeLeft(v);
}

// The pieces of the painting a walking keeper passes behind (REGION.roam.covers, cut by
// tools/cut-covers.py): each shows over the keeper while their foot is above its base and they overlap it.
const coverLayer = Object.assign(document.createElement("div"), { id: "covers" });
coverLayer.setAttribute("aria-hidden", "true");
keeperImg.after(coverLayer);
let covers = [];
function placeCovers(v, footY) {
  for (const c of covers) {
    const [l, t, r, b] = c.box;
    c.img.hidden = !(footY < c.base && keeperBox[0] < r && keeperBox[2] > l && keeperBox[1] < b && keeperBox[3] > t);
    if (!c.img.hidden) place(c.img, v.x + l * v.s, t * v.s, (r - l) * v.s, (b - t) * v.s);
  }
}
async function loadCovers() {
  if (!REGION.roam?.covers || reduced || WORLD_URL) return [];   // the world's cut-outs stack by depth instead
  const at = new URL(REGION.roam.covers, import.meta.url);
  try {
    const response = await fetch(new URL("covers.json", at));
    if (!response.ok) throw new Error(`status ${response.status}`);
    const notes = await response.json();
    return await Promise.all(Object.entries(notes).map(async ([id, c]) => {
      const img = await loadImage(new URL(c.file, at).href);
      Object.assign(img, { alt: "", hidden: true, draggable: false });
      img.dataset.cover = id;
      coverLayer.append(img);
      return { id, ...c, img };
    }));
  } catch (error) {
    console.warn("The keeper walks without passing behind things:", error);
    return [];
  }
}
function layout() {
  const v = view();
  moveScene(v);
  place(standin, v.x, 0, FW * v.s, FH * v.s);
  place(livingCanvas, v.x, 0, FW * v.s, FH * v.s);
  living?.size(FW * v.s, FH * v.s);
  place(worldCanvas, v.x, 0, FW * v.s, FH * v.s);
  world?.size(v);
  placeGlass(v);
  const [sl, st, sr, sb] = REGION.sign;
  place(document.getElementById("sign-art"), v.x + sl * v.s, st * v.s, (sr - sl) * v.s, (sb - st) * v.s);
  if (figure) placeFigure(v);
}
addEventListener("resize", layout);

// A keeper with a wave (Lumi, Nim) waves when pointed at (hover or Tab), at most once every GREET_GAP
// seconds, as on the Market's first page; never while talking or with reduced motion.
let talking = false, waves = 0, lastGreet = -Infinity, waving = null;
function greet() {
  if (!REGION.wave || reduced || talking || waving || !figure) return;
  const now = performance.now() / 1000;
  if (now - lastGreet < GREET_GAP) return;
  lastGreet = now;
  waves += 1;
  stopAct();   // pointed at, the keeper leaves what they are doing to wave
  stopUse();
  const play = [...figure.notes.play];
  const step = () => {
    const [frame, seconds] = play.shift();
    showPose(figure.notes, figure.frames[frame - 1]);
    waving = play.length ? setTimeout(step, seconds * 1000) : null;
    if (!waving) walker?.again();   // a walking keeper waves where they are, then walks on as they were
  };
  step();
}

// Now and then the keeper does one small thing in their place (round 47, brief 38): Kao stretches, Aun
// sips tea, Pun feeds the doves... The first comes soon after arriving, then one every ACT_EVERY seconds
// (at random within); never while talking or waving, with reduced motion or with motion paused.
const ACT_FIRST = [5, 9], ACT_EVERY = [16, 26], ACT_RETRY = 4;   // seconds
const clock = () => performance.now() / 1000;
const within = ([a, b]) => a + Math.random() * (b - a);
let acting = null, acts = 0, nextAct = Infinity;
function act() {
  if (!figure?.act || reduced || paused || talking || waving || acting || (walker && !walker.isHome())) return false;
  acts += 1;
  const play = [...figure.act.notes.play];
  const step = () => {
    if (!play.length) {
      acting = null;
      showPose(figure.notes, figure.frames[0]);   // it ends on the wave's standing frame
      nextAct = clock() + within(ACT_EVERY);
      return;
    }
    const [frame, seconds] = play.shift();
    showPose(figure.act.notes, figure.act.frames[frame - 1]);
    acting = setTimeout(step, seconds * 1000);
  };
  step();
  return true;
}
// Reaching a thing, the keeper uses it (brief 40): its drawings play once (side-on, mirrored for a thing on
// their left), then they stand facing it until they walk on; the walk waits while it plays. Never while
// talking or waving, or with motion paused; pointed at, talked to or paused, they stop at once.
// A thing may ask for its own order of drawings (thing.play), and may keep what the keeper leaves there
// (thing.leaves: { file, at: its middle, width, row, frame }): shown from that drawing on, away again while
// the keeper starts anew.
let usePlay = null, uses = 0;
async function loadLeft() {   // with the page, so the first is there in time
  if (reduced) return;
  await Promise.all((REGION.roam?.things ?? []).filter((thing) => thing.leaves).map(async ({ id, leaves }) => {
    const img = Object.assign(await loadImage(new URL(leaves.file, import.meta.url).href), { alt: "", draggable: false, className: "left-behind", hidden: true });
    keeperImg.after(img);
    left.set(id, { ...leaves, img });
  }));
}
function leaveBehind(thing, frame) {
  const kept = left.get(thing.id);
  if (kept) kept.img.hidden = frame < kept.frame;
}
function placeLeft(v) {
  for (const { img, at: [x, y], width, row } of left.values()) {
    const [sx, sy] = v.shift(row, x), high = (width * img.naturalHeight) / img.naturalWidth;
    place(img, v.x + (x + sx - width / 2) * v.s, (y + sy - high / 2) * v.s, width * v.s, high * v.s);
    img.style.zIndex = String(row);
  }
}
function useThing(thing) {
  const drawn = figure?.walks?.uses?.[thing.id];
  if (!drawn || reduced || paused || talking || waving || usePlay) return;
  uses += 1;
  const mirror = thing.face === "left", play = [...(thing.play ?? drawn.notes.play)];
  const step = () => {
    if (!play.length) {
      usePlay = null;
      walker?.used();   // their standing drawing, facing the thing (or as it asks)
      return;
    }
    const [frame, seconds] = play.shift();
    showPose(drawn.notes, drawn.frames[frame - 1], drawn.notes, mirror);
    leaveBehind(thing, frame);
    usePlay = setTimeout(step, seconds * 1000);
  };
  step();
}
// Stops a use where it is: the keeper stands again in their present view (talking, they already face you).
function stopUse() {
  if (!usePlay) return;
  clearTimeout(usePlay);
  usePlay = null;
  walker?.again();
}
function stopAct() {
  if (!acting) return;
  clearTimeout(acting);
  acting = null;
  showPose(figure.notes, figure.frames[0]);
  nextAct = clock() + within(ACT_EVERY);
}
function setTalking(on) {
  talking = on;
  if (on) {
    stopAct();
    stopUse();
  }
  document.body.classList.toggle("is-talking", on);   // the title and buttons step aside for the chat
}

// --- The keeper's chat, the sign, the night sky ----------------------------------------------
// Mid-sentence, English drops the capital: "Back to the Highlands".
const placeIn = lang === "en" ? REGION.place.replace(/^The /, "the ") : t(REGION.place);
const fromSaved = (chat, id) => savedChat(chat)?.answers?.[id];
const whole = PLACES.every((p) => !p.area || progressOf(p)?.done);
const script = keeperChat(CHAT_ID, { expressions: portraitsOf(REGION), from: fromSaved, whole });
let quiet = false;   // focus moved back by the page, not the visitor
const chat = createLumiChat({ focusLayout: true, t,
  script: { ...translateScript(script), recap: (answers) => recapFor(CHAT_ID, answers, t) },
  saved: savedChat(CHAT_ID), onSave: (snapshot) => saveChat(CHAT_ID, snapshot), kept: answersKept,
  closeLabel: t("Back to {place}", { place: placeIn }),
  fixAction: { label: t("Change my answers"), show: () => !REGION.dial && (!answersKept() || canCorrect(CHAT_ID)),
    act: () => { location.href = answersPage(CHAT_ID); } },
  // The Star Dial's opening chat has no star of its own: its way onward is the map (quality round 1: it ended
  // with only the direct way and "Back").
  extraAction: REGION.dial
    ? { label: t("Open the map"), show: () => true, act: () => map.open() }
    : { label: t("See your star"), show: () => Boolean(characterForChat(CHAT_ID)), act: () => sky.open() },
  onClose: () => {
    setTalking(false);
    settleAnswers();   // the last chat done: in the app, its answers are handed over as the visitor leaves it
    walker?.talked();
    glassChanged();
    focusQuietly("keeper");
    setTimeout(offerOnward);   // not when "See your star" or the map has opened instead
  } });
// Where Lumi keeps the place, her ending wears that place's outfit (her kind face).
const sky = createNightSky({ t, reduced, here: placeId, backLabel: t("Back to {place}", { place: placeIn }),
  endingFace: REGION.keeper === "Lumi" ? portraitsOf(REGION).kind : undefined, onChange: () => glassChanged(), onClose: () => offerOnward() });
// The way onward, once this place's questions are done (shared/onward.js).
const onward = createOnward({ t, lang, here: placeId, face: new URL(`../assets/${portraitsOf(REGION).kind}`, import.meta.url).href, reduced, openMap: () => map.open(), onStay: () => focusQuietly("keeper") });
function offerOnward() {
  if (!chat.isOpen() && !sky.isOpen() && !map.isOpen()) onward.offer();
}
// The Star Dial has no star glass: its dial opens the sky, and its sockets light as regions finish.
const glass = REGION.dial
  ? createDial({ frame: REGION.frame, ...REGION.dial, pieces: REGION.dial.pieces && new URL(REGION.dial.pieces, import.meta.url) })
  : createStarGlass({ frame: REGION.frame, ...REGION.glass });
const openSign = createSignCard(t, REGION);

let life = null;   // a painted region's reactions (REGION.life), once their sprites load

// Motion: the animals' routines (region-life.js) play unless the device asks for reduced motion or the
// visitor pauses them with the page's button (shared/motion-button.js).
let paused = false;
const motionButton = createMotionButton({ t, onChange(now) {
  paused = now;
  if (living) livingCanvas.hidden = paused;   // at once, not on the next frame
  if (!paused) return;
  stopAct();
  stopUse();
  walker?.freeze();   // a walking keeper stands still where they are
} });
paused = motionButton.paused();
if ((REGION.life || REGION.living) && !reduced) {
  langButton.before(motionButton.el);
}
// A line for screen readers (the same line twice is still read: cleared, then set).
const said = document.getElementById("said");
const say = (line) => {
  said.textContent = "";
  requestAnimationFrame(() => { said.textContent = line; });
};

// --- The click spots: a clear button over each thing, in Tab order, and its name tag above -----
// The keeper's, the sign's and the glass's names always show; a reaction's (hint) on hover or focus.
const SPOTS = [
  { id: "keeper", label: t("Talk to {name}", { name: t(REGION.keeper) }), box: () => keeperBox,
    act: () => { walker?.talk(); setTalking(true); chat.open(); } },   // walking, they stop and talk there
  { id: "signpost", label: t("About {place}", { place: placeIn }), box: () => REGION.sign, tagAt: REGION.signTag, act: (spot) => openSign(spot.el) },
  { id: "star-glass", label: t("Look at the stars"), box: () => glass.box(), tagAt: REGION.dial?.tag ?? REGION.glass?.tag, act: (spot) => sky.open({ opener: spot.el }) },
  ...(REGION.reactions ?? []).map((r) => ({ id: r.id, label: t(r.label), hint: true, box: () => life?.reaction(r.id).box() ?? null,
    // Already playing (the keeper's arrival can start it), it plays on and the visitor still hears its line.
    busy: () => Boolean(life?.reaction(r.id).busy()), act: () => {
      const reaction = life?.reaction(r.id);
      if (reaction && (reaction.react() || reaction.busy())) say(t(r.said));
    } }))
];
const spots = SPOTS.map((spec) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "spot";
  button.dataset.place = spec.id;
  button.append(Object.assign(document.createElement("span"), { className: "sr-only", textContent: spec.label }));
  const tag = Object.assign(document.createElement("span"), { className: `place${spec.hint ? " is-hint" : ""}`, textContent: spec.label });
  tag.setAttribute("aria-hidden", "true");
  const spot = { hint: false, busy: () => false, ...spec, el: button, tag, hovered: false, focused: false };
  const point = (key, on) => {
    spot[key] = on;
    if (on && !quiet && spec.id === "keeper") greet();
  };
  button.addEventListener("click", () => spec.act(spot));
  button.addEventListener("focus", () => point("focused", true));
  button.addEventListener("blur", () => point("focused", false));
  for (const el of [button, tag]) {
    el.addEventListener("pointerenter", () => point("hovered", true));
    el.addEventListener("pointerleave", () => point("hovered", false));
  }
  tag.addEventListener("click", () => { button.focus(); spec.act(spot); });
  return spot;
});
document.getElementById("places").replaceChildren(...spots.map((s) => s.el), ...spots.map((s) => s.tag));
function glassChanged() {
  const fresh = glass.refresh(), spot = spots.find((s) => s.id === "star-glass");
  spot.el.firstChild.textContent = fresh ? `${spot.label}. ${t("A new star is waiting.")}` : spot.label;
  spot.tag.classList.toggle("is-new", fresh);
}
glassChanged();
function focusQuietly(id) {
  quiet = true;
  spots.find((s) => s.id === id)?.el.focus();
  quiet = false;
}

// Each frame: the reactions, the spots over their things (nearer ones on top), then the tags above
// them, clear of the title and buttons. A reaction's tag steps aside while it plays. The keeper is kept
// clear too, walking or resting (a tag there slides above or below them: quality round 1 review saw the
// telescope's tag across Kao's face as he arrived), and the names that always show keep clear of the animals.
const keeperSpot = spots.find((s) => s.id === "keeper").el;
const avoid = [document.getElementById("title"), document.getElementById("hud-buttons"), keeperSpot];
const animalSpots = spots.filter((s) => s.hint).map((s) => s.el);
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const v = view();
  if (world) {
    world.update(now / 1000, v);
    placeGlass(v);
  }
  life?.update(v);
  if (living) {   // paused, the still plate shows
    livingCanvas.hidden = paused;
    if (!paused) living.draw(now / 1000);
  }
  if (figure?.act && !acting && now / 1000 >= nextAct && !act()) nextAct = now / 1000 + ACT_RETRY;
  if (walker && !paused) walker.update(dt, { busy: Boolean(acting || waving || usePlay) });
  if (figure && ((walker && !paused) || world)) placeFigure(v);   // walking, or drifting with the world
  const tags = [];
  for (const spot of spots) {
    const box = spot.box();
    spot.el.hidden = !box;
    spot.tag.hidden = !box || (spot.hint && ((!spot.hovered && !spot.focused) || spot.busy()));
    if (!box) continue;
    const r = onScreen(screenRect(box, v), v);
    Object.assign(spot.el.style, { transform: `translate(${r.left}px, ${r.top}px)`,
      width: `${r.right - r.left}px`, height: `${r.bottom - r.top}px`, zIndex: String(Math.round(r.zBottom)) });
    // A tag sits above its spot's middle, or where its region sets it (tagAt: its foot, in painting px).
    const at = spot.tagAt ? { x: v.x + spot.tagAt[0] * v.s, y: spot.tagAt[1] * v.s } : { x: (r.left + r.right) / 2, y: r.top - TAG_LIFT };
    if (spot.id === "keeper") {   // beside their head where the thing they use is just above it (roam.things tagBy: painting px)
      const by = walker?.state === "at" && REGION.roam.things.find((th) => th.id === walker.target)?.tagBy;
      if (by) Object.assign(at, { x: at.x + by[0] * v.s, y: at.y + by[1] * v.s });
    }
    // an animal's tag keeps off the animal itself; the keeper's stays by their head (labels.js reach)
    if (!spot.tag.hidden) tags.push({ el: spot.tag, ...at, dist: 0, avoid: spot.hint ? [spot.el] : animalSpots, own: spot.hint ? spot.el : null, reach: spot.id === "keeper" ? KEEPER_TAG_REACH : null, aside: spot.id === "star-glass" ? GLASS_TAG_ASIDE * v.s : spot.id === "keeper" ? KEEPER_TAG_ASIDE : 0 });
  }
  layoutLabels(tags, dt, reduced, avoid, v.y);
  requestAnimationFrame(frame);
}

// A region with a chosen painting stands on it (`plate`): its own sign is painted, so the CSS one goes.
async function loadPlate() {
  if (!REGION.plate) return null;
  if (WORLD_URL && await loadWorld()) return null;
  const src = new URL(REGION.plate, import.meta.url).href;
  const image = await loadImage(src);
  standin.style.backgroundImage = `url("${src}")`;
  standin.classList.add("has-plate");
  document.getElementById("sign-art").hidden = true;
  return image;
}

// The region rebuilt from its kit (REGION.world): the far view behind, the floor, the cut-outs in #life with
// the keeper, their shadow and the star glass beside them, so all stack by the row they stand on. If it
// cannot be built (no WebGL), the approved painting shows instead (false).
async function loadWorld() {
  const layer = document.getElementById("life");
  try {
    world = await createWorld({ layer, canvas: worldCanvas, url: WORLD_URL, frame: REGION.frame, reduced,
      moving: () => !paused, steady: () => talking });
  } catch (error) {
    console.warn("The rebuilt world could not load; the painting shows instead:", error);
    world = null;
    return false;
  }
  standin.style.backgroundImage = `url("${world.backdrop}")`;
  standin.classList.add("has-plate");
  document.getElementById("sign-art").hidden = true;
  worldCanvas.hidden = false;
  glassArt = document.querySelector(".star-glass");
  if (glassArt && !REGION.dial) {   // a tripod on the ground (the Star Dial's glass is the dial's pointer)
    glassShadow = Object.assign(document.createElement("div"), { className: "contact-shadow glass-shadow" });
    glassShadow.setAttribute("aria-hidden", "true");
  }
  if (world.sun) {
    keeperCast = createSunCast(layer, world.sun);
    if (glassShadow) glassCast = createSunCast(layer, world.sun);
  }
  layer.append(keeperShadow, keeperImg, ...(glassShadow ? [glassShadow] : []), ...(glassArt ? [glassArt] : []));
  // The Star Dial's glows and pointer stack among the cut-outs at the row REGION.dial.z sets: over the dial,
  // under whoever stands in front of it.
  const dialGlows = document.querySelector(".dial-glows");
  if (dialGlows && REGION.dial?.z) {
    dialGlows.style.zIndex = String(REGION.dial.z);
    layer.append(dialGlows);
  }
  return true;
}

// Its painting moving, from the maps beside the plate (living-motion.png, living-flow.png). It comes after
// the page is up and never stops it: if it cannot run, the still plate stays.
async function loadLiving(plate) {
  if (!plate || !REGION.living || reduced) return;
  const maps = { motion: new URL("living-motion.png", plate.src).href, flow: new URL("living-flow.png", plate.src).href };
  try {
    living = await createLivingPlate({ canvas: livingCanvas, plate, reduced, maps, tune: REGION.living,
      onLost: () => { living = null; livingCanvas.hidden = true; } });
  } catch (error) {
    console.warn("The painting stays still:", error);
    living = null;
  }
  if (!living) return;
  layout();
  living.draw(clock());
  livingCanvas.hidden = paused;
}

// A painted region's reactions (REGION.life): its module, with its sprites loaded (clock: above, by act()).
async function loadLife() {
  if (!REGION.life) return null;
  const { createReactions } = await import(new URL(REGION.life, import.meta.url).href);
  return createReactions({ layer: document.getElementById("life"), reduced, clock, motion: () => !paused });
}

// The keeper's walking (REGION.roam, keeper-walk.js), once their walks and the animals have loaded: never
// with reduced motion (they stay on their spot). Standing facing the visitor is the wave's own drawing; the
// animals' resting places and the sign are kept clear (a keeper never stands behind or in them), unless a
// cover hides the keeper behind it; the star glass, drawn over a keeper behind it, keeps only its feet clear
// (the Star Dial's dial, flat on the floor, all of it, or roam.glassFoot where measured); reaching an
// animal plays its reaction.
const GLASS_FEET = 0.25;   // of the star glass's height, at its foot
// Kept clear at an animal's sides and in front of its resting box, in keeper heights at its feet (round 66):
// a keeper passing just in front crossed its legs (the Star Dial's rabbit) or its lowered head (the Highlands'
// grazing alpaca). An animal a thing's spot is beside (within BESIDE keeper heights: Pun's hand to the
// donkey, Kao's pat for the white alpaca) keeps only its own box, or the room would push that spot off.
const ANIMAL_ROOM = 0.08, BESIDE = 0.3;
// ?floor=old: a place re-measured in round 49 (AGREEMENT.md section 62) walks on its earlier ground
// (roam.before), so the two can be compared side by side.
const OLD_FLOOR = new URLSearchParams(location.search).get("floor") === "old";
function startWalking() {
  const { walks } = figure;
  if (!walks || !REGION.roam || reduced) return null;
  const roam = OLD_FLOOR && REGION.roam.before ? { ...REGION.roam, ...REGION.roam.before } : REGION.roam;
  const covered = new Set(covers.map((c) => c.of));
  const [gl, gt, gr, gb] = glass.box();
  const glassFoot = roam.glassFoot ?? (REGION.dial ? [gl, gt, gr, gb] : [gl, gb - (gb - gt) * GLASS_FEET, gr, gb]);
  const tall = (row) => (REGION.standin.height * (row - roam.horizon)) / (REGION.standin.foot[1] - roam.horizon);
  const beside = ([l, t, r, b], [x, y]) => { const m = BESIDE * tall(y); return x > l - m && x < r + m && y > t && y < b + m; };
  const animals = (life?.rests?.() ?? []).map((box) => {
    if ((roam.things ?? []).some((th) => beside(box, th.at))) return box;
    const [l, t, r, b] = box, room = ANIMAL_ROOM * tall(b);
    return [l - room, t, r + room, b + room];
  });
  const blocks = [...(roam.block ?? []), ...animals, covered.has("sign") ? null : REGION.sign, glassFoot].filter(Boolean);
  return createWalker({ roam, home: REGION.standin.foot, height: REGION.standin.height, width: FW,
    walks: { side: walks.side.notes, front: walks.front.notes, back: walks.back.notes }, blocks: () => blocks,
    pose: ({ view, frame, mirror, walking }) => {   // standing facing the camera, the wave's first frame
      if (view === "front" && frame === 1 && !walking) return showPose(figure.notes, figure.frames[0]);
      const w = walks[view];
      showPose(w.notes, w.frames[frame - 1], w.notes, mirror);
    },
    onArrive: (thing) => {
      const reaction = thing.reaction && !paused ? life?.reaction(thing.reaction) : null;
      if (reaction && !reaction.busy()) reaction.react();
      useThing(thing);
    } });
}

// --- Start: the painting, the keeper's stand-in and the reactions load, then the page lays out ----
settleAnswers();   // a visitor who left on the last recap
const ready = Promise.all([loadStandin(), loadPlate(), loadLife(), loadCovers(), loadLeft()]).then(([loaded, plate, reactions, cut]) => {
  life = reactions;
  covers = cut;
  figure = loaded;
  keeperImg.src = loaded.src;
  // The click box (and so the name tag) reaches as high as the keeper's activity or a use does: Kao's
  // stretch lifts both arms, Lumi waves out through the arch.
  const posed = [figure.act, ...Object.values(figure.walks?.uses ?? {})].filter(Boolean);
  figure.reach = Math.max(1, ...posed.flatMap(({ notes }) => notes.lineup.slice(1).map((l) => (l.reach ?? l.height) / (notes.foot[1] - notes.top))));
  if (figure.act && !reduced) nextAct = clock() + within(ACT_FIRST);
  walker = startWalking();
  layout();
  requestAnimationFrame(frame);
  window.regionStarted = true;   // errors from here on are not load errors (place.html's card)
  return loadLiving(plate);
});
ready.then(arrived, arrived);
// Come straight for the questions (?talk=1: the first page's "Start here", and "Next: ..."): the keeper asks as soon as
// the place stands. Once only: the address forgets it, so a reload shows the place.
ready.then(() => {
  const url = new URL(location.href);
  if (!url.searchParams.has("talk")) return;
  url.searchParams.delete("talk");
  history.replaceState(null, "", url);
  window.region.go("keeper");
}, () => {});
ready.catch((error) => window.showLoadError?.(error));

// Test hooks for the smoke test (tools/smoke.cjs regions).
window.region = {
  ready,
  lang,
  id: placeId,
  chat: CHAT_ID,
  missingThai,
  places: () => spots.map((s) => ({ id: s.id, label: s.label, hint: s.hint, shown: !s.el.hidden })),
  // The painting's fit now: CSS px a painting px (s), its left (x) and top (y) on screen.
  view: () => { const v = view(); return { s: v.s, x: v.x, y: v.y }; },
  reaction: (id) => (life?.reaction(id) ? { busy: life.reaction(id).busy() } : null),
  map: { open: map.open, close: map.close, isOpen: map.isOpen, states: map.states },
  stars: () => sky.state(),
  glass: () => glass.state(),
  openSky: () => sky.open(),
  go(id) {
    const spot = spots.find((s) => s.id === id);
    if (!spot) return false;
    spot.act(spot);
    return true;
  },
  onward: { offer: () => onward.offer(), close: () => onward.close(), isOpen: () => onward.isOpen() },
  dialog: () => chat.isOpen() || sky.isOpen() || Boolean(document.querySelector(".route-card:not([hidden])")),
  keeperWaves: () => waves,
  // The keeper's activity: start it now (false if it may not: talking, waving, paused, reduced motion);
  // whether it is playing, which frame shows, and how many have played.
  act: () => act(),
  acting: () => ({ on: Boolean(acting), src: keeperImg.src.split("/puppets/")[1] ?? null, acts }),
  // The keeper using a thing (brief 40): whether it plays, which drawing shows, how many have played, and
  // the things that have drawings.
  using: () => ({ on: Boolean(usePlay), src: keeperImg.src.split("/puppets/")[1] ?? null, uses,
    things: Object.keys(figure?.walks?.uses ?? {}) }),
  // The keeper's walking (null: they stay on their spot): what they are doing, where (painting px), how
  // tall, which way they face and which drawing shows; walkTo(id) sends them to a thing (or "home") now.
  walker: () => walker && { state: walker.state, target: walker.target, foot: walker.me.foot.map(Math.round),
    height: Math.round(walker.me.height), view: walker.me.view, mirror: walker.me.mirror,
    src: keeperImg.src.split("/puppets/")[1] ?? null, things: (REGION.roam.things ?? []).map((th) => th.id) },
  walkTo: (id) => {   // sent on, they leave a thing they are using
    if (!walker || paused || talking) return false;
    stopUse();
    return walker.goTo(id);
  },
  motion: () => ({ shown: motionButton.el.isConnected, paused, label: motionButton.el.getAttribute("aria-label") }),
  living: () => (world ? world.living() : Boolean(living) && !livingCanvas.hidden),
  // The rebuilt world (null: the painting shows): how many cut-outs, the drift now (painting px at the foot).
  world: () => world && world.report(),
  // Every line and card this page can show, so missing Thai shows up unmet: the full script (with the
  // borrowed and couples-only groups) and both ends of the recap.
  translateAll() {
    const full = keeperChat(CHAT_ID, { expressions: portraitsOf(REGION), from: () => "Coupled" });
    const all = keeperChat(CHAT_ID, { expressions: portraitsOf(REGION) });
    [full, all, keeperChat(CHAT_ID, { expressions: portraitsOf(REGION), whole: true })].forEach((s) => translateScript(s));
    const questions = all.steps.filter((s) => s.type === "question");
    for (const [n, end] of [[3, 0], [0, -1]]) {
      recapFor(CHAT_ID, Object.fromEntries(questions.map((s) => [s.id, { v: s.input ? n : s.options.at(end).v }])), t);
    }
    t("{n} of {m}", { n: 1, m: 6 });
    ["Enter a number.", "Enter a value between {min} and {max}.", "Next", "Not answered"].forEach((s) => t(s));
    [REGION.label, REGION.place, REGION.story, REGION.keeper].forEach((s) => t(s));
    (REGION.reactions ?? []).forEach((r) => [r.label, r.said].forEach((s) => t(s)));
    [...STANDIN_WORDS, ...MOTION_WORDS, ...ONWARD_WORDS, ...starStrings(), ...GLASS_WORDS].forEach((s) => t(s));
  }
};
