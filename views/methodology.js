// views/methodology.js - the "How scores are measured" page (#/methodology).
//
// One place a user (or a reviewer) can read WHAT each aspect score is built
// from, WHERE each instrument comes from, HOW the composite weights are set,
// and what the known limitations are — without reading source code. The
// citation labels stay in English on purpose (they are literature citations,
// same rule as benchmarks.js); everything else is translated.

import { t, tp } from "../i18n.js";
import { escapeHtml } from "./helpers.js";
import { foldRow, label, topMarkup, textSection, renderStagePage } from "./stage-page.js";

// Instrument provenance. `cite` labels are canonical English citations.
const CITES = {
  cfpb: { label: "CFPB (2015), Measuring financial well-being: A guide to using the CFPB Financial Well-Being Scale", url: "https://www.consumerfinance.gov/data-research/research-reports/financial-well-being-scale/" },
  ipaq: { label: "IPAQ short form — MET-minute scoring protocol", url: "https://sites.google.com/view/ipaq" },
  jss: { label: "Jenkins et al. (1988), A scale for the estimation of sleep problems in clinical research", url: "https://pubmed.ncbi.nlm.nih.gov/3193141/" },
  who5: { label: "WHO-5 Well-Being Index (Psychiatric Research Unit, Region H, Denmark)", url: "https://www.corc.uk.net/outcome-experience-measures/the-world-health-organisation-five-well-being-index-who-5/" },
  st5: { label: "Srithanya Stress Test ST-5, Thai Dept. of Mental Health", url: "https://he01.tci-thaijo.org/index.php/jmht/article/view/1296" },
  pss: { label: "Cohen et al. (1983), Perceived Stress Scale (PSS-10)", url: "https://pubmed.ncbi.nlm.nih.gov/6668417/" },
  lsns: { label: "Lubben et al. (2006), LSNS-6 / LSNS-R social network scales", url: "https://pubmed.ncbi.nlm.nih.gov/16921004/" },
  ucla: { label: "Hughes et al. (2004), UCLA 3-item Loneliness Scale", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2394670/" },
  ras: { label: "Hendrick (1988), Relationship Assessment Scale", url: "https://doi.org/10.2307/352430" },
  gse: { label: "Schwarzer & Jerusalem (1995), General Self-Efficacy Scale", url: "https://userpage.fu-berlin.de/~health/faq_gse.pdf" },
  citacc: { label: "Su, Tay & Diener (2014), Comprehensive Inventory of Thriving — Accomplishment subscale", url: "https://doi.org/10.1111/aphw.12027" },
  citlearn: { label: "Su, Tay & Diener (2014), Comprehensive Inventory of Thriving — Learning subscale", url: "https://doi.org/10.1111/aphw.12027" },
  grit: { label: "Duckworth & Quinn (2009), Short Grit Scale (Grit-S)", url: "https://pubmed.ncbi.nlm.nih.gov/19205937/" },
  rses: { label: "Rosenberg (1965), Rosenberg Self-Esteem Scale", url: "https://socy.umd.edu/about-us/using-rosenberg-self-esteem-scale" },
  cfc: { label: "Strathman et al. (1994), Consideration of Future Consequences scale", url: "https://doi.org/10.1037/0022-3514.66.4.742" }
};

function citeLinks(keys) {
  return keys.map(k => `<a href="${CITES[k].url}" target="_blank" rel="noopener noreferrer">${escapeHtml(CITES[k].label)}</a>`).join(" ");
}

// Average absolute score shift per re-assessed aspect across the check-in
// history — a plain-language test-retest stability readout.
export function scoreStability(state) {
  const checkins = (state && state.checkins) || [];
  const shifts = checkins.flatMap(c => Object.values(c.shifts || {}));
  if (shifts.length === 0) return null;
  const avg = shifts.reduce((sum, v) => sum + Math.abs(v), 0) / shifts.length;
  return { count: checkins.length, avg: Math.round(avg * 10) / 10 };
}

// WHERE EACH COMPARISON COMES FROM.
//
// A percentile is only as honest as the sample behind it, and a 2026-07
// literature sweep established that no representative Thai general-adult norm
// is published for ANY of the questionnaires this app uses. Rather than bury
// that, the page states each aspect's reference sample outright — including the
// one aspect where the sample is so wrong that no rank is printed at all.
//
// `rank` is the promise the app makes about that row:
//   "ranked" - a percentile against a named published distribution
//   "band"   - placement against published participation rates, not a curve
//   "none"   - measured, but deliberately not ranked
// `sample` stays in English: it names a published dataset, the same rule the
// CITES labels above follow. `where` and `rank` are keys into the label maps
// below rather than raw strings, so every translatable string in this table is
// a LITERAL t() call the i18n coverage test can see — a t(variable) would be
// invisible to it and would silently ship untranslated.
// Exported for the copy-vs-code guard in tests/methodology.test.mjs: a row
// claiming a rank the benchmark no longer produces is exactly the defect v77
// shipped twice (this table, and the two-stage paragraph below).
export const COMPARISON_SAMPLES = [
  { aspect: "Finance", sample: "Thai worker wages (Labour Force Survey via Bank of Thailand)", where: "thWorking", rank: "ranked" },
  { aspect: "Physical", sample: "Thai adults meeting the WHO activity guideline; Thai NHES for BMI", where: "thAdults", rank: "ranked" },
  // The one row read straight out of a published percentile table rather than
  // approximated from a mean/SD — and the one stratified by the user's own age.
  { aspect: "Mental", sample: "WHO-5 community norms, representative German sample (Kliem et al. 2025, Table 2 — cumulative percentiles by age band)", where: "deAdultsAge", rank: "table" },
  // Two references in one row on purpose: the norms that CANNOT be ranked
  // against, and the all-ages survey that supports a band placement but still
  // no rank.
  { aspect: "Relationships", sample: "UCLA-3: US Health and Retirement Study, ages 57-85. LSNS-6: European over-65s. Band placement only: Community and Engagement Survey 2025/26 (DCMS), England, adults 16+, base 160,813 — Tables C4 and C5.", where: "wrongAgePlusEngland", rank: "noneBanded" },
  { aspect: "Personal Goals", sample: "General Self-Efficacy Scale, 25-country pooled norms (N=19,120)", where: "multi", rank: "ranked" },
  { aspect: "Social Contribution", sample: "CAF World Giving Index — Thai donating and volunteering rates", where: "thAdults", rank: "none" },
  // v77: was `band` on the ~3/day Thai plastic average. `band` means "placed
  // AND ranked inside the band" (see RANK_LABELS), and that second half rested
  // on a 2-99 ladder derived from that single average with no per-person
  // distribution behind it. The placement is real and stays; the rank is gone.
  { aspect: "Environment", sample: "Thai single-use plastic use per person per day — placement only, no published distribution", where: "thAdults", rank: "noneBanded" },
  // v64: was `band` on Thai retirement-savings coverage. That statistic is real
  // but it measures financial security, and banding this aspect on it ranked
  // income rather than contribution. No Thai norm for purpose or generativity
  // is published, so there is nothing to re-band on and the rank is gone.
  { aspect: "Humanity's Future", sample: "No published Thai norm for purpose, legacy or generativity", where: "noThaiNorm", rank: "none" }
];

const RANK_LABELS = () => ({
  ranked: t("Ranked"),
  table: t("Ranked from a published table"),
  none: t("Not ranked"),
  // Distinct from `band`: those aspects place you in a band AND rank you inside
  // it. This one places you and stops.
  noneBanded: t("Not ranked — band placement only")
});

const WHERE_LABELS = () => ({
  thWorking: t("Thailand · employees"),
  thAdults: t("Thailand · adults"),
  thWorkers: t("Thailand · workers"),
  deAdults: t("Germany · adults"),
  deAdultsAge: t("Germany · adults, by age band"),
  multi: t("25 countries · ages 12 to 94"),
  wrongAgePlusEngland: t("Norms: wrong age band. Band placement: England · adults 16+"),
  noThaiNorm: t("None published — measured, not ranked")
});

// GUIDELINE CHECKS — the criterion-referenced table.
//
// Same rules as COMPARISON_SAMPLES above: `source` names a published document
// and stays in English, while every translatable cell is a LITERAL t() call so
// tests/i18n-coverage.test.mjs can see it. Built as a function (not a const)
// because t() must run at render time, after the language is known.
//
// The thresholds here MUST match the constants in criteria.js. They are
// restated rather than imported because this table also documents the
// exclusions and the "not measured" cases, which are prose, not constants —
// tests/criteria.test.mjs pins the numeric side.
const CRITERION_ROWS = () => [
  { aspect: t("Physical"), check: t("Aerobic activity"), rule: t("150 min moderate or 75 min vigorous per week, or an equivalent mix"), source: "WHO Guidelines on physical activity and sedentary behaviour, 2020" },
  { aspect: t("Physical"), check: t("Muscle strengthening"), rule: t("2 or more days per week"), source: "WHO Guidelines on physical activity and sedentary behaviour, 2020" },
  { aspect: t("Physical"), check: t("Body mass index"), rule: t("From 18.5 to under 23.0, the healthy range for Asian adults"), source: "WHO Western Pacific / Asia-Pacific BMI classification" },
  { aspect: t("Physical"), check: t("Sleep duration"), rule: t("7-9 hours a night, 7-8 from age 65, or 8-10 under 18"), source: "National Sleep Foundation (Hirshkowitz et al. 2015, Sleep Health)" },
  { aspect: t("Physical"), check: t("Fruit and vegetables"), rule: t("400 g a day, about 5 portions"), source: "WHO healthy diet fact sheet" },
  { aspect: t("Mental"), check: t("Well-being screening"), rule: t("Above 50 of 100 on the WHO-5. At 50 or lower, a fuller check is advised"), source: "Topp et al. 2015, Psychother Psychosom 84(3):167-176" }
];

function criterionRows() {
  return CRITERION_ROWS().map(row => `
    <tr>
      <th scope="row">${escapeHtml(row.aspect)}</th>
      <td>${escapeHtml(row.check)}</td>
      <td>${escapeHtml(row.rule)}</td>
      <td>${escapeHtml(row.source)}</td>
    </tr>`).join("");
}

function comparisonRows() {
  const ranks = RANK_LABELS();
  const wheres = WHERE_LABELS();
  return COMPARISON_SAMPLES.map(row => `
    <tr${row.rank.startsWith("none") ? ' class="provenance-unranked"' : ""}>
      <th scope="row">${escapeHtml(t(row.aspect))}</th>
      <td>${escapeHtml(row.sample)}</td>
      <td>${escapeHtml(wheres[row.where])}</td>
      <td>${escapeHtml(ranks[row.rank])}</td>
    </tr>`).join("");
}

// `cites` empty means the aspect uses app-authored items — that is disclosed
// instead of dressed up with a borrowed citation.
function aspectSection(title, formula, rationale, cites) {
  const provenance = cites.length
    ? citeLinks(cites)
    : escapeHtml(t("This app wrote these questions itself. They look at everyday habits and are not a tested questionnaire."));
  return foldRow(title, `
      <p>${escapeHtml(formula)}</p>
      <p>${escapeHtml(rationale)}</p>
      <div class="benchmark-sources">${provenance}</div>`);
}

export function renderMethodology(containerId, state) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const stability = scoreStability(state);

  renderStagePage(container, () => `
    <div class="stage-page textpage methodology">
    ${topMarkup({ aspect: "humanityFuture", word: t("How scores are measured"), body: [
      t("Each score from 0 to 100 comes from numbers you enter, published questionnaires, and some questions this app wrote itself. This page shows which is which, how each part counts, and what we know is weak."),
      t("This is for looking at your own life. It cannot diagnose anything. If a score worries you, talk to a professional.")
    ].map(line => `<p>${escapeHtml(line)}</p>`).join("") })}

    ${textSection(t("What it does not measure"), `
      <p class="aspect-blurb methodology-nongoal">${t("There is one thing this app does not measure: your worth. The numbers come from your answers and from what is around you, such as income, sleep, people and time, and all of that can change. A low score describes a situation. It does not judge the person in it.")}</p>`, "creed")}

    <section class="part-of textsec">
      ${label(t("The eight aspects"))}
      <div>
      ${aspectSection(
        t("Finance"),
        t("15% income + 85% financial well-being (CFPB, with its own table by age). Income is placed on a scale this app made: average pay (15,947 THB a month) is 50, and 416,667 THB a month, where the top 35% tax rate begins, is full marks. For Bangkok the middle is higher, because incomes there are. Savings is shown but not scored, because the CFPB questions already ask about money left over at the end of the month."),
        t("We found no tested financial well-being scale that scores income itself, and in the CFPB's own figures the lowest and highest income groups are only about 14 points apart. So most of the score is about how money feels to you. The 15% for income is our choice, based on that gap. It is not a published weight."),
        ["cfpb"]
      )}
      ${aspectSection(
        t("Physical"),
        t("Movement 40% (MET-minutes, set against the 600 line), BMI 20% (Asian bands), sleep 20% (sleep trouble and hours), vegetables and water 20%. Anything you leave empty is left out, and the rest shares its weight."),
        t("Movement weighs most because it has strong research behind it, and the weekly check-in asks about it again. The weights are our choice."),
        ["ipaq", "jss"]
      )}
      ${aspectSection(
        t("Mental"),
        t("50% WHO-5 well-being + 50% ST-5 stress, turned around so that less stress scores higher. If you finish the longer section, the PSS-10 shares the stress half."),
        t("Half comes from how you have been feeling and half from stress, so neither decides the score alone."),
        ["who5", "st5", "pss"]
      )}
      ${aspectSection(
        t("Relationships"),
        t("People you can turn to 40% (LSNS-6), loneliness 30% (UCLA-3, where less is better), and how things are with a partner 30% (RAS). If you are single, the first two count half each. Being single takes nothing away."),
        t("Knowing many people and feeling lonely are two different things, so we look at both."),
        ["lsns", "ucla", "ras"]
      )}
      ${aspectSection(
        t("Personal Goals"),
        t("A third each: getting things done (CIT), belief that you can handle problems (GSE), and learning, which is half your weekly hours and half three questions. The longer section adds the full ten GSE questions and the Rosenberg self-esteem scale. Grit is asked only in the longer section, and it is shown, not scored."),
        t("The three parts count the same. That is our choice: the makers of the CIT gave no rule for joining its parts. The CIT questions ask how you see yourself, and do not record what you did. Your weekly goals earn points but do not change this score. We do not rank the CIT questions, because the norms we found are from the US and the words can mean different things in different cultures. The three parts also move together to some degree, so they are not three separate pieces of proof. Grit is not scored, because a review of 66,807 people found it is hard to tell apart from being a careful, steady person."),
        ["citacc", "citlearn", "gse", "grit", "rses"]
      )}
      ${aspectSection(
        t("Social Contribution"),
        t("Everyday help 40% (family and friends, colleagues and neighbours, strangers), giving money 30% (how often, and how much next to your income), volunteering and community 30% (hours, local events, taking part)."),
        t("Money and time count equally. Money you send to your family is asked separately and shown, but not scored, because this part is about people outside the family. We only have two Thai figures here, the share who gave money and the share who volunteered, so this aspect has no rank."),
        []
      )}
      ${aspectSection(
        t("Environment"),
        t("40% waste (single-use plastic a day, against about 3 in one Thai survey, and recycling) + 40% how you travel + 20% saving water and power."),
        t("Waste and travel weigh more because they are things you can change day to day. The weights are our choice."),
        []
      )}
      ${aspectSection(
        t("Humanity's Future"),
        t("Five parts, 20% each: skills for later, leaving something good behind, passing things on (giving for the next generation and teaching), planning ahead, and looking after things (home, tools, land, pets or shared places). The longer section adds the CFC-12, a published scale about thinking ahead."),
        t("The five parts count equally because we found no evidence for weighing one above another. There is no rank, because we have not found Thai figures on purpose or legacy. Retirement savings do not count here. If you answered before the question about looking after things was added, your result stays on the earlier five questions."),
        ["cfc"]
      )}
      </div>
    </section>

    <section class="part-of textsec">
      ${label(t("How to read the numbers"))}
      <div>
      ${foldRow(t("Who you are actually compared with"), `
      <p class="aspect-blurb">${t("When the app says where you stand, it matters who you are compared with. In the searches we have done, we have not found a Thai general-adult table for these questionnaires, so some comparisons use people in other countries. This table says which.")}</p>
      <div class="provenance-scroll">
        <table class="provenance-table">
          <thead>
            <tr>
              <th scope="col">${t("Aspect")}</th>
              <th scope="col">${t("Compared with")}</th>
              <th scope="col">${t("Sample")}</th>
              <th scope="col">${t("What is claimed")}</th>
            </tr>
          </thead>
          <tbody>${comparisonRows()}</tbody>
        </table>
      </div>
      <p class="aspect-blurb">${t("Relationships, Social Contribution, Environment and Humanity's Future have no rank. For Relationships, the published figures come from older adults in the US and Europe, so they may not fit someone of working age. Your own results are still shown.")}</p>
      <p class="aspect-blurb">${t("A national survey in England asks the same three loneliness questions. Of 160,813 adults, 56% scored 3 or 4, 35% scored 5 to 7, and 9% scored 8 or 9. The app says which of these three groups your score falls in, and nothing finer.")}</p>
      <p class="aspect-blurb">${t("In that survey, 11% of people aged 16 to 24 were in the loneliest group, 6% of those aged 65 to 74, and 7% from 75 up. Loneliness differs with age, which is another reason not to compare you with older adults.")}</p>
      <p class="aspect-blurb">${t("Two comparisons use people in other countries: the WHO-5 in Germany and the GSE in 25 countries. The page names the group next to the number. They do not show where you stand among people in Thailand.")}</p>
      `)}
      ${foldRow(t("Guideline checks, and why they are separate"), `
      <p class="aspect-blurb">${t("Some aspects also have a second kind of comparison: a published health guideline. It says what is advised for the body, not what other people do. Most of these are for adults, so under 18 the app leaves them out or uses the range for teenagers.")}</p>
      <p class="aspect-blurb">${t("They never change a score or the Balance Index.")}</p>
      <div class="provenance-scroll">
        <table class="provenance-table">
          <thead>
            <tr>
              <th scope="col">${t("Aspect")}</th>
              <th scope="col">${t("Check")}</th>
              <th scope="col">${t("Guideline")}</th>
              <th scope="col">${t("Source")}</th>
            </tr>
          </thead>
          <tbody>${criterionRows()}</tbody>
        </table>
      </div>
      <p class="aspect-blurb">${t("A check reads “Not measured” when the app has never asked for the input it needs — strength-training days, for instance, are not yet asked when you close the week. That is shown as missing rather than as a failure, because not being asked is not the same as falling short.")}</p>
      <p class="aspect-blurb">${t("Two things deliberately have no guideline check. Drinking water: the often-quoted 2 litres a day comes from EFSA's adequate intake, which counts total water including the moisture in food, while this app asks only what you drink — so citing it here would compare two different quantities. The 2 litre goal is a useful convention, not a guideline. Sitting time: WHO says only to limit it, without naming a number, so there is nothing to pass or fail.")}</p>
      <p class="aspect-blurb">${t("Finance, social contribution, environment and humanity's future have no guideline checks either, for a simpler reason: no institution publishes a per-person threshold for them. What counts as enough income or enough giving depends on where you live and what things cost, so those aspects stay compared with Thai figures rather than a global rule.")}</p>
      <p class="aspect-blurb">${t("The fruit and vegetable guideline counts both, and this app asks only about vegetables. So it says you reach the guideline when vegetables alone are enough, and otherwise says it cannot tell.")}</p>
      `)}
      ${foldRow(t("Confidence, benchmarks, and answer quality"), `
      <p class="aspect-blurb">${t("The comparisons are rough. Each one names its method and its sources, and the range around it is set by this app, not worked out by statistics. The score formulas were made for adults. If you are 15 to 17, read your scores with that in mind.")}</p>
      <p class="aspect-blurb">${t("For the WHO-5 we read a published German table by age. It gives the share of people who scored the same as you or lower. Three cells in the printed table did not add up, and we worked them out again from the study's other tables.")}</p>
      <p class="aspect-blurb">${t("Social contribution has no published distribution to sit on, because its source publishes participation rates (“67% of Thais donated money”) rather than a curve. Its percentile is therefore built in two stages: the published rate fixes which band you are in, and your own answers position you inside that band and can never move you out of it. Environment and humanity's future are not ranked: their sources publish a single average and nothing at all respectively, and one number cannot say what share of people you are ahead of, so those two aspects show their measurements and withhold the rank.")}</p>
      <p class="aspect-blurb">${t("The tick on each bar in Overview is the score of one sample person. We build them from published figures such as pay and activity, fill the gaps with our own values, and score them with the same formulas as you. It is a guide to read your bar against, not the average of real people.")}</p>
      <p class="aspect-blurb">${t("Behavior-driven aspects are re-measured when you close the week: the quantities you report replace last week's values inside the same formulas, so a score moves exactly as much as the measured change implies — never by flat per-log bonuses.")}</p>
      <p class="aspect-blurb">${t("Answer quality is checked: a questionnaire answered with the same option on every row (despite reverse-worded questions) is not counted as a confirmed measurement until re-answered.")}</p>
      `)}
      ${foldRow(t("Standing and the Balance Index"), `
      <p class="aspect-blurb">${t("No score in this app reaches 100 — not an aspect, not the Balance Index. The arithmetic is allowed to, and then the displayed figure stops at 99. That is a stance rather than a rounding rule: a perfect score would read as “nothing left to do” on an instrument whose whole purpose is to point at the next step.")}</p>
      <p class="aspect-blurb">${t("Under some scores the app says how one measure compares with other people, and it names the measure and the group: income for Finance, weekly activity for Physical, the WHO-5 for Mental, and the GSE for Personal Goals. These are not comparisons of the whole score. For Finance the word in the note comes from the whole score, because income alone would say too little. The other four aspects have no comparison, because we found no figures that could carry one. An aspect you have not answered says “Not compared yet.”")}</p>
      <p class="aspect-blurb">${t("The Balance Index is this app's own number. No study proposes it and nothing else uses it. Before the eight scores are put together, each is moved so that the sample person's score sits at 50. That way an aspect where the sample scores low, like social contribution, does not pull you down by itself. Then we take the harmonic mean, so one very low star pulls the index down a lot even when the rest are high. We chose this on purpose: a plain average would hide the one that needs care.")}</p>
      <p class="aspect-blurb">${t("Raising your lowest star moves the index the most. If every aspect sat exactly on its tick, the index would be 50. Use it to see where to look first, not to judge your life.")}</p>
      <p class="aspect-blurb">${t("When you add a weekly goal, the ones for your lowest places are listed first.")}</p>
      `)}
      ${foldRow(t("Measurement stability"), `
      <p class="aspect-blurb">${
        stability
          ? tp("Across your {count} re-assessment(s), survey-based scores shifted by an average of {avg} points (each shift is capped at ±15). Smaller average shifts mean the measurement is stable for you.", { count: stability.count, avg: stability.avg })
          : t("Complete a monthly re-assessment to start tracking how stable your scores are over time.")
      }</p>
      `)}
      </div>
    </section>
    </div>`);
}
