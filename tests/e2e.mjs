// E2E user flows — run in CI by .github/workflows/ci.yml, not by `node --test`.
//
// Deliberately named .mjs, not .test.mjs: the `tests/*.test.mjs` glob must not
// pick this up, because it needs a live server and a real browser.
//
// smoke.mjs proves the app boots; this proves the three flows a real user
// actually depends on still work end-to-end (finding #13e):
//   J. language button mid-journey -> the question text changes language, and
//                             the answers and the screen survive the switch
//   0. onboarding a11y     -> the error is announced, Next moves focus, and a
//                             resumed draft lands on its first blank screen
//   1. express onboarding  -> Home renders with a real baseline: your star,
//                             and every aspect's score beside its average
//   2. closing the week    -> measured quantities land, goals grade, points pay
//   3. EN -> TH toggle     -> persists across a full reload
//   4. share sheet         -> a real 1080x1920 PNG comes out and the controls
//                             actually change it. Flow 4 runs in Thai, because
//                             flow 3 leaves the app there, so it asserts on
//                             pixels and storage and never on English strings.
//   5. phone layout        -> at 375x812: no sideways pan, the menu button
//                             stays in reach, no field small enough to make iOS zoom, no
//                             tap target under 44px, and your star and
//                             Balance Index on the first screen.
//   6. connected pre-fill  -> a payload written by a sibling app on this origin
//                             reaches the review, names its source, lands on the
//                             per-day unit, and stops the moment it is switched
//                             off
//   7. site menu           -> the burger opens it over an inert page, its
//                             letters start as stars and all land, Thai cells
//                             are whole graphemes, Escape closes it and hands
//                             focus back, and reduced motion shows the letters
//                             at once
//
// Usage: node tests/e2e.mjs <base-url>
import { chromium } from "playwright";

const BASE = process.argv[2] || "http://127.0.0.1:8181";
const problems = [];

const browser = await chromium.launch();
const page = await browser.newPage();

page.on("pageerror", err => problems.push(`uncaught: ${err.message}`));
page.on("console", msg => {
  if (msg.type() === "error") problems.push(`console.error: ${msg.text()}`);
});

// Presses the language button and waits for the switch to land: the Thai
// dictionary is fetched on first use (i18n.js), so the page changes language
// a moment after the press, not during it.
async function pressLang(p) {
  const before = await p.evaluate(() => document.documentElement.lang);
  await p.click("#btn-lang");
  await p.waitForSelector(`html:not([lang="${before}"])`, { state: "attached", timeout: 10000 });
}

// The app is navigated through the burger menu (redesign R1, which replaced the
// tab bar): open it, follow the route's link, and wait for it to close, which
// it does as the link is followed.
// Waits until `look` comes back true, asking from here each time. Playwright's
// waitForFunction must not be used: the CSP (no 'unsafe-eval') blocks it
// whenever the page is not ready at its first look.
async function until(look, what, arg) {
  for (let i = 0; i < 100; i++) {
    if (await page.evaluate(look, arg)) return;
    await page.waitForTimeout(50);
  }
  throw new Error(`waited 5 s for ${what}`);
}

async function goTo(route) {
  await page.click("#btn-menu");
  await page.click(`#site-menu a[href="#/${route}"]`);
  await page.waitForSelector("body:not(.menu-open)", { state: "attached" });
  // The page slides back into place over 520ms; measuring before it lands
  // would read the half-moved page as a sideways overflow.
  // Polled with evaluate: the CSP blocks the string eval waitForFunction uses.
  for (let i = 0; i < 40; i++) {
    const still = await page.evaluate(() => getComputedStyle(document.getElementById("page")).transform !== "none");
    if (!still) return;
    await page.waitForTimeout(50);
  }
  throw new Error("the page never slid back after the menu closed");
}

// Onboarded: the wordmark leads to the dashboard once there is one (before
// that it leads to the first page).
// The Weekly Review is one region per screen (redesign R4): fill what is on
// each screen as it comes up, press Next through the wipes, submit from the
// last, and leave the ending by its Continue button. `fill` maps input ids to
// values. Resolves once the week is closed and This week is up.
async function walkReview(fill = {}) {
  const current = () => page.evaluate(() => document.querySelector(".rv-step:not(.d-none)")?.dataset.step);
  for (let guard = 0; guard < 12; guard++) {
    for (const [id, value] of Object.entries(fill)) {
      if (await page.isVisible(`#${id}`)) await page.fill(`#${id}`, value);
    }
    const next = page.locator(".rv-step:not(.d-none) .rv-next");
    if (!(await next.count())) break;
    const was = await current();
    await next.click();
    // Polled from here: waitForFunction with an argument trips the app's CSP.
    for (let t = 0; t < 100; t++) {
      const moved = (await current()) !== was;
      const wiping = await page.evaluate(() => !!document.querySelector(".rv-wipe.on"));
      if (moved && !wiping) break;
      await page.waitForTimeout(50);
    }
  }
  await page.click('#weekly-review-form button[type="submit"]');
  await until(() => {
    const s = JSON.parse(localStorage.getItem("lifequest_state") || "{}");
    return s.reviews && s.reviews.length > 0;
  }, "the closed week to be saved");
  await page.waitForSelector("#rv-ending:not(.d-none) .rv-continue", { timeout: 5000 });
  await page.click("#rv-ending .rv-continue");
  await page.click("#wk-next-week .wk-next-go");
  await page.waitForSelector("#rv-done-head", { timeout: 5000 });
}

const ONBOARDED = '#brand-home[href="#/welcome"]';

const readState = () => page.evaluate(() =>
  JSON.parse(localStorage.getItem("lifequest_state") || "null"));

// --- FLOW L: the first page (asterism/welcome.html, places-door.js) ---
// A first visit opens on it, not in the assessment. It must fit a phone in
// both languages, and its language button must survive two quick presses.
// tests/places-e2e.mjs plays it through.
try {
  const ctxL = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const pL = await ctxL.newPage();
  pL.on("pageerror", err => problems.push(`flowL uncaught: ${err.message}`));
  const pans = () => pL.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  await pL.goto(BASE);
  await pL.waitForURL(/\/asterism\/welcome\.html/);
  await pL.waitForSelector(".first .go", { timeout: 10000 });
  if (await pL.evaluate(() => document.documentElement.scrollHeight > innerHeight)) problems.push("flowL: the first page is longer than one screen at 375px");
  if (await pans()) problems.push("flowL: the first page scrolls sideways at 375px");
  // Two quick presses are there and back, even while the Thai words are still
  // downloading (they load on first use): they once both landed on Thai.
  await pL.click(".lang");
  await pL.click(".lang");
  await pL.waitForTimeout(1500);
  if (await pL.evaluate(() => document.documentElement.lang) !== "en") problems.push("flowL: two quick presses of the language button did not come back to English");
  await pL.click(".lang");
  await pL.waitForSelector("html[lang='th'] .first .go", { timeout: 10000 });
  if (await pans()) problems.push("flowL: the Thai first page scrolls sideways at 375px");
  if (!/^[^A-Za-z]+$/.test(await pL.innerText(".first .panel"))) problems.push("flowL: the Thai first page still has English on it");
  // The journey, at its own address, speaks the language chosen here.
  await pL.goto(`${BASE}/#/journey`);
  await pL.waitForSelector("html[lang='th'] #onboarding-form", { timeout: 10000 });
  const opened = await pL.evaluate(() => ({
    pill: !document.getElementById("journey-progress").classList.contains("d-none"),
    count: document.getElementById("progress-count")?.textContent
  }));
  if (!opened.pill || opened.count !== "0 / 8") problems.push(`flowL: the progress star is not showing 0 / 8 (${opened.count})`);
  // The wordmark leads back.
  await pL.click("#brand-home");
  await pL.waitForURL(/\/asterism\/welcome\.html/, { timeout: 10000 });
  await ctxL.close();
} catch (err) {
  problems.push(`flowL (the first page): ${err.message}`);
}

// --- FLOW 0: onboarding is usable without sight, and a resume is honest ---
// Own browser context, so its half-finished draft never leaks into flow 1.
//   a. The error line is announced: role="alert". It used to be a bare <p>.
//   b. Next moves focus to the new screen's heading. showScreen used to leave
//      focus on <body>, and #journey-status reads the same on every screen of a
//      chapter, so a screen-reader user heard nothing when the page changed.
//   c. A draft resumes at the first screen with anything unanswered, even when
//      it says it was further on -- and even when an earlier release wrote it.
//      Resuming onto the saved step alone could put the reader past blanks,
//      onto a chapter ending whose recap had nothing to recap.
try {
  const ctx0 = await browser.newContext();
  const p0 = await ctx0.newPage();
  p0.on("pageerror", err => problems.push(`flow0 uncaught: ${err.message}`));
  await p0.goto(`${BASE}/#/journey`, { waitUntil: "networkidle" });
  await p0.waitForSelector("#onboarding-form", { timeout: 10000 });

  if ((await p0.getAttribute("#onboarding-error", "role")) !== "alert") {
    problems.push('flow0: #onboarding-error is not role="alert", so a blocked Next is silent to a screen reader');
  }

  // Answer the prologue only.
  await p0.evaluate(() => {
    const first = document.getElementById("onb-page-0");
    first.querySelectorAll('input[type="number"]').forEach(i => {
      i.value = i.min !== "" ? i.min : "1";
      i.dispatchEvent(new Event("input", { bubbles: true }));
    });
    first.querySelectorAll("select").forEach(s => {
      const opt = Array.from(s.options).find(o => o.value !== "");
      if (opt) { s.value = opt.value; s.dispatchEvent(new Event("change", { bubbles: true })); }
    });
  });
  await p0.click("#onb-page-0 .btn-onb-next");
  const focused = await p0.evaluate(() => {
    const el = document.activeElement;
    return { tag: el?.tagName, page: el?.closest(".survey-page")?.id };
  });
  if (focused.tag !== "H2" || focused.page !== "onb-page-1") {
    problems.push(`flow0: after Next, focus is on ${focused.tag} in ${focused.page}, not the heading of onb-page-1`);
  }

  // Claim the reader got to screen 12, from an older release, then reload.
  await p0.evaluate(() => {
    const key = "lifequest_draft_onboarding";
    const draft = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify({ ...draft, v: "1", step: 12 }));
  });
  await p0.reload({ waitUntil: "networkidle" });
  await p0.waitForSelector("#onboarding-form", { timeout: 10000 });
  const resumed = await p0.evaluate(() => ({
    page: document.querySelector(".survey-page:not(.d-none)")?.id,
    age: document.getElementById("onb-age").value,
    line: document.querySelector("#onb-page-0 .nl-range").getAttribute("aria-valuetext"),
    visibleErrors: Array.from(document.querySelectorAll(".survey-page:not(.d-none) .field-error"))
      .filter(e => !e.classList.contains("d-none")).length
  }));
  if (resumed.age !== "15" || resumed.line !== "15") {
    problems.push("flow0: a draft from an earlier release was discarded instead of restored");
  }
  if (resumed.page !== "onb-page-1") {
    problems.push(`flow0: resumed on ${resumed.page}; the first screen with anything unanswered is onb-page-1`);
  }
  if (resumed.visibleErrors > 0) {
    problems.push(`flow0: the resumed screen opened with ${resumed.visibleErrors} error message(s) the reader did nothing to earn`);
  }
  await ctx0.close();
} catch (err) {
  problems.push(`flow0 (onboarding focus and resume): ${err.message}`);
}

// --- FLOW J: the language button, pressed mid-journey ---
// The owner's report: the questions stayed in the old language. The journey's
// content was built once at import, so the re-render drew the same strings.
// Own context, at phone size. Asserts on the question text itself, that the
// answer already given survives, and that the reader stays on the screen they
// were reading -- including one they reached by Next and typed nothing on,
// which the draft's saved step does not know about.
try {
  const ctxJ = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pJ = await ctxJ.newPage();
  pJ.on("pageerror", err => problems.push(`flowJ uncaught: ${err.message}`));
  await pJ.goto(`${BASE}/#/journey`, { waitUntil: "networkidle" });
  await pJ.waitForSelector("#onboarding-form", { timeout: 10000 });
  const visible = () => pJ.evaluate(() => {
    const pageEl = document.querySelector(".survey-page:not(.d-none)");
    return {
      page: pageEl?.id,
      legend: pageEl?.querySelector("fieldset.survey-question legend")?.textContent.trim() || "",
      checked: pageEl ? Array.from(pageEl.querySelectorAll('input[type="radio"]:checked'), r => r.name + "=" + r.value) : [],
      age: document.getElementById("onb-age")?.value,
      income: document.getElementById("onb-income")?.value,
      resumeShown: !document.getElementById("onb-resume").classList.contains("d-none")
    };
  });
  // Prologue and the money screen, so the CFPB questions are next.
  await pJ.evaluate(() => {
    const scope = document.querySelector(".survey-page:not(.d-none)");
    scope.querySelectorAll('input[type="number"]').forEach(i => { i.value = "30"; i.dispatchEvent(new Event("input", { bubbles: true })); });
    scope.querySelectorAll("select").forEach(s => { s.value = s.options[s.options.length - 1].value; s.dispatchEvent(new Event("change", { bubbles: true })); });
  });
  await pJ.click(".survey-page:not(.d-none) .btn-onb-next");
  await pJ.fill("#onb-income", "25000");
  await pJ.fill("#onb-savings", "3000");
  await pJ.click(".survey-page:not(.d-none) .btn-onb-next");
  const blank = await visible();
  await pressLang(pJ);
  const blankTh = await visible();
  if (blankTh.page !== blank.page) problems.push(`flowJ: switching language on an untouched screen moved ${blank.page} to ${blankTh.page}`);

  await pJ.check('.survey-page:not(.d-none) input[name="cfpb-q0"] >> nth=2', { force: true });
  const th = await visible();
  await pressLang(pJ);
  const en = await visible();
  if (!/[฀-๿]/.test(th.legend)) problems.push(`flowJ: after switching to Thai the question still reads "${th.legend}"`);
  if (/[฀-๿]/.test(en.legend) || en.legend === th.legend) problems.push(`flowJ: after switching back the question reads "${en.legend}"`);
  if (en.page !== th.page) problems.push(`flowJ: the switch moved the reader from ${th.page} to ${en.page}`);
  if (en.checked.join() !== th.checked.join() || en.checked.length !== 1) {
    problems.push(`flowJ: the answer did not survive the switch (${th.checked} -> ${en.checked})`);
  }
  if (en.age !== "30" || en.income !== "25000") problems.push("flowJ: earlier answers were lost on the switch");
  if (en.resumeShown) problems.push('flowJ: a language switch showed "Picked up where you left off"');
  await ctxJ.close();
} catch (err) {
  problems.push(`flowJ (language switch mid-journey): ${err.message}`);
}

// --- FLOW 1: full onboarding -> dashboard ---
// Blank-first: nothing is pre-filled, every required field must be answered,
// and there is no express shortcut. Fill every screen at once, even the hidden
// ones, then walk the whole flow and submit.
try {
  await page.goto(`${BASE}/#/journey`, { waitUntil: "networkidle" });
  await page.waitForSelector("#onboarding-form", { timeout: 10000 });

  // Number inputs -> their min (a valid in-range value); dropdowns -> their
  // first real option; every survey question -> its first radio.
  await page.evaluate(() => {
    document.querySelectorAll('#onboarding-form input[type="number"]').forEach(i => {
      i.value = i.min !== "" ? i.min : "1";
      i.dispatchEvent(new Event("input", { bubbles: true }));
    });
    document.querySelectorAll("#onboarding-form select").forEach(s => {
      const opt = Array.from(s.options).find(o => o.value !== "");
      if (opt) { s.value = opt.value; s.dispatchEvent(new Event("change", { bubbles: true })); }
    });
    document.querySelectorAll("#onboarding-form fieldset.survey-question").forEach(fs => {
      const r = fs.querySelector('input[type="radio"]');
      if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
    });
    // The painted week (views/activity-fields.js): walking on Monday to
    // Wednesday. Its length is the first step, 10 minutes, chosen above.
    for (const d of [0, 1, 2]) {
      const day = document.querySelector(`input[name="onb-walk-days-d${d}"]`);
      day.checked = true;
      day.dispatchEvent(new Event("change", { bubbles: true }));
    }
    // The plastic tally: a shopping bag and a straw, counted with + as a
    // reader would, so the count comes from the counts and not from the box
    // set above. And the fourth giving step, a regular gift of about 500 baht.
    for (const i of [0, 2]) {
      document.getElementById(`onb-plastics-i${i}`).closest(".tally-item").querySelector(".tally-more").click();
    }
    const gift = document.querySelector('input[name="onb-donations-pick"][value="500"]');
    gift.checked = true;
    gift.dispatchEvent(new Event("change", { bubbles: true }));
    // A weight with a half kilo, as a tester really typed it. Whole numbers
    // hid the bug where the browser's own step check refused this on its
    // hidden screen and swallowed Complete Assessment without a word.
    const weight = document.getElementById("onb-weight");
    weight.value = "65.5";
    weight.dispatchEvent(new Event("input", { bubbles: true }));
  });

  // The form is novalidate, so the app alone holds age to 15-100: an age of
  // 150 must stop the first Next with a message, not be saved as 100.
  await page.fill("#onb-age", "");
  await page.locator(".survey-page:not(.d-none) .btn-onb-next").first().click();
  const blank = await page.evaluate(() => [document.getElementById("onb-age-err").textContent, document.getElementById("onb-age").getAttribute("aria-describedby")].join());
  if (blank !== "Required.,onb-age-err") problems.push(`flow1: a blank age said "${blank}"`);
  await page.fill("#onb-age", "150");
  await page.locator(".survey-page:not(.d-none) .btn-onb-next").first().click();
  const ageStopped = await page.evaluate(() => ({
    error: !document.getElementById("onb-age-err").classList.contains("d-none"),
    stayed: !document.getElementById("onb-age").closest(".survey-page").classList.contains("d-none")
  }));
  if (!ageStopped.error || !ageStopped.stayed) problems.push(`flow1: an age of 150 was not stopped at Next (${JSON.stringify(ageStopped)})`);
  await page.fill("#onb-age", "15");

  // Enter in a box presses this screen's Next. The browser's own Enter
  // submitted the whole form, which jumped ahead to the first blank screen.
  await page.press("#onb-age", "Enter");
  const afterEnter = await page.evaluate(() => ({
    step: document.getElementById("onboarding-form").dataset.step,
    error: document.getElementById("onboarding-error")?.classList.contains("d-none") === false
  }));
  if (afterEnter.step !== "1" || afterEnter.error) problems.push(`flow1: Enter in the age box did not act as Next (${JSON.stringify(afterEnter)})`);
  // The screen is saved with the draft, so a reload would come back here.
  const draftStep = await page.evaluate(() => JSON.parse(localStorage.getItem("lifequest_draft_onboarding") || "{}").step);
  if (draftStep !== 1) problems.push(`flow1: moving to screen 1 saved the draft at step ${draftStep}`);

  // Walk every screen to the last one, then submit.
  //
  // THE SCREEN COUNT IS DELIBERATELY NOT WRITTEN DOWN HERE. This loop used to
  // read `for (let i = 0; i < 5; i++)` because onboarding was six pages. v81
  // made it thirty screens and the literal did not fail loudly: it walked five,
  // stopped in the middle of the assessment, and timed out waiting for a submit
  // button still hidden twenty-four screens away. Flows 2 through 6 then failed
  // with it, each reporting its own symptom ("null has no baseline",
  // "the dashboard never appeared"), so one stale number read as six unrelated
  // breakages. Walking until no Next remains cannot go stale.
  //
  // Each Next re-validates its own screen, so a missed field still fails here
  // rather than silently passing. The bound is a stuck-loop guard, not a screen
  // count -- if it is ever reached, the flow has stopped advancing and the
  // assertion below says so.
  let walked = 0;
  for (; walked < 200; walked++) {
    const next = page.locator(".survey-page:not(.d-none) .btn-onb-next");
    if ((await next.count()) === 0) break;
    await next.click();
  }
  if (walked >= 200) {
    problems.push("flow1: onboarding never reached its last screen — a Next click is not advancing");
  }
  // Proves the walk ended where the assessment ends rather than stalling on a
  // screen that happens to have no Next of its own.
  await page.waitForSelector('.survey-page:not(.d-none) button[type="submit"]', { timeout: 10000 });
  await page.click('#onboarding-form button[type="submit"]');

  await page.waitForSelector(ONBOARDED, { state: "attached", timeout: 10000 });
  const state = await readState();
  if (!state?.onboarded) problems.push("flow1: state not onboarded after completing the assessment");
  if (state?.profile?.name !== "Guest") problems.push(`flow1: the journey asks no name, yet saved "${state?.profile?.name}"`);
  if (state?.profile?.weight !== 65.5) problems.push(`flow1: a 65.5 kg weight was saved as ${state?.profile?.weight}`);
  // The painted week and the learning steps store the numbers the old boxes
  // did: three painted walking days of 10 minutes, nothing else, and the
  // first learning step ("None", 0 hours).
  const moved = ["weeklyWalkingDays", "weeklyWalkingMins", "weeklyVigorousDays", "weeklyVigorousMins", "weeklyModerateDays", "weeklyModerateMins", "weeklyLearningHours"]
    .map(f => state?.profile?.[f]).join(",");
  if (moved !== "3,10,0,0,0,0,0") problems.push(`flow1: the painted week and learning saved ${moved}, not 3,10,0,0,0,0,0`);
  const given = ["singleUsePlastics", "monthlyDonations", "volunteeringHours"].map(f => state?.profile?.[f]).join(",");
  if (given !== "2,500,0") problems.push(`flow1: the plastic tally and giving steps saved ${given}, not 2,500,0`);
  if (state?.profile?.assessmentComplete !== true) {
    problems.push("flow1: a completed baseline must be marked assessmentComplete=true");
  }
  if (!state?.baseline?.date) problems.push("flow1: no baseline captured");
  const dashboardText = await page.textContent("#main-view");
  if (!dashboardText || dashboardText.length < 100) {
    problems.push("flow1: dashboard rendered empty");
  }
  // Home: the top is the reader's own star, and every aspect
  // row carries the population average the old radar drew as a dashed line.
  // Waited for: the onboarded flag lands before Home has drawn, and on a slow
  // runner the check below used to read the page in between.
  await page.waitForSelector(".home .home-star svg polygon", { state: "attached", timeout: 10000 }).catch(() => {});
  const home = await page.evaluate(() => ({
    star: !!document.querySelector(".home .home-star svg polygon"),
    averages: document.querySelectorAll(".home .ar-meter .meter em").length,
    where: `${location.hash} ${document.querySelector("#main-view > *")?.className || "(empty)"}`
  }));
  if (!home.star) problems.push(`flow1: Home is missing your star (at ${home.where})`);
  if (home.averages !== 8) problems.push(`flow1: ${home.averages} aspect rows tick the average, not 8`);
  // The name is asked here, once: an empty box saves nothing, a name replaces it.
  await page.click("#home-name-form button");
  const waiting = await page.evaluate(() => document.activeElement?.id);
  if (waiting !== "home-name" || (await readState()).profile.name !== "Guest") problems.push(`flow1: an empty name went in (focus on ${waiting})`);
  await page.fill("#home-name", "  E2E Runner ");
  await page.press("#home-name", "Enter");
  const greeted = await page.evaluate(() => [document.querySelector(".home-name")?.textContent, !!document.getElementById("home-name-form"), document.activeElement?.className].join());
  if (greeted !== "E2E Runner,false,home-name" || (await readState()).profile.name !== "E2E Runner") problems.push(`flow1: the name on Overview: ${greeted}`);
  // A footnote mark (v141) jumps to its note at the end and back, and never
  // changes the route: the router reads the hash.
  const route = await page.evaluate(() => location.hash);
  await page.click("#fnref-index");
  const jumped = await page.evaluate(() => ({ focused: document.activeElement?.id, hash: location.hash }));
  if (jumped.focused !== "fn-index" || jumped.hash !== route) problems.push(`flow1: the Balance Index footnote did not jump to its note (${JSON.stringify(jumped)})`);
  await page.click("#fn-index .fn-mark");
  const back = await page.evaluate(() => ({ focused: document.activeElement?.id, hash: location.hash }));
  if (back.focused !== "fnref-index" || back.hash !== route) problems.push(`flow1: the note's back link did not return (${JSON.stringify(back)})`);
} catch (err) {
  problems.push(`flow1 (full onboarding): ${err.message}`);
}

// --- FLOW 2: closing the week -> measured values land, goals grade, points pay ---
// Onboarding counts as this week's measurement, so backdate the baseline a
// week to make the review due, exactly as a returning user would find it.
// What is due is a dot on the This week link (v157, in place of Overview's
// To do), read by its element rather than its words.
const dueDotShown = () =>
  page.evaluate(() => !!document.querySelector('#navpill a[href="#/week"] .nav-dot'));

try {
  const before = await readState();

  // The journey was this week's measurement: nothing is due yet.
  if (await dueDotShown()) {
    problems.push("flow2: the nav marked a review due in the journey's own week");
  }

  // The week of the journey: nothing to close yet, and the page says when.
  await goTo("week");
  const firstWeek = await page.textContent("#rv-done-head");
  if (!/first week closes on/i.test(firstWeek)) problems.push(`flow2: the week of the journey said "${firstWeek}"`);

  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("lifequest_state"));
    s.baseline.date = new Date(Date.now() - 8 * 86400000).toISOString();
    localStorage.setItem("lifequest_state", JSON.stringify(s));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("#navpill:not(.d-none)", { timeout: 10000 });
  if (!(await dueDotShown())) problems.push("flow2: a review came due and the nav did not mark it");
  // An address saved before v197 still leads to the closing.
  await page.goto(`${BASE}/#/review`);
  await page.waitForSelector("#weekly-review-form", { timeout: 10000 });

  // The language button mid-review: the review has no draft, so before the fix
  // a switch rebuilt it on its first screen with last week's numbers. Switched
  // twice so the flows after this one still start in English.
  await page.click(".rv-step:not(.d-none) .rv-next");
  await page.waitForSelector("#rv-step-1:not(.d-none)", { timeout: 5000 });
  // The painted week, opened from its words: hard exercise Monday to Friday, by real clicks.
  await page.click(".rv-step:not(.d-none) .wk .easy-change");
  for (let d = 0; d < 5; d++) await page.click(`.rv-step:not(.d-none) .wk-row[data-kind="vig"] .wk-cell >> nth=${d}`);
  await pressLang(page);
  await pressLang(page);
  const kept = await page.evaluate(() => ({
    step: document.querySelector(".rv-step:not(.d-none)")?.id,
    days: document.getElementById("rev-weeklyVigorousDays")?.value
  }));
  if (kept.step !== "rv-step-1") problems.push(`flow2: a language switch moved the review from rv-step-1 to ${kept.step}`);
  if (kept.days !== "5") problems.push(`flow2: a language switch dropped a painted review answer (5 -> ${kept.days})`);
  if (await page.isVisible("#rv-step-1 .wk-said")) problems.push("flow2: the week's words stayed over another answer");

  // Newly painted hard days with no length yet are refused, not saved as 0.
  await page.click(".rv-step:not(.d-none) .rv-next");
  const blank = await page.evaluate(() => ({
    step: document.querySelector(".rv-step:not(.d-none)")?.id,
    error: document.getElementById("rev-weeklyVigorousMins-err")?.textContent || ""
  }));
  if (blank.step !== "rv-step-1" || !blank.error) problems.push(`flow2: painted days with no length were let through (${JSON.stringify(blank)})`);
  await page.click('.rv-step:not(.d-none) .wk-len[data-kind="vig"] label:has(input[value="30"])');

  // A reload keeps the typed numbers and the screen, and says so.
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector("#weekly-review-form", { timeout: 10000 });
  const resumed = await page.evaluate(() => ({
    step: document.querySelector(".rv-step:not(.d-none)")?.id,
    days: document.getElementById("rev-weeklyVigorousDays")?.value,
    banner: !document.getElementById("rv-resume").classList.contains("d-none")
  }));
  if (resumed.step !== "rv-step-1" || resumed.days !== "5" || !resumed.banner) {
    problems.push(`flow2: a reload lost the half-done review (${JSON.stringify(resumed)})`);
  }

  // Enter in a field goes to the next screen; it used to submit the review.
  await page.press('input[name="rev-weeklyVigorousDays-d0"]', "Enter");
  for (let t = 0; t < 60 && await page.evaluate(() => !!document.querySelector(".rv-wipe.on") || !document.querySelector("#rv-step-2:not(.d-none)")); t++) {
    await page.waitForTimeout(50);
  }
  const entered = await page.evaluate(() => ({
    step: document.querySelector(".rv-step:not(.d-none)")?.id,
    reviews: (JSON.parse(localStorage.getItem("lifequest_state")).reviews || []).length
  }));
  if (entered.step !== "rv-step-2" || entered.reviews) problems.push(`flow2: Enter in a review box did not act as Next (${JSON.stringify(entered)})`);
  await page.click(".rv-step:not(.d-none) .rv-back");
  await page.click(".rv-step:not(.d-none) .rv-back");

  // The form is prefilled; only touch what changed this week.
  await walkReview({ "rev-waterLiters": "2.5" });
  // The 60+ points can trigger the level-up dialog; Escape dismisses it.
  await page.keyboard.press("Escape");

  const after = await readState();
  const review = after?.reviews?.[0];
  if (!/^\d{4}-W\d+$/.test(review?.week || "")) {
    problems.push(`flow2: review week key malformed (${review?.week})`);
  }
  if (review?.inputs?.waterLiters !== 2.5) problems.push("flow2: measured water intake not recorded");
  if (after?.profile?.waterLiters !== 2.5) problems.push("flow2: measured value did not land in the profile");
  const gained = (after?.profile?.lifetimeXp || 0) - (before?.profile?.lifetimeXp || 0);
  if (gained < 60) problems.push(`flow2: expected >=60 points from the review, got ${gained}`);
  const waterPledge = after?.goals?.find(g => g.templateId === "water");
  if (!waterPledge?.lastResult) {
    problems.push("flow2: water pledge was not graded by the review");
  } else if (waterPledge.lastResult.met !== true) {
    problems.push("flow2: 2.5 L/day must meet the 2 L/day default pledge");
  }

  // The other half of the gate: deferred is not the same as suppressed. With a
  // review on record the prompt has to actually arrive, or the birthday becomes
  // a question the app never asks and the level silently never advances.
  await goTo("dashboard");
  // The menu link is in the DOM the whole time, so waiting on it would wait for
  // nothing, and the check below would race renderDashboard (the old tab button
  // did exactly that).
  // This failed roughly one run in three, on this release AND on v77 (measured:
  // 2 of 4 on v77, 1 of 3 on HEAD), which is exactly the kind of intermittent
  // red that trains people to re-run CI instead of reading it.
  // Wait for a card the dashboard actually renders, then give the prompt its own
  // bounded wait so a genuine absence still fails the flow.
  await page.waitForSelector(".home-top .balance-index", { timeout: 10000 });
  if (await dueDotShown()) problems.push("flow2: the nav still marked the review due once it was done");
  // The birthday question left Overview (v157); Your year always carries it.
  await page.goto(`${BASE}/#/year`);
  const birthdayAsked = await page
    .waitForSelector("#year-birthday-form", { timeout: 5000 })
    .then(() => true, () => false);
  if (!birthdayAsked) problems.push("flow2: Your year no longer asks when your year turns");
} catch (err) {
  problems.push(`flow2 (closing the week): ${err.message}`);
}

// --- FLOW 2b: the pages that used to take a wrong answer without a word ---
try {
  if (await page.evaluate(() => localStorage.getItem("lifequest_draft_review"))) {
    problems.push("flow2b: the review's draft outlived the review it was for");
  }

  // The Re-assessment, opened by hand before one is due, asks nothing.
  await page.goto(`${BASE}/#/checkin`);
  await page.waitForSelector(".checkin-view", { timeout: 10000 });
  const checkin = await page.evaluate(() => ({
    form: !!document.getElementById("checkin-form"),
    text: document.querySelector(".checkin-view").textContent
  }));
  if (checkin.form || !/next re-assessment opens on/i.test(checkin.text)) {
    problems.push(`flow2b: a Re-assessment that is not due still asked its questions (${JSON.stringify(checkin).slice(0, 120)})`);
  }

  // Goals: one is added, moved on its line by the keyboard, and taken away after a yes.
  await goTo("week");
  const goalsBefore = (await readState()).goals.length;
  await page.click(".goals-offers > summary");
  const id = await page.evaluate(() => document.querySelector(".cat[data-template]")?.dataset.template);
  await page.click(`[data-add="${id}"]`);
  const added = (await readState()).goals.at(-1);
  if (added.templateId !== id) problems.push(`flow2b: ${id} was not added (${added.templateId})`);
  await page.keyboard.press("ArrowRight");
  const moved = (await readState()).goals.at(-1);
  if (!(moved.target > added.target)) problems.push(`flow2b: the goal's line was not focused or did not move it (${added.target} -> ${moved.target})`);
  await page.click(`[data-remove="${added.id}"]`);
  if ((await readState()).goals.length !== goalsBefore + 1) problems.push("flow2b: a goal went without asking");
  await page.click(`[data-confirm-remove="${added.id}"]`);
  if ((await readState()).goals.length !== goalsBefore) problems.push("flow2b: a goal said yes to was not taken away");

  // The mini apps: what is done there is kept, counted on This week, and can be taken back.
  await page.click('.wk-tile[href="#/week/walk"]');
  await page.waitForSelector('.wk-play[data-play="walk"] .wk-add', { timeout: 10000 });
  await page.focus(".wk-add");
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
  await page.click(".wk-go");
  await page.click(".wk-back");
  await page.waitForSelector(".wk-tiles", { timeout: 5000 });
  const walkedWords = await page.textContent('.wk-tile[href="#/week/walk"]');
  if (!/20 of 150 minutes/.test(walkedWords)) problems.push(`flow2b: a walk was not counted (${walkedWords.replace(/\s+/g, " ")})`);
  await page.click('.wk-tile[href="#/week/save"]');
  await page.click('.wk-play[data-play="save"] [data-note="100"]');
  await page.click('.wk-play [data-note="20"]');
  await page.click(".wk-undo");
  const jar = (await readState()).weekLog.filter(e => e.type === "jar").map(e => e.n);
  if (JSON.stringify(jar) !== "[100]") problems.push(`flow2b: the jar holds ${JSON.stringify(jar)}, not one 100 note`);
  await page.click(".wk-back");
  await page.click('.wk-tile[href="#/week/table"]');
  await page.click('.wk-play[data-play="table"] [data-who="friend"]');
  await page.click('.wk-play [data-who="other"]');
  await page.click(".wk-undo");
  const bowls = (await readState()).weekLog.filter(e => e.type === "bowl").map(e => e.who);
  if (JSON.stringify(bowls) !== '["friend"]') problems.push(`flow2b: the table holds ${JSON.stringify(bowls)}, not one friend's bowl`);
  await page.click(".wk-back");

  // The night sky: yours in front, the next one by its arrow, and home again to yours.
  const paintings = new Set();
  page.on("request", r => { if (r.url().includes("/sky/figures/")) paintings.add(r.url()); });
  await goTo("sky");
  await page.waitForSelector(".sky-page .sky-name", { timeout: 10000 });
  const yours = await page.textContent(".sky-name");
  // Only the figures in view have fetched their paintings.
  for (let i = 0; i < 40 && !paintings.size; i++) await page.waitForTimeout(100);
  const inView = paintings.size;
  if (inView < 1 || inView > 20) problems.push(`flow2b: ${inView} of the 28 figures fetched their paintings on arrival`);
  await page.click('.sky-row [data-step="1"]');
  const nextFigure = await page.textContent(".sky-page [aria-live]");
  if (nextFigure.includes(yours) || !/Rises when/.test(nextFigure)) problems.push(`flow2b: the sky's arrow led nowhere (${nextFigure.replace(/\s+/g, " ")})`);
  await page.click(".sky-mine");
  if (await page.textContent(".sky-name") !== yours) problems.push("flow2b: the sky did not go back to the reader's own figure");
  const skyRoom = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  if (skyRoom > 0) problems.push(`flow2b: the sky is ${skyRoom}px taller than the screen`);
  await page.click(".sky-page .wk-back");
  await page.waitForSelector(".home-top", { timeout: 10000 });

  // Profile: a cleared name is refused, not saved as "Guest".
  await goTo("profile");
  const nameBefore = (await readState()).profile.name;
  await page.fill("#pf-name", "  ");
  await page.click("#pf-save");
  const nameErr = await page.evaluate(() => document.getElementById("pf-name-err")?.textContent || "");
  if (!nameErr || (await readState()).profile.name !== nameBefore) problems.push(`flow2b: a blank name was saved (${nameErr})`);

  // The first page restores a backup, with no journey first. The backup is
  // Profile's own export, restored in a fresh browser.
  await page.goto(`${BASE}/#/profile`);
  await page.waitForSelector("#btn-export-data");
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#btn-export-data")]);
  const backupPath = await download.path();
  const fresh = await browser.newContext();
  const landing = await fresh.newPage();
  landing.on("pageerror", e => problems.push(`flow2b restore: uncaught: ${e.message}`));
  await landing.goto(`${BASE}/`);
  await landing.waitForSelector("#btn-restore-backup", { timeout: 10000 });
  const [chooser] = await Promise.all([landing.waitForEvent("filechooser"), landing.click("#btn-restore-backup")]);
  await chooser.setFiles(backupPath);
  await landing.waitForSelector(ONBOARDED, { state: "attached", timeout: 10000 });
  const restored = await landing.evaluate(() => JSON.parse(localStorage.getItem("lifequest_state")).profile.name);
  if (restored !== nameBefore) problems.push(`flow2b: the first page restored "${restored}", not "${nameBefore}"`);
  await fresh.close();
} catch (err) {
  problems.push(`flow2b (refused answers): ${err.message}`);
}

// --- FLOW 3: EN -> TH language toggle persists across reload ---
try {
  await pressLang(page);
  const lang = await page.evaluate(() => localStorage.getItem("lifequest_lang"));
  if (lang !== "th") problems.push(`flow3: toggle stored "${lang}", expected "th"`);
  const thaiBefore = await page.evaluate(() => /[฀-๿]/.test(document.body.innerText));
  if (!thaiBefore) problems.push("flow3: no Thai text rendered after toggle");

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector(ONBOARDED, { state: "attached", timeout: 10000 });
  const thaiAfter = await page.evaluate(() => /[฀-๿]/.test(document.body.innerText));
  if (!thaiAfter) problems.push("flow3: Thai did not survive the reload");
  const persisted = await page.evaluate(() => localStorage.getItem("lifequest_lang"));
  if (persisted !== "th") problems.push("flow3: language choice lost on reload");
} catch (err) {
  problems.push(`flow3 (language persistence): ${err.message}`);
}

// --- FLOW 4: the share sheet produces a real story image ---
// Asserts on the exported pixels rather than on any string, both because the
// app is in Thai by this point and because "the PNG is real and responds to
// the controls" is the thing that would actually break.
try {
  const dataUrl = () => page.evaluate(() =>
    document.getElementById("share-preview").toDataURL("image/png"));

  // Earlier flows leave the app on another route, and flow 3's reload preserves
  // the hash — so come back to the dashboard before looking for its controls.
  await goTo("dashboard");
  await page.waitForSelector("#btn-share-radar", { timeout: 10000 });
  await page.click("#btn-share-radar");
  await page.waitForSelector("#share-preview", { timeout: 10000 });

  const dims = await page.evaluate(() => {
    const c = document.getElementById("share-preview");
    return { w: c.width, h: c.height };
  });
  if (dims.w !== 1080 || dims.h !== 1920) {
    problems.push(`flow4: preview is ${dims.w}x${dims.h}, expected 1080x1920`);
  }

  // A blank canvas still encodes to a valid PNG, so size is the cheap proof
  // that something was actually painted onto it.
  const bytes = await page.evaluate(async () => {
    const c = document.getElementById("share-preview");
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    return blob ? blob.size : 0;
  });
  if (bytes < 5000) problems.push(`flow4: exported PNG is only ${bytes} bytes — likely blank`);

  // Each control must visibly change the image. until() doubles as the
  // wait and the assertion, so a control that silently does nothing times out.
  const beforeDetail = await dataUrl();
  // What the card shows changes by turning it over (v184: the switch went).
  await page.focus(".share-stack");
  await page.keyboard.press("Enter");
  await until(
    prev => document.getElementById("share-preview").toDataURL("image/png") !== prev,
    "the turned card to be redrawn", beforeDetail
  );

  // The dark card waits behind the light one (v182): a tap on its showing
  // edge brings it forward, and it is drawn, not blank.
  const edge = await page.evaluate(() => {
    const front = document.querySelector(".share-card.is-front").getBoundingClientRect();
    const back = document.querySelector('.share-card[data-theme="navy"]').getBoundingClientRect();
    const sheet = document.querySelector(".share-sheet").getBoundingClientRect();
    return { x: (front.right + Math.min(back.right, sheet.right)) / 2, y: front.top + front.height / 2 };
  });
  await page.mouse.click(edge.x, edge.y);
  await page.waitForSelector('.share-card.is-front[data-theme="navy"]', { timeout: 5000 });
  const darkBytes = await page.evaluate(async () => {
    const c = document.querySelector('canvas[data-theme="navy"]');
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    return blob ? blob.size : 0;
  });
  if (darkBytes < 5000) problems.push(`flow4: the dark card is only ${darkBytes} bytes — likely blank`);

  // Preferences live outside the app's own save, so an erase cannot clear them
  // and no schema migration was needed to add them.
  const prefs = await page.evaluate(() => localStorage.getItem("lifequest_share_prefs"));
  const parsed = JSON.parse(prefs || "{}");
  if (parsed.detail !== "character" || parsed.theme !== "navy") {
    problems.push(`flow4: share prefs stored ${prefs}, expected detail=character theme=navy`);
  }

  // A tap on the front card turns it over (v183): back to the scores, and
  // the card is drawn again with them.
  const beforeFlip = await page.evaluate(() => document.querySelector('canvas[data-theme="navy"]').toDataURL("image/png"));
  const middle = await page.evaluate(() => {
    const r = document.querySelector(".share-card.is-front").getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await page.mouse.click(middle.x, middle.y);
  await page.waitForSelector('.share-stack[data-detail="full"]', { timeout: 5000 });
  // Polled with evaluate: waitForFunction's polling trips the page's CSP
  // (no 'unsafe-eval') once the first wait is past.
  let redrawn = false;
  for (let i = 0; i < 50 && !redrawn; i++) {
    await page.waitForTimeout(100);
    redrawn = await page.evaluate(prev => document.querySelector('canvas[data-theme="navy"]').toDataURL("image/png") !== prev, beforeFlip);
  }
  if (!redrawn) problems.push("flow4: turning the card over did not redraw it");
  const flipped = await page.evaluate(() => document.querySelector(".share-card.is-front").dataset.theme);
  if (flipped !== "navy") problems.push(`flow4: a tap on the front card swapped it to ${flipped}`);

  await page.click("#share-close");
  const stillOpen = await page.evaluate(() => !!document.getElementById("share-preview"));
  if (stillOpen) problems.push("flow4: the share sheet did not close");
} catch (err) {
  problems.push(`flow4 (share sheet): ${err.message}`);
}

// --- FLOW 5: the phone layout holds up ---
// Guards the v45 mobile redesign. Every assertion here is a defect that was
// actually measured on a 375x812 screen before the redesign, so this is a
// regression test in the strict sense rather than a wish list:
//   - inputs at 15.2px, which makes iOS Safari zoom the page on every focus
//   - tap targets at 19-37px against a 44px standard
//   - navigation that scrolled away on a 5.6-screen page
//   - radar axis labels rendering past the left edge of the screen
try {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await goTo("dashboard");
  await page.waitForSelector(".home .home-star svg", { timeout: 10000 });

  // Nothing may force the page to pan sideways.
  const pans = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  if (pans) problems.push("flow5: the page scrolls horizontally at 375px");

  // Navigation must stay in reach on a long page: the header, and the menu
  // button in it, are sticky, so they are still on screen at the very bottom.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  const nav = await page.evaluate(() => {
    const r = document.getElementById("btn-menu").getBoundingClientRect();
    return { position: getComputedStyle(document.getElementById("site-header")).position,
      onScreen: r.top >= 0 && r.bottom <= window.innerHeight };
  });
  if (nav.position !== "sticky") problems.push(`flow5: the header is ${nav.position}, expected sticky`);
  if (!nav.onScreen) problems.push("flow5: the menu button scrolled off screen");

  // 16px is a hard iOS threshold, not a preference: 15.9px still zooms.
  // Radios and checkboxes are exempt — they open no keyboard.
  const smallFields = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll("input, select, textarea").forEach(el => {
      if (el.type === "radio" || el.type === "checkbox" || el.type === "hidden") return;
      if (!el.getBoundingClientRect().height) return;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 16) out.push(`${el.id || el.type}:${fs}px`);
    });
    return out;
  });
  if (smallFields.length) {
    problems.push(`flow5: fields under 16px will make iOS zoom: ${smallFields.join(", ")}`);
  }

  // Tap targets. A radio's own box is small by design; the label wrapping it is
  // the thing a thumb actually hits, so measure that instead.
  const smallTargets = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll("button, a.btn, .radio-option").forEach(el => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (r.height < 44) out.push(`${el.className || el.tagName}:${Math.round(r.height)}px`);
    });
    return out;
  });
  if (smallTargets.length) {
    problems.push(`flow5: tap targets under 44px: ${smallTargets.slice(0, 5).join(", ")}`);
  }

  // Your own data on the first screen, not behind a wall of prompts (before
  // v45 the radar started 1800px down). Home's hero is your star with the
  // Balance Index under it. The one thing allowed above it is the care notice
  // (this flow's answers cross the screening cutoff), so the hero must follow
  // the notice, or the header when there is none, directly, and hold the
  // Balance Index within one screen of its top.
  // Measured from the top of the page, whatever the steps above scrolled.
  const fold = await page.evaluate(() => {
    scrollTo({ top: 0, behavior: "instant" });
    const box = (sel) => document.querySelector(sel)?.getBoundingClientRect();
    const hero = box(".home .home-top");
    const above = box(".home .notice-panel") || box("#site-header");
    return { gap: hero.top - above.bottom, index: box(".home .balance-index-value").bottom - hero.top };
  });
  if (fold.gap > 8) problems.push(`flow5: ${Math.round(fold.gap)}px of something sits between the notice or header and your star`);
  if (fold.index > 812 - 80) problems.push(`flow5: the Balance Index is ${Math.round(fold.index)}px into the hero, past one screen`);
} catch (err) {
  problems.push(`flow5 (mobile layout): ${err.message}`);
}

// --- FLOW 6: a connected app pre-fills the weekly review ---
// The unit suite proves the rules; this proves the wiring — that a payload
// written by another page on this origin actually reaches the form, carries its
// source, and lands on the PER-DAY unit. 102 minutes over 3 days must appear as
// 34, the defect this whole feature was most likely to ship with.
//
// Runs in Thai (flow 3 left it there) and at 375px (flow 5), so it asserts on
// input values and the chip — "Runaway" is a proper noun, identical in both
// languages and taken from our own constant, never from the payload.
try {
  await page.evaluate(() => {
    // Unpadded, matching season.js isoWeekKey — "2026-W3", not "2026-W03". A
    // padded key still matches the reader's regex and then compares unequal, so
    // seeding one here would make this flow fail for nine weeks a year.
    const now = new Date();
    const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const week = Math.ceil(((d - new Date(Date.UTC(d.getUTCFullYear(), 0, 1))) / 86400000 + 1) / 7);

    // Local calendar dates: toISOString() would report yesterday for an evening
    // east of Greenwich, and the window would not contain the day it describes.
    const iso = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() || 7) - 1));

    localStorage.setItem("lifequest_connections", JSON.stringify({ midori: false, runaway: true }));
    localStorage.setItem("lbi_bridge_runaway", JSON.stringify({
      v: 1,
      source: "runaway",
      writtenAt: now.toISOString(),
      window: { isoWeek: `${d.getUTCFullYear()}-W${week}`, from: iso(monday), to: iso(now) },
      facts: { activeDays: 3, totalMinutes: 102, minutesPerActiveDay: 34, runsWithoutDuration: 1 }
    }));
  });

  // Flow 2 already submitted this week's review, so clear it and back-date the
  // baseline the same way flow 2 did — otherwise the form is not due.
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("lifequest_state"));
    s.reviews = [];
    s.baseline.date = new Date(Date.now() - 8 * 86400000).toISOString();
    localStorage.setItem("lifequest_state", JSON.stringify(s));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.goto(`${BASE}/#/week/close`);
  await page.waitForSelector("#weekly-review-form", { timeout: 10000 });

  const days = await page.inputValue("#rev-weeklyVigorousDays");
  const mins = await page.inputValue("#rev-weeklyVigorousMins");
  if (days !== "3") problems.push(`flow6: vigorous days pre-filled "${days}", expected "3"`);
  if (mins !== "34") {
    problems.push(`flow6: vigorous minutes pre-filled "${mins}", expected "34" — 102 min over 3 days is PER DAY`);
  }

  // The source must be visible on the boxes it filled, and only on those.
  const chips = await page.evaluate(() => Array.from(
    document.querySelectorAll("#weekly-review-form .prefill-chip"),
    el => `${el.closest(".wk") ? "painted week" : el.closest("label")?.getAttribute("for") || "?"}:${el.textContent.trim()}`
  ).sort());
  // One chip over the painted week, whose hard-exercise row Runaway fills.
  const expected = ["painted week:Runaway"];
  if (JSON.stringify(chips) !== JSON.stringify(expected)) {
    problems.push(`flow6: source chips were ${JSON.stringify(chips)}, expected ${JSON.stringify(expected)}`);
  }

  // Running is vigorous by definition; a runner who also walks keeps their own
  // answer rather than having it overwritten.
  const walking = await page.inputValue("#rev-weeklyWalkingMins");
  const walkingChip = await page.$("#weekly-review-form label[for='rev-weeklyWalkingMins'] .prefill-chip");
  if (walkingChip) problems.push("flow6: the walking box must never be pre-filled from a run log");

  // Submitting must still go through the ordinary gate: the answer is the
  // user's, so it lands in the profile and the review exactly like a typed one.
  await walkReview();
  await page.keyboard.press("Escape");

  const after = await readState();
  if (after?.profile?.weeklyVigorousDays !== 3 || after?.profile?.weeklyVigorousMins !== 34) {
    problems.push(`flow6: pre-filled values did not land in the profile (${after?.profile?.weeklyVigorousDays} days, ${after?.profile?.weeklyVigorousMins} min)`);
  }
  if (String(after?.profile?.weeklyWalkingMins ?? "") !== walking) {
    problems.push("flow6: submitting a pre-filled review changed the walking answer");
  }

  // Switching the connection off must stop the pre-fill immediately.
  await page.evaluate(() => {
    localStorage.setItem("lifequest_connections", JSON.stringify({ midori: false, runaway: false }));
    const s = JSON.parse(localStorage.getItem("lifequest_state"));
    s.reviews = [];
    localStorage.setItem("lifequest_state", JSON.stringify(s));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.goto(`${BASE}/#/week/close`);
  await page.waitForSelector("#weekly-review-form", { timeout: 10000 });
  const offChips = await page.$$("#weekly-review-form .prefill-chip");
  if (offChips.length) problems.push(`flow6: ${offChips.length} chip(s) survived switching the connection off`);
} catch (err) {
  problems.push(`flow6 (connected pre-fill): ${err.message}`);
}

// --- FLOW 7: the site menu (redesign R1) ---
// Runs in Thai at 375px, where flows 5 and 6 left the app, so it asserts on
// state and structure rather than on English strings.
try {
  const menuState = () => page.evaluate(() => ({
    expanded: document.getElementById("btn-menu").getAttribute("aria-expanded"),
    hidden: document.getElementById("site-menu").getAttribute("aria-hidden"),
    inert: document.getElementById("page").hasAttribute("inert"),
    stars: document.querySelectorAll("#site-menu .ch.hid").length,
    inMenu: !!document.activeElement?.closest("#site-menu"),
    focus: document.activeElement?.id || ""
  }));
  await page.click("#btn-menu");
  const opened = await menuState();
  if (opened.expanded !== "true" || opened.hidden !== "false") {
    problems.push(`flow7: the menu did not open (aria-expanded ${opened.expanded}, aria-hidden ${opened.hidden})`);
  }
  if (!opened.inert) problems.push("flow7: the page behind the open menu is not inert");
  if (!opened.inMenu) problems.push("flow7: focus did not move into the open menu");
  if (!opened.stars) problems.push("flow7: the menu's letters did not start as stars");
  // Every line lands by 1040ms.
  await page.waitForTimeout(1300);
  const landed = await menuState();
  if (landed.stars) problems.push(`flow7: ${landed.stars} letters were still stars after the reveal`);
  // A Thai vowel or tone mark alone in a cell means the text was split by code
  // unit, not by grapheme.
  const orphans = await page.evaluate(() => [...document.querySelectorAll("#site-menu .ch")]
    .filter(c => /^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(c.textContent)).length);
  if (orphans) problems.push(`flow7: ${orphans} menu cells start with a Thai mark`);
  await page.keyboard.press("Escape");
  const closed = await menuState();
  if (closed.expanded !== "false" || closed.inert) problems.push("flow7: Escape did not close the menu");
  if (closed.focus !== "btn-menu") problems.push(`flow7: after Escape focus is on #${closed.focus}, not the menu button`);
  // Reduced motion: the letters are simply there.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.click("#btn-menu");
  const reduced = await menuState();
  if (reduced.stars) problems.push(`flow7: with reduced motion ${reduced.stars} letters started as stars`);
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "no-preference" });
} catch (err) {
  problems.push(`flow7 (site menu): ${err.message}`);
}

await browser.close();

if (problems.length) {
  console.error("E2E FAILED:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log("e2e passed: the first page, onboarding, closing the week, the mini apps, the night sky, TH persistence, the share card, the phone layout, the connected pre-fill, and the site menu all work");
