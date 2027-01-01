// A line to drag for a number (owner, 2026-12-23: "the user doesn't need to input the numbers"), with the number
// itself in a box beside it, to type instead. Small on purpose, and no − and + (owner, same day: "too big of
// section ... the plus and minus icons really unnecessary"): in a form the question's name and its box share a row,
// the line under them; where there is room all three do; in a chat, whose card asks the question, the line and the
// box do. One control for the keepers' chats
// (lumi-chat/chat.js) and the app's own forms (views/number-lines.js): it is put around the number's own box, which
// stays the only place the answer is kept.
//
// Blank first, as every question here: until it is touched the line shows a hollow handle and the box is empty, so
// nobody passes a number they did not choose. The line covers the usual answers in steps that grow with the amount;
// a number beyond its end, or between two steps, can be typed.

// [from, to, step], each piece starting where the one before it ends.
const MONEY = [[0, 100000, 1000], [100000, 200000, 5000], [200000, 500000, 10000], [500000, 1000000, 50000]];
const SMALL_MONEY = [[0, 20000, 500], [20000, 100000, 1000], ...MONEY.slice(1)];
// start: where the hollow handle waits.
export const LINES = {
  age: { pieces: [[15, 100, 1]], start: 30 },
  income: { pieces: MONEY, start: 20000 },
  savings: { pieces: SMALL_MONEY, start: 0, ofIncome: true },   // ends at the income once that is known
  height: { pieces: [[130, 200, 1]], start: 165 },
  weight: { pieces: [[30, 150, 1]], start: 60 },
  sleep: { pieces: [[0, 16, 0.5]], start: 7 },
  vegetables: { pieces: [[0, 15, 1]], start: 3 },
  water: { pieces: [[0, 5, 0.1]], start: 1.5 },
  plastics: { pieces: [[0, 50, 1]], start: 10 },
  days: { pieces: [[0, 7, 1]], start: 3 },
  minutes: { pieces: [[5, 180, 5]], start: 30 }
};

const HUNDREDTHS = 100;
const tidy = (n) => Math.round(n * HUNDREDTHS) / HUNDREDTHS;   // 0.1 + 0.2 is 0.3 here
export const grouped = (n) => Number(n).toLocaleString("en-US");
const THAI_ZERO = "๐".charCodeAt(0);
export function numberIn(text) {
  const plain = String(text ?? "").replace(/[,\s]/g, "").replace(/[๐-๙]/g, (d) => d.charCodeAt(0) - THAI_ZERO);
  return plain === "" || !Number.isFinite(Number(plain)) ? null : Number(plain);
}

// Every number the line stops at, lowest first. income: the savings line stops at all of it.
export function stopsOf({ pieces, ofIncome = false }, income = null) {
  const stops = pieces.flatMap(([from, to, step], i) =>
    Array.from({ length: Math.round((to - from) / step) + (i ? 0 : 1) }, (_, k) => tidy(from + (k + (i ? 1 : 0)) * step)));
  if (!ofIncome || !(income > 0) || income > stops.at(-1)) return stops;
  return [...stops.filter((s) => s < income), income];
}
// The stop nearest to a number, by its place in the list.
export function nearestStop(stops, value) {
  return stops.reduce((best, s, i) => (Math.abs(s - value) < Math.abs(stops[best] - value) ? i : best), 0);
}
// The next stop above (1) or below (-1) a number, or null at the end of the line.
export function stopBeside(stops, value, way) {
  return (way > 0 ? stops.find((s) => s > value) : stops.findLast((s) => s < value)) ?? null;
}

const make = (tag, className, props = {}) => Object.assign(document.createElement(tag), { className, ...props });

// Puts a line around a number's box (an <input> already in the page). line: one of LINES. label: the question, for a
// screen reader. max: the largest number the box takes. income(): the income now, for the savings line. unit(n): a
// number with its unit in words ("3 days"), where the question does not name the unit. share(percent): "10% of
// income". blank: said while there is no answer. title: the question's own label, to stand in the line's first row.
// Returns { el, sync }: sync() after the box was filled by a script.
export function attachNumberLine(input, { line, label, title = null, max = Infinity, income = () => null, unit = null, share = null, blank = "–" }) {
  const spec = LINES[line];
  const el = make("div", title ? "number-line has-title" : "number-line"), row = make("div", "nl-row");
  const name = make("div", "nl-name"), track = make("div", "nl-track");
  const under = make("p", "nl-under");
  const range = make("input", "nl-range", { type: "range", min: "0", step: "1" });
  const [low, high] = ["nl-low", "nl-high"].map((end) => make("span", end));
  for (const end of [low, high]) end.setAttribute("aria-hidden", "true");
  range.setAttribute("aria-label", label);
  if (!input.labels?.length && !input.hasAttribute("aria-label")) input.setAttribute("aria-label", label);
  input.before(el);
  name.append(...(title ? [title] : []), under);
  track.append(low, range, high);
  row.append(name, input, track);
  el.append(row);
  input.placeholder = "–";
  let stops = [];

  function sync() {
    const known = income(), value = numberIn(input.value);
    stops = stopsOf(spec, known);
    range.max = String(stops.length - 1);
    range.value = String(nearestStop(stops, value ?? spec.start));
    el.style.setProperty("--at", String(Number(range.value) / Math.max(stops.length - 1, 1)));
    el.classList.toggle("is-empty", value === null);
    range.setAttribute("aria-valuetext", value === null ? blank : (unit?.(grouped(value)) ?? grouped(value)));
    low.textContent = grouped(stops[0]);
    high.textContent = `${grouped(stops.at(-1))}${stops.at(-1) < max && !(spec.ofIncome && known > 0) ? "+" : ""}`;
    const part = share && spec.ofIncome && known > 0 && value !== null ? share(Math.round((value / known) * 100)) : "";
    const n = value === null ? "" : grouped(value);
    under.textContent = part || (unit ? unit(n).replace(n, "").trim() : "");
    under.hidden = !under.textContent && !spec.ofIncome;   // the share comes and goes: its place stays
  }
  // The answer goes into the box as if typed, so whoever listens to the box hears of it.
  function set(value) {
    input.value = input.type === "number" ? String(value) : grouped(value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  const atHandle = () => set(stops[Number(range.value)]);
  function move(way) {
    const value = numberIn(input.value);
    const next = value === null ? stops[nearestStop(stops, spec.start)] : stopBeside(stops, value, way);
    if (next !== null) set(next);
  }

  input.addEventListener("input", sync);
  input.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    move(e.key === "ArrowUp" ? 1 : -1);
  });
  range.addEventListener("input", (e) => { e.stopPropagation(); atHandle(); });
  range.addEventListener("change", (e) => e.stopPropagation());
  // A press on the waiting handle itself, or a key that leaves it where it is, is an answer too.
  const settle = () => { if (numberIn(input.value) === null) atHandle(); };
  range.addEventListener("pointerup", settle);
  range.addEventListener("keydown", (e) => { if (/^(Arrow|Home|End|Page)/.test(e.key)) setTimeout(settle); });
  sync();
  return { el, sync };
}
