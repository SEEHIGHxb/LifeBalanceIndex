// boot.js - runs as the page is read, before any module (a classic script, so
// the page's own words are there from the first paint).

// The veil the page starts under (shared/map.js lifts it), named after the
// place the visitor chose. It never stays for good.
try {
  document.querySelector("#arrival .map-veil-name").textContent = sessionStorage.getItem("asterism-travel") ?? "";
} catch {
  // Storage is blocked: the page names the veil itself.
}
setTimeout(() => document.getElementById("arrival")?.remove(), 20000);

// A Thai reader's words start downloading with the modules (app/i18n.js waits
// for them), as lang-preload.js does for the rest of the app.
try {
  if ((localStorage.getItem("lifequest_lang") ?? navigator.language.slice(0, 2)) === "th") {
    const link = document.createElement("link");
    link.rel = "modulepreload";
    link.href = "./words/th.js";
    document.head.appendChild(link);
  }
} catch {
  // Storage is blocked: app/i18n.js fetches them when it needs them.
}
