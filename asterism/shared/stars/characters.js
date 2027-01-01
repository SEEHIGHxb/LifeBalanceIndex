// Your character in a place, picked exactly as the app picks it (life-balance-index characters.js, v122):
// two either/or sides read from your answers, each cut at a published line, and the pair picks one of
// four. The words are the app's own (its Thai comes from the app's th.js through tools/build-a2-th.py).
// All eight places (the six regions added 2026-11-28, before their pages are painted).
import { savedChat } from "../progress.js";

// Where each side is cut (the app's constants and sources).
const WHO5_LOW_MAX = 12;          // WHO-5 raw 12 or under is the usual sign of poor well-being
const ST5_LOW_MAX = 4;            // Thai DMH ST-5: 0-4 is the low-stress band
const INCOME_MEDIAN_PERCENTILE = 50;
const CFPB_AVERAGE = 50;          // the CFPB scale is built so the US adult average sits near 50
const WHO_MET_MINUTES = 600;      // WHO: 150 moderate minutes a week is about 600 MET-minutes
const SLEEP_HOURS = 7;
const LSNS_AVERAGE = 16;
const UCLA_NOT_LONELY_MAX = 5;
const CITACC_AGREE = 11;
const LEARNING_HALF = 50;
const GIVING_HALF = 50;
const PTM_ABOVE_MIDDLE_SHARE = 0.6;
const PTM_ITEMS = 6;
const GEB_HALF = 12;
const PLASTIC_THAI_AVERAGE = 3;
const SAVINGS_RATE = 10;
const LEARNING_HOURS = 2;

// scoring.js: the app's helpers for the six regions' sides, on a chat's answers.
// metMinutes: IPAQ MET-minutes a week from the painted week (days and minutes of each kind).
function metMinutes(days, mins) {
  return 8.0 * days[0] * mins[0] + 4.0 * days[1] * mins[1] + 3.3 * days[2] * mins[2];
}
// learningScore: half study hours (5 a week maxes it), half the CIT Learning subscale (raw 3-15).
function learningScore(hours, citLearnRaw) {
  const study = Math.min(100, (parseFloat(hours || 0) / 5) * 100);
  const second = Number.isFinite(citLearnRaw) && citLearnRaw >= 3 ? ((citLearnRaw - 3) / 12) * 100 : 0;
  return 0.5 * study + 0.5 * second;
}
// donationVolumeFactor: 2% of income or 500 baht a month maxes it; volunteerFactor: 4 hours a month.
function donationVolumeFactor(donations, income) {
  const ratio = income > 0 ? (donations / income) * 100 : 0;
  return ratio >= 2 || donations >= 500 ? 100 : Math.min(100, (donations / 500) * 100);
}
const volunteerFactor = (hours) => Math.min(100, (parseFloat(hours || 0) / 4) * 100);
// savingsRateFrom: savings as a share of income; no income is no rate (0).
function savingsRateFrom(amount, income) {
  const amt = parseFloat(amount || 0), inc = parseFloat(income || 0);
  if (!(inc > 0) || !(amt > 0)) return 0;
  return Math.min(100, (amt / inc) * 100);
}

// benchmarks.js: income rank on a lognormal round the Labour Force Survey medians.
const INCOME_MEDIAN_NATIONAL = 12900;
const INCOME_MEDIAN_BANGKOK = 17400;
const INCOME_LOG_SIGMA = 0.65;
function normalCdf(x, mean, sd) {
  const z = (x - mean) / (sd * Math.SQRT2);
  const k = 1 / (1 + 0.3275911 * Math.abs(z));
  const poly = ((((1.061405429 * k - 1.453152027) * k + 1.421413741) * k - 0.284496736) * k + 0.254829592) * k;
  return 0.5 * (1 + (z >= 0 ? 1 : -1) * (1 - poly * Math.exp(-z * z)));
}
function incomePercentile(income, region) {
  const inc = parseFloat(income || 0);
  if (!(inc > 0)) return 1;
  const median = region === "Bangkok" ? INCOME_MEDIAN_BANGKOK : INCOME_MEDIAN_NATIONAL;
  return Math.min(99, Math.max(1, Math.round(normalCdf(Math.log(inc), Math.log(median), INCOME_LOG_SIGMA) * 100)));
}

// scoring.js: the CFPB-5's official self-administered table, raw 0-20, by age band (18-61, 62+).
const CFPB5_SELF = {
  younger: [19, 25, 29, 32, 36, 38, 41, 43, 46, 48, 50, 53, 55, 57, 60, 63, 65, 68, 72, 76, 82],
  older: [20, 26, 31, 34, 37, 40, 43, 46, 48, 51, 53, 55, 58, 61, 63, 66, 69, 73, 76, 81, 90]
};
function cfpbScore(raw, age) {
  const band = parseFloat(age || 0) >= 62 ? CFPB5_SELF.older : CFPB5_SELF.younger;
  return band[Math.max(0, Math.min(band.length - 1, Math.round(raw || 0)))];
}

const num = (v) => (v === null || v === undefined || v === "" ? NaN : Number(v));
const side = (v, test) => (Number.isFinite(num(v)) ? test(num(v)) : null);
// A questionnaire's raw total, or null unless every item has an answer (as the app's baseline needs). Once the
// app holds the answers it gives the total itself ("who5-sum").
function rawSum(answers, key, count) {
  if (answers[`${key}-sum`] !== undefined) return num(answers[`${key}-sum`]);
  const values = Array.from({ length: count }, (_, i) => num(answers[`${key}-${i + 1}`]));
  return values.every(Number.isFinite) ? values.reduce((a, b) => a + b, 0) : null;
}

// The values of these items, or null unless every one has an answer.
function every(answers, ids) {
  const values = ids.map((id) => num(answers[id]));
  return values.every(Number.isFinite) ? values : null;
}
// A kind's minutes: 0 when it has no days (the chat skips the question, as the app stores 0).
const minutesOf = (a, days, id) => (days === 0 ? 0 : num(a[id]));

// Each place's two sides from its chat's answers ({ itemId: value }), [first, second].
// from(chatId, itemId): an answer another chat saved (the Lookout reads the Market's and the
// Workshop's; the Crossroads reads your income for the giving it compares against).
const SIDES = {
  mental: (a) => [side(rawSum(a, "who5", 5), (v) => v > WHO5_LOW_MAX), side(rawSum(a, "st5", 5), (v) => v <= ST5_LOW_MAX)],
  // Where you live and your age come from the Star Dial's opening questions (round 39); saves from before
  // hold them in the Market's own chat.
  finance: (a, from) => [
    side(a["money-1"], (v) => incomePercentile(v, a["about-4"] ?? from("opening", "about-4")) >= INCOME_MEDIAN_PERCENTILE),
    side(rawSum(a, "cfpb", 5), (v) => cfpbScore(v, a["about-2"] ?? from("opening", "about-2")) >= CFPB_AVERAGE)
  ],
  physical: (a) => {
    const days = every(a, ["activity-1", "activity-3", "activity-5"]);
    const mins = days && [minutesOf(a, days[0], "activity-2"), minutesOf(a, days[1], "activity-4"), minutesOf(a, days[2], "activity-6")];
    const moving = mins && mins.every(Number.isFinite) ? metMinutes(days, mins) >= WHO_MET_MINUTES : null;
    return [moving, side(a["daily-1"], (v) => v >= SLEEP_HOURS)];
  },
  relationships: (a) => [side(rawSum(a, "lsns", 6), (v) => v >= LSNS_AVERAGE), side(rawSum(a, "ucla", 3), (v) => v <= UCLA_NOT_LONELY_MAX)],
  personalGoals: (a) => [
    side(rawSum(a, "citacc", 3), (v) => v >= CITACC_AGREE),
    side(a["learning-1"], (hours) => learningScore(hours, rawSum(a, "citlearn", 3)) >= LEARNING_HALF)
  ],
  socialContribution: (a, from) => {
    const giving = every(a, ["giving-1", "giving-2"]);
    const income = num(from("finance", "money-1"));
    return [
      giving ? Math.max(donationVolumeFactor(giving[0], income), volunteerFactor(giving[1])) >= GIVING_HALF : null,
      side(rawSum(a, "ptm", PTM_ITEMS), (v) => v >= PTM_ABOVE_MIDDLE_SHARE * PTM_ITEMS * 4)
    ];
  },
  environment: (a) => [side(rawSum(a, "geb", 6), (v) => v >= GEB_HALF), side(a["plastics-1"], (v) => v <= PLASTIC_THAI_AVERAGE)],
  // The Lookout's own answers first (Tawan asks them when they are not saved), then the other chats'.
  humanityFuture: (a, from) => {
    const value = (chat, id) => (a[id] !== undefined ? a[id] : from(chat, id));
    const money = every({ i: value("finance", "money-1"), s: value("finance", "money-2") }, ["i", "s"]);
    const rate = value("finance", "savings-rate") ?? (money ? savingsRateFrom(money[1], money[0]) : null);   // the app keeps the rate
    return [
      side(rate, (v) => v >= SAVINGS_RATE),
      side(value("personalGoals", "learning-1"), (v) => v >= LEARNING_HOURS)
    ];
  }
};

// The app's helplines (suggestions.js), shown at the top of the Wayfarer's card: the app's tip for the
// Wayfarer says the numbers are "at the top of this page".
const HELPLINES = [
  { label: "Dept. of Mental Health hotline (free, 24 hrs)", tel: "1323" },
  { label: "Samaritans of Thailand", tel: "02-113-6789" }
];

// The app's words. sides: [label, first-named, second-named]; cast: [both first, first only, second
// only, neither]. Each character's star is drawn as `pattern` (shared/stars/patterns.js), which the
// keeper calls `thing` (new wording, owner review).
const CAST = {
  mental: {
    sides: [["Mood", "Feels good", "Feels low"], ["Pressure", "Little pressure", "A lot of pressure"]],
    cast: [
      { name: "Poet", line: "Calm, and able to notice the good things.", tip: "Notice what keeps you here, and protect it.", pattern: "quill", thing: "a quill" },
      { name: "Boatman", line: "Feeling good while rowing hard against the current.", tip: "Plan a quiet day before the current picks one for you.", pattern: "oar", thing: "an oar" },
      { name: "Fisher", line: "Nothing pressing, but the colour has faded a little.", tip: "Do one thing you used to enjoy, this week.", pattern: "rod", thing: "a fishing rod" },
      { name: "Wayfarer", line: "Carrying a lot right now. Someone is ready to listen.", tip: "The free, 24-hour number is at the top of this page.", pattern: "lantern", thing: "a lantern", helplines: HELPLINES }
    ],
    research: [
      "The WHO-5 Well-Being Index is one of the most widely used short checks of well-being (Topp et al., 2015).",
      "The ST-5 is the Thai Department of Mental Health's own five-question stress check."
    ]
  },
  finance: {
    sides: [["Earning", "Earns well", "Earns modestly"], ["Money", "Feels in control", "Feels stretched"]],
    cast: [
      { name: "Treasurer", line: "A good income, and a steady hand on it.", tip: "Give some of the surplus a job: a goal, or a gift.", pattern: "key", thing: "a key" },
      { name: "Merchant", line: "Good trade, but the till never quite feels settled.", tip: "If there is some left over, try an automatic transfer to savings on payday.", pattern: "cart", thing: "a covered cart" },
      { name: "Sage", line: "Knows what enough looks like, and lives by it.", tip: "A small emergency pot protects the calm you've built.", pattern: "scales", thing: "a pair of scales" },
      { name: "Vendor", line: "Building up, one stall at a time.", tip: "Track one week of spending; control grows before income does.", pattern: "stall", thing: "a market stall" }
    ],
    research: [
      "Savings and everyday money habits predict financial well-being more than income alone (US CFPB, Financial Well-Being in America, 2017).",
      "Thailand's sufficiency economy philosophy puts having enough, and being in control of it, ahead of having more."
    ]
  },
  // The six regions: the app's words; pattern and thing are new (2026-11-28, approved in round 22).
  physical: {
    sides: [["Moving", "Moves a lot", "Moves a little"], ["Sleep", "Rests well", "Runs on little rest"]],
    cast: [
      { name: "Guide", line: "Out on the trail every week, and home in time to rest.", tip: "Keep it going; change the route so it stays fun.", pattern: "compass", thing: "a compass" },
      { name: "Climber", line: "All energy, short nights.", tip: "Rest is part of training. Guard your 7 hours.", pattern: "iceaxe", thing: "an ice axe" },
      { name: "Herder", line: "Rests well, and takes the slow path.", tip: "A 10-minute walk after dinner is a first trail.", pattern: "crook", thing: "a shepherd's crook" },
      { name: "Pilgrim", line: "At the start of the path, with the whole mountain ahead.", tip: "Pick one thing: an earlier night or a short walk. Just one.", pattern: "mountain", thing: "a mountain" }
    ],
    research: [
      "WHO recommends 150 to 300 minutes of moderate activity a week for adults (WHO guidelines on physical activity, 2020).",
      "Adults need 7 or more hours of sleep a night (American Academy of Sleep Medicine and Sleep Research Society, 2015)."
    ]
  },
  relationships: {
    sides: [["Circle", "A wide circle", "A small circle"], ["Feeling lonely", "Seldom lonely", "Lonely at times"]],
    cast: [
      { name: "Elder", line: "Knows everyone, and is close to many.", tip: "Introduce two friends who would get along.", pattern: "tree", thing: "a shade tree" },
      { name: "Host", line: "Everyone comes to your party; fewer stay to talk.", tip: "Turn one group chat into a coffee for two.", pattern: "teapot", thing: "a teapot" },
      { name: "Hearthkeeper", line: "Few people, but warm ones.", tip: "One new face a month keeps the circle growing.", pattern: "flame", thing: "a flame" },
      { name: "Newcomer", line: "Still on the way to finding your people.", tip: "A class or club gives you the same faces every week.", pattern: "door", thing: "an open door" }
    ],
    research: [
      "Across 148 studies, people with stronger social ties were more likely to be alive when the study ended (Holt-Lunstad et al., PLOS Medicine, 2010).",
      "In the Harvard Study of Adult Development, satisfaction with relationships at 50 predicted health at 80 better than cholesterol did (Waldinger and Schulz, 2023)."
    ]
  },
  personalGoals: {
    sides: [["Finishing", "Gets things done", "Finishes less"], ["Growing", "Always learning", "Learning less right now"]],
    cast: [
      { name: "Artisan", line: "Learns, and delivers.", tip: "Teach someone; that's the next level.", pattern: "hammer", thing: "a hammer" },
      { name: "Blacksmith", line: "Reliable work, at the same anvil.", tip: "One new skill a season keeps the craft alive.", pattern: "anvil", thing: "an anvil" },
      { name: "Apprentice", line: "Full of new interests, many of them half-built.", tip: "Finish one small thing before starting the next.", pattern: "ladder", thing: "a ladder" },
      { name: "Tinkerer", line: "Ideas on the bench, waiting their turn.", tip: "Give one idea 20 minutes this week.", pattern: "gear", thing: "a gear" }
    ],
    research: [
      "Grit, keeping up interest and effort over years, went together with reaching long-term goals (Duckworth et al., 2007).",
      "Belief in your own ability to cope and learn is measured by the General Self-Efficacy Scale (Schwarzer and Jerusalem, 1995)."
    ]
  },
  socialContribution: {
    sides: [["Giving", "Gives money or time often", "Gives money or time now and then"], ["Helping people around you", "Helps often", "Helps now and then"]],
    cast: [
      { name: "Wayfinder", line: "Gives time, money and heart.", tip: "Bring a friend along; giving spreads.", pattern: "signpost", thing: "a signpost" },
      { name: "Almsgiver", line: "Shares money or time steadily.", tip: "Pick one cause you care about yourself.", pattern: "jar", thing: "a water jar" },
      { name: "Helper", line: "Wants to help; the time or money hasn't come yet.", tip: "An hour a month counts. Start there.", pattern: "bucket", thing: "a bucket" },
      { name: "Traveller", line: "On your own road for now.", tip: "A small kindness to a stranger is a first step.", pattern: "road", thing: "a winding road" }
    ],
    research: [
      "Spending money on others raised happiness more than spending it on yourself (Dunn, Aknin and Norton, Science, 2008).",
      "Volunteering was linked to lower mortality in older adults (Okun, Yeung and Brown, 2013)."
    ]
  },
  environment: {
    sides: [["Habits", "Many green habits", "Few green habits"], ["Plastic", "Little plastic", "A lot of plastic"]],
    cast: [
      { name: "Ranger", line: "Careful habits and a light footprint.", tip: "Share one habit; habits spread.", pattern: "leaf", thing: "a leaf" },
      { name: "Gardener", line: "Cares for nature, and still uses some plastic.", tip: "Keep a bottle and a bag by the door.", pattern: "can", thing: "a watering can" },
      { name: "Hermit", line: "A light footprint, without really trying.", tip: "Add one green habit on purpose.", pattern: "hut", thing: "a little hut" },
      { name: "Scout", line: "Just arriving at the edge of the woods.", tip: "Say no to the straw and the bag for one week.", pattern: "sapling", thing: "a sapling" }
    ],
    research: [
      "The General Ecological Behavior scale measures green living as everyday actions, not attitudes (Kaiser, 1998).",
      "One study of 2010 data estimated Thailand to be sixth in plastic waste reaching the sea (Jambeck et al., Science, 2015)."
    ]
  },
  humanityFuture: {
    sides: [["Share of income saved", "Saves 10% or more", "Saves less than 10%"], ["Skills", "Keeps learning", "Learning less right now"]],
    cast: [
      { name: "Captain", line: "Stocked, trained, and ready for any weather.", tip: "Help someone else build their safety net.", pattern: "wheel", thing: "a ship's wheel" },
      { name: "Farmer", line: "A full granary, and the skills you know.", tip: "One course a year keeps you ready for change.", pattern: "sheaf", thing: "a sheaf of rice" },
      { name: "Voyager", line: "Travels light, and adapts anywhere.", tip: "Set aside one month of expenses, then two.", pattern: "sailboat", thing: "a sailboat" },
      { name: "Stargazer", line: "Looking ahead, with the view just opening.", tip: "Start with one: a small savings pot, or a free online course.", pattern: "telescope", thing: "a telescope" }
    ],
    research: [
      "A widely used guideline is an emergency fund covering 3 to 6 months of expenses.",
      "In 2023, employers expected 44% of workers' core skills to change by 2027 (World Economic Forum, Future of Jobs Report, 2023)."
    ]
  }
};

export const DISCLAIMER = "The characters are made up for fun from your answers. The studies here are about the same topics; they did not invent the characters.";

// Your character for a chat from its answers, in English (the page translates), or null when a side
// has no answer behind it. { chat, index, name, line, tip, pattern, thing, helplines?, cast, sides, research }.
// from(chatId, itemId): another chat's saved answer (default: this device's saved chats).
const savedAnswer = (chatId, id) => savedChat(chatId)?.answers?.[id];
export function characterFromAnswers(chatId, answers, from = savedAnswer) {
  const read = SIDES[chatId], region = CAST[chatId];
  if (!read || !region || !answers) return null;
  const [first, second] = read(answers, from);
  if (first === null || second === null) return null;
  const index = (first ? 0 : 2) + (second ? 0 : 1);
  return {
    chat: chatId, index, ...region.cast[index],
    cast: region.cast.map((x) => x.name),
    sides: region.sides.map(([label, yes, no], i) => ({ label, value: (i === 0 ? first : second) ? yes : no })),
    research: region.research
  };
}

// Your character for a chat that reached its recap (saved on this device), or null.
export function characterForChat(chatId) {
  const saved = chatId ? savedChat(chatId) : null;
  return saved?.done ? characterFromAnswers(chatId, saved.answers) : null;
}

// Every string a character can show, for the pages' missing-Thai check.
export function allCharacterStrings() {
  return Object.values(CAST).flatMap((r) => [...r.sides.flat(), ...r.cast.flatMap((c) => [c.name, c.line, c.tip, c.thing]), ...r.research])
    .concat(HELPLINES.map((h) => h.label), DISCLAIMER);
}
