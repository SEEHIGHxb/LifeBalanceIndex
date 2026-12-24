// places-door.js - the app's first page is asterism/welcome.html, and when.
//
// It is one page for everyone: played upright on a phone or a tablet, and on a
// computer the way into the painted places (the owner, 2026-12-24). A classic
// script at the top of index.html, so a first visit leaves for it before the
// app's own code is asked for; app.js asks the same question again when a link
// inside the app leads there.
window.placesDoor = {
  // Whether this address, for this reader, is the first page: before the
  // journey is finished that is every address but the journey itself (app.js
  // renderFirstRun), and after it only the wordmark's.
  isLanding(hash, onboarded) {
    const path = hash.replace(/^#\/?/, "");
    return onboarded ? path === "welcome" : path !== "journey";
  },

  // Goes there when the address asks for it, and says so.
  open(onboarded) {
    if (!this.isLanding(location.hash, onboarded)) return false;
    location.replace("./asterism/welcome.html");
    return true;
  }
};

try {
  // A page on plain http moves to https first (app.js, secure-context.js).
  const saved = JSON.parse(localStorage.getItem("lifequest_state") ?? "null");
  if (window.isSecureContext) window.placesDoor.open(saved?.onboarded === true);
} catch {
  // Storage is blocked or unreadable: app.js decides once it has loaded.
}
