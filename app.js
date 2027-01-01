// app.js - LifeQuest Core Coordinator

import { stateManager } from "./state.js";
import { openDialog, prefersReducedMotion } from "./views/helpers.js";
import { createViewLoader } from "./view-loader.js";
import { ASPECT_KEYS, ASPECT_META } from "./aspects.js";
import { t, tp, getLang, setLang, loadLang } from "./i18n.js";
import { APP_VERSION } from "./version.js";
import { syncReduceMotionAttr } from "./motion.js";
import { disposeMotion, endRoute } from "./views/motion-mount.js";
import { bindMenu, renderMenu, closeMenu, syncMenuRoute } from "./views/menu.js";
import { bindMagnet } from "./views/magnet.js";
import { withCarriedScreen } from "./views/lang-carry.js";
import { readDraft, clearAnswers } from "./draft.js";
import { bindLumi, closeLumi, setLumiAvailable } from "./views/lumi.js";
import { httpsUpgradeUrl } from "./secure-context.js";
import { bringAnswers, shouldBringAnswers } from "./moved.js";
import { keepFresh } from "./release.js";
import { forgetChats } from "./places-progress.js";
import { isShown } from "./goals.js";
import { createMotionButton } from "./asterism/shared/motion-button.js";

const TOAST_DURATION_MS = 1600;
const TABS = ["dashboard", "week"];
// This week's own pages: closing it, and the four mini apps. The addresses of
// the two pages it replaced (v196: Weekly Review, Goals) still lead to it.
const WEEK_PAGES = ["close", "breathe", "walk", "save", "table"];
const MOVED = { review: "week/close", quests: "week", goals: "week" };
const DEFAULT_TAB = "dashboard";
// Lumi's tips are off for now (the owner, 2026-10-01); true brings them back.
const LUMI_ON = false;

// Each screen's code is fetched the first time it is shown (view-loader.js;
// the owner, 2026-09-27: "load only the code each screen needs"). The first
// page is not one of them: it is asterism/welcome.html (places-door.js).
const views = createViewLoader({
  onboarding: () => import("./views/onboarding.js"),
  dashboard: () => import("./views/dashboard.js"),
  aspect: () => import("./views/aspect.js"),
  assessments: () => import("./views/assessments.js"),
  methodology: () => import("./views/methodology.js"),
  year: () => import("./views/yearreview.js"),
  star: () => import("./views/star-page.js"),
  sky: () => import("./views/sky-page.js"),
  profile: () => import("./views/profile.js"),
  week: () => import("./views/week.js"),
  play: () => import("./views/week-play.js"),
  review: () => import("./views/review.js")
}, {
  onError: (name, err) => {
    console.error(`The ${name} screen failed to load:`, err);
    showToast(t("This page could not load. Check your connection and try again."), "warning");
  }
});

// --- ROUTING (hash-based so GitHub Pages and the back button both work) ---

// Parses "#/dashboard" -> {type:"tab", tab} and "#/aspect/<key>" ->
// {type:"aspect", key}; anything unknown falls back to the dashboard.
function routeFromHash() {
  const path = window.location.hash.replace(/^#\/?/, "");
  const aspectMatch = path.match(/^aspect\/([a-zA-Z]+)$/);
  if (aspectMatch && ASPECT_KEYS.includes(aspectMatch[1])) {
    return { type: "aspect", key: aspectMatch[1] };
  }
  if (path === "checkin") {
    return { type: "checkin" };
  }
  if (path === "deep") {
    return { type: "deep" };
  }
  if (path === "methodology") {
    return { type: "methodology" };
  }
  // The first page again, for someone who has taken the journey: where the
  // ASTERISM wordmark leads (the owner, 2026-09-28; places-door.js).
  if (path === "welcome") {
    return { type: "welcome" };
  }
  // Not a tab: the level-year screen is occasional (one birthday a year, plus
  // the one-off birthday question), so it is reached from the status card
  // rather than taking a permanent fifth slot in a four-wide mobile tab grid.
  // Your star on a page of its own, zoomed into from Home's (v135).
  if (path === "star") {
    return { type: "star" };
  }
  // The 28 figures a constellation can be, yours lit.
  if (path === "sky") {
    return { type: "sky" };
  }
  if (path === "year") {
    return { type: "year" };
  }
  // Personal-info editor + the relocated data controls. A non-tab route like
  // methodology/checkin: reached from the header Profile button, not a fifth
  // slot in the four-wide mobile tab grid.
  if (path === "profile") {
    return { type: "profile" };
  }
  const [tab, page] = (Object.hasOwn(MOVED, path) ? MOVED[path] : path).split("/");
  if (tab === "week" && WEEK_PAGES.includes(page) && (page !== "breathe" || isShown("breathing"))) {
    // A week already closed has nothing to close: its address shows the week.
    return page === "close" && !stateManager.isWeeklyReviewDue() ? { type: "tab", tab } : { type: "tab", tab, page };
  }
  return { type: "tab", tab: TABS.includes(tab) ? tab : DEFAULT_TAB };
}

// Translate the static header/nav chrome that lives in index.html.
function applyChromeTranslations() {
  document.documentElement.lang = getLang();
  document.title = t("Asterism: Life Balance Index");
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  // The wordmark reads ASTERISM in both languages; its accessible name is
  // the translated app name.
  setText("brand-name", t("Asterism: Life Balance Index"));
  setText("skip-link", t("Skip to main content"));
  setText("navpill-dashboard", t("Overview"));
  setText("navpill-week", t("Small steps"));
  motionButton?.show();
  setText("footer-privacy", t("Privacy & Data"));
  setText("footer-methodology", t("Methodology"));
  setText("footer-source", t("Source code & license"));
  setText("footer-local", t("Stored only in this browser"));
  setText("footer-version", tp("Version {v}", { v: APP_VERSION }));
  // The toggle shows the language you would switch TO, in that language. Its
  // spoken name ends with the word it shows, so voice control can say it.
  const lang = document.getElementById("btn-lang");
  if (lang) {
    lang.innerHTML = getLang() === "th"
      ? '<span class="sr-only">เปลี่ยนภาษา: </span><span lang="en">EN</span>'
      : '<span class="sr-only">Switch language: </span><span lang="th">ไทย</span>';
  }
}

// The skip link moves FOCUS to <main>, it does not navigate. Following the
// href would set location.hash = "#main-view", and routeFromHash resolves
// anything it doesn't recognise to the dashboard — so the one control meant to
// save a keyboard user time would silently throw them off their current tab.
// #main-view already carries tabindex="-1" for exactly this.
function setupSkipLink() {
  const link = document.getElementById("skip-link");
  if (!link) return;
  const fresh = link.cloneNode(true);
  link.parentNode.replaceChild(fresh, link);
  fresh.addEventListener("click", (e) => {
    e.preventDefault();
    const main = document.getElementById("main-view");
    if (main) main.focus();
  });
}

// The button that pauses what moves by itself (WCAG 2.2.2), the places' own: one choice for the whole app.
let motionButton = null;
function setupMotionButton() {
  const actions = document.querySelector(".header-actions");
  if (motionButton || !actions) return;
  motionButton = createMotionButton({ t, onChange: (paused) => document.body.classList.toggle("stopped", paused) });
  document.body.classList.toggle("stopped", motionButton.paused());
  actions.prepend(motionButton.el);
}

function setupLanguageToggle() {
  const btn = document.getElementById("btn-lang");
  if (!btn) return;
  const newBtn = btn.cloneNode(true);
  btn.parentNode.replaceChild(newBtn, btn);
  // The Thai dictionary is fetched on first use (i18n.js). A pointer on the
  // button or focus on it starts the fetch, so the press usually finds it here.
  const warm = () => loadLang("th").catch(() => {});
  newBtn.addEventListener("pointerenter", warm, { once: true });
  newBtn.addEventListener("focus", warm, { once: true });
  newBtn.addEventListener("click", switchLanguage);
}

// Each press flips the language wanted; a switch lands only if it is still
// wanted once its dictionary is here. Two quick presses while Thai was still
// downloading otherwise both switched to Thai instead of there and back.
let wantedLang = null;
async function switchLanguage() {
  wantedLang = (wantedLang ?? getLang()) === "th" ? "en" : "th";
  const next = wantedLang;
  try {
    await loadLang(next);
  } catch (err) {
    wantedLang = null;
    console.error("The language failed to load:", err);
    showToast(t("This page could not load. Check your connection and try again."), "warning");
    return;
  }
  if (wantedLang !== next) return;
  wantedLang = null;
  // Switch only now, so no screen draws half in English.
  setLang(next);
  // Re-render everything in the new language, carrying across whatever is
  // half-typed and the screen a stepped form is on (views/lang-carry.js).
  withCarriedScreen(document.getElementById("main-view"), initializeApp);
  // initializeApp swaps this button for a fresh clone, which drops keyboard
  // focus to <body>; hand it to the new button so the next Tab goes on from
  // where the reader was.
  document.getElementById("btn-lang")?.focus({ preventScroll: true });
}

function initializeApp() {
  const state = stateManager.state;
  syncReduceMotionAttr();
  applyChromeTranslations();
  setupSkipLink();
  setupLanguageToggle();
  setupMotionButton();
  bindMenu();
  // The pills lean toward the pointer on every page (views/magnet.js).
  bindMagnet(document.getElementById("page"));
  renderMenu({ onboarded: state.onboarded });
  // Lumi speaks from the header's star once there are scores to speak about.
  bindLumi(() => stateManager.state);
  closeLumi();
  setLumiAvailable(LUMI_ON && state.onboarded);
  maybeOfferRecovery();

  if (!state.onboarded) {
    document.getElementById("navpill").classList.add("d-none");
    // Before the journey is finished there are only the first page and the
    // journey itself (renderFirstRun), and the menu offers just those and the
    // static Privacy page (views/menu.js). The wordmark leads to the first page.
    // The language toggle stays: a Thai reader needs it on the very first
    // screen.
    document.getElementById("brand-home").setAttribute("href", "#/");
    // The footer's Methodology link points at #/methodology, which is not a
    // first-run screen, so clicking it would land on the first page -- a link that
    // quietly goes somewhere else, and the one a hesitant reader reaches for
    // before handing over eighty-five answers about their income and their
    // mood. Hidden rather than wired, because renderMethodology needs a
    // baseline to describe. Giving them a way to read the methodology BEFORE
    // starting is worth doing and is its own change. Privacy & Data beside it
    // is a static page and works throughout.
    document.getElementById("footer-methodology").classList.add("d-none");
    renderFirstRun();
  } else {
    document.getElementById("navpill").classList.remove("d-none");
    document.getElementById("journey-progress").classList.add("d-none");
    document.body.classList.remove("on-journey");
    document.getElementById("brand-home").setAttribute("href", "#/welcome");
    document.getElementById("footer-methodology").classList.remove("d-none");
    renderActiveTab();
  }
}

// Before the journey is finished: the journey at #/journey, and at any other
// route (a bookmark to #/dashboard from before a reset included) the first
// page, which is a page of its own (places-door.js).
// Resolves once the screen is drawn (false when a later route replaced it).
function renderFirstRun() {
  if (window.placesDoor.open(false)) return Promise.resolve(false);
  disposeMotion();
  // So does what a page left running past its motion (v163: the aspect page).
  endRoute();
  document.body.classList.add("on-journey");
  // renderOnboarding fills and shows the progress pill.
  document.getElementById("journey-progress").classList.add("d-none");
  syncMenuRoute("journey");
  return views.show("onboarding", ({ renderOnboarding }) => drawJourney(renderOnboarding));
}

function drawJourney(renderOnboarding) {
  document.getElementById("main-view").innerHTML = `<div id="onboarding-mount"></div>`;
  renderOnboarding("onboarding-mount", () => {
    // Now that there is data worth keeping, ask the browser not to evict it.
    // Fire-and-forget: the grant is silent where supported and absent where
    // it isn't (Safari), so nothing in the UI waits on or reacts to it.
    stateManager.requestPersistentStorage();
    // The journey is done: Home is next. The hash moves to the dashboard's
    // own without a hashchange, so the address matches the screen.
    history.replaceState(null, "", "#/dashboard");
    initializeApp();
  });
}

// The hash without "#/".
function routeHashPath() {
  return window.location.hash.replace(/^#\/?/, "");
}

// Reset is the only irreversible action in the app, and localStorage is the
// only copy of the data — there is no server to restore from. A bare confirm()
// made "erase everything" a single OK away, with the backup option living in a
// different button the user had to know to press first. This offers the export
// inside the same decision, and makes erasing the deliberate choice.
function confirmReset() {
  const { overlay, close } = openDialog({
    label: t("Erase all data"),
    html: `
    <div class="popup-card">
      <h2 class="popup-title" style="font-family: var(--font-serif); font-weight: bold;">${t("Erase all data?")}</h2>
      <div class="reset-words"><p style="font-size: var(--text-md); margin-bottom: 8px;">${t("This deletes your results, goals, past weeks and unfinished answers.")}</p>
      <p style="font-size: var(--text-md); margin-bottom: 20px;"><strong>${t("It cannot be undone, and this browser holds the only copy.")}</strong></p></div>
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <button class="btn btn-primary btn-reset-export">${t("Download a backup, then erase")}</button>
        <button class="btn btn-danger btn-reset-confirm">${t("Erase without a backup")}</button>
        <button class="btn btn-reset-cancel">${t("Cancel")}</button>
      </div>
    </div>
  `
  });

  const wipe = () => {
    stateManager.resetState();
    // What the places' keepers were told goes with it.
    clearAnswers();
    forgetChats();
    window.location.hash = "";
    close();
    initializeApp();
  };

  overlay.querySelector(".btn-reset-export").addEventListener("click", () => {
    downloadBackup();
    // The browser does not say whether the file was saved (it may ask where, and be told no), so the reader does.
    overlay.querySelector(".popup-title").textContent = t("Is the backup saved?");
    overlay.querySelector(".reset-words").innerHTML = `<p style="font-size: var(--text-md); margin-bottom: 20px;">${t("Look for lifequest_backup in your downloads before you erase.")}</p>`;
    overlay.querySelector(".btn-reset-export").textContent = t("Download it again");
    overlay.querySelector(".btn-reset-confirm").textContent = t("It is saved. Erase now");
  });
  overlay.querySelector(".btn-reset-confirm").addEventListener("click", wipe);
  overlay.querySelector(".btn-reset-cancel").addEventListener("click", close);
}

function renderActiveTab() {
  // Whatever the last view set moving ends here, before the next one draws:
  // its springs, frame loops and window listeners all hang off this mount.
  disposeMotion();
  // So does what a page left running past its motion (v163: the aspect page).
  endRoute();
  const state = stateManager.state;
  const route = routeFromHash();
  if (window.placesDoor.open(true)) return Promise.resolve(false);
  const activeTab = route.type === "tab" ? route.tab : null;
  // Mark the current route in the menu and the quick links (aria-current).
  syncMenuRoute(routePath(route));
  syncDueDot();

  const [name, draw] = screenFor(route, activeTab, state);
  // Resolves once drawn: at once when the screen's code is already loaded.
  return views.show(name, (mod) => {
    draw(mod);
    announceRoute(route);
  });
}

// What is due shows as a dot on the This week link (the owner, v157, in
// place of Overview's To do): a weekly review open, or a monthly
// re-assessment due, which This week offers once the week is closed.
// The dot's words are for screen readers.
function syncDueDot() {
  const link = document.querySelector('#navpill a[href="#/week"]');
  if (!link) return;
  const due = stateManager.isWeeklyReviewDue() ? t("A week to close.")
    : stateManager.isCheckinDue() ? t("Monthly re-assessment due.") : "";
  let dot = link.querySelector(".nav-dot");
  if (!due) {
    dot?.remove();
    return;
  }
  if (!dot) {
    dot = document.createElement("span");
    dot.className = "nav-dot";
    dot.innerHTML = '<span class="sr-only"></span>';
    link.appendChild(dot);
  }
  dot.firstChild.textContent = ` ${due}`;
}

// Which screen a route shows, and how to draw it from that screen's module.
function screenFor(route, activeTab, state) {
  const main = "main-view";
  switch (route.type) {
    case "aspect": return ["aspect", m => m.renderAspectPage(main, state, route.key)];
    case "checkin": return ["assessments", m => m.renderCheckin(main, state, handleCheckinComplete)];
    case "deep": return ["assessments", m => m.renderDeepAssessment(main, state, handleDeepComplete)];
    case "methodology": return ["methodology", m => m.renderMethodology(main, state)];
    case "year": return ["year", m => m.renderYearReview(main, state, renderActiveTab)];
    case "star": return ["star", m => m.renderStarPage(main, state)];
    case "sky": return ["sky", m => m.renderSky(main, state)];
    case "profile": return ["profile", m => {
      m.renderProfile(main, state, handleProfileSaved);
      // The Export/Import/Reset controls live on this page now, so bind them
      // here — the freshly rendered buttons carry no stale listeners.
      setupBackupControls();
      document.getElementById("btn-reset-data")?.addEventListener("click", confirmReset);
    }];
    default: break;
  }
  if (route.page === "close") return ["review", m => m.renderReview(main, state, handleReviewComplete)];
  if (route.page) return ["play", m => m.renderPlay(main, state, route.page)];
  if (activeTab === "week") return ["week", m => m.renderWeek(main, state)];
  return ["dashboard", m => m.renderDashboard(main, state)];
}

// The hash path a route lives at, without "#/": what the menu's links point to.
function routePath(route) {
  if (route.type === "tab") return route.tab;
  if (route.type === "aspect") return `aspect/${route.key}`;
  return route.type;
}

// Announce the current view to screen readers on navigation (finding #12).
function announceRoute(route) {
  const el = document.getElementById("route-announcer");
  if (!el) return;
  const tabNames = { dashboard: "Overview", week: "Small steps" };
  const pageNames = { close: "Close the week", breathe: "Six slow breaths", walk: "Walk with Kao", save: "The savings jar", table: "The long table" };
  let label;
  if (route.type === "aspect") label = t(ASPECT_META[route.key]?.label || route.key);
  else if (route.type === "checkin") label = t("Re-assessment");
  else if (route.type === "deep") label = t("In-depth assessment");
  else if (route.type === "methodology") label = t("Methodology");
  else if (route.type === "year") label = t("Your year");
  else if (route.type === "star") label = t("Your star");
  else if (route.type === "sky") label = t("The night sky");
  else if (route.type === "profile") label = t("Profile");
  else if (route.type === "welcome") label = "Asterism";
  else label = t(pageNames[route.page] || tabNames[route.tab] || "Overview");
  el.textContent = tp("{view} view", { view: label });
}

// A recorded re-assessment was already told on its own ending (v167,
// views/ending.js), which said what moved; Continue brings the reader here.
function handleCheckinComplete(shifts) {
  if (!shifts) {
    showToast(t("Re-assessment needs a baseline — complete the initial assessment first."), "warning");
  }
  window.location.hash = "#/dashboard";
}

function handleDeepComplete(aspect, result) {
  if (result && result.score !== undefined) {
    showToast(tp("{aspect} saved. Your score is {score} (+60 points)", {
      aspect: t(ASPECT_META[aspect]?.label || aspect),
      score: result.score
    }));
  } else {
    showToast(t("In-depth assessment needs a baseline — complete the initial assessment first."), "warning");
  }
  renderActiveTab(); // stay on #/deep so the saved section shows as verified
}

function handleReviewComplete(record) {
  if (!record) {
    showToast(t("This week is already closed."), "warning");
    renderActiveTab();
    return;
  }
  // A write that persisted was already celebrated by the review's own ending
  // (views/review.js), which said what moved; the reader pressed Continue to
  // get here, so focus lands on the page they return to. When storage rejected
  // the write, the lifequest_storage_error listener below warns them instead.
  // The week is closed, so its address now shows This week.
  history.replaceState(null, "", "#/week");
  window.scrollTo({ top: 0, behavior: "instant" });
  renderActiveTab().then(() => document.getElementById("rv-done-head")?.focus({ preventScroll: true }));
}

// A profile edit re-renders the page (so the new values + scores show) and
// reports any score movement. `result.shifts` is the same aspect-keyed delta
// shape the check-in/review handlers already format.
function handleProfileSaved(result) {
  const shifts = (result && result.shifts) || {};
  const parts = Object.entries(shifts)
    .map(([key, v]) => `${t(ASPECT_META[key]?.label || key)} ${v >= 0 ? "+" : ""}${v}`);
  showToast(parts.length
    ? tp("Profile updated — {parts}", { parts: parts.join(" · ") })
    : t("Profile updated."));
  renderActiveTab();
}

// --- BACKUP EXPORT / IMPORT ---

// Shared by the header Export button and the dashboard's backup nudge, so both
// stamp lastExportAt (exportState does it) and the nudge clears on either path.
function downloadBackup() {
  const stamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([stateManager.exportState()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `lifequest_backup_${stamp}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast(t("Your backup is downloading."));
  renderActiveTab();
}

function setupBackupControls() {
  const exportBtn = document.getElementById("btn-export-data");
  if (exportBtn) {
    const newExportBtn = exportBtn.cloneNode(true);
    exportBtn.parentNode.replaceChild(newExportBtn, exportBtn);
    newExportBtn.addEventListener("click", downloadBackup);
  }

  const importBtn = document.getElementById("btn-import-data");
  const fileInput = document.getElementById("import-file-input");
  if (importBtn && fileInput) {
    const newImportBtn = importBtn.cloneNode(true);
    importBtn.parentNode.replaceChild(newImportBtn, importBtn);
    newImportBtn.addEventListener("click", confirmImport);
    bindFileImport(fileInput);
  }
}

// Importing replaces everything here, so it offers the same backup first as Reset does.
function confirmImport() {
  const { overlay, close } = openDialog({
    label: t("Import a backup"),
    html: `
    <div class="popup-card">
      <h2 class="popup-title" style="font-family: var(--font-serif); font-weight: bold;">${t("Replace all data?")}</h2>
      <p style="font-size: var(--text-md); margin-bottom: 20px;">${t("The file you choose replaces your Asterism results and history in this browser.")}</p>
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <button class="btn btn-primary btn-import-export">${t("Download a backup, then import")}</button>
        <button class="btn btn-danger btn-import-confirm">${t("Import without a backup")}</button>
        <button class="btn btn-import-cancel">${t("Cancel")}</button>
      </div>
    </div>
  `
  });
  // Looked up at the press: downloading draws the page again, with a new file field.
  const choose = () => {
    close();
    const input = document.getElementById("import-file-input");
    if (!input) return;
    input.value = "";
    input.click();
  };
  overlay.querySelector(".btn-import-export").addEventListener("click", () => { downloadBackup(); choose(); });
  overlay.querySelector(".btn-import-confirm").addEventListener("click", choose);
  overlay.querySelector(".btn-import-cancel").addEventListener("click", close);
}

// Reads the backup picked in `fileInput` and, when it is good, starts the app
// over on it. (The first page restores one too: asterism/app/upright.js.)
function bindFileImport(fileInput) {
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      stateManager.importState(await file.text());
      // Anything half-answered on this device is moot once a backup is in, and may be someone else's.
      clearAnswers();
      forgetChats();
      showToast(t("Data imported successfully."));
      initializeApp();
    } catch (err) {
      console.error("Import failed:", err);
      showToast(tp("Import failed: {msg}", { msg: err.message }), "warning");
    }
  });
}

// --- UNREADABLE-SAVE RECOVERY OFFER ---
// When a previous save couldn't be read after an update, state.loadState() kept
// it (in RECOVERY_KEY) instead of letting the next write overwrite it. Offer a
// one-time, non-destructive download so the user can rescue that data. Built
// with textContent + element.style (no innerHTML) so nothing here is a sink.
let recoveryOffered = false;
function maybeOfferRecovery() {
  if (recoveryOffered || !stateManager.hasRecoverableSave()) return;
  recoveryOffered = true; // don't re-show on every re-render this session

  const raw = stateManager.getRecoverableSave();
  if (!raw) return;

  const banner = document.createElement("div");
  banner.className = "recovery-banner";
  banner.setAttribute("role", "alert");
  banner.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:1200;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;padding:12px 16px;background:var(--color-navy,#24344d);color:#fff;font-size:var(--text-base);box-shadow:0 -2px 12px rgba(0,0,0,0.25);";

  const msg = document.createElement("span");
  msg.textContent = t("We found earlier data we couldn't open after an update. Download it before it's replaced.");
  banner.appendChild(msg);

  const download = document.createElement("button");
  download.type = "button";
  download.className = "btn btn-primary";
  download.style.cssText = "font-size:var(--text-sm);padding:4px 12px;";
  download.textContent = t("Download old data");
  download.addEventListener("click", () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const blob = new Blob([raw], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lifequest_recovered_${stamp}.json`;
    link.click();
    URL.revokeObjectURL(url);
    stateManager.clearRecoverableSave(); // rescued — stop offering it
    banner.remove();
    showToast(t("Your old data is downloading."));
  });
  banner.appendChild(download);

  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.className = "btn";
  dismiss.style.cssText = "font-size:var(--text-sm);padding:4px 12px;";
  dismiss.textContent = t("Dismiss");
  // Dismiss only hides the banner for this session; the data is intentionally
  // kept (not cleared) so it can't be lost by an accidental click.
  dismiss.addEventListener("click", () => banner.remove());
  banner.appendChild(dismiss);

  document.body.appendChild(banner);
}

// --- FLOATING TEXT FEEDBACK ---
function showToast(text, variant = "success") {
  const popup = document.createElement("div");
  popup.textContent = text;
  // Announce to screen readers even though the toast is pointer-events:none
  // and short-lived (finding #12).
  popup.setAttribute("role", "status");
  popup.setAttribute("aria-live", variant === "warning" ? "assertive" : "polite");
  // The look is css/frame.css's (v167, the owner: the old navy pill in a
  // typewriter face, from before the redesign).
  popup.className = variant === "warning" ? "toast toast-warning" : "toast";

  document.body.appendChild(popup);

  // The @media (prefers-reduced-motion) block in index.css cannot see this:
  // WAAPI keyframes are built here, in script, and never pass through the
  // sheet. So the toast flew 60px up the screen no matter what the reader had
  // asked their OS for.
  // Reduced motion keeps the fade and drops the travel. Opacity alone is not
  // what the setting is about — it is vestibular, and a cross-fade provokes
  // nothing — while the 60px rise plus the scale is exactly the kind of
  // movement it exists to suppress. Fading still reads as "this is leaving",
  // so the toast does not simply blink out of existence.
  popup.animate(
    prefersReducedMotion()
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
        { transform: "translateY(0) scale(0.9)", opacity: 1 },
        { transform: "translateY(-60px) scale(1)", opacity: 0 }
      ],
    { duration: TOAST_DURATION_MS, easing: "ease-out" }
  );

  setTimeout(() => popup.remove(), TOAST_DURATION_MS);
}

// --- EVENT LISTENERS (LEVEL UP MODAL) ---
// openDialog supplies the WCAG dialog behavior (role/aria-modal, focus trap,
// Escape, focus restore) that this overlay used to lack (review finding).
// Only a birthday fires this now — XP never levels anyone up. The copy is
// celebratory and carries no grading: a birthday is not an achievement to be
// scored, and the year that just closed is shown as FILED, never as wiped.
window.addEventListener("lifequest_levelup", (e) => {
  const data = e.detail;
  const filed = stateManager.state.levelYears.slice(-(data.years || 1));

  const { overlay, close } = openDialog({
    label: t("Happy birthday"),
    html: `
    <div class="popup-card">
      <!-- Not a --text-* token on purpose: this sizes an emoji glyph as
           artwork, not text. The type scale exists to keep prose steps
           consistent, and folding a decorative icon into it would drag the
           scale's top end around for a reason that has nothing to do with
           reading. -->
      <div style="font-size: 3rem; margin-bottom: 10px;">🎂</div>
      <h2 class="popup-title" style="font-family: var(--font-serif); font-weight: bold;">${t("Happy birthday")}</h2>
      <p style="font-size: var(--text-xl); margin-bottom: 15px;">${t("A new year starts today. Your points reset for the year ahead — last year is saved below, not lost.")}</p>
      <div style="background: var(--color-slate-glow); border: 1.5px solid var(--color-slate-dark); padding: 15px; border-radius: 8px; margin-bottom: 20px;">
        <span style="font-family: var(--font-mono); font-size: var(--text-2xl); font-weight: bold; color: var(--color-navy);">${tp("AGE {n}", { n: data.level })}</span>
        ${filed.map(y => `
          <br>
          <span class="text-gold" style="font-family: var(--font-serif); font-weight: 600; font-size: var(--text-md);">${tp("Year {level} filed: {xp} points", { level: y.level, xp: y.xp })}</span>`).join("")}
        ${data.shifts && data.shifts.finance
          ? `<br><span style="font-family: var(--font-serif); font-size: var(--text-base); color: var(--color-text-secondary);">${t("Your age band changed, so the finance score was recalculated.")}</span>`
          : ""}
      </div>
      <button class="btn btn-primary btn-close-levelup" style="width: 120px;">${t("Continue")}</button>
    </div>
  `
  });

  overlay.querySelector(".btn-close-levelup").addEventListener("click", close);
});

// A save was rejected (storage full, or Safari Private Mode). Surface it once
// so progress isn't silently lost; debounced so rapid writes don't flood toasts.
let storageErrorToastShown = false;
window.addEventListener("lifequest_storage_error", () => {
  if (storageErrorToastShown) return;
  storageErrorToastShown = true;
  showToast(t("Your device wouldn't save that change — storage may be full or you're in private mode. Export a backup to avoid losing progress."), "warning");
  setTimeout(() => { storageErrorToastShown = false; }, 8000);
});

// Re-render when the route changes (back/forward buttons, menu links). A route
// change with the menu still open (the back button) closes it and puts focus
// on the new view, where a followed link would have put it.
//
// Before the journey is finished a route change opens the journey, a whole
// page: it starts at its top, and focus goes to it, since the link that was
// pressed is gone.
window.addEventListener("hashchange", () => {
  closeLumi();
  if (document.body.classList.contains("menu-open")) {
    closeMenu({ restoreFocus: false });
    document.getElementById("main-view")?.focus({ preventScroll: true });
  }
  // Every page opens at its top (v166, the owner): the next page kept the
  // last one's scroll, so the Weekly Review opened at its bottom. Before the
  // draw, so a page that measures where it is measures from the top.
  if (stateManager.state.onboarded) {
    window.scrollTo({ top: 0, behavior: "instant" });
    renderActiveTab();
    return;
  }
  renderFirstRun().then(drawn => {
    if (!drawn) return;
    window.scrollTo(0, 0);
    document.getElementById("main-view")?.focus({ preventScroll: true });
  });
});

// Offline support and the release check (release.js), once the page is up.
whenReady("load", () => document.readyState === "complete", () => keepFresh());
// Back from a place, where an answer may have been changed: a page the browser kept would still hold the old answers,
// and save them over the new ones.
addEventListener("pageshow", (event) => { if (event.persisted) location.reload(); });

// Once the document is parsed; at once when it already is. For a Thai reader
// this module runs only after i18n.js has fetched the dictionary (a top-level
// await), by which time DOMContentLoaded and even load may have fired, and a
// listener added then would never run: the app would not start at all.
function whenReady(event, ready, run) {
  if (ready()) run();
  else window.addEventListener(event, run, { once: true });
}

// Start the App. init() runs the boot maintenance (the weekly snapshot) that
// deliberately no longer happens when state.js is merely imported
// (finding #13) — construction reads, init() writes.
whenReady("DOMContentLoaded", () => document.readyState !== "loading", () => {
  // A page on plain http is not a secure context (secure-context.js): move it
  // to https before anything reads or writes.
  const secure = httpsUpgradeUrl(window.location);
  if (secure) {
    window.location.replace(secure);
    return;
  }
  stateManager.init();
  initializeApp();
  // A first visit to the new address: bring the answers from the old one.
  if (shouldBringAnswers(window.location.hostname, localStorage)) bringAnswers();
});
export { initializeApp };
