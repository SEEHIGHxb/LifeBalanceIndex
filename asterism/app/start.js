// start.js - what the app adds to a place's page once it stands: the welcome's
// way back in for a returning reader, and the app's offline worker.
import { t } from "./i18n.js";
import { keepFresh } from "../../release.js";
import { bringAnswers, shouldBringAnswers } from "../../moved.js";
import { answersKept, forgetChats } from "../../places-progress.js";
import { clearDraft } from "../../draft.js";
import { httpsUpgradeUrl } from "../../secure-context.js";

const APP = new URL("../../", import.meta.url);
// A page on plain http moves to https, as app.js does.
const secure = httpsUpgradeUrl(location);
if (secure) location.replace(secure);

const openOverview = () => location.replace(new URL("#/dashboard", APP).href);

// A backup saved from the app, read here so that a reader on a new computer
// does not have to begin a journey to find the button (app.js does the same on
// the phone's Landing). The state module loads only when a file is chosen.
async function restore(file, said) {
  try {
    const { stateManager } = await import("../../state.js");
    stateManager.importState(await file.text());
    clearDraft("onboarding");
    forgetChats();
    openOverview();
  } catch (err) {
    console.error("Import failed:", err);
    said.textContent = t("Import failed: {msg}", { msg: err.message });
  }
}

function link(tag, text, more = {}) {
  return Object.assign(document.createElement(tag), { className: "welcome-link", textContent: text, ...more });
}

function addLinks(doors) {
  const row = Object.assign(document.createElement("p"), { id: "welcome-links" });
  if (!answersKept()) {
    const input = Object.assign(document.createElement("input"), { type: "file", accept: "application/json,.json", hidden: true });
    const said = Object.assign(document.createElement("span"), { role: "status" });
    const button = link("button", t("Restore from a backup"), { type: "button", id: "btn-restore-backup" });
    button.addEventListener("click", () => {
      input.value = "";
      input.click();
    });
    input.addEventListener("change", () => { if (input.files[0]) restore(input.files[0], said); });
    row.append(button, input, said);
  }
  row.append(link("a", t("Privacy & Data"), { href: new URL("privacy.html", APP).href }));
  doors.after(row);
}

const welcomeDoors = document.querySelector("#welcome .doors");
if (welcomeDoors) addLinks(welcomeDoors);

// The place first, then the app's worker, which stores a copy of the app.
const ready = () => (window.region ?? window.welcome)?.ready;
Promise.resolve(ready()).catch(() => {}).then(() => keepFresh(APP));

// A first visit to the new address: bring the answers from the old one.
if (welcomeDoors && shouldBringAnswers(location.hostname, localStorage)) bringAnswers({ reload: openOverview });
