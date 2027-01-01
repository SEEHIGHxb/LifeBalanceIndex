// Lumi chat: a cozy dialogue box with a portrait, typed lines and answer choices.
// One instance per speaker: createLumiChat() builds the DOM once; open() resumes
// where the visitor left off, so Esc never loses an answer. Lumi's Market script is
// the default; island keepers pass their own script (no portrait until their art exists).

import { STEPS, EXPRESSIONS, RESULT_NOTE } from "./script.js";
import { openDirectRoute } from "../direct-route.js";
import { prefersReducedMotion } from "../motion.js";
import { attachNumberLine, grouped, numberIn } from "../number-line.js";

const ASSETS = new URL("../../assets/", import.meta.url);
const CHARS_PER_SECOND = 40;
const LUMI_SCRIPT = { name: "Lumi", steps: STEPS, expressions: EXPRESSIONS, resultNote: RESULT_NOTE };
let instances = 0;
// t: the page's translator for the chat's own buttons and labels (A2 passes its EN/TH one).
const inWords = ([one, many], n, t) => t(n === "1" ? one : many, { n });   // "1 day", "3 days"
const plain = (text, vars = {}) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
// A statement in quotes; a form field ("Age") as it is.
const quote = (text, field) => (field ? text : `“${text}”`);
// A run of text with its first `shown` letters seen and the rest laid out but unseen (a line being
// typed). A Thai vowel or tone mark never parts from the letter it sits on.
function typedRun(text, shown) {
  while (shown > 0 && shown < text.length && /\p{M}/u.test(text[shown])) shown += 1;
  if (shown >= text.length) return [text];
  const rest = Object.assign(document.createElement("span"), { className: "lumi-unsaid", textContent: text.slice(Math.max(shown, 0)) });
  return shown > 0 ? [text.slice(0, shown), rest] : [rest];
}
// Thai has no spaces between words, so the browser breaks its lines with a word list and can split a
// word such as สัตว์เลี้ยง or แบ่งปัน. Thai goes in phrase by phrase (split at its spaces, ๆ kept with the
// word before it), and lines break only between phrases. A line is laid out whole from its first
// letter, so a word never jumps to the next line halfway through being typed.
function setPhrased(el, text, shown = text.length) {
  if (document.documentElement.lang !== "th") { el.replaceChildren(...typedRun(text, shown)); return; }
  let start = 0;
  el.replaceChildren(...text.split(/ (?!ๆ)/).flatMap((phrase, i) => {
    const span = document.createElement("span");
    span.className = "lumi-phrase";
    span.append(...typedRun(phrase, shown - start));
    start += phrase.length + 1;
    return i ? [" ", span] : [span];
  }));
}

// The words that tell a question from its neighbours, picked out (a step's marks: a pattern).
function markWords(el, marks) {
  const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), found = [];
  while (texts.nextNode()) found.push(texts.currentNode);
  for (const node of found) {
    const said = node.data.match(marks) ?? [], rest = node.data.split(marks);
    node.replaceWith(...rest.flatMap((part, i) => (said[i] ? [part, Object.assign(document.createElement("mark"), { textContent: said[i] })] : [part])));
  }
}

// focusLayout: questions and the summary take the centre of the screen (statement top
// centre, choices below it); spoken lines stay in the bottom box. A2 opts in.
// saved / onSave: save and come back (shared/progress.js). saved is an earlier snapshot to resume
// from; onSave(snapshot) runs on every move with { index, answers: { id: value }, done }.
// A script may also give its questions a count ([n, of]) and its own recap(answers) → { lines,
// fact } to end on (shared/lumi-chat/keeper-chat.js) in place of the list of answers.
// A question may be a form field (field: true, shown as the app labels it, without quotes) and may
// be a number (input: { kind: "number", min, max, line, unit, income }) instead of a choice: a box and a Next
// button, with its line to drag (shared/number-line.js), checked against the app's range
// with the app's own messages.
// kept: () => true once the answers are the app's own (shared/progress.js answersKept): the chat then opens on its
// recap, with what the app holds, and Back changes nothing.
// fixAction: { label, show(), act() }, a quiet button on the summary that leads to the list of answers.
// extraAction: { label, show(), act() }, an extra first button on the summary (the region pages' "See your
// star"): shown when show() is true once the summary is saved; a click closes the chat, then act() runs.
export function createLumiChat({ onClose, onResult, closeLabel = "Back to the Market", script = LUMI_SCRIPT, focusLayout = false, t = plain, saved = null, onSave = null, kept = () => false, fixAction = null, extraAction = null } = {}) {
  const { name, steps: STEPS, expressions: EXPRESSIONS = null, resultNote: RESULT_NOTE } = script;
  // A script may word its own summary title (Aun speaks of ยาย and หลาน).
  const resultTitle = script.resultTitle ?? t("What you told {name}", { name });
  const nameId = `lumi-chat-name-${(instances += 1)}`;
  const reduced = prefersReducedMotion();
  const state = { index: 0, answers: {}, done: false, quick: false, open: false, typing: null, returnFocus: null };
  restore(saved);
  const ui = buildDom();
  document.body.append(ui.root);
  ui.portrait.hidden = !EXPRESSIONS;
  ui.root.classList.toggle("no-portrait", !EXPRESSIONS);
  if (EXPRESSIONS) Object.values(EXPRESSIONS).forEach((file) => { new Image().src = new URL(file, ASSETS).href; });

  ui.root.addEventListener("keydown", onKey);
  ui.box.addEventListener("click", (e) => { if (!e.target.closest("button, input, label")) advance(); });
  ui.back.addEventListener("click", goBack);
  ui.close.addEventListener("click", close);
  ui.quick.addEventListener("change", () => { state.quick = ui.quick.checked; });

  function open() {
    if (state.open) return;
    state.open = true;
    state.returnFocus = document.activeElement;
    ui.root.hidden = false;
    ui.root.classList.toggle("is-reduced", reduced);
    if (state.index >= STEPS.length || kept()) state.index = STEPS.length - 1;
    render();
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    stopTyping();
    ui.root.hidden = true;
    state.returnFocus?.focus?.();
    onClose?.();
  }

  function current() { return STEPS[state.index]; }
  // A question with when(get) is asked only while it holds (a session's length after its days); when
  // it does not, the chat passes it by and keeps no answer for it.
  // (Declarations, not consts: restore() runs before this point.)
  function valueOf(id) { return state.answers[id]?.v; }
  function skipped(step) { return step?.type === "question" && typeof step.when === "function" && !step.when(valueOf); }

  // An earlier snapshot back into the chat. Answers are kept by value, so the labels come back in
  // the page's language. Unknown ids and values (a changed script) are dropped, and the chat never
  // resumes past a question that has no answer.
  function restore(snapshot) {
    if (!snapshot || typeof snapshot !== "object") return;
    if (snapshot.kept) return restoreKept(snapshot);
    for (const step of STEPS) {
      if (step.type !== "question") continue;
      const value = snapshot.answers?.[step.id];
      if (step.input) {
        const typed = value === undefined ? null : accept(step.input, value);
        if (typed && !typed.error) state.answers[step.id] = typedAnswer(step, typed.v);
        continue;
      }
      const option = step.options.find((o) => o.v === value);
      if (option) state.answers[step.id] = { v: option.v, label: option.l, statement: step.statement };
    }
    for (const step of STEPS) if (skipped(step)) delete state.answers[step.id];
    if (Number.isInteger(snapshot.index)) state.index = Math.min(Math.max(snapshot.index, 0), STEPS.length - 1);
    const gap = STEPS.findIndex((s) => s.type === "question" && !skipped(s) && !state.answers[s.id]);
    if (gap >= 0 && gap < state.index) state.index = gap;
    while (state.index < STEPS.length - 1 && skipped(STEPS[state.index])) state.index += 1;
    state.done = snapshot.done === true && gap < 0;
  }

  // The app's own answers: shown as they are, even one its later pages set to a number no choice here has, or a
  // question it keeps only the total of (nothing is asked again).
  function restoreKept(snapshot) {
    for (const step of STEPS.filter((s) => s.type === "question")) {
      const v = snapshot.answers?.[step.id];
      if (v === undefined) continue;
      const option = step.options?.find((o) => o.v === v);
      const label = option?.l ?? (v === "" ? t("Not answered") : typeof v === "number" ? grouped(v) : String(v));
      state.answers[step.id] = { v, label, statement: step.statement };
    }
    state.index = STEPS.length - 1;
    state.done = true;
  }

  // A typed answer checked as the app checks its fields: { v } or { error } (the app's messages).
  // Numbers may be typed with commas ("30,000").
  function accept(input, raw) {
    const n = numberIn(raw);
    if (n === null) return { error: t("Enter a number.") };
    const min = input.min ?? -Infinity, max = input.max ?? Infinity;
    if (n < min || n > max) return { error: t("Enter a value between {min} and {max}.", { min: grouped(min), max: grouped(max) }) };
    return { v: n };
  }

  function typedAnswer(step, v) {
    const { unit } = step.input;
    const label = unit ? inWords(unit, grouped(v), t) : grouped(v);
    return { v, label, statement: step.statement };
  }

  function save() {
    onSave?.({ index: state.index, done: state.done,
      answers: Object.fromEntries(Object.entries(state.answers).map(([id, answer]) => [id, answer.v])) });
  }

  // "4 of 10" over a question's statement (also while its reaction shows it muted).
  function showCount(question) {
    const count = question?.count;
    ui.count.hidden = !count;
    ui.count.textContent = count ? t("{n} of {m}", { n: count[0], m: count[1] }) : "";
    return count ? `${ui.count.textContent}. ` : "";
  }

  function render() {
    const step = current();
    const asking = focusLayout && step.type !== "line";
    // During a reaction the last statement stays in its place, quieter, so the card never flashes.
    const reacting = focusLayout && Boolean(step.reaction) && previousQuestion() >= 0;
    ui.root.classList.toggle("is-asking", asking);
    ui.root.classList.toggle("is-reacting", reacting);
    if (ui.card) {
      ui.card.hidden = !asking && !reacting;
      ui.card.classList.toggle("is-muted", reacting);
    }
    if (EXPRESSIONS) {
      ui.portrait.src = new URL(EXPRESSIONS[step.face], ASSETS).href;
      ui.portrait.dataset.face = step.face;
    }
    ui.choices.replaceChildren();
    ui.choices.hidden = true;
    ui.result.hidden = true;
    ui.statement.hidden = true;
    ui.line.hidden = false;
    ui.next.hidden = true;
    ui.back.disabled = previousQuestion() < 0;

    if (step.type === "line") {
      showCount(reacting ? STEPS[previousQuestion()] : null);
      if (reacting) {
        setStatement(STEPS[previousQuestion()]);
        ui.statement.hidden = false;
      }
      say(step.text, () => { ui.next.hidden = false; });
      ui.box.focus();
    } else if (step.type === "question") {
      const counted = showCount(step);
      setStatement(step);
      ui.statement.hidden = false;
      ui.box.focus();   // before say(): with reduced motion, showChoices runs at once and takes focus
      if (focusLayout) {
        // The question and its choices arrive together: the lead appears untyped in the box.
        stopTyping();
        setPhrased(ui.line, step.lead);
        ui.live.textContent = `${counted}${step.lead} ${step.statement}`;
        showChoices();
      } else {
        say(step.lead, showChoices, `${counted}${step.lead} ${step.statement}`);
      }
    } else {
      showCount(null);
      showResult();
    }
    save();
  }

  function setStatement({ statement, field, marks }) {
    setPhrased(ui.statement, quote(statement, field));
    if (marks) markWords(ui.statement, marks);
  }

  function say(text, done, spoken = text) {
    stopTyping();
    ui.live.textContent = spoken;
    if (reduced) {
      setPhrased(ui.line, text);
      done();
      return;
    }
    const start = performance.now();
    let drawn = -1;
    const tick = (now) => {
      const count = Math.min(text.length, Math.floor(((now - start) / 1000) * CHARS_PER_SECOND));
      if (count !== drawn) setPhrased(ui.line, text, (drawn = count));
      if (count < text.length) {
        state.typing = { frame: requestAnimationFrame(tick), text, done };
      } else {
        state.typing = null;
        done();
      }
    };
    state.typing = { frame: requestAnimationFrame(tick), text, done };
  }

  function stopTyping() {
    if (state.typing) cancelAnimationFrame(state.typing.frame);
    state.typing = null;
  }

  function finishTyping() {
    const { text, done } = state.typing;
    stopTyping();
    setPhrased(ui.line, text);
    done();
  }

  function showChoices() {
    const step = current();
    const chosen = state.answers[step.id];
    if (step.input) return showEntry(step, chosen);
    step.options.forEach((option, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "lumi-choice";
      button.innerHTML = `<span class="lumi-key" aria-hidden="true">${i + 1}</span><span>${option.l}${option.note ? `<small class="lumi-note">${option.note}</small>` : ""}</span>`;
      if (chosen?.v === option.v) button.setAttribute("aria-pressed", "true");
      button.addEventListener("click", () => choose(option));
      ui.choices.append(button);
    });
    ui.choices.hidden = false;
    ui.choices.focus();
  }

  // A typed question: the box (named by the field), Next, and the app's message when the answer
  // does not fit. Enter sends it; an earlier answer is filled in when coming back.
  function showEntry(step, chosen) {
    const form = document.createElement("form");
    form.className = "lumi-entry";
    form.noValidate = true;
    const box = document.createElement("input");
    Object.assign(box, { type: "text", className: "lumi-input", inputMode: "decimal", autocomplete: "off",
      value: chosen ? grouped(chosen.v) : "" });
    box.setAttribute("aria-label", step.statement);
    const error = document.createElement("p");
    Object.assign(error, { className: "lumi-error", id: `${nameId}-error`, hidden: true });
    error.setAttribute("role", "alert");
    box.setAttribute("aria-describedby", error.id);
    const send = document.createElement("button");
    Object.assign(send, { type: "submit", className: "lumi-choice lumi-send", textContent: t("Next") });
    form.append(box, send, error);
    form.addEventListener("input", () => { error.hidden = true; box.removeAttribute("aria-invalid"); });   // what was wrong is being put right
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const typed = accept(step.input, box.value);
      if (typed.error) {
        error.textContent = typed.error;
        error.hidden = false;
        box.setAttribute("aria-invalid", "true");
        box.focus();
        return;
      }
      state.answers[step.id] = typedAnswer(step, typed.v);
      advance();
    });
    addLine(step, box);
    ui.choices.append(form);
    ui.choices.hidden = false;
    box.focus();
  }

  function addLine({ input, statement }, box) {
    attachNumberLine(box, { line: input.line, label: statement, max: input.max, blank: t("Not answered"),
      income: () => valueOf(input.income) ?? null, share: (n) => `${n}${t("% of income")}`,
      unit: input.unit ? (n) => inWords(input.unit, n, t) : null });
    box.form.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.target.type !== "range") return;   // the other boxes send it by themselves
      e.preventDefault();
      box.form.requestSubmit();
    });
  }

  function choose(option) {
    const step = current();
    state.answers[step.id] = { v: option.v, label: option.l, statement: step.statement };
    advance();
  }

  function advance() {
    if (state.typing) return finishTyping();
    const step = current();
    if (step.type === "question" && !state.answers[step.id]) return;
    if (step.type === "result") return;
    let next = state.index + 1;
    while ((state.quick && STEPS[next]?.reaction) || skipped(STEPS[next])) {
      if (skipped(STEPS[next])) delete state.answers[STEPS[next].id];
      next += 1;
    }
    state.index = next;
    render();
  }

  function previousQuestion() {
    if (kept()) return -1;
    for (let i = state.index - 1; i >= 0; i -= 1) {
      if (STEPS[i].type === "question" && !skipped(STEPS[i])) return i;
    }
    return -1;
  }

  function goBack() {
    const target = previousQuestion();
    if (target < 0) return;
    state.index = target;
    render();
  }

  function showResult() {
    stopTyping();
    state.done = true;
    ui.line.hidden = !focusLayout;   // focus layout: the closing line stays in the box under the summary card
    // Reopened on a finished chat, nothing has been said yet: the box shows the closing line again.
    if (focusLayout && !ui.line.textContent.trim()) {
      const closing = STEPS.slice(0, state.index).reverse().find((s) => s.type === "line");
      if (closing) setPhrased(ui.line, closing.text);
    }
    ui.live.textContent = `${resultTitle}.`;
    const list = ui.result.querySelector("ul");
    // A script's own recap (the app's words for the area) takes the place of the list of answers.
    const recap = script.recap?.(state.answers) ?? null;
    list.hidden = Boolean(recap);
    ui.recap.hidden = !recap;
    if (recap) {
      const paragraph = (text, className = "") => {
        const p = Object.assign(document.createElement("p"), { className });
        setPhrased(p, text);
        return p;
      };
      ui.recap.replaceChildren(...recap.lines.map((line) => paragraph(line)), paragraph(recap.fact, "lumi-fact"));
      ui.live.textContent = `${resultTitle}. ${recap.lines.join(" ")}`;
    }
    list.replaceChildren(...STEPS.filter((s) => s.type === "question" && !skipped(s)).map((s) => {
      const item = document.createElement("li");
      const answer = state.answers[s.id];
      item.innerHTML = `<span class="lumi-result-q"></span><strong></strong>`;
      setPhrased(item.firstChild, quote(s.statement, s.field));
      item.lastChild.textContent = answer ? answer.label : t("Not answered");
      return item;
    }));
    if (ui.fix) ui.fix.hidden = !fixAction.show();
    if (ui.extra) {
      save();   // so show() reads this summary's answers
      ui.extra.hidden = !extraAction.show();
    }
    ui.result.hidden = false;
    ui.result.querySelector(".lumi-result-actions button:not([hidden])").focus();
    onResult?.(state.answers);
  }

  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    const onControl = e.target.closest("button, input");
    if (e.target.closest(".lumi-entry")) return;   // typing an answer: digits and arrows are the box's
    const choiceButtons = [...ui.choices.querySelectorAll("button")];
    if (!ui.choices.hidden && /^[1-9]$/.test(e.key)) {
      const pick = choiceButtons[Number(e.key) - 1];
      if (pick) { e.preventDefault(); pick.click(); }
      return;
    }
    if (!ui.choices.hidden && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const at = choiceButtons.indexOf(document.activeElement);
      const step = e.key === "ArrowDown" ? 1 : -1;
      const next = at < 0 ? (step > 0 ? 0 : choiceButtons.length - 1) : (at + step + choiceButtons.length) % choiceButtons.length;
      choiceButtons[next].focus();
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && !onControl) {
      e.preventDefault();
      advance();
    }
  }

  function buildDom() {
    const root = document.createElement("div");
    root.className = "lumi-chat";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-labelledby", nameId);
    root.innerHTML = `
      <img class="lumi-portrait" alt="" />
      <div class="lumi-box" tabindex="-1">
        <div class="lumi-name" id="${nameId}">${name}</div>
        <p class="lumi-line" aria-hidden="true"></p>
        <p class="lumi-count" aria-hidden="true" hidden></p>
        <p class="lumi-statement" aria-hidden="true" hidden></p>
        <div class="lumi-result" hidden>
          <h2>${resultTitle}</h2>
          <div class="lumi-recap" hidden></div>
          <ul></ul>
          <p class="lumi-note"${RESULT_NOTE ? "" : " hidden"}>${RESULT_NOTE ?? ""}</p>
          <div class="lumi-result-actions">
            <button type="button" class="lumi-button is-quiet" data-act="direct">${t("See the direct way")}</button>
            <button type="button" class="lumi-button is-quiet" data-act="close">${closeLabel}</button>
          </div>
        </div>
        <span class="lumi-next" aria-hidden="true" hidden>▼</span>
        <div class="lumi-live sr-only" aria-live="polite"></div>
        <div class="lumi-controls">
          <button type="button" class="lumi-small" data-act="back">${t("← Back")}</button>
          <label class="lumi-small"><input type="checkbox" data-act="quick" /> ${t("Quick mode")}</label>
          <button type="button" class="lumi-small" data-act="close-x">${t("Close · Esc")}</button>
        </div>
      </div>
      <div class="lumi-choices" role="group" aria-label="${t("Your answer")}" tabindex="-1" hidden></div>`;
    const q = (sel) => root.querySelector(sel);
    // Focus layout: the statement and the summary live in a card above the box, and the
    // choices stack under the card in one column, so a two-line statement never covers them.
    let card = null;
    if (focusLayout) {
      card = document.createElement("div");
      card.className = "lumi-card";
      card.hidden = true;
      card.append(q(".lumi-count"), q(".lumi-statement"), q(".lumi-result"));
      const stage = document.createElement("div");
      stage.className = "lumi-stage";
      stage.append(card, q(".lumi-choices"));
      q(".lumi-box").after(stage);
    }
    root.querySelector('[data-act="direct"]').addEventListener("click", () => openDirectRoute(t));
    root.querySelector('[data-act="close"]').addEventListener("click", () => close());
    let extra = null;
    const fix = fixAction && Object.assign(document.createElement("button"), { type: "button", className: "lumi-button is-quiet", hidden: true, textContent: fixAction.label });
    fix?.addEventListener("click", () => fixAction.act());
    if (fix) q(".lumi-result-actions").prepend(fix);
    if (extraAction) {
      extra = Object.assign(document.createElement("button"), { type: "button", className: "lumi-button is-star", hidden: true, textContent: extraAction.label });
      extra.dataset.act = "extra";
      extra.addEventListener("click", () => { close(); extraAction.act(); });
      q(".lumi-result-actions").prepend(extra);
    }
    return {
      root, fix,
      card,
      extra,
      portrait: q(".lumi-portrait"),
      box: q(".lumi-box"),
      line: q(".lumi-line"),
      count: q(".lumi-count"),
      statement: q(".lumi-statement"),
      result: q(".lumi-result"),
      recap: q(".lumi-recap"),
      next: q(".lumi-next"),
      live: q(".lumi-live"),
      choices: q(".lumi-choices"),
      back: q('[data-act="back"]'),
      quick: q('[data-act="quick"]'),
      close: q('[data-act="close-x"]')
    };
  }

  return { open, close, isOpen: () => state.open };
}
