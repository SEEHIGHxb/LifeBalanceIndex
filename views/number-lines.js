// views/number-lines.js - the line to drag, on the app's own number boxes.
//
// The control is the one the places' keepers use (asterism/shared/number-line.js):
// the same number asked the same way, whichever door the reader took. A box
// asks for it with numberField's `line` option, and the page puts the lines in
// once the form is drawn and filled. Without them the box works as it is.
import { attachNumberLine, numberIn } from "../asterism/shared/number-line.js";
import { t } from "../i18n.js";

// The boxes that get a line, by the profile field they hold.
export const LINE_OF = Object.freeze({
  age: "age", income: "income", monthlySavings: "savings", height: "height", weight: "weight",
  sleepHours: "sleep", vegetablePortions: "vegetables", waterLiters: "water"
});

// income: the income to measure savings by, where the form does not ask it.
// Returns a function that redraws every line after a script has filled the
// boxes or the form was reset (neither fires an event).
export function bindNumberLines(form, { income = null } = {}) {
  const asked = form.querySelector('input[data-line="income"]');
  const lines = [...form.querySelectorAll("input[data-line]")].map(box => attachNumberLine(box, {
    line: box.dataset.line,
    label: box.labels?.[0]?.textContent.trim() ?? "",
    title: box.labels?.[0] ?? null,
    max: Number(box.max) || Infinity,
    income: () => (asked ? numberIn(asked.value) : income),
    share: (n) => `${n}${t("% of income")}`,
    blank: t("Not answered")
  }));
  const syncAll = () => lines.forEach(line => line.sync());
  asked?.addEventListener("input", syncAll);
  return syncAll;
}
