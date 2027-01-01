// upright.js - what the app does its own way on the first page (upright/phone.js, which imports it as host.js): the
// remembered language, the way to the results, and two small links, a saved backup and the privacy page.
import { answersKept, forgetChats } from "../../places-progress.js";
import { clearAnswers } from "../../draft.js";
import { openDirectRoute } from "./direct-route.js";

const APP = new URL("../../", import.meta.url);
const KEY = "lifequest_lang"; // the app's own (i18n.js)
const LANGS = ["en", "th"];

function stored() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // storage is blocked: the address may still say it
  }
}

export const startLang = [stored(), new URLSearchParams(location.search).get("lang")].find((choice) => LANGS.includes(choice)) ??
  (navigator.language?.toLowerCase().startsWith("th") ? "th" : "en"); // the device's own, as app/i18n.js

export function keepLang(next) {
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Not kept: this visit still changes.
  }
}

// Where the ending leads: the Overview, once the answers are in.
export const openResults = () => openDirectRoute(null, "results");

let say = (text) => text; // the page's own t(), as it last drew the links

export function smallLinks(t) {
  say = t;
  const restore = answersKept() ? "" : `<button type="button" id="btn-restore-backup">${t("Restore from a backup")}</button>`;
  return `<p class="small-links">${restore}<a href="${new URL("privacy.html", APP).href}">${t("Privacy & Data")}</a><span role="status"></span></p>`;
}

// A backup saved from the app, read here so that a reader on a new device does
// not have to begin a journey to find the button. The state module loads only
// when a file is chosen.
async function restore(file, said) {
  try {
    const { stateManager } = await import("../../state.js");
    stateManager.importState(await file.text());
    clearAnswers();
    forgetChats();
    location.replace(new URL("#/dashboard", APP).href);
  } catch (err) {
    console.error("Import failed:", err);
    if (said) said.textContent = say("Import failed: {msg}", { msg: err.message });
  }
}

const input = Object.assign(document.createElement("input"), { type: "file", accept: "application/json,.json", hidden: true });
document.body.append(input);
let said = null; // the status line beside the button that was pressed
input.addEventListener("change", () => { if (input.files[0]) restore(input.files[0], said); });
document.addEventListener("click", (e) => {
  const button = e.target.closest("#btn-restore-backup");
  if (!button) return;
  said = button.parentElement.querySelector('[role="status"]');
  input.value = "";
  input.click();
});
