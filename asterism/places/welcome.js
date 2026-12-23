// Mock-up A3, the app's welcome (AGREEMENT.md section 6 step 4, round 43, 2026-12-02): the Star Dial's
// world, alive behind the words (round 2 of the quality review; a still painting before, kept if the world cannot be
// built), with Lumi at her place, and two doors. "Begin the journey" fades
// into the Star Dial's scene (place.html?place=star-dial), where Lumi asks the opening questions; "The direct
// way" goes to the app's own pages (in the mock-up the direct-route card only says where each would go). The
// words are the app's approved welcome (life-balance-index/views/welcome-content.js, Draft 06), EN and TH.
import { t, lang, setLang, missingThai } from "../words/i18n.js";
import { prefersReducedMotion } from "../shared/motion.js";
import { openDirectRoute } from "../shared/direct-route.js";
import { fadeTo, arriveFromMap, progressOf } from "../shared/map.js";
import { PLACES } from "../shared/places.js";
import { REGIONS } from "./regions.js";
import { frameView, moveScene } from "../shared/frame-fit.js";
import { createMotionButton, MOTION_WORDS } from "../shared/motion-button.js";
import { createWorld } from "./region-world.js";
import { createDial } from "./star-dial.js";
import { createSunCast, poolUnder } from "./sun-cast.js";

const DIAL = REGIONS["star-dial"];
const [FW, FH] = DIAL.frame;
const SCENE = new URL("../place.html?place=star-dial", import.meta.url);
const POSE = new URL(`./puppets/${DIAL.wave}/poses/wave/`, import.meta.url);
const WORDS = {
  brand: "Asterism",
  title: "Asterism: Life Balance Index",
  eyebrow: "A small journey through your everyday life",
  headline: ["Your life.", "A wider view."],
  description: "Explore eight parts of your life. Notice what supports you, what needs care, and where a small change could begin.",
  begin: "Begin the journey",
  direct: "The direct way",
  note: "No account needed. Go at your own pace."
};
// A returning visitor (quality round 1: they saw the first visit's words with their progress kept): the begin
// door continues, and the note says how far they are. places: the eight with a star (not the opening chat).
function returning() {
  const kept = PLACES.map((place) => ({ place, p: progressOf(place) })).filter(({ p }) => p);
  if (!kept.some(({ p }) => p.answered || p.done)) return null;
  const places = kept.filter(({ place }) => place.area), done = places.filter(({ p }) => p.done).length;
  return { done, total: places.length };
}
const reduced = prefersReducedMotion();
const $ = (id) => document.getElementById(id);

// --- Words and the language switch (A2's: ?lang=, else the last choice) -----------------------
// Thai has no spaces between words, so a line may only break between its phrases (at its spaces, ๆ kept
// with the word before it), as in the chat box (shared/lumi-chat/chat.js).
function phrased(el, text) {
  if (lang !== "th") {
    el.textContent = text;
    return;
  }
  el.replaceChildren(...text.split(/ (?!ๆ)/).flatMap((phrase, i) =>
    [...(i ? [" "] : []), Object.assign(document.createElement("span"), { className: "lumi-phrase", textContent: phrase })]));
}
function writeWords() {
  document.title = t(WORDS.title);
  $("brand").textContent = t(WORDS.brand);
  phrased($("eyebrow"), t(WORDS.eyebrow));
  $("headline").replaceChildren(...WORDS.headline.map((line) => Object.assign(document.createElement("span"), { textContent: t(line) })));
  phrased($("description"), t(WORDS.description));
  const back = returning();
  $("begin").textContent = t(back ? "Continue the journey" : WORDS.begin);
  $("direct").textContent = t(WORDS.direct);
  phrased($("note"), !back ? t(WORDS.note)
    : back.done === back.total ? t("All eight places done. Come back to them any time.")
    : back.done ? t("{n} of {m} places done. Pick up where you left off.", { n: back.done, m: back.total })
    : t("Pick up where you left off."));
  const button = $("lang");
  button.textContent = lang === "th" ? "EN" : "ไทย";
  button.lang = lang === "th" ? "en" : "th";
  button.setAttribute("aria-label", lang === "th" ? t("Switch to English") : "Switch to Thai");
}
writeWords();
const arrived = arriveFromMap(reduced, t(WORDS.brand));
$("lang").addEventListener("click", () => setLang(lang === "th" ? "en" : "th"));

// What moves behind the words can be paused, as in every place (WCAG 2.2.2); with reduced motion nothing does.
const motion = createMotionButton({ t });
if (!reduced) $("lang").before(motion.el);
const moving = () => !reduced && !motion.paused();

// --- The two doors ------------------------------------------------------------------------------
let leaving = false;
$("begin").addEventListener("click", () => {
  if (leaving) return;
  leaving = true;
  const url = new URL(SCENE);
  url.searchParams.set("lang", lang);
  fadeTo(url.href, reduced, t(DIAL.place));
});
$("direct").addEventListener("click", () => openDirectRoute(t));

// --- The painting: it covers the window, centred, as on the Star Dial's own page (shared/frame-fit.js) --
const STILL = () => [0, 0];
let world = null;
// The box covers the bottom here, so a short wide window gives way at the top instead: the dial and the rabbit
// stay clear of it (quality round 2).
const TOP_SHARE = 0.85;
const view = () => ({ ...frameView([FW, FH], TOP_SHARE), shift: world?.shift ?? STILL, sun: world?.sun, lens: world?.lens });
const place = (el, left, top, width, height) => Object.assign(el.style, {
  left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });

let notes = null, life = null, cast = null;   // cast: Lumi's long shadow, as in the place itself
// The dial's pointer, and the stars already lit (quality round 3: a returning visitor's progress looked lost here).
const dial = createDial({ frame: DIAL.frame, ...DIAL.dial, pieces: new URL(DIAL.dial.pieces, import.meta.url) });
function layout() {
  const v = view();
  moveScene(v);
  place($("standin"), v.x, 0, FW * v.s, FH * v.s);
  place($("world"), v.x, 0, FW * v.s, FH * v.s);
  world?.size(v);
  draw(v);
}
// The animals and Lumi where they are now, drifting with the world.
function draw(v) {
  life?.update(v);
  if (world) dial.drift(v);
  if (!notes) return;
  const { foot: [fx, fy], height } = DIAL.standin;
  const k = height / (notes.foot[1] - notes.top);   // pose px to painting px
  const [sx, sy] = v.shift(fy, fx);
  const left = v.x + (fx + sx - notes.foot[0] * k) * v.s, top = (fy + sy - notes.foot[1] * k) * v.s;
  const width = notes.size[0] * k * v.s, tall = notes.size[1] * k * v.s;
  place($("keeper"), left, top, width, tall);
  cast?.put({ src: $("keeper").src, left, top, width, height: tall, foot: [notes.foot[0] * k * v.s, notes.foot[1] * k * v.s], scale: v.s,
    origin: [v.x + sx * v.s, sy * v.s], flat: (fy - v.lens.horizon) / v.lens.f });
  const shadow = poolUnder(height, v);
  place($("keeper-shadow"), v.x + (fx + sx - shadow[0]) * v.s, (fy + sy - shadow[1]) * v.s, 2 * shadow[0] * v.s, 2 * shadow[1] * v.s);
}
addEventListener("resize", layout);

const loadImage = (src) => new Promise((ok, no) => {
  const image = new Image();
  image.onload = () => ok(image);
  image.onerror = () => no(new Error(`${src} did not load`));
  image.src = src;
});
async function loadPlate() {
  const src = new URL(DIAL.plate, import.meta.url).href;
  await loadImage(src);
  $("standin").style.backgroundImage = `url("${src}")`;
}
async function loadLumi() {
  const response = await fetch(new URL("pose.json", POSE));
  if (!response.ok) throw new Error(`Lumi's pose notes did not load (${response.status})`);
  const pose = await response.json();
  const src = new URL(pose.frames[0], POSE).href;
  await loadImage(src);
  $("keeper").src = src;
  notes = pose;
}
// The Star Dial's world (region-world.js), as on its own page: the stars, the clouds and what the doors show move.
async function loadWorld() {
  if (!DIAL.world) return;
  const built = await createWorld({ layer: $("life"), canvas: $("world"), url: new URL(DIAL.world, import.meta.url).href, frame: DIAL.frame,
    reduced, moving });
  await loadImage(built.backdrop);
  world = built;
  $("standin").style.backgroundImage = `url("${world.backdrop}")`;
  for (const id of ["keeper-shadow", "keeper"]) {   // among the cut-outs, at the row Lumi stands on
    $(id).style.zIndex = String(DIAL.standin.foot[1] - (id === "keeper" ? 0 : 1));
    $("life").append($(id));
  }
  if (world.sun) cast = createSunCast($("life"), world.sun);
  const glows = document.querySelector(".dial-glows");
  glows.style.zIndex = String(DIAL.dial.z);
  $("life").append(glows);
  $("world").hidden = false;
}
// The animals' small idle ways; they answer no click here.
async function loadLife() {
  const { createReactions } = await import(new URL(DIAL.life, import.meta.url).href);
  life = await createReactions({ layer: $("life"), reduced, clock: () => performance.now() / 1000, motion: moving });
}

function frame(now) {
  const v = view();
  world.update(now / 1000, v);
  draw(v);
  requestAnimationFrame(frame);
}

// The doors and words work even if the painting cannot load: the page falls back to its plain colours.
const ready = Promise.allSettled([loadPlate().then(loadWorld), loadLumi(), loadLife()]).then((results) => {
  results.filter((r) => r.status === "rejected").forEach((r) => console.warn("The welcome's painting could not load in full:", r.reason));
  layout();
  if (world && !reduced) requestAnimationFrame(frame);
  arrived();
  return results.map((r) => r.status);
});

// Test hooks for the smoke test (tools/smoke.cjs regions).
window.welcome = {
  ready,
  lang,
  missingThai,
  translateAll: () => [WORDS.brand, WORDS.eyebrow, ...WORDS.headline, WORDS.description, WORDS.begin, WORDS.direct, WORDS.note, ...MOTION_WORDS].forEach((w) => t(w)),
  world: () => world?.report() ?? null
};
