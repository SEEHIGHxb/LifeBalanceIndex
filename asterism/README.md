# The painted places

The app's welcome and its nine places, for computers (`places-door.js` decides
who gets them; phones keep `views/landing.js`).

- `welcome.html`, `place.html?place=<id>`: the two pages.
- `app/`: written here. The language, reduced motion, the ways to the app's own
  pages, the load-error card, the small links on the welcome.
- `places/`, `words/`, `shared/`, `vendor/`, `assets/`: copied from the design
  mock-ups by their `tools/to-app.py`, which takes only the files the pages were
  seen to load. Change them there and copy again.
- The answers are the app's: `places-progress.js` and `places-answers.js` in the
  root, with `places-submit.js` for the hand-over when the last chat is done.

After a picture changes, `node --test tests/places.test.mjs` names the new
`ART_CACHE` for `sw.js`. `tests/places-e2e.mjs` walks the places in a browser.
