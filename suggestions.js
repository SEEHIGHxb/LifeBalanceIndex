// suggestions.js - Rule-based, profile-aware suggestion engine.
//
// Suggestions target the weakest components of each aspect (from aspects.js)
// and adapt their advice to the user's profile — region, employment, and
// relationship status — so a Bangkok office worker and an upcountry
// freelancer get different, actionable next steps. Pure module: no DOM,
// fully testable in node.

import { ASPECT_KEYS, getAspectDetail } from "./aspects.js";
import { goalTemplate } from "./goals.js";
import { GRADE_PRIORITY } from "./grades.js";
import { t } from "./i18n.js";

// Components at or above this are considered healthy — no suggestion needed.
const WEAK_COMPONENT_THRESHOLD = 70;

const isBangkok = p => p.region === "Bangkok";

// Rule table: aspect -> component key -> builder(profile) returning
// {title, text} — concrete habit advice graded against the weakest measured
// components.
const RULES = {
  finance: {
    // NO `savings` RULE, since v76. Rules are looked up by COMPONENT key below,
    // and round 14 moved saving out of the components list when it removed the
    // term that scored it — so a rule here could never fire, and one that reads
    // "15-20% of income maxes this component" would be advertising a component
    // that no longer exists. The app still nudges saving through the Savings
    // pledge in goals.js, which is a target the user sets rather than one the
    // score implies.
    income: (p) => ({
      title: "Raise your earning power",
      text: {
        "Freelancer": "Compare your rates with similar work, and pitch one new client this month.",
        "Business Owner": "Check what is left from each sale, and look for one regular cost you can cut.",
        "Student": "A paid internship or part-time role in your field raises income now and your starting salary later.",
        "Unemployed": "Focus applications on roles matching your strongest skill, and treat upskilling hours as your day job."
      }[p.employment] || "Certifications and a documented win file are the strongest levers for your next salary negotiation."
    }),
    cfpb: () => ({
      title: "Reduce money stress",
      text: "Write down what comes in and what goes out this month, so you can see what is left."
    })
  },
  physical: {
    activity: (p) => ({
      title: "Move more each week",
      text: isBangkok(p)
        ? "Get off the train one station early and walk the rest, or walk a loop of a park. Brisk walking counts."
        : "Brisk walks or cycling near home count. About 150 minutes a week of moderate movement is the WHO guideline."
    }),
    body: () => ({
      title: "Look at your BMI",
      text: "BMI comes from height and weight only. Read it beside how you eat and move day to day, and skip sudden changes."
    }),
    sleep: () => ({
      title: "Protect your sleep window",
      text: "Anchor a fixed wake time and go screens-off 30 minutes before bed — 7-9 hours is the target band."
    }),
    nutrition: () => ({
      title: "Vegetables and water each day",
      text: "Add one portion of vegetables to lunch, and keep a bottle of water near you. This part is full at 5 portions and 2.5 litres a day."
    })
  },
  mental: {
    who5: () => ({
      title: "Schedule something to look forward to",
      text: "Plan one small thing you enjoy this week, and note down how it felt."
    }),
    st5: () => ({
      title: "Downshift stress daily",
      text: "When you need a pause, try two short breaths in through the nose, then one long breath out. A few rounds are enough."
    })
  },
  relationships: {
    lsns: () => ({
      title: "Widen your circle",
      text: "Message one relative and one friend you haven't spoken to this month."
    }),
    ucla: () => ({
      title: "Counter loneliness with contact",
      text: "Is there a voice you would like to hear today? Give them a call."
    }),
    ras: () => ({
      title: "Invest in your relationship",
      text: "Find time this week to try something new together, phones away."
    })
  },
  personalGoals: {
    gse: () => ({
      title: "Stack small wins",
      text: "Each morning, pick one job you can finish that day, and see it through."
    }),
    grit: () => ({
      title: "Build a streak",
      text: "Choose one skill and practise it for 10 minutes a day."
    }),
    learning: () => ({
      title: "Block learning hours",
      text: "Put two or three learning slots a week on your calendar. Time counts up to 5 hours a week."
    })
  },
  socialContribution: {
    giving: () => ({
      title: "Give a little, regularly",
      text: "If you would like to give, choose an amount you are comfortable with. Small and regular counts too."
    }),
    volunteering: () => ({
      title: "Volunteer a few hours",
      text: "Pick a free morning for a temple, a shelter, or a community event. Time counts up to 4 hours a month."
    }),
    ptm: () => ({
      title: "Practice everyday prosociality",
      text: "This week, if someone looks like they need a hand, give directions or help carry something."
    })
  },
  environment: {
    plastic: (p) => ({
      title: "Cut single-use plastics",
      text: isBangkok(p)
        ? "Carry a water bottle and a cloth bag, and refill the bottle when you pass a refill point."
        : "Take a water bottle and a cloth bag along when you go out."
    }),
    geb: (p) => ({
      title: "Green your commute and home",
      text: isBangkok(p)
        ? "Take the train instead of the car twice this week, and keep the aircon at 25°C or higher."
        : "Walk or cycle when it is close, and keep the aircon at 25°C or higher."
    })
  },
  humanityFuture: {
    skills: () => ({
      title: "Upskill for the future",
      text: "Spend an hour a week on something you want to be good at. Time counts up to 4 hours a week."
    }),
    // NO `security` RULE. Removed in v67 after round 9. It read "Open an
    // SSF/RMF or index fund with any amount", which was product-specific
    // financial advice this app does not give — and it was worst for exactly
    // the people it reached. SSF and RMF are tax DEDUCTIONS, so below the
    // taxable threshold the benefit is zero while the lock-up is real: ten
    // years for SSF, age 55 for RMF. Verified Thai tax-filer participation is
    // ~70% in the top income quintile against 20-40% in Q1-Q4, so
    // non-ownership tracks income and job formality, not imprudence.
    // See docs/research/round-9-retirement-assets-in-finance.md.
    lfis: () => ({
      title: "Act with a longer horizon",
      text: "Mentor someone or support one cause aimed at future generations this month."
    })
  }
};

// Weakest-first suggestions for one aspect page.
export function getAspectSuggestions(state, aspectKey) {
  const detail = getAspectDetail(state, aspectKey);
  if (!detail) return [];
  return detail.components
    // An UNSCORED component cannot move any score, so advising action on one
    // is advice with no measurement behind it. Worse, `security` reads 0 for
    // every user without a pension, which made an informational field the
    // weakest component and therefore the FIRST suggestion for most people.
    // Filtering on the flag rather than deleting rules one at a time means a
    // future `scored: false` component cannot reintroduce this. (v67, round 9.)
    .filter(c => c.scored !== false)
    .filter(c => c.value < WEAK_COMPONENT_THRESHOLD)
    .sort((a, b) => a.value - b.value)
    .map(c => {
      const build = (RULES[aspectKey] || {})[c.key];
      if (!build) return null;
      const built = build(state.profile || {});
      return {
        aspect: aspectKey,
        aspectLabel: detail.label,
        componentKey: c.key,
        componentLabel: c.label,
        componentValue: c.value,
        ...built,
        title: t(built.title),
        text: t(built.text)
      };
    })
    .filter(Boolean);
}

// Cross-aspect shortlist for the dashboard: the single weakest suggestion
// per aspect, ranked weakest-first, capped at `limit`.
export function getTopSuggestions(state, limit = 3) {
  return ASPECT_KEYS
    .map(key => getAspectSuggestions(state, key)[0])
    .filter(Boolean)
    .sort((a, b) => a.componentValue - b.componentValue)
    .slice(0, limit);
}

// --- Grade-driven pledge ordering (Phase 4) ---
// The pledge catalog is a flat menu; this orders it so the pledges tagged to
// the user's WEAKEST-GRADED aspects come first. It joins two things the app
// already produces — each goals.js template carries an `aspect`, and grades.js
// scores each aspect A–F — through GRADE_PRIORITY (F needs the most attention,
// A the least). No new data: a D/F aspect simply surfaces its pledges ahead of
// a healthy one.

// An aspect with no grade yet (its baseline instruments are unanswered) is
// neither urgent nor bottom-of-list — treat it as typical. Among the aspects
// any template is tagged to, only personalGoals can be ungraded;
// finance/physical/environment/socialContribution always have a benchmark.
const UNGRADED_ATTENTION = GRADE_PRIORITY.C;

// How much attention the aspect behind a pledge template needs: F=5 … A=0,
// ungraded = typical. Higher sorts earlier. A templateId that names no
// template sorts last.
function pledgeAttention(templateId, grades) {
  const tmpl = goalTemplate(templateId);
  if (!tmpl) return -1;
  const g = (grades || {})[tmpl.aspect];
  return g ? (GRADE_PRIORITY[g.grade] ?? UNGRADED_ATTENTION) : UNGRADED_ATTENTION;
}

// True when a pledge targets an aspect graded D or F — the "needs support"
// band the catalog caption calls out.
export function isPriorityPledge(templateId, grades) {
  return pledgeAttention(templateId, grades) >= GRADE_PRIORITY.D;
}

// Order pledge template ids so the neediest aspects lead. Stable within equal
// attention (input order preserved), so with no grades — or all-equal grades —
// the original order is returned unchanged.
export function rankPledgesByGrade(templateIds, grades) {
  return [...templateIds]
    .map((id, i) => ({ id, i, attention: pledgeAttention(id, grades) }))
    .sort((a, b) => b.attention - a.attention || a.i - b.i)
    .map(entry => entry.id);
}

// --- Duty of care (finding #4) ---
// WHO-5 and ST-5 are validated clinical screeners. When either crosses its
// established concern cutoff we surface professional-support resources — this
// is a prompt to seek help, never a diagnosis, and it is deliberately NOT a
// "suggestion" (it must show regardless of which components are weakest).
//   WHO-5: raw <= 12 / 25 (<= 48/100) is the standard depression-screening
//          cutoff for further assessment.
//   ST-5 : raw >= 8 / 15 is the Thai DMH "high stress" band (8-9 high,
//          10-15 severe).
const WHO5_CONCERN_MAX = 12;
const ST5_CONCERN_MIN = 8;

// Returns a bilingual support notice when the baseline mental-health
// screeners indicate concern, otherwise null. Reads only baseline raw sums,
// which are refreshed by re-assessment, so the notice tracks the latest
// reading. Phone numbers are Thailand-specific constants (not translated).
export function getMentalHealthNotice(state) {
  const b = (state && state.baseline) || null;
  if (!b) return null;

  const lowWellbeing = Number.isFinite(b.who5) && b.who5 <= WHO5_CONCERN_MAX;
  const highStress = Number.isFinite(b.st5) && b.st5 >= ST5_CONCERN_MIN;
  if (!lowWellbeing && !highStress) return null;

  return {
    level: "concern",
    lowWellbeing,
    highStress,
    title: t("If things feel heavy right now, someone is ready to listen"),
    body: t("Your latest answers suggest this may be a hard time. This is a way to check in with yourself and cannot diagnose anything. If you would like to talk, these people can help."),
    resources: [
      { label: t("Dept. of Mental Health hotline (free, 24 hrs)"), tel: "1323" },
      { label: t("Samaritans of Thailand"), tel: "02-113-6789" },
      { label: t("Medical emergency"), tel: "1669" }
    ]
  };
}
