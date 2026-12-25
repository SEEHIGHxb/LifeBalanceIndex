// views/week-goals.js - the goals with no mini app, on #/week: yours under the night sky, each lighting its area's star
// once a closed week finds it kept, and the ones you could add. A goal is moved on a drag line, on the page; taking one
// away asks first, on the page too. Everything said about a goal comes from its template (goals.js): nothing stored is
// the reader's own writing, and every stored value is still escaped where it is drawn (tests/views-xss.test.mjs).

import { stateManager } from "../state.js";
import { t, tp } from "../i18n.js";
import { GOAL_TEMPLATES, goalTemplate, isAppGoal, PLEDGE_LIMIT } from "../goals.js";
import { SOURCES } from "../benchmarks.js";
import { rankPledgesByGrade } from "../suggestions.js";
import { escapeHtml, sourceList } from "./helpers.js";
import { starImg } from "./place-scene.js";

const sticker = (aspect) => `<span class="pledge-sticker" aria-hidden="true"><i>${starImg(aspect)}</i></span>`;

// Nothing until a closed week has graded it.
function resultLine(goal, tmpl) {
  const last = goal.lastResult;
  if (!last) return "";
  const words = { value: escapeHtml(last.value), unit: t(tmpl.unit) };
  return last.met
    ? `<p class="pledge-result pledge-met">✓ ${tp("Met last week · {value} {unit}", words)}</p>`
    : `<p class="pledge-result pledge-missed">✗ ${tp("Missed last week · {value} {unit}", words)}</p>`;
}

// The guideline behind a suggested goal is a numbered note at the page's end; a goal with none has no note.
function noteRef(book, templateId) {
  const tmpl = goalTemplate(templateId);
  if (!tmpl.note) return "";
  const src = SOURCES[tmpl.source];
  return book.ref(`goal-${templateId}`, `<p>${escapeHtml(t(tmpl.note))}</p>${src ? sourceList([src]) : ""}`);
}

const describe = (tmpl, target) => tp(tmpl.desc, { target: escapeHtml(target) });

function actions(goal, tmpl, { open, confirm }) {
  const id = escapeHtml(goal.id);
  const title = t(tmpl.title);
  if (confirm === goal.id) {
    const ask = t(goal.streak >= 2 ? "Take this goal away? Its streak will be lost." : "Take this goal away?");
    return `<div class="pledge-ask" role="group" aria-label="${escapeHtml(ask)}">
        <p>${ask}</p>
        <button type="button" class="pill" data-confirm-remove="${id}">${t("Take it away")}</button>
        <button type="button" class="pill pill-light" data-cancel-remove="${id}">${t("Keep it")}</button>
      </div>`;
  }
  if (open !== goal.id) {
    return `<button type="button" class="pill pill-light pledge-move" data-move="${id}" aria-label="${escapeHtml(`${t("Move the goal")} · ${title}`)}">${t("Move the goal")}</button>`;
  }
  return `<div class="pledge-aim">
        <input type="range" data-aim="${id}" min="${tmpl.min}" max="${tmpl.max}" step="${tmpl.step}" value="${escapeHtml(goal.target)}" aria-label="${escapeHtml(`${title} · ${t(tmpl.label)}`)}" aria-valuetext="${escapeHtml(`${goal.target} ${t(tmpl.unit)}`)}">
        <button type="button" class="pill" data-close="${id}">${t("Done")}</button>
        <button type="button" class="linkbtn pledge-remove" data-remove="${id}" aria-label="${escapeHtml(`${t("Take it away")} · ${title}`)}">${t("Take it away")}</button>
      </div>`;
}

function goalCard(goal, view, book) {
  const tmpl = goalTemplate(goal.templateId);
  if (!tmpl) return "";
  return `
    <article class="pledge" data-pledge="${escapeHtml(goal.id)}">
      ${sticker(goal.lastResult?.met ? tmpl.aspect : null)}
      <div class="pledge-body">
        <h3 class="card-title" tabindex="-1">${t(tmpl.title)}</h3>
        <p class="pledge-desc"><span>${describe(tmpl, goal.target)}</span>${noteRef(book, goal.templateId)}</p>
        ${resultLine(goal, tmpl)}
        ${goal.streak >= 2 ? `<p class="pledge-meta">${tp("{n}-week streak", { n: escapeHtml(goal.streak) })}</p>` : ""}
        <div class="pledge-actions">${actions(goal, tmpl, view)}</div>
      </div>
    </article>`;
}

// One line per kind of goal you do not have yet. A full list leaves them there but disabled.
function offerRow(id, full, book) {
  const tmpl = goalTemplate(id);
  const title = t(tmpl.title);
  return `
    <li class="cat" data-template="${id}">
      ${sticker(tmpl.aspect)}
      <div class="cat-text">
        <h3 class="card-title">${title}</h3>
        <p class="card-desc">${describe(tmpl, tmpl.def)}${noteRef(book, id)}</p>
      </div>
      <button type="button" class="pill cat-add" data-add="${id}" aria-label="${escapeHtml(`${t("Add")} · ${title}`)}"${full ? " disabled" : ""}>${t("Add")}</button>
    </li>`;
}

// view: { open, confirm, adding } - whose drag line is open, which goal is asking to go, whether the offers are open.
export function goalsMarkup(state, view, grades, book) {
  const mine = (state.goals || []).filter(g => goalTemplate(g.templateId) && !isAppGoal(g.templateId));
  const taken = new Set(mine.map(g => g.templateId));
  const full = mine.length >= PLEDGE_LIMIT;
  const cards = mine.map(g => goalCard(g, view, book)).join("");
  // The goals of your lowest-graded areas come first.
  const offers = rankPledgesByGrade(Object.keys(GOAL_TEMPLATES).filter(id => !isAppGoal(id) && !taken.has(id)), grades)
    .map(id => offerRow(id, full, book)).join("");
  return `
      <section class="part-of goals-mine">
        <h2 class="label" id="pledges-label" tabindex="-1">${escapeHtml(t("Your other goals"))}</h2>
        <p class="pledge-count">${escapeHtml(t(cards ? "Your keepers ask about these when you close the week." : "No other goals yet."))}</p>
        <div class="pledge-list">${cards}</div>
        <p class="sr-only" id="goals-live" aria-live="polite"></p>
        ${offers ? `
        <details class="goals-offers"${view.adding ? " open" : ""}>
          <summary class="pill pill-light">${t("Add a goal")}</summary>
          ${full ? `<p class="goals-note">${tp("Six goals is the most you can have here.", {})}</p>` : ""}
          <ul class="cat-list">${offers}</ul>
        </details>` : ""}
      </section>`;
}

// The page draws itself again after a change; `redraw(view)` also says where focus goes and what to say aloud.
export function bindGoals(root, state, redraw) {
  const at = (id, what) => `[data-pledge="${CSS.escape(id)}"] ${what}`;
  const titleOf = (id) => t(goalTemplate((state.goals || []).find(g => g.id === id)?.templateId)?.title || "");
  const kind = (id) => goalTemplate((state.goals || []).find(g => g.id === id)?.templateId);

  root.addEventListener("input", (e) => {
    const { aim } = e.target.dataset;
    if (!aim) return;
    const tmpl = kind(aim);
    root.querySelector(at(aim, ".pledge-desc span")).textContent = tp(tmpl.desc, { target: e.target.value });
    e.target.setAttribute("aria-valuetext", `${e.target.value} ${t(tmpl.unit)}`);
  });
  root.addEventListener("change", (e) => {
    if (e.target.dataset.aim) stateManager.updatePledgeTarget(e.target.dataset.aim, e.target.value);
  });
  root.addEventListener("click", (e) => {
    const { add, move, close, remove, confirmRemove, cancelRemove } = e.target.closest("button")?.dataset ?? {};
    if (add) {
      const result = stateManager.addPledge(add);
      if (!result.ok) {
        root.querySelector("#goals-live").textContent = result.reason;
        return;
      }
      const { id } = result.pledge;
      redraw({ open: id, fresh: id, focus: at(id, "[data-aim]"), live: `${t(goalTemplate(add).title)} · ${t("Added")}` });
    } else if (move) redraw({ open: move, focus: at(move, "[data-aim]") });
    else if (close) redraw({ focus: at(close, ".pledge-move") });
    else if (remove) redraw({ confirm: remove, focus: at(remove, "[data-cancel-remove]") });
    else if (cancelRemove) redraw({ focus: at(cancelRemove, ".pledge-move") });
    else if (confirmRemove) {
      const title = titleOf(confirmRemove);
      stateManager.removePledge(confirmRemove);
      redraw({ focus: "#pledges-label", live: `${title} · ${t("Removed")}` });
    }
  });
}
