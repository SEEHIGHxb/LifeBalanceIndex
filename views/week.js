// views/week.js - This week (#/week): goals, the mini apps and the weekly review as one thing (the owner, 2026-12-25;
// before that they were two pages, Goals and Weekly Review). You set a goal in a place, do a little there through the
// week, and on Sunday you close the week (views/review.js): the keepers say your numbers, you say yes or put them right,
// and choose next week's goals.
//
// From the top: the week so far and what is due; the four mini apps (views/week-play.js); your other goals
// (views/week-goals.js); where to start; and the weeks before.

import { stateManager } from "../state.js";
import { t, tp, dateLocale } from "../i18n.js";
import { goalTemplate, isShown } from "../goals.js";
import { mondayOf, weekTotals } from "../week.js";
import { getAllBenchmarks } from "../benchmarks.js";
import { gradeAllAspects } from "../grades.js";
import { getTopSuggestions } from "../suggestions.js";
import { escapeHtml, noteBook, footnoteList, bindFootnotes } from "./helpers.js";
import { topMarkup, label, renderStagePage } from "./stage-page.js";
import { chapterOf, dotDate, shiftSummary, motifThumb, biggestShift } from "./news.js";
import { colours, LAKE_PLACE, keeperSays, placeOf, starImg } from "./place-scene.js";
import { bindGoals, goalsMarkup } from "./week-goals.js";
import { mountStickers } from "./stickers.js";

const PAST_ROWS = 8;
export const num = (n) => Number(n).toLocaleString(dateLocale());

// The mini apps (goals.js says which are shown): the goal each counts for, and how that count and the goal are said.
export const APPS = Object.freeze({
  breathing: { now: w => w.breathing, words: "{n} of {goal} days", aim: "This week I aim for {n} days" },
  moving: { now: w => w.moving, words: "{n} of {goal} minutes", aim: "This week I aim for {n} minutes" },
  jar: { now: w => w.jar, words: "฿{n} of ฿{goal}", aim: "This week I aim for ฿{n}" },
  table: { now: w => w.bowls.length, words: "{n} of {goal} bowls", aim: "This week I aim for {n} bowls" }
});

export const dayDots = (days) => `<span class="wk-dots" aria-hidden="true">${days.map(on => `<i${on ? ' class="on"' : ""}></i>`).join("")}</span>`;

function tile(id, totals) {
  const tmpl = goalTemplate(id);
  const place = placeOf(tmpl.aspect);
  const goal = stateManager.appGoal(id).target;
  const now = APPS[id].now(totals);
  const met = now >= goal;
  return `
        <li><a class="wk-tile" href="#/week/${tmpl.app}" style="${colours(place)}">
          <img class="wk-tile-place" src="./asterism/upright/kit/${place.kit}/small.webp" alt="" loading="lazy">
          <span class="wk-tile-in">
            <b>${t(tmpl.title)}</b>
            <span>${escapeHtml(tp(APPS[id].words, { n: num(now), goal: num(goal) }))}</span>
            ${id === "breathing" ? dayDots(totals.days) : `<span class="meter" aria-hidden="true"><i style="width:${Math.min(100, Math.round((now / goal) * 100))}%"></i></span>`}
          </span>
          <span class="wk-tile-star"><i>${starImg(met ? tmpl.aspect : null)}</i>${met ? `<span class="sr-only">${t("Goal reached")}</span>` : ""}</span>
        </a></li>`;
}

// --- the top: the week, and what is due -----------------------------------------------------------------------------

// The review next opens on the coming Sunday; only asked while this one is done, so on a Sunday it is the one after.
export function nextReviewDate(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (7 - now.getDay()));
  return next.toLocaleDateString(dateLocale(), { day: "numeric", month: "short" });
}

// Monday to Sunday: the days gone are faint, today is filled, the Sunday it closes on is ringed, the day a week was closed is starred. The line under it
// says the date in words, so the strip is not read out.
export function weekStrip(reviews, now = new Date()) {
  const monday = mondayOf(now);
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const last = reviews.length ? new Date(reviews.at(-1).date) : null;
  const doneDay = last && !Number.isNaN(last.getTime()) ? midnight(last) : null;
  const letter = new Intl.DateTimeFormat(dateLocale(), { weekday: "narrow" });
  const cells = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + k);
    const at = d.getTime();
    const cls = [at < midnight(now) && "is-past", at === midnight(now) && "is-today", at === doneDay && "is-done", k === 6 && "is-next"].filter(Boolean).join(" ");
    return `<li${cls ? ` class="${cls}"` : ""}><span>${escapeHtml(letter.format(d))}</span><b>${d.getDate()}</b>${at === doneDay ? starImg(null, "") : ""}</li>`;
  }).join("");
  return `<ol class="rv-days" aria-hidden="true">${cells}</ol>`;
}

function dueMarkup(state, now) {
  const head = (text) => `<p class="rv-done-head" id="rv-done-head" tabindex="-1">${escapeHtml(text)}</p>`;
  const go = (href, text) => `<p class="page-top-actions"><a class="pill pill-gold" href="${href}">${t(text)}</a></p>`;
  if (stateManager.isWeeklyReviewDue()) {
    return now.getDay() === 0
      ? head(t("It is Sunday. Closing the week takes about a minute.")) + go("#/week/close", "Close the week")
      : head(t("Last week is still open. Closing it takes about a minute.")) + go("#/week/close", "Close last week");
  }
  const date = nextReviewDate(now);
  const line = head((state.reviews || []).length ? tp("This week closes on {date}.", { date }) : tp("Your first week closes on {date}.", { date }));
  return stateManager.isCheckinDue()
    ? `${line}<p class="rv-done-note">${t("Your monthly re-assessment is due.")}</p>${go("#/checkin", "Start Re-assessment")}`
    : line;
}

// --- the rest of the page -------------------------------------------------------------------------------------------

// A suggestion, said by the keeper of the area it is for; one for the whole star is Lumi's.
function startSection(state) {
  const tips = state.profile ? getTopSuggestions(state, 3) : [];
  const card = (s) => {
    const c = chapterOf(s.aspect);
    return `<li>${keeperSays(c ? placeOf(c.aspect) : LAKE_PLACE, `<span class="start-text">${escapeHtml(s.text)}</span>`, { title: s.title, href: c ? `#/aspect/${c.aspect}` : "" })}</li>`;
  };
  return tips.length ? `
      <section class="part-of goals-start">
        ${label(t("Where to start"))}
        <ul class="start-rail">${tips.map(card).join("")}</ul>
      </section>` : "";
}

// Goals met and points; the goals only when there were some.
export function goalsAndPoints(r) {
  const points = tp("+{xp} points", { xp: r.xp });
  return r.goals.length ? `${tp("{met}/{total} goals met", { met: r.goals.filter(g => g.met).length, total: r.goals.length })} · ${points}` : points;
}

const weekCard = (r) => `
    <li class="rv-week">
      <span class="rv-week-date">${escapeHtml(dotDate(r.date))}</span>
      ${motifThumb(biggestShift(r.shifts))}
      <b class="rv-week-title">${escapeHtml(shiftSummary(r.shifts))}</b>
      <span class="rv-week-sub">${escapeHtml(goalsAndPoints(r))}</span>
    </li>`;

export function weekPage(state, view = {}, now = new Date()) {
  const reviews = state.reviews || [];
  const totals = weekTotals(state.weekLog, mondayOf(now));
  const grades = state.profile ? gradeAllAspects(getAllBenchmarks(state), state.aspects) : {};
  // Built in reading order, so the notes number the way the page reads.
  const book = noteBook();
  const goals = goalsMarkup(state, view, grades, book);
  const past = reviews.slice(-PAST_ROWS).reverse().map(weekCard).join("");
  return `
    <div class="stage-page week">
      ${topMarkup({ word: t("Small steps"), body: `${weekStrip(reviews, now)}${dueMarkup(state, now)}` })}
      <section class="part-of wk-apps">
        ${label(t("Do a little in each place"))}
        <ul class="wk-tiles">${Object.keys(APPS).filter(isShown).map(id => tile(id, totals)).join("")}</ul>
      </section>
      ${goals}
      ${startSection(state)}
      ${past ? `<section class="part-of rv-past">${label(t("Weeks before"))}<ul class="rv-weeks">${past}</ul></section>` : ""}
      ${book.notes.length ? `
      <section class="part-of goals-notes">
        ${label(t("Notes and sources"))}
        <div>${footnoteList(book.notes)}</div>
      </section>` : ""}
    </div>`;
}

// `view` is the page's own redraw (views/week-goals.js): it plays no entrance again.
export function renderWeek(containerId, state, view = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const redrawn = Object.keys(view).length > 0;
  const top = redrawn ? window.scrollY : 0;
  const scope = renderStagePage(container, () => weekPage(state, view), { calm: redrawn });
  // Listeners go on the page, not the container, which outlives every view.
  const root = container.querySelector(".week");
  if (!root) return;
  if (scope) {
    try {
      mountStickers(root, scope, { redrawn, fresh: view.fresh });
    } catch (err) {
      console.error("This week's motion failed:", err);
    }
  }
  bindFootnotes(root);
  bindGoals(root, state, (next) => renderWeek(containerId, state, next));
  if (redrawn) window.scrollTo({ top, behavior: "instant" });
  if (view.focus) root.querySelector(view.focus)?.focus();
  if (view.live) root.querySelector("#goals-live").textContent = view.live;
}
