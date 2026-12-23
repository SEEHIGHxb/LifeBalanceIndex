// places-door.js - which visitors get the painted places (asterism/), and when.
//
// A computer opens on the places' welcome; a phone, a tablet or a small window
// gets the same scene as a still page (views/landing.js), as the places are
// drawn for a wide screen and a mouse. A classic script at the top of the page, so a computer
// leaves for the welcome before the app's own code is asked for; app.js asks
// the same question again when a link inside the app leads to the Landing.
window.placesDoor = {
  WIDE: "(min-width: 1000px) and (min-height: 560px) and (hover: hover) and (pointer: fine)",

  // Whether this address, for this reader, is the Landing: before the journey
  // is finished that is every address but the journey itself (app.js
  // renderFirstRun), and after it only the wordmark's.
  isLanding(hash, onboarded) {
    const path = hash.replace(/^#\/?/, "");
    return onboarded ? path === "welcome" : path !== "journey";
  },

  // Goes to the welcome when a computer asks for the Landing, and says so.
  open(onboarded) {
    if (!this.isLanding(location.hash, onboarded) || !matchMedia(this.WIDE).matches) return false;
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
