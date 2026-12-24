// start.js - what the app adds to the first page and to a place's once it
// stands: the app's offline worker, and a reader's answers from the old address.
import { keepFresh } from "../../release.js";
import { bringAnswers, shouldBringAnswers } from "../../moved.js";
import { httpsUpgradeUrl } from "../../secure-context.js";

const APP = new URL("../../", import.meta.url);
// A page on plain http moves to https, as app.js does.
const secure = httpsUpgradeUrl(location);
if (secure) location.replace(secure);

// The page first, then the app's worker, which stores a copy of the app.
const ready = () => (window.region ?? window.welcome)?.ready;
Promise.resolve(ready()).catch(() => {}).then(() => keepFresh(APP));

// A first visit to the new address: bring the answers from the old one. Only
// the first page may frame it (its Content-Security-Policy).
if (window.welcome && shouldBringAnswers(location.hostname, localStorage)) {
  bringAnswers({ reload: () => location.replace(new URL("#/dashboard", APP).href) });
}
