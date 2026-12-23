// A place's sign card (the page's #sign-card): what the place is, and the direct way. Shared by the
// Still Water (garden-places.js) and the Market (market-region.js).
import { openDirectRoute } from "../shared/direct-route.js";

// Dialog cards keep Tab inside themselves (as A2's holdFocus).
export function holdFocus(card) {
  card.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const stops = [...card.querySelectorAll("button")].filter((b) => !b.hidden);
    const first = stops[0], last = stops.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

// region: { label, place, story } in English (words/islands.js words them; their Thai is there too).
// Returns open(opener): shows the card, and Esc or Close puts focus back on the opener.
export function createSignCard(t, region) {
  const card = document.getElementById("sign-card");
  const directOpen = () => Boolean(document.querySelector(".route-card:not(.place-card):not([hidden])"));
  let from = null;
  const close = () => {
    card.hidden = true;
    from?.focus();
  };
  card.querySelector(".route-close").addEventListener("click", close);
  card.querySelector("[data-act=direct]").addEventListener("click", () => openDirectRoute(t));
  holdFocus(card);
  // Escape closes it, also when focus has wandered out of it (a click on the scene).
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented || directOpen() || card.hidden) return;
    e.preventDefault();
    close();
  });
  return (opener) => {
    card.querySelector(".island-kicker").textContent = t(region.label);
    card.querySelector("h2").textContent = t(region.place);
    card.querySelector(".island-blurb").textContent = t(region.story);
    from = opener;
    card.hidden = false;
    card.querySelector("button").focus();
  };
}
