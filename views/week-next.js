// views/week-next.js - the last step of closing a week: next week's goals, each kept as it is unless you say easier or
// a bit more. The star beside a goal is lit if the week just closed met it.

import { t, tp } from "../i18n.js";
import { goalTemplate, isShown, shiftTarget } from "../goals.js";
import { escapeHtml } from "./helpers.js";
import { colours, placeOf, starImg } from "./place-scene.js";
import { APPS, num } from "./week.js";

const WAYS = [[-1, "Easier"], [0, "Same"], [1, "A bit more"]];

function goalChoice(goal, result) {
  const tmpl = goalTemplate(goal.templateId);
  const words = { n: num(result?.value ?? 0), goal: num(goal.target), unit: t(tmpl.unit) };
  const ways = WAYS.map(([by, name]) => {
    const target = by ? shiftTarget(goal.templateId, goal.target, by) : goal.target;
    const same = by !== 0 && target === goal.target;   // already at the end of its range
    return `
          <label><input type="radio" name="next-${escapeHtml(goal.id)}" value="${escapeHtml(target)}"${by ? "" : " checked"}${same ? " disabled" : ""}>
            <span>${t(name)}<small>${escapeHtml(num(target))}</small></span></label>`;
  }).join("");
  return `
      <fieldset class="wk-next" style="${colours(placeOf(tmpl.aspect))}" data-goal="${escapeHtml(goal.id)}">
        <legend>${starImg(result?.met ? tmpl.aspect : null, "")}<span><b>${t(tmpl.title)}</b>
          <span>${escapeHtml(tp(APPS[goal.templateId]?.words ?? "{n} · goal {goal} {unit}", words))}</span></span></legend>
        <div>${ways}
        </div>
      </fieldset>`;
}

export function nextMarkup(goals, results) {
  const by = new Map(results.map(r => [r.id, r]));
  const met = results.filter(r => r.met).length;
  const line = met === results.length ? t("Every star is lit.") : met ? tp("{met} of {total} stars lit. The rest still counts.", { met, total: results.length })
    : t("No star this time. What you did still counts.");
  return `
    <div class="part-of wk-nexts">
      <h2 class="label" id="wk-next-title" tabindex="-1">${t("And next week?")}</h2>
      <p>${escapeHtml(line)}</p>
      <div class="wk-next-list">${goals.filter(g => isShown(g.templateId)).map(g => goalChoice(g, by.get(g.id))).join("")}</div>
      <button type="button" class="pill wk-next-go">${t("Start the new week")}</button>
    </div>`;
}

// What was chosen: { goalId: target }, the changed ones only.
export const chosenTargets = (root, goals) => Object.fromEntries(goals.flatMap(g => {
  const box = root.querySelector(`[data-goal="${CSS.escape(g.id)}"] input:checked`);
  return box && Number(box.value) !== g.target ? [[g.id, Number(box.value)]] : [];
}));
