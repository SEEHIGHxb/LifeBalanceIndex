// views/effort.js - what you have done so far, on Goals: regions explored, questions answered, weekly reviews and
// pledges kept. It was on Overview until v197 (the owner, 2026-12-25: Overview keeps to the whole and its eight parts).

import { INSTRUMENTS, deepAskIndices } from "../surveys.js";
import { animate, easeStar } from "../motion.js";
import { CHAPTERS } from "./journey.js";
import { onAbort } from "./stage.js";
import { label } from "./stage-page.js";
import { t } from "../i18n.js";
import { escapeHtml, estimatedAspects } from "./helpers.js";

// The figures count up once as the page opens, unless the page is calm.
const COUNT_MS = 900;

// What the reader has done, counted from what the app already keeps: regions
// answered rather than left at defaults, every question asked of them (the
// journey's questionnaires, each re-assessment, the in-depth items actually
// asked), weekly reviews, and pledges kept at them.
export function effortCounts(state, estimated = estimatedAspects(state)) {
  const b = state.baseline || {};
  const size = (key) => INSTRUMENTS[key]?.items.length || 0;
  // An older save carries no coverage flags: its questionnaires were answered whole.
  const answered = b.answered || Object.fromEntries(Object.keys(INSTRUMENTS).filter(k => Number.isFinite(b[k])).map(k => [k, true]));
  const journey = Object.keys(INSTRUMENTS).filter(k => answered[k] === true).reduce((n, k) => n + size(k), 0);
  const checkins = (state.checkins || []).reduce((n, c) =>
    n + Object.entries(c.sums || {}).filter(([, v]) => v !== null && v !== undefined).reduce((m, [k]) => m + size(k), 0), 0);
  const deep = Object.keys(b.deepAnswered || {}).filter(k => b.deepAnswered[k])
    .reduce((n, k) => { try { return n + deepAskIndices(k, b).length; } catch { return n; } }, 0);
  const reviews = state.reviews || [];
  return {
    regions: state.baseline ? Math.max(0, CHAPTERS.length - estimated.length) : 0,
    questions: journey + checkins + deep,
    reviews: reviews.length,
    kept: reviews.reduce((n, r) => n + (r.goals || []).filter(g => g.met).length, 0)
  };
}

export function effortSection(state) {
  const e = effortCounts(state);
  const figure = (value, max, caption) => `
    <li class="effort-item">
      <span class="effort-value"><b data-count="${escapeHtml(value)}">${escapeHtml(value)}</b>${max ? `<small>/${escapeHtml(max)}</small>` : ""}</span>
      <span class="effort-caption">${escapeHtml(caption)}</span>
    </li>`;
  return `
    <section class="part-of goals-effort">
      ${label(t("Your effort so far"))}
      <ul class="effort-list">
        ${figure(e.regions, CHAPTERS.length, t("regions explored"))}
        ${figure(e.questions, 0, t("questions answered"))}
        ${figure(e.reviews, 0, t("weekly reviews"))}
        ${figure(e.kept, 0, t("pledges kept"))}
      </ul>
    </section>`;
}

// The effort figures count up from zero, once, as the page opens.
export function mountEffort(root, scope) {
  const figures = [...root.querySelectorAll(".effort-value b[data-count]")];
  const ends = figures.map(b => Number(b.dataset.count) || 0);
  animate({
    duration: COUNT_MS,
    ease: easeStar,
    signal: scope.signal,
    reduced: "end",
    update: (u) => figures.forEach((b, i) => { b.textContent = String(Math.round(ends[i] * u)); })
  });
  onAbort(scope.signal, () => figures.forEach((b, i) => { b.textContent = String(ends[i]); }));
}
