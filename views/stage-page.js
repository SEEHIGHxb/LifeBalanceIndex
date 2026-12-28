// views/stage-page.js - what every long page is made of (owner, 2026-12-24: the app in the look of the places): a
// top, with a place's scene beside a panel in its colour; then plain sections on cream; and the call that draws the
// page and sets its scenes going (views/place-scene.js).

import { mountMotion } from "./motion-mount.js";
import { isReduced } from "../motion.js";
import { escapeHtml } from "./helpers.js";
import { colours, heroScene, lakeTop, LAKE_PLACE, placeOf, wakeScenes } from "./place-scene.js";

export const label = (text) => `<h2 class="label">${escapeHtml(text)}</h2>`;

// The top of a page. aspect: the area whose place it stands in; without one it is the Mirror Lake. word is the
// page's name and small what goes under it (plain text); before and body are ready-made markup.
export function topMarkup({ aspect = "", word, small = "", body = "", before = "", cls = "" }) {
  const place = aspect ? placeOf(aspect) : LAKE_PLACE;
  return `
    <section class="page-top${cls ? ` ${cls}` : ""}" style="${colours(place)}">
      ${aspect ? heroScene(place) : lakeTop()}
      <div class="page-top-panel">
        ${before}
        <h2 class="page-top-word">${escapeHtml(word)}${small ? ` <small>${escapeHtml(small)}</small>` : ""}</h2>
        ${body}
      </div>
    </section>`;
}

// A section of a page. label is plain text; inner is ready-made markup.
export const textSection = (labelText, inner, cls = "") => `
    <section class="part-of textsec${cls ? ` ${cls}` : ""}">
      ${label(labelText)}
      <div>${inner}</div>
    </section>`;

// A row that opens in place. title is plain text; inner, lead (before it) and after (at its end) are ready-made markup.
// Rows that share a group open one at a time.
export const foldRow = (title, inner, { id = "", group = "", lead = "", after = "", cls = "" } = {}) => `
    <details class="fold-row${cls ? ` ${cls}` : ""}"${id ? ` id="${id}"` : ""}${group ? ` name="${group}"` : ""}>
      <summary>${lead}<h3>${escapeHtml(title)}</h3>${after}</summary>
      <div class="fold-body">${inner}</div>
    </details>`;

// Draws a page. markup() gives its HTML; calm: the same page drawn again (another language, a changed answer), so
// nothing plays its entrance twice. Returns the page's motion scope, or null when nothing may move.
export function renderStagePage(container, markup, { still = false, calm = false } = {}) {
  container.innerHTML = markup();
  const scope = mountMotion();
  const root = container.querySelector(".stage-page");
  if (!root) return null;
  root.classList.toggle("again", calm);
  wakeScenes(root, scope.signal);
  return still || isReduced() ? null : scope;
}
