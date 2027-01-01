// The upright version, playable (AGREEMENT.md sections 91 to 93): the first page is Lumi among the eight low stars; a
// swipe up brings the places, one screen each. "Start here" on a phone asks that place's own questions, its keeper beside
// them; then its star comes up and lights over the lake, among the others; the eighth joins them all. Answers are kept as
// they are given (answers.js), so a visitor comes back to the same question. Lumi's own are the five opening ones: they
// light no star and lead to "Where first?". On a computer the nine stand side by side, and "Start here" goes to the
// place's own wide scene with its questions already open (place.html?talk=1). A tablet or a small window, for
// which the wide scenes are not drawn, asks here too. The keepers talk as they ask (talk.js, bust.js), and once a place is
// done its keeper says goodbye in their own scene before the star rises.
// ?lang=en|th, ?at=lake|<place>, ?screen=welcome|before|ask|bye|star|all|mine|answers, ?q=<question number>, ?lit=<places shown as lit>
import { LAKE, TALL } from "./places.js";
import { lakeScene, moveLake } from "./lake.js";
import { movePieces, pieceScene } from "./pieces.js";
import { movePaintings } from "./wide.js";
import { ENDING, loadWords, phrases, sentence, translator } from "./words.js";
import { answersOf, canChange, characterOf, firstOpen, isDone, keep, progressOf, questionsOf, recapOf, settleFix } from "./answers.js";
import { helplines, minePage } from "./mine.js";
import { bustMarkup, wake } from "./bust.js";
import { TALK, goodbye, lineAt } from "./talk.js";
import { keepLang, openResults, smallLinks, startLang } from "./host.js";
import { createMotionButton } from "../shared/motion-button.js";
import { prefersReducedMotion } from "../shared/motion.js";
import { PLACES } from "../shared/places.js";
import { settleAnswers } from "../shared/progress.js";
import { attachNumberLine, grouped, numberIn } from "../shared/number-line.js";

const query = new URLSearchParams(location.search), ROOT = new URL("../", import.meta.url).href;
const STAR = '<path d="M12 1l2.6 7.2L22 6.6l-4.6 5.4L22 17.4l-7.4-1.6L12 23l-2.6-7.2L2 17.4 6.600 12 2 6.600l7.400 1.600z"/>';
const star = (lit = true) => `<svg viewBox="0 0 24 24" aria-hidden="true"${lit ? ' class="lit"' : ""}>${STAR}</svg>`;
const WAVE = [1, 2, 3, 4, 3, 4, 3, 5], WAVE_MS = 200, NEXT_MS = 260, TAP = 44, LONG = 88;

const app = document.getElementById("app"), top = document.querySelector(".top");
const ALL = [LAKE, ...TALL], isLake = (p) => p === LAKE;
const shown = new Set((query.get("lit") ?? "").split(","));   // for looking at a later moment
// q: the question's id; fix: it is changed on its own, from the list of answers; fresh: the place whose star lights as the next screen opens.
const state = { lang: startLang, at: Math.max(0, ALL.findIndex((p) => [p.id, p.chat].includes(query.get("at")))), screen: "welcome", q: null, fix: false, fresh: null };
const t = translator(() => state.lang), say = (s) => sentence(s, state.lang);
const marked = (q) => (q.marks ? say(t(q.statement)).replace(q.marks, "<mark>$&</mark>") : say(t(q.statement)));   // family or friends, picked out
const isWide = () => innerWidth >= 900 && innerHeight >= 560 && innerWidth > innerHeight;
const MOUSE = matchMedia("(min-width: 1000px) and (min-height: 560px) and (hover: hover) and (pointer: fine)");   // what the wide places are drawn for
const place = () => ALL[state.at];
const isLit = (p) => isDone(p) || shown.has(p.id);
const litCount = () => TALL.filter(isLit).length, isWhole = () => TALL.every(isLit);
const calm = prefersReducedMotion();
document.body.classList.toggle("calm", calm);
const stopped = (is) => document.body.classList.toggle("stopped", is);   // what the stylesheet moves stops too
const motion = createMotionButton({ t: (s) => t(s), onChange: stopped });
stopped(motion.paused());
const still = () => calm || motion.paused();

const BEFORE = ["Answer one place at a time. Take a break and pick it up again.", "About 80 short questions in nine places", "Your answers stay on this device. No account needed."];
const colours = (p) => `--deep:${p.deep};--key:${p.key}`;
const button = (words, does, kind = "go") => `<button class="${kind}" type="button" ${does}>${words}</button>`;
const keeperAt = (p, [x, y], tall) => `<div class="keeper" style="left:${x * 100}%;top:${y * 100}%;height:${tall}%"><img data-poses="${ROOT}upright/kit/${p.kit}/keeper-" loading="lazy" src="${ROOT}upright/kit/${p.kit}/keeper-1.webp" alt=""></div>`;
const lake = (more = {}) => lakeScene({ lit: TALL.map(isLit), keys: TALL.map((x) => x.key), joined: isWhole(), ...more });
// A place's picture: its upright scene in pieces, or, side by side, the strip of its wide painting (tools/phone-cuts.py),
// whose "Start here" opens that same wide place. small: a tile in the list.
function scene(p, tall = 46, { small = false, keeper = true } = {}) {
  if (isLake(p)) return lake({ lumi: keeper });
  const own = !isWide(), who = keeper ? own ? keeperAt(p, p.stand, small ? p.stand[2] * 1.15 : p.stand[2]) : keeperAt(p, p.foot, tall) : "";
  if (own && !small) return `<div class="scene" style="--foot:${p.stand[1]}">${pieceScene(p.kit, who)}</div>`;
  if (own) return `<div class="scene" style="--foot:${p.stand[1]}"><div class="cut" style="--ratio:0.6667"><img class="painting" loading="lazy" src="${ROOT}upright/kit/${p.kit}/small.webp" alt="" style="translate:-50% 0">${who}</div></div>`;
  return `<div class="scene" style="--foot:${p.foot[1]}"><div class="cut"><img class="painting" data-living="${p.kit}" data-maps="${ROOT}upright/kit/${p.kit}/wide" data-scale="1.488" src="${ROOT}upright/kit/${p.kit}/wide.webp" alt="" style="translate:-50% 0">${who}</div></div>`;
}
const move = () => { moveLake(app, still); movePieces(app, still); movePaintings(app, still); };
const mine = (pair) => pair[state.lang === "th" ? 1 : 0], own = (pair) => phrases(mine(pair));
let keeper = null;   // who asks now (bust.js)

// The one button of a place's panel: start, carry on where it was left, look at its star, or go on to the next place.
function onward(p) {
  const next = TALL.find((x) => !isLit(x));
  if (isLake(p) && isWhole()) return isDone(LAKE) ? openResults ? button(t("See your results"), "data-results") : button(t("See your eight stars"), "data-all") : button(t("Last: five about you"), 'data-start="lake"');
  if (isLake(p) && isDone(p)) return button(t("Next: {name}", { name: t(next.name) }), `data-start="${next.id}"`);
  if (isLit(p)) return button(t("See your star"), MOUSE.matches ? `data-start="${p.id}"` : `data-mine="${p.id}"`);
  return button(t(progressOf(p).answered ? "Carry on" : "Start here"), `data-start="${p.id}"`);
}
function words(p) {
  const { hook, line } = isLake(p) && isWhole() ? ENDING : p, { answered, total } = progressOf(p), half = answered && !isDone(p);
  return `${isLake(p) ? "" : `<p class="where">${star()}${t(p.name)} · ${half ? t("{n} of {m} answered", { n: answered, m: total }) : t(p.area)}</p>`}<h2 class="hook">${own(hook)}</h2>${line ? `<p class="line">${own(line)}</p>` : ""}${onward(p)}${isLake(p) && isWide() ? smallLinks(t) : ""}`;
}

function drawTop() {
  const back = top.querySelector(".back"), stars = top.querySelector(".stars"), lang = top.querySelector(".lang");
  back.hidden = state.screen === "welcome"; back.textContent = "←"; back.setAttribute("aria-label", t("Back"));
  top.querySelector(".brand").hidden = !back.hidden;
  top.querySelector(".brand span").textContent = t("Eight parts of your life");
  stars.innerHTML = TALL.map((p) => star(isLit(p))).join("");
  stars.setAttribute("aria-label", t("{n} of 8 stars", { n: litCount() }));
  lang.textContent = state.lang === "th" ? "EN" : "ไทย";
  motion.show();
  document.documentElement.lang = state.lang;
  document.title = t("Asterism: Life Balance Index");
  document.body.classList.toggle("wide", isWide());
  document.body.classList.toggle("asking", state.screen !== "welcome");
  document.body.classList.toggle("listing", state.screen === "all");
  document.body.style = colours(state.screen === "star" ? LAKE : place());
}

const screens = {
  welcome() {
    if (isWide()) {
      app.innerHTML = `<div class="row">${ALL.map((p, i) => `<section class="strip${i === state.at ? " open" : ""}" data-i="${i}" style="${colours(p)}" tabindex="${i === state.at ? -1 : 0}" aria-label="${t(p.name)}">
        ${scene(p, 34)}<div class="panel">${words(p)}</div><div class="name" aria-hidden="true">${star()}${t(p.name)}</div></section>`).join("")}</div>`;
      move();
      const open = (el) => { if (el && !el.classList.contains("open")) { state.at = Number(el.dataset.i); app.querySelectorAll(".strip").forEach((s) => { s.classList.toggle("open", s === el); s.tabIndex = s === el ? -1 : 0; }); greet(); } };
      app.querySelectorAll(".strip").forEach((s) => { s.addEventListener("pointerenter", () => open(s)); s.addEventListener("focus", () => { open(s); s.querySelector(".go").focus(); }); s.addEventListener("click", () => open(s)); });
      greet();
      return;
    }
    app.innerHTML = `<div class="reel">${ALL.map((p) => `<section class="place${isLake(p) ? " first" : ""}" style="${colours(p)}">${scene(p, 46)}
      <div class="panel">${words(p)}<div class="more"><span>${t(isLake(p) && !isDone(p) ? "No account needed" : "Swipe up for more")}</span><button type="button" data-all>${t("See all eight")}</button></div></div></section>`).join("")}</div>`;
    const reel = app.firstElementChild;
    move();
    reel.scrollTop = state.at * reel.clientHeight;
    greet();
    reel.addEventListener("scroll", () => {
      const at = Math.min(ALL.length - 1, Math.round(reel.scrollTop / reel.clientHeight));
      if (at === state.at) return;
      state.at = at;
      document.body.style = colours(place());
      history.replaceState(moment(), "");   // coming back lands on the same place
      greet();
    }, { passive: true });
  },
  ask() {
    const p = place(), all = questionsOf(p), q = all.find((x) => x.id === state.q) ?? all.find((x) => x.id === firstOpen(p)), given = answersOf(p)[q.id];
    const [n, m] = q.count, words = t(q.statement);
    const line = given === undefined && !state.fix ? lineAt(p.chat, all, q) : null, lead = t(q.lead, {}, p.keeper);   // coming back to an answer, only the question
    const bubbles = `${line ? `<p class="says talk">${say(mine(line))}</p>` : ""}<p class="says" id="lead">${say(lead)}</p>`;
    const steps = state.fix ? "" : `<div class="steps" role="img" aria-label="${t("{n} of {m}", { n, m })}">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? "done" : ""}"></i>`).join("")}</div>`;
    const panel = `${steps}
      <h1 class="q${words.length > LONG ? " long" : ""}" tabindex="-1" aria-describedby="chat">${marked(q)}</h1>${q.options
    ? `<div class="answers">${q.options.map((o, i) => `<button class="answer${o.v === given ? " chosen" : ""}" type="button" data-n="${i}" aria-pressed="${o.v === given}">${say(t(o.l))}${o.note ? `<small>${t(...o.note)}</small>` : ""}</button>`).join("")}</div>`
    : `<div class="count"><input inputmode="decimal" autocomplete="off" aria-describedby="wrong" value="${given === undefined ? "" : grouped(given)}"><p class="wrong" id="wrong" role="alert"></p>${button(t(state.fix ? "Save" : "Next"), "")}</div>`}`;
    // The next question of the same place changes only its words: the scene behind goes on moving.
    const here = app.querySelector(`.ask[data-id="${p.id}"]`);
    if (here) {
      here.querySelector(".panel").innerHTML = panel;
      if (line || here.querySelector(".talk") || here.dataset.lead !== lead) here.querySelector(".chat").innerHTML = bubbles;
    }
    else {
      app.innerHTML = `<section class="place ask" data-id="${p.id}" style="${colours(p)}"><div class="scene">${scene(p, 0, { keeper: false })}
        ${bustMarkup(`${ROOT}upright/kit/`, p.who, t(p.keeper), TALK[p.chat].pace)}<div class="chat" id="chat">${bubbles}</div></div><div class="panel">${panel}</div></section>`;
      move();
      keeper = wake(app.querySelector(".bust"), still);
    }
    const asked = app.querySelector(".ask"), chat = asked.querySelector(".chat");
    if (line && chat.getBoundingClientRect().top < top.getBoundingClientRect().bottom) chat.querySelector(".talk").remove();   // no room for both: the question's own words stay
    if (line || asked.dataset.lead !== lead) keeper.say(line ? mine(line) : lead);
    asked.dataset.lead = lead;
    app.querySelector(".q").focus({ preventScroll: true });
    const go = (value) => {
      const again = isDone(p), next = keep(p, q.id, value);
      if (state.fix) return settleFix(p).then((open) => (open ? show("ask", { q: open, fix: true }) : show("answers")), (err) => { console.error("The change was not saved:", err); show("answers", { unsaved: true }); });
      if (next) return show("ask", { q: next });
      settleAnswers();   // in the app: all nine done hands the answers over
      if (isLake(p)) return show(isWhole() ? "welcome" : again ? "all" : "bye");
      return show(again ? "mine" : "bye");
    };
    let sent = false;   // two quick taps are one answer
    app.querySelectorAll(".answer").forEach((b) => b.addEventListener("click", () => {
      if (sent) return;
      sent = true;
      keeper.nod();
      app.querySelectorAll(".answer").forEach((x) => { x.classList.toggle("chosen", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      setTimeout(() => go(q.options[b.dataset.n].v), NEXT_MS);
    }));
    if (q.input) askNumber(q, words, given, (n) => { keeper.nod(); go(n); });
  },
  // Before the very first question: what comes of it, how long it is and where the answers stay.
  before() {
    const p = place();
    app.innerHTML = `<section class="before" style="${colours(LAKE)}"><figure><img src="${ROOT}upright/kit/lake/card-${state.lang}.webp" width="540" height="710" alt="${t("A sample card: a constellation, its name and two strongest areas")}"><figcaption>${t("A sample card")}</figcaption></figure>
      <div class="before-words"><h1 class="hook" tabindex="-1">${phrases(t("You end up with a card like this"))}</h1><ul>${BEFORE.map((s) => `<li>${star()}<span>${say(t(s))}</span></li>`).join("")}</ul>${button(t("First question"), `data-begin="${p.id}"`)}${smallLinks(t)}</div></section>`;
    app.querySelector(".hook").focus({ preventScroll: true });
  },
  // The keeper in their own scene, the place done: what they heard, a thought to take along, and the visitor's reply, which
  // lights the star: a button that shows the star waiting, and says so. Nothing has to be waited for.
  bye() {
    const p = place(), c = characterOf(p), { reply, call } = TALK[p.chat], lines = goodbye(p.chat, c);
    app.innerHTML = `<section class="place bye${isLake(p) ? " first" : ""}" style="${colours(p)}">${isLake(p) ? lake({ parting: true }) : scene(p, 46)}
      <div class="panel"><h1 class="where" tabindex="-1" aria-describedby="chat">${star()}${t(p.keeper)}${isLake(p) ? "" : ` · ${t(p.name)}`}</h1>
      <div class="thread" id="chat">${lines.map((l, i) => `<p class="says" style="--i:${i}">${say(mine(l))}</p>`).join("")}</div>${helplines(c, t)}
      ${button(`${star(false)}<span>${reply ? mine(reply) : t("Thank you, {name}", { name: call ? mine(call) : t(p.keeper) })}<small>${t(reply ? "Choose your first place" : "Tap to light your star")}</small></span>`, `data-reply style="--after:${0.7 + 0.75 * lines.length}s"`, "go reply")}</div></section>`;
    app.querySelector(".where").focus({ preventScroll: true });
    move();
    wave(app.querySelector("[data-poses]"), 500);
  },
  star() {
    const p = isLake(place()) ? TALL[0] : place(), next = TALL.find((x) => !isLit(x)), whole = isWhole(), c = characterOf(p);
    const rising = state.fresh === p.id && !still() ? TALL.indexOf(p) : -1;
    state.fresh = null;
    app.innerHTML = `<section class="place first lights${rising < 0 ? "" : " now"}" style="${colours(LAKE)}">${lake({ rising })}
      <div class="panel"><p class="where">${star()}${t("{n} of 8 stars", { n: litCount() })}</p><h1 class="hook" tabindex="-1">${whole ? own(ENDING.hook) : phrases(t("{name} is lit", { name: t(p.name) }))}</h1>
      ${helplines(c, t)}${whole ? `<p class="line">${own(ENDING.line)}</p>${onward(LAKE)}` : button(t("Next: {name}", { name: t(next.name) }), `data-start="${next.id}"`)}
      <div class="more"><button type="button" data-mine="${p.id}">${t("See your star")}</button>${whole && !openResults ? "" : `<button type="button" data-all>${t("See all eight")}</button>`}</div></div></section>`;
    app.querySelector(".hook").focus({ preventScroll: true });
    move();
  },
  // Your star in this place, on a page of its own.
  mine() {
    const p = place(), next = TALL.find((x) => !isLit(x));
    const buttons = `${next ? button(t("Next: {name}", { name: t(next.name) }), `data-start="${next.id}"`) : button(t("See your eight stars"), "data-all")}
      ${canChange(p) ? button(t("Change my answers"), `data-answers="${p.id}"`, "quiet") : ""}`;
    app.innerHTML = `<section class="mine" style="${colours(p)}">${minePage(p, { c: characterOf(p), recap: recapOf(p, t), t, say, buttons })}</section>`;
    app.querySelector(".hook").focus({ preventScroll: true });
  },
  // Every answer given here, one row each: a tap changes that one and comes back.
  answers() {
    const p = place(), given = answersOf(p), failed = state.unsaved;
    state.unsaved = false;
    const said = (q) => { const v = given[q.id]; return v === undefined ? t("Not answered") : q.options ? t(q.options.find((o) => o.v === v)?.l ?? "") : q.input.unit ? t(q.input.unit[v === 1 ? 0 : 1], { n: grouped(v) }) : grouped(v); };
    app.innerHTML = `<section class="mine" style="${colours(p)}"><header class="mine-head"><p class="where">${t(p.name)} · ${t(p.area)}</p><h1 class="hook" tabindex="-1">${t("Your answers")}</h1><p class="line">${t(canChange(p) ? "Tap one to change it." : "These were answered again later, so they stay as they are.")}</p></header>
      <div class="mine-body">${failed ? `<p class="wrong" role="alert">${t("That change could not be saved. Please try again.")}</p>` : ""}
      ${canChange(p) ? `<ul class="given">${questionsOf(p).map((q) => `<li><button type="button" data-fix="${q.id}"><span>${marked(q)}</span><b>${say(said(q))}</b></button></li>`).join("")}</ul>` : ""}
      ${button(t("Done"), openResults && isWhole() ? "data-results" : `data-mine="${p.id}"`)}</div></section>`;
    app.querySelector(".hook").focus({ preventScroll: true });
  },
  all() {
    const under = (p) => {
      if (isLit(p)) return `★ ${t(characterOf(p)?.name ?? "Done")}`;
      const { answered, total } = progressOf(p);
      return answered ? t("{n} of {m} answered", { n: answered, m: total }) : t(p.area);
    };
    app.innerHTML = `<div class="all"><h1 class="hook" tabindex="-1">${t(isWhole() ? "Your eight stars" : litCount() ? "Eight places" : "Where first?")}</h1>${TALL.map((p) =>
      `<button class="tile" type="button" ${isLit(p) && !MOUSE.matches ? "data-mine" : "data-start"}="${p.id}" style="${colours(p)}">${scene(p, 52, { small: true })}<b>${t(p.name)}<small>${under(p)}</small></b></button>`).join("")}${smallLinks(t)}</div>`;
    app.querySelector(".hook").focus({ preventScroll: true });
  }
};
// A number: a line to drag beside its box; an answer that does not fit is said, not lost.
function askNumber(q, words, given, go) {
  const box = app.querySelector(".count input"), wrong = app.querySelector(".wrong"), { min = 0, max = Infinity, unit, line, income } = q.input;
  attachNumberLine(box, { line, label: words, max, income: () => answersOf(place())[income] ?? null, share: (n) => `${n}${t("% of income")}`, blank: t("Not answered"),
    unit: unit ? (n) => t(unit[n === "1" ? 0 : 1], { n }) : null });
  const send = () => {
    const n = numberIn(box.value), fits = n !== null && n >= min && n <= max;
    if (fits) return go(n);
    wrong.textContent = n === null ? t("Enter a number.") : t("Enter a value between {min} and {max}.", { min: grouped(min), max: grouped(max) });
    box.setAttribute("aria-invalid", "true");
    return box.focus();
  };
  app.querySelector(".count .go").addEventListener("click", send);
  app.querySelector(".count").addEventListener("input", () => { wrong.textContent = ""; box.removeAttribute("aria-invalid"); keeper.think(); });
  app.querySelector(".count").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); send(); } });
}

// Each screen, and each question, is one step of the browser's history: the phone's own Back button goes back one.
const moment = (depth = history.state?.depth ?? 0) => ({ screen: state.screen, at: state.at, q: state.q, fix: state.fix, depth });
function draw() { drawTop(); screens[state.screen](); }
function show(screen, more = {}) {
  Object.assign(state, { q: null, fix: false }, more, { screen });
  history.pushState(moment((history.state?.depth ?? 0) + 1), "");
  draw();
}
addEventListener("popstate", (e) => { const { screen = "welcome", at = 0, q = null, fix = false } = e.state ?? {}; Object.assign(state, { screen, at, q, fix }); draw(); });

const at = (id) => ALL.findIndex((p) => p.id === id);
const isNew = () => !isWhole() && ALL.every((p) => !progressOf(p).answered);
function start(id) {
  if (state.screen !== "before" && isNew()) return show("before", { at: at(id) });
  begin(id);
}
function begin(id) {
  const p = ALL[at(id)];
  if (MOUSE.matches) { location.href = `${new URL(PLACES.find((x) => x.id === (p.page ?? p.id)).page, import.meta.url)}&lang=${state.lang}&talk=1`; return; }
  show("ask", { at: at(id), q: firstOpen(p) });
}
app.addEventListener("click", (e) => {
  const to = (name) => e.target.closest(`[data-${name}]`)?.dataset[name];
  if (to("start")) start(to("start"));
  else if (to("begin")) begin(to("begin"));
  else if (to("answers")) show("answers", { at: at(to("answers")) });
  else if (to("fix")) show("ask", { q: to("fix"), fix: true });
  else if (to("mine")) show("mine", { at: at(to("mine")) });
  else if (to("reply") !== undefined) { if (isLake(place())) show("all"); else show("star", { fresh: place().id }); }
  else if (to("all") !== undefined) show("all");
  else if (to("results") !== undefined) openResults();
  else if (e.target.closest(".lake") && !e.target.closest(".ask")) tapStar(e);
});
// A tap on the lake's sky goes to the nearest star's place: a lit one opens your star there. (The same places are in the list.)
function tapStar(e) {
  if (isWide()) return;
  const near = [...app.querySelectorAll(".low-star")].map((el) => { const r = el.getBoundingClientRect(); return { n: Number(el.dataset.n), off: Math.hypot((r.left + r.right) / 2 - e.clientX, (r.top + r.bottom) / 2 - e.clientY) - r.width / 2 }; })
    .sort((a, b) => a.off - b.off)[0];
  if (!near || near.off > TAP / 2) return;
  const p = TALL[near.n];
  if (isLit(p)) show("mine", { at: at(p.id) }); else show("welcome", { at: at(p.id) });
}
top.querySelector(".back").addEventListener("click", () => { if (history.state?.depth) history.back(); else show("welcome"); });
top.querySelector(".lang").addEventListener("click", async () => {
  const next = state.lang === "th" ? "en" : "th";
  state.lang = next;
  keepLang(next);
  await loadWords(next);
  if (state.lang !== next) return;   // pressed again while the words came
  app.replaceChildren();
  draw();
});
let wasWide = isWide();
addEventListener("resize", () => { if (isWide() !== wasWide) { wasWide = isWide(); draw(); } });
// A keeper waves once, as they are first met in this visit, and once as you part (bye); then they stand and breathe.
const MET = "asterism-met", met = new Set((() => { try { return JSON.parse(sessionStorage.getItem(MET)) ?? []; } catch { return []; } })());
async function wave(img, after) {
  if (!img || calm || motion.paused()) return;
  const src = (n) => `${img.dataset.poses}${n}.webp`, wait = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  await Promise.all([wait(after), ...new Set(WAVE)].map((n) => (n instanceof Promise ? n : new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src(n); }))));
  for (const n of [...WAVE, 1]) {
    if (!img.isConnected) return;
    img.src = src(motion.paused() ? 1 : n);
    await wait(WAVE_MS);
  }
}
function greet() {
  const p = place();
  if (isLake(p) || met.has(p.id)) return;
  met.add(p.id);
  try { sessionStorage.setItem(MET, JSON.stringify([...met])); } catch { /* no storage: they may wave again after a reload */ }
  wave(app.querySelector(isWide() ? ".strip.open [data-poses]" : `.place:nth-child(${state.at + 1}) [data-poses]`), 450);
}

if (!calm) top.querySelector(".lang").before(motion.el);
// A page put away by the phone and opened again is where it was left.
if (history.state?.screen) Object.assign(state, { screen: history.state.screen, at: history.state.at, q: history.state.q, fix: history.state.fix === true });
else {
  if (screens[query.get("screen")]) state.screen = query.get("screen");
  if (query.get("q")) state.q = questionsOf(place())[Number(query.get("q")) - 1]?.id ?? null;
  if (state.screen === "star") state.fresh = place().id;
  history.replaceState(moment(0), "");
}
const ready = Promise.all([loadWords(state.lang), settleAnswers()]).then(draw);   // nine chats done before are handed to the app now
ready.then(() => { window.regionStarted = true; }, (error) => window.showLoadError?.(error));   // errors from here on are not load errors
window.welcome = { ready };
