// i18n.js - the places' words in the app's language. words/i18n.js hands this
// on to the places' modules.
//
// The choice is the app's own (lifequest_lang), so the header's switch and the
// places' switch are one. ?lang= counts only while nothing is stored, which is
// how the language still travels between pages when storage is blocked.
// t(english, vars, speaker): the Thai for an English string (the keeper's own
// line first), or the English itself.

import { keepAll } from "../shared/thai-words.js";

const KEY = "lifequest_lang";
const LANGS = ["en", "th"];

function stored() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

const asked = new URLSearchParams(location.search).get("lang");
// Nothing chosen yet: a phone set to Thai starts in Thai (since v205; before that everyone began in English).
export const deviceLang = () => (navigator.language?.toLowerCase().startsWith("th") ? "th" : "en");
export const lang = [stored(), asked].find((choice) => LANGS.includes(choice)) ?? deviceLang();
document.documentElement.lang = lang;

// Fetched only for a Thai reader, before any module that translates runs.
const TH = lang === "th" ? keepAll((await import("../words/th.js")).TH) : {};

const missing = new Set(); // Thai mode only: English strings with no Thai yet (for the tests)
const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

export function t(english, vars = {}, speaker = null) {
  if (lang === "en") return fill(english, vars);
  const thai = (speaker && TH[`${speaker}|${english}`]) ?? TH[english];
  if (thai === undefined) missing.add(english);
  return fill(thai ?? english, vars);
}

// A chat script in the current language: the speaker's own lines first, then
// the shared strings.
export function translateScript(script) {
  if (lang === "en") return script;
  const say = (text) => (text === undefined ? text : t(text, {}, script.name));
  return {
    ...script,
    name: t(script.name),
    resultTitle: t("What you told {name}", { name: t(script.name) }, script.name),
    resultNote: say(script.resultNote),
    steps: script.steps.map((step) => ({
      ...step,
      text: say(step.text),
      lead: say(step.lead),
      statement: say(step.statement),
      // An option worded from a template ("{n} min") is filled in the page's language.
      options: step.options?.map((o) => ({ ...o, l: o.tpl ? t(o.tpl, o.vars) : t(o.l), ...(o.note && { note: t(...o.note) }) })),
      // A typed question's hint: words are translated ("e.g. 3,000"); a range ("15–100") is not.
      input: step.input && {
        ...step.input,
        placeholder: /[a-z]/i.test(step.input.placeholder ?? "") ? t(step.input.placeholder) : step.input.placeholder
      }
    }))
  };
}

// Static page text: data-i18n puts the Thai in textContent, data-i18n-label in
// aria-label.
export function translatePage() {
  document.title = t(document.title);
  for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.textContent.trim());
  for (const el of document.querySelectorAll("[data-i18n-label]")) el.setAttribute("aria-label", t(el.getAttribute("aria-label")));
}

// The page opens again in the other language: every painting and script in it
// was built in this one.
export function setLang(next) {
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // The address still carries it.
  }
  const url = new URL(location.href);
  url.searchParams.set("lang", next);
  location.href = url.href;
}

export const missingThai = () => [...missing];
