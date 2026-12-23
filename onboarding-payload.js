// onboarding-payload.js - the finished journey as submitOnboarding() takes it.
//
// Two ways lead here: the journey's own form (views/onboarding.js) and the
// keepers' chats in the places (places-submit.js). Both build the payload with
// this, so an answer means the same whichever way it was given.

import { savingsRateFrom } from "./scales.js";
import { INSTRUMENT_KEYS } from "./validation.js";

// Maps each validated numeric field (validation.js FIELD_CONSTRAINTS keys) to
// its onboarding input id — used for reading and coverage tracking. The inputs
// also carry data-field so validateScope range-checks them per screen.
//
// familySupport is deliberately absent since v80: it is entered on the
// Profile page, and its coverage flag stays false until someone does.
export const ONB_NUMERIC_IDS = {
  income: "onb-income", monthlySavings: "onb-savings",
  weeklyLearningHours: "onb-learning", weeklyVigorousDays: "onb-vig-days",
  weeklyVigorousMins: "onb-vig-mins", weeklyModerateDays: "onb-mod-days",
  weeklyModerateMins: "onb-mod-mins", weeklyWalkingDays: "onb-walk-days",
  weeklyWalkingMins: "onb-walk-mins", weight: "onb-weight", height: "onb-height",
  sleepHours: "onb-sleep", vegetablePortions: "onb-veg", waterLiters: "onb-water",
  singleUsePlastics: "onb-plastics", monthlyDonations: "onb-donations",
  volunteeringHours: "onb-volunteer"
};

// The name is not asked on the way in: the Overview asks it once there is
// something to put it on (views/dashboard.js nameLine).
// val(id): a control's value as text; answers(key): an instrument's values.
export function surveyDataFrom(val, answers) {
  const { monthlySavings, ...fields } = ONB_NUMERIC_IDS;
  return {
    age: val("onb-age"),
    // No birthday here on purpose. It is not asked during first-run: month
    // and day only matter once someone has used the app long enough for a
    // level-year to turn, and submitOnboarding leaves both null when the
    // keys are absent (sanitizeBirthday rejects non-integers). The Year
    // screen asks for it when it is still missing (yearreview.js:163) and
    // the Profile page carries it permanently (profile.js:193).
    gender: val("onb-gender"),
    region: val("onb-region"),
    employment: val("onb-employment"),
    relationshipStatus: val("onb-relationship"),
    ...Object.fromEntries(Object.entries(fields).map(([field, id]) => [field, val(id)])),
    // Asked in baht, stored as a rate — the user does no arithmetic and
    // the stored shape (and therefore the schema) does not move. The
    // amount itself is deliberately NOT stored: one savings number in the
    // state means an income edit cannot leave two of them disagreeing.
    savingsRate: savingsRateFrom(val(monthlySavings), val(fields.income)),
    ...Object.fromEntries(INSTRUMENT_KEYS.map((key) => [key, answers(key)]))
  };
}
