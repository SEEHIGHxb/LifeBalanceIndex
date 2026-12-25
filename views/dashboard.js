// views/dashboard.js - Home. First built as the redesign's full-screen stage
// (R3, 2026-09-25); made compact on 2026-09-26 with the map the owner approved
// then, because a page you open every week should read at a glance.
//
// Since v157 (the owner, 2026-10-01) the page's job is to show the effort you
// have put in, so it feels like a reward, and then invite you to explore. What
// is due is a dot on the Weekly Review link (app.js), your level and year are
// on Profile, and your recent records are on Your year.
//
// Top to bottom:
//   notice      the duty-of-care notice, only past the screening cutoff; still
//   top         your star beside the Balance Index, the view switch and share
//               under the star, your constellation (v171; v172 dropped the
//               strongest and weakest headline)
//   effort      what you have done: regions explored, questions answered,
//               weekly reviews, pledges kept
//   aspects     one row per region: score against the average, your
//               character; each opens its aspect page; the in-depth offer
//   start       the recommendations
//   pledges     your active pledges over the night sky
//
// Beside the care notice the page is calm: nothing types, counts or drifts
// (the old ceremony's quiet rule), but your star still warps to its own page
// and back (v140).

import { AVERAGE_ASPECT_SCORES } from "../averages.js";
import { INSTRUMENTS, deepAskIndices } from "../surveys.js";
import { animate, easeStar } from "../motion.js";
import { starOutline, starRay } from "../chart.js";
import { getAllBenchmarks, collectSources } from "../benchmarks.js";
import { ASPECT_KEYS, isAspectDeepVerified } from "../aspects.js";
import { getTopSuggestions, getMentalHealthNotice } from "../suggestions.js";
import { characterFor } from "../characters.js";
import { constellationFor } from "../constellation.js";
import {
  balanceIndex, weakestAspect, gradeAllAspects, isBottomGrade
} from "../grades.js";
import { goalTemplate } from "../goals.js";
import { openShareSheet } from "./share.js";
import { shapeFigure, shapeDial, shapeSwitchMarkup, bindShapeSwitch, adoptShape, readShapeView } from "./shape.js";
import { CHAPTERS } from "./journey.js";
import { onAbort } from "./stage.js";
import { chapterOf, aspectName } from "./news.js";
import { label, renderStagePage } from "./stage-page.js";
import { colours, hillTop, HILL_PLACE, keeperSays, meter, paintedStar, placeOf, smallScene, starImg } from "./place-scene.js";
import { markZoom, takeZoom, zoomFrom } from "./star-zoom.js";
import { writeMotionStyle, onRouteEnd } from "./motion-mount.js";
import { tightenLoneWords } from "./lone-words.js";
import { stateManager } from "../state.js";
import { t, tp } from "../i18n.js";
import {
  escapeHtml, aspectLabel, estimatedAspects, mentalHealthNotice, isCareNoticeClosed, closeCareNotice,
  footnoteRef, footnoteList, bindFootnotes, sourceList, CHECKIN_ASPECTS
} from "./helpers.js";

// The effort row counts up once as the page opens, unless the page is calm.
const COUNT_MS = 900;
const STAR_R = 47;
export const STAR_INK = { ground: "#FBF3E2", fill: "#E2B866", line: "#A88752" };
const attr = (pts) => pts.map(p => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");

export const starOutlineAttr = () => attr(starOutline(50, 50, STAR_R));
export const starRayAttr = (i, score, half = "both") => attr(starRay(i, score, 50, 50, STAR_R, half));

// Each ray's fill level as an open chevron (valley, tip, valley): Side by
// Side dashes the population average this way.
export function starLevelPath(scores) {
  return scores.map((s, i) => {
    const [, a, tip, b] = starRay(i, s, 50, 50, STAR_R);
    return `M${a.x.toFixed(2)} ${a.y.toFixed(2)}L${tip.x.toFixed(2)} ${tip.y.toFixed(2)}L${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
  }).join("");
}

export function yourStarSvg(scores) {
  const outline = starOutlineAttr();
  const rays = scores.map((s, i) => `<polygon points="${starRayAttr(i, s)}"/>`).join("");
  return `<svg viewBox="0 0 100 100" aria-hidden="true">` +
    `<polygon points="${outline}" fill="${STAR_INK.ground}"/>` +
    `<g class="star-rays" fill="${STAR_INK.fill}">${rays}</g>` +
    `<polygon points="${outline}" fill="none" stroke="${STAR_INK.line}" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<circle cx="50" cy="50" r="6" fill="#FBF8F1" stroke="#6F7D64" stroke-width="2.4"/></svg>`;
}

// --- your effort ------------------------------------------------------------
// What the reader has done, counted from what the app already keeps: regions
// answered rather than left at defaults, every question asked of them (the
// journey's questionnaires, each re-assessment, the in-depth items actually
// asked), weekly reviews, and pledges kept at them.
export function effortCounts(state, estimated = estimatedAspects(state)) {
  const b = state.baseline || {};
  const size = (key) => INSTRUMENTS[key]?.items.length || 0;
  // An older save carries no coverage flags: its questionnaires were answered whole.
  const answered = b.answered || Object.fromEntries(Object.keys(INSTRUMENTS).filter(k => Number.isFinite(b[k])).map(k => [k, true]));
  const journey = Object.keys(INSTRUMENTS).filter(k => answered[k] === true).reduce((n, k) => n + size(k), 0);
  const checkins = (state.checkins || []).reduce((n, c) =>
    n + Object.entries(c.sums || {}).filter(([, v]) => v !== null && v !== undefined).reduce((m, [k]) => m + size(k), 0), 0);
  const deep = Object.keys(b.deepAnswered || {}).filter(k => b.deepAnswered[k])
    .reduce((n, k) => { try { return n + deepAskIndices(k, b).length; } catch { return n; } }, 0);
  const reviews = state.reviews || [];
  return {
    regions: state.baseline ? Math.max(0, CHAPTERS.length - estimated.length) : 0,
    questions: journey + checkins + deep,
    reviews: reviews.length,
    kept: reviews.reduce((n, r) => n + (r.goals || []).filter(g => g.met).length, 0)
  };
}

// --- the reading ------------------------------------------------------------
// Everything the page says, computed once, so the markup and the share card
// cannot disagree.
export function readHome(state) {
  const p = state.profile;
  const benchmarks = getAllBenchmarks(state);
  const index = balanceIndex(state.aspects);
  const estimated = estimatedAspects(state);
  return {
    state,
    profile: p,
    careNotice: isCareNoticeClosed() ? null : getMentalHealthNotice(state),
    benchmarks,
    sources: collectSources(benchmarks),
    // state.aspects is passed because finance grades off its composite score,
    // not off its income percentile (see gradeForFinance).
    grades: gradeAllAspects(benchmarks, state.aspects),
    index,
    weakest: weakestAspect(state.aspects),
    // Scored from default answers so far: marked † and explained in the notes.
    estimated,
    effort: effortCounts(state, estimated),
    scores: CHAPTERS.map(c => state.aspects[c.aspect]),
    // Star, radar or asterism (views/shape.js): the reader's last choice.
    view: readShapeView(),
    suggestions: getTopSuggestions(state, 3),
    deepDone: ASPECT_KEYS.filter(k => isAspectDeepVerified(state, k)).length,
    // Your eight characters as one code and type (constellation.js, v171).
    constellation: constellationFor(state)
  };
}

// --- sections ---------------------------------------------------------------

function noticeSection(h) {
  if (!h.careNotice) return "";
  return `<section class="part-of notice-panel">${mentalHealthNotice(h.careNotice, { closable: true })}</section>`;
}

// Sharing is this icon (Android's share mark) beside the view switch; the
// words stay as its accessible name (css/home.css).
const SHARE_ICON = `<svg class="share-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/></g></svg>`;

// Your constellation (v171): its name and subtitle (v190). Why it is called
// that, its code and how the code is worked out are note 3 (v192). Short of a character in every region it says how many are left.
export function constellationBlock(c) {
  if (!c) return "";
  const title = `<p class="home-type-label">${escapeHtml(t("Your constellation"))}${footnoteRef("type", "3")}</p>`;
  if (!c.complete) {
    return `<div class="home-type">${title}<p class="home-type-count">${escapeHtml(tp("Your constellation appears once all eight regions have a character. {n} to go.", { n: c.left }))}</p></div>`;
  }
  return `
    <div class="home-type">
      ${title}
      <p class="home-type-name">${escapeHtml(c.name.title)}</p>
      <p class="home-type-sub">${escapeHtml(c.name.subtitle)}</p>
    </div>`;
}

// The code, and how many there could be, never how rare it is: in note 3
// since v192 (the owner: the name says it now, the code is the detail).
function constellationCodeLine(c) {
  if (!c?.complete) return "";
  return `<p><span class="home-type-code">${escapeHtml(c.code)}</span> · ${escapeHtml(t("1 of 65,536 possible constellations"))}</p>`;
}

// Why your constellation is called what it is (v190, the owner: every word
// of the name comes from your scores, and says so): the name from your two
// strongest regions, the word from the gap, the thing from your character.
export function constellationStory(c, state) {
  if (!c?.complete) return "";
  const n = c.name;
  const region = (key) => CHAPTERS.find(ch => ch.aspect === key)?.region || "";
  const [a, b] = n.strongest;
  const character = characterFor(state, a)?.name || "";
  const lines = [
    [n.title, tp("Your two strongest regions are {a} ({x}) and {b} ({y}). {line}", { a: region(a), x: n.strongestScores[0], b: region(b), y: n.strongestScores[1], line: n.line })],
    [n.word, tp("{n} points between your highest and lowest region: {why}", { n: n.gap, why: n.wordWhy })],
    [n.thing, tp("In {region}, your strongest, you are the {character}: {why}.", { region: region(a), character, why: n.thingWhy })]
  ];
  return `<ul class="home-type-why">${lines.map(([head, text]) => `<li><b>${escapeHtml(head)}</b> ${escapeHtml(text)}</li>`).join("")}</ul>`;
}

// Your star beside what it adds up to: the Balance Index, then your
// constellation (v172, the owner: the headline and its region chips left, to
// keep the top minimal). Under the star, the view switch and share (v157). How the index is worked out is note 1 (v141, the owner: a
// first-time reader gets the number and the plain reading, the method is one
// tap away). The star is a link to its own page (views/star-page.js), which
// it zooms into.
const NO_NAME = "Guest";   // what state.js keeps until a name is given

// The name, asked here once the journey is done instead of before it (the
// owner, 2026-12-23), then shown in the same place. Left empty, nothing else
// waits for it; Profile changes it later.
function nameLine(name) {
  if (name && name !== NO_NAME) return `<p class="home-name">${escapeHtml(name)}</p>`;
  return `
          <form class="home-name is-asking" id="home-name-form">
            <label for="home-name">${t("Your name")}</label>
            <input type="text" id="home-name" maxlength="40" autocomplete="nickname">
            <button type="submit" class="pill">${t("Save")}</button>
          </form>`;
}

function bindNameLine() {
  const form = document.getElementById("home-name-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const box = form.querySelector("input");
    const name = box.value.trim();
    if (!name) return box.focus();
    stateManager.updateProfile({ name });
    const said = document.createElement("p");
    Object.assign(said, { className: "home-name", textContent: stateManager.state.profile.name, tabIndex: -1 });
    form.replaceWith(said);
    said.focus({ preventScroll: true });
  });
}

function topSection(h) {
  return `
    <section class="page-top home-top" style="${colours(HILL_PLACE)}">
      ${hillTop()}
      <div class="page-top-panel home-top-grid">
        <h2 class="sr-only">${escapeHtml(tp("Your star — Balance Index {n}", { n: h.index }))}</h2>
        <div class="home-star-col">
          <div class="home-star">
            <div class="home-star-mark">${shapeDial(shapeFigure({ view: h.view, you: h.scores }) + paintedStar(h.state.aspects), h.view)}</div>
            <a class="star-hit" href="#/star" aria-label="${escapeHtml(t("Open your star"))}"></a>
          </div>
          ${shapeSwitchMarkup(h.view)}
        </div>
        <div class="home-reading">
          ${nameLine(h.profile.name)}
          <div class="balance-index">
            <div class="balance-index-figure">
              <span class="balance-index-value">${escapeHtml(h.index)}</span>
              <span class="balance-index-max">/100</span>
            </div>
            <p class="balance-index-title">${t("Balance Index")}${footnoteRef("index", "1")}</p>
          </div>
        </div>
        ${constellationBlock(h.constellation)}
        <button type="button" id="btn-share-radar" class="share-btn" title="${escapeHtml(t("Share your star"))}">${SHARE_ICON}<span class="share-text">${escapeHtml(t("Share your star"))}</span></button>
      </div>
    </section>`;
}

function effortSection(h) {
  const e = h.effort;
  const figure = (value, max, caption) => `
    <li class="effort-item">
      <span class="effort-value"><b data-count="${escapeHtml(value)}">${escapeHtml(value)}</b>${max ? `<small>/${escapeHtml(max)}</small>` : ""}</span>
      <span class="effort-caption">${escapeHtml(caption)}</span>
    </li>`;
  return `
    <section class="part-of home-effort">
      ${label(t("Your effort so far"))}
      <ul class="effort-list">
        ${figure(e.regions, CHAPTERS.length, t("regions explored"))}
        ${figure(e.questions, 0, t("questions answered"))}
        ${figure(e.reviews, 0, t("weekly reviews"))}
        ${figure(e.kept, 0, t("pledges kept"))}
      </ul>
    </section>`;
}

// A button's label, and the one word it shortens to on a phone, where the
// button trails its row (css/home.css). The full label stays the accessible
// name; the short word is hidden from it, and is its first word.
const shortLabel = (full, short) =>
  `<span class="pill-long">${full}</span><span class="pill-short" aria-hidden="true">${short}</span>`;

// One aspect as a row: its emblem, region and aspect, the score on a bar with
// the population average ticked, and your character there. The standing, the
// band and the grade are on the aspect page the row opens (v141, the owner:
// Overview keeps to what reads at a glance).
function aspectRow(h, chapter, i) {
  const key = chapter.aspect;
  const score = h.scores[i];
  const avg = AVERAGE_ASPECT_SCORES[key];
  // A score from default answers is marked; the notes say what that means.
  // A plain mark, not a footnote link: the whole row is already a link.
  const estimate = h.estimated.includes(key)
    ? `<span class="ar-est" aria-hidden="true">†</span><span class="sr-only"> (${escapeHtml(t("estimate"))})</span>`
    : "";
  // Your character here (characters.js).
  const who = characterFor(h.state, key);
  const place = placeOf(key);
  return `
    <li><a class="aspect-row" href="#/aspect/${key}" aria-label="${escapeHtml(tp("Open {aspect} details", { aspect: aspectName(key) }))}" style="${colours(place)}">
      <span class="ar-scene">${smallScene(place)}</span>
      <span class="ar-emblem">${starImg(key)}</span>
      <span class="ar-name"><b>${escapeHtml(chapter.region)}</b><small>${escapeHtml(aspectName(key))}${who ? ` · <span class="ar-character">${escapeHtml(who.name)}</span>` : ""}</small></span>
      <span class="ar-score">${escapeHtml(score)}${estimate}</span>
      <span class="ar-meter">${meter(Number(score) || 0, Number(avg) || 0)}</span>
    </a></li>`;
}

// The in-depth offer, one line under the scores while it is unfinished.
function deepOffer(h) {
  if (h.deepDone >= ASPECT_KEYS.length) return "";
  return `
    <div class="todo deep-offer">
      <p class="todo-text"><strong class="todo-title">${t("Want sharper scores?")}</strong></p>
      <span class="todo-actions"><a href="#/deep" class="pill">${h.deepDone > 0 ? shortLabel(t("Continue in-depth"), t("Continue")) : shortLabel(t("Start in-depth assessment"), t("Start"))}</a></span>
    </div>`;
}

// Under the rows, one line saying what the tick is, and what † is when a
// score carries it; each leads to its note.
function aspectsKey(h) {
  const tick = `<span>${t("The tick on each bar is the average.")}${footnoteRef("average", "2")}</span>`;
  const est = h.estimated.length
    ? ` <span>${t("† An estimate for now.")}${footnoteRef("estimate", "†")}</span>`
    : "";
  return `<p class="aspects-key">${tick}${est}</p>`;
}

function aspectsSection(h) {
  return `
    <section class="part-of home-aspects">
      ${label(t("Your eight aspects"))}
      <ul class="aspect-rows">${CHAPTERS.map((c, i) => aspectRow(h, c, i)).join("")}</ul>
      ${aspectsKey(h)}
      ${deepOffer(h)}
    </section>`;
}

// Notes and sources, last on the page (v141): the method and the sources the
// page no longer spells out beside the numbers. Note 1 keeps the promise that
// every surface showing the Balance Index says it is the app's own figure.
function notesSection(h) {
  const canDeepen = h.estimated.some(k => CHECKIN_ASPECTS.includes(k));
  const sources = sourceList(h.sources);
  const notes = [
    { id: "index", mark: "1", body: `<p>${t("A harmonic mean of how your eight aspects compare with the population — 50 is the average person, and it rises fastest when your weakest aspect rises. This is this app's own summary figure, not a published measure.")}</p>` },
    { id: "average", mark: "2", body: `<p>${t("Each average is the score of a reference person built from published population statistics and scored the same way as you. Where no statistic exists, a reasonable default stands in.")}</p>${sources}` }
  ];
  if (h.constellation) {
    notes.push({ id: "type", mark: "3", body: `${constellationStory(h.constellation, h.state)}${constellationCodeLine(h.constellation)}<p>${t("One letter per region, from your character there, in Overview's order. Made up for fun, not a professional assessment.")}</p>` });
  }
  if (h.estimated.length) {
    notes.push({
      id: "estimate",
      mark: "†",
      body: `<p>${tp("These are scored from default answers: {aspects}. Re-run your assessment or submit a Weekly Review to confirm them.", { aspects: h.estimated.map(aspectLabel).join(", ") })}${canDeepen ? ` <a href="#/checkin">${t("Deepen my survey scores")}</a>` : ""}</p>`
    });
  }
  return `
    <section class="part-of home-notes">
      ${label(t("Notes and sources"))}
      ${footnoteList(notes)}
    </section>`;
}

// A suggestion, said by the keeper of the area it is for; one for the whole star is Lumi's.
function startCard(s) {
  const c = chapterOf(s.aspect);
  return `<li>${keeperSays(c ? placeOf(c.aspect) : HILL_PLACE, `<span class="start-text">${escapeHtml(s.text)}</span>`, { title: s.title, href: c ? `#/aspect/${c.aspect}` : "" })}</li>`;
}

function newsSection(h) {
  if (!h.suggestions.length) return "";
  return `
    <section class="part-of home-news">
      ${label(t("Where to start"))}
      <ul class="start-rail">${h.suggestions.map(startCard).join("")}</ul>
    </section>`;
}

// Each pledge under the first page's night sky: a kept one has its area's star lit.
function pledgeCard(goal) {
  const tmpl = goalTemplate(goal.templateId);
  const kept = goal.lastResult?.met === true;
  return `
    <li class="pledge-card${kept ? " is-kept" : ""}">
      <span class="pc-star" aria-hidden="true">${starImg(kept ? tmpl.aspect : null)}</span>
      <p><b>${escapeHtml(t(tmpl.title))}</b> ${tp(tmpl.desc, { target: escapeHtml(goal.target ?? tmpl.def) })}</p>
    </li>`;
}

// The pledges on the night sky (v164: one dark sheet, where the count and
// the sky used to be a strip and a band apart): the count, the pledges as
// cards, and behind them a gilt star lit for each pledge kept and the rest
// drawn dim. The sky is decoration; the count says what it shows in words.
function wallSection(h) {
  const goals = h.state.goals.filter(g => goalTemplate(g.templateId));
  if (!goals.length) return "";
  const reviewed = goals.some(g => g.lastResult);
  const kept = goals.filter(g => g.lastResult?.met).length;
  const keptLine = reviewed ? ` · ${escapeHtml(tp("{kept} kept at your last review", { kept }))}` : "";
  return `
    <section class="home-pledges"><div class="night-in">
      ${label(t("Your pledges"))}
      <p class="pledge-count">${escapeHtml(tp("{n} active this week", { n: goals.length }))}${keptLine}</p>
      <a class="pill" href="#/quests">${escapeHtml(t("Goals"))}</a>
      <ul class="pledge-cards">${goals.map(pledgeCard).join("")}</ul>
    </div>    </section>`;
}

export function homeMarkup(h) {
  return `
    <div class="stage-page home">
      ${noticeSection(h)}
      ${topSection(h)}
      ${effortSection(h)}
      ${aspectsSection(h)}
      ${newsSection(h)}
      ${wallSection(h)}
      ${notesSection(h)}
    </div>`;
}

// A tap on your star notes where it sits, for its page to zoom out of; back
// from that page, the star shrinks home into its place here.
function mountStar(root, scope, from) {
  const mark = root.querySelector(".home-top .home-star-mark");
  const hit = root.querySelector(".home-top .star-hit");
  if (!mark || !hit) return;
  // The figure is what both ends measure, not the ring round it (v180), so
  // the star leaves and lands at its own size.
  const figure = mark.querySelector("svg.shape") ?? mark;
  scope.listen(hit, "click", () => markZoom(figure));
  zoomFrom(mark, from, scope, [], figure);
}

// The effort figures count up from zero, once, as the page opens.
function mountEffort(root, scope) {
  const figures = [...root.querySelectorAll(".effort-value b[data-count]")];
  const ends = figures.map(b => Number(b.dataset.count) || 0);
  animate({
    duration: COUNT_MS,
    ease: easeStar,
    signal: scope.signal,
    reduced: "end",
    update: (u) => figures.forEach((b, i) => { b.textContent = String(Math.round(ends[i] * u)); })
  });
  onAbort(scope.signal, () => figures.forEach((b, i) => { b.textContent = String(ends[i]); }));
}

// No lone last words (views/lone-words.js). Its resize listener outlives the
// page's motion (a calm page has none), so it ends with the route, or with
// the next render of this page. The sections stay flat: v164 tried them as
// stacked sheets and the owner kept the static page.
let homeWords = null;
function bindHomeWords(container) {
  homeWords?.abort();
  const page = container.querySelector(".home");
  if (!page || typeof AbortController !== "function") return;
  const ctl = new AbortController();
  homeWords = ctl;
  onRouteEnd(() => ctl.abort());
  tightenLoneWords(page, ctl.signal);
}

export function renderDashboard(containerId, state) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const h = readHome(state);
  // Taken before the page draws, so a still page drops it too.
  const zoom = takeZoom();
  // Beside the care notice the page itself stays calm (the notice never
  // moves, and nothing types, counts or drifts around it), but your star
  // still flies to and from its page (the owner, 2026-09-29: "Full warp always").
  const calm = !!h.careNotice;
  const scope = renderStagePage(container, () => homeMarkup(h), { calm });
  // The switch works on a still page too; there it redraws without moving.
  adoptShape(container.querySelector(".home-star-mark svg.shape"), { view: h.view, you: h.scores });
  bindShapeSwitch(container, scope);
  // Folded at every width, as on the aspect pages (v164).
  bindFootnotes(container, { fold: "always" });
  bindHomeWords(container);
  bindNameLine();
  if (scope) {
    try {
      mountStar(container, scope, zoom);
      if (!calm) {
        mountEffort(container, scope);
      }
    } catch (err) {
      console.error("Home motion failed:", err);
    }
  }

  // Closed for this visit; removed in place so the reader keeps their scroll.
  document.getElementById("care-banner-close")?.addEventListener("click", (e) => {
    closeCareNotice();
    e.target.closest(".notice-panel")?.remove();
  });

  document.getElementById("btn-share-radar")?.addEventListener("click", () => shareStar(h));
}

// The share card is handed the readings this render already computed, so it
// cannot disagree with the page behind it. A bottom-decile mental grade adds
// one informational line to the sheet; it never blocks the share.
export function shareStar(h) {
  openShareSheet({
    name: h.profile.name,
    date: new Date(),
    aspects: h.state.aspects,
    index: h.index,
    shape: readShapeView(),
    labels: regionLabels(h.state),
    constellation: h.constellation
  }, { showMentalNote: isBottomGrade(h.grades.mental) });
}

// Each region's name and your character there (null where a side is still
// unanswered), for the labels on your star's page and on the card.
export function regionLabels(state) {
  return Object.fromEntries(CHAPTERS.map(c => [c.aspect, {
    region: c.region,
    hue: c.hue,
    character: characterFor(state, c.aspect)?.name || null
  }]));
}

// The same card from another page (Side by Side), read the way Home reads it.
export const openShareFor = (state) => shareStar(readHome(state));
