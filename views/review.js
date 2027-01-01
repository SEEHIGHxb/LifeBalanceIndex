// views/review.js - closing the week (#/week/close): ONE measured self-report per
// ISO week, the last step of This week (views/week.js). The form asks for rough
// weekly quantities, already filled in from what the mini apps counted
// (week.js), a connected app, or last week's answers, so saying yes to each
// takes about a minute; the submission re-measures the behavior-driven aspects
// through the shared scoring formulas and grades every goal at once. Then you
// choose next week's goals (views/week-next.js).
//
// One region per screen, in the journey's mission panel: The Market, The
// Highlands (moving, then day to day: the owner split it on 2026-09-25 because
// nine boxes are long on a phone), The Workshop, The Crossroads, The Wildwood,
// and The Still Water and The Commons when you breathed or set a bowl there this week. Moving forward into a
// new region, its photograph wipes up over the screen and away. Submitting ends
// on one screen where every region bursts, the same whatever the numbers were:
// motion never rewards or scolds an answer. The screens are all in one form.
//
// A connected sibling app (see connections.js) can PRE-FILL some of those boxes:
// Midori fills monthly savings, Runaway fills the two vigorous-exercise boxes.
// Pre-fill, never apply — every imported number lands in a visible box the user
// can change, and it reaches a score only by being submitted through the same
// validateProfile + submitWeeklyReview path as a hand-typed one. That is what
// keeps the `provided` confidence flags honest: the answer sent is still the
// user's answer, and a mis-categorised transaction cannot move a score without
// a moment where it was on screen.

import { stateManager } from "../state.js";
import { validateProfile, FIELD_CONSTRAINTS } from "../validation.js";
import { t, tp, dateLocale } from "../i18n.js";
import { numberField, markField, FIELD_HINTS } from "./instrument-forms.js";
import { escapeHtml } from "./helpers.js";
import { savingsAmountFrom, savingsRateFrom } from "../scoring.js";
import { activityFrom, closingMonday, daysFrom, jarMonth, MOST_BOWLS, MOVE_KINDS, weekTotals } from "../week.js";
import {
  CONNECTION_SOURCES, SOURCE_NAMES, readConnection, readConnectionPrefs,
  connectionStatus, connectionPrefills, incomeDrifted
} from "../connections.js";
import { isoWeekKey, reviewWeekKey } from "../season.js";
import { mountMotion, writeMotionStyle } from "./motion-mount.js";
import { typedMarkup, typeIn, onAbort, isQuietChapter } from "./stage.js";
import { stepperMarkup } from "./stepper.js";
import { endingMarkup, playEnding } from "./ending.js";
import { askSide, bindNods, colours, keeperAsks, placeOf, placePicture, starImg } from "./place-scene.js";
import { chapterOf, shiftSummary } from "./news.js";
import { chosenTargets, nextMarkup } from "./week-next.js";
import { goalTemplate, isShown } from "../goals.js";
import { animate, easeStar, isReduced } from "../motion.js";
import { carriedStep, isCarrying } from "./lang-carry.js";
import { bindNumberLines, LINE_OF } from "./number-lines.js";
import { applyDraft, saveDraft, clearDraft, readDraft } from "../draft.js";
import {
  learningMarkup, weekMarkup, donationMarkup, volunteerMarkup, tallyMarkup,
  bindActivityFields, syncActivityFields
} from "./activity-fields.js";

// The review's half-typed answers survive a reload under this draft name, for
// the week they were typed in only: last week's unfinished numbers are not
// this week's answers.
const DRAFT_KEY = "review";

// Form ids are "rev-<profileField>" so errors from validateProfile (keyed by
// field name) map straight onto the numberField error spans.
const FIELD_IDS = {
  weeklyVigorousDays: "rev-weeklyVigorousDays",
  weeklyVigorousMins: "rev-weeklyVigorousMins",
  weeklyModerateDays: "rev-weeklyModerateDays",
  weeklyModerateMins: "rev-weeklyModerateMins",
  weeklyWalkingDays: "rev-weeklyWalkingDays",
  weeklyWalkingMins: "rev-weeklyWalkingMins",
  sleepHours: "rev-sleepHours",
  waterLiters: "rev-waterLiters",
  vegetablePortions: "rev-vegetablePortions",
  weeklyLearningHours: "rev-weeklyLearningHours",
  singleUsePlastics: "rev-singleUsePlastics",
  monthlySavings: "rev-monthlySavings",
  monthlyDonations: "rev-monthlyDonations",
  volunteeringHours: "rev-volunteeringHours"
};

// The screens, one region each, and every field above on exactly one of them
// (tests/weekly-loop.test.mjs holds that). `title` replaces the region question
// where a region has two screens. The old form's section headings went in
// v144: each only repeated the question above it (the owner's cut list).
export const REVIEW_STEPS = Object.freeze([
  { aspect: "finance", fields: ["monthlySavings"] },
  {
    aspect: "physical", part: "Activity",
    fields: ["weeklyVigorousDays", "weeklyVigorousMins", "weeklyModerateDays", "weeklyModerateMins", "weeklyWalkingDays", "weeklyWalkingMins"]
  },
  {
    aspect: "physical", part: "Sleep and nutrition", title: "And day to day: sleep, water, vegetables.",
    fields: ["sleepHours", "waterLiters", "vegetablePortions"]
  },
  { aspect: "personalGoals", fields: ["weeklyLearningHours"] },
  { aspect: "socialContribution", fields: ["monthlyDonations", "volunteeringHours"] },
  { aspect: "environment", fields: ["singleUsePlastics"] }
]);
// Asked only of someone who breathed with Nim, or set out to: a screen with no
// box of the profile's, and no score reads it.
const BREATHED = "@breathed";
const BREATH_STEP = Object.freeze({ aspect: "mental", fields: [BREATHED] });
// The same for Aun's table: how many bowls it was.
const BOWLS = "@bowls";
const BOWL_STEP = Object.freeze({ aspect: "relationships", fields: [BOWLS] });
const boxesOf = (step) => step.fields.filter(f => f !== BREATHED && f !== BOWLS);
export const stepsFor = (state, totals) => {
  const has = (id) => (state.goals || []).some(g => g.templateId === id);
  return [...REVIEW_STEPS, ...(isShown("breathing") && (totals.breathing || has("breathing")) ? [BREATH_STEP] : []), ...(totals.bowls.length || has("table") ? [BOWL_STEP] : [])];
};
export const REVIEW_FIELDS = Object.freeze(Object.keys(FIELD_IDS));

// The onboarding label strings are reused verbatim so the review form needs no
// new translations and the two forms can never phrase the same field two ways.
// The exercise and learning fields are not boxes: they are the journey's
// painted week and six-step question (views/activity-fields.js), pre-set to
// last week's answer.
const WEEK_KINDS = {
  vig: ["weeklyVigorousDays", "weeklyVigorousMins"],
  mod: ["weeklyModerateDays", "weeklyModerateMins"],
  walk: ["weeklyWalkingDays", "weeklyWalkingMins"]
};

const FIELD_LABELS = {
  sleepHours: "Sleep a night (hours)",
  waterLiters: "Water a day (litres)",
  vegetablePortions: "Vegetable portions a day",
  monthlySavings: "Monthly savings (baht)"
};

const FIELD_STEPS = { sleepHours: 0.5, waterLiters: 0.1 };

// Fields asked as everyday answers (views/activity-fields.js), each drawn from
// last week's value.
const EASY_FIELDS = {
  weeklyLearningHours: learningMarkup,
  monthlyDonations: donationMarkup,
  volunteeringHours: volunteerMarkup,
  singleUsePlastics: tallyMarkup
};

// The prototype's timings: the title types at this pace; the next region's
// photograph wipes up, holds, then wipes away (the ending's own timings are in
// views/ending.js).
const TYPE_MS_PER_CHAR = 32;
const WIPE_IN_MS = 560;
const WIPE_HOLD_MS = 260;
const WIPE_OUT_MS = 520;


// --- CONNECTED APPS ---

function connectionDate(date) {
  return date.toLocaleDateString(dateLocale(), { day: "numeric", month: "short" });
}

// The window a pre-filled number covers, said in the terms of the app it came
// from: a run log describes one week, a ledger describes a typical month. Both
// dates are Date objects formatted here — connections.js never hands out a
// string from a payload.
function prefillNote(pre) {
  const app = SOURCE_NAMES[pre.source];
  const from = connectionDate(pre.window.from);
  const to = connectionDate(pre.window.to);
  return pre.source === "runaway"
    ? tp("From {app} · your runs for {from} – {to}. Add anything it couldn't see.", { app, from, to })
    : tp("From {app} · a typical month, measured over {from} – {to}.", { app, from, to });
}

// Read every source once. The form needs both the values (to pre-fill) and the
// status of a source that is switched ON but has nothing usable, so that it can
// say why nothing was filled in rather than leaving the user guessing.
function readConnections(now) {
  const prefs = readConnectionPrefs();
  const isoWeek = isoWeekKey(now);
  const reads = {};
  const idle = [];
  for (const source of CONNECTION_SOURCES) {
    if (prefs[source]) reads[source] = readConnection(source, { now, isoWeek });
    const status = connectionStatus(prefs[source], reads[source]);
    if (prefs[source] && status !== "connected") idle.push(SOURCE_NAMES[source]);
  }
  return { prefs, reads, idle, prefills: connectionPrefills(reads, prefs) };
}

function connectionBanner(conn, profile) {
  const lines = [];
  if (Object.keys(conn.prefills).length) {
    lines.push(t("Some answers come from your connected apps. Check them before you finish."));
  }
  for (const app of conn.idle) {
    lines.push(tp("{app} has nothing current to share, so its boxes keep your last answer.", { app }));
  }

  // The savings box holds baht but the state holds a RATE, derived on submit
  // against the income in the profile — and income is not a weekly-review field,
  // so this form cannot fix it. If the ledger and the profile disagree about
  // income, a correct baht figure still yields a wrong rate, so say so and point
  // at the page that can fix it.
  const midori = conn.reads.midori;
  if (conn.prefills.monthlySavings && midori.fields && incomeDrifted(midori.fields.income, profile.income)) {
    const money = n => Math.round(n).toLocaleString(dateLocale());
    lines.push(
      `${tp("{app} measures your income at about {bridge} THB a month; your profile says {profile} THB, so the savings rate derived here will be off.", {
        app: SOURCE_NAMES.midori, bridge: money(midori.fields.income), profile: money(profile.income)
      })} <a href="#/profile">${t("Update it on the Profile page")}</a>`
    );
  }

  if (!lines.length) return "";
  return `<div class="conn-banner">${lines.map(line => `<p>${line}</p>`).join("")}</div>`;
}

// The painted week stands where the six exercise boxes stood: drawn once, at
// the first of them, from last week's answers or a connected app's.
function reviewWeek(profile, prefills, known, totals) {
  const value = (field) => Object.hasOwn(prefills, field) ? prefills[field].value : known[field] ?? profile[field] ?? 0;
  const ids = {};
  const current = {};
  for (const [kind, [days, mins]] of Object.entries(WEEK_KINDS)) {
    ids[kind] = { days: FIELD_IDS[days], mins: FIELD_IDS[mins] };
    current[kind] = { days: value(days), mins: value(mins) };
  }
  const pre = prefills.weeklyVigorousDays || prefills.weeklyVigorousMins;
  const note = pre ? `<span class="prefill-chip">${SOURCE_NAMES[pre.source]}</span> ${prefillNote(pre)}` : "";
  // The days themselves, where the week's log knows them. What a connected app filled in stays open, its source beside it.
  const pattern = known.weeklyWalkingDays === undefined ? null : Object.fromEntries(MOVE_KINDS.map(how => [how, totals.kinds[how].on]));
  return weekMarkup("rev", ids, current, note, { fold: !note, pattern });
}

function reviewField(field, profile, prefills, known, totals) {
  if (field === "weeklyVigorousDays") return reviewWeek(profile, prefills, known, totals);
  if (Object.values(WEEK_KINDS).flat().includes(field)) return "";
  if (EASY_FIELDS[field]) return EASY_FIELDS[field](FIELD_IDS[field], profile[field] ?? 0, { fold: true });
  const c = FIELD_CONSTRAINTS[field];
  const step = FIELD_STEPS[field] ? ` step="${FIELD_STEPS[field]}"` : "";
  const pre = Object.hasOwn(prefills, field) ? prefills[field] : null;
  // Savings is the one field asked in different units from the one stored: the
  // box holds baht, the state holds a rate. Deriving the pre-fill (rather than
  // reading a stored amount) is what guarantees the box always agrees with the
  // score, including for saves written before v46.
  const own = known[field] ?? (field === "monthlySavings"
    ? savingsAmountFrom(profile.savingsRate, profile.income)
    : profile[field] ?? 0);
  // The chip names the app in the label, so the source is visible before the
  // number is read. SOURCE_NAMES are our own literals, never payload text.
  const chip = pre ? ` <span class="prefill-chip">${SOURCE_NAMES[pre.source]}</span>` : "";
  const jars = field === "monthlySavings" && known[field] !== undefined ? t("From your last four jars.") : "";
  const note = pre ? prefillNote(pre) : jars || (FIELD_HINTS[field] ? t(FIELD_HINTS[field]) : "");
  return numberField(
    FIELD_IDS[field],
    `${t(FIELD_LABELS[field])}${chip}`,
    pre ? pre.value : own,
    `min="${c.min}" max="${c.max}"${step}`,
    { note, line: LINE_OF[field] }
  );
}

// Focus the control a field in error is answered with: a painted or picked
// field's box is hidden, so its first visible choice takes the focus.
function focusField(id) {
  const box = document.getElementById(id);
  box?.closest("[data-folded]")?.querySelector(".easy-change")?.click();
  const target = box?.hidden
    ? box.closest(".survey-question, .easy-field")?.querySelector("input:not([hidden])")
    : box;
  target?.focus();
}

// --- the screens --------------------------------------------------------------

// The box a goal is graded from, where that is not the goal's own field: the
// savings rate is worked out from the baht box, and the activity goals from the
// painted week, which stands at the first exercise box.
const PLEDGE_BOX = { savingsRate: "monthlySavings", "@exerciseDays": "weeklyVigorousDays", "@metMinutes": "weeklyVigorousDays", "@moving": "weeklyVigorousDays", "@jar": "monthlySavings", "@breathing": BREATHED, "@table": BOWLS };

// v166: the goals this screen's answers will grade, each starred if it was met
// last week. No goal here, nothing shown.
function pledgesMarkup(step, goals) {
  const cards = (goals || []).flatMap(goal => {
    const tmpl = goalTemplate(goal.templateId);
    if (!tmpl || !step.fields.includes(PLEDGE_BOX[tmpl.field] ?? tmpl.field)) return [];
    const kept = goal.lastResult?.met === true;
    const star = starImg(kept ? step.aspect : null);
    return [`
      <li class="rv-pledge${kept ? " is-kept" : ""}">
        <i class="rv-pledge-star" aria-hidden="true">${star}</i>
        <b>${escapeHtml(t(tmpl.title))}</b>
        <span>${tp(tmpl.desc, { target: escapeHtml(goal.target ?? tmpl.def) })}</span>
      </li>`];
  });
  if (!cards.length) return "";
  return `<div class="rv-pledges"><p class="label">${t("Your goals")}</p><ul>${cards.join("")}</ul></div>`;
}

// --- what the week already knows ----------------------------------------------

// The six activity answers and a month's savings, from the mini apps' own
// count. A field with nothing counted is left out, so last week's answer stays.
function weekValues(totals, reviews) {
  const month = jarMonth(reviews, totals.jar);
  return { ...activityFrom(totals), ...(month === null ? {} : { monthlySavings: month }) };
}

// What the keeper says: your number, if the week has one.
function titleOf(step, totals, region) {
  const n = (value) => Number(value).toLocaleString(dateLocale());
  if (step.fields[0] === BREATHED) return t("Which days did we breathe together?");
  if (step.fields[0] === BOWLS) {
    const bowls = totals.bowls.length;
    return bowls === 0 ? t("No bowls this week. Did we forget anyone?") : bowls === 1 ? t("We set 1 bowl this week. Is that everyone?") : tp("We set {n} bowls this week. Is that everyone?", { n: bowls });
  }
  if (step.fields[0] === "weeklyVigorousDays" && totals.moving) return tp("You moved {n} minutes this week. Is that right?", { n: n(totals.moving) });
  if (step.fields[0] === "monthlySavings" && totals.jar) return tp("฿{n} went in the jar this week. How much do you save in a usual month?", { n: n(totals.jar) });
  return step.title ? t(step.title) : tp("How was {region} this week?", { region });
}

// The days breathed with Nim, to put right with a touch.
function breathedMarkup(totals, monday) {
  const name = (style, on) => new Intl.DateTimeFormat(dateLocale(), { weekday: style }).format(new Date(`${on}T12:00:00`));
  return `
    <div class="wk-breathed" role="group" aria-label="${escapeHtml(t("Days we breathed together"))}">${daysFrom(monday).map((on, i) => `
      <label><input type="checkbox" name="breathed-${on}" data-breathed="${on}" value="1" aria-label="${escapeHtml(name("long", on))}"${totals.days[i] ? " checked" : ""}>
        <span aria-hidden="true">${escapeHtml(name("narrow", on))}</span></label>`).join("")}
    </div>`;
}

// How many bowls were set, to put right along a line. Not part of the draft: like the days above, it goes straight into the log.
const bowlWords = (n) => n === 1 ? t("1 bowl") : tp("{n} bowls", { n });
function bowlsMarkup({ bowls }) {
  return `
    <label class="wk-bowls"><span>${escapeHtml(bowlWords(bowls.length))}</span>
      <input type="range" min="0" max="${MOST_BOWLS}" step="1" value="${bowls.length}" data-bowls aria-label="${escapeHtml(t("Bowls you set this week"))}" aria-valuetext="${escapeHtml(bowlWords(bowls.length))}"></label>`;
}

function stepMarkup(step, i, { steps, box, intro, goals, totals }) {
  const chapter = chapterOf(step.aspect);
  const last = i === steps.length - 1;
  const title = titleOf(step, totals, chapter.region);
  const quiet = isQuietChapter(chapter) ? " data-quiet" : "";
  const progress = Math.round(((i + 1) / steps.length) * 100);
  return `
    <section class="survey-page rv-step${i ? " d-none" : ""}" id="rv-step-${i}" data-step="${i}"${quiet}
      style="${colours(placeOf(step.aspect))}">
      <div class="q-split">
        ${askSide(step.aspect, chapter.region, `<p class="q-count sr-only">${escapeHtml(tp("Closing the week · {i} / {n}", { i: i + 1, n: steps.length }))}</p>
          ${stepperMarkup(steps.map(st => ({ aspect: st.aspect, part: st.part ? t(st.part) : "" })), i)}
          <span class="rv-progress" aria-hidden="true"><i style="width: ${progress}%;"></i></span>`)}
        <div class="q-main">
          <h3 class="q-title" tabindex="-1">${typedMarkup(title)}</h3>
          ${i === 0 ? intro : ""}
          <div class="rv-fields">${step.fields.map(box).join("")}</div>
          ${pledgesMarkup(step, goals)}
          <div class="onb-nav">
            ${i > 0 ? `<button type="button" class="btn btn-onb-prev rv-back">${t("Back")}</button>` : "<span></span>"}
            <div class="onb-nav-right">
              ${last
                ? `<button type="submit" class="btn btn-primary">${t("Close the week")}</button>`
                : `<button type="button" class="btn btn-primary rv-next">${t("That's right")}</button>`}
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

function formMarkup(state, steps, totals, monday) {
  // One read of the sibling apps for the whole render: values for the boxes a
  // connection fills, plus the status needed to explain an empty-handed one.
  const conn = readConnections(new Date());
  const known = weekValues(totals, state.reviews);
  const box = field => field === BREATHED ? breathedMarkup(totals, monday) : field === BOWLS ? bowlsMarkup(totals) : reviewField(field, state.profile, conn.prefills, known, totals);
  const intro = `
    <p class="onb-why">${t("Your numbers are filled in. Change only what's different.")}</p>
    ${connectionBanner(conn, state.profile)}`;
  return `
    <div class="journey review">
      <div id="rv-resume" class="onb-resume d-none">
        <span>${t("Picked up where you left off.")}</span>
      </div>
      <form id="weekly-review-form" novalidate>
        ${steps.map((step, i) => stepMarkup(step, i, { steps, box, intro, goals: state.goals, totals })).join("")}
      </form>
      <p id="review-error" class="onboarding-error d-none" role="alert"></p>
      <section class="rv-ending d-none" id="rv-ending" aria-labelledby="rv-ending-title"></section>
      <section class="d-none" id="wk-next-week" aria-labelledby="wk-next-title"></section>
      <div class="rv-wipe" id="rv-wipe" aria-hidden="true"></div>
    </div>`;
}

// --- motion -------------------------------------------------------------------

// The next region's photograph wipes up over the screen, the screen changes
// under it (`land`), and it wipes away upward. The window moves while the
// picture inside moves the other way, so the edge sweeps and the picture holds
// still: a wipe in transforms alone. Resolves when the wipe is over.
function wipeTo(overlay, chapter, land, signal) {
  overlay.innerHTML = `<i class="rv-wipe-window"><b style="background-image: url('${placePicture(chapter.aspect)}'); background-color: ${placeOf(chapter.aspect).deep};"><span>${escapeHtml(chapter.region)}</span></b></i>`;
  const win = overlay.firstElementChild;
  const pic = win.firstElementChild;
  let landed = false;
  const arrive = () => { if (!landed) { landed = true; land(); } };
  const clear = () => { overlay.classList.remove("on"); overlay.innerHTML = ""; };
  // A wipe cut short still lands the reader on the screen they asked for.
  onAbort(signal, () => { arrive(); clear(); });
  // k = 1 below the screen, 0 covering it, -1 gone above it.
  const pose = (k) => {
    const y = k * (overlay.clientHeight || innerHeight);
    writeMotionStyle(win, { transform: k ? `translateY(${y.toFixed(1)}px)` : "" });
    writeMotionStyle(pic, { transform: k ? `translateY(${(-y).toFixed(1)}px)` : "" });
  };
  pose(1);
  overlay.classList.add("on");
  return animate({ duration: WIPE_IN_MS, ease: easeStar, signal, reduced: "end", update: p => pose(1 - p) })
    .then(done => {
      if (!done) return false;
      arrive();
      return animate({ duration: WIPE_HOLD_MS, update: () => {}, signal, reduced: "end" });
    })
    .then(done => done && animate({ duration: WIPE_OUT_MS, ease: easeStar, signal, reduced: "end", update: p => pose(-p) }))
    .finally(clear);
}

// --- the view -----------------------------------------------------------------

export function renderReview(containerId, state, onComplete) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const monday = closingMonday(new Date());
  const totals = weekTotals(state.weekLog, monday);
  const steps = stepsFor(state, totals);
  const stepChapter = (i) => chapterOf(steps[i].aspect);
  container.innerHTML = formMarkup(state, steps, totals, monday);

  const form = document.getElementById("weekly-review-form");
  const errorEl = document.getElementById("review-error");
  const page = (i) => document.getElementById(`rv-step-${i}`);
  const reportMotion = (err) => console.error("Review motion failed:", err);
  // Each screen opens at the top of the page, under the header (v166: the
  // review scrolled itself to the top of its box, which the header covered,
  // and the list of screens sits there now).
  const toTop = () => scrollTo({ top: 0, behavior: isReduced() ? "instant" : "smooth" });
  let current = 0;
  let busy = false;

  // Unhidden BEFORE the text is written: a live region that is display:none
  // when its text changes announces nothing.
  const showError = (msg) => { errorEl.classList.remove("d-none"); errorEl.textContent = msg; };
  const hideError = () => errorEl.classList.add("d-none");

  const readFields = (fields) => Object.fromEntries(fields.map(f => [f, document.getElementById(FIELD_IDS[f])?.value]));

  // Same inline-error pattern as onboarding: per-field messages and a banner.
  // Returns the first field in error on this screen, or null.
  const checkStep = (i) => {
    const fields = boxesOf(steps[i]);
    const { errors } = validateProfile(readFields(fields), { required: fields });
    for (const field of fields) {
      const input = document.getElementById(FIELD_IDS[field]);
      const span = document.getElementById(`${FIELD_IDS[field]}-err`);
      const message = errors[field] || "";
      markField(input, span, message);
    }
    const bad = fields.find(f => errors[f]) || null;
    if (bad) showError(t("Please fix the highlighted fields before continuing."));
    else hideError();
    return bad;
  };

  const week = reviewWeekKey(new Date());
  const save = () => saveDraft(DRAFT_KEY, form, { week, step: current });

  // Focus follows the screen, so a screen-reader user hears where they are.
  // Under a wipe the arrival shares the wipe's scope: a fresh mount here would
  // abort the wipe before its second half.
  const land =(i, { forward, signal = null }) => {
    current = i;
    // Published for views/lang-carry.js: a language switch re-renders the
    // review, and without this it came back on the first screen.
    form.dataset.step = String(i);
    // The screen is part of the draft, so a reload comes back to it. saveDraft
    // writes nothing until a box holds something, and every box is prefilled.
    save();
    steps.forEach((_, k) => page(k).classList.toggle("d-none", k !== i));
    toTop();
    page(i).querySelector(".q-title")?.focus({ preventScroll: true });
    const live = signal || mountMotion().signal;
    keeperAsks(page(i));
    if (!forward || isReduced() || isQuietChapter(stepChapter(i))) return;
    typeIn(page(i).querySelector(".q-title .typed"), { msPerChar: TYPE_MS_PER_CHAR, signal: live }).catch(reportMotion);
  };

  const goForward = (i) => {
    const chapter = stepChapter(i);
    const newRegion = chapter !== stepChapter(current);
    if (!newRegion || isReduced() || isQuietChapter(chapter)) {
      land(i, { forward: true });
      return;
    }
    busy = true;
    const scope = mountMotion();
    wipeTo(document.getElementById("rv-wipe"), chapter, () => land(i, { forward: true, signal: scope.signal }), scope.signal)
      .catch(err => { land(i, { forward: true }); reportMotion(err); })
      .finally(() => { busy = false; });
  };

  // A draft from this week puts the typed numbers back over the prefills; one
  // from an earlier week is dropped. Only when the draft was actually saved
  // mid-review does it say so: after a language switch the reader never left.
  bindActivityFields(form);
  bindNods(form);
  const draft = readDraft(DRAFT_KEY);
  let draftStep = null;
  if (draft && draft.week !== week) clearDraft(DRAFT_KEY);
  else if (draft) {
    // A draft records only the boxes that were ticked (days painted) and the
    // counts that were given (plastic), so one the reader cleared is absent
    // from it: last week's come off first, or the restore would leave them on.
    const painted = [...form.querySelectorAll(".wk-cell input:checked, .wk-none input:checked, .tally-item input:checked")];
    const counted = [...form.querySelectorAll(".tally-step input")].map(box => [box, box.value]);
    painted.forEach(box => { box.checked = false; });
    counted.forEach(([box]) => { box.value = ""; });
    const restored = applyDraft(DRAFT_KEY, form);
    if (!restored) {
      painted.forEach(box => { box.checked = true; });
      counted.forEach(([box, value]) => { box.value = value; });
    }
    if (restored) {
      syncActivityFields(form);
      draftStep = Number.isInteger(restored.step) ? restored.step : null;
      if (!isCarrying()) document.getElementById("rv-resume")?.classList.remove("d-none");
    }
  }
  bindNumberLines(form, { income: state.profile.income });
  // Straight into the week's log, which This week shows too.
  form.addEventListener("change", (e) => {
    if (e.target.dataset.breathed) stateManager.setBreathed(e.target.dataset.breathed, e.target.checked);
    if (e.target.matches("[data-bowls]")) stateManager.setBowls(Number(e.target.value), monday);
  });
  form.addEventListener("input", (e) => {
    if (!e.target.matches("[data-bowls]")) return;
    const words = bowlWords(Number(e.target.value));
    e.target.previousElementSibling.textContent = words;
    e.target.setAttribute("aria-valuetext", words);
  });
  form.addEventListener("input", save);
  form.addEventListener("change", save);

  // Back on the screen the reader was on when they switched language, or when
  // the draft was saved. Not announced as an arrival: focus stays put.
  const carried = carriedStep("weekly-review-form") ?? draftStep;
  if (carried !== null && carried > 0 && carried < steps.length) {
    current = carried;
    form.dataset.step = String(carried);
    steps.forEach((_, k) => page(k).classList.toggle("d-none", k !== carried));
  }

  // The last step: next week's goals. What was chosen is kept as the reader
  // goes on; with no goals there is nothing to choose.
  const showNext = (record, onContinue) => {
    if (!record.goals.length) {
      onContinue();
      return;
    }
    const next = document.getElementById("wk-next-week");
    next.innerHTML = nextMarkup(stateManager.state.goals, record.goals);
    document.getElementById("rv-ending").classList.add("d-none");
    next.classList.remove("d-none");
    toTop();
    next.querySelector("#wk-next-title").focus({ preventScroll: true });
    next.querySelector(".wk-next-go").addEventListener("click", () => {
      for (const [id, target] of Object.entries(chosenTargets(next, stateManager.state.goals))) stateManager.updatePledgeTarget(id, target);
      onContinue();
    }, { once: true });
  };

  const showEnding = (record, onContinue) => {
    document.querySelector("#navpill .nav-dot")?.remove();   // nothing is due any more
    const ending = document.getElementById("rv-ending");
    const met = record.goals.filter(g => g.met).length;
    ending.innerHTML = endingMarkup({
      title: t("The week is closed"),
      lines: [
        shiftSummary(record.shifts),
        record.goals.length && tp("{met}/{total} goals met", { met, total: record.goals.length })
      ],
      xp: record.xp
    });
    form.classList.add("d-none");
    hideError();
    ending.classList.remove("d-none");
    toTop();
    ending.querySelector("#rv-ending-title")?.focus({ preventScroll: true });
    ending.querySelector(".rv-continue")?.addEventListener("click", onContinue, { once: true });
    const scope = mountMotion();
    if (isReduced()) return;
    playEnding(ending, steps.map(st => st.aspect), scope.signal).catch(reportMotion);
  };

  const next = () => {
    const bad = checkStep(current);
    if (bad) focusField(FIELD_IDS[bad]);
    else goForward(current + 1);
  };

  form.addEventListener("click", (e) => {
    if (busy) return;
    const jump = e.target.closest(".rv-jump");
    if (e.target.closest(".rv-next")) {
      next();
    } else if (e.target.closest(".rv-back")) {
      hideError();
      land(current - 1, { forward: false });
    } else if (jump) {
      // Only screens already answered are buttons, so going back to one needs
      // no check.
      hideError();
      land(Number(jump.dataset.to), { forward: false });
    }
  });

  // Enter in a box moves to the next screen, as the Next button would. Left to
  // the browser it submitted the whole review from the first screen, with
  // every later screen's prefills unseen.
  form.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target.matches("input")) return;
    e.preventDefault();
    if (busy) return;
    if (current < steps.length - 1) next();
    else form.requestSubmit();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) return;
    // Every screen, not only this one: an earlier screen could have been left
    // invalid. The first screen in error is shown, with its messages.
    for (let i = 0; i < steps.length; i++) {
      const bad = checkStep(i);
      if (!bad) continue;
      if (i !== current) land(i, { forward: false });
      checkStep(i);
      focusField(FIELD_IDS[bad]);
      return;
    }

    const inputs = readFields(REVIEW_FIELDS);
    // Convert the baht box back to the stored rate BEFORE validation, so
    // validateProfile and submitWeeklyReview see the same savingsRate they
    // always have. Income is not a weekly-review field, so it comes from the
    // saved profile.
    inputs.savingsRate = savingsRateFrom(inputs.monthlySavings, stateManager.state.profile.income);
    if (!validateProfile(inputs, { required: REVIEW_FIELDS }).ok) {
      showError(t("Please fix the highlighted fields before continuing."));
      return;
    }
    // The mini apps' own counts. The minutes are the log's to the minute, unless
    // the reader put the painted week right: then they are what it now says.
    const now = weekTotals(stateManager.state.weekLog, monday);
    const logged = activityFrom(now);
    const asLogged = logged && Object.entries(logged).every(([f, v]) => Number(inputs[f]) === v);
    const counts = { breathing: now.breathing, jar: now.jar, table: now.bowls.length, ...(asLogged ? { moving: now.moving } : {}) };
    const record = stateManager.submitWeeklyReview(inputs, counts);
    // Recorded, or refused because this week already was: either way the
    // draft is spent. A save the storage rejected keeps it for another try.
    if (!record || record.persisted !== false) clearDraft(DRAFT_KEY);
    // Already recorded this week, or the save was refused: nothing to
    // celebrate, and the app says why (a toast, or the storage warning).
    if (!record || record.persisted === false) {
      onComplete(record);
      return;
    }
    showEnding(record, () => showNext(record, () => onComplete(record)));
  });
}
