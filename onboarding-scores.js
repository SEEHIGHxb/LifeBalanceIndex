// onboarding-scores.js - what the journey's answers come to: the profile's fields, each questionnaire's total and the
// eight scores. state.js uses it when the journey is finished and when one answer of it is corrected later.
// Pure: every function returns something new and leaves what it was given alone.

import {
  rawSum, calculateFinanceScore, calculatePhysicalScore, calculateMentalScore,
  calculateRelationshipsScore, calculatePersonalGoalsScore,
  calculateSocialContributionScore, calculateEnvironmentScore, calculateHumanityFutureScore
} from "./scoring.js";
import { INSTRUMENTS } from "./surveys.js";
import { isStraightLined } from "./validation.js";

export function profileFrom(surveyData) {
  const sleep = parseFloat(surveyData.sleepHours);
  return {
    age: Math.max(15, Math.min(100, parseInt(surveyData.age || 25))),
    gender: ["male", "female"].includes(surveyData.gender) ? surveyData.gender : "unspecified",
    region: surveyData.region,
    employment: surveyData.employment,
    relationshipStatus: surveyData.relationshipStatus,
    income: parseFloat(surveyData.income || 0),
    savingsRate: parseFloat(surveyData.savingsRate || 0),
    familySupport: parseFloat(surveyData.familySupport || 0),
    digitalLiteracy: parseFloat(surveyData.digitalLiteracy || 50),
    weeklyLearningHours: parseFloat(surveyData.weeklyLearningHours || 0),
    weeklyVigorousDays: parseInt(surveyData.weeklyVigorousDays || 0),
    weeklyVigorousMins: parseInt(surveyData.weeklyVigorousMins || 0),
    weeklyModerateDays: parseInt(surveyData.weeklyModerateDays || 0),
    weeklyModerateMins: parseInt(surveyData.weeklyModerateMins || 0),
    weeklyWalkingDays: parseInt(surveyData.weeklyWalkingDays || 0),
    weeklyWalkingMins: parseInt(surveyData.weeklyWalkingMins || 0),
    weight: parseFloat(surveyData.weight || 60),
    height: parseFloat(surveyData.height || 170),
    // 0 hours is an answer (v189); only a blank falls back to 7.
    sleepHours: Number.isFinite(sleep) ? sleep : 7,
    vegetablePortions: parseFloat(surveyData.vegetablePortions || 0),
    waterLiters: parseFloat(surveyData.waterLiters || 0),
    singleUsePlastics: parseInt(surveyData.singleUsePlastics || 0),
    monthlyDonations: parseFloat(surveyData.monthlyDonations || 0),
    volunteeringHours: parseFloat(surveyData.volunteeringHours || 0)
  };
}

// Raw instrument sums, for the benchmark percentiles and the monthly re-assessments.
export function sumsFrom(surveyData, relationshipStatus) {
  return {
    cfpb: rawSum(surveyData.cfpb),
    jss: rawSum(surveyData.jss),
    st5: rawSum(surveyData.st5),
    who5: rawSum(surveyData.who5),
    lsns: rawSum(surveyData.lsns),
    ucla: rawSum(surveyData.ucla),
    ras: relationshipStatus === "Single" ? null : rawSum(surveyData.ras),
    gse: rawSum(surveyData.gse),
    citacc: rawSum(surveyData.citacc),
    citlearn: rawSum(surveyData.citlearn),
    // Asked on the way in until v204. A save that has it keeps it; a new one has none, never a zero.
    ...(surveyData.grit && { grit: rawSum(surveyData.grit) }),
    ptm: rawSum(surveyData.ptm),
    geb: rawSum(surveyData.geb),
    lfis: rawSum(surveyData.lfis),
    // The ONLY instrument whose length has ever changed (5 -> 6 in v65, when
    // the maintaining item was added). Its sum therefore has two possible
    // scales, 0-20 and 0-24, and a bare number cannot say which. Recording
    // the count keeps every reader honest, and keeps a Phase 4 re-assessment
    // from comparing a 0-24 sum against a 0-20 baseline. Absent on older
    // saves, where every reader correctly reads it as 5.
    lfisItems: (surveyData.lfis || []).length,
    // Same reason, since v177: PTM went from 5 to 6 items (0-20 to 0-24).
    ptmItems: (surveyData.ptm || []).length
  };
}

export function scoresFrom(p, surveyData) {
  return {
    finance: calculateFinanceScore(p, surveyData.cfpb),
    physical: calculatePhysicalScore(p, surveyData.jss),
    mental: calculateMentalScore(p, surveyData.st5, surveyData.who5),
    relationships: calculateRelationshipsScore(p, surveyData.lsns, surveyData.ucla, surveyData.ras),
    personalGoals: calculatePersonalGoalsScore(p, surveyData.gse, surveyData.citacc, surveyData.citlearn),
    socialContribution: calculateSocialContributionScore(p, surveyData.ptm),
    environment: calculateEnvironmentScore(p, surveyData.geb),
    humanityFuture: calculateHumanityFutureScore(p, surveyData.lfis)
  };
}

// The questionnaires that were answered, but with the same place in the list every time despite mixed wording.
export const carelessIn = (surveyData, keys) => keys.filter((key) => isStraightLined(INSTRUMENTS[key], surveyData[key]));
