// The app's onboarding, area by area: the same questions in the same order, copied exactly from
// life-balance-index (surveys.js for the statements and answer labels, views/journey.js for each
// area's order, recap and fact). Values keep the app's scoring direction.
// Owner, 2026-11-25: keepers ask "the same amount of question as the main Asterism";
// 2026-11-26: each chat ends with the app's recap. Areas are added as their regions are built.

const ST5_FREQ = [
  { v: 0, l: "Rarely / Not at all" },
  { v: 1, l: "Sometimes" },
  { v: 2, l: "Often" },
  { v: 3, l: "Regularly" }
];

const WHO5_FREQ = [
  { v: 0, l: "At no time" },
  { v: 1, l: "Some of the time" },
  { v: 2, l: "Less than half the time" },
  { v: 3, l: "More than half the time" },
  { v: 4, l: "Most of the time" },
  { v: 5, l: "All of the time" }
];

// surveys.js: the CFPB answer sets (each item has its own; the app lists them in this order).
const DESCRIBES_REVERSED = [
  { v: 4, l: "Not at all" },
  { v: 3, l: "Very little" },
  { v: 2, l: "Somewhat" },
  { v: 1, l: "Describes me very well" },
  { v: 0, l: "Describes me completely" }
];

const FREQ_POSITIVE = [
  { v: 0, l: "Never" },
  { v: 1, l: "Rarely" },
  { v: 2, l: "Sometimes" },
  { v: 3, l: "Often" },
  { v: 4, l: "Always" }
];

const FREQ_REVERSED = [
  { v: 4, l: "Never" },
  { v: 3, l: "Rarely" },
  { v: 2, l: "Sometimes" },
  { v: 1, l: "Often" },
  { v: 0, l: "Always" }
];

// surveys.js: the answer sets of the six regions' questionnaires.
const SLEEP_FREQ = [
  { v: 0, l: "Not at all (0 days)" },
  { v: 1, l: "1-3 days" },
  { v: 2, l: "4-7 days" },
  { v: 3, l: "8-14 days" },
  { v: 4, l: "15-21 days" },
  { v: 5, l: "22-31 days" }
];

const LSNS_COUNT = [
  { v: 0, l: "0" },
  { v: 1, l: "1" },
  { v: 2, l: "2" },
  { v: 3, l: "3 or 4" },
  { v: 4, l: "5 to 8" },
  { v: 5, l: "9 or more" }
];

const UCLA_FREQ = [
  { v: 1, l: "Hardly ever or never" },
  { v: 2, l: "Some of the time" },
  { v: 3, l: "Often" }
];

const RAS_NEEDS = [
  { v: 1, l: "Poorly" },
  { v: 2, l: "Slightly" },
  { v: 3, l: "Average" },
  { v: 4, l: "Well" },
  { v: 5, l: "Extremely well" }
];
const RAS_SATISFIED = [
  { v: 1, l: "Unsatisfied" },
  { v: 2, l: "Slightly satisfied" },
  { v: 3, l: "Average" },
  { v: 4, l: "Satisfied" },
  { v: 5, l: "Extremely satisfied" }
];
const RAS_COMPARED = [
  { v: 1, l: "Poor" },
  { v: 2, l: "Below average" },
  { v: 3, l: "Average" },
  { v: 4, l: "Good" },
  { v: 5, l: "Excellent" }
];

const AGREE_4 = [
  { v: 1, l: "Not at all true" },
  { v: 2, l: "Hardly true" },
  { v: 3, l: "Moderately true" },
  { v: 4, l: "Exactly true" }
];

const AGREE_5 = [
  { v: 1, l: "Strongly Disagree" },
  { v: 2, l: "Disagree" },
  { v: 3, l: "Neither Agree nor Disagree" },
  { v: 4, l: "Agree" },
  { v: 5, l: "Strongly Agree" }
];

const LIKE_ME_5 = [
  { v: 1, l: "Not like me at all" },
  { v: 2, l: "Not much like me" },
  { v: 3, l: "Somewhat like me" },
  { v: 4, l: "Mostly like me" },
  { v: 5, l: "Very much like me" }
];

const FREQ_5 = [
  { v: 0, l: "Never" },
  { v: 1, l: "Rarely" },
  { v: 2, l: "Sometimes" },
  { v: 3, l: "Often" },
  { v: 4, l: "Very often" }
];

// views/activity-fields.js: the app's everyday answers, each worth a set number.
const LEARNING_STEPS = [
  { v: 0, l: "None" },
  { v: 1, l: "A video or an article here and there" },
  { v: 3, l: "About one evening's worth" },
  { v: 5, l: "A couple of evenings" },
  { v: 8, l: "A class plus some practice" },
  { v: 12, l: "Like a part-time course, or more" }
];
const DONATION_STEPS = [
  { v: 0, l: "Nothing this month" },
  { v: 50, l: "Spare change in a donation box" },
  { v: 200, l: "Making merit at the temple now and then" },
  { v: 500, l: "A regular gift, like a monthly pledge" },
  { v: 1500, l: "Supporting a cause I care about every month" },
  { v: 5000, l: "A big gift, like sponsoring a child's schooling" }
];
const VOLUNTEER_STEPS = [
  { v: 0, l: "None this month" },
  { v: 1, l: "A small favour for a group, about an hour" },
  { v: 3, l: "One afternoon helping out" },
  { v: 6, l: "A couple of afternoons" },
  { v: 12, l: "A few hours every week" },
  { v: 24, l: "Most weekends, or more" }
];

// The app paints a week (activity-fields.js weekMarkup): three kinds of moving, the days of each,
// then one tap for how long a usual session lasts, asked only for a kind with days. A chat asks the
// same as two numbers a kind, each on a line to drag (number-line.js): its days, then its length. A kind with no
// days stores 0 minutes, as the app's hidden box does. unit: the app's words for one and for many.
const DAYS = { kind: "number", min: 0, max: 7, line: "days", unit: ["{n} day", "{n} days"] };
const MINUTES = { kind: "number", min: 1, max: 600, line: "minutes", unit: ["{n} min", "{n} min"] };
const KINDS = [
  { days: "How many days a week do you exercise hard?", length: "How long is a usual hard session?",
    hint: "You breathe hard and can't chat: running, football, fast cycling, a gym workout." },
  { days: "How many days a week do you exercise at an easier pace?", length: "How long is a usual moderate session?",
    hint: "Breathing faster but you can still talk: easy cycling, casual badminton, carrying loads, dancing." },
  { days: "How many days a week do you walk?", length: "How long is a usual walk?",
    hint: "Any walk of 10 minutes or more: to the bus, around the market, with the dog." }
];
// Days, then length (asked only when the days before it are one or more; otherwise 0).
const WEEK_ITEMS = KINDS.flatMap((kind, k) => [
  { field: kind.days, input: DAYS },
  { statement: kind.length, input: MINUTES, when: (get) => Number(get(`activity-${2 * k + 1}`)) > 0, otherwise: 0 }
]);
const WEEK_LEADS = KINDS.flatMap((kind) => [kind.hint, kind.hint]);

// instrument-forms.js FIELD_HINTS: the notes under two of the day's numbers.
const VEG_HINT = "1 portion is about 80 g: a cupped handful of raw leafy greens, or 3 heaped tablespoons cooked. Vegetables only, not fruit.";
const WATER_HINT = "1 litre is about 4 glasses. A small bottle of water is 0.6 L, a large one 1.5 L.";

// The app's typed fields keep its limits (journey.js's min/max, validation.js's ranges).
const BAHT = { kind: "number", min: 0, max: 10000000 };
const number = (line, min, max) => ({ kind: "number", min, max, line });
const money = (amount) => amount.toLocaleString("en-US");

// Who a question is about, picked out in it: the family and the friends questions differ by that one word (owner, 2026-12-30).
export const WHO = /relatives|friends|ญาติ|เพื่อน/g;

// journey.js: an instrument counts only when every item has an answer; highCount counts the
// answers at or above the floor.
const isComplete = (values) => values.length > 0 && values.every((v) => v !== null && v !== undefined);
function highCount(values, floor = 3) {
  if (!isComplete(values)) return null;
  return values.filter((v) => Number(v) >= floor).length;
}

// A chat lists the answer that scores best on top and the one that scores least last (owner, 2026-12-23), as the first
// question of a set is worded: "Not at all" for "I am just getting by". The next ones with the same words to choose from
// keep that order, whichever end scores best for them, so the choices never turn round within a set (owner, 2026-12-30).
// The choices stay written in the app's order here, and an answer keeps its value. A higher value scores better but in
// these three (stress, broken sleep, loneliness); the opening questions are not scored and keep the app's order.
const LOWER_IS_BETTER = new Set(["st5", "jss", "ucla"]);
export function inOrder({ key, items, options: shared }, options) {
  if (!options || key === "about") return options;
  const words = (list) => list.map((o) => o.l).sort().join("|");
  const first = items.map((item) => item.options ?? shared).find((list) => list && words(list) === words(options));
  const up = LOWER_IS_BETTER.has(key) ? 1 : -1;
  const order = [...first].sort((a, b) => up * (a.v - b.v)).map((o) => o.l);
  return [...options].sort((a, b) => order.indexOf(a.l) - order.indexOf(b.l));
}

// groups: the app's screens in order, one instrument or set of fields each. lead: the app's own
// line for that screen (a keeper may word its own, see keeper-chat.js). An item is a statement
// (answered from the group's options), or { statement or field, options, input }: its own options,
// or a number (input: { kind: "number", min, max }; line: the line to drag for it,
// number-line.js; unit: a number of them in words, one and many; income: the question whose answer the line ends at).
// first: the number its first item goes by in the answers (1; about-1 was
// the name, which the Overview asks since 2026-12-23, and the others keep theirs). A field is the app's form label, asked as it is. recap(read, t): the app's recap lines, where
// read.answers(key) gives a group's values in item order (null when unanswered). An area with no
// recap is not scored.
export const AREAS = {
  // The app's "Before you set out" (journey.js buildPrologue): not scored, it picks the people the
  // app compares you with. Lumi asks it at the Star Dial (chat "opening", round 39; in the Market before).
  opening: {
    groups: [
      {
        key: "about", first: 2, lead: "Used to compare you with people like you. Nothing here is scored.",
        items: [
          { field: "Age", input: number("age", 15, 100) },
          { field: "Gender", options: [
            { v: "unspecified", l: "Prefer not to say" },
            { v: "male", l: "Male" },
            { v: "female", l: "Female" }
          ] },
          { field: "Where you live", options: [
            { v: "Provinces", l: "Provinces / Upcountry Thailand" },
            { v: "Bangkok", l: "Bangkok & Vicinity" }
          ] },
          { field: "Work", options: [
            { v: "Office Worker", l: "Office Worker / Salary Employee" },
            { v: "Freelancer", l: "Freelancer / Independent" },
            { v: "Business Owner", l: "Business Owner / Entrepreneur" },
            { v: "Unemployed", l: "Unemployed / Looking for Work" },
            { v: "Student", l: "Student" }
          ] },
          { field: "Relationship", options: [
            { v: "Single", l: "Single" },
            { v: "Coupled", l: "In a Relationship / Married" }
          ] }
        ]
      }
    ]
  },
  // The Market (journey.js chapter 1): two typed numbers, then the CFPB's five statements.
  finance: {
    groups: [
      {
        key: "money", lead: "Round numbers are fine.",
        items: [
          { field: "Monthly income after tax (baht)", input: { ...BAHT, line: "income" } },
          { field: "Monthly savings (baht)", input: { ...BAHT, line: "savings", income: "money-1" } }
        ]
      },
      {
        key: "cfpb", lead: "How money feels",
        items: [
          { statement: "Because of my money situation, I feel like I will never have the things I want in life.", options: DESCRIBES_REVERSED },
          { statement: "I am just getting by financially.", options: DESCRIBES_REVERSED },
          { statement: "I am concerned that the money I have or will save won't last.", options: DESCRIBES_REVERSED },
          { statement: "I have money left over at the end of the month.", options: FREQ_POSITIVE },
          { statement: "My finances control my life.", options: FREQ_REVERSED }
        ]
      }
    ],
    recap(read, t) {
      const lines = [];
      const [income, savings] = read.answers("money");
      if (income !== null && savings !== null && income > 0) {
        lines.push(t("Of the {income} baht that comes in each month, you set aside {amount}.", { amount: money(savings), income: money(income) }));
        lines.push(t("Over a year, that is about {annual} baht.", { annual: money(Math.round(savings * 12)) }));
      }
      const well = highCount(read.answers("cfpb"));
      if (well !== null) lines.push(t("Of five statements about money, {n} described you well.", { n: well }));
      return lines;
    },
    fact: "Across Thailand, 63.1% of adults set aside money at some point last year. The survey deliberately never asked how much — only whether any was set aside at all."
  },

  mental: {
    groups: [
      {
        key: "st5", lead: "The past 2 to 4 weeks. Nothing here is a diagnosis.", options: ST5_FREQ,
        items: [
          "How often did you have trouble sleeping — sleeping too little, or sleeping too much?",
          "How often did you have poor concentration?",
          "How often did you feel irritable, restless, or agitated?",
          "How often did you feel bored or fed up?",
          "How often did you not want to meet people?"
        ]
      },
      {
        key: "who5", lead: "The past 2 weeks.", options: WHO5_FREQ,
        items: [
          "I have felt cheerful and in good spirits.",
          "I have felt calm and relaxed.",
          "I have felt active and vigorous.",
          "I woke up feeling fresh and rested.",
          "My daily life has been filled with things that interest me."
        ]
      }
    ],
    recap(read, t) {
      const lines = [];
      const st5 = read.answers("st5");
      const who5 = read.answers("who5");
      const answered = [...st5, ...who5].filter((v) => v !== null).length;
      if (answered > 0) lines.push(t("You answered {n} questions about the past few weeks.", { n: answered }));
      const good = highCount(who5);
      if (good !== null) {
        lines.push(good > 0
          ? t("In {n} of the five well-being questions, you said that was true of you most of the time or more.", { n: good })
          : t("None of the five well-being questions landed in the upper half for you. That is recorded exactly as you gave it."));
      }
      return lines;
    },
    fact: "Thailand's national mental-health score has sat between 31.4 and 33.6 out of 45 every single year from 2008 to 2015. Whatever else changed in those eight years, that did not."
  },

  // The Highlands (journey.js chapter 2): the basics, an ordinary day, the painted week, then sleep.
  physical: {
    groups: [
      {
        key: "body", lead: "Used for a BMI band and nothing else. It is never shown to anyone.",
        items: [
          { field: "Height (cm)", input: number("height", 100, 250) },
          { field: "Weight (kg)", input: number("weight", 25, 300) }
        ]
      },
      {
        key: "daily", lead: "A typical day.", leads: ["A typical day.", VEG_HINT, WATER_HINT],
        items: [
          { field: "Sleep a night (hours)", input: number("sleep", 0, 16) },
          { field: "Vegetable portions a day", input: number("vegetables", 0, 15) },
          { field: "Water a day (litres)", input: number("water", 0, 10) }
        ]
      },
      { key: "activity", lead: "A typical day.", leads: WEEK_LEADS, items: WEEK_ITEMS },
      {
        key: "jss", lead: "The past month.", options: SLEEP_FREQ,
        items: [
          "How often did you have difficulty falling asleep?",
          "How often did you wake up during the night?",
          "How often did you wake up earlier than planned?",
          "How often did you wake up feeling unrefreshed?"
        ]
      }
    ],
    recap(read, t) {
      const lines = [];
      const [sleep, veg] = read.answers("daily");
      if (sleep !== null) {
        lines.push(t(sleep === 1 ? "{hours} hour a night — around {annual} hours of sleep a year." : "{hours} hours a night — around {annual} hours of sleep a year.", { hours: sleep, annual: money(Math.round(sleep * 365)) }));
      }
      const week = read.answers("activity");
      const weekly = isComplete(week) ? week[0] * week[1] + week[2] * week[3] + week[4] * week[5] : 0;
      if (weekly > 0) lines.push(t("You move for about {mins} minutes in a normal week.", { mins: Math.round(weekly) }));
      if (veg !== null && veg > 0) {
        lines.push(t("{n} portions of vegetables a day is roughly {annual} across a year.", { n: veg, annual: money(Math.round(veg * 365)) }));
      }
      return lines;
    },
    fact: "In a national time-use survey of 167,577 Thai adults, 56.4% slept within the recommended seven to nine hours. The other 43.6% are not a small group."
  },

  // The Commons (chapter 4). The relationship questions are asked only of a couple, as in the app
  // (askIf: the opening's "Relationship" answer, which Lumi asks at the Star Dial; saves from before
  // round 39 hold it in the Market's chat).
  relationships: {
    groups: [
      {
        key: "lsns", lead: "Three about family, three about friends.", options: LSNS_COUNT, marks: WHO,
        leads: [...Array(3).fill("About your relatives. Parents, brothers and sisters count too."), ...Array(3).fill("Now about your friends, not relatives.")],
        items: [
          "How many relatives do you see or hear from at least once a month?",
          "How many relatives do you feel at ease with to talk about private matters?",
          "How many relatives do you feel close to such that you could call on them for help?",
          "How many friends do you see or hear from at least once a month?",
          "How many friends do you feel at ease with to talk about private matters?",
          "How many friends do you feel close to such that you could call on them for help?"
        ]
      },
      {
        key: "ucla", lead: "Asked of everyone, including people with plenty of company.", options: UCLA_FREQ,
        items: [
          "How often do you feel that you lack companionship?",
          "How often do you feel left out?",
          "How often do you feel isolated from others?"
        ]
      },
      {
        key: "ras", lead: "Asked because you said you are in a relationship.",
        askIf: (from) => (from("opening", "about-6") ?? from("finance", "about-6")) === "Coupled",
        items: [
          { statement: "How well does your partner meet your needs?", options: RAS_NEEDS },
          { statement: "In general, how satisfied are you with your relationship?", options: RAS_SATISFIED },
          { statement: "How good is your relationship compared to most?", options: RAS_COMPARED }
        ]
      }
    ],
    recap(read, t) {
      const lines = [];
      const lsns = read.answers("lsns");
      if (isComplete(lsns)) lines.push(t("Across the six network questions your answers add up to {n}.", { n: lsns.reduce((a, v) => a + Number(v), 0) }));
      const lonely = highCount(read.answers("ucla"), 2);
      if (lonely !== null) {
        lines.push(lonely === 0
          ? t("None of the three loneliness questions described you often.")
          : t("{n} of the three loneliness questions described you at least some of the time.", { n: lonely }));
      }
      return lines;
    },
    fact: "Asked whether they have relatives or friends they can count on whenever they need them, 87.6% of people in Thailand say yes. It is one of the country's strongest showings on any measure of this kind."
  },

  // The Workshop (chapter 5): four short scales, then time spent learning.
  personalGoals: {
    groups: [
      {
        key: "gse", lead: "Handling difficulty", options: AGREE_4,
        items: [
          "I can always manage to solve difficult problems if I try hard enough.",
          "If someone opposes me, I can find the means and ways to get what I want.",
          "I am confident that I could deal efficiently with unexpected events.",
          "Thanks to my resourcefulness, I know how to handle unforeseen situations.",
          "I can solve most problems if I invest the necessary effort.",
          "I can usually handle whatever comes my way."
        ]
      },
      {
        key: "citacc", lead: "Finishing things", options: AGREE_5,
        items: ["I am achieving most of my goals", "I am fulfilling my ambitions", "I am on track to reach my dreams"]
      },
      {
        key: "citlearn", lead: "Learning things", options: AGREE_5,
        items: ["I learned something new yesterday", "Learning new things is important to me", "I always learn something everyday"]
      },
      {
        key: "grit", lead: "Sticking with things", options: LIKE_ME_5,
        items: ["I finish whatever I begin.", "Setbacks don't discourage me.", "I am a hard worker.", "I am diligent."]
      },
      {
        key: "learning", lead: "Any deliberate learning counts: a course, a language, a craft, a manual.",
        items: [{ statement: "How much of your week goes to learning something on purpose?", options: LEARNING_STEPS }]
      }
    ],
    recap(read, t) {
      const lines = [];
      const [hours] = read.answers("learning");
      if (hours !== null) {
        lines.push(hours > 0
          ? t(hours === 1 ? "{hours} hour a week of deliberate learning — about {annual} hours a year." : "{hours} hours a week of deliberate learning — about {annual} hours a year.", { hours, annual: money(Math.round(hours * 52)) })
          : t("No hours set aside for learning this week. It is a week, not a verdict."));
      }
      const coped = highCount(read.answers("gse"));
      if (coped !== null) lines.push(t("Of six statements about handling difficulty, {n} were true of you.", { n: coped }));
      return lines;
    },
    fact: "Of 57 million Thais aged 15 and over, 5.33 million said they wanted to develop a skill. Among those who did not, the reason given most often — by 22.24 million people — was having no free time."
  },

  // The Crossroads (chapter 6): helping in a typical month, then money and hours.
  socialContribution: {
    groups: [
      {
        key: "ptm", lead: "A typical month.", options: FREQ_5,
        items: [
          "How often do you donate money to charity, temples, or people in need?",
          "How often do you help friends or family members who are in need?",
          "How often do you help colleagues, classmates or neighbours (e.g., covering a task, lending something)?",
          "How often do you help strangers (e.g., giving directions, carrying things)?",
          "How often do you participate in community or neighborhood activities?",
          "How often do you engage in local civic issues (e.g., voting, community meetings)?"
        ]
      },
      {
        key: "giving", lead: "A rough guess is fine, and so is none.",
        items: [
          { statement: "What does your giving look like in a usual month?", options: DONATION_STEPS },
          { statement: "How much time do you give to helping others, unpaid, in a usual month?", options: VOLUNTEER_STEPS }
        ]
      }
    ],
    recap(read, t) {
      const lines = [];
      const [donations, hours] = read.answers("giving");
      if (donations) {
        lines.push(t("{amount} baht a month is about {annual} baht a year passed on.", { amount: money(donations), annual: money(Math.round(donations * 12)) }));
      }
      if (hours) {
        lines.push(t(hours === 1 ? "{hours} hour a month adds up to roughly {annual} hours a year given to other people." : "{hours} hours a month adds up to roughly {annual} hours a year given to other people.", { hours, annual: Math.round(hours * 12) }));
      }
      if (donations === 0 && hours === 0) {
        lines.push(t("No money and no hours this month — recorded as given, and not weighed against anything."));
      }
      return lines;
    },
    fact: "The share of people in Thailand who volunteered their time in the past month went from 15% to 19% to 24% across three editions of the same global survey. It is one of the steepest rises anywhere in it."
  },

  // The Wildwood (chapter 7): six habits, then single-use items. The app counts each kind of item a
  // usual day brings and stores the total; a chat asks for the total (the field's old number box).
  environment: {
    groups: [
      {
        key: "geb", lead: "Six everyday habits. Answer for what you actually do, not what you mean to.", options: FREQ_5,
        items: [
          "How often do you separate recyclables (plastic, paper, glass) from general waste?",
          "How often do you refuse or avoid single-use plastics (bags, straws, cups)?",
          "How often do you use public transit, walk, or cycle instead of a private car?",
          "How often do you turn off lights and appliances when not in use?",
          "How often do you limit air-conditioning use or set it to 25°C or higher?",
          "How often do you choose eco-friendly or refillable products?"
        ]
      },
      {
        key: "plastics", lead: "Bags, straws, cups, cutlery, bottles: anything used once and thrown away.",
        items: [{ field: "How many single-use items do you use on an ordinary day?", input: { ...number("plastics", 0, 100), unit: ["{n} item a day", "{n} items a day"] } }]
      }
    ],
    recap(read, t) {
      const lines = [];
      const [plastics] = read.answers("plastics");
      if (plastics !== null) {
        lines.push(plastics > 0
          ? t("{n} single-use items a day is about {annual} in a year.", { n: plastics, annual: money(Math.round(plastics * 365)) })
          : t("Nothing single-use on an ordinary day."));
      }
      const habits = highCount(read.answers("geb"));
      if (habits !== null) lines.push(t("Of six green habits, {n} are ones you do often or very often.", { n: habits }));
      return lines;
    },
    fact: "Thailand produced 27.76 million tonnes of municipal waste last year and put 10.62 million tonnes of it back to use — composted, recycled or burned for energy. That is 38.3%."
  },

  // The Lookout (chapter 8). Its character reads your savings (the Market) and your learning hours (the
  // Workshop), as the app's does; in the game the Lookout may come first, so Tawan asks those two
  // groups himself when they are not saved yet (borrow). The app's last recap line ("Every region on
  // the ring is lit") is left out: in the game the Lookout is not always the last place.
  humanityFuture: {
    groups: [
      {
        key: "lfis", lead: "Looking ahead", options: FREQ_5,
        items: [
          "I actively learn or practise skills that will still matter in ten years, whatever work I do.",
          "I do things intended to leave a positive legacy beyond my own life.",
          "I use less of something now so more of it is left for the people who come after me.",
          "I plan my finances with a horizon of 10 years or more.",
          "I teach or pass on skills and knowledge to younger or less experienced people.",
          "I maintain, repair or care for things meant to last — a home, tools, land, animals, or something shared in my community."
        ]
      }
    ],
    borrow: [{ chat: "finance", group: "money" }, { chat: "personalGoals", group: "learning" }],
    recap(read, t) {
      const longTerm = highCount(read.answers("lfis"));
      return longTerm === null ? [] : [t("Of six questions about the long term, {n} described something you do often.", { n: longTerm })];
    },
    fact: "In 2015, 10.3% of Thailand's population was 65 or older. By 2024 it was 15.4%. The country the long term belongs to is not the one that exists now."
  }
};
