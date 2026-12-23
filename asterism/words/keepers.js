// The island keepers: one per region except the Market (Lumi). Data only.
// Lines approved by the owner on 2026-11-03 (English draft; Thai comes later).
//
// Statements and answer labels are copied exactly from life-balance-index/surveys.js,
// with the app's values and scoring direction, as Lumi's CFPB script does (the LFIS
// item keeps the app's own dash). Keepers' own lines only frame them; reactions
// acknowledge an answer without judging it.
// spot: where the keeper stands, island-local metres (+z toward the camera).
// color: the placeholder chibi's tint until the keeper's own model exists.

const SLEEP_FREQ = [
  { v: 0, l: "Not at all (0 days)" }, { v: 1, l: "1-3 days" }, { v: 2, l: "4-7 days" },
  { v: 3, l: "8-14 days" }, { v: 4, l: "15-21 days" }, { v: 5, l: "22-31 days" }
];
const WHO5_FREQ = [
  { v: 0, l: "At no time" }, { v: 1, l: "Some of the time" }, { v: 2, l: "Less than half the time" },
  { v: 3, l: "More than half the time" }, { v: 4, l: "Most of the time" }, { v: 5, l: "All of the time" }
];
const AGREE_5 = [
  { v: 1, l: "Strongly Disagree" }, { v: 2, l: "Disagree" }, { v: 3, l: "Neither Agree nor Disagree" },
  { v: 4, l: "Agree" }, { v: 5, l: "Strongly Agree" }
];
const FREQ_5 = [
  { v: 0, l: "Never" }, { v: 1, l: "Rarely" }, { v: 2, l: "Sometimes" }, { v: 3, l: "Often" }, { v: 4, l: "Very often" }
];
const UCLA_FREQ = [
  { v: 1, l: "Hardly ever or never" }, { v: 2, l: "Some of the time" }, { v: 3, l: "Often" }
];

// intro: two lines; items: [id, statement]; reactions: after question 1 and 2; close: before the summary.
function script({ name, region, lead, options, intro, items, reactions, close }) {
  const q = ([id, statement]) => ({ type: "question", id, face: "calm", lead, statement, options });
  return {
    name,
    region,
    resultNote: `Mock-up: a real ${region} reading uses more questions, so there's no score here.`,
    steps: [
      { type: "line", face: "warm", text: intro[0] },
      { type: "line", face: "calm", text: intro[1] },
      q(items[0]),
      { type: "line", face: "thinking", text: reactions[0], reaction: true },
      q(items[1]),
      { type: "line", face: "calm", text: reactions[1], reaction: true },
      q(items[2]),
      { type: "line", face: "kind", text: close },
      { type: "result", face: "kind" }
    ]
  };
}

// Dialogue portraits cut by tools/prep-keepers.py into assets/k-<id>-<face>.webp.
const FACES = ["calm", "warm", "thinking", "kind"];
// swap: a face shown with another face's portrait.
const portraits = (id, swap = {}) => Object.fromEntries(FACES.map((face) => [face, `k-${id}-${swap[face] ?? face}.webp`]));
// Elders don't look away to think: it reads as hesitation (owner, 2026-11-04). Their thinking slot shows the calm face.
const ELDER = { thinking: "calm" };

const BASE = {
  physical: {
    spot: [1.8, 0.2], color: "#e9a35f", model: "kao-v2.glb",
    script: script({
      name: "Kao", region: "Physical", lead: "Thinking about the past month:", options: SLEEP_FREQ,
      intro: ["Morning! Well, any time is morning on the track. I'm Kao. I look after this little loop.",
        "Rest is half of training, so let's talk about sleep. Three quick ones, no right answers."],
      items: [["jss-1", "How often did you have difficulty falling asleep?"],
        ["jss-2", "How often did you wake up during the night?"],
        ["jss-4", "How often did you wake up feeling unrefreshed?"]],
      reactions: ["Good to know. Sleep is where the body catches up.", "Thanks. One more and you're free to run."],
      close: "Done! Easy pace, steady breath. Here's what you told me."
    })
  },
  mental: {
    spot: [-2.6, 0.4], color: "#8fb6c9", model: "nim.glb",
    script: script({
      name: "Nim", region: "Mental", lead: "Over the last two weeks, how much of the time?", options: WHO5_FREQ,
      intro: ["Oh, hello. Sit if you like. I'm Nim. I keep the lanterns by the pond.",
        "May I ask how you've been feeling these last two weeks? Three small questions. Answer however it truly is."],
      items: [["who5-1", "I have felt cheerful and in good spirits."],
        ["who5-2", "I have felt calm and relaxed."],
        ["who5-5", "My daily life has been filled with things that interest me."]],
      reactions: ["Thank you. Whatever it is, it's okay.", "Just one more. Take your time."],
      close: "Thank you for telling me. The pond keeps things quiet. Here's what you shared."
    })
  },
  personalGoals: {
    spot: [1.8, 0.9], color: "#d9b44a", model: "fah.glb",
    script: script({
      name: "Fah", region: "Personal Goals", lead: "How much do you agree?", options: AGREE_5,
      intro: ["You made it up here! I'm Fah. I'm mapping the way to the top of this tower.",
        "Can I ask about your own goals? Three statements. Say how much you agree."],
      items: [["citacc-1", "I am achieving most of my goals"],
        ["citacc-2", "I am fulfilling my ambitions"],
        ["citacc-3", "I am on track to reach my dreams"]],
      reactions: ["Got it. Every map starts somewhere.", "Nearly there. Last one."],
      close: "Thanks! I'll mark that on the map. Here's what you said."
    })
  },
  humanityFuture: {
    spot: [1.8, 1], color: "#7d8fb8", model: "tawan-v2.glb", faces: ELDER,
    script: script({
      name: "Tawan", region: "Humanity's Future", lead: "How often is this true for you?", options: FREQ_5,
      intro: ["Welcome, traveller. I'm Tawan. From up here, I watch how things change over many years.",
        "Let me ask about the long view. Three questions about the future you're helping to shape."],
      items: [["lfis-1", "I actively learn or practise skills that will still matter in ten years, whatever work I do."],
        ["lfis-5", "I teach or pass on skills and knowledge to younger or less experienced people."],
        ["lfis-6", "I maintain, repair or care for things meant to last — a home, tools, land, animals, or something shared in my community."]],
      reactions: ["Hmm, I'll remember that.", "Patience. One more."],
      close: "Thank you. The stars move slowly, and so do the best things. Here's what you told me."
    })
  },
  socialContribution: {
    spot: [0.2, 0], color: "#c97a5a", model: "pun.glb",
    script: script({
      name: "Pun", region: "Social Contribution", lead: "Thinking of a typical month:", options: FREQ_5,
      intro: ["Hello, hello! I'm Pun. Everything in this garden gets shared, even the gossip.",
        "Tell me about helping others in a typical month. Three quick ones, there's no wrong answer."],
      items: [["ptm-2", "How often do you help friends or family members who are in need?"],
        ["ptm-3", "How often do you help colleagues, classmates or neighbours (e.g., covering a task, lending something)?"],
        ["ptm-4", "How often do you help strangers (e.g., giving directions, carrying things)?"]],
      reactions: ["Lovely. Every little bit counts.", "One more, then take a tomato on your way."],
      close: "Thank you for sharing! Here's what you told me."
    })
  },
  environment: {
    spot: [-0.8, -0.1], color: "#6f9a5a", model: "ton.glb",
    script: script({
      name: "Ton", region: "Environment", lead: "Thinking of your everyday habits:", options: FREQ_5,
      intro: ["...Hi. I'm Ton. I look after the wood.", "Three questions about everyday habits. Just say how often."],
      items: [["geb-1", "How often do you separate recyclables (plastic, paper, glass) from general waste?"],
        ["geb-2", "How often do you refuse or avoid single-use plastics (bags, straws, cups)?"],
        ["geb-4", "How often do you turn off lights and appliances when not in use?"]],
      reactions: ["Okay.", "Last one."],
      close: "Thanks. The trees heard you too. Here's what you said."
    })
  },
  relationships: {
    spot: [-1.2, 0.3], color: "#d98a8a", model: "aun.glb", faces: ELDER,
    script: script({
      name: "Aun", region: "Relationships", lead: "Take your time with this one.", options: UCLA_FREQ,
      intro: ["There you are! Come, sit by the fire. I'm Aun. This is the Commons.",
        "I'd like to ask how connected you've been feeling lately. Three questions. However it is, you're welcome here, and you can stop any time."],
      items: [["ucla-1", "How often do you feel that you lack companionship?"],
        ["ucla-2", "How often do you feel left out?"],
        ["ucla-3", "How often do you feel isolated from others?"]],
      reactions: ["Thank you for telling me.", "Just one more, dear."],
      close: "Thank you. The fire's always lit for you. Here's what you shared."
    })
  }
};

export const KEEPERS = Object.fromEntries(Object.entries(BASE).map(([id, keeper]) =>
  [id, { ...keeper, script: { ...keeper.script, expressions: portraits(id, keeper.faces) } }]));
