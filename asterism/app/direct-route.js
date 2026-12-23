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

// t is the mock-up's: its card had words. page: set for the ending's results.
export async function openDirectRoute(_t, page = null) {
  await settleAnswers();
  location.href = new URL(`#/${routeFrom(page)}`, APP).href;
}
