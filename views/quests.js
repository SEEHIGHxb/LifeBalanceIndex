// views/quests.js - Goals (#/quests): weekly quantity pledges ("average at
// least 2 L of water a day"), graded automatically by the weekly review.
// Everything user-facing on a pledge derives from its template — nothing
// stored is user-authored — but every stored value is still escaped at the
// sink (tests/views-xss.test.mjs).
//
// THE REDESIGN (R4, v99; docs/prototype/redesign/weekly.js goalsHTML). A stage
// page: the hero, your pledges as die-cut stickers that stick on the first
// time the list comes into view, and every pledge type as a card with its own
// target box, the ones for your lowest-graded aspects first. Compact since
// 2026-09-26 (the owner's map): a short top with the review button instead of
// the hero, your pledges two to a line, and one row per pledge type you do
// not have yet. Removing a
// pledge asks on the page, not in a browser pop-up. The page redraws itself
// after a change, so focus can be put back where the reader was.
//
// Since v197 (the owner, 2026-12-25) this page also holds what was under the
// scores on Overview: where to start, said by the keepers; your pledges under
// the night sky, each lighting its area's star once a review finds it kept;
// and your effort so far.

import { stateManager } from "../state.js";
import { t, tp } from "../i18n.js";
import { GOAL_TEMPLATES, goalTemplate, PLEDGE_LIMIT, clampPledgeTarget } from "../goals.js";
import { getAllBenchmarks } from "../benchmarks.js";
import { gradeAllAspects } from "../grades.js";
import { getTopSuggestions, rankPledgesByGrade } from "../suggestions.js";
import { SOURCES } from "../benchmarks.js";
import { escapeHtml, noteBook, footnoteList, sourceList, bindFootnotes } from "./helpers.js";
import { onAbort } from "./stage.js";
import { topMarkup, label, renderStagePage } from "./stage-page.js";
import { chapterOf } from "./news.js";
import { effortSection, mountEffort } from "./effort.js";
import { HILL_PLACE, keeperSays, placeOf, starImg } from "./place-scene.js";
import { writeMotionStyle } from "./motion-mount.js";
import { animate, spring } from "../motion.js";

// A sticker sticks on: it drops in large and turned, and springs flat.
const STICK = { scale: 1.35, turn: -30, stiffness: 420, damping: 16, fadeMs: 150, staggerMs: 90 };
const STICK_THRESHOLD = 0.3;

// The painted star of the area a pledge belongs to; without one, the star that is not lit yet.
const sticker = (aspect) => `<span class="pledge-sticker" aria-hidden="true"><i>${starImg(aspect)}</i></span>`;

// Nothing until the first review has graded it (the owner, v145).
function resultLine(goal, tmpl) {
  const last = goal.lastResult;
  if (!last) return "";
  const words = { value: escapeHtml(last.value), unit: t(tmpl.unit) };
  return last.met
    ? `<p class="pledge-result pledge-met">✓ ${tp("Met last week · {value} {unit}", words)}</p>`
    : `<p class="pledge-result pledge-missed">✗ ${tp("Missed last week · {value} {unit}", words)}</p>`;
}

// A pledge's source (the guideline behind its suggested target) is a numbered
// note at the page's end, not a bracket in its line (v145), and links to the
// guideline itself (v146). A pledge with no published guideline has no note.
function noteRef(book, templateId, tmpl) {
  if (!tmpl.note) return "";
  const src = SOURCES[tmpl.source];
  return book.ref(`goal-${templateId}`, `<p>${escapeHtml(t(tmpl.note))}</p>${src ? sourceList([src]) : ""}`);
}

function pledgeCard(goal, confirming, book) {
  const tmpl = goalTemplate(goal.templateId);
  if (!tmpl) return "";
  const id = escapeHtml(goal.id);
  const title = t(tmpl.title);
  const actions = confirming
    ? `<div class="pledge-ask" role="group" aria-label="${escapeHtml(t("Remove this pledge? Its streak will be lost."))}">
        <p>${t("Remove this pledge? Its streak will be lost.")}</p>
        <button type="button" class="pill" data-confirm-remove="${id}">${t("Remove")}</button>
        <button type="button" class="pill pill-light" data-cancel-remove="${id}">${t("Cancel")}</button>
      </div>`
    : `<button type="button" class="pill pill-light pledge-remove" data-pledge-id="${id}" aria-label="${escapeHtml(`${t("Remove")} · ${title}`)}">${t("Remove")}</button>`;
  return `
    <article class="pledge" data-pledge="${id}">
      ${sticker(goal.lastResult?.met ? tmpl.aspect : null)}
      <div class="pledge-body">
        <h3 class="card-title" tabindex="-1">${title}</h3>
        <p class="pledge-desc">${tp(tmpl.desc, { target: escapeHtml(goal.target) })}${noteRef(book, goal.templateId, tmpl)}</p>
        ${resultLine(goal, tmpl)}
        ${goal.streak >= 2 ? `<p class="pledge-meta">${tp("{n}-week streak", { n: escapeHtml(goal.streak) })}</p>` : ""}
        <div class="pledge-actions">${actions}</div>
      </div>
    </article>`;
}

// What is wrong with a typed target, or "" when nothing is. A blank box used
// to become the template's default and an out-of-range one its nearest bound,
// both without a word; now the reader is told and picks the number.
function targetProblem(id, value) {
  const { min, max } = goalTemplate(id);
  const n = Number(value);
  if (String(value).trim() === "" || !Number.isFinite(n)) return tp("Enter a number.", {});
  if (n < min || n > max) return tp("Enter a value between {min} and {max}.", { min, max });
  return "";
}

// One row per pledge type you do not have yet: what it is, its target box and
// a "+" to add it. A full list leaves every row there but disabled, so the
// reader can still see what there is.
function catalogRow(id, full, book) {
  const tmpl = goalTemplate(id);
  const off = full ? " disabled" : "";
  const title = t(tmpl.title);
  return `
    <li class="cat" data-template="${id}">
      ${sticker(tmpl.aspect)}
      <div class="cat-text">
        <h3 class="card-title">${title}</h3>
        <p class="card-desc"><span id="cat-desc-${id}">${tp(tmpl.desc, { target: tmpl.def })}</span>${noteRef(book, id, tmpl)}</p>
      </div>
      <div class="cat-form">
        <label for="cat-${id}">${t(tmpl.label)}</label>
        <div class="cat-row">
          <input type="number" id="cat-${id}" class="form-control" min="${tmpl.min}" max="${tmpl.max}" step="${tmpl.step}" value="${tmpl.def}"${off}>
          <button type="button" class="pill cat-add" data-add="${id}" aria-label="${escapeHtml(`${t("Add")} · ${title}`)}"${off}><span aria-hidden="true">+</span></button>
        </div>
        <p class="cat-error d-none" id="cat-err-${id}" role="alert"></p>
      </div>
    </li>`;
}

// A suggestion, said by the keeper of the area it is for; one for the whole star is Lumi's.
function startCard(s) {
  const c = chapterOf(s.aspect);
  return `<li>${keeperSays(c ? placeOf(c.aspect) : HILL_PLACE, `<span class="start-text">${escapeHtml(s.text)}</span>`, { title: s.title, href: c ? `#/aspect/${c.aspect}` : "" })}</li>`;
}
function startSection(state) {
  const tips = state.profile ? getTopSuggestions(state, 3) : [];
  return tips.length ? `
      <section class="part-of goals-start">
        ${label(t("Where to start"))}
        <ul class="start-rail">${tips.map(startCard).join("")}</ul>
      </section>` : "";
}

// How many pledges there are, and how many the last review found kept.
function pledgeCount(pledges) {
  if (!pledges.length) return "";
  const kept = pledges.filter(g => g.lastResult?.met).length;
  const line = pledges.some(g => g.lastResult) ? ` · ${escapeHtml(tp("{kept} kept at your last review", { kept }))}` : "";
  return `<p class="pledge-count">${escapeHtml(tp("{n} active this week", { n: pledges.length }))}${line}</p>`;
}

export function goalsMarkup(state, { confirm = null } = {}) {
  const pledges = state.goals || [];
  // Order the catalog so pledges for the lowest-graded aspects lead. Grades
  // come from the same benchmarks Home grades on. A bare state (no profile,
  // e.g. hostile-input tests) grades nothing, so the order is the catalog's.
  const grades = state.profile ? gradeAllAspects(getAllBenchmarks(state), state.aspects) : {};
  const taken = new Set(pledges.map(g => g.templateId));
  const ids = rankPledgesByGrade(Object.keys(GOAL_TEMPLATES), grades);
  const full = pledges.length >= PLEDGE_LIMIT;
  const catalogNote = full ? tp("Pledge list is full (max {max}).", { max: PLEDGE_LIMIT }) : "";
  const due = stateManager.isWeeklyReviewDue();
  // A pledge you already have is under "Your pledges"; the catalog offers only
  // the rest (the owner's map, 2026-09-26).
  const offered = ids.filter(id => !taken.has(id));
  // Built in reading order, so the notes number the way the page reads.
  const book = noteBook();
  const mine = pledges.map(g => pledgeCard(g, confirm === g.id, book)).join("");
  const catalog = offered.map(id => catalogRow(id, full, book)).join("");
  return `
    <div class="stage-page goals">
      ${topMarkup({
        aspect: "personalGoals",
        word: t("Goals"),
        body: `
          <p class="goals-intro">${t("Your weekly review checks each pledge for you.")}</p>
          <p class="page-top-actions"><a class="pill pill-gold" href="#/review">${due ? t("Start Weekly Review") : t("Weekly Review")}</a></p>`
      })}
      ${startSection(state)}
      <section class="part-of goals-mine">
        <h2 class="label" id="pledges-label" tabindex="-1">${escapeHtml(t("Your pledges"))}</h2>
        ${pledgeCount(pledges)}
        <div class="pledge-list">
          ${mine || `<p class="goals-none">${t("No pledges yet.")}</p>`}
        </div>
        <p class="sr-only" id="goals-live" aria-live="polite"></p>
      </section>
      ${offered.length ? `
      <section class="part-of goals-catalog">
        ${label(t("Add a Pledge"))}
        ${catalogNote ? `<p class="goals-note">${catalogNote}</p>` : ""}
        <ul class="cat-list">${catalog}</ul>
      </section>` : ""}
      ${state.profile ? effortSection(state) : ""}
      ${book.notes.length ? `
      <section class="part-of goals-notes">
        ${label(t("Notes and sources"))}
        <div>${footnoteList(book.notes)}</div>
      </section>` : ""}
    </div>`;
}

// --- motion -------------------------------------------------------------------

function stickOn(el, delay, signal) {
  const pose = ([s, r]) => writeMotionStyle(el, {
    transform: s === 1 && r === 0 ? "" : `rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`
  });
  onAbort(signal, () => { pose([1, 0]); writeMotionStyle(el, { opacity: "" }); });
  pose([STICK.scale, STICK.turn]);
  writeMotionStyle(el, { opacity: 0 });
  return animate({ duration: 1, delay, update: () => {}, signal, reduced: "end" }).then(go => {
    if (!go) return false;
    animate({
      duration: STICK.fadeMs, signal, reduced: "end",
      update: (p) => writeMotionStyle(el, { opacity: p >= 1 ? "" : p.toFixed(3) })
    });
    return spring({
      from: [STICK.scale, STICK.turn], to: [1, 0], stiffness: STICK.stiffness, damping: STICK.damping,
      restDelta: 0.001, restSpeed: 0.01, update: pose, signal, reduced: "end"
    });
  });
}

// Every sticker sticks on the first time the list is well in view; after a
// pledge is added, only that one does.
function mountStickers(root, scope, fresh) {
  const list = root.querySelector(".pledge-list");
  if (!list) return;
  const report = (err) => console.error("Sticker motion failed:", err);
  if (fresh) {
    const el = list.querySelector(`[data-pledge="${CSS.escape(fresh)}"] .pledge-sticker i`);
    if (el) stickOn(el, 0, scope.signal).catch(report);
    return;
  }
  const stickers = [...list.querySelectorAll(".pledge-sticker i")];
  if (!stickers.length || typeof IntersectionObserver !== "function") return;
  stickers.forEach(el => writeMotionStyle(el, { opacity: 0 }));
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    stickers.forEach((el, k) => stickOn(el, k * STICK.staggerMs, scope.signal).catch(report));
  }, { threshold: STICK_THRESHOLD });
  onAbort(scope.signal, () => {
    io.disconnect();
    stickers.forEach(el => writeMotionStyle(el, { opacity: "" }));
  });
  io.observe(list);
}

// --- the view -----------------------------------------------------------------

// 4. RENDER GOALS (weekly pledges). `view` is the page's own redraw: which
// pledge is asking to be removed, which was just added, where focus goes and
// what to say about it.
let drawn = false;

export function renderQuests(containerId, state, view = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const { confirm = null, fresh = null, focus = null, live = "" } = view;
  // The page's own redraws (a pledge added or removed) play no entrance again.
  const redrawn = Object.keys(view).length > 0 && drawn;
  drawn = true;
  const scope = renderStagePage(container, () => goalsMarkup(state, { confirm }), { calm: redrawn });
  // Listeners go on the page, not the container: the container outlives every
  // view, and a redraw would stack a second set on it.
  const root = container.querySelector(".goals");
  if (!root) return;
  if (scope) {
    try {
      mountStickers(root, scope, fresh);
      if (!redrawn) mountEffort(root, scope);
    } catch (err) {
      console.error("Goals motion failed:", err);
    }
  }
  bindFootnotes(root);
  if (focus) root.querySelector(focus)?.focus();
  const liveEl = root.querySelector("#goals-live");
  if (live && liveEl) liveEl.textContent = live;

  const redraw = (next) => renderQuests(containerId, state, next);
  const pledgeFocus = (id, what) => `[data-pledge="${CSS.escape(id)}"] ${what}`;

  root.addEventListener("input", (e) => {
    const input = e.target.closest(".cat input");
    if (!input) return;
    const id = input.closest(".cat").dataset.template;
    const desc = root.querySelector(`#cat-desc-${id}`);
    if (desc) desc.textContent = tp(goalTemplate(id).desc, { target: clampPledgeTarget(id, input.value) });
  });

  root.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    const { add, pledgeId, confirmRemove, cancelRemove } = button.dataset;
    if (add) {
      const input = root.querySelector(`#cat-${add}`);
      const problem = targetProblem(add, input.value);
      const result = problem ? { ok: false, reason: problem } : stateManager.addPledge(add, Number(input.value));
      if (!result.ok) {
        const err = root.querySelector(`#cat-err-${add}`);
        err.classList.remove("d-none");
        err.textContent = result.reason;
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", err.id);
        return;
      }
      const id = result.pledge.id;
      redraw({ fresh: id, focus: pledgeFocus(id, ".card-title"), live: `${t(goalTemplate(add).title)} · ${t("Added")}` });
    } else if (pledgeId) {
      redraw({ confirm: pledgeId, focus: pledgeFocus(pledgeId, "[data-cancel-remove]") });
    } else if (cancelRemove) {
      redraw({ focus: pledgeFocus(cancelRemove, ".pledge-remove") });
    } else if (confirmRemove) {
      const goal = (state.goals || []).find(g => g.id === confirmRemove);
      const title = goal ? t(goalTemplate(goal.templateId)?.title || "") : "";
      stateManager.removePledge(confirmRemove);
      redraw({ focus: "#pledges-label", live: `${title} · ${t("Removed")}` });
    }
  });
}
