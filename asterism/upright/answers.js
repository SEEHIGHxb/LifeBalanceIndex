// A place's questions and answers on a phone. They are the ones its keeper asks in the wide place, in the same order and
// words (shared/lumi-chat/keeper-chat.js), kept in the same record on this device (shared/progress.js): a visitor can
// begin upright and go on in the wide place, or the other way round. Each answer is kept the moment it is given.
import { keeperChat, recapFor } from "../shared/lumi-chat/keeper-chat.js";
import { answersKept, canCorrect, correctChat, saveChat, savedChat } from "../shared/progress.js";
import { characterFromAnswers } from "../shared/stars/characters.js";

const unsaved = new Map();   // this visit's answers where the browser keeps nothing (a private window)
const fixing = new Map();    // a finished journey's answers while one of them is changed
const record = (chat) => fixing.get(chat) ?? savedChat(chat) ?? unsaved.get(chat) ?? null;
const from = (chat, id) => record(chat)?.answers?.[id];
const stepsOf = (p) => keeperChat(p.chat, { from }).steps;
const asks = (steps, answers) => steps.filter((s) => s.type === "question" && !(s.when && !s.when((id) => answers[id])));

export const answersOf = (p) => record(p.chat)?.answers ?? {};
export const isDone = (p) => record(p.chat)?.done === true;
// Once the app holds the answers, a changed one is scored again there, unless later answers have taken its place.
export const canChange = (p) => !answersKept() || canCorrect(p.chat);
// The questions asked of this visitor: a couple's three only of a couple, a kind of exercise's length only with its days.
export const questionsOf = (p) => asks(stepsOf(p), answersOf(p));
export function progressOf(p) {
  const all = questionsOf(p), given = answersOf(p);
  return { answered: all.filter((q) => given[q.id] !== undefined).length, total: all.length };
}
export const firstOpen = (p) => { const all = questionsOf(p), given = answersOf(p); return (all.find((q) => given[q.id] === undefined) ?? all[0]).id; };

// Keeps one answer. Gives the question to ask next, or null after the last.
export function keep(p, id, value) {
  const steps = stepsOf(p), given = { ...answersOf(p), [id]: value }, all = asks(steps, given);
  const passedBy = new Set(steps.filter((s) => s.type === "question" && !all.includes(s)).map((s) => s.id));
  const answers = Object.fromEntries(Object.entries(given).filter(([key]) => !passedBy.has(key)));   // one that no longer applies is dropped
  const open = all.find((q) => answers[q.id] === undefined), next = all[all.findIndex((q) => q.id === id) + 1] ?? open ?? null;
  const snapshot = { index: open ? steps.indexOf(open) : steps.length - 1, done: !open, answers };
  if (answersKept()) fixing.set(p.chat, snapshot);
  else {
    unsaved.set(p.chat, snapshot);
    saveChat(p.chat, snapshot);
  }
  return next?.id ?? null;
}

// After an answer was changed on its own: the question it opened (a length, once there are days), or null, saved.
export async function settleFix(p) {
  const open = questionsOf(p).find((q) => answersOf(p)[q.id] === undefined);
  if (open || !fixing.has(p.chat)) return open?.id ?? null;
  try {
    await correctChat(p.chat, answersOf(p));
  } finally {
    fixing.delete(p.chat);
  }
  return null;
}

// What a finished place gives back: the app's lines about the answers, and the character they draw (or null).
export const recapOf = (p, t) => recapFor(p.chat, Object.fromEntries(Object.entries(answersOf(p)).map(([id, v]) => [id, { v }])), t);
export const characterOf = (p) => (isDone(p) ? characterFromAnswers(p.chat, answersOf(p), from) : null);
