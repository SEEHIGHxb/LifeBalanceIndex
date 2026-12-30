// places-answers.js - one set of answers for the places and the app.
//
// The keepers in asterism/ ask the journey's own questions, one to one. Their
// chats keep every answer in `asterism-progress` (this device only), by item:
// { version, chats: { finance: { index, answers: { "cfpb-1": 3 }, done } },
//   seen: [chats whose star has been watched lighting] }.
// This module is the only place that knows which chat item is which control of
// the journey's form, and it carries answers both ways:
//
//   - while the journey is not finished, an answer given to a keeper goes into
//     the journey's draft (draft.js), and an answer typed in the journey shows
//     in the keeper's chat;
//   - once it is finished, state.js is the record. The chats then read it, and
//     nothing here writes to it.
//
// Pure apart from the storage it is given; no DOM.

import { savingsAmountFrom, ptmMax } from "./scales.js";

export const PROGRESS_KEY = "asterism-progress";
const PROGRESS_VERSION = 1;
const STATE_KEY = "lifequest_state";

// Each chat's items that are form fields: item id -> the journey's control id.
const CHAT_FIELDS = {
  opening: {
    "about-2": "onb-age", "about-3": "onb-gender",
    "about-4": "onb-region", "about-5": "onb-employment", "about-6": "onb-relationship"
  },
  finance: { "money-1": "onb-income", "money-2": "onb-savings" },
  physical: {
    "body-1": "onb-height", "body-2": "onb-weight",
    "daily-1": "onb-sleep", "daily-2": "onb-veg", "daily-3": "onb-water",
    "activity-1": "onb-vig-days", "activity-2": "onb-vig-mins",
    "activity-3": "onb-mod-days", "activity-4": "onb-mod-mins",
    "activity-5": "onb-walk-days", "activity-6": "onb-walk-mins"
  },
  mental: {},
  relationships: {},
  personalGoals: { "learning-1": "onb-learning" },
  socialContribution: { "giving-1": "onb-donations", "giving-2": "onb-volunteer" },
  environment: { "plastics-1": "onb-plastics" },
  humanityFuture: {}
};

// Each chat's questionnaires. A chat counts items from 1 (who5-1), the
// journey's radio names from 0 (who5-q0).
export const CHAT_INSTRUMENTS = {
  opening: [],
  finance: ["cfpb"],
  physical: ["jss"],
  mental: ["st5", "who5"],
  relationships: ["lsns", "ucla", "ras"],
  personalGoals: ["gse", "citacc", "citlearn", "grit"],
  socialContribution: ["ptm"],
  environment: ["geb"],
  humanityFuture: ["lfis"]
};

export const CHATS = Object.keys(CHAT_FIELDS);

// Tawan asks these himself when the Market or the Workshop has not (yet), so
// his chat can hold them; the owning chat's own answer wins.
const BORROWED = { humanityFuture: { "money-1": "onb-income", "money-2": "onb-savings", "learning-1": "onb-learning" } };

// Fields whose value is a word, not a number.
const WORDS = new Set(["about-3", "about-4", "about-5", "about-6"]);

// The kinds of moving: days, then minutes. A kind with no days is 0 minutes,
// as the painted week stores it; a chat does not ask for its length.
const WEEK = [["activity-1", "activity-2"], ["activity-3", "activity-4"], ["activity-5", "activity-6"]];

const PTM_ITEMS = 6;

const isSet = (v) => v !== undefined && v !== null && v !== "";

// A place asks for its answers many times while it draws, so a record is parsed
// again only when its text has changed. Callers never write to what they get.
const parsed = new Map();

function read(storage, key) {
  try {
    const text = storage?.getItem(key) ?? "null";
    if (parsed.get(key)?.text !== text) parsed.set(key, { text, value: JSON.parse(text) });
    return parsed.get(key).value;
  } catch {
    return null; // unreadable or blocked: the same as nothing kept
  }
}

// --- the chats' own record ---------------------------------------------------

export function readProgress(storage) {
  const data = read(storage, PROGRESS_KEY);
  return data?.version === PROGRESS_VERSION && data.chats && typeof data.chats === "object" ? data : null;
}

export function writeProgress(storage, next) {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify({ ...next, version: PROGRESS_VERSION }));
    return true;
  } catch {
    return false; // a full or blocked quota: unsaved this time, the chat goes on
  }
}

export function clearProgress(storage) {
  try {
    storage?.removeItem(PROGRESS_KEY);
  } catch {
    // Nothing was kept, so there is nothing to clear.
  }
}

// --- chats and the journey's form --------------------------------------------

// Every answer in the chats as the journey's draft keeps it:
// { named: { "who5-q0": "3" }, ids: { "onb-income": "30000" } }.
export function formFromChats(chats) {
  const named = {};
  const ids = {};
  const put = (answers, fields) => {
    for (const [item, id] of Object.entries(fields)) if (isSet(answers[item])) ids[id] = String(answers[item]);
  };
  for (const [chat, fields] of Object.entries(BORROWED)) put(chats[chat]?.answers ?? {}, fields);
  for (const chat of CHATS) {
    const answers = chats[chat]?.answers ?? {};
    put(answers, CHAT_FIELDS[chat]);
    for (const key of CHAT_INSTRUMENTS[chat]) {
      for (const [item, value] of Object.entries(answers)) {
        const match = item.match(/^([a-z0-9]+)-(\d+)$/);
        if (match?.[1] === key && isSet(value)) named[`${key}-q${Number(match[2]) - 1}`] = String(value);
      }
    }
  }
  const week = chats.physical?.answers ?? {};
  for (const [days, mins] of WEEK) if (Number(week[days]) === 0 && isSet(week[days])) ids[CHAT_FIELDS.physical[mins]] = "0";
  return { named, ids };
}

// The other way: one chat's answers out of a form's { named, ids }.
export function chatFromForm(chat, { named = {}, ids = {} }) {
  const answers = {};
  for (const [item, id] of Object.entries(CHAT_FIELDS[chat] ?? {})) {
    if (isSet(ids[id])) answers[item] = WORDS.has(item) ? ids[id] : Number(ids[id]);
  }
  for (const [name, value] of Object.entries(named)) {
    const match = name.match(/^([a-z0-9]+)-q(\d+)$/i);
    if (match && CHAT_INSTRUMENTS[chat]?.includes(match[1])) answers[`${match[1]}-${Number(match[2]) + 1}`] = Number(value);
  }
  if (chat === "physical") for (const [days, mins] of WEEK) if (answers[days] === 0) delete answers[mins];
  return answers;
}

// One form out of several, the later ones winning. A kind of moving that was
// none and now has days loses its 0 minutes, so its length is asked again.
export function mergeForms(...forms) {
  const named = Object.assign({}, ...forms.map((form) => form?.named));
  const ids = Object.assign({}, ...forms.map((form) => form?.ids));
  const fields = CHAT_FIELDS.physical;
  for (const [days, mins] of WEEK) {
    if (Number(ids[fields[days]]) > 0 && Number(ids[fields[mins]]) === 0) delete ids[fields[mins]];
  }
  return { named, ids };
}

// Every chat finished, the opening questions included: the whole journey has
// been answered.
export const allDone = (chats) => CHATS.every((chat) => chats?.[chat]?.done === true);

// A journey finished in the form, as finished chats: the places then show it.
export function chatsFromForm(form) {
  return Object.fromEntries(CHATS.map((chat) => [chat, { index: 0, answers: chatFromForm(chat, form), done: true }]));
}

// --- the finished journey ----------------------------------------------------

// The app's saved state once the journey is finished, else null.
export function finishedState(storage) {
  const state = read(storage, STATE_KEY);
  return state?.onboarded === true ? state : null;
}

const number = (v) => (isSet(v) && Number.isFinite(Number(v)) ? Number(v) : undefined);

// One chat's answers as the finished journey holds them now. A questionnaire
// is kept as its total only (state.js), given here as "who5-sum". `own` is the
// chat's own record on this device: its single answers are shown for as long as
// they still add up to that total (a re-assessment changes it).
export function chatFromState(chat, state, own = {}) {
  const p = state.profile ?? {};
  const b = state.baseline ?? {};
  const fields = {
    opening: {
      "about-2": number(p.age), "about-3": p.gender,
      "about-4": p.region, "about-5": p.employment, "about-6": p.relationshipStatus
    },
    finance: {
      "money-1": number(p.income), "money-2": savingsAmountFrom(p.savingsRate, p.income),
      "savings-rate": number(p.savingsRate)
    },
    physical: {
      "body-1": number(p.height), "body-2": number(p.weight), "daily-1": number(p.sleepHours),
      "daily-2": number(p.vegetablePortions), "daily-3": number(p.waterLiters),
      "activity-1": number(p.weeklyVigorousDays), "activity-2": number(p.weeklyVigorousMins),
      "activity-3": number(p.weeklyModerateDays), "activity-4": number(p.weeklyModerateMins),
      "activity-5": number(p.weeklyWalkingDays), "activity-6": number(p.weeklyWalkingMins)
    },
    personalGoals: { "learning-1": number(p.weeklyLearningHours) },
    socialContribution: { "giving-1": number(p.monthlyDonations), "giving-2": number(p.volunteeringHours) },
    environment: { "plastics-1": number(p.singleUsePlastics) }
  }[chat] ?? {};
  const sums = Object.fromEntries((CHAT_INSTRUMENTS[chat] ?? []).map((key) => [`${key}-sum`, number(b[key])]));
  // PTM had five items (0-20) until v177; its character is cut on six (0-24).
  if (sums["ptm-sum"] !== undefined) sums["ptm-sum"] *= ptmMax(PTM_ITEMS) / ptmMax(b.ptmItems);
  const items = Object.fromEntries((CHAT_INSTRUMENTS[chat] ?? []).flatMap((key) => {
    const given = Object.entries(own).filter(([item]) => item.match(/^([a-z0-9]+)-\d+$/)?.[1] === key);
    const total = given.reduce((sum, [, v]) => sum + Number(v), 0);
    return total === sums[`${key}-sum`] ? given : [];
  }));
  const answers = Object.fromEntries(Object.entries({ ...items, ...fields, ...sums }).filter(([, v]) => v !== undefined));
  // As in chatFromForm: with no days there is no length, so one is asked for once there are days.
  if (chat === "physical") for (const [days, mins] of WEEK) if (answers[days] === 0) delete answers[mins];
  return answers;
}
