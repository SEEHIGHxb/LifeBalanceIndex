// aspects.js - Per-aspect detail: sub-score components and trend series.
//
// Components use the SAME normalizers from scoring.js that onboarding scoring
// uses (single source of truth, finding #13) but are computed from what the
// save actually stores (profile fields + baseline raw instrument sums), so
// they stay correct after re-loads. Components that need a survey baseline
// are omitted for saves made before it existed.
//
// EVERY component value here must be a CALL into scoring.js, never arithmetic
// written out again. The #13 dedup originally only caught formulas that already
// had a name; five rows were inline object-literal expressions, invisible to it,
// and two of those (giving, sleep) had silently drifted from the scorer by the
// time they were found. tests/aspect-parity.test.mjs now pins each row to its
// scoring.js counterpart, so a re-inlined formula fails the build.

import { getAllBenchmarks, incomeStandingScore } from "./benchmarks.js";
import { t, tp } from "./i18n.js";
import {
  clamp100,
  cfpbScore,
  who5Score,
  st5Resilience,
  lsnsScore,
  uclaLowLoneliness,
  rasScore,
  gseScore,
  citAccScore,
  gritScore,
  metMinutes,
  activityScore,
  bmiScore,
  sleepQualityScore,
  sleepDurationScore,
  sleepScore,
  nutritionScore,
  plasticScore,
  learningScore,
  futureStudyScore,
  savingsAmountFrom,
  donationVolumeFactor,
  volunteerFactor,
  DEEP_NORM,
  ptmMax
} from "./scoring.js";
import { DEEP_SECTIONS } from "./surveys.js";

export const ASPECT_KEYS = [
  "finance", "physical", "mental", "relationships",
  "personalGoals", "socialContribution", "environment", "humanityFuture"
];

export const ASPECT_META = {
  finance: { label: "Finance", blurb: "What you earn and how steady your money feels." },
  physical: { label: "Physical", blurb: "How you move, sleep, eat and drink, and your BMI." },
  mental: { label: "Mental", blurb: "How you have been feeling (WHO-5) and stress (ST-5)." },
  relationships: { label: "Relationships", blurb: "People you can turn to, loneliness, and how things are with a partner." },
  personalGoals: { label: "Personal Goals", blurb: "Getting things done, believing you can handle problems, and learning." },
  socialContribution: { label: "Social Contribution", blurb: "Giving, volunteering, and helping people around you." },
  environment: { label: "Environment", blurb: "Single-use plastic and everyday green habits." },
  humanityFuture: { label: "Humanity's Future", blurb: "Skills for later, thinking ahead, and looking after things." }
};

// --- CONFIDENCE (Phase 2a) ---
//
// Each component maps to the Phase-1 coverage keys it depends on: `fields`
// read profile.provided, `instruments` read baseline.answered. A component is
// "high" when every input was answered, "estimated" when none were (pure
// defaults), "partial" in between, and null when coverage was never captured
// (older saves) or the input isn't tracked. Aspect confidence is the same
// ratio over the union of its components' inputs — "answered / total".
export const COMPONENT_COVERAGE = {
  finance: {
    income: { fields: ["income"] },
    cfpb: { instruments: ["cfpb"] },
    // The user types an amount; savingsRate is derived from it (scoring.js
    // savingsRateFrom). Coverage has to follow the field they actually touch.
    savings: { fields: ["monthlySavings"] }
  },
  physical: {
    activity: { fields: ["weeklyVigorousDays", "weeklyVigorousMins", "weeklyModerateDays", "weeklyModerateMins", "weeklyWalkingDays", "weeklyWalkingMins"] },
    body: { fields: ["weight", "height"] },
    sleep: { fields: ["sleepHours"], instruments: ["jss"] },
    nutrition: { fields: ["vegetablePortions", "waterLiters"] }
  },
  mental: {
    who5: { instruments: ["who5"] },
    st5: { instruments: ["st5"] }
  },
  relationships: {
    lsns: { instruments: ["lsns"] },
    ucla: { instruments: ["ucla"] },
    ras: { instruments: ["ras"] }
  },
  personalGoals: {
    gse: { instruments: ["gse"] },
    accomplishment: { instruments: ["citacc"] },
    grit: { instruments: ["grit"] },
    learning: { fields: ["weeklyLearningHours"], instruments: ["citlearn"] }
  },
  socialContribution: {
    giving: { fields: ["monthlyDonations"] },
    volunteering: { fields: ["volunteeringHours"] },
    ptm: { instruments: ["ptm"] }
  },
  environment: {
    plastic: { fields: ["singleUsePlastics"] },
    geb: { instruments: ["geb"] }
  },
  humanityFuture: {
    skills: { fields: ["weeklyLearningHours"] },
    lfis: { instruments: ["lfis"] }
  }
};

// One input's coverage: true/false when known, null when the relevant map is
// absent (a save that never captured coverage → "unknown").
function inputAnswered(key, map) {
  if (!map || typeof map !== "object") return null;
  return map[key] === true;
}

function tierFrom(yes, total) {
  if (total === 0) return null;
  if (yes === total) return "high";
  if (yes === 0) return "estimated";
  return "partial";
}

// Known (non-null) coverage results for one component's inputs.
function componentCoverageResults(cov, provided, answered) {
  const results = [];
  for (const f of cov.fields || []) results.push(inputAnswered(f, provided));
  for (const i of cov.instruments || []) results.push(inputAnswered(i, answered));
  return results.filter(r => r !== null);
}

function componentConfidence(aspectKey, compKey, provided, answered) {
  const cov = (COMPONENT_COVERAGE[aspectKey] || {})[compKey];
  if (!cov) return null;
  const known = componentCoverageResults(cov, provided, answered);
  if (known.length === 0) return null;
  return tierFrom(known.filter(Boolean).length, known.length);
}

// Aspect-level tier: answered inputs / total inputs, deduped across components.
// RAS is skipped for single users (its component is never rendered for them).
export function getAspectConfidence(state, aspectKey) {
  const p = (state && state.profile) || {};
  const b = (state && state.baseline) || null;
  const provided = p.provided;
  const answered = b ? b.answered : null;
  const cov = COMPONENT_COVERAGE[aspectKey] || {};
  const seen = new Map(); // key -> answered? (dedupes inputs shared across components)
  for (const [compKey, entry] of Object.entries(cov)) {
    if (compKey === "ras" && p.relationshipStatus === "Single") continue;
    for (const f of entry.fields || []) {
      const r = inputAnswered(f, provided);
      if (r !== null) seen.set("f:" + f, r);
    }
    for (const i of entry.instruments || []) {
      const r = inputAnswered(i, answered);
      if (r !== null) seen.set("i:" + i, r);
    }
  }
  const yes = [...seen.values()].filter(Boolean).length;
  const result = { tier: tierFrom(yes, seen.size), answered: yes, total: seen.size };
  // A completed deep (long-form) section outranks every short-form tier: the
  // aspect has been measured with full validated instruments.
  if (isAspectDeepVerified(state, aspectKey)) {
    return { ...result, tier: "verified", verified: true };
  }
  return result;
}

// True once the user has completed this aspect's optional deep section.
export function isAspectDeepVerified(state, aspectKey) {
  return Boolean(state && state.baseline && state.baseline.deepDone && state.baseline.deepDone[aspectKey]);
}

// Extra component rows sourced from the deep (long-form) instruments, shown only
// once a deep section is completed. Each is flagged "verified" so the UI can
// mark it. Values are the deep instrument's normalized 0-100 sub-score.
function deepComponents(aspectKey, b, p) {
  const d = (b && b.deep) || null;
  if (!d) return [];
  const has = k => Number.isFinite(d[k]);
  const row = (key, label, value, detail) => ({ key, label, value: clamp100(value), detail, confidence: "verified" });
  switch (aspectKey) {
    case "finance":
      return has("cfpb10") ? [row("cfpb10", t("Feeling in control of money (CFPB-10)"), DEEP_NORM.cfpb10(d.cfpb10, p && p.age), tp("{n} of 40 from all ten questions, turned into a score with the CFPB's own table", { n: d.cfpb10 }))] : [];
    case "physical":
      return has("sedentary") ? [row("sedentary", t("Sitting time and sleep habits"), DEEP_NORM.sedentary(d.sedentary), tp("{n} of 12 from your answers", { n: d.sedentary }))] : [];
    case "mental":
      return has("pss10") ? [row("pss10", t("Low stress (PSS-10)"), DEEP_NORM.pss10(d.pss10), tp("Stress {n} of 40. A fuller bar means less stress", { n: d.pss10 }))] : [];
    case "relationships": {
      const rows = [];
      if (has("lsnsR")) rows.push(row("lsnsR", t("People you can turn to (LSNS-R)"), DEEP_NORM.lsnsR(d.lsnsR), tp("{n} of 60 from all twelve questions", { n: d.lsnsR })));
      if (has("ras7")) rows.push(row("ras7", t("Relationship quality (RAS-7)"), DEEP_NORM.ras7(d.ras7), tp("{n} of 35 from all seven questions", { n: d.ras7 })));
      return rows;
    }
    case "personalGoals": {
      const rows = [];
      if (has("gse10")) rows.push(row("gse10", t("Belief that you can handle problems (GSE-10)"), DEEP_NORM.gse10(d.gse10), tp("{n} of 40 from all ten questions", { n: d.gse10 })));
      if (has("grit12")) rows.push(row("grit12", t("Grit (12-item)"), DEEP_NORM.grit12(d.grit12), tp("{n} of 60 from all twelve questions", { n: d.grit12 })));
      if (has("rses")) rows.push(row("rses", t("Self-esteem (Rosenberg)"), DEEP_NORM.rses(d.rses), tp("{n} of 30 from all ten questions", { n: d.rses })));
      return rows;
    }
    case "socialContribution":
      return has("civicplus") ? [row("civicplus", t("Giving & civic habits"), DEEP_NORM.civicplus(d.civicplus), tp("{n} of 16 from your answers", { n: d.civicplus }))] : [];
    case "environment":
      return has("greenplus") ? [row("greenplus", t("Green habits (extended)"), DEEP_NORM.greenplus(d.greenplus), tp("{n} of 16 from your answers", { n: d.greenplus }))] : [];
    case "humanityFuture":
      return has("cfc12") ? [row("cfc12", t("Future orientation (CFC-12)"), DEEP_NORM.cfc12(d.cfc12), tp("{n} of 60 from all twelve questions", { n: d.cfc12 }))] : [];
    default:
      return [];
  }
}

function financeComponents(p, b, benchmark) {
  const items = [];
  if (benchmark) {
    items.push({ key: "income", label: t("Income"), value: clamp100(incomeStandingScore(p.income, p.region)), detail: t("On this app's own scale. Average pay is 50") });
  }
  if (b && Number.isFinite(b.cfpb)) {
    items.push({ key: "cfpb", label: t("Feeling in control of money (CFPB)"), value: clamp100(cfpbScore(b.cfpb, p.age)), detail: tp("{n} of 20, turned into a score with the CFPB's own table", { n: b.cfpb }) });
  }
  // Saving used to occupy a bar here. It moved to aspectFacts in v76, when
  // round 14 removed the term that scored it -- a bar that looks exactly like
  // the two above it and counts for nothing is the failure mode the grit row
  // documents, and unlike grit this one had no published divisor to rank
  // against either.
  return items;
}

function physicalComponents(p, b) {
  const met = metMinutes(p);
  const items = [
    { key: "activity", label: t("Activity"), value: clamp100(activityScore(met)), detail: tp("{met} MET-minutes a week. 600 is the guideline, and scores 40 here", { met: Math.round(met) }) }
  ];
  // Omit body composition entirely when weight/height are missing, rather than
  // reporting a made-up average that reads like a genuine measurement.
  const bmi = bmiScore(p);
  if (bmi !== null) {
    items.push({ key: "body", label: t("BMI"), value: clamp100(bmi), detail: t("From height and weight only. 18.5 to 22.9 is full") });
  }
  // Sleep, on the same terms as calculatePhysicalScore: an unreported duration
  // is omitted rather than floored at 50, so the label and the caption say
  // which halves were actually measured. Neither half measured = no row.
  const durationScore = sleepDurationScore(p);
  if (b && Number.isFinite(b.jss)) {
    const quality = sleepQualityScore(b.jss);
    if (durationScore === null) {
      items.push({ key: "sleep", label: t("Sleep quality"), value: clamp100(sleepScore(p, quality)), detail: tp("Sleep trouble {jss} of 20, where lower is better. Hours are not filled in", { jss: b.jss }) });
    } else {
      items.push({ key: "sleep", label: t("Sleep"), value: clamp100(sleepScore(p, quality)), detail: tp("{h} hours a night, and sleep trouble {jss} of 20, where lower is better", { h: p.sleepHours, jss: b.jss }) });
    }
  } else if (durationScore !== null) {
    items.push({ key: "sleep", label: t("Sleep duration"), value: clamp100(durationScore), detail: tp("{h} hours a night. Most adults need 7 to 9", { h: p.sleepHours }) });
  }
  items.push({ key: "nutrition", label: t("Vegetables and water"), value: clamp100(nutritionScore(p)), detail: tp("{veg} portions of vegetables and {water} litres of water a day", { veg: p.vegetablePortions || 0, water: p.waterLiters || 0 }) });
  return items;
}

function mentalComponents(b) {
  if (!b) return [];
  const items = [];
  if (Number.isFinite(b.who5)) {
    items.push({ key: "who5", label: t("Well-being (WHO-5)"), value: clamp100(who5Score(b.who5)), detail: tp("{n} of 25. 12 or lower is a sign to look closer", { n: b.who5 }) });
  }
  if (Number.isFinite(b.st5)) {
    items.push({ key: "st5", label: t("Low stress (ST-5)"), value: clamp100(st5Resilience(b.st5)), detail: tp("Stress {n} of 15. A fuller bar means less stress", { n: b.st5 }) });
  }
  return items;
}

function relationshipsComponents(p, b) {
  if (!b) return [];
  const items = [];
  if (Number.isFinite(b.lsns)) {
    items.push({ key: "lsns", label: t("People you can turn to (LSNS-6)"), value: clamp100(lsnsScore(b.lsns)), detail: tp("{n} of 30. Under 12 can mean few people to turn to", { n: b.lsns }) });
  }
  if (Number.isFinite(b.ucla)) {
    items.push({ key: "ucla", label: t("Low loneliness (UCLA-3)"), value: clamp100(uclaLowLoneliness(b.ucla)), detail: tp("Loneliness {n} of 9. A fuller bar means less lonely", { n: b.ucla }) });
  }
  if (p.relationshipStatus !== "Single" && Number.isFinite(b.ras) && b.ras !== null) {
    items.push({ key: "ras", label: t("Romantic satisfaction (RAS)"), value: clamp100(rasScore(b.ras)), detail: tp("{n} of 15 from your answers", { n: b.ras }) });
  }
  return items;
}

function personalGoalsComponents(p, b) {
  const items = [];
  if (b && Number.isFinite(b.gse)) {
    items.push({ key: "gse", label: t("Self-efficacy (GSE)"), value: clamp100(gseScore(b.gse)), detail: tp("{n} of 24 from your answers", { n: b.gse }) });
  }
  // Goal progress, the only term that measures the thing the aspect is named
  // after (v72). Scored, but never ranked -- see the citacc note in surveys.js.
  if (b && Number.isFinite(b.citacc)) {
    items.push({ key: "accomplishment", label: t("Goal progress"), value: clamp100(citAccScore(b.citacc)), detail: tp("{n} of 15 on the CIT's questions about getting things done", { n: b.citacc }) });
  }
  // Shown but NOT scored since v64. The bar deliberately stays: grit is worth
  // knowing about yourself, it just isn't a life domain (see
  // personalGoalsComposite). The detail line says so, because a bar that looks
  // exactly like the scored ones and quietly counts for nothing would be worse
  // than removing it outright.
  if (b && Number.isFinite(b.grit)) {
    items.push({ key: "grit", scored: false, label: t("Grit (perseverance)"), value: clamp100(gritScore(b.grit)), detail: tp("Shown, not scored. {g} of 5 from four questions about keeping at things", { g: (b.grit / 4).toFixed(1) }) });
  }
  // v73: the second half of this bar is the CIT Learning subscale. A baseline
  // written before v73 has no sum, and the bar then reads the retired
  // digital-literacy slider exactly as it did before — same detail line, so an
  // old save is never described in terms of a question it was not asked.
  if (b && Number.isFinite(b.citlearn)) {
    items.push({ key: "learning", label: t("Active learning"), value: clamp100(learningScore(p, b.citlearn)), detail: tp("{h} hours a week, and {n} of 15 on three questions about learning (CIT)", { h: p.weeklyLearningHours || 0, n: b.citlearn }) });
  } else {
    const digital = Math.max(0, Math.min(100, parseFloat(p.digitalLiteracy || 0)));
    items.push({ key: "learning", label: t("Active learning"), value: clamp100(learningScore(p)), detail: tp("{h} hours a week, and digital skills {d} of 100", { h: p.weeklyLearningHours || 0, d: digital }) });
  }
  return items;
}

function socialContributionComponents(p, b) {
  const don = parseFloat(p.monthlyDonations || 0);
  const items = [
    // Both caps are named, because the score honours both: 500 THB/mo is the
    // flat one, 2% of income the proportional one, whichever comes first.
    { key: "giving", label: t("Giving"), value: clamp100(donationVolumeFactor(p)), detail: tp("{thb} THB a month. Full at 500 THB, or 2% of income", { thb: Math.round(don).toLocaleString() }) },
    { key: "volunteering", label: t("Volunteering"), value: clamp100(volunteerFactor(p)), detail: tp("{h} hours a month. Full at 4 hours", { h: p.volunteeringHours || 0 }) }
  ];
  if (b && Number.isFinite(b.ptm)) {
    // Five items before v177, six since: the same rule as lfis below.
    const max = ptmMax(b.ptmItems);
    items.push({ key: "ptm", label: t("Prosocial habits (PTM)"), value: clamp100((b.ptm / max) * 100), detail: tp("{n} of {max} from your answers", { n: b.ptm, max }) });
  }
  return items;
}

function environmentComponents(p, b) {
  const items = [
    { key: "plastic", label: t("Plastic reduction"), value: clamp100(plasticScore(p)), detail: tp("{n} pieces of single-use plastic a day (one Thai survey found about 3)", { n: p.singleUsePlastics || 0 }) }
  ];
  if (b && Number.isFinite(b.geb)) {
    items.push({ key: "geb", label: t("Green habits (GEB)"), value: clamp100((b.geb / 24) * 100), detail: tp("{n} of 24 from your answers", { n: b.geb }) });
  }
  return items;
}

function humanityFutureComponents(p, b) {
  // NOTE: `weeklyLearningHours` intentionally feeds both this "Future skills"
  // component and Personal Growth's "Active learning" — learning time is
  // genuinely evidence for both future-proofing and personal development. The
  // reuse is surfaced to the user in the detail line below so it is not silent.
  const items = [
    { key: "skills", label: t("Future skills"), value: clamp100(futureStudyScore(p)), detail: tp("{h} hours a week, the same learning hours as in Personal Goals", { h: p.weeklyLearningHours || 0 }) },
    // NO "security" COMPONENT. v64 stopped scoring it, round 9 (v67) confirmed
    // it should never be scored, and v68 stopped asking the question — so
    // displaying a row that reads 0 for everyone who was never asked is worse
    // than displaying nothing. `profile.longTermInvestments` still exists and
    // is still settable by the Midori connector, whose FACT_SPECS contract
    // publishes `hasLongTermInvestments`; it is now a stored fact with no UI
    // and no score. The Midori FACT `liquidSavings` is unconsumed too.
    // See docs/research/round-9-retirement-assets-in-finance.md.
  ];
  if (b && Number.isFinite(b.lfis)) {
    // 4 points per item, and the item count changed from 5 to 6 in v65. A save
    // from before that carries no `lfisItems` and is on the 0-20 scale, so the
    // fallback is 5 and deliberately NOT the current instrument length —
    // reading the live length here would silently restate every old baseline
    // as a fifth lower than it was measured.
    const lfisMax = (b.lfisItems || 5) * 4;
    items.push({ key: "lfis", label: t("Future orientation (LFIS)"), value: clamp100((b.lfis / lfisMax) * 100), detail: tp("{n} of {max} from your answers", { n: b.lfis, max: lfisMax }) });
  }
  return items;
}

// --- FACTS: MEASURED, NOT SCORED (v70) ---
//
// A second, separate list from `components`, and separate on purpose. Every
// component carries a 0-100 value and renders as a bar; a fact carries a
// FORMATTED STRING and renders as a line. Grit is the precedent for showing an
// unscored number, but grit had a published normalizer and so could honestly
// occupy a bar with `scored: false` on it. A fact has no normalizer, so giving
// it a bar would mean inventing a divisor. A fact with no bar cannot silently
// acquire a weight.
function aspectFacts(aspectKey, p) {
  if (aspectKey === "socialContribution") return socialContributionFacts(p);
  if (aspectKey !== "finance") return [];
  const facts = [];

  // Saving, reported since v76. Both figures the user can check: the baht they
  // entered and the share of income it works out to. No bar and no target,
  // because round 14 found the 20% the old bar divided by was a trade-paperback
  // budgeting rule rather than a published threshold. Omitted rather than shown
  // as 0% when there is no income to divide by.
  const rate = parseFloat(p.savingsRate || 0);
  if (rate > 0 && parseFloat(p.income || 0) > 0) {
    facts.push({
      key: "savings",
      label: t("Monthly saving"),
      display: tp("{thb} THB/mo", {
        thb: savingsAmountFrom(p.savingsRate, p.income).toLocaleString()
      }),
      detail: tp("{rate}% of your income. Shown, not scored: the CFPB questions already ask about money left at the end of the month.", {
        rate: Math.round(rate * 10) / 10
      })
    });
  }

  return facts;
}

// --- FAMILY SUPPORT: MEASURED, DELIBERATELY NOT RANKED (v78) ---
//
// Until v78 this app asked for "committed monthly outflow — rent, loan
// repayments, family support, bills", and money sent to parents entered the
// model in exactly one place: as a bill in the finance section. Meanwhile
// Social Contribution scored donations to charity and volunteering hours. So
// for a reader practising กตัญญู, the single largest transfer they make to
// another household counted as an obligation in the finance section and as
// nothing at all in the section about giving.
//
// It is now asked for on its own and reported HERE, on the aspect where giving
// lives. It is deliberately NOT added to the socialContribution SCORE, and the
// reason is the same one that unranked Environment in v77 rather than the one
// that would be convenient: the published giving indices this aspect is
// benchmarked against — the participation rates behind
// socialContributionBenchmark — measure donations to organisations and formal
// volunteering. None of them counts intra-family transfers. Folding family
// support into a score built on those rates would move a reader up a ranking
// whose population was never asked the question, which is the precise error
// this app spends most of its comments avoiding.
//
// So: shown, named as giving, and not ranked. A fact, not a component — no
// bar, no weight, no percentile. If a published Thai distribution of family
// remittances is ever found, this becomes a scoring question and gets its own
// round; it is not one today.
function socialContributionFacts(p) {
  const family = Math.round(parseFloat(p.familySupport || 0));
  if (!(family > 0)) return [];
  return [{
    key: "familySupport",
    label: t("Family support"),
    display: tp("{thb} THB/mo", { thb: family.toLocaleString() }),
    detail: t("Money you send to your family. Shown, not scored: this part is about people outside the family. It still counts as giving.")
  }];
}

// Full detail bundle for one aspect page.
export function getAspectDetail(state, aspectKey) {
  if (!ASPECT_KEYS.includes(aspectKey)) return null;
  const p = state.profile || {};
  const b = state.baseline || null;
  const provided = p.provided;
  const answered = b ? b.answered : null;
  const benchmark = getAllBenchmarks(state)[aspectKey];

  const componentsByAspect = {
    finance: () => financeComponents(p, b, benchmark),
    physical: () => physicalComponents(p, b),
    mental: () => mentalComponents(b),
    relationships: () => relationshipsComponents(p, b),
    personalGoals: () => personalGoalsComponents(p, b),
    socialContribution: () => socialContributionComponents(p, b),
    environment: () => environmentComponents(p, b),
    humanityFuture: () => humanityFutureComponents(p, b)
  };

  // Annotate each component with its confidence tier (new object, no mutation).
  const shortComponents = componentsByAspect[aspectKey]().map(c => ({
    ...c,
    confidence: componentConfidence(aspectKey, c.key, provided, answered)
  }));
  // Deep (long-form) rows already carry their own "verified" confidence.
  const components = [...shortComponents, ...deepComponents(aspectKey, b, p)];

  // Response-quality flags (G3): instruments whose answers straight-lined at
  // submit — short-form flags from onboarding plus this aspect's deep section.
  const flaggedInstruments = [];
  if (b && b.flagged) {
    for (const entry of Object.values(COMPONENT_COVERAGE[aspectKey] || {})) {
      for (const i of entry.instruments || []) {
        if (b.flagged[i]) flaggedInstruments.push(i);
      }
    }
  }
  if (b && b.deepFlagged) {
    const section = DEEP_SECTIONS.find(s => s.aspect === aspectKey);
    for (const { key } of (section ? section.instruments : [])) {
      if (b.deepFlagged[key]) flaggedInstruments.push(key);
    }
  }

  return {
    key: aspectKey,
    label: t(ASPECT_META[aspectKey].label),
    blurb: t(ASPECT_META[aspectKey].blurb),
    score: (state.aspects || {})[aspectKey] ?? 0,
    benchmark,
    confidence: getAspectConfidence(state, aspectKey),
    components,
    facts: aspectFacts(aspectKey, p),
    flaggedInstruments,
    trend: (state.snapshots || []).map(s => ({
      date: s.date,
      value: clamp100((s.aspects || {})[aspectKey] ?? 0)
    }))
  };
}
