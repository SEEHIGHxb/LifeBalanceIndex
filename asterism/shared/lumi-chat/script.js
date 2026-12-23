// Lumi's Market chat: data only. English draft for the mock-up; no Thai yet.
//
// The three statements and their answer labels are copied exactly from
// life-balance-index/surveys.js (CFPB Financial Well-Being, items 2, 4, 3).
// Values keep the app's scoring direction. Lumi's own lines only frame them,
// and her reactions acknowledge an answer without judging it.

const DESCRIBES = [
  { v: 0, l: "Describes me completely" },
  { v: 1, l: "Describes me very well" },
  { v: 2, l: "Somewhat" },
  { v: 3, l: "Very little" },
  { v: 4, l: "Not at all" }
];

const OFTEN = [
  { v: 0, l: "Never" },
  { v: 1, l: "Rarely" },
  { v: 2, l: "Sometimes" },
  { v: 3, l: "Often" },
  { v: 4, l: "Always" }
];

// Portrait files, by expression.
export const EXPRESSIONS = {
  calm: "c1-lumi-1.webp",
  warm: "c1-lumi-2.webp",
  thinking: "c1-lumi-3.webp",
  surprised: "c1-lumi-4.webp",
  kind: "c1-lumi-5.webp"
};

export const STEPS = [
  { type: "line", face: "warm", text: "Good morning! You found the Market. I'm Lumi, and this little stall is mine." },
  { type: "line", face: "calm", text: "Before you look around, may I ask you three short questions about money? There are no right answers. Just pick what fits you lately." },
  { type: "question", id: "cfpb-2", face: "calm", lead: "How well does this describe you?", statement: "I am just getting by financially.", options: DESCRIBES },
  { type: "line", face: "thinking", text: "Thank you. I'll keep that in mind.", reaction: true },
  { type: "question", id: "cfpb-4", face: "calm", lead: "How often is this true for you?", statement: "I have money left over at the end of the month.", options: OFTEN },
  { type: "line", face: "surprised", text: "Got it. Just one more after this.", reaction: true },
  { type: "question", id: "cfpb-3", face: "calm", lead: "How well does this describe you?", statement: "I am concerned that the money I have or will save won't last.", options: DESCRIBES },
  { type: "line", face: "kind", text: "That's all three. Thank you for sharing them with me. Here's what you told me." },
  { type: "result", face: "kind" }
];

export const RESULT_NOTE = "Mock-up: a real Finance reading uses all five questions, so there's no score here.";
