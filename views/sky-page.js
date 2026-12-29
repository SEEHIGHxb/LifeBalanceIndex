// views/sky-page.js - the night sky (#/sky): the 28 figures a constellation can be, yours lit in your own eight colours.
//
// The owner, 2026-12-25: a sky to look at, with the other figures on it, without much effort, and nobody's data but the
// reader's own. The picture is asterism/sky/night.js (copied from the mock-ups); this file is its page: which figure is
// yours, the words beside it (constellation.js holds the names) and the buttons that do what dragging and touching do.

import { t, tp } from "../i18n.js";
import { aspectName } from "./news.js";
import { constellationFor, familyOf, familyRegions, strongestFirst, REGION_LETTER } from "../constellation.js";
import { RADAR_KEYS } from "../chart.js";
import { COUNT, indexOf, night, pairAt } from "../asterism/sky/night.js";
import { escapeHtml } from "./helpers.js";
import { mountMotion, writeMotionStyle } from "./motion-mount.js";
import { onAbort } from "./stage.js";
import { LAKE_PLACE, colours, placeOf, still } from "./place-scene.js";

export const LAKE = "./asterism/upright/kit/lake/";
export const FIGURE_ART = "./asterism/sky/figures/";
const WIDE = "(min-width: 901px)";
const nameAt = (i) => familyOf(pairAt(i))[0];

// What the panel says about the figure in front; `i` is null before any is chosen.
export function skyWords(i, mine, left = 0) {
  if (i === null) {
    return { whose: "", title: tp("{n} constellations", { n: COUNT }), line: tp("Your constellation appears once all eight regions have a character. {n} to go.", { n: left }) };
  }
  const [title, line] = familyOf(pairAt(i));
  const keys = familyRegions(pairAt(i));
  // Each name stays on one line: a Thai one would otherwise break inside a word.
  const [a, b] = ["\u0001", "\u0002"];
  const said = keys.reduce((words, key, n) => words.replace([a, b][n], `<b>${escapeHtml(aspectName(key))}</b>`),
    escapeHtml(i === mine ? tp("Your constellation: {a} and {b}", { a, b }) : tp("Rises when {a} and {b} lead", { a, b })));
  return { whose: `${keys.map(key => `<i style="--c:${placeOf(key).key}"></i>`).join("")}<span>${said}</span>`, title, line };
}

export function skyMarkup(mine, left) {
  const { whose, title, line } = skyWords(mine, mine, left);
  return `
    <div class="sky-page" style="${colours(LAKE_PLACE)}">
      <canvas class="sky-night" aria-hidden="true"></canvas>
      <a class="wk-back" href="#/dashboard"><span aria-hidden="true">‹</span> ${t("Overview")}</a>
      <p class="sky-hint" aria-hidden="true">${t("Drag the sky to look around")}</p>
      <div class="sky-panel">
        <h2 class="sr-only">${t("The night sky")}</h2>
        <div aria-live="polite">
          <p class="sky-whose">${whose}</p>
          <h3 class="sky-name">${escapeHtml(title)}</h3>
          <p class="sky-line">${escapeHtml(line)}</p>
        </div>
        <div class="sky-row">
          <button type="button" data-step="-1" aria-label="${escapeHtml(t("The figure before"))}"><span aria-hidden="true">←</span></button>
          <button type="button" class="sky-mine"${mine === null ? " hidden" : ""}></button>
          <button type="button" data-step="1" aria-label="${escapeHtml(t("The next figure"))}"><span aria-hidden="true">→</span></button>
        </div>
      </div>
    </div>`;
}

// Which figure is yours, and your aspects' letters with the strongest first.
export function yourFigure(state) {
  const c = constellationFor(state);
  if (!c?.complete) return { mine: null, order: [], left: c?.left ?? RADAR_KEYS.length };
  const order = strongestFirst(RADAR_KEYS.map(key => state.aspects?.[key])).map(i => REGION_LETTER[i]);
  return { mine: indexOf(c.name.pair), order, left: 0 };
}

export const byLetter = (of) => Object.fromEntries(RADAR_KEYS.map((key, i) => [REGION_LETTER[i], of(key)]));
export const share = (score) => Math.max(0, Math.min(100, Number(score) || 0));

export function renderSky(containerId, state) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const { mine, order, left } = yourFigure(state);
  container.innerHTML = skyMarkup(mine, left);
  const root = container.querySelector(".sky-page"), $ = (s) => root.querySelector(s);
  const canvas = $(".sky-night"), panel = $(".sky-panel"), back = $(".sky-mine");
  const scope = mountMotion();
  const wide = globalThis.matchMedia?.(WIDE);
  const button = () => {
    const here = sky.chosen === mine && sky.centred;
    back.textContent = here ? t("This is yours") : t("Back to mine");
    back.setAttribute("aria-disabled", String(here));   // still reachable: switched off, it would drop the reader's focus
  };
  const sky = night(canvas, {
    mine, order, still, name: nameAt,
    yours: () => t("Yours"),
    scores: byLetter(key => share(state.aspects?.[key])),
    colours: byLetter(key => placeOf(key).key),
    pictures: { stars: byLetter(key => `${LAKE}star-${placeOf(key).star}.webp`), plain: `${LAKE}star.webp`, lake: LAKE, figures: FIGURE_ART },
    room: () => ({ wide: !!wide?.matches, base: wide?.matches ? canvas.clientHeight : canvas.clientHeight - panel.offsetHeight }),
    changed() {
      writeMotionStyle($(".sky-hint"), { opacity: 0 });
      const { whose, title, line } = skyWords(sky.chosen, mine, left);
      if ($(".sky-name").textContent !== title) {
        $(".sky-whose").innerHTML = whose;
        $(".sky-name").textContent = title;
        $(".sky-line").textContent = line;
      }
      button();
    }
  });
  root.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (step) sky.step(Number(step.dataset.step));
    else if (e.target.closest(".sky-mine") && !(sky.chosen === mine && sky.centred)) sky.choose(mine);
  });
  root.addEventListener("keydown", (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    sky.step(by);
  });
  button();
  document.fonts?.ready.then(sky.redraw);   // the names on the picture wait for their letters
  onAbort(scope.signal, sky.stop);
}
