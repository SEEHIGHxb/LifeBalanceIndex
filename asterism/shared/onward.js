// The way onward (AGREEMENT.md section 92; owner, 2026-12-23: "at the end of the questionnaire ... introduce that there
// is a world and a map that they can play with, and we have to make a clear button that will lead them to the other
// aspect as well"). Once a place's chat is finished and its star looked at, a card at the foot of the scene says so,
// with three ways on: the next place's questions, the map, or staying to look around. It covers nothing it need not:
// the place stays alive and clickable behind it. Once per place in a visit.
import { PLACES } from "./places.js";
import { progressOf, fadeTo } from "./map.js";

export const ONWARD_WORDS = ["{place} is done.", "Now, where to?", "Next: {place}", "Open the map", "Look around here",
  "There is a whole world here: eight places, each with its own keeper and things to touch."];
const SEEN = "asterism-onward";   // sessionStorage: the places whose card has been shown

const seen = () => { try { return JSON.parse(sessionStorage.getItem(SEEN)) ?? []; } catch { return []; } };
const remember = (id) => { try { sessionStorage.setItem(SEEN, JSON.stringify([...seen(), id])); } catch { /* shown again next time */ } };

// The next place still to be asked: the first after this one in the app's order, round to the start.
export function nextPlace(here) {
  const at = PLACES.findIndex((p) => p.id === here);
  return [...PLACES.slice(at + 1), ...PLACES.slice(0, at)].find((p) => p.area && p.page && !progressOf(p).done) ?? null;
}
// A place's page with its keeper already asking (region-page.js reads talk).
export function askingAt(place, lang) {
  const url = new URL(place.page, import.meta.url);
  url.searchParams.set("lang", lang);
  url.searchParams.set("talk", "1");
  return url.href;
}

// here: this page's place; face: the keeper's portrait; openMap(); onStay(): the card is put away.
// Gives { offer(): shows the card if there is reason to, isOpen, close }.
export function createOnward({ t, lang, here, face, reduced, openMap, onStay = () => {} }) {
  const place = PLACES.find((p) => p.id === here);
  let card = null;
  function close() {
    if (!card) return;
    card.remove();
    card = null;
    onStay();
  }
  function offer() {
    if (card || !place || seen().includes(here) || !progressOf(place)?.done) return false;
    const next = nextPlace(here);
    if (!next) return false;   // all eight are lit: the sky says the ending
    remember(here);
    card = Object.assign(document.createElement("section"), { className: "onward" });
    card.setAttribute("aria-labelledby", "onward-title");
    card.innerHTML = `<img class="onward-face" alt="" src="${face}"><div class="route-panel"><h2 id="onward-title" tabindex="-1"></h2><p></p>
      <div class="onward-ways"><button type="button" class="lumi-button" data-way="next"></button><button type="button" class="lumi-button" data-way="map"></button>
      <button type="button" class="lumi-button is-quiet" data-way="stay"></button></div></div>`;
    card.querySelector("h2").textContent = place.area ? t("{place} is done.", { place: t(place.name) }) : t("Now, where to?");
    card.querySelector("p").textContent = t(ONWARD_WORDS[5]);
    const way = (name) => card.querySelector(`[data-way="${name}"]`);
    way("next").textContent = t("Next: {place}", { place: t(next.name) });
    way("map").textContent = t("Open the map");
    way("stay").textContent = t("Look around here");
    way("next").addEventListener("click", () => fadeTo(askingAt(next, lang), reduced, t(next.name)));
    way("map").addEventListener("click", () => { close(); openMap(); });
    way("stay").addEventListener("click", close);
    card.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } });
    document.body.append(card);
    card.querySelector("h2").focus({ preventScroll: true });
    return true;
  }
  return { offer, close, isOpen: () => Boolean(card) };
}
