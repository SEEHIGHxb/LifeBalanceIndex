// A keeper's full chat for the regions: the keeper's own short lines around the app's questions for
// that area (shared/questionnaire/areas.js), with a count on each question, ending in the app's recap.
// The keeper's lines stay one or two short sentences (owner, 2026-11-26: the game must not run past
// people's attention and reading energy), and there is one line between groups, not after every answer.
import { AREAS, inOrder } from "../questionnaire/areas.js";

// By chat. areas: the app's areas the keeper asks, in order (default: the chat's own id).
// Nim's first, between and close lines and her WHO-5 lead are the approved ones
// (words/keepers.js, 2026-11-03); her second line was approved on 2026-11-26.
// Lumi asks the app's opening questions at the Star Dial (chat "opening", round 39, 2026-12-02), and the
// Market's own in the Market. Until then she asked both in the Market (round 3). Her two CFPB leads and
// "I'll keep that in mind" are her approved ones (2026-11-03), her close approved in round 12; her Star
// Dial lines and her new Market greeting await the owner's review (tools/build-a2-th.py,
// A3_STAR_DIAL_DRAFT).
// between: one line for every gap between groups, or lines by the group that follows.
// leads: a keeper's own wording for a group's lead, in place of the app's (one, or one per item).
export const KEEPER_LINES = {
  opening: {
    name: "Lumi",
    intro: ["Good morning! Welcome to the Star Dial. I'm Lumi. I keep the lantern here.",
      "Before you set out, may I ask a little about you? Five short ones, and nothing here is scored."],
    close: "Thank you! Eight places wait out there, one for each part of a life. Finish one, and its star lights on the dial.",
    // Reopened once all eight are done (quality round 3: she still said they were waiting).
    closeWhole: "All eight stars on the dial are lit. Come back any time, and see how they change with you."
  },
  mental: {
    name: "Nim",
    intro: ["Oh, hello. Sit if you like. I'm Nim. I keep the lanterns by the pond.",
      "May I ask how you've been these last few weeks? Ten small questions, in two parts. Answer however it truly is."],
    between: "Thank you. Whatever it is, it's okay.",
    leads: { who5: "Over the last two weeks, how much of the time?" },
    close: "Thank you for telling me. The pond keeps things quiet. Here's what you shared."
  },
  finance: {
    name: "Lumi",
    intro: ["Welcome to the Market! This little stall is mine.",
      "May I ask about money? Two numbers first, then five short ones."],
    between: { cfpb: "Thank you. I'll keep that in mind." },
    leads: { cfpb: ["How well does this describe you?", "How well does this describe you?",
      "How well does this describe you?", "How often is this true for you?", "How often is this true for you?"] },
    close: "Thank you for sharing them with me. Here's what you told me."
  },
  // The six regions' keepers (2026-11-28). Lines marked "A2" are their approved A2 lines (2026-11-03,
  // with approved Thai in KEEPERS-TH-DRAFT.md), kept where they still fit; the rest are new, approved
  // with their Thai in round 22 (tools/build-a2-th.py, A3_REGIONS_DRAFT). Each keeps the roster's voice.
  physical: {
    name: "Kao",
    intro: ["Morning! Well, any time is morning on the track. I'm Kao. I look after this little loop.",   // A2
      "Can I ask about your body and your days? A few numbers, how you move, then how you sleep. No right answers."],
    between: {
      daily: "Thanks! Now an ordinary day.",
      activity: "Now how you move. For each kind: how many days in a normal week, then how long.",
      jss: "Rest is half of training, so last of all: how you've slept this past month."
    },
    close: "Done! Easy pace, steady breath. Here's what you told me."   // A2
  },
  relationships: {
    name: "Aun",
    intro: ["There you are! Come, sit by the fire. I'm Aun. This is the Commons.",   // A2
      "May I ask about the people in your life? Six about family and friends, then three about feeling alone. You can stop any time."],
    between: {
      ucla: "Thank you, dear. Now three about feeling alone. I ask everyone these.",
      ras: "And three about your partner, since you have one."
    },
    close: "Thank you. The fire's always lit for you. Here's what you shared."   // A2
  },
  personalGoals: {
    name: "Fah",
    intro: ["You made it up here! I'm Fah. I'm mapping the way to the top of this tower.",   // A2
      "Can I ask about your own goals? Four short sets, then one about learning."],
    between: "Got it. Every map starts somewhere.",   // A2
    close: "Thanks! I'll mark that on the map. Here's what you said."   // A2
  },
  socialContribution: {
    name: "Pun",
    intro: ["Hello, hello! I'm Pun. Everything at this well gets shared, even the gossip.",
      "Tell me about helping others in a typical month. Six quick ones, then two about money and time."],
    between: "Lovely. Every little bit counts.",   // A2
    close: "Thank you for sharing! Here's what you told me."   // A2
  },
  environment: {
    name: "Ton",
    intro: ["...Hi. I'm Ton. I look after the wood.",   // A2
      "Six questions about everyday habits. Just say how often. Then one count."],
    between: "Last one.",   // A2
    close: "Thanks. The trees heard you too. Here's what you said."   // A2
  },
  humanityFuture: {
    name: "Tawan",
    intro: ["Welcome, traveller. I'm Tawan. From up here, I watch how things change over many years.",   // A2
      "Let me ask about the long view. Six questions about the future you're helping to shape."],
    between: {
      money: "Two numbers I would usually hear about at the Market: what comes in, and what you set aside.",
      learning: "And one about learning, the kind Fah asks in the Workshop."
    },
    close: "Thank you. The stars move slowly, and so do the best things. Here's what you told me."   // A2
  }
};

const itemId = ({ key, first = 1 }, i) => `${key}-${i + first}`;
const areasOf = (chatId) => KEEPER_LINES[chatId]?.areas ?? [chatId];
const asItem = (raw) => (typeof raw === "string" ? { statement: raw } : raw);
const noAnswers = () => undefined;

// An area's groups for this visit. from(chatId, itemId): an answer saved by another chat. A group
// asked only of some people (askIf) is left out for the rest; a borrowed group (area.borrow, the
// Lookout's) is asked only while its own chat has not saved every answer.
function groupsFor(area, from) {
  const own = area.groups.filter((g) => !g.askIf || g.askIf(from));
  const borrowed = (area.borrow ?? []).flatMap(({ chat, group }) => {
    const source = AREAS[chat].groups.find((g) => g.key === group);
    const known = source.items.every((_, i) => from(chat, itemId(source, i)) !== undefined);
    return known ? [] : [source];
  });
  return [...own, ...borrowed];
}

// One question step: a statement (quoted) or a form field (asked as the app labels it), answered from
// options or typed. when(get): asked only when it holds (a session's length, after its days).
function questionStep(group, raw, i, lines, count) {
  const item = asItem(raw);
  const own = lines.leads?.[group.key];
  return {
    type: "question", id: itemId(group, i), face: "calm", count,
    lead: (Array.isArray(own) ? own[i] : own) ?? group.leads?.[i] ?? group.lead,
    statement: item.statement ?? item.field, field: Boolean(item.field),
    marks: group.marks,
    options: inOrder({ ...group, items: group.items.map(asItem) }, item.options ?? group.options), input: item.input, when: item.when
  };
}

// The chat script (shared/lumi-chat/chat.js steps) for a keeper. expressions: the keeper's portraits.
// Each area keeps its own count ("3 of 6", then "1 of 7"). whole: every place is done.
export function keeperChat(chatId, { expressions = null, from = noAnswers, whole = false } = {}) {
  const lines = KEEPER_LINES[chatId];
  const areas = areasOf(chatId).map((id) => AREAS[id]);
  if (!lines || areas.some((area) => !area)) throw new Error(`No keeper chat for "${chatId}"`);
  const between = (key) => (typeof lines.between === "string" ? lines.between : lines.between[key]);
  const questions = [];
  for (const area of areas) {
    // A question asked only sometimes (when) shares the count of the one before it, so the count
    // never jumps when it is skipped: "7 of 12" for a kind's days and again for its length.
    const groups = groupsFor(area, from);
    const total = groups.reduce((sum, g) => sum + g.items.filter((item) => !asItem(item).when).length, 0);
    let n = 0;
    for (const group of groups) {
      if (questions.length) questions.push({ type: "line", face: "thinking", text: between(group.key), reaction: true });
      group.items.forEach((item, i) => {
        if (!asItem(item).when) n += 1;
        questions.push(questionStep(group, item, i, lines, [n, total]));
      });
    }
  }
  return {
    name: lines.name,
    expressions,
    steps: [
      { type: "line", face: "warm", text: lines.intro[0] },
      { type: "line", face: "calm", text: lines.intro[1] },
      ...questions,
      { type: "line", face: "kind", text: (whole && lines.closeWhole) || lines.close },
      { type: "result", face: "kind" }
    ]
  };
}

// The app's recap for a keeper's chat, from its answers ({ id: { v } }), in the page's language: each
// scored area's lines, then its fact. Areas with no recap (the opening questions) add nothing, and a chat
// with no scored area (the Star Dial's) has no recap: null, so the chat lists the answers instead.
export function recapFor(chatId, answers, t) {
  if (!areasOf(chatId).some((id) => AREAS[id]?.recap)) return null;
  const lines = [], facts = [];
  const get = (id) => answers[id]?.v;
  // A question skipped because it did not apply holds its stored value (otherwise: a kind with no
  // days has 0 minutes, as in the app).
  const valueOf = (group, item, i) => get(itemId(group, i)) ?? (item.when && !item.when(get) ? item.otherwise : null);
  for (const area of areasOf(chatId).map((id) => AREAS[id]).filter((a) => a.recap)) {
    const read = {
      answers: (key) => {
        const group = area.groups.find((g) => g.key === key);
        return group.items.map((raw, i) => valueOf(group, asItem(raw), i));
      }
    };
    lines.push(...area.recap(read, t));
    facts.push(t(area.fact));
  }
  return { lines, fact: facts.join(" ") };
}
