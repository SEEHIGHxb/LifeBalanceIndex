// places-progress.js - what the places in asterism/ remember of each chat.
//
// The mock-up's shared/progress.js, joined to the app: the same functions, with
// the journey's draft and the finished journey behind them (places-answers.js).
// asterism/shared/progress.js hands these on to the places' own modules.

import {
  CHATS, CHAT_INSTRUMENTS, allDone, chatFromForm, chatFromState, chatsFromForm, clearProgress, finishedState,
  formFromChats, mergeForms, readProgress, writeProgress
} from "./places-answers.js";
import { putDraft, readDraft } from "./draft.js";

const JOURNEY = "onboarding";
// The journey opens on the first question without an answer, up to the saved
// step; past the last screen means "wherever the first blank is".
const FIRST_BLANK = { step: 999 };

const store = () => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null; // storage blocked: the chats still work, unsaved
  }
};

// One chat as it stands: { index, answers, done }, or null when nothing of it
// has been answered. Once the journey is finished it is `kept`: the chat opens
// on its recap and its answers are the app's.
export function savedChat(id) {
  const own = readProgress(store())?.chats[id] ?? null;
  const state = finishedState(store());
  if (state) return { index: 0, answers: chatFromState(id, state, own?.answers), done: true, kept: true };
  const draft = readDraft(JOURNEY);
  const typed = draft ? chatFromForm(id, draft) : {};
  if (!own && Object.keys(typed).length === 0) return null;
  return { index: 0, done: false, ...own, answers: { ...own?.answers, ...typed } };
}

export function saveChat(id, snapshot) {
  if (answersKept()) return;
  const data = readProgress(store());
  const chats = { ...data?.chats, [id]: snapshot };
  writeProgress(store(), { ...data, chats });
  carry(chats, formFromChats({ [id]: snapshot }));
}

// The chats' answers into the journey's draft: under what was typed there, and
// over it for the answers just given.
function carry(chats, latest = null) {
  putDraft(JOURNEY, mergeForms(formFromChats(chats), readDraft(JOURNEY), latest), FIRST_BLANK);
}

// Called as the journey opens: a draft lives a week and the chats longer, so
// what the keepers were told is offered again.
export function carryChatsIntoDraft() {
  const chats = readProgress(store())?.chats;
  if (chats && !answersKept()) carry(chats);
}

// The journey finished in the form: the places show every chat done.
export function keepFinishedForm(form) {
  writeProgress(store(), { seen: readProgress(store())?.seen ?? [], chats: chatsFromForm(form) });
}

// Start over, Erase and a restored backup leave nothing of the old answers.
export const forgetChats = () => clearProgress(store());

// The chats whose star has already lit in the night sky.
export function starsSeen() {
  const seen = readProgress(store())?.seen;
  return Array.isArray(seen) ? seen : [];
}

export function markStarSeen(id) {
  if (starsSeen().includes(id)) return;
  const data = readProgress(store());
  writeProgress(store(), { ...data, chats: data?.chats ?? {}, seen: [...starsSeen(), id] });
}

// Whether the app holds the answers now (the journey is finished).
export const answersKept = () => finishedState(store()) !== null;

// Whether one answer of a finished place can still be put right on its own: its single answers are on this device, they
// still add up to what the app holds, and no longer questionnaire has been answered on top of them. The opening
// questions are on the Profile page.
export function canCorrect(id) {
  const state = finishedState(store());
  if (!state || id === "opening" || state.baseline?.deepDone?.[id]) return false;
  const { answers } = savedChat(id);
  return CHAT_INSTRUMENTS[id].every((key) => (state.baseline?.[key] ?? null) === null || `${key}-1` in answers);
}

// Puts it right: the app scores it again, then the place keeps it.
export async function correctChat(id, answers) {
  const { correctFromChats } = await import("./places-submit.js");
  const chats = Object.fromEntries(CHATS.map((chat) => [chat, savedChat(chat)]));
  if (!correctFromChats(chats, id, answers)) throw new Error("the app could not save it");
  const data = readProgress(store());
  const single = Object.fromEntries(Object.entries(answers).filter(([item]) => !item.endsWith("-sum")));
  writeProgress(store(), { ...data, chats: { ...data?.chats, [id]: { index: 0, answers: single, done: true } } });
}

// All nine chats finished: the answers are handed to the app, once, as if the
// journey's form had been sent. A place calls it as it opens and whenever its
// chat closes, so a visitor can still change an answer until they leave it.
export async function settleAnswers() {
  if (answersKept() || !allDone(readProgress(store())?.chats)) return false;
  try {
    const { submitFromChats } = await import("./places-submit.js");
    // An answer changed in the journey's form since then is the later one.
    return submitFromChats(readProgress(store()).chats, readDraft(JOURNEY));
  } catch (err) {
    // Nothing is lost: the chats keep the answers and the next page asks again.
    console.error("The answers could not be handed to the app:", err);
    return false;
  }
}
