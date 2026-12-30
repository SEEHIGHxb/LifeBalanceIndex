// views/week-play.js - the four mini apps of This week, one page each: breathe with Nim at the Still Water
// (#/week/breathe), walk with Kao in the Highlands (#/week/walk), fill the jar with Lumi in the Market (#/week/save),
// and set a bowl with Aun in the Commons for everyone you spent time with (#/week/table).
// The moving pictures are asterism/mini (copied from the mock-ups); this file is their pages: the words, the buttons,
// what is kept (state.js logWeek) and "Change goal". Every picture stands still when the reader asks for no motion,
// and everything drawn on the canvas is also said in words beside it.

import { stateManager } from "../state.js";
import { t, tp } from "../i18n.js";
import { goalTemplate } from "../goals.js";
import { dayKey, daysFrom, mondayOf, weekTotals } from "../week.js";
import { breathe, BREATHS } from "../asterism/mini/breathe.js";
import { nearest, walk } from "../asterism/mini/walk.js";
import { NOTES, save } from "../asterism/mini/save.js";
import { KINDS, table } from "../asterism/mini/table.js";
import { pieceScene } from "../asterism/upright/pieces.js";
import { escapeHtml } from "./helpers.js";
import { mountMotion, writeMotionStyle } from "./motion-mount.js";
import { onAbort } from "./stage.js";
import { chapterOf } from "./news.js";
import { colours, placeOf, still, wakeScenes } from "./place-scene.js";
import { APPS, dayDots, num } from "./week.js";

const MOST_MINUTES = 120, STEP = 5;
const HOW = [["walk", "Walking"], ["mod", "Can still talk"], ["vig", "Out of breath"]];

const totals = () => weekTotals(stateManager.state.weekLog, mondayOf(new Date()));
const today = () => daysFrom(mondayOf(new Date())).indexOf(dayKey(new Date()));

// --- the frame: the place, and a panel in its colour ------------------------------------------------------------------

function frame(goalId, { title = false, aside = "", doing, foot = "", stand = 0, whole = false }) {
  const tmpl = goalTemplate(goalId);
  const place = placeOf(tmpl.aspect);
  const name = t(tmpl.title);
  return `
    <div class="wk-play" style="${colours(place)}" data-play="${tmpl.app}">
      <div class="scene" style="--foot:${stand || place.stand[1]}">${pieceScene(place.kit, `<canvas class="wk-canvas${whole ? " whole" : ""}" aria-hidden="true"></canvas>`)}</div>
      <a class="wk-back" href="#/week"><span aria-hidden="true">‹</span> ${t("Small steps")}</a>
      <div class="wk-panel">
        <div class="wk-where"><span>${t(chapterOf(tmpl.aspect).region)}</span>${aside}</div>
        <h2 class="${title ? "wk-title" : "sr-only"}" tabindex="-1">${name}</h2>
        ${title ? "" : '<p class="wk-tally"></p>'}
        <p class="wk-say" aria-live="polite"></p>
        <div class="wk-doing">${doing}</div>
        <label class="wk-aim" hidden><span></span>
          <input type="range" min="${tmpl.min}" max="${tmpl.max}" step="${tmpl.step}" value="${escapeHtml(stateManager.appGoal(goalId).target)}"></label>
        <div class="wk-foot">${foot}<button type="button" class="linkbtn wk-move" aria-expanded="false">${t("Change goal")}</button></div>
      </div>
    </div>`;
}

const said = (aspect, words) => `${t(placeOf(aspect).keeper)}: ${words}`;
function tally(root, goalId, now, goal) {
  const [before, after] = tp(APPS[goalId].words, { n: "\u0000", goal: num(goal) }).split("\u0000");
  root.querySelector(".wk-tally").innerHTML = `<b>${escapeHtml(before)}${escapeHtml(num(now))}</b> <span>${escapeHtml(after.trim())}</span>`;
}

// The goal is moved where it is worked for: its line opens in place of the app's own controls. `moved(target)` redraws
// the picture while it is dragged; it is kept when it is let go.
function bindAim(root, goalId, moved) {
  const open = root.querySelector(".wk-move"), box = root.querySelector(".wk-aim"), doing = root.querySelector(".wk-doing");
  const range = box.querySelector("input");
  const show = () => {
    const words = tp(APPS[goalId].aim, { n: num(range.value) });
    box.querySelector("span").textContent = words;
    range.setAttribute("aria-valuetext", words);
  };
  range.addEventListener("input", () => { show(); moved(Number(range.value)); });
  range.addEventListener("change", () => stateManager.setAppGoal(goalId, Number(range.value)));
  open.addEventListener("click", () => {
    box.hidden = !box.hidden;
    doing.hidden = !box.hidden;
    open.setAttribute("aria-expanded", String(!box.hidden));
    open.textContent = t(box.hidden ? "Change goal" : "Done");
    if (!box.hidden) range.focus();
  });
  show();
}

// --- Still Water: six slow breaths ------------------------------------------------------------------------------------

const breathePage = {
  goal: "breathing",
  markup: () => frame("breathing", {
    title: true,
    aside: dayDots(totals().days),
    doing: '<button type="button" class="pill wk-go wk-hold"><i></i><span></span></button>',
    foot: '<button type="button" class="linkbtn wk-lead"></button>'
  }),
  start(root) {
    const $ = (s) => root.querySelector(s);
    const hold = $(".wk-hold"), lead = $(".wk-lead"), canvas = $(".wk-canvas");
    let phase = "rest";
    const lines = { in: "Breathe in, as the lantern fills.", out: "And slowly out. Let one light go.", rest: "" };
    const words = () => {
      const over = game.done >= BREATHS;
      $(".wk-title").textContent = t(over ? "The water is still." : "Six slow breaths");
      $(".wk-say").textContent = over ? said("mental", t("Six lights, out on the water. That is enough for today."))
        : lines[phase] ? t(lines[phase]) : said("mental", t("Breathe with me. Each breath out lets one light go."));
      hold.lastChild.textContent = t(over ? "Back to my week" : game.led ? "Follow the lantern" : phase === "in" ? "Let go to breathe out" : "Hold to breathe in");
      lead.textContent = t(game.led ? "I'll hold it" : "Lead me");
      lead.hidden = over;
    };
    const game = breathe(canvas, still, {
      air: (a) => writeMotionStyle(hold.firstChild, { transform: `scaleX(${a})` }),   // the button fills with the breath
      change: (to) => { phase = to; words(); },
      done: () => {
        stateManager.logWeek({ type: "breathe" });
        $(".wk-dots").children[today()]?.classList.add("on");
        words();
      }
    });
    for (const el of [hold, canvas]) {
      el.addEventListener("pointerdown", (e) => { el.setPointerCapture(e.pointerId); game.press(true); });
      for (const up of ["pointerup", "pointercancel"]) el.addEventListener(up, () => game.press(false));
    }
    const isKey = (e) => e.key === " " || e.key === "Enter";
    hold.addEventListener("keydown", (e) => {
      if (!isKey(e) || game.done >= BREATHS) return;
      e.preventDefault();
      game.press(true);
    });
    hold.addEventListener("keyup", (e) => { if (isKey(e)) game.press(false); });
    hold.addEventListener("blur", () => game.press(false));
    hold.addEventListener("contextmenu", (e) => e.preventDefault());   // a long press on a phone
    // The press that ends the sixth breath also clicks: only a new one, at rest, leaves.
    hold.addEventListener("click", () => { if (game.done >= BREATHS && phase === "rest") window.location.hash = "#/week"; });
    lead.addEventListener("click", () => { game.lead(!game.led); words(); });
    bindAim(root, "breathing", () => {});
    words();
    return game.stop;
  }
};

// --- The Highlands: as far up the path as you moved -------------------------------------------------------------------

const walkPage = {
  goal: "moving",
  markup: () => frame("moving", {
    doing: `
          <div class="wk-how" role="radiogroup" aria-label="${escapeHtml(t("How hard was it?"))}">${HOW.map(([how, name], i) =>
    `<label><input type="radio" name="wk-how" value="${how}"${i ? "" : " checked"}><span>${t(name)}</span></label>`).join("")}</div>
          <input type="range" class="wk-add" min="0" max="${MOST_MINUTES}" step="${STEP}" value="0" aria-label="${escapeHtml(t("Minutes you moved today"))}">
          <button type="button" class="pill wk-go"></button>`,
    foot: `<button type="button" class="linkbtn wk-undo">${t("Take the last one back")}</button>`
  }),
  start(root) {
    const $ = (s) => root.querySelector(s);
    const range = $(".wk-add"), go = $(".wk-go"), undo = $(".wk-undo"), canvas = $(".wk-canvas");
    let add = 0, goal = stateManager.appGoal("moving").target, moved = totals().moving;
    const words = (after = false) => {
      const left = goal - moved;
      tally(root, "moving", moved + add, goal);
      range.setAttribute("aria-valuetext", tp("{n} min", { n: add }));
      go.disabled = !add;
      go.textContent = add ? tp("Add {n} minutes", { n: add }) : t("Move Kao up the path");
      undo.hidden = !moved;
      const line = left <= 0 && !add ? t("We made it to the arch! Legs feel good?")
        : add ? tp("{n} minutes? Let's go.", { n: add })
          : after ? tp("{n} minutes to the arch. I'll wait here.", { n: num(left) })
            : t("How long did you move today? Drag me along the path.");
      $(".wk-say").textContent = said("physical", line);
    };
    const set = (n) => {
      add = Math.max(0, Math.min(MOST_MINUTES, Math.round(n / STEP) * STEP));
      range.value = add;
      words();
    };
    const game = walk(canvas, still, () => (moved + add) / goal);
    const drag = (e) => {
      if (!e.buttons) return;
      const r = canvas.getBoundingClientRect();
      set(nearest((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) * goal - moved);
    };
    canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); drag(e); });
    canvas.addEventListener("pointermove", drag);
    range.addEventListener("input", () => set(Number(range.value)));
    go.addEventListener("click", () => {
      if (!add) return;
      stateManager.logWeek({ type: "move", n: add, how: $(".wk-how input:checked").value });
      moved = totals().moving;
      set(0);
      words(true);
      range.focus({ preventScroll: true });   // the button has just been switched off under the reader
    });
    undo.addEventListener("click", () => {
      stateManager.undoWeek("move");
      moved = totals().moving;
      words(true);
      if (undo.hidden) range.focus({ preventScroll: true });
    });
    bindAim(root, "moving", (n) => { goal = n; words(); });
    words();
    return game.stop;
  }
};

// --- The Market: the savings jar --------------------------------------------------------------------------------------

const savePage = {
  goal: "jar",
  markup: () => frame("jar", {
    aside: `<small>${t("No real money moves")}</small>`,
    doing: `<div class="wk-notes">${Object.entries(NOTES).map(([v, colour]) =>
      `<button type="button" data-note="${v}" style="--n:${colour}">฿${num(v)}</button>`).join("")}</div>`,
    foot: `<button type="button" class="linkbtn wk-undo">${t("Take one out")}</button>`
  }),
  start(root) {
    const $ = (s) => root.querySelector(s);
    const undo = $(".wk-undo");
    let goal = stateManager.appGoal("jar").target, week = totals();
    const jar = save($(".wk-canvas"), still, { get notes() { return week.notes; }, goal: { get save() { return goal; } } });
    const words = (after = false) => {
      const left = goal - week.jar;
      tally(root, "jar", week.jar, goal);
      undo.hidden = !week.jar;
      $(".wk-say").textContent = said("finance", left <= 0 ? t("The jar is full! What was it for?")
        : after ? tp("In it goes. ฿{n} left to fill.", { n: num(left) }) : t("Kept something today? I'll put it in the jar."));
    };
    $(".wk-notes").addEventListener("click", (e) => {
      const v = Number(e.target.closest("[data-note]")?.dataset.note);
      if (!v) return;
      stateManager.logWeek({ type: "jar", n: v });
      week = totals();
      jar.add(v);
      words(true);
    });
    undo.addEventListener("click", () => {
      stateManager.undoWeek("jar");
      week = totals();
      jar.undo();
      words();
      if (undo.hidden) $("[data-note]").focus({ preventScroll: true });
    });
    bindAim(root, "jar", (n) => { goal = n; jar.refill(); words(); });
    words();
    return jar.stop;
  }
};

// --- The Commons: the long table ---------------------------------------------------------------------------------------

// Who a bowl is for, and what Aun says as it is set.
const WHO = {
  family: ["Family", "Family. I'll keep theirs warm."],
  friend: ["Friend", "A friend! A big spoon for them, then."],
  work: ["Work or school", "Good company makes a long day shorter."],
  other: ["Someone else", "There's always room for one more."]
};

const tablePage = {
  goal: "table",
  markup: () => frame("table", {
    whole: true,
    stand: 0.925,   // the table's near leg stands lower than the keeper does
    aside: `<small>${t("A long call counts too")}</small>`,
    doing: `<div class="wk-who">${KINDS.map(who =>
      `<button type="button" data-who="${who}"><img src="./asterism/mini/art/bowl-${who}.webp" alt="" width="180" height="114">${t(WHO[who][0])}</button>`).join("")}</div>`,
    foot: `<button type="button" class="linkbtn wk-undo">${t("Take one back")}</button>`
  }),
  start(root) {
    const $ = (s) => root.querySelector(s);
    const undo = $(".wk-undo");
    let goal = stateManager.appGoal("table").target, week = totals();
    const game = table($(".wk-canvas"), still, { get bowls() { return week.bowls; }, goal: { get table() { return goal; } } });
    const words = (who = null) => {
      const n = week.bowls.length;
      tally(root, "table", n, goal);
      undo.hidden = !n;
      $(".wk-say").textContent = said("relationships", n >= goal && (!who || n === goal) ? t("The table is full. Come and eat with me.")
        : who ? t(WHO[who][1]) : t("Who did you spend time with today? I'll set them a bowl."));
    };
    $(".wk-who").addEventListener("click", (e) => {
      const who = e.target.closest("[data-who]")?.dataset.who;
      if (!who) return;
      stateManager.logWeek({ type: "bowl", who });
      week = totals();
      game.add(who);
      words(who);
    });
    undo.addEventListener("click", () => {
      stateManager.undoWeek("bowl");
      week = totals();
      game.undo();
      words();
      if (undo.hidden) $("[data-who]").focus({ preventScroll: true });
    });
    bindAim(root, "table", (n) => { goal = n; words(); });
    words();
    return game.stop;
  }
};

export const PLAYS = Object.freeze({ breathe: breathePage, walk: walkPage, save: savePage, table: tablePage });

export function renderPlay(containerId, _state, which) {
  const container = document.getElementById(containerId);
  const page = PLAYS[which];
  if (!container || !page) return;
  container.innerHTML = page.markup();
  const root = container.querySelector(".wk-play");
  const scope = mountMotion();
  wakeScenes(root, scope.signal);
  const stop = page.start(root);
  onAbort(scope.signal, stop);
}
