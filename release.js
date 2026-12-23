// release.js - the offline worker, and how a new release reaches a page.
// app.js calls it once a page is up, and so do the places in asterism/, which
// open without app.js.

import { APP_VERSION } from "./version.js";

// PWA: offline support and instant return visits via the cache-first service
// worker (sw.js says why it stopped being network-first in v119).
//
// THE SCRIPT URL CARRIES THE VERSION, and that is load-bearing rather than
// tidy. The site sits behind a CDN that served `/sw.js` with
// `Cache-Control: max-age=14400` and answered `cf-cache-status: HIT`, so for
// four hours after a release the browser's update check fetched the PREVIOUS
// worker, found it byte-identical to the one it already had, and installed
// nothing. The old worker then answered every request from its own precache,
// which pinned the whole app to the previous release while the HTML served
// from the edge already asked for the new one. v82 shipped and was invisible.
//
// A versioned query makes the script a new URL on every release, so the CDN
// has nothing to hit and the browser sees a genuinely different worker. A
// registration is keyed by SCOPE, not by script URL, so this updates the
// existing one rather than adding a second; skipWaiting and clients.claim in
// sw.js then hand over without waiting for every other tab to close.
//
// updateViaCache: "none" closes the browser-side half of the same hole — it
// keeps the HTTP cache away from the worker script and its imports.
//
// This cannot fix the CDN rule itself. `/sw.js` wants to be served no-store;
// the versioned query is what makes a release land while it is not.
// base: the app's own folder, for a page that lives in another.
export function keepFresh(base = document.baseURI) {
  if (!("serviceWorker" in navigator)) return Promise.resolve();
  return navigator.serviceWorker
    .register(new URL(`sw.js?v=${APP_VERSION}`, base), { updateViaCache: "none" })
    .then(() => checkForRelease(base))
    .catch(err => {
      console.error("Service worker registration failed:", err);
    });
}

// THE RELEASE CHECK. A cache-first page is the release its worker cached, and
// it registers that release's own worker URL above, which the CDN may hold
// for four hours. So after the page is up, one tiny request asks which
// release is live: version.js at a query the edge has never seen, no-store so
// neither the browser nor the worker answers it. A newer number registers that
// release's worker, which caches the new copy whole and takes over.
//
// The page on screen is then reloaded into the new release only if nobody has
// touched it yet; otherwise the new release opens next time. A reload under a
// hand already answering would be worse than one more visit on the old copy.
let pageTouched = false;
for (const type of ["pointerdown", "keydown"]) {
  window.addEventListener(type, () => { pageTouched = true; }, { once: true, capture: true });
}

function checkForRelease(base) {
  return fetch(new URL(`version.js?live=${Date.now()}`, base), { cache: "no-store" })
    .then(res => (res.ok ? res.text() : ""))
    .then(src => {
      const live = src.match(/APP_VERSION\s*=\s*"(\d+)"/)?.[1];
      if (!live || Number(live) <= Number(APP_VERSION)) return;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!pageTouched) window.location.reload();
      }, { once: true });
      return navigator.serviceWorker.register(new URL(`sw.js?v=${live}`, base), { updateViaCache: "none" });
    })
    // Offline, or a weak signal: the cached release keeps serving, and the
    // next visit asks again. Nothing is lost by not knowing.
    .catch(err => console.warn("Release check skipped:", err.message));
}
