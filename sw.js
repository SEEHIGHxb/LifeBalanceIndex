// sw.js - LifeQuest service worker (PWA offline support)
//
// Strategy: CACHE-FIRST from one release's complete copy (v119). A returning
// visitor opens at once from this worker's cache; a new release arrives as a
// new worker with a new cache, found by the page's release check (app.js).
// Bump CACHE_NAME together with the ?v=N version on each release.
//
// It was network-first until v118, and that was the "sometimes it takes 5-10
// seconds" the owner reported (2026-09-27): every visit waited on the network
// for the page and each of ~50 modules before touching the copy already here.
// Measured with the worker installed: 2 s at one second a request, and never
// opened at all (20 s) on a connection that stalls, the weak phone signal
// that the "sometimes" was. The cache was complete the whole time.
//
// It cannot tear. Every file answered here comes from the same CACHE_NAME, and
// install stores the whole shell or fails (below), so there is never a new
// app.js against old view modules. Files outside the shell go to the network
// once and are kept.
//
// On localhost the worker stays network-first, so an edit shows on reload
// while the version is unchanged.
const IS_DEV = ["localhost", "127.0.0.1", "[::1]"].includes(self.location.hostname);

const CACHE_NAME = "lifequest-v204";

// The painted places (asterism/) are 94 MB of pictures, so they are not in the
// shell: each one is kept as it is first visited. Their pictures and fonts go
// in a cache of their own, named after their contents (tests/places.test.mjs
// checks the name, and says the new one when a picture changes), so a release
// that leaves them alone does not make a reader fetch them again. Their code
// is kept with the release, as it imports the app's own modules.
const ART_CACHE = "asterism-art-b35a693f6c58";
const ART_PATH = /\/asterism\/.+\.(webp|png|woff2)$/;

const APP_SHELL = [
  "./",
  "./index.html",
  "./privacy.html",
  "./index.css",
  "./css/frame.css",
  "./css/stage-page.css",
  "./css/home.css",
  "./css/journey.css",
  "./css/weekly.css",
  "./css/week.css",
  "./css/sky.css",
  "./css/more.css",
  "./css/shape.css",
  "./css/star-page.css",
  "./css/aspect.css",
  "./css/share.css",
  "./asterism/shared/number-line.css",
  "./app.js",
  "./version.js",
  "./state.js",
  "./defaults.js",
  "./grades.js",
  "./season.js",
  "./sanitize.js",
  "./draft.js",
  "./scales.js",
  "./scoring.js",
  "./places-door.js",
  "./places-answers.js",
  "./places-progress.js",
  "./places-submit.js",
  "./onboarding-payload.js",
  "./release.js",
  "./connections.js",
  "./view-loader.js",
  "./lang-preload.js",
  "./motion.js",
  "./views/helpers.js",
  "./views/menu.js",
  "./views/magnet.js",
  "./views/activity-fields.js",
  "./views/lang-carry.js",
  "./views/motion-mount.js",
  "./views/instrument-forms.js",
  "./views/lumi.js",
  "./views/onboarding.js",
  "./views/journey.js",
  "./views/journey-progress.js",
  "./views/number-lines.js",
  "./asterism/shared/number-line.js",
  "./asterism/shared/thai-words.js",
  "./asterism/shared/motion-button.js",
  "./asterism/shared/stars/patterns.js",
  "./asterism/places/rig.js",
  "./asterism/upright/scene.css",
  "./asterism/upright/places.js",
  "./asterism/upright/lake.js",
  "./asterism/upright/pieces.js",
  "./asterism/upright/living.js",
  "./asterism/upright/life.js",
  "./asterism/upright/wide.js",
  "./asterism/places/living-plate.js",
  "./asterism/upright/bust.js",
  "./asterism/upright/talk.js",
  "./views/stage-page.js",
  "./views/place-scene.js",
  "./views/constellation-art.js",
  "./views/shape.js",
  "./views/star-page.js",
  "./views/sky-page.js",
  "./views/dial-zoom.js",
  "./views/star-zoom.js",
  "./views/star-shape-zoom.js",
  "./views/stage.js",
  "./views/news.js",
  "./views/dashboard.js",
  "./views/aspect.js",
  "./views/aspect-ribbon.js",
  "./views/aspect-sheets.js",
  "./views/lone-words.js",
  "./views/stepper.js",
  "./views/ending.js",
  "./views/assessments.js",
  "./views/methodology.js",
  "./views/review.js",
  "./views/yearreview.js",
  "./views/week.js",
  "./views/week-goals.js",
  "./views/week-play.js",
  "./views/week-next.js",
  "./views/stickers.js",
  "./week.js",
  "./asterism/mini/draw.js",
  "./asterism/mini/breathe.js",
  "./asterism/mini/walk.js",
  "./asterism/mini/save.js",
  "./asterism/mini/table.js",
  "./asterism/mini/art/pieces.js",
  "./asterism/mini/art/table.js",
  "./asterism/sky/night.js",
  "./asterism/sky/figures.js",
  "./views/profile.js",
  "./views/share.js",
  "./views/share-card.js",
  "./views/card-words.js",
  "./chart.js",
  "./surveys.js",
  "./onboarding-scores.js",
  "./benchmarks.js",
  "./criteria.js",
  "./averages.js",
  "./goals.js",
  "./characters.js",
  "./constellation.js",
  "./secure-context.js",
  "./moved.js",
  "./aspects.js",
  "./validation.js",
  "./suggestions.js",
  "./comparison-code.js",
  "./i18n.js",
  "./th.js",
  "./manifest.webmanifest",
  "./assets/lumi.png?v=204",
  // The painted stars, the lake, and each place's small picture with its
  // keeper: about 1.8 MB, so every page has its place and its star offline.
  // The wide paintings, the keepers' faces and the moving pieces (8 MB more)
  // are kept as they are first seen. All of it goes in ART_CACHE.
  "./asterism/upright/kit/lake/star.webp",
  "./asterism/upright/kit/lake/star-1.webp",
  "./asterism/upright/kit/lake/star-2.webp",
  "./asterism/upright/kit/lake/star-3.webp",
  "./asterism/upright/kit/lake/star-4.webp",
  "./asterism/upright/kit/lake/star-5.webp",
  "./asterism/upright/kit/lake/star-6.webp",
  "./asterism/upright/kit/lake/star-7.webp",
  "./asterism/upright/kit/lake/star-8.webp",
  "./asterism/upright/kit/lake/sky-wide.webp",
  "./asterism/upright/kit/lake/sky-tall.webp",
  "./asterism/upright/kit/lake/water-wide.webp",
  "./asterism/upright/kit/lake/water-tall.webp",
  "./asterism/upright/kit/lake/hills-far.webp",
  "./asterism/upright/kit/lake/hills-near.webp",
  "./asterism/upright/kit/lake/mist-1.webp",
  "./asterism/upright/kit/lake/mist-2.webp",
  "./asterism/upright/kit/lake/jetty.webp",
  "./asterism/upright/kit/lake/post.webp",
  "./asterism/upright/kit/lake/mooring.webp",
  "./asterism/upright/kit/lake/reed-1.webp",
  "./asterism/upright/kit/lake/reed-2.webp",
  "./asterism/upright/kit/lake/reed-4.webp",
  "./asterism/upright/kit/lake/reed-5.webp",
  "./asterism/upright/kit/lake/lumi-1.webp",
  "./asterism/upright/kit/lake/lumi-4.webp",
  "./asterism/upright/kit/stars/star.webp",
  "./asterism/upright/kit/stars/star-1.webp",
  "./asterism/upright/kit/stars/star-2.webp",
  "./asterism/upright/kit/stars/star-3.webp",
  "./asterism/upright/kit/stars/star-4.webp",
  "./asterism/upright/kit/stars/star-5.webp",
  "./asterism/upright/kit/stars/star-6.webp",
  "./asterism/upright/kit/stars/star-7.webp",
  "./asterism/upright/kit/stars/star-8.webp",
  "./asterism/upright/kit/market/small.webp",
  "./asterism/upright/kit/market/keeper-1.webp",
  "./asterism/upright/kit/highlands/small.webp",
  "./asterism/upright/kit/highlands/keeper-1.webp",
  "./asterism/upright/kit/still-water/small.webp",
  "./asterism/upright/kit/still-water/keeper-1.webp",
  "./asterism/upright/kit/commons/small.webp",
  "./asterism/upright/kit/commons/keeper-1.webp",
  "./asterism/upright/kit/workshop/small.webp",
  "./asterism/upright/kit/workshop/keeper-1.webp",
  "./asterism/upright/kit/crossroads/small.webp",
  "./asterism/upright/kit/crossroads/keeper-1.webp",
  "./asterism/upright/kit/wildwood/small.webp",
  "./asterism/upright/kit/wildwood/keeper-1.webp",
  "./asterism/upright/kit/lookout/small.webp",
  "./asterism/upright/kit/lookout/keeper-1.webp",
  "./assets/favicon.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  // Self-hosted faces: Fredoka and Nunito for Latin letters (the same files
  // the painted places use), Sarabun for Thai, and Mitr for the share card's
  // Thai headings.
  "./assets/fonts/fonts.css",
  "./asterism/shared/fonts/fredoka-latin.woff2",
  "./asterism/shared/fonts/nunito-latin.woff2",
  "./assets/fonts/sarabun-thai-500.woff2",
  "./assets/fonts/sarabun-thai-600.woff2",
  "./assets/fonts/sarabun-thai-700.woff2",
  "./assets/fonts/mitr-thai-500.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([caches.open(CACHE_NAME), caches.open(ART_CACHE)])
      // Same reasoning as the fetch handler, and the same two layers to get
      // past. cache: "no-cache" keeps the browser's own stale HTTP entries out
      // of the new cache; versioned() keeps the CDN's out. A plain addAll would
      // bake a torn deploy — or, as with v82, an ENTIRELY previous release —
      // into the offline shell for the life of this CACHE_NAME.
      //
      // Fetched at the versioned URL and stored under the BARE one, so the
      // page's bare module imports still match what is in here. addAll cannot
      // do that: it keys each entry by the URL it fetched.
      //
      // All or nothing: a file that fails fails the install, so the previous
      // worker keeps serving its own whole copy and the browser tries again on
      // the next check. A half-filled cache would be served cache-first.
      //
      // The painted places' files go where the fetch handler looks for them,
      // and one already there is not fetched again: that cache is named after
      // what is in it.
      .then(([shell, art]) => Promise.all(APP_SHELL.map(async url => {
        const full = new URL(url, self.location).toString();
        const isArt = cacheFor(full) === ART_CACHE;
        if (isArt && await art.match(url)) return undefined;
        const res = await fetch(versioned(full), { cache: "no-cache" });
        if (!res.ok) throw new Error(`precache ${url}: HTTP ${res.status}`);
        return (isArt ? art : shell).put(url, res);
      })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME && k !== ART_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The URL this worker asks the NETWORK for, which is not the URL the page
// asked us for.
//
// cache: "no-cache" above makes the BROWSER revalidate instead of answering
// from its own HTTP cache. It does nothing about a CDN in front of the origin,
// and there is one: every bare asset URL came back `cf-cache-status: HIT` with
// `Cache-Control: max-age=14400`, so for four hours after a release the origin
// held the new bytes and the edge handed out the old ones. Measured, not
// assumed — bare `/views/onboarding.js` returned the previous release while
// the same path with any query string returned the current one.
//
// That is why v82 deployed correctly and was invisible. The ?v=N query tags
// only three URLs; the module graph has ~66 bare relative imports, and every
// one of them was served stale.
//
// Stamping the version onto the OUTBOUND request makes each release ask for
// URLs the edge has never seen, so it has nothing to serve and must go to the
// origin. The response is still returned for the page's original bare request
// and still cached under that bare key, so module resolution and the offline
// fallback are untouched.
//
// This is a workaround for a cache rule, not a fix for it: /sw.js and the
// module graph want a no-store or short-TTL rule at the CDN. Until then, this
// is what makes a deploy reach anyone who already has the app open.
function versioned(url) {
  const u = new URL(url);
  u.searchParams.set("v", cacheFor(url));
  return u.toString();
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  // The page's release check (app.js) must see the network, not this copy.
  if (req.cache === "no-store") return;

  event.respondWith(
    caches.open(cacheFor(req.url)).then(cache =>
      IS_DEV
        ? fromNetwork(req, cache).then(res => res || fromCache(req, cache))
        : fromCache(req, cache).then(hit => hit || fromNetwork(req, cache))
    ).then(res => res || offlineAnswer(req))
  );
});

// ignoreSearch lets the stored "app.js" answer "app.js?v=N", and "./" answer
// "/?anything". Only ?v= and the page's own queries ever reach here.
function fromCache(req, cache) {
  return cache.match(req, { ignoreSearch: true });
}

function fromNetwork(req, cache) {
  return fetch(versioned(req.url), { cache: "no-cache", credentials: "same-origin" })
    .then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    })
    // Offline and not in the copy: answered by offlineAnswer.
    .catch(() => null);
}

function cacheFor(url) {
  return ART_PATH.test(new URL(url).pathname) ? ART_CACHE : CACHE_NAME;
}

// A place not visited yet cannot open offline. index.html would answer at the
// place's own address, where its relative links lead nowhere, so the reader is
// sent to the app's: the journey, or the Overview once it is finished.
function offlineAnswer(req) {
  if (req.mode !== "navigate") return Response.error();
  const scope = self.registration.scope;
  if (req.url.startsWith(new URL("asterism/", scope).href)) return Response.redirect(new URL("#/journey", scope).href);
  return caches.match("./index.html").then(hit => hit || Response.error());
}
