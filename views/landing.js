// views/landing.js - the welcome a phone, a tablet or a small window opens on.
//
// A computer opens on the places' own (asterism/welcome.html, places-door.js).
// This is the same scene, the Star Dial, as one still picture, with the same
// few words on a paper sheet under it (the owner, 2026-12-23: one design, and
// no text that is not needed). Lumi waves once; the stylesheet does it all.
import { t, getLang } from "../i18n.js";
import { escapeHtml } from "./helpers.js";

const ART = "./assets/welcome";

// The line breaks between its two sentences or, in Thai, its two phrases.
const phrases = (text) => text.split(getLang() === "th" ? " " : /(?<=\.) /)
  .map((phrase) => `<span class="phrase">${escapeHtml(phrase)}</span>`).join(" ");

// The way in: the journey, the journey where it was left, or (returning: the
// answers are in, and the wordmark led here) the reader's own Home.
function door({ resume, returning }) {
  if (returning) return ["#/dashboard", t("Open your star")];
  return ["#/journey", resume ? t("Continue the journey") : t("Begin the journey")];
}

const restoreButton = () => `
      <button type="button" id="btn-restore-backup" class="dial-link">${escapeHtml(t("Restore from a backup"))}</button>
      <input type="file" id="restore-file-input" accept="application/json,.json" class="d-none" aria-hidden="true" tabindex="-1">`;

const languageButton = () => (getLang() === "th"
  ? '<button type="button" id="dial-lang" class="dial-tag" lang="en" aria-label="Switch to English">EN</button>'
  : '<button type="button" id="dial-lang" class="dial-tag" aria-label="Switch to Thai"><span lang="th">ไทย</span></button>');

export function landingMarkup({ resume = false, returning = false } = {}) {
  const [href, call] = door({ resume, returning });
  return `<section class="landing dial-welcome" aria-labelledby="dial-headline">
  <svg width="0" height="0" class="dial-filter" aria-hidden="true" focusable="false"><filter id="dial-ink-edge" x="-4%" y="-8%" width="108%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="wobble"/><feDisplacementMap in="SourceGraphic" in2="wobble" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="edge"/><feGaussianBlur in="edge" stdDeviation="0.4"/></filter></svg>
  <div class="dial-view" aria-hidden="true">
    <div class="dial-scene">
      <picture>
        <source media="(orientation: landscape)" srcset="${ART}/star-dial-wide.webp" width="2230" height="1255">
        <img src="${ART}/star-dial-tall.webp" width="1480" height="1882" alt="" fetchpriority="high" decoding="async">
      </picture>
      <span class="dial-lumi"></span>
    </div>
  </div>
  <p class="dial-tag dial-brand">Asterism</p>
  ${languageButton()}
  <div class="dial-sheet">
    <h1 id="dial-headline"><span>${escapeHtml(t("Your life."))}</span> <span>${escapeHtml(t("A wider view."))}</span></h1>
    ${returning ? "" : `<p class="dial-line">${phrases(t("Explore eight parts of your life. No account needed."))}</p>`}
    <a class="dial-begin" href="${href}">${escapeHtml(call)}</a>
    <p class="dial-links">${returning ? "" : restoreButton()}
      <a class="dial-link" href="./privacy.html">${escapeHtml(t("Privacy & Data"))}</a>
    </p>
  </div>
</section>`;
}

// Two quick presses are there and back, even while the Thai words are still
// downloading: the site's own button (app.js) keeps count, so this one presses it.
let hadFocus = false;
export function renderLanding(containerId, options = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = landingMarkup(options);
  const button = container.querySelector("#dial-lang");
  if (!button) return;
  button.addEventListener("click", () => {
    hadFocus = true;
    document.getElementById("btn-lang")?.click();
  });
  if (hadFocus) button.focus({ preventScroll: true });
  hadFocus = false;
}
