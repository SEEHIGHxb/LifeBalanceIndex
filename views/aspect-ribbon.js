// views/aspect-ribbon.js - "you are here" on an area's page (v163, the owner: "so the user know where they are"). On a
// phone, the place's star and name take the app's name's place in the bar once the page's top has gone; a tap goes back
// up. The page draws it (views/aspect.js ribbonMarkup); this moves it into the bar and takes it out when the page ends.

import { isReduced } from "../motion.js";

const ON = "ribbon-on";
// How near the header the covering sheet comes before the ribbon shows.
const COVER_PX = 40;

export function bindRibbon(page, signal) {
  const ribbon = page.querySelector(".aspect-ribbon");
  const header = document.querySelector(".site-header");
  const wordmark = header?.querySelector(".wordmark");
  const top = page.querySelector(".page-top");
  if (!ribbon || !header || !wordmark) { ribbon?.remove(); return; }
  wordmark.after(ribbon);
  ribbon.hidden = false;
  const show = (on) => {
    header.classList.toggle(ON, on);
    ribbon.inert = !on;
  };
  show(false);
  ribbon.addEventListener("click", () => {
    scrollTo({ top: 0, behavior: isReduced() ? "instant" : "smooth" });
  }, { signal });
  signal.addEventListener("abort", () => {
    header.classList.remove(ON);
    ribbon.remove();
  });
  // On once what follows the page's top has reached the bar.
  const cover = top?.nextElementSibling;
  if (!cover) return;
  const check = () => show(cover.getBoundingClientRect().top < header.offsetHeight + COVER_PX);
  check();
  addEventListener("scroll", check, { signal, passive: true });
  addEventListener("resize", check, { signal, passive: true });
}
