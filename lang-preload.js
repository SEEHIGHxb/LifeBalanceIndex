// lang-preload.js - a Thai reader's dictionary starts downloading as the page
// opens (tests/load-speed.test.mjs).
//
// The dictionary loads only for a Thai reader (i18n.js), and i18n.js asks for
// it only once the whole core has loaded and run: measured on a phone over 4G,
// that held a Thai reader's first screen back by 0.4 s. A classic script, run as
// soon as it arrives, reads the saved language (or the device's own) and asks for the dictionary
// alongside the core. Anyone else pays for this file and nothing more.
try {
  if ((localStorage.getItem("lifequest_lang") ?? navigator.language.slice(0, 2)) === "th") {
    const link = document.createElement("link");
    link.rel = "modulepreload";
    link.href = "./th.js";
    document.head.appendChild(link);
    const words = link.cloneNode(); // where Thai may not be cut
    words.href = "./asterism/shared/thai-words.js";
    document.head.appendChild(words);
  }
} catch {
  // Storage is blocked: i18n.js goes by the device, and fetches them itself.
}
