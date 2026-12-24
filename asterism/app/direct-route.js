// direct-route.js - from the places to the app's own pages, for a visitor who
// would rather not walk or chat, and for the ending's "See your results".
//
// Before the journey is finished every way leads to its form, which opens with
// what the keepers were told already filled in. After it, a place leads to its
// own area's page and the rest to the Overview.
import { PLACES } from "../shared/places.js";
import { answersKept, settleAnswers } from "../../places-progress.js";

const APP = new URL("../../", import.meta.url);

function routeFrom(page) {
  if (!answersKept()) return "journey";
  const here = new URLSearchParams(location.search).get("place");
  const place = PLACES.find(({ id }) => id === here);
  return place?.area && !page ? `aspect/${place.chat}` : "dashboard";
}

// The page's own language goes along: a visitor who came by a ?lang= link has
// stored none, and the app's pages read only the stored one.
function keepLang() {
  try {
    localStorage.setItem("lifequest_lang", document.documentElement.lang);
  } catch {
    // Storage is blocked: the app's pages open in English.
  }
}

// t is the mock-up's: its card had words. page: set for the ending's results.
export async function openDirectRoute(_t, page = null) {
  keepLang();
  await settleAnswers();
  location.href = new URL(`#/${routeFrom(page)}`, APP).href;
}
