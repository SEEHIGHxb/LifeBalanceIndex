# The painted places

The app's first page, the same for everyone (`places-door.js` leads there), and
the nine places. A phone or a tablet is played upright on the first page itself;
a computer with a mouse goes on from it into the places.

- `welcome.html` (with `upright/`), `place.html?place=<id>` (with `places/`): the
  two pages.
- `app/`: written here. The language, reduced motion, the ways to the app's own
  pages, the load-error card, the small links on the first page (`upright.js`).
- `upright/`, `places/`, `words/`, `shared/`, `vendor/`, `assets/`: copied from the design
  mock-ups by their `tools/to-app.py`, which takes only the files the pages were
  seen to load. Change them there and copy again.
- The answers are the app's: `places-progress.js` and `places-answers.js` in the
  root, with `places-submit.js` for the hand-over when the last chat is done.

After a picture changes, `node --test tests/places.test.mjs` names the new
`ART_CACHE` for `sw.js`. `tests/places-e2e.mjs` walks the places in a browser
and plays a phone through.
