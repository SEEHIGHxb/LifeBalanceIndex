// The world map (AGREEMENT.md section 2): opened any time from the Map button; a click on a place takes
// you there with a soft fade, in any order. It also shows the save-and-come-back path (section 1): each
// place says Done, how many of its questions are answered, Not started, or Coming later (not built yet).
// The map is a painting (map-paintings.js); each place is a button over its painted box, with
// its name below it. Used by both region pages.
import { PLACES } from "./places.js";
import { paintingFor } from "./map-paintings.js";
import { characterForChat } from "./stars/characters.js";
import { patternSvg } from "./stars/patterns.js";
import { savedChat } from "./progress.js";
import { keeperChat } from "./lumi-chat/keeper-chat.js";

const ART = new URL("../places/map/", import.meta.url);
const FADE_MS = 450;           // the soft fade out of one place and into the next
const TRAVEL = "asterism-travel";   // sessionStorage: the name of the place gone to, for the next page's veil
const PRELOAD_MS = 120;        // a place pointed at this long on the map starts loading (places/place-preload.js)

// The questions a chat asks this visitor: another chat's saved answers can drop a borrowed group (the
// Lookout's), and a question that does not apply (a session's length with no days) is not counted.
const fromSaved = (chat, id) => savedChat(chat)?.answers?.[id];
function questionsIn(chat, answers) {
  const get = (id) => answers[id];
  return keeperChat(chat, { from: fromSaved }).steps
    .filter((s) => s.type === "question" && !(typeof s.when === "function" && !s.when(get))).length;
}

// A place's progress from its saved chat: { answered, total, done }, or null for a place with no chat yet.
export function progressOf(place) {
  if (!place.chat) return null;
  const saved = savedChat(place.chat);
  const total = questionsIn(place.chat, saved?.answers ?? {});
  return { answered: Math.min(Object.keys(saved?.answers ?? {}).length, total), total, done: Boolean(saved?.done) };
}

// What the map says under a place's name. key: done | half | new | later.
function stateOf(place, here, t) {
  if (!place.page) return { key: "later", text: t("Coming later") };
  const p = progressOf(place);
  const progress = p.done ? t("Done") : p.answered ? t("{n} of {m} answered", { n: p.answered, m: p.total }) : t("Not started");
  const key = p.done ? "done" : p.answered ? "half" : "new";
  return { key, text: place.id === here ? `${t("You are here")} · ${progress}` : progress };
}

// The paper veil between two places, with the name of the place it leads to and three dots while that loads.
function veil(name) {
  const el = Object.assign(document.createElement("div"), { className: "map-veil" });
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<p class="map-veil-name"></p><p class="map-veil-dots"><i></i><i></i><i></i></p>`;
  el.firstChild.textContent = name;
  document.body.append(el);
  return el;
}

// Back and Forward can show a page just as it was left: under its closed veil, its map open, its stars out of
// date (quality round 3: a blank page only a reload cleared). It starts afresh, still under the veil.
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  document.querySelectorAll(".map-veil-name").forEach((el) => { el.textContent = ""; });
  location.reload();
});

// Call first thing on a page: it starts under the veil its own HTML drew (#arrival: from the first paint, so
// nothing half-built shows), named after the place. The function it gives lifts the veil once the page is ready,
// softly, or at once with reduced motion.
export function arriveFromMap(reduced, name = "") {
  try { sessionStorage.removeItem(TRAVEL); } catch { /* no session storage: the name comes now */ }
  const el = document.getElementById("arrival");
  if (!el) return () => {};
  el.querySelector(".map-veil-name").textContent = name;
  return () => {
    if (reduced) return el.remove();
    requestAnimationFrame(() => {
      el.classList.remove("is-up");
      setTimeout(() => el.remove(), FADE_MS + 100);
    });
  };
}

// Goes to another page with the soft fade: a veil comes up here, and the next page lifts it
// (arriveFromMap). The map's places use it, and so does the welcome's "Begin the journey". name: the place's,
// translated.
export function fadeTo(href, reduced, name = "") {
  try { sessionStorage.setItem(TRAVEL, name); } catch { /* the next page names itself */ }
  if (reduced) {
    location.href = href;
    return;
  }
  const el = veil(name);
  requestAnimationFrame(() => el.classList.add("is-up"));
  setTimeout(() => { location.href = href; }, FADE_MS);
}

function build(t) {
  const card = document.createElement("div");
  card.className = "route-card map-card";
  card.hidden = true;
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-labelledby", "map-title");
  card.innerHTML = `
    <div class="route-panel map-panel">
      <div class="map-head"><h2 id="map-title"></h2><p></p></div>
      <div class="map-frame"><div class="map-art"></div><nav class="map-places"></nav></div>
      <button type="button" class="route-close"></button>
    </div>`;
  card.querySelector("h2").textContent = t("Map");
  card.querySelector(".map-head p").textContent = t("Pick a place to go there.");
  card.querySelector(".route-close").textContent = t("Close · Esc");
  const nav = card.querySelector(".map-places");
  nav.setAttribute("aria-label", t("Places on the map"));
  const painting = paintingFor();
  card.dataset.painting = painting.id;
  card.querySelector(".map-art").append(Object.assign(document.createElement("img"), { src: new URL(painting.file, ART).href, alt: "" }));
  const [W, H] = painting.size;
  const pct = (v, of) => `${(100 * v) / of}%`;
  for (const place of PLACES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "map-place";
    button.dataset.place = place.id;
    const [x0, y0, x1, y1] = painting.boxes[place.id];
    Object.assign(button.style, { left: pct(x0, W), top: pct(y0, H), width: pct(x1 - x0, W), height: pct(y1 - y0, H) });
    const mark = Object.assign(document.createElement("span"), { className: "map-mark" });
    mark.innerHTML = `<span class="map-dot"></span><span class="map-tag"><span class="map-name"></span><span class="map-area"></span><span class="map-state"></span></span>`;
    mark.querySelector(".map-name").textContent = t(place.name);
    mark.querySelector(".map-area").textContent = place.area ? t(place.area) : "";
    button.append(mark);
    nav.append(button);
  }
  document.body.append(card);
  return card;
}

// A place's name tag hangs below its box; near the frame's edges it would be cut off (a bottom row's
// progress is what the map is for), so each mark is nudged back inside, EDGE px clear of the frame.
const EDGE = 6;
function fitMarks(card) {
  const frame = card.querySelector(".map-frame").getBoundingClientRect();
  for (const mark of card.querySelectorAll(".map-mark")) {
    mark.style.removeProperty("--lift");
    mark.style.removeProperty("--shift");
    const box = mark.getBoundingClientRect();
    const lift = Math.max(0, box.bottom - (frame.bottom - EDGE));
    const shift = Math.max(0, frame.left + EDGE - box.left) - Math.max(0, box.right - (frame.right - EDGE));
    if (lift) mark.style.setProperty("--lift", `${Math.ceil(lift)}px`);
    if (shift) mark.style.setProperty("--shift", `${Math.round(shift)}px`);
  }
}

// t: the page's translator. here: this page's place id. lang: "en" or "th" (kept when travelling).
// Puts a Map button first in #hud-buttons. Gives { open, close, isOpen, states }.
export function createMap({ t, here, lang, reduced }) {
  const button = Object.assign(document.createElement("button"), { type: "button", id: "map-button", textContent: t("Map") });
  document.getElementById("hud-buttons").prepend(button);
  let card = null, opener = null, leaving = false;

  const states = () => PLACES.map((place) => ({ id: place.id, ...stateOf(place, here, t), open: Boolean(place.page) }));
  function refresh() {
    for (const s of states()) {
      const el = card.querySelector(`[data-place="${s.id}"]`);
      const place = PLACES.find((p) => p.id === s.id);
      el.querySelector(".map-state").textContent = s.text;
      el.className = `map-place is-${s.key}${s.id === here ? " is-here" : ""}`;
      if (s.id === here) el.setAttribute("aria-current", "location");
      else el.removeAttribute("aria-current");
      el.setAttribute("aria-disabled", String(!s.open));
      // A finished place shows your star pattern in place of its dot (AGREEMENT.md section 15).
      const star = characterForChat(place.chat);
      const dot = el.querySelector(".map-dot");
      dot.classList.toggle("is-star", Boolean(star));
      dot.innerHTML = star ? patternSvg(star.pattern) : "";
      const yours = star ? t("Your star: {name}", { name: t(star.name) }) : null;
      el.setAttribute("aria-label", [t(place.name), place.area ? t(place.area) : null, s.text, yours].filter(Boolean).join(", "));
    }
  }
  function close() {
    if (!card || card.hidden) return;
    card.hidden = true;
    (opener ?? button).focus();
  }
  function travel(place) {
    if (leaving) return;
    leaving = true;
    const url = new URL(place.page, import.meta.url);
    url.searchParams.set("lang", lang);
    const map = new URLSearchParams(location.search).get("map");
    if (map) url.searchParams.set("map", map);      // a map being compared stays on
    fadeTo(url.href, reduced, t(place.name));
  }
  // A place pointed at, or reached with Tab, starts loading before it is chosen.
  let pointing = null;
  function pointedAt(e) {
    clearTimeout(pointing);
    const id = e.target.closest?.(".map-place")?.dataset.place;
    if (!id || id === here) return;
    pointing = setTimeout(() => import("../places/place-preload.js").then(({ preloadPlace }) => preloadPlace(id))
      .catch((error) => console.warn("The place loads when it opens:", error)), PRELOAD_MS);
  }
  function open() {
    if (!card) {
      card = build(t);
      card.addEventListener("click", (e) => {
        if (e.target === card) return close();
        const el = e.target.closest(".map-place");
        if (!el) return;
        const place = PLACES.find((p) => p.id === el.dataset.place);
        if (place.id === here) close();
        else if (place.page) travel(place);
      });
      card.addEventListener("pointerover", pointedAt);
      card.addEventListener("focusin", pointedAt);
      card.querySelector(".route-close").addEventListener("click", close);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
        if (e.key !== "Tab") return;
        const stops = [...card.querySelectorAll("button")];
        const at = stops.indexOf(document.activeElement);
        if (e.shiftKey ? at <= 0 : at === stops.length - 1) { e.preventDefault(); stops[e.shiftKey ? stops.length - 1 : 0].focus(); }
      });
    }
    opener = document.activeElement;
    refresh();
    card.hidden = false;
    fitMarks(card);
    card.querySelector(`[data-place="${here}"]`).focus();
  }
  addEventListener("resize", () => { if (card && !card.hidden) fitMarks(card); });
  button.addEventListener("click", open);
  return { open, close, isOpen: () => Boolean(card && !card.hidden), states };
}
