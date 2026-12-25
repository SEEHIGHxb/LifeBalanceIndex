// views/news.js - the dated news list the redesign's pages share (redesign R4;
// the prototype's .newslist / .newsrow): Home's recent records, an aspect's
// weekly trend and the past weekly reviews. Markup only, no motion.

import { t } from "../i18n.js";
import { ASPECT_LABELS } from "../chart.js";
import { CHAPTERS } from "./journey.js";
import { escapeHtml } from "./helpers.js";
import { starImg } from "./place-scene.js";

export const chapterOf = (aspect) => CHAPTERS.find(c => c.aspect === aspect);

// The aspect's name as plain text, for places that escape it themselves
// (helpers.js's aspectLabel returns it already escaped, for raw HTML sinks).
export const aspectName = (key) => t(ASPECT_LABELS[key] || key);

// "2026.09.21", the prototype's news-list date, the same in both languages.
// "" for a date that does not parse, so a bad record never prints NaN.
export function dotDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const two = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())}`;
}

// "Body +2 · Environment -1", or "Scores steady". Text: the caller escapes.
export function shiftSummary(shifts) {
  const parts = Object.entries(shifts || {})
    .map(([key, v]) => `${aspectName(key)} ${v > 0 ? "+" : ""}${v}`);
  return parts.length ? parts.join(" · ") : t("Scores steady");
}

// The aspect a record moved most, for its thumbnail; null when none moved.
export const biggestShift = (shifts) => {
  const moved = Object.entries(shifts || {}).filter(([k, v]) => v && chapterOf(k));
  if (!moved.length) return null;
  return moved.reduce((a, b) => (Math.abs(b[1]) > Math.abs(a[1]) ? b : a))[0];
};

// A row's picture: the painted star of the area that moved most, or the unlit star, or `svg` (trusted markup).
export const starThumb = (svg = starImg(null)) => `<span class="newsrow-thumb">${svg}</span>`;
export const motifThumb = (aspect) => starThumb(starImg(aspect && chapterOf(aspect) ? aspect : null));

// One row. `thumb` is trusted markup; everything else, the link included, is
// escaped here.
export function newsRow({ date = "", kind, thumb, title, sub = "", href = "" }) {
  const inner = `
    ${thumb}
    <span class="newsrow-title"><span class="newsrow-meta">${date ? `<span class="newsrow-date">${escapeHtml(date)}</span>` : ""}<span class="newsrow-kind">${escapeHtml(kind)}</span></span>${escapeHtml(title)}${sub ? `<small>${escapeHtml(sub)}</small>` : ""}</span>`;
  return href ? `<li><a class="newsrow" href="${escapeHtml(href)}">${inner}</a></li>` : `<li class="newsrow">${inner}</li>`;
}
