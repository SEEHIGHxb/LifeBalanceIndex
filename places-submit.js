// places-submit.js - the keepers' nine chats, handed to the app as the journey.
//
// Loaded only when the last chat is done (places-progress.js), since it brings
// the whole state module with it.

import { stateManager } from "./state.js";
import { INSTRUMENTS } from "./surveys.js";
import { buildAnsweredFlags, buildProvidedFlags, validateProfile } from "./validation.js";
import { clearDraft, instrumentsIn } from "./draft.js";
import { formFromChats, mergeForms } from "./places-answers.js";
import { ONB_NUMERIC_IDS, surveyDataFrom } from "./onboarding-payload.js";

// The age box's own range (views/journey.js).
const AGE = { min: 15, max: 100 };

// An instrument's answers in item order. One nobody asked (the couples' three,
// for a single reader) takes its defaults and is marked unanswered, as the
// form's hidden block does.
function answersFrom(named, key) {
  return INSTRUMENTS[key].items.map((item, i) => {
    const value = Number.parseInt(named[`${key}-q${i}`]);
    return Number.isFinite(value) ? value : item.def;
  });
}

// The draft holds whatever was typed, checked only when the reader pressed
// Next: a number its own box would refuse is left out, and the keeper's stands.
function acceptable(draft) {
  if (!draft) return null;
  const { errors } = validateProfile(Object.fromEntries(
    Object.entries(ONB_NUMERIC_IDS).map(([field, id]) => [field, draft.ids[id]])));
  const age = Number(draft.ids["onb-age"]);
  const refused = new Set(Object.keys(errors).map((field) => ONB_NUMERIC_IDS[field]));
  if (!(age >= AGE.min && age <= AGE.max)) refused.add("onb-age");
  const ids = Object.entries(draft.ids).filter(([id, value]) => value !== "" && !refused.has(id));
  return { named: draft.named, ids: Object.fromEntries(ids) };
}

// One answer of the finished journey, changed in its place's list. Read from storage first: a page kept open may be behind
// what the app has saved since.
export function correctFromChats(chats, chat, answers) {
  stateManager.state = stateManager.loadState();
  const journey = (all) => {
    const { named, ids } = formFromChats(all);
    return surveyDataFrom((id) => ids[id] ?? "", (key) => answersFrom(named, key));
  };
  return stateManager.correctAnswers(journey(chats), journey({ ...chats, [chat]: { answers } }));
}

// Submits once: submitOnboarding() starts the app's history afresh, so someone
// who has finished the journey is never put through it again.
export function submitFromChats(chats, draft = null) {
  if (stateManager.state.onboarded) return false;
  const { named, ids } = mergeForms(formFromChats(chats), acceptable(draft));
  const touched = new Set(Object.keys(ONB_NUMERIC_IDS).filter((field) => ONB_NUMERIC_IDS[field] in ids));
  stateManager.submitOnboarding(
    surveyDataFrom((id) => ids[id] ?? "", (key) => answersFrom(named, key)),
    false,
    { provided: buildProvidedFlags(touched), answered: buildAnsweredFlags(instrumentsIn(Object.keys(named))) }
  );
  clearDraft("onboarding");
  // Now that there is data worth keeping, ask the browser not to evict it.
  stateManager.requestPersistentStorage();
  return true;
}
