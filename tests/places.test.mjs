// The painted places (asterism/) joined to the app: one set of answers, one
// language, one set of rules. tests/places-e2e.mjs walks them in a browser.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { posix } from "node:path";
import { installDom } from "./dom-stub.mjs";

installDom();
const kept = new Map();
globalThis.localStorage = {
  getItem: (k) => (kept.has(k) ? kept.get(k) : null),
  setItem: (k, v) => kept.set(k, String(v)),
  removeItem: (k) => kept.delete(k),
  clear: () => kept.clear()
};
globalThis.location ??= { search: "", hash: "" };

const ROOT = new URL("../", import.meta.url);
const read = (f) => readFileSync(new URL(f, ROOT), "utf8");

const answers = await import("../places-answers.js");
const progress = await import("../places-progress.js");
const { stateManager } = await import("../state.js");
const { INSTRUMENTS } = await import("../surveys.js");
const { characterFor } = await import("../characters.js");
const { ONB_NUMERIC_IDS } = await import("../onboarding-payload.js");
const { INSTRUMENT_KEYS, buildAnsweredFlags, buildProvidedFlags } = await import("../validation.js");
const { readDraft, putDraft } = await import("../draft.js");
const { ASPECT_KEYS } = await import("../aspects.js");
const { AREAS } = await import("../asterism/shared/questionnaire/areas.js");
const { characterFromAnswers } = await import("../asterism/shared/stars/characters.js");
const { PLACES } = await import("../asterism/shared/places.js");
const { keeperChat } = await import("../asterism/shared/lumi-chat/keeper-chat.js");

const saved = (key) => JSON.parse(kept.get(key) ?? "null");
const item = (raw) => (typeof raw === "string" ? { statement: raw } : raw);

// A whole journey's form: choices from each instrument's `pick`th on, one
// further each item (all alike would read as straight-lined), plain numbers.
function wholeForm({ pick = 1, couple = "Coupled", ids = {} } = {}) {
  const named = Object.fromEntries(INSTRUMENT_KEYS.flatMap((key) =>
    INSTRUMENTS[key].items.map((it, i) => [`${key}-q${i}`, String(it.options[(pick + i) % it.options.length].v)])));
  return {
    named,
    ids: {
      "onb-age": "34", "onb-gender": "female", "onb-region": "Bangkok",
      "onb-employment": "Full-time Employee", "onb-relationship": couple,
      "onb-income": "30000", "onb-savings": "4500", "onb-height": "165", "onb-weight": "58",
      "onb-sleep": "7.5", "onb-veg": "3", "onb-water": "1.8",
      "onb-vig-days": "1", "onb-vig-mins": "30", "onb-mod-days": "2", "onb-mod-mins": "45",
      "onb-walk-days": "0", "onb-walk-mins": "0", "onb-learning": "3",
      "onb-donations": "200", "onb-volunteer": "1", "onb-plastics": "4", ...ids
    }
  };
}

beforeEach(() => {
  kept.clear();
  stateManager.resetState();
  kept.clear();
});

// --- the questions -----------------------------------------------------------

test("the keepers ask the journey's questionnaires, item for item", () => {
  const groups = Object.values(AREAS).flatMap((area) => area.groups);
  for (const key of INSTRUMENT_KEYS) {
    const group = groups.find((g) => g.key === key);
    assert.ok(group, `no keeper asks ${key}`);
    assert.equal(group.items.length, INSTRUMENTS[key].items.length, key);
    group.items.map(item).forEach((asked, i) => {
      const own = INSTRUMENTS[key].items[i];
      assert.equal(asked.statement, own.text, `${key} ${i + 1}`);
      assert.deepEqual((asked.options ?? group.options).map((o) => [o.v, o.l]), own.options.map((o) => [o.v, o.l]), `${key} ${i + 1}: answers`);
    });
  }
});

test("a chat lists the answer that scores best on top for the first question of a set, by the app's own scoring", async () => {
  const { submitFromChats } = await import("../places-submit.js");
  const score = (chats, area) => {
    stateManager.resetState();
    kept.clear();
    submitFromChats(chats);
    return stateManager.state.aspects[area];
  };
  const middling = answers.chatsFromForm(wholeForm({ pick: 1 }));
  let asked = 0, moved = 0;
  for (const chat of ASPECT_KEYS) {
    const orders = new Map();
    for (const { id, options } of keeperChat(chat).steps.filter((s) => s.type === "question" && s.options)) {
      // The rest of the set keeps its order (the owner, 2026-12-30).
      const labels = options.map((o) => o.l), set = `${id.split("-")[0]}|${[...labels].sort()}`;
      if (orders.has(set)) { assert.deepEqual(labels, orders.get(set), `${chat} ${id}`); continue; }
      orders.set(set, labels);
      const scores = options.map(({ v }) => score({ ...middling, [chat]: { ...middling[chat], answers: { ...middling[chat].answers, [id]: v } } }, chat));
      scores.forEach((n, i) => assert.ok(i === 0 || n <= scores[i - 1], `${chat} ${id}: ${scores}`));
      if (scores[0] > scores.at(-1)) moved += 1;
      asked += 1;
    }
  }
  assert.ok(asked > 15 && moved > 12, `${moved} of ${asked} questions move the score`);
  const top = (chat, id) => keeperChat(chat).steps.find((s) => s.id === id).options[0].l;
  assert.deepEqual([top("personalGoals", "gse-1"), top("finance", "cfpb-1"), top("finance", "cfpb-4"), top("finance", "cfpb-5"), top("mental", "st5-1")],
    ["Exactly true", "Not at all", "Always", "Always", "Rarely / Not at all"]);
});

// One answer of a finished journey, put right on its own (the owner, 2026-12-30).
test("one answer changed later scores as if it had been given at first, and nothing else moves", async () => {
  const { submitFromChats } = await import("../places-submit.js");
  const finish = (form) => {
    stateManager.resetState();
    kept.clear();
    const chats = answers.chatsFromForm(form);
    kept.set("asterism-progress", JSON.stringify({ version: 1, chats }));
    submitFromChats(chats);
    return structuredClone(stateManager.state);
  };
  const change = async (chat, id, value) => {
    const given = { ...progress.savedChat(chat).answers, [id]: value };
    await progress.correctChat(chat, given);
    return stateManager.state;
  };
  const cases = [["finance", "cfpb-1", "cfpb-q0", 4], ["mental", "st5-2", "st5-q1", 3], ["relationships", "lsns-4", "lsns-q3", 5],
    ["personalGoals", "gse-3", "gse-q2", 4], ["environment", "geb-2", "geb-q1", 0], ["humanityFuture", "lfis-1", "lfis-q0", 0]];
  for (const [chat, id, name, value] of cases) {
    const form = wholeForm(), right = finish({ ...form, named: { ...form.named, [name]: String(value) } }).aspects;
    const before = finish(form), after = await change(chat, id, value);
    assert.deepEqual(after.aspects, right, `${chat} ${id}`);
    assert.equal(after.profile.season.earnedXp, before.profile.season.earnedXp, "no points for it");
    assert.equal(progress.savedChat(chat).answers[id], value);
    assert.equal(progress.canCorrect(chat), true, "and it can be changed again");
  }
  const plastics = finish(wholeForm({ ids: { "onb-plastics": "20" } })).aspects;
  finish(wholeForm());
  assert.deepEqual((await change("environment", "plastics-1", 20)).aspects, plastics);
  assert.equal(stateManager.state.profile.singleUsePlastics, 20);
});

test("a correction keeps what came after the journey, and is not offered once later answers took its place", async () => {
  const { submitFromChats } = await import("../places-submit.js");
  stateManager.resetState();
  const chats = answers.chatsFromForm(wholeForm());
  kept.set("asterism-progress", JSON.stringify({ version: 1, chats }));
  submitFromChats(chats);
  assert.equal(progress.canCorrect("opening"), false, "those are on the Profile page");
  // Saved by another page since: a week closed, a score moved, no days of walking now and then some.
  const key = [...kept.keys()].find((k) => saved(k)?.onboarded), state = saved(key);
  state.aspects.physical = 50;
  state.reviews = [{ date: "2026-12-27T05:00:00.000Z", week: "2026-W52", inputs: {}, shifts: {}, goals: [], xp: 50 }];
  kept.set(key, JSON.stringify(state));
  assert.equal("activity-6" in progress.savedChat("physical").answers, false, "no length is held for no days");
  await progress.correctChat("physical", { ...progress.savedChat("physical").answers, "daily-3": 1 });
  assert.equal(stateManager.state.reviews.length, 1);
  assert.ok(Math.abs(stateManager.state.aspects.physical - 50) < 15);
  const now = saved(key);
  now.baseline.who5 += 1;
  now.baseline.deepDone = { finance: true };
  kept.set(key, JSON.stringify(now));
  assert.deepEqual(["mental", "finance", "physical"].map(progress.canCorrect), [false, false, true]);
});

test("every question a keeper asks has its control in the journey, and the other way round", () => {
  const journey = read("views/journey.js");
  const reached = new Set();
  for (const [chat, area] of Object.entries(AREAS)) {
    const all = Object.fromEntries(area.groups.flatMap((g) => g.items.map((_, i) => [`${g.key}-${i + (g.first ?? 1)}`, 1])));
    const form = answers.formFromChats({ [chat]: { answers: all } });
    assert.equal(Object.keys(form.named).length + Object.keys(form.ids).length, Object.keys(all).length, `${chat}: an item leads nowhere`);
    Object.keys(form.ids).forEach((id) => reached.add(id));
  }
  for (const id of reached) assert.ok(journey.includes(`"${id}"`) || read("views/activity-fields.js").includes(id.replace(/^onb-|-(days|mins)$/g, "")), `the journey has no ${id}`);
  for (const id of Object.values(ONB_NUMERIC_IDS)) assert.ok(reached.has(id), `no keeper asks ${id}`);
});

test("a form's numbers are asked within the same bounds", async () => {
  const { FIELD_CONSTRAINTS } = await import("../validation.js");
  for (const [chat, area] of Object.entries(AREAS)) {
    for (const group of area.groups) {
      group.items.map(item).forEach((asked, i) => {
        if (asked.input?.kind !== "number") return;
        const id = Object.keys(answers.formFromChats({ [chat]: { answers: { [`${group.key}-${i + (group.first ?? 1)}`]: 1 } } }).ids)[0];
        const field = Object.keys(ONB_NUMERIC_IDS).find((f) => ONB_NUMERIC_IDS[f] === id);
        const bounds = field ? FIELD_CONSTRAINTS[field] : { min: 15, max: 100 }; // the age box
        // A length is asked only once a day is given, so it is at least a minute.
        assert.equal(asked.input.min, asked.input.line === "minutes" ? 1 : bounds.min, id);
        assert.ok(asked.input.max === undefined || asked.input.max === bounds.max, id);
      });
    }
  }
});

test("learning and giving are asked in the journey's own steps, so a keeper's answer has its place in the form", async () => {
  const own = await import("../views/activity-fields.js");
  const asked = (chat, key, i) => item(AREAS[chat].groups.find((g) => g.key === key).items[i]).options.map((o) => [o.v, o.l]);
  assert.deepEqual(asked("personalGoals", "learning", 0), own.LEARNING_STEPS.map((s) => [s.hours, s.label]));
  assert.deepEqual(asked("socialContribution", "giving", 0), own.DONATION_STEPS.map((s) => [s.value, s.label]));
  assert.deepEqual(asked("socialContribution", "giving", 1), own.VOLUNTEER_STEPS.map((s) => [s.value, s.label]));
});

test("days are counted in days, not in people", async () => {
  // The app's Thai for a bare "1" is "1 คน", from the questions about friends.
  const { TH } = await import("../asterism/words/th.js");
  for (const id of ["activity-1", "activity-3", "activity-5"]) {
    const { unit } = keeperChat("physical").steps.find((s) => s.id === id).input;
    assert.deepEqual(unit, ["{n} day", "{n} days"]);
    for (const words of unit) assert.equal(TH[words], "{n} วัน");
  }
});

test("each place's chat is an area of the app, and its page exists", () => {
  assert.deepEqual(PLACES.map((p) => p.chat).filter((c) => c !== "opening").sort(), [...ASPECT_KEYS].sort());
  assert.deepEqual([...answers.CHATS].sort(), PLACES.map((p) => p.chat).sort());
  for (const { page } of PLACES) assert.match(page, /^\.\.\/place\.html\?place=[a-z-]+$/);
});

// --- one set of answers ------------------------------------------------------

test("a form survives the trip into the chats and back", () => {
  const form = wholeForm();
  const back = answers.formFromChats(answers.chatsFromForm(form));
  assert.deepEqual(back, form);
});

test("what a keeper is told opens in the journey, and what the journey is told shows in the chat", () => {
  progress.saveChat("finance", { index: 3, answers: { "money-1": 25000, "cfpb-1": 3 }, done: false });
  let draft = readDraft("onboarding");
  assert.deepEqual([draft.ids, draft.named], [{ "onb-income": "25000" }, { "cfpb-q0": "3" }]);
  putDraft("onboarding", { ids: { ...draft.ids, "onb-savings": "1000", "onb-income": "26000" }, named: draft.named });
  assert.deepEqual(progress.savedChat("finance").answers, { "money-1": 26000, "money-2": 1000, "cfpb-1": 3 });
  // The latest word wins, whichever side it came from.
  progress.saveChat("finance", { index: 4, answers: { "money-1": 27000, "money-2": 1000, "cfpb-1": 3 }, done: false });
  draft = readDraft("onboarding");
  assert.equal(draft.ids["onb-income"], "27000");
});

test("the chats outlive the draft's week: the journey is offered them again", () => {
  progress.saveChat("mental", { index: 4, answers: { "st5-1": 2 }, done: false });
  kept.delete("lifequest_draft_onboarding");
  progress.carryChatsIntoDraft();
  assert.equal(readDraft("onboarding").named["st5-q0"], "2");
});

test("a kind of moving with no days is no minutes, and asks its length again once it has days", () => {
  const none = answers.formFromChats({ physical: { answers: { "activity-1": 0 } } });
  assert.equal(none.ids["onb-vig-mins"], "0");
  assert.deepEqual(answers.chatFromForm("physical", none), { "activity-1": 0 });
  assert.equal("onb-vig-mins" in answers.mergeForms(none, { ids: { "onb-vig-days": "2" } }).ids, false);
});

// --- the hand-over -----------------------------------------------------------

test("nine finished chats become the journey's own result, once", async () => {
  const { submitFromChats } = await import("../places-submit.js");
  const { surveyDataFrom } = await import("../onboarding-payload.js");
  const form = wholeForm();
  // What the journey's form would have saved, every question answered.
  stateManager.submitOnboarding(surveyDataFrom((id) => form.ids[id], (key) =>
    INSTRUMENTS[key].items.map((_, i) => Number(form.named[`${key}-q${i}`]))), false,
  { provided: buildProvidedFlags(Object.keys(ONB_NUMERIC_IDS)), answered: buildAnsweredFlags(INSTRUMENT_KEYS) });
  // The two are saved a moment apart.
  const plain = ({ profile, baseline }) => JSON.parse(JSON.stringify({ profile, baseline }, (key, v) => (/date|timestamp/i.test(key) ? undefined : v)));
  const byForm = plain(stateManager.state);
  stateManager.resetState();
  kept.clear();

  const chats = answers.chatsFromForm(form);
  for (const [id, chat] of Object.entries(chats)) progress.saveChat(id, chat);
  assert.equal(await progress.settleAnswers(), true);
  assert.deepEqual(plain(stateManager.state), byForm);
  assert.equal(kept.has("lifequest_draft_onboarding"), false, "the draft is done with");
  assert.equal(progress.answersKept(), true);

  stateManager.state.points = 40;
  assert.equal(submitFromChats(chats), false, "never a second time");
  assert.equal(await progress.settleAnswers(), false);
  assert.equal(stateManager.state.points, 40);
});

test("a single reader is not asked about a partner, and that is recorded as not answered", async () => {
  const form = wholeForm({ couple: "Single" });
  for (const name of Object.keys(form.named)) if (name.startsWith("ras-")) delete form.named[name];
  for (const [id, chat] of Object.entries(answers.chatsFromForm(form))) progress.saveChat(id, chat);
  assert.equal(await progress.settleAnswers(), true);
  const { profile, baseline } = stateManager.state;
  assert.deepEqual([baseline.ras, baseline.answered.ras, baseline.answered.cfpb, profile.provided.income], [null, false, true, true]);
});

test("nothing is handed over while a chat is unfinished, the opening questions included", async () => {
  const { opening: _, ...rest } = answers.chatsFromForm(wholeForm());
  for (const [id, chat] of Object.entries(rest)) progress.saveChat(id, chat);
  assert.equal(await progress.settleAnswers(), false);
  assert.equal(stateManager.state.onboarded, false);
});

test("an answer changed in the journey's form is the one handed over, a refused number is not", async () => {
  for (const [id, chat] of Object.entries(answers.chatsFromForm(wholeForm()))) progress.saveChat(id, chat);
  const draft = readDraft("onboarding");
  putDraft("onboarding", { named: draft.named, ids: { ...draft.ids, "onb-sleep": "6", "onb-height": "9", "onb-age": "3" } });
  assert.equal(await progress.settleAnswers(), true);
  const { sleepHours, height, age } = stateManager.state.profile;
  assert.deepEqual([sleepHours, height, age].map(Number), [6, 165, 34]);
});

test("a finished journey shows in every place, with the app's own answers", async () => {
  for (const [id, chat] of Object.entries(answers.chatsFromForm(wholeForm()))) progress.saveChat(id, chat);
  await progress.settleAnswers();
  const state = saved("lifequest_state");
  state.profile.income = 41000; // a later page of the app changed it
  state.baseline.who5 += 1; // and a re-assessment this
  kept.set("lifequest_state", JSON.stringify(state));
  const finance = progress.savedChat("finance");
  assert.deepEqual([finance.done, finance.kept, finance.answers["money-1"], finance.answers["cfpb-1"]], [true, true, 41000, INSTRUMENTS.cfpb.items[0].options[1].v]);
  const mental = progress.savedChat("mental").answers;
  assert.equal(mental["who5-1"], undefined, "single answers that no longer add up are not shown");
  assert.equal(mental["who5-sum"], state.baseline.who5);
  progress.saveChat("finance", { index: 0, answers: { "money-1": 1 }, done: true });
  assert.equal(progress.savedChat("finance").answers["money-1"], 41000, "a chat no longer writes");
});

test("the star a place shows is the character the app gives", async () => {
  for (const pick of [0, 1, 2, 3]) {
    for (const ids of [{}, { "onb-income": "9000", "onb-savings": "0", "onb-sleep": "5", "onb-learning": "0", "onb-plastics": "1", "onb-donations": "0", "onb-volunteer": "0" }]) {
      kept.clear();
      stateManager.resetState();
      const chats = answers.chatsFromForm(wholeForm({ pick, ids }));
      for (const [id, chat] of Object.entries(chats)) progress.saveChat(id, chat);
      const before = Object.fromEntries(ASPECT_KEYS.map((k) => [k, characterFromAnswers(k, progress.savedChat(k).answers)?.index]));
      await progress.settleAnswers();
      for (const key of ASPECT_KEYS) {
        const app = characterFor(stateManager.state, key)?.index;
        assert.ok(app !== undefined, key);
        assert.equal(before[key], app, `${key}: before the hand-over`);
        assert.equal(characterFromAnswers(key, progress.savedChat(key).answers)?.index, app, `${key}: after it`);
        // A restored backup brings the totals alone.
        assert.equal(characterFromAnswers(key, answers.chatFromState(key, stateManager.state))?.index, app, `${key}: from a backup`);
      }
    }
  }
});

test("erasing, a restored backup and Start over leave nothing of the chats", () => {
  const app = read("app.js");
  for (const near of ["stateManager.resetState();", "stateManager.importState(await file.text());"]) {
    assert.ok(app.slice(app.indexOf(near), app.indexOf(near) + 400).includes("forgetChats();"), near);
  }
  const form = read("views/onboarding.js");
  const over = form.slice(form.indexOf('getElementById("onb-resume-clear")'));
  assert.ok(over.slice(0, 300).includes("forgetChats();"), "Start over");
  progress.saveChat("mental", { index: 1, answers: { "st5-1": 1 }, done: false });
  progress.forgetChats();
  assert.equal(kept.has(answers.PROGRESS_KEY), false);
});

// --- the door ----------------------------------------------------------------

test("the first page is one page for everyone, and nobody meets it by surprise", () => {
  let went = null;
  const page = { location: { hash: "", replace: (to) => { went = to; } }, window: { isSecureContext: false }, localStorage: globalThis.localStorage };
  new Function(...Object.keys(page), read("places-door.js"))(...Object.values(page));
  const door = page.window.placesDoor;
  const ask = (hash, onboarded) => {
    went = null;
    page.location.hash = hash;
    return door.open(onboarded) && went;
  };
  for (const hash of ["", "#/", "#/welcome", "#/dashboard"]) assert.equal(ask(hash, false), "./asterism/welcome.html", `new: ${hash}`);
  assert.equal(ask("#/journey", false), false);
  assert.equal(ask("#/welcome", true), "./asterism/welcome.html");
  for (const hash of ["", "#/dashboard", "#/aspect/finance"]) assert.equal(ask(hash, true), false, `finished: ${hash}`);
});

// --- the first page ----------------------------------------------------------

const { LAKE, TALL } = await import("../asterism/upright/places.js");

test("the first page has the app's eight areas, in the places' own order", () => {
  assert.deepEqual([LAKE, ...TALL].map((p) => p.chat), PLACES.map((p) => p.chat));
  for (const p of TALL) {
    const place = PLACES.find((x) => x.id === p.id);
    assert.deepEqual([p.name, p.area, p.keeper], [place.name, place.area, place.keeper]);
  }
});

test("every picture the lake and the night sky name is there, the wave at the end of the opening too", () => {
  const named = ["asterism/upright/lake.js", "asterism/sky/night.js"].flatMap((file) => [...read(file).matchAll(/"((?:sky|water|hills|mist|lily|pad|rush|reed|star|wave|lumi|moth)-[a-z0-9]+|star|boat|jetty|post|mooring)"/g)].map((m) => m[1]));
  const counted = ["lumi", "wave"].flatMap((name) => [1, 2, 3, 4, 5].map((n) => `${name}-${n}`)).concat(TALL.map((_, i) => `star-${i + 1}`));
  assert.ok(named.length > 40, `only ${named.length} names found`);
  for (const name of new Set([...named, ...counted])) assert.ok(existsSync(new URL(`asterism/upright/kit/lake/${name}.webp`, ROOT)), `${name}.webp is missing`);
});

test("the first page is light: a phone asks for no more than 2 MB before it stands", () => {
  const size = (dir, wanted = () => true) => readdirSync(new URL(`${dir}/`, ROOT)).filter(wanted).reduce((n, f) => n + statSync(new URL(`${dir}/${f}`, ROOT)).size, 0);
  const kit = "asterism/upright/kit";
  // The lake, and the next place, which shows at its foot. The computer's strips and the list's tiles are not asked for there.
  const upright = (f) => !/^(wide|small)\./.test(f);
  assert.ok(size(`${kit}/lake`) + size(`${kit}/market`, upright) < 2e6);
  for (const { kit: name } of TALL) assert.ok(size(`${kit}/${name}`, upright) < 1.1e6, `${name} is heavy for a phone`);
  // Side by side on a computer: the eight strips.
  assert.ok(TALL.reduce((n, p) => n + statSync(new URL(`${kit}/${p.kit}/wide.webp`, ROOT)).size, 0) < 2e6);
  assert.match(read("asterism/upright/pieces.js"), /await inSight\(el\)/, "a place's pieces wait until it is in sight");
});

test("the first page keeps the backup and the privacy page within reach, in both languages", async () => {
  const { TH } = await import("../asterism/words/th.js");
  const own = read("asterism/app/upright.js");
  assert.match(own, /id="btn-restore-backup"/);
  assert.match(own, /privacy\.html/);
  for (const [, key] of own.matchAll(/(?:\bt|\bsay)\("([^"]+)"/g)) assert.ok(TH[key], `no Thai for "${key}"`);
});

// --- the files ---------------------------------------------------------------

const walk = (dir) => readdirSync(new URL(`${dir}/`, ROOT), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
const files = walk("asterism").sort();

test("every module the places import is there, and none reaches a place it should not", () => {
  for (const file of files.filter((f) => f.endsWith(".js"))) {
    for (const m of read(file).matchAll(/(?:from|import)\s*\(?\s*"(\.[^"]+)"/g)) {
      const target = posix.normalize(posix.join(posix.dirname(file), m[1]));
      assert.ok(existsSync(new URL(target, ROOT)), `${file} imports ${m[1]}`);
    }
  }
});

test("the pages keep the app's rules: no inline script, the same policy", () => {
  const policy = (html) => html.match(/Content-Security-Policy" content="([^"]+)"/)[1].split(";").map((s) => s.trim()).sort();
  const app = policy(read("index.html"));
  assert.deepEqual(policy(read("asterism/welcome.html")), app);
  assert.deepEqual(policy(read("asterism/place.html")), app.filter((d) => !d.startsWith("frame-src")));
  for (const page of ["asterism/welcome.html", "asterism/place.html"]) {
    assert.doesNotMatch(read(page), /<script(?![^>]*\ssrc=)|\son[a-z]+=/, page);
    assert.doesNotMatch(read(page), /mock-up/i, page);
  }
});

test("the places' Thai is the app's own wherever both say the same thing", async () => {
  const [{ TH: places }, { TH: app }] = [await import("../asterism/words/th.js"), await import("../th.js")];
  // "Done" is a button in the app and, on the places' map, a place with every
  // question answered; "Asterism" is the star pattern there and the app's name here.
  const own = ["Done", "Asterism"];
  const differ = Object.keys(places).filter((k) => !own.includes(k) && app[k] !== undefined && app[k] !== places[k]);
  assert.deepEqual(differ, []);
  const shared = read("asterism/app/load-error.js").matchAll(/^\s+"([^"]+)": "([^"]+)",?$/gm);
  for (const [, en, th] of shared) assert.equal(th, places[en], en);
  assert.match(read("asterism/app/i18n.js"), /const KEY = "lifequest_lang";/);
});

test("the pictures' cache is named after the pictures", () => {
  const art = files.filter((f) => /\.(webp|png|woff2)$/.test(f));
  assert.ok(art.length > 500);
  const hash = createHash("sha256");
  for (const file of art) hash.update(file).update(readFileSync(new URL(file, ROOT)));
  const name = `asterism-art-${hash.digest("hex").slice(0, 12)}`;
  assert.equal(read("sw.js").match(/const ART_CACHE = "([^"]+)"/)[1], name, `sw.js: ART_CACHE should be "${name}"`);
});

test("the folder holds only what the pages load, and no picture is too heavy", () => {
  assert.deepEqual(files.filter((f) => !/\.(js|css|html|json|webp|png|woff2)$/.test(f)), ["asterism/README.md"]);
  for (const file of files) assert.ok(statSync(new URL(file, ROOT)).size < 1.6e6, file);
});

test("a guide using a thing plays drawings that exist, and what they leave there is in the app", async () => {
  const { REGIONS } = await import("../asterism/places/regions.js");
  const places = new URL("asterism/places/", ROOT);
  let own = 0;
  for (const region of Object.values(REGIONS)) {
    for (const thing of region.roam?.things ?? []) {
      if (thing.use === false) continue;
      const notes = JSON.parse(readFileSync(new URL(`puppets/${region.wave}/poses/use-${thing.id}/pose.json`, places), "utf8"));
      for (const file of notes.frames) assert.ok(existsSync(new URL(`puppets/${region.wave}/poses/use-${thing.id}/${file}`, places)), `${thing.id}'s ${file} is missing`);
      for (const [frame] of thing.play ?? notes.play) assert.ok(notes.frames[frame - 1], `${region.place}: ${thing.id} has no drawing ${frame}`);
      if (thing.play) own += 1;
      if (!thing.leaves) continue;
      assert.ok(existsSync(new URL(thing.leaves.file, places)), `${thing.leaves.file} is missing`);
      assert.ok((thing.play ?? notes.play).some(([frame]) => frame >= thing.leaves.frame), `${thing.id} never leaves it`);
    }
  }
  assert.equal(own, 3, "the telescope, the pot and the gravel have their own order");
});

test("an animal's next picture takes its size only once it has loaded", async () => {
  const { piece } = await import("../asterism/places/market-reactions.js");
  const heard = {};
  const img = { style: {}, dataset: {}, complete: true, addEventListener: (type, fn) => { heard[type] = fn; } };
  const createElement = document.createElement;
  document.createElement = () => img;
  try {
    const sprites = { rest: { href: "rest.png", size: [274, 150], anchor: [0, 0] }, stretch: { href: "stretch.png", size: [426, 226], anchor: [0, 0] } };
    const cat = piece({ append() {} }, sprites, "animal"), view = { x: 0, s: 1 };
    cat.put("rest", [0, 0], view, { k: 1 });
    img.complete = false;
    cat.put("stretch", [0, 0], view, { k: 1 });
    assert.equal(img.src, "stretch.png");
    assert.deepEqual([img.style.width, img.style.height], ["274px", "150px"], "the picture still on show keeps its own shape");
    img.complete = true;
    heard.load();
    assert.deepEqual([img.style.width, img.style.height], ["426px", "226px"]);
  } finally {
    document.createElement = createElement;
  }
});
