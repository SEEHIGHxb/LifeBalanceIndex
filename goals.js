// goals.js - Weekly pledge templates and grading (pure: no storage, no DOM).
//
// Since the weekly-review redesign, goals are QUANTITY pledges graded against
// the measured profile fields the weekly review writes ("average at least 2 L
// of water a day"), not counts of logged actions. Everything user-facing about
// a pledge (title, description, unit) derives from its template at render
// time — nothing user-authored is stored, which keeps the XSS surface at zero
// and every string translatable. XP is fixed per template so a self-set target
// cannot farm points.

import { metMinutes } from "./scoring.js";
import { shortId } from "./secure-context.js";

// field: the profile field graded, or an "@derived" metric computed below.
// cmp:   "gte" (reach at least the target) or "lte" (stay at or under it).
// def/min/max/step bound the user-set target in the pledge form.
// label: the target box's name. note/source: the published guideline behind the
// suggested target (a SOURCES key in benchmarks.js), shown as a numbered note.
// Only three pledges have one: water's 2 L is a convention (EFSA's figure is
// total water, food included; see criteria.js), and the other defaults rest
// on no guideline, so they get no note rather than an invented one.
export const GOAL_TEMPLATES = {
  water: {
    field: "waterLiters", cmp: "gte", unit: "L/day",
    def: 2, min: 0.5, max: 5, step: 0.1, aspect: "physical", xp: 25,
    title: "Water", label: "Litres a day",
    desc: "Average at least {target} L of water per day."
  },
  sleep: {
    field: "sleepHours", cmp: "gte", unit: "hours/night",
    def: 7, min: 5, max: 10, step: 0.5, nudge: 0.5, aspect: "physical", xp: 25,
    title: "Sleep", label: "Hours a night",
    desc: "Average at least {target} hours of sleep per night.",
    note: "The National Sleep Foundation recommends 7 to 9 hours a night for adults.",
    source: "nsfSleep"
  },
  // Default is 5, not 3: WHO recommends at least 400 g of fruit and vegetables
  // a day, and a WHO portion is 80 g. A default of 3 quietly set the bar below
  // the guideline the app cites elsewhere. The target stays user-set within
  // min/max — this only moves the prefill.
  veg: {
    field: "vegetablePortions", cmp: "gte", unit: "portions/day",
    def: 5, min: 1, max: 10, step: 0.5, aspect: "physical", xp: 25,
    title: "Vegetables", label: "Portions a day",
    desc: "Average at least {target} vegetable portions per day.",
    note: "WHO recommends at least 400 g of fruit and vegetables a day, about 5 portions.",
    source: "whoDiet"
  },
  exerciseDays: {
    field: "@exerciseDays", cmp: "gte", unit: "days/week",
    def: 3, min: 1, max: 7, step: 1, aspect: "physical", xp: 30,
    title: "Exercise days", label: "Days a week",
    desc: "Exercise (vigorous or moderate) on at least {target} days this week."
  },
  metMinutes: {
    field: "@metMinutes", cmp: "gte", unit: "MET-min/week",
    def: 600, min: 300, max: 3000, step: 50, aspect: "physical", xp: 40,
    title: "Activity volume", label: "MET-minutes a week",
    desc: "Reach at least {target} MET-minutes of activity this week.",
    note: "600 MET-minutes a week meets the WHO guideline for physical activity.",
    source: "whoActivity2020"
  },
  learning: {
    field: "weeklyLearningHours", cmp: "gte", unit: "hours/week",
    def: 3, min: 1, max: 40, step: 0.5, aspect: "personalGoals", xp: 25,
    title: "Learning", label: "Hours a week",
    desc: "Spend at least {target} hours on active learning this week."
  },
  plastics: {
    field: "singleUsePlastics", cmp: "lte", unit: "pieces/day",
    def: 2, min: 0, max: 10, step: 1, aspect: "environment", xp: 25,
    title: "Plastics", label: "Pieces a day",
    desc: "Keep single-use plastics to at most {target} pieces per day."
  },
  savings: {
    field: "savingsRate", cmp: "gte", unit: "% of income",
    def: 10, min: 1, max: 80, step: 1, aspect: "finance", xp: 25,
    title: "Savings", label: "% of income",
    desc: "Keep your savings rate at or above {target}% of income."
  },
  donations: {
    field: "monthlyDonations", cmp: "gte", unit: "THB/month",
    def: 100, min: 20, max: 100000, step: 10, aspect: "socialContribution", xp: 25,
    title: "Giving", label: "Baht a month",
    desc: "Donate at least {target} THB this month."
  },
  volunteering: {
    field: "volunteeringHours", cmp: "gte", unit: "hours/month",
    def: 2, min: 1, max: 60, step: 0.5, aspect: "socialContribution", xp: 30,
    title: "Volunteering", label: "Hours a month",
    desc: "Volunteer at least {target} hours this month."
  },
  // The four below have a mini app (#/week/<app>) that keeps the count, and are graded from that week (week.js), not
  // from the profile. Breathing, the jar and the table give points and light a star, but no score reads them (the owner, 2026-12-25).
  // Breathing is put away until it is easier to follow (the owner, 2026-12-30): `hidden` keeps its page, its goal and its
  // question at the closing out of sight; what was kept of it stays. Taking the word out brings all of it back.
  breathing: {
    field: "@breathing", cmp: "gte", unit: "days/week", app: "breathe", hidden: true,
    def: 4, min: 1, max: 7, step: 1, aspect: "mental", xp: 25,
    title: "Six slow breaths", label: "Days a week",
    desc: "Breathe slowly with Nim on at least {target} days this week."
  },
  moving: {
    field: "@moving", cmp: "gte", unit: "minutes/week", app: "walk",
    def: 150, min: 30, max: 600, step: 10, aspect: "physical", xp: 30,
    title: "Walk with Kao", label: "Minutes a week",
    desc: "Move for at least {target} minutes this week.",
    note: "WHO recommends at least 150 minutes of moderate activity a week.",
    source: "whoActivity2020"
  },
  jar: {
    field: "@jar", cmp: "gte", unit: "THB/week", app: "save",
    def: 500, min: 100, max: 10000, step: 100, aspect: "finance", xp: 25,
    title: "The savings jar", label: "Baht a week",
    desc: "Put at least {target} THB in the jar this week."
  },
  table: {
    field: "@table", cmp: "gte", unit: "bowls/week", app: "table",
    def: 5, min: 1, max: 9, step: 1, aspect: "relationships", xp: 25,
    title: "The long table", label: "Bowls a week",
    desc: "Set at least {target} bowls this week, one each time you spend time with someone."
  }
};

// Metrics graded from a combination of profile fields rather than one field, or from what the week's mini apps counted.
export const DERIVED_METRICS = {
  "@exerciseDays": p => Math.min(7, (parseInt(p.weeklyVigorousDays) || 0) + (parseInt(p.weeklyModerateDays) || 0)),
  "@metMinutes": p => Math.round(metMinutes(p)),
  "@breathing": (_, week) => week.breathing || 0,
  "@moving": (p, week) => week.moving ?? movedMinutes(p),
  "@jar": (_, week) => week.jar || 0,
  "@table": (_, week) => week.table || 0
};
const movedMinutes = p => ["Vigorous", "Moderate", "Walking"]
  .reduce((n, kind) => n + (Number(p[`weekly${kind}Days`]) || 0) * (Number(p[`weekly${kind}Mins`]) || 0), 0);

// Goals with no mini app: each is asked when the week is closed, so there are only so many. The mini apps' come on top.
export const PLEDGE_LIMIT = 6;

// The profile fields the weekly review form asks for and writes back. The
// slow-moving fields (income, weight/height, digital literacy, pension flag)
// deliberately stay onboarding/re-assessment concerns.
export const WEEKLY_REVIEW_FIELDS = [
  "weeklyVigorousDays", "weeklyVigorousMins",
  "weeklyModerateDays", "weeklyModerateMins",
  "weeklyWalkingDays", "weeklyWalkingMins",
  "sleepHours", "waterLiters", "vegetablePortions",
  "weeklyLearningHours", "singleUsePlastics", "savingsRate",
  "monthlyDonations", "volunteeringHours"
];

// Prototype-safe template lookup: a hostile templateId like "constructor"
// must resolve to null, not to something inherited from Object.prototype.
export function goalTemplate(templateId) {
  return typeof templateId === "string" && Object.hasOwn(GOAL_TEMPLATES, templateId)
    ? GOAL_TEMPLATES[templateId]
    : null;
}

export const isAppGoal = (templateId) => Boolean(goalTemplate(templateId)?.app);
export const isShown = (templateId) => { const tmpl = goalTemplate(templateId); return tmpl !== null && !tmpl.hidden; };

// The measured value a pledge template reads from the current profile, or from
// the week's own counts ({ breathing, moving, jar, table }), rounded to one decimal
// for display and grading alike.
export function pledgeMetricValue(templateId, profile, week = {}) {
  const tmpl = goalTemplate(templateId);
  if (!tmpl) return 0;
  const raw = tmpl.field.startsWith("@")
    ? DERIVED_METRICS[tmpl.field](profile, week)
    : parseFloat(profile[tmpl.field] || 0);
  return Math.round(raw * 10) / 10;
}

export function gradeGoal(goal, profile, week = {}) {
  const tmpl = goalTemplate(goal.templateId);
  if (!tmpl) return { value: 0, met: false };
  const value = pledgeMetricValue(goal.templateId, profile, week);
  const met = tmpl.cmp === "lte" ? value <= goal.target : value >= goal.target;
  return { value, met };
}

// Clamp a requested target into the template's bounds (one-decimal precision).
export function clampPledgeTarget(templateId, target) {
  const tmpl = goalTemplate(templateId);
  if (!tmpl) return null;
  const n = Number(target);
  const clamped = Number.isFinite(n) ? Math.max(tmpl.min, Math.min(tmpl.max, n)) : tmpl.def;
  return Math.round(clamped * 10) / 10;
}

// The same goal a fifth easier (-1) or harder (1), at least one step away and within its bounds: what closing the week
// offers for the next. Sleep moves by its own half hour: a fifth of a night is too much. "At most" goals turn the other way: more plastic is the easier one.
const SHIFT = 0.2;
export function shiftTarget(templateId, target, by) {
  const tmpl = goalTemplate(templateId);
  if (!tmpl) return null;
  const step = tmpl.nudge ?? Math.max(tmpl.step, Math.round((target * SHIFT) / tmpl.step) * tmpl.step);
  return clampPledgeTarget(templateId, target + step * by * (tmpl.cmp === "lte" ? -1 : 1));
}

export function createPledge(templateId, target) {
  if (!goalTemplate(templateId)) return null;
  return {
    id: shortId("goal"),
    templateId,
    target: clampPledgeTarget(templateId, target),
    streak: 0,
    lastResult: null
  };
}

// Starter pledges for a fresh onboarding. Fresh objects every call — pledges
// are mutated in place as results land.
export function createDefaultPledges() {
  return [
    createPledge("water", 2),
    createPledge("moving", 150),
    createPledge("sleep", 7)
  ];
}
