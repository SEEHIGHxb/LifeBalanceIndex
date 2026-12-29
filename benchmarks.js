// benchmarks.js - Population reference points for each life aspect.
//
// Every figure below comes from a published source (verified 2026-07).
// Percentiles are honest approximations, never precision theater:
//   method "norms"        - direct lookup in a published percentile table,
//                           no distributional assumption at all
//   method "distribution" - normal approximation of a published mean/SD
//   method "threshold"    - placement against published participation rates
//   method "estimate"     - calibrated curve anchored to published figures
// The UI must always show the method and sources next to the number.
// Source labels stay in English on purpose: they are literature citations.

import { t, tp } from "./i18n.js";

// Exported so criteria.js can cite from the SAME registry. Two registries
// would let the same study drift into two labels, which is exactly the kind of
// divergence the BMI note below already suffered from.
export const SOURCES = {
  nsoIncome: {
    label: "NSO Thailand, Household Socio-Economic Survey 2023 (avg. household income ~29,000 THB/mo national, ~39,100 Bangkok)",
    url: "https://www.nso.go.th/nsoweb/index?set_lang=en"
  },
  botWage: {
    label: "NSO Labour Force Survey, Q3 2026, Table 18 (avg. monthly wage of employees ~15,947 THB)",
    url: "https://www.nso.go.th/nsoweb/storage/survey_detail/2026/20261119091406_31134.pdf"
  },
  rdTaxBands: {
    label: "Thai Revenue Department, personal income tax rates (top 35% band begins at 4,000,000 THB/yr — 333,333 THB/mo)",
    url: "https://www.rd.go.th/english/6045.html"
  },
  thaiSpa: {
    label: "Thailand Surveillance on Physical Activity 2012-2023, TPAK, Mahidol University (70.1% of adults 18+ met the WHO activity guideline in 2023; the 7th National Health Examination Survey, 2024-25, ages 15 and over, puts it at 57.4%)",
    url: "https://www.hiso.or.th/portal/document/factsheet/4.%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%99%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%93%E0%B9%8C%E0%B8%81%E0%B8%B4%E0%B8%88%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1%E0%B8%97%E0%B8%B2%E0%B8%87%E0%B8%81%E0%B8%B2%E0%B8%A2%E0%B8%82%E0%B8%AD%E0%B8%87%E0%B8%84%E0%B8%99%E0%B9%84%E0%B8%97%E0%B8%A2.pdf"
  },
  nhesBmi: {
    label: "7th Thai National Health Examination Survey, 2024-25, ages 15 and over (BMI >= 25 in 45.0%; men 42.1%, women 47.7%)",
    url: "https://www.thai-nhes.com/MiddleFiles/ExecutiveSummary/NHES7%E0%B8%9A%E0%B8%97%E0%B8%AA%E0%B8%A3%E0%B8%B8%E0%B8%9B%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B8%9A%E0%B8%A3%E0%B8%B4%E0%B8%AB%E0%B8%B2%E0%B8%A3.pdf"
  },
  who5Norms: {
    label: "WHO-5 community norms, representative German sample (Kliem et al. 2025, Front Psychol 16:1592614, doi:10.3389/fpsyg.2025.1592614, N=2,515). Table 2 publishes cumulative percentiles by age band, which is what this app looks up; the pooled mean 67.6 / SD 23.0 on 0-100 comes from the same paper.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12341540/"
  },
  st5Dmh: {
    label: "Srithanya Stress Test ST-5, Thai Dept. of Mental Health (<= 4 no problem, 5-6 possible problem, >= 7 problem)",
    url: "https://he01.tci-thaijo.org/index.php/jmht/article/view/1296"
  },
  ucla3: {
    label: "UCLA 3-item Loneliness Scale, US Health and Retirement Study sample AGED 57-85 (mean 3.89, SD 1.34) - an older-adult norm, not a working-age one",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2394670/"
  },
  lsns6: {
    label: "LSNS-6 in three European community samples of OLDER ADULTS (means 16.1-17.9, SD ~5.5). The < 12 isolation cutoff is the instrument's own validated threshold and does not depend on the age of the norming sample.",
    url: "https://www.researchgate.net/publication/6867225_Performance_of_an_Abbreviated_Version_of_the_Lubben_Social_Network_Scale_Among_Three_European_Community-Dwelling_Older_Adult_Populations"
  },
  clsLoneliness: {
    label: "Community and Engagement Survey 2025/26, DCMS - England, adults 16+, Oct 2025-Mar 2026, unweighted base 160,813. Loneliness data tables C4 (indirect loneliness composite, 3-9, in three bands: 56% / 35% / 9%) and C5 (the 8-9 band by age).",
    url: "https://www.gov.uk/government/statistics/community-and-engagement-survey-202526-loneliness/community-and-engagement-survey-202526-loneliness-report"
  },
  gseScholz: {
    label: "General Self-Efficacy Scale, 25-country norms, N=19,120 (mean 29.55/40, SD 5.32; ~2.96 per item)",
    url: "https://userpage.fu-berlin.de/~health/faq_gse.pdf"
  },
  gritDuckworth: {
    label: "Short Grit Scale adult reference point ~3.4/5 (Duckworth & Quinn 2009)",
    url: "https://www.psytoolkit.org/survey-library/grit-short.html"
  },
  cafWgi: {
    // Read off the ranking table on p.16 of the 2024 report: Thailand, rank 14,
    // index score 52, then the three rates in column order HELPED A STRANGER /
    // DONATED MONEY / VOLUNTEERED. That column order is why this line was wrong
    // for several releases — see the correction note above SOCIAL_BANDS.
    // Collected 2023 (145,702 interviews, 142 countries, Gallup World Poll);
    // all three ask what the respondent did IN THE PAST MONTH.
    label: "CAF World Giving Index 2024 - Thailand, 2023 data (67% donated money, 24% volunteered, 64% helped a stranger)",
    url: "https://www.cafonline.org/docs/default-source/inside-giving/wgi/wgi_2024_report.pdf"
  },
  thaiPlastic: {
    label: "Thai Pollution Control Dept. 2017 (~8 plastic bags/person/day); post-ban studies ~3 single-use pieces/day",
    url: "https://www.mdpi.com/2071-1050/15/16/12135"
  },
  thaiRetirement: {
    label: "ILO / OECD Pensions at a Glance Asia-Pacific 2024: most Thai workers lack adequate retirement savings; ~2 in 3 over-60s ineligible for a social-security annuity",
    url: "https://www.oecd.org/en/publications/pensions-at-a-glance-asia-pacific-2024_d4146d12-en/full-report/thailand_eaeb7aea.html"
  },

  // --- CRITERION sources (used by criteria.js) ---
  //
  // These differ in kind from everything above: they are published GUIDELINES
  // and validated CUT-OFFS, not population samples. A guideline needs no
  // norming sample, which is why it can be applied to a Thai user without the
  // cross-cultural problems that block a pooled questionnaire norm. All five
  // verified verbatim at these URLs on 2026-07-30.
  whoActivity2020: {
    label: "WHO Guidelines on physical activity and sedentary behaviour 2020: adults 150-300 min/week moderate OR 75-150 min/week vigorous aerobic activity, plus muscle-strengthening on 2+ days/week",
    url: "https://www.ncbi.nlm.nih.gov/books/NBK566046/"
  },
  whoWproBmi: {
    label: "WHO Western Pacific Region / Asia-Pacific BMI classification: overweight >= 23.0, obesity >= 25.0 - lower than the global 25/30 lines because Asian populations develop cardiometabolic disease at lower BMI",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4217157/"
  },
  nsfSleep: {
    label: "National Sleep Foundation sleep duration recommendations (Hirshkowitz et al. 2015, Sleep Health 1(1):40-43, doi:10.1016/j.sleh.2014.12.010): 7-9 hours for adults, 7-8 hours for older adults",
    url: "https://pubmed.ncbi.nlm.nih.gov/29073412/"
  },
  whoDiet: {
    label: "WHO healthy diet fact sheet: at least 400 g of fruits and vegetables per day (~5 portions of 80 g)",
    url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet"
  },
  who5Cutoff: {
    label: "WHO-5 screening cut-off (Topp et al. 2015, Psychother Psychosom 84(3):167-176, doi:10.1159/000376585): a score below 50/100 indicates likely depression, sensitivity 79-88%, specificity 76-88%. A CLINICAL SCREENING threshold, not a population rank; the optimal cut-off shifts by population.",
    url: "https://pubmed.ncbi.nlm.nih.gov/25831962/"
  },

  // --- CHAPTER-ENDING FACTS (added 2026-09-11) -----------------------------
  //
  // The six below serve the redesigned onboarding flow's chapter endings (see
  // docs/onboarding-flow-redesign.md), where each of the eight chapters reads
  // the reader's own answers back to them and adds one fact about the world.
  //
  // WHY THEY ARE NOT IN ANY `sources:` ARRAY YET. Every other entry in this
  // registry backs a claim the app currently makes on screen. These back
  // claims the chapter endings will make once built. Listing them on an
  // aspect page today would tell a reader that this aspect's ranking rests on
  // them, which is false for all six -- none is a scoring input and none is a
  // norm. They get wired in with the chapter that states them.
  //
  // ALL SIX WERE RE-OPENED AT THE PUBLISHER on 2026-09-11 and the figures read
  // off the page, not taken from a search result. That matters here: rounds 5,
  // 6 and 7 each accepted a fabricated source from delegated research -- a DOI
  // that 404s, a "page 18 summary table" that does not exist, two invented Thai
  // sources. Page numbers below are where the figure actually sits in the file
  // the URL serves.

  // THE COMMONS (relationships). The one find that fixes a real gap: this app's
  // two relationship instruments are normed on the over-57s, and here is a
  // nationally representative THAI figure on ages 15+. It is NOT a norm for
  // either instrument and cannot rank anyone -- it is a population prevalence,
  // which is exactly why it is safe to state and useless for scoring.
  whrThaiSupport: {
    label: "World Happiness Report 2025, Chapter 2 Statistical Appendix (Wellbeing Research Centre, Oxford, with Gallup): Thailand's social-support score 0.876 -- 87.6% answer yes to \"If you were in trouble, do you have relatives or friends you can count on to help you whenever you need them\". Gallup World Poll 2022-2024, nationally representative, AGES 15+, roughly 1,000 respondents per year. Figure 51, page 77, ranking 47th (Montenegro 0.876, Tajikistan 0.878 adjacent).",
    url: "https://files.worldhappiness.report/WHR25_Ch02_Appendix_B.pdf"
  },

  // THE STILL WATER (mental). The chapter had NO usable fact: all three mental
  // entries above are clinical thresholds, and a screening cut-off shown to
  // someone who has just answered ten questions about their mood reads as a
  // diagnosis. This one is a national average holding steady for eight years --
  // about the country, not the reader.
  //
  // USE THE MEAN AND THE TREND ONLY. The same report publishes evaluative
  // bands (below/equal to/above the general population) which must NOT follow
  // the number into the app. And note this is the TMHI-15, a different
  // instrument from the WHO-5 this app administers: round 2 already established
  // that adopting it would be an instrument swap, not a norm swap. It is a fact
  // to state, not a benchmark to rank against.
  nsoHappiness: {
    label: "National Statistical Office of Thailand, Thai Mental Health (Happiness) Survey 2015: mean Thai Mental Health Indicator (TMHI-15) score 31.44 of 45 among Thais aged 15+, and the national average held between 31.4 and 33.6 every year from 2008 to 2015. N=95,707 self-responding, collected with the Q3 2015 Labour Force Survey. Mean on page 5, sample on page 4, annual series in the summary chart.",
    url: "https://www.nso.go.th/nsoweb/storage/ebook/2023/20230504135930_39501.pdf"
  },

  // THE WORKSHOP (personal goals). The reader is asked for weekly learning
  // hours and the app had no figure of any kind for it. Thai learning HOURS do
  // not exist in published form -- Thailand is not in PIAAC and the NSO does not
  // measure duration -- so this measures appetite instead, which cannot read as
  // a grade on the reader. The second figure is the more useful one: it names a
  // shared external constraint, so a reader with no study hours sees a country
  // short of time rather than a personal failing.
  nsoSkillDev: {
    label: "National Statistical Office of Thailand, Skill Development Survey 2021: of 57.00 million Thais aged 15+, 5.33 million (9.3%) wanted to develop their skills; among those who did not, the most-cited reason was having no free time (22.24 million people). 83,880 sampled households nationwide, fielded Jan-Mar 2021 with the Q1 Labour Force Survey. Trend 9.0% (2017), 7.9% (2020), 9.3% (2021).",
    url: "https://www.nso.go.th/nsoweb/storage/survey_detail/2023/20230504195500_83837.pdf"
  },

  // THE LOOKOUT (humanity's future), first of two. Structural, not personal:
  // informality is defined by whether the SYSTEM covers you, so this says
  // nothing about a reader's foresight. That framing is the whole point -- this
  // aspect must never tell someone without a pension that their future is bleak.
  nsoInformal: {
    label: "National Statistical Office of Thailand, Informal Employment Survey 2025: of 39.9 million employed persons, 20.9 million (52.4%) were in informal employment, defined by the NSO as \"employed persons who are not protected or have no social security from work\". N=166,908 persons in 77,454 responding households, 96.1% household response, fielded Q3 2025. Executive summary, report page v.",
    url: "https://www.nso.go.th/nsoweb/storage/survey_detail/2026/20251126091907_74347.pdf"
  },

  // THE LOOKOUT, second. Genuinely independent of the above -- different
  // publisher, different method, and it is a demographic estimate rather than a
  // survey, so it has no N. Detached from any individual's behaviour entirely,
  // which makes it the safest fact available for this aspect.
  unWppAgeing: {
    label: "UN World Population Prospects (UN Population Division), via World Bank World Development Indicators, indicator SP.POP.65UP.TO.ZS: 15.4% of Thailand's population was aged 65 or over in 2024, up from 10.3% in 2015. A de facto resident-population estimate, not a sample.",
    url: "https://data.worldbank.org/indicator/SP.POP.65UP.TO.ZS?locations=TH"
  },

  // THE HIGHLANDS (physical). Pairs with nsfSleep above on the SAME 7-9 hour
  // threshold, which turns a recommendation the reader is measured against into
  // a fact about where Thai adults actually sit.
  //
  // Two caveats that must travel with it. Sleep was self-reported in a one-day
  // time-use diary and includes napping, so it is time at rest rather than a
  // sleep-quality measure. And do NOT use the 9.44 h/day geometric mean from
  // the companion PLOS ONE analysis of the same surveys: that sample is aged
  // 10+, counts time in bed, and would read as plainly false to an adult.
  thaiSleep2015: {
    label: "Trends and correlates of meeting 24-hour movement guidelines among Thai adults (Int J Behav Nutr Phys Act 2020, doi:10.1186/s12966-020-01011-9): 56.4% of Thai adults met the 7-9 hour sleep recommendation in 2015 (95% CI 56.0-56.9). N=167,577 aged 18-59 across four waves of the Thai National Time-Use Surveys; the 2015 wave is 46,580. Self-reported single-day time-use diary, includes napping.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7446156/"
  },

  // THE WILDWOOD (environment). This closed the largest gap in the registry:
  // the app asks the reader about air-conditioning and had no cited figure for
  // Thai household energy at all, despite its own note calling air-conditioning
  // the dominant household energy behaviour in Thailand.
  //
  // VERIFICATION IS ONE STEP WEAKER THAN MOST ENTRIES HERE, stated rather than
  // hidden. The figure sits in the published ABSTRACT, read byte-identical at
  // Crossref, DOAJ and OpenAlex -- three independent publisher-fed indexes
  // agreeing on title, journal, volume 6, pages 337-343 and year. Elsevier's own
  // page is CAPTCHA-gated and was not bypassed. Verified at three indexes, NOT
  // at the publisher. Anyone who can reach ScienceDirect should confirm and
  // delete this paragraph.
  thaiHouseholdPower: {
    label: "Electricity consumption characteristics in Thailand residential sector and its saving potential (Energy Reports 6:337-343, 2020, doi:10.1016/j.egyr.2019.11.085): air conditioners accounted for 26.50% of Thai household-sector electricity in 2018 -- the largest single appliance share, ahead of refrigerators 19.33% and indoor lighting 14.93%. Household total 35,624.37 GWh. Questionnaire survey of N=7,192 households across all regions of Thailand, 2018.",
    url: "https://doi.org/10.1016/j.egyr.2019.11.085"
  },

  // THE WILDWOOD, second. Thailand's own energy authorities stating their own
  // recommendation, which is what makes a press release primary here.
  //
  // TWO THINGS DELIBERATELY LEFT OUT. The same page claims 1 degree of set-point
  // saves up to 4.5% of the electricity cost, citing no underlying study, so it
  // is not in the label. And note a mismatch worth acting on separately: the
  // app's own geb item 5 asks whether the reader sets air-conditioning to "25 C
  // or higher", while Thailand's energy authority recommends 26-27 C. The app's
  // item is more lenient than the national guidance it ought to reflect. The geb
  // items are app-authored rather than a validated instrument, so that is
  // changeable -- but it moves a scoring input and belongs in its own change.
  dedeSetpoint: {
    label: "Electricity Generating Authority of Thailand / Department of Alternative Energy Development and Efficiency, \"Energy-saving campaign launched to reduce electricity consumption in hot season\", 26 April 2023: Thailand's energy authorities recommend \"setting air conditioner temperature to 26-27 C and using electric fans to circulate cool air\". A national policy recommendation, not a survey; no sample. Same page records the then-record peak demand of 33,384.7 MW on 20 April 2023.",
    url: "https://www.egat.co.th/home/en/20230426e/"
  },

  // THE WILDWOOD, third. The Pollution Control Department's own live database,
  // census-style across all 77 provinces rather than a sample. Components sum
  // exactly: 10.62 + 11.10 + 6.04 = 27.76.
  //
  // UNIT WARNING, and it matters: the Thai term is "nam klap ma chai prayot" --
  // put to BENEFICIAL USE -- which includes composting and waste-to-energy, not
  // only recycling. Rendering 38.3% as a "recycling rate" would overstate it.
  // Bangkok alone is 27.1% (3,592 of 13,254 tonnes/day).
  pcdWaste: {
    label: "Thai Pollution Control Department, Municipal Solid Waste Management Information System, national summary for 2568 BE (2025): of 27.76 million tonnes of municipal waste generated, 10.62 million tonnes were put to beneficial use (38.3%), 11.10 million tonnes disposed of correctly and 6.04 million tonnes incorrectly. Administrative data for all 77 provinces, not a sample. Beneficial use includes composting and energy recovery, so it is broader than recycling.",
    url: "https://thaimsw.pcd.go.th/report_country.php?year=2568"
  },

  // THE CROSSROADS (social contribution). The app already cites the 2024 edition
  // for where Thailand STANDS; these are the same programme's earlier editions,
  // which say how it has MOVED. Read by COORDINATE extraction from each report,
  // not linear text extraction -- those ranking tables genuinely column-shift
  // under naive extraction, which is almost certainly how this app's own CAF
  // citation acquired the column-shift error corrected in v63. The 2024 row reads
  // 67% donated / 24% volunteered / 64% helped, matching what the app already
  // holds, so this also independently confirms that correction.
  //
  // NOT AN INDEPENDENT SECOND SOURCE. All three editions rest on the Gallup World
  // Poll, the same programme cafWgi already uses. It is a trend, not a
  // corroboration. And 15% is a ten-year aggregate while 19% and 24% are single
  // years, so this is not a 2009-to-2023 comparison.
  cafTrend: {
    label: "CAF World Giving Index, Thailand across three editions (all \"in the past month\", adults 15+, Gallup World Poll, ~1,000 respondents per country per year): volunteering rose 15% (2009-2018 ten-year aggregate, 10th edition 2019 p.23) to 19% (2021 data, 2022 edition p.21) to 24% (2023 data, 2024 edition p.16). Donating money over the same three points: 71%, 62%, 67%. Thailand ranked 4th of 128 countries for donating money across the 2009-2018 decade.",
    url: "https://www.cafonline.org/docs/default-source/research-archive/giving-around-the-world/world-giving-index-reports/2019_caf_wgi_10th_edition_report.pdf"
  },

  // THE CROSSROADS, second -- and the genuinely independent one: different
  // publisher, different instrument, different unit. Incidence says what share of
  // people gave; this says what households actually spent.
  //
  // PER HOUSEHOLD PER MONTH, not per person. Do not set it beside a reader's own
  // personal monthly donation without saying so. 2019 is the most recent year
  // carrying this breakdown that could be verified free of charge -- the 2023
  // report is sold rather than published and its free summary omits these lines.
  nsoMeritMaking: {
    label: "National Statistical Office of Thailand, Household Socio-Economic Survey 2019 (Whole Kingdom): the average Thai household spent 254 baht per month on merit-making money and other assistance to people outside the household, plus 23 baht per month contributing money or goods to NGOs and institutions, out of 20,742 baht total monthly household expenditure -- about 1.2% and 0.1%. N=55,854 private households across all provinces. The 254 figure appears as the whole-kingdom value in both Table 6 and Table 7.",
    url: "https://catalogapi.nso.go.th/api/doc/SES_31_1.pdf"
  },

  // THE MARKET (finance). The app asks the reader for their monthly savings and
  // gave them no context whatsoever. This is the fill.
  //
  // The strongest-verified figure in this whole set: agreed to four decimal
  // places across three independent World Bank channels -- the official XLSX, the
  // official CSV, and the Data360 API, which was queried again directly and
  // returned 63.088596.
  //
  // FRAMING RULE. Never render this as "63% manage to save -- do you?". It is the
  // share who set aside any money at all, and the survey deliberately did not ask
  // HOW MUCH, which is what makes it safe beside a reader's own figure. A reader
  // who saved nothing sits inside a named third of the country, not outside a
  // standard. The unit is annual behaviour, not a monthly amount.
  findexSaving: {
    label: "World Bank Global Findex Database 2025: 63.1% of Thai adults aged 15+ saved or set aside any money in the year before the survey, against a low- and middle-income economy average of 55%. N=1,003 face-to-face interviews, fieldwork September-December 2024, margin of error 4.2 points; three southern provinces excluded for security, under 4% of the population. The survey did not ask how much was saved.",
    url: "https://hdl.handle.net/10986/43438"
  },

  // THE MARKET, second, and the most CFPB-relevant: the CFPB scale probes
  // capacity to absorb a shock, and this measures exactly that, self-assessed.
  //
  // VERIFICATION, stated honestly: confirmed in the official Findex XLSX and CSV
  // and validated arithmetically -- its six per-source sub-shares sum to 58.617%,
  // exactly the headline, and possible plus not-possible sum to 100.000%. It is
  // not exposed on the Data360 API path that confirmed findexSaving, so it rests
  // on the dataset files plus that internal consistency, one notch weaker.
  //
  // FRAMING RULE, strict. Report the 58.6% who found it possible and not too
  // hard. Do NOT invert it to "41% could not", and do not lead with the 29.6% who
  // said "very difficult" -- the same data framed as a deficit reads as an
  // accusation, and a reader who has just reported feeling bad about money would
  // land in the accused group.
  findexResilience: {
    label: "World Bank Global Findex Database 2025: 58.6% of Thai adults aged 15+ said it would be possible, and either not difficult or only somewhat difficult, to come up with emergency money equal to 5% of Thailand's per-capita gross national income within 30 days -- against a low- and middle-income economy average of 56%. N=1,003, fieldwork September-December 2024. A one-off 30-day amount, per person, not a monthly figure.",
    url: "https://hdl.handle.net/10986/43438"
  },

  // THE MARKET, third. Its value is that it makes a reader's own debt feel
  // structural rather than personal.
  //
  // TWO THINGS NOT TO CARRY ACROSS. The Bank of Thailand's own surrounding
  // language is evaluative -- the report calls it "the Household Debt Problem"
  // and the bank elsewhere refers to a "watchful level of 80%". That threshold
  // must not reach the app: a threshold is precisely the "what you should be"
  // framing these facts exclude. And do not pair it with the reader's savings
  // answer in a way that implies causation.
  botHouseholdDebt: {
    label: "Bank of Thailand, Financial Stability Review 2025: Thailand's household debt stood at 86.8% of GDP in Q2 2025, down from 88.4% at the end of 2024 and from a peak of 95.5% in Q1 2021. An aggregate national ratio from financial-institution reporting -- not per household, not per person, and carrying no baht figure. Calculated as household debt divided by nominal quarterly GDP on a trailing four-quarter basis.",
    url: "https://www.bot.or.th/content/dam/bot/documents/en/research-and-publications/reports/financial-stability-report/FS_Review_2025e.pdf"
  }
};

// Abramowitz & Stegun 7.1.26 erf approximation (max error ~1.5e-7),
// good far beyond the precision these percentiles claim.
export function normalCdf(x, mean, sd) {
  const z = (x - mean) / (sd * Math.SQRT2);
  const t = 1 / (1 + 0.3275911 * Math.abs(z));
  const poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  const erf = (z >= 0 ? 1 : -1) * (1 - poly * Math.exp(-z * z));
  return 0.5 * (1 + erf);
}

function clampPercentile(p) {
  return Math.min(99, Math.max(1, Math.round(p)));
}

function toPercentile(p01) {
  return clampPercentile(p01 * 100);
}

// Indicative percentile range — a margin reflecting each method's precision,
// NOT a statistical confidence interval (we lack per-norm sample sizes, and a
// fake CI would be the precision theater this module avoids). Widths:
//   norms        = published percentile table -> same as distribution, see below
//   distribution = real published mean/SD  -> tightest
//   estimate     = calibrated curve        -> medium
//   threshold    = participation-band placement -> coarsest
// A completed deep (long-form) section raises reliability, so its band is
// roughly half as wide as the short-form one.
//
// `norms` gets the SAME widths as `distribution` even though it is strictly
// more accurate (it removes the normal-approximation error entirely, ~8
// percentile points at the mode for WHO-5). Narrowing it would be precision
// theater about the wrong quantity: once the distributional assumption is gone,
// the dominant error is that the norming sample is German and the user is Thai,
// and no margin captures a population mismatch. The band must not shrink just
// because the arithmetic improved.
const PERCENTILE_MARGIN = { norms: 6, distribution: 6, estimate: 10, threshold: 12 };
const PERCENTILE_MARGIN_VERIFIED = { norms: 3, distribution: 3, estimate: 5, threshold: 8 };

export function percentileRange(percentile, method, verified = false) {
  const table = verified ? PERCENTILE_MARGIN_VERIFIED : PERCENTILE_MARGIN;
  const margin = table[method] ?? (verified ? 5 : 10);
  return {
    low: Math.max(1, percentile - margin),
    high: Math.min(99, percentile + margin)
  };
}

// Coarse plain-language band for a percentile, for a friendlier presentation
// than a bare number. `label` is the canonical English string (the UI localizes
// it with t()). Kept here (not in the UI) so it is unit-testable without a DOM.
export const PERCENTILE_BANDS = [
  { min: 90, key: "top10", label: "Top 10%" },
  { min: 75, key: "top25", label: "Top 25%" },
  { min: 60, key: "above", label: "Above average" },
  { min: 40, key: "around", label: "Around average" },
  { min: 25, key: "below", label: "Below average" },
  { min: 0, key: "bottom", label: "Bottom 25%" }
];

export function percentileBand(percentile) {
  return PERCENTILE_BANDS.find(b => percentile >= b.min) || PERCENTILE_BANDS[PERCENTILE_BANDS.length - 1];
}

// --- TWO-STAGE, BAND-LOCKED PERCENTILES ---
//
// Three aspects have no published DISTRIBUTION to sit on — CAF, the Pollution
// Control Dept and OECD publish participation RATES and averages ("67% of
// Thais donated"), not a curve. Anchoring on a single cited rate made those
// percentiles nearly constant: humanityFuture could only ever return 30 or 70,
// because it was a two-valued function of one checkbox, and socialContribution
// could never reach an A no matter what someone actually did.
//
// So the percentile is built in two stages:
//   1. the CITED rate decides which BAND you are in — this is the published
//      claim, and it is the only thing that can move you across a boundary;
//   2. the MEASURED intensity (the app's own instrument composite) decides
//      where inside that band you sit.
//
// BAND-LOCKED means stage 2 can never cross a boundary stage 1 set: a
// non-donor at maximum prosocial intensity still lands below the floor of the
// donor band. The cited claim survives intact; only the resolution inside it
// improves. Every consumer surface says so — the notes line below and the
// methodology page both state that the band is cited and the position within
// it is this app's composite.
//
// `intensity` is 0-1, or null when the instrument was never answered (older
// saves, express onboarding). Null returns `fallback` — the exact fixed
// percentile this benchmark returned before the two-stage design — rather than
// the band midpoint. Using the midpoint would have moved some people's grade
// purely because the band geometry changed (a volunteer with no answers went
// 82 -> 90, i.e. B -> A, having done nothing). A grade must only move when the
// person's own answers move it.
function positionInBand(floor, ceil, intensity, fallback) {
  if (!Number.isFinite(intensity)) return fallback;
  const at = Math.max(0, Math.min(1, intensity));
  return Math.round(floor + at * (ceil - floor));
}

// Normalized 0-1 reading of a raw instrument sum, or null when absent.
function intensityOf(raw, max) {
  return Number.isFinite(raw) ? Math.max(0, Math.min(1, raw / max)) : null;
}

// The honesty disclosure that makes the two-stage design legible rather than a
// hidden fudge. Shown on every aspect that uses it.
const TWO_STAGE_NOTE = () => t("The band comes from published participation data; where you sit inside it is this app's own composite of your answers, and can never move you into a different band.");

export function ordinal(n) {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  const suffix = { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th";
  return `${n}${suffix}`;
}

// --- FINANCE: income vs Thai worker earnings ---
// Lognormal approximation calibrated so the mean matches the LFS average
// wage (~15,947 THB/mo); Bangkok median scaled up by the SES household
// income ratio (39,100 / 29,000 ~ 1.35).
//
// WHERE sigma ACTUALLY COMES FROM (corrected note, v77). The old comment here
// called 0.65 "a typical wage dispersion... an estimate", which UNDERSTATED it
// and caused a review to read it as a free parameter. It is not free. For a
// lognormal, mean = median * exp(sigma^2 / 2), so fixing the median at 12,900
// and the mean at the published 15,947 DETERMINES sigma:
//
//     sigma = sqrt(2 * ln(15947 / 12900)) = 0.6512,  which is the 0.65 below.
//
// So the pair reproduces the one published anchor exactly, and any change to
// sigma alone silently breaks that match — 0.85 would imply a mean of 18,513
// against a published 15,947. incomeMeanMatchesPublishedWage() in
// tests/benchmarks.test.mjs now guards this.
//
// THE REAL WEAKNESS IS THE MEDIAN, NOT sigma. Only ONE of the two is
// independently published: the LFS mean. INCOME_MEDIAN_NATIONAL has no cited
// source anywhere in this repo, and given the identity above it can only have
// been derived from the mean and an assumed sigma (or vice versa) — one
// published number and one free parameter wearing two names.
//
// A GINI IS NOT THE MISSING ANCHOR, and this note used to imply it was. Round
// 15's answer arrived with exactly the figure that was wanted -- NESDC's income
// Gini of 0.417 (2023), which for a lognormal (Gini = 2*Phi(sigma/sqrt(2)) - 1)
// implies sigma = 0.7764 -- and the recommendation was refused anyway. Two
// reasons, in order of weight:
//
//   1. WRONG QUANTITY. NESDC measures per-capita HOUSEHOLD income from the SES.
//      This field asks one person for their own monthly income. That is the
//      same class of mismatch as the consumption-vs-income error the export
//      itself warns about, one level further down, and household per-capita
//      income is the more dispersed of the two.
//   2. IT FITS WORSE. Measured against the NSO's own published wage brackets
//      (LFS Q4/2025 Table 3.7, 19.53 million employees), sigma = 0.7764 misses
//      the body by 14 points where 0.65 misses it by 8, and overshoots the
//      share above 30,000 THB. Guarded in tests/benchmarks.test.mjs.
//
// So the median is still unanchored and a Gini will not anchor it. What would
// is an individual-wage quantile table; NSO publishes four brackets with an
// open top, which is too coarse to interpolate but enough to test against.
//
// The mean anchor itself now has independent corroboration: LFS Q4/2025 reports
// a whole-kingdom average wage of 15,912 THB against the 15,947 (Q3/2026) below,
// and its Bangkok-to-kingdom ratio of 21,458/15,912 = 1.3485 lands on the SES
// household ratio 39,100/29,000 = 1.3483 that INCOME_MEDIAN_BANGKOK uses -- two
// different surveys, two different aggregates, the same regional multiplier. In
// LFS Q3/2026 it is 21,272/15,947 = 1.334, still within 1.1%.
//
// EMPLOYEES, NOT ALL WORKERS. NESDC's quarterly report also prints 15,812 for
// Q3/2026; that one pools the self-employed. The 15,972 used until v200 was the
// employee figure, so its successor is the employee figure too (Table 18).
//
// THE TENSION IS STRUCTURAL, NOT A MISSET CONSTANT. Fitting a lognormal FREELY
// to those four published brackets -- both parameters loose -- still reaches
// only ~5.5% above 30,000 THB against a published 10.0%. No lognormal holds the
// Thai body and the Thai tail at once, so the fix is a heavier-tailed family or
// the published quantiles themselves, not a new value for sigma. Also guarded.
//
// Full workings, the verification of the export against primary sources, and
// what would settle it: docs/research/round-15-income-dispersion.md.
const INCOME_MEDIAN_NATIONAL = 12900;
const INCOME_MEDIAN_BANGKOK = 17400;
const INCOME_LOG_SIGMA = 0.65;

// RANK. "How many earners are below me" — and a rank is SUPPOSED to saturate
// in a long right tail, because almost everyone really is below a top earner.
// This drives the benchmark card and the finance grade, and nothing else.
// Exposed for the calibration guard in tests/benchmarks.test.mjs. Returns the
// mean this lognormal actually implies, which must stay on the published LFS
// average wage; see the note above for why sigma cannot be changed alone.
export function impliedIncomeMean(region) {
  const median = region === "Bangkok" ? INCOME_MEDIAN_BANGKOK : INCOME_MEDIAN_NATIONAL;
  return median * Math.exp((INCOME_LOG_SIGMA * INCOME_LOG_SIGMA) / 2);
}

export function incomePercentile(income, region) {
  const inc = parseFloat(income || 0);
  if (!(inc > 0)) return 1;
  const median = region === "Bangkok" ? INCOME_MEDIAN_BANGKOK : INCOME_MEDIAN_NATIONAL;
  return toPercentile(normalCdf(Math.log(inc), Math.log(median), INCOME_LOG_SIGMA));
}

// MAGNITUDE. A different question from the rank above: "how far along the
// achievable income range am I". Finance used to SCORE by rank, which made it
// the only aspect in the app scored that way (every other aspect scores a
// magnitude and ranks it separately), and it inherited the rank's saturation:
// 50,000 and 300,000 both landed on 99, so every income above ~70,000 read
// identically. This scale replaces the rank in the SCORE only — the card and
// the grade still rank, and the two are meant to differ.
//
// Two anchors, both published, so the score carries NO assumed dispersion —
// INCOME_LOG_SIGMA is deliberately absent here:
//   * centre  — the LFS average wage, 15,947 THB/mo (SOURCES.botWage), scaled
//               for Bangkok by the SES household income ratio 39,100/29,000.
//   * ceiling — 333,333 THB/mo, where the Revenue Department's top 35% band
//               begins (4,000,000 THB/yr). Thailand's own official definition
//               of a top income, rather than a round guess.
// The ceiling does NOT scale by region: the tax band is national law, so a
// Bangkok earner reaches the top at the same baht figure while starting from a
// higher centre — which correctly makes a given salary worth slightly less
// there.
//
// Log-linear because income is multiplicative: 16k -> 32k is the same stride
// as 100k -> 200k. On a linear scale everyone under 100,000 would be crushed
// into the bottom few points — the saturation defect turned upside down.
const INCOME_MEAN_NATIONAL = 15947;
const INCOME_BANGKOK_RATIO = 39100 / 29000;
const INCOME_TOP_ANCHOR = 333333;

export function incomeStandingScore(income, region) {
  const inc = parseFloat(income || 0);
  if (!(inc > 0)) return 0;
  const centre = region === "Bangkok"
    ? INCOME_MEAN_NATIONAL * INCOME_BANGKOK_RATIO
    : INCOME_MEAN_NATIONAL;
  // Clamped to 0-100 HERE, not left to the caller. The top band has to be a
  // real ceiling: unclamped, an income of 1,000,000 returns 118, and that
  // surplus would keep buying points above the anchor — which is exactly what
  // the anchor exists to stop. This term's weight on the finance score fell
  // from 0.6 to 0.15 in v69, which shrinks the damage without removing the
  // reason: an unbounded term is unbounded at any weight.
  // The separate app-wide 99 cap still applies to the finished score.
  const raw = 50 + 50 * (Math.log(inc / centre) / Math.log(INCOME_TOP_ANCHOR / centre));
  return Math.max(0, Math.min(100, raw));
}

function financeBenchmark(profile) {
  const income = parseFloat(profile.income || 0);
  const percentile = incomePercentile(income, profile.region);
  return {
    percentile,
    method: "estimate",
    population: profile.region === "Bangkok" ? t("Bangkok workers") : t("Thai workers"),
    summary: tp(profile.region === "Bangkok"
      ? "Income of {income} THB/mo vs Bangkok workers"
      : "Income of {income} THB/mo vs Thai workers", { income: Math.round(income).toLocaleString() }),
    notes: [
      t("Lognormal curve calibrated to the Labour Force Survey average wage; NSO does not publish worker-level deciles openly."),
      t("The income spread (log-sigma 0.65) is an assumed wage dispersion, not published decile data — the rank is approximate.")
    ],
    sources: [SOURCES.botWage, SOURCES.nsoIncome]
  };
}

// --- PHYSICAL: weekly MET-minutes vs Thai adults ---
// Anchor: 70.1% of Thai adults (18+) met the WHO guideline (600 MET-min/week) in
// the newest SPA round, 2023. Until v200 this was ~71%, the midpoint of the
// 2012-2019 rounds; 2020 fell to 56.7% and the series has since come back.
//
// NHES 7 (2024-25, ages 15+) prints 57.4% for the same question, down from 69.1%
// in 2020. The two cannot both be the share, and nothing published reconciles
// them. SPA stays the anchor because it is a yearly series on adults with this
// app's own definition; the card names the other figure so the reader sees it.
const MET_GUIDELINE = 600;
const SHARE_BELOW_GUIDELINE = 0.30;
const TOP_OF_ACTIVITY_CURVE = 0.95;

function metMinutes(profile) {
  return (8.0 * (profile.weeklyVigorousDays || 0) * (profile.weeklyVigorousMins || 0))
    + (4.0 * (profile.weeklyModerateDays || 0) * (profile.weeklyModerateMins || 0))
    + (3.3 * (profile.weeklyWalkingDays || 0) * (profile.weeklyWalkingMins || 0));
}

function physicalBenchmark(profile) {
  const met = metMinutes(profile);
  let p01;
  if (met < MET_GUIDELINE) {
    // Below the guideline you sit somewhere in the inactive 30%.
    p01 = (met / MET_GUIDELINE) * SHARE_BELOW_GUIDELINE;
  } else {
    // 600 MET-min = 30th percentile anchor; the curve above it is an
    // estimate (Thai MVPA is work-dominated and high volume).
    p01 = SHARE_BELOW_GUIDELINE + Math.min(1, (met - MET_GUIDELINE) / 5400) * (TOP_OF_ACTIVITY_CURVE - SHARE_BELOW_GUIDELINE);
  }

  const notes = [];
  const w = parseFloat(profile.weight || 0);
  const h = parseFloat(profile.height || 0) / 100;
  if (w > 0 && h > 0) {
    const bmi = w / (h * h);
    // The line reported here is the WHO WESTERN PACIFIC one (overweight >= 23),
    // not the global 25. Asian populations develop cardiometabolic disease at a
    // lower BMI, so 23 is the threshold that applies to this app's users — and
    // averages.js:45 was already reasoning on the Asian band while this note
    // told users about the 25 line, so the two files disagreed. A Thai user at
    // BMI 24 was being told they were below the line.
    //
    // The Thai NHES share stays pinned to the >= 25 figure it actually
    // measures, on a separate clause, because no verified Thai share at >= 23
    // is in hand and interpolating one would be inventing data. Two true
    // statements beat one convenient number.
    const overweightShare = profile.gender === "male" ? 42.1 : profile.gender === "female" ? 47.7 : 45.0;
    notes.push(tp(bmi < 23
      ? "BMI {bmi} — below the WHO Asia-Pacific overweight line of 23.0. For reference, {share}% of Thai adults are at BMI 25 or above."
      : "BMI {bmi} — at or above the WHO Asia-Pacific overweight line of 23.0, which is lower than the global 25 because risk rises earlier in Asian populations. For reference, {share}% of Thai adults are at BMI 25 or above.", { bmi: bmi.toFixed(1), share: overweightShare.toFixed(1) }));
  }

  // ONE published number is doing all the work here: ~70% of Thai adults meet
  // the 600 MET-min guideline. That single share genuinely fixes ONE point on
  // the curve — the 30th percentile at 600 MET-min — and nothing else. Both
  // segments around it are this app's own shape: below the guideline it assumes
  // the inactive 30% are spread evenly from 0, and above it a linear ramp
  // saturating at the 95th. Neither is published, and the second one ranks
  // occupational and agricultural activity, which is most of Thai MVPA.
  //
  // Environment lost its rank in v77 for having only an anchor and no
  // distribution. This aspect keeps one because its anchor is a PREVALENCE — a
  // real split of the population at a cited threshold — which is enough to
  // place a person on the correct side of it, and the guideline itself is a
  // criterion (criteria.js) rather than a norm. What the anchor cannot support
  // is the precision of the number around it, so as of v77 the card says so
  // instead of leaving it in a code comment where no user could read it.
  notes.push(met >= MET_GUIDELINE
    ? t("You are above the WHO guideline, which ~70% of Thai adults also met in 2023 (another national survey, from 2024-25, says 57%). That part is published. How far above is this app's own estimate: no per-person distribution of Thai activity minutes exists.")
    : t("You are below the WHO guideline, which ~30% of Thai adults also were in 2023 (another national survey, from 2024-25, says 43%). That part is published. Your position inside that 30% is this app's own estimate: no per-person distribution of Thai activity minutes exists."));

  return {
    percentile: toPercentile(p01),
    method: "estimate",
    population: t("Thai adults"),
    summary: tp("{met} MET-min/week vs Thai adults (WHO guideline = 600)", { met: Math.round(met) }),
    notes,
    // whoWproBmi is cited because the BMI note above now reports the
    // Asia-Pacific line; nhesBmi still backs the Thai >= 25 share beside it.
    sources: [SOURCES.thaiSpa, SOURCES.nhesBmi, SOURCES.whoWproBmi]
  };
}

// --- Thai norm sourcing (researched 2026-07, re-audited 2026-07-29) ---
//
// The profile-based benchmarks above (income, activity, BMI, giving, plastics,
// retirement) use Thai sources. The survey-instrument benchmarks below do not,
// and a literature sweep confirmed why: NO representative Thai general-adult
// community norm is published for ANY of the twelve instruments this app uses.
// Every Thai figure that exists is a non-representative proxy — hospital
// outpatients, university students, or older adults.
//
// So each survey benchmark falls into one of three cases, and the case decides
// whether it may claim a percentile at all:
//
//   1. FOREIGN NORM, COMPARABLE AGE — a rank is defensible; the UI must name
//      the sample rather than imply it is Thai or "people like you".
//        - WHO-5: representative German adults, ranked against the SOURCE'S OWN
//          published percentile table BY AGE BAND (Kliem et al. 2025, Table 2),
//          not against a pooled mean/SD. See WHO5_PERCENTILE_TABLE below.
//          The Thai alternative is primary-care outpatients at Ramathibodi
//          (mean 14.32/25, SD 5.26, N=274, mean age 44.6; Saipanish 2009,
//          doi:10.1111/j.1440-1819.2009.01933.x — verified at source). That
//          trades a country mismatch for a clinical sampling bias, so the
//          representative foreign norm is kept.
//        - GSE: 25-country pooled adult norms, N=19,120. There is no Thai GSE
//          norm at all; a widely-circulated "Thai" figure traces to a study of
//          135 head nurses in Yunnan, CHINA (Zhang et al. 2021, Nursing Journal
//          CMU 48(3)) and is not usable.
//
//   2. WRONG POPULATION ENTIRELY — no rank may be claimed. UCLA-3 is normed on
//      US adults aged 57-85 and LSNS-6 on European older adults, so ranking a
//      28-year-old against either is not an approximation, it is a category
//      error. `relationships` therefore returns NO percentile (see below).
//
//   3. THAI INSTRUMENT, BANDS ONLY — ST-5 has official Thai DMH cut-off bands
//      but no published national mean/SD, so it informs a note, never a rank.
//
// Revisit when a representative Thai general-adult dataset is published; the
// research briefs live in docs/research/.
//
// `relationships` is the ONE EXCEPTION to that "revisit when data appears"
// standing order, and the exception is now permanent. Do not re-open it.
//
// Two searches, and the second changed the KIND of answer. Round 4
// (docs/research/round-4-social-connection-norms.md) asked whether any
// general-population score DISTRIBUTION exists for UCLA-3 or LSNS-6, and got
// NOT FOUND four times — an availability result, which invites looking again
// later. Round 5 (docs/research/round-5-rankable-relationships.md) found the
// real blocker is the INSTRUMENT, not the literature:
//
//   - UCLA-3 has seven possible values and ~72% of any general population sits
//     in the lowest three of them. Spain's Trucharte et al. 2021 (N=1,951, ages
//     18-75, doi:10.1007/s12144-021-02110-x) publishes a genuine percentile
//     table by age and sex — and in it a raw score of 3 spans p1 to p30. Score
//     -> percentile is not an invertible function; naming one number inside
//     that flat region is guessing. A perfect present-day THAI table would have
//     the same shape, so finding one would not help. This is arithmetic, not a
//     gap in the search.
//   - LSNS-6 has the granularity (31 points) and no raw-score distribution
//     exists anywhere: Lubben's own 2006 validation (N=7,432), the Tohoku
//     Medical Megabank GWAS (N=63,497, supplementary files checked) and China's
//     SSAPUR (N=2,819) all publish prevalence-below-cutoff or a bare mean+SD.
//     Rebuilding a curve from mean+SD is barred too — the distribution is
//     materially skewed, so a normal fit is the error this app removed once.
//   - Nothing else clears distribution + resolution + a validated Thai adult
//     version at once. Thailand does now have a validated instrument — RULS-6,
//     Wongpakaran et al. 2020, doi:10.1111/bjhp.12404 — whose own translators
//     state it carries no population cut-off and no lookup table.
//
// So the honest disclosure is not "we are still looking". It is that a short
// social-connection scale cannot carry a rank at all. Round 4's four NOT FOUNDs
// remain the availability half of the record, and the ONS note below is part of
// that half. ONS
// publishes item-level responses and associations but no combined-score
// distribution, and advises using the UCLA module alongside the direct question
// rather than as a composite.
//
// A follow-up search did find the closest thing that exists, and as of v43 the
// app uses it: DCMS's Community and Engagement Survey, until 2025 the Community
// Life Survey (England, adults 16+, Oct 2025-Mar 2026, unweighted base 160,813) publishes the 3-9 composite in THREE BANDS —
// 3-4: 56%, 5-7: 35%, 8-9: 9% (Table C4), with the 8-9 band broken out by age
// (Table C5). Same three items, same 3-9 coding as surveys.js. That is enough
// for a banded comparison against a correctly-aged population; it is NOT enough
// for a percentile, because getting one would mean interpolating inside a band.
// So `relationships` gains a BAND PLACEMENT note and keeps `percentile: null`.
// See CLS_BANDS below; figures and caveats:
// docs/research/round-4-social-connection-norms.md.
//
// Note the age gradient in C5: 11% of 16-24s score 8-9, falling to 6% of
// 65-74s. Younger adults are lonelier, so an older-adult norm is not merely the
// wrong sample for a 28-year-old — it slopes the wrong way. That is the
// empirical case for this aspect staying unranked.
//
// --- Why only WHO-5 is age-banded (researched 2026-07-30) ---
//
// Age stratification must come from the SOURCE, never from this project. Only
// one aspect has an age-banded table published with the norm it already cites,
// so only one is age-banded. Recorded so the research is not re-run:
//   - PHYSICAL: Thai activity by age IS published (Katewongsa 2021, 5 survey
//     waves), but the 2019 spread across bands is 70.8-76.0% — a 5-point
//     gradient. Not worth a mechanism. WHO-5's spread is ~40 points.
//     RE-CHECKED 2026-09-10 against Table 1 of the paper, because resting this
//     on the single most recent wave was the argument's weak point. It holds,
//     and more strongly than one wave can show: the gradient has CLOSED
//     monotonically across the series — 18-34 / 35-64 / 65+ sufficient MVPA
//     runs 67.4 / 68.9 / 53.2 in 2012 (a 15.7-point spread), then 11.7, 9.9,
//     6.8, and 5.2 points in 2015, 2017, 2018, 2019. So the flatness is a
//     trend rather than a quirk of the wave quoted above.
//     Note what that means, though: on SPA 2012 alone a 15.7-point gradient
//     WOULD have been worth a mechanism. This is a fact about Thailand in
//     2019, not a permanent property of the measure. If a later wave reopens
//     the gap, this decision should be reopened with it.
//   - RELATIONSHIPS: cannot be age-banded FOR A RANK, and still cannot be
//     ranked at all. (v43 does quote one age-stratified row — CLS Table C5,
//     the 8-9 band by age — but as a population fact beside a band placement,
//     never as a percentile. The paragraph below is about ranking.)
//     The only age-stratified loneliness prevalence found (Meta-Gallup 2023,
//     142 countries) is a SINGLE ITEM, not UCLA-3, with unpublished question
//     wording, and no Thailand break-out. The 2022 seven-country pilot does use
//     this app's three UCLA items verbatim but on a 4-point scale where the app
//     uses 3 (scoring.js:82), and reports country means as a chart, not a
//     distribution. Banding a UCLA-3 score against either is the cross-measure
//     conversion the research brief prohibits.
//   - FINANCE / BMI / FRUIT-VEG: no Thai age-stratified data exists. Thai
//     income by age was searched for specifically: NSO SES is household-level
//     and the LFS age tables carry participation, not earnings.

// --- WHO-5 population norms, by age band ---
//
// Kliem et al. 2025, "Psychometric evaluation and updated community norms of
// the WHO-5 well-being index, based on a representative German sample",
// Frontiers in Psychology 16:1592614, doi:10.3389/fpsyg.2025.1592614.
// N=2,515, ADM random-route representative sample, fielded June-October 2021.
//
// Table 2 verbatim. Caption: "Population based norms (cumulative percentiles)
// of the WHO-5 scores (total sample)." Table note: "All raw scores were
// multiplied by 4 in order to transform the original WHO-5 score range from 0
// to 25 to a standardized scale of 0-100, as recommended in the scoring
// guidelines; Values in square brackets indicate the 95% confidence interval
// based on 1,000 bootstrap samples." The published CIs are not stored: this
// module shows an indicative range by method, not per-cell statistics.
//
// These are RAW EMPIRICAL cumulative percentiles. No smoothing, shape-
// constrained or monotone model is claimed anywhere in the paper — so a tie
// between adjacent rows means literally zero respondents at that score, which
// is what made the errata below detectable.
//
// Rows are the score on the 0-100 scale, in steps of 4. `baseline.who5` is an
// integer 0-25 and score100 = who5 * 4, so EVERY reachable user score is an
// exact row. No interpolation, no curve fitting, no inference of any kind:
// this is the only benchmark in the file that reads a published number
// straight out and does no math on it.
//
// Printed bounds "<0.1" and ">99.9" are stored as 0.1 and 99.9 (toPercentile
// clamps to [1,99] regardless).
//
// TABLE_2_ERRATA — three cells are wrong in the published table and are stored
// REPAIRED. Because the values are unsmoothed, Table 2's columns must equal the
// n-weighted mix of Supplementary Table S11 (male) and S12 (female) using the
// age x gender counts in Table 1 — an exact identity for ECDFs. All 182 cells
// were checked: 179 reconcile to within 0.30 (mean 0.041). Three do not, and
// all three are exact duplicates of the cell directly above them in their own
// column, i.e. a cell-duplication error in production, at 7x/29x/62x the worst
// legitimate residual:
//     score 80, band 55-64: printed 63.2 -> reconciled 81.9  (off by 18.7)
//     score 76, band 65-74: printed 56.9 -> reconciled 65.7  (off by  8.8)
//     score 32, band 65-74: printed 10.4 -> reconciled 12.5  (off by  2.1)
// Score 80 (raw 20) is the modal score at 20.2% of the sample, so "zero of 487
// people aged 55-64" is arithmetically impossible. No erratum or corrigendum
// has been published. Storing the printed values would misreport the single
// most-populated cell in the table by 18.7 percentile points — a grade error.
// This is not modelling: it is the paper's own supplementary tables recombined
// by the paper's own Table 1 counts. Do NOT "correct" these three back to the
// printed values; tests/who5-norms.test.mjs pins them.
export const WHO5_PERCENTILE_TABLE = Object.freeze({
  0: { total: 0.3, a16: 0.1, a25: 0.1, a35: 0.3, a45: 0.2, a55: 0.6, a65: 0.1, a75: 0.8 },
  4: { total: 0.7, a16: 0.1, a25: 0.1, a35: 1.1, a45: 0.5, a55: 0.8, a65: 0.3, a75: 2.5 },
  8: { total: 1.4, a16: 0.1, a25: 0.5, a35: 1.6, a45: 0.5, a55: 1.6, a65: 1.3, a75: 4.6 },
  12: { total: 2.7, a16: 1.8, a25: 1.5, a35: 1.9, a45: 2.1, a55: 2.5, a65: 2.7, a75: 8.4 },
  16: { total: 3.9, a16: 1.8, a25: 2.8, a35: 2.7, a45: 3.2, a55: 3.5, a65: 4.3, a75: 10.5 },
  20: { total: 6.8, a16: 3.6, a25: 4.4, a35: 6.3, a45: 5.3, a55: 5.7, a65: 9.3, a75: 16.0 },
  24: { total: 8.0, a16: 3.6, a25: 5.1, a35: 7.4, a45: 6.7, a55: 7.0, a65: 10.1, a75: 18.9 },
  28: { total: 9.5, a16: 4.0, a25: 6.2, a35: 7.9, a45: 7.6, a55: 10.5, a65: 10.4, a75: 22.7 },
  32: { total: 11.3, a16: 5.8, a25: 7.7, a35: 9.5, a45: 9.0, a55: 11.3, a65: 12.5, a75: 27.7 }, // a65 repaired: see TABLE_2_ERRATA
  36: { total: 12.9, a16: 6.7, a25: 8.5, a35: 10.9, a45: 9.5, a55: 12.7, a65: 16.0, a75: 31.1 },
  40: { total: 15.7, a16: 9.3, a25: 9.8, a35: 12.5, a45: 12.0, a55: 15.6, a65: 20.2, a75: 36.1 },
  44: { total: 18.4, a16: 12.0, a25: 11.3, a35: 14.7, a45: 14.8, a55: 18.7, a65: 23.1, a75: 40.3 },
  48: { total: 21.3, a16: 15.6, a25: 14.1, a35: 18.0, a45: 17.3, a55: 20.7, a65: 27.4, a75: 42.4 },
  52: { total: 24.0, a16: 17.3, a25: 15.4, a35: 21.5, a45: 19.6, a55: 23.4, a65: 29.3, a75: 48.7 },
  56: { total: 27.2, a16: 22.2, a25: 17.5, a35: 24.0, a45: 24.0, a55: 26.7, a65: 31.4, a75: 52.5 },
  60: { total: 32.4, a16: 28.0, a25: 20.3, a35: 28.6, a45: 29.8, a55: 32.4, a65: 37.0, a75: 59.7 },
  64: { total: 36.0, a16: 30.2, a25: 22.9, a35: 33.0, a45: 32.6, a55: 36.6, a65: 41.0, a75: 64.7 },
  68: { total: 42.4, a16: 34.2, a25: 28.5, a35: 38.4, a45: 39.3, a55: 44.4, a65: 48.4, a75: 71.4 },
  72: { total: 49.5, a16: 40.4, a25: 33.9, a35: 46.3, a45: 46.0, a55: 53.0, a65: 56.9, a75: 75.6 },
  76: { total: 57.5, a16: 47.1, a25: 41.6, a35: 52.3, a45: 56.1, a55: 63.2, a65: 65.7, a75: 78.6 }, // a65 repaired: see TABLE_2_ERRATA
  80: { total: 77.7, a16: 63.1, a25: 68.1, a35: 76.3, a45: 79.7, a55: 81.9, a65: 81.6, a75: 91.2 }, // a55 repaired: see TABLE_2_ERRATA
  84: { total: 82.1, a16: 71.6, a25: 73.5, a35: 80.9, a45: 83.1, a55: 86.4, a65: 85.6, a75: 91.6 },
  88: { total: 86.9, a16: 81.8, a25: 79.2, a35: 84.7, a45: 87.5, a55: 90.8, a65: 89.4, a75: 94.5 },
  92: { total: 90.5, a16: 86.2, a25: 86.6, a35: 88.6, a45: 91.5, a55: 93.4, a65: 91.5, a75: 95.0 },
  96: { total: 92.0, a16: 87.1, a25: 87.4, a35: 90.5, a45: 93.3, a55: 95.1, a65: 93.6, a75: 95.8 },
  100: { total: 99.9, a16: 99.9, a25: 99.9, a35: 99.9, a45: 99.9, a55: 99.9, a65: 99.9, a75: 99.9 }
});

// Maps an age onto the SOURCE'S OWN band keys. `total` is the paper's own
// pooled column and is a first-class honest fallback, not a blank — same rule
// as the `unmeasured` status in criteria.js. Under-16 cannot occur (the app's
// minimum age is 18) but is handled rather than assumed away.
export function who5AgeBand(age) {
  const n = Number(age);
  if (!Number.isFinite(n) || n < 16) return "total";
  if (n < 25) return "a16";
  if (n < 35) return "a25";
  if (n < 45) return "a35";
  if (n < 55) return "a45";
  if (n < 65) return "a55";
  if (n < 75) return "a65";
  return "a75";
}

// Population labels as a map of LITERAL t() calls. A t(variable) is invisible
// to tests/i18n-coverage.test.mjs and would ship untranslated — the same rule
// views/methodology.js:60-69 follows.
//
// These say "the reference sample", not "German adults" (v42). Naming Germany
// at the point of the claim was noise: a Thai reader cannot act on it, and it
// was the loudest word on the card. It is NOT replaced with "general adults" —
// that would assert a universality this sample does not have, a stronger claim
// than the one being removed. "The reference sample" is true, neutral, and
// points at the methodology page, which still names Kliem et al., the German
// sample and the 25-country GSE pool exactly, under test. Thai-sourced
// populations stay named ("Thai adults", "Thai workers"): naming Thailand is
// informative to this app's reader in a way naming Germany is not.
const WHO5_POPULATION_LABELS = () => ({
  total: t("adults in the reference sample"),
  a16: t("adults aged 16-24 in the reference sample"),
  a25: t("adults aged 25-34 in the reference sample"),
  a35: t("adults aged 35-44 in the reference sample"),
  a45: t("adults aged 45-54 in the reference sample"),
  a55: t("adults aged 55-64 in the reference sample"),
  a65: t("adults aged 65-74 in the reference sample"),
  a75: t("adults aged 75 and over in the reference sample")
});

// --- MENTAL: WHO-5 vs community norms ---
//
// Takes `profile` for the user's age. Until v41 this ranked the score with
// normalCdf(score100, 67.56, 22.96), which assumed a normal distribution the
// WHO-5 does not have (the same paper reports Skew = -0.90). At score 68 that
// returned the ~51st percentile where the source's own pooled column says 42.4
// — an ~8-point error in the middle of the range, where most users sit. The
// table lookup removes that error and adds the age band on top of it.
function mentalBenchmark(profile, baseline) {
  if (!baseline || !Number.isFinite(baseline.who5)) return null;
  // Snap to the instrument's own range before indexing. A WHO-5 sum is an
  // integer 0-25 by construction, so this is a no-op for every score the app
  // can produce — but a hand-edited import carrying 17.5 or 99 would otherwise
  // miss the table and throw, taking the whole dashboard down with it. A
  // formula degraded quietly here; a lookup does not, so it is guarded.
  const raw = Math.min(25, Math.max(0, Math.round(baseline.who5)));
  const score100 = raw * 4; // 0-25 -> 0-100, an exact table row
  const band = who5AgeBand((profile || {}).age);
  const row = WHO5_PERCENTILE_TABLE[score100];
  const notes = [];
  if (Number.isFinite(baseline.st5)) {
    const stress = baseline.st5 <= 4 ? "no stress problem" : baseline.st5 <= 6 ? "possible stress problem" : "stress problem";
    notes.push(tp('ST-5 stress score {n}/15 — "{band}" band on the Thai DMH scale.', { n: baseline.st5, band: t(stress) }));
  }
  notes.push(band === "total"
    ? t("Percentile is read straight from a published WHO-5 percentile table — no representative Thai WHO-5 norm is published, so read it as indicative. The methodology page names the sample.")
    : t("Percentile is read straight from a published WHO-5 percentile table, from the row for your own age band — no representative Thai WHO-5 norm is published, so read it as indicative. The methodology page names the sample."));
  return {
    // Take the cell verbatim. Do not convert it to a mid-percentile rank, do
    // not average adjacent rows, do not adjust for the cumulative-vs-rank
    // convention: any such adjustment would make this project the source.
    // clampPercentile, not toPercentile: the cell is already on 0-100, and a
    // /100 * 100 round-trip loses the half (28.5 -> 28.4999… -> 28).
    percentile: clampPercentile(row[band]),
    method: "norms",
    population: WHO5_POPULATION_LABELS()[band],
    summary: tp("WHO-5 well-being {score}/100 vs general-population norms", { score: score100 }),
    notes,
    sources: [SOURCES.who5Norms, SOURCES.st5Dmh]
  };
}

// --- RELATIONSHIPS: measured, but deliberately NOT ranked ---
//
// This aspect returns a benchmark with NO percentile. Both of its instruments
// are normed on people a generation older than this app's users: UCLA-3 on the
// US Health and Retirement Study (ages 57-85) and LSNS-6 on European older
// adults. Ranking a working-age Thai adult against either is not a rough
// approximation — the population and the response scale are both wrong, and
// that objection stands on its own.
//
// An earlier version of this comment argued the DIRECTION of the UCLA bias from
// loneliness being "U-shaped across the lifespan". That claim is false and was
// removed in v41. Two independent Meta-Gallup datasets contradict it: the 2022
// seven-country pilot (Brazil, Egypt, France, India, Indonesia, Mexico, US;
// UCLA-3 on a 4-point scale) found NO notable age relationship in Egypt,
// France, India or Mexico, and where an effect existed — Brazil, Indonesia, US
// — the 65+ group was LESS lonely; the 2023 global release (142 countries,
// single item) reports very/fairly lonely at 27% for ages 19-29 against 17% for
// 65+. Nothing shows loneliness rising again in old age. The honest statement
// is that the UCLA norm's direction of error is UNKNOWN, not U-shaped — while
// working-age people carry workplace ties the LSNS norm never counted, which
// probably makes them look BETTER connected. An unquantified bias plus an
// unknown-direction one is not a percentile.
//
// What survives is everything that does not depend on a norming sample:
//   - the raw instrument readings, which the user answered and can act on;
//   - the LSNS-6 < 12 isolation cutoff, which is the instrument's OWN validated
//     threshold, published with the scale rather than derived from a sample.
// So the aspect still says something true and useful; it just stops claiming a
// rank it cannot support. `unranked` carries the reason, and every consumer
// surface renders it as an explicit disclosure, never as missing data.
// --- The one correctly-aged reference that exists: CLS band placement ---
//
// DCMS Community and Engagement Survey 2025/26, Table C4. England,
// adults 16+, Oct 2025-Mar 2026, unweighted base 160,813 — a general-population
// sample, not an older-adult one, which is the whole reason it is usable here.
//
// It asks THIS APP'S three UCLA items on THIS APP'S three-point coding
// (surveys.js UCLA_FREQ, 1-3) and sums them to the same 3-9 composite, so a
// user's raw score lands in a published band with no conversion. `below` is the
// cumulative share scoring strictly lower, obtained by adding the bands below
// it — addition only, never interpolation inside one.
//
// Three bands are exactly two cumulative points. That places a score; it cannot
// rank one. Turning this into a percentile would mean guessing where inside a
// band the user sits, which is the fabrication this whole aspect exists to
// refuse. `percentile` therefore stays null.
const CLS_BANDS = [
  { max: 4, share: 56, below: 0 },
  { max: 7, share: 35, below: 56 },
  { max: 9, share: 9, below: 91 }
];

// Table C5, published for the 8-9 band ONLY. There is no age breakdown of the
// other two bands to be had, so the app shows this line only to users who are
// in the 8-9 band, where it answers "is that unusual for someone my age?" with
// a printed number. Showing "10% of 25-34s score 8-9" to someone scoring 4
// would invite them to read a population fact as their own rank.
//
// The gradient is also the empirical case for this aspect staying unranked:
// 11% at 16-24 down to 6% at 65-74, then back up to 7% at 75+. Not monotonic,
// but younger adults are the lonelier group across almost the whole range, so
// the older-adult UCLA norm does not merely use the wrong sample — it slopes
// the wrong way. Note this does NOT resurrect the U-shape claim removed in v41
// (see below): one 7-vs-6 uptick in the oldest band of one country's survey is
// not loneliness rising again in old age, and it is not enough to rank on.
const CLS_LONELIEST_BY_AGE = [
  { max: 24, label: "16-24", share: 11 },
  { max: 34, label: "25-34", share: 10 },
  { max: 49, label: "35-49", share: 10 },
  { max: 64, label: "50-64", share: 8 },
  { max: 74, label: "65-74", share: 6 },
  { max: Infinity, label: "75 and over", share: 7 }
];

// Below the survey's own floor there is no row to quote, so nothing is quoted.
export function clsAgeRow(age) {
  const n = Number(age);
  if (!Number.isFinite(n) || n < 16) return null;
  return CLS_LONELIEST_BY_AGE.find(row => n <= row.max) || null;
}

// Each branch passes a LITERAL to tp() rather than a ternary, so
// tests/i18n-coverage.test.mjs can see all three strings.
function clsBandNote(ucla) {
  if (ucla <= CLS_BANDS[0].max) {
    return tp("A national survey of 160,813 adults in England publishes this same 3-9 score in three bands. Yours, {n}, is in the least-lonely band, where 56% of them sit; 44% score higher.", { n: ucla });
  }
  if (ucla <= CLS_BANDS[1].max) {
    return tp("A national survey of 160,813 adults in England publishes this same 3-9 score in three bands. Yours, {n}, is in the middle band, where 35% of them sit; 56% score lower and 9% score higher.", { n: ucla });
  }
  return tp("A national survey of 160,813 adults in England publishes this same 3-9 score in three bands. Yours, {n}, is in the loneliest band, where 9% of them sit; 91% score lower.", { n: ucla });
}

// `profile` is taken for the age row, mirroring mentalBenchmark above.
function relationshipsBenchmark(profile, baseline) {
  if (!baseline || !Number.isFinite(baseline.ucla) || !Number.isFinite(baseline.lsns)) return null;
  const notes = [
    tp("Loneliness (UCLA-3) {ucla}/9 — lower is better. Social network (LSNS-6) {lsns}/30 — higher is better.",
      { ucla: baseline.ucla, lsns: baseline.lsns }),
    tp(baseline.lsns < 12
      ? "LSNS-6 score {n}/30 is under the social-isolation cutoff of 12."
      : "LSNS-6 score {n}/30 is above the social-isolation cutoff of 12.", { n: baseline.lsns })
  ];

  // Shown unless the instrument is KNOWN not to have been answered — a
  // straight-lined or untouched UCLA is demoted to answered=false by
  // state.js, and a band built on the midpoint default would be invented.
  // Absent coverage flags mean "unknown" on pre-v25 saves, not "false"; those
  // saves already print the raw score in the note above, so placing that same
  // number in its published band claims nothing further.
  const uclaAnswered = !baseline.answered || baseline.answered.ucla !== false;
  if (uclaAnswered) {
    notes.push(clsBandNote(baseline.ucla));
    const ageRow = baseline.ucla > CLS_BANDS[1].max ? clsAgeRow((profile || {}).age) : null;
    if (ageRow) {
      notes.push(tp("In that survey {pct}% of adults aged {band} scored in this band.", { pct: ageRow.share, band: ageRow.label }));
    }
    notes.push(t("Three bands can say which band you are in. They cannot say where you rank, because that would mean guessing your position inside a band."));
  }

  return {
    percentile: null,
    unranked: t("Both scales are normed on older adults — UCLA-3 on US adults aged 57-85, LSNS-6 on European over-65s. No Thai working-age norm is published for either, so this app will not pretend to rank you on it. The closest all-ages reference, a national survey in England, publishes only three broad bands — enough to place your loneliness score, not to rank it. Your scores, that band and the isolation cutoff below are all real measurements."),
    method: "estimate",
    population: null,
    summary: t("Loneliness (UCLA-3) and social network (LSNS-6) — measured, not ranked"),
    notes,
    sources: uclaAnswered ? [SOURCES.ucla3, SOURCES.lsns6, SOURCES.clsLoneliness] : [SOURCES.ucla3, SOURCES.lsns6]
  };
}

// --- PERSONAL GOALS: self-efficacy vs 25-country norms ---
function personalGoalsBenchmark(baseline) {
  if (!baseline || !Number.isFinite(baseline.gse)) return null;
  // The deep section captures the full GSE-10, which matches the 25-country
  // norm exactly; without it we per-item-approximate from the GSE-6 short form.
  const deepGse = baseline.deep && Number.isFinite(baseline.deep.gse10);
  const perItem = deepGse ? baseline.deep.gse10 / 10 : baseline.gse / 6;
  const notes = [];
  if (Number.isFinite(baseline.grit)) {
    const deepGrit = baseline.deep && Number.isFinite(baseline.deep.grit12);
    notes.push(deepGrit
      ? tp("Grit {g}/5 from your full 12-item scale vs the ~3.4 adult reference point.", { g: (baseline.deep.grit12 / 12).toFixed(1) })
      : tp("Grit {g}/5 — the onboarding measure is the perseverance facet only (4 of the 8 Grit-S items), so this is indicative, not an exact match to the ~3.4 reference.", { g: (baseline.grit / 4).toFixed(1) }));
  }
  notes.push(deepGse
    ? t("Scored from your full 10-item GSE — a direct match to the published norm, no short-form approximation.")
    : t("Your 6-item GSE is compared per-item against 10-item GSE norms — a short-form approximation, not an exact match."));
  return {
    // Per-item comparison against the GSE-10 norm (29.55/10 items = 2.96,
    // SD 5.32/10 = 0.53). With the deep GSE-10 this is exact; the GSE-6 short
    // form is an approximation.
    percentile: toPercentile(normalCdf(perItem, 2.955, 0.532)),
    method: deepGse ? "distribution" : "estimate",
    // See the v42 note on WHO5_POPULATION_LABELS: the board says "the reference
    // sample", the methodology page still names the 25-country pool and N.
    population: t("adults in the reference sample"),
    summary: t("Self-efficacy (GSE) vs published adult norms, N=19,120"),
    notes,
    sources: [SOURCES.gseScholz, SOURCES.gritDuckworth]
  };
}

// --- SOCIAL CONTRIBUTION: giving participation vs CAF Thailand rates ---
//
// CORRECTION, v63. The three rates below were wrong from the day they were
// written, in two compounding ways, and both put numbers on screen.
//
// CAF's ranking table runs RANK / COUNTRY / INDEX SCORE / HELPED A STRANGER /
// DONATED MONEY / VOLUNTEERED. Thailand's row was read one column short, so the
// helped-a-stranger rate was recorded as "donated money" and the real donated
// figure was recorded as "helped a stranger" — the two were swapped. On top of
// that the values came from the 2023 edition while the label and URL both said
// 2024, so the citation pointed at a report that does not contain them:
//
//   2023 edition (2022 data): rank 38, score 45, stranger 52, donated 63, vol 19
//   2024 edition (2023 data): rank 14, score 52, stranger 64, donated 67, vol 24
//
// The old "52% donated" was Thailand's helped-a-stranger rate. The band floor
// built from it (100 - 52 = 48) was therefore 15 points too high, and every
// donor was told they stood above more of the population than they do. More
// Thais give than this file claimed, so giving distinguishes a person less.
// Correcting it moves some standings DOWN. That is the honest direction.
//
// STAGE 1 (cited). CAF Thailand, 2024 edition, 2023 data: 67% donated money,
// 24% volunteered, each measured over the PAST MONTH. Those two rates carve the
// population into three non-overlapping bands, and nothing a person answers can
// move them between bands:
//   volunteers      -> the top 24%                      [76, 99]
//   donates only    -> above the 33% who gave nothing,
//                      below the 24% who volunteer      [33, 75]
//   neither         -> the bottom 33%                   [ 2, 32]
//
// This series is FINISHED. CAF retired the World Giving Index after the 2024
// edition and replaced it with the World Giving Report, which measures share of
// income donated and volunteering HOURS, folds in religious giving, and excludes
// friends and family from its helping item. None of that is a participation
// rate, so none of it can carry these bands — the complement of "1.28% of
// income" is not a share of the population. Do not substitute it when this
// number starts to look old. If a better Thai participation rate ever appears,
// it replaces this outright; it does not get averaged with it.
// Giving as a share of income is capped at 5% — well under a tithe, and the
// point at which "gives regularly" stops being the interesting variable. That
// cap is the app's own choice, and it only positions WITHIN a band.
const SOCIAL_BANDS = {
  volunteers: [76, 99],
  donates: [33, 75],
  neither: [2, 32]
};
const GENEROUS_GIVING_SHARE = 0.05;

function socialContributionBenchmark(profile, baseline) {
  const donations = parseFloat(profile.monthlyDonations || 0);
  // `profile.income` — NOT the connector-only monthly-income key, which is a
  // Midori payload field (connections.js) and has never existed on a profile.
  // Reading it made `income` 0 for every user, so `share` below was always null
  // and the
  // 0.4-weighted giving-magnitude half of stage 2 never once executed: PTM
  // alone drove every placement. Fixed in v77; the comment describing the blend
  // had been describing dead code since the two-stage design shipped, and the
  // only test covering it set the wrong key in its own fixture, so it passed.
  const income = parseFloat(profile.income || 0);
  const donates = donations > 0;
  const volunteers = parseFloat(profile.volunteeringHours || 0) > 0;

  const key = volunteers ? "volunteers" : donates ? "donates" : "neither";
  const [floor, ceil] = SOCIAL_BANDS[key];
  // Pre-two-stage fixed values, used only when PTM was never answered. Left
  // untouched by the v63 band correction, and re-checked against the new edges:
  // 88 and 82 still sit inside [76, 99], 62 inside [33, 75], 24 inside [2, 32].
  // Had any fallen outside, positionInBand would have returned a percentile its
  // own band excludes.
  const fallback = volunteers ? (donates ? 88 : 82) : donates ? 62 : 24;

  // STAGE 2 (this app's own). The five PTM items carry helping, civic and
  // local behaviour; giving share carries magnitude, which the participation
  // rate deliberately ignores. Falls back to PTM alone when the share does not
  // apply, and to the band midpoint when the instrument was never answered.
  //
  // THE SHARE APPLIES TO DONORS ONLY, and `donations > 0` is why. When v77
  // fixed the field name this term read for the first time, and on its first
  // run it did something nobody intended: a NON-donor with an income on file
  // got share = 0, losing 40% of their measured intensity, while the identical
  // person with no income on file got share = null and kept all of it. A
  // volunteer who gives time but not money scored 90 with an income and 99
  // without. Reporting your income lowered your standing.
  //
  // That was also a double count. Not giving money is ALREADY priced, in stage
  // 1: it is what put this person in the volunteers-only or neither band
  // instead of a donor band. Charging it again inside the band paid the same
  // fact twice, which is the defect round 13 exists to catch.
  //
  // So the share now positions donors WITHIN their band by magnitude, which is
  // what it was written to do, and is silent for everyone else. A remaining
  // asymmetry is deliberate and much smaller: among donors, a token giver who
  // reports income does rank below one who does not, because magnitude is the
  // thing this term measures and without income it cannot be measured.
  // 4 points an item; six items since v177, five on a baseline without
  // `ptmItems` (the same rule as lfis below).
  const ptm = intensityOf((baseline || {}).ptm, ((baseline || {}).ptmItems || 5) * 4);
  const share = (income > 0 && donations > 0)
    ? Math.min(1, (donations / income) / GENEROUS_GIVING_SHARE)
    : null;
  const intensity = ptm === null ? null
    : share === null ? ptm
    : (0.6 * ptm) + (0.4 * share);

  const band = key === "volunteers"
    ? (donates
      ? "donates and volunteers — inside the 24% of Thais who volunteer"
      : "volunteers — inside the 24% of Thais who volunteer")
    : key === "donates"
      ? "donates — inside the 67% of Thais who gave money"
      // "last year" was wrong too: CAF asks about the past MONTH.
      : "no regular giving yet — 67% of Thais donated last month";

  return {
    percentile: positionInBand(floor, ceil, intensity, fallback),
    method: "threshold",
    population: t("Thai adults"),
    summary: tp("Giving participation: {band}", { band: t(band) }),
    notes: [
      t("Participation-rate placement, not an exact rank — CAF publishes yes/no rates, not amounts."),
      TWO_STAGE_NOTE()
    ],
    sources: [SOURCES.cafWgi]
  };
}

// --- ENVIRONMENT: single-use plastics vs Thai daily average ---
//
// STAGE 1 (cited). Plastic use per day, banded around the post-ban Thai
// average of ~3 pieces. The bands are contiguous and ordered, so a heavier
// plastic user can never be placed above a lighter one whatever else they do.
// Each band's midpoint reproduces the single fixed percentile this used to
// return (90, 78, 64, 50, 34, 20, 10), so the calibration is unchanged.
// `fallback` is the fixed percentile each band returned before the two-stage
// design, used when GEB was never answered.

// THE RANK IS GONE (v77). IT WAS A CURVE INVENTED AROUND A SINGLE NUMBER.
//
// This aspect returned a 2-99 percentile built from exactly one published
// figure: a post-ban Thai average of ~3 single-use pieces per day. There is no
// published per-person distribution of plastic use in Thailand — the comment
// below said so, while the code above it produced a seven-band ladder anyway.
// The bands were not derived from the anchor either; each midpoint was
// reverse-engineered to reproduce the fixed percentiles this used to return
// (90, 78, 64, 50, 34, 20, 10), so the numbers came first and the justification
// second. A mean is not a distribution, and one point cannot say whether a
// person using two pieces a day is at the 60th percentile or the 85th.
//
// A second problem the rank hid: anchoring a right-skewed count variable's MEAN
// at the 50th percentile assumes mean = median, which for counts like this is
// false — most people cluster low and a heavy tail pulls the average up.
//
// This follows relationshipsBenchmark and humanityFutureBenchmark: measure it,
// show every real number, refuse the rank. The plastic count, the GEB reading
// and the comparison against the ~3/day average are all real and all still
// shown — the population POSITION was the part that was not.
//
// PLASTIC_BANDS WAS DELETED, not kept. An earlier draft of this change said it
// "is kept: it still names which side of the Thai average a person falls on",
// which was false twice over: nothing referenced the constant any more, and the
// five bands below use their own cut-points (1/2/3/5) rather than its seven
// (0/1/2/3/5/7/inf). Leaving a comment claiming a dead constant was live is the
// same kind of stale copy this release exists to remove.
//
// Five bands, placed around the one published figure they can honestly rest on.
// The labels are LITERAL t() calls, not t(variable): tests/i18n-coverage.test.mjs
// scans for literal keys, so a band whose label is looked up dynamically would
// ship untranslated with the suite green (the rule is stated in
// views/methodology.js and in the coverage test's own header).
function plasticBandLabel(pieces) {
  if (pieces <= 1) return t("far below the ~3/day Thai average");
  if (pieces <= 2) return t("below the ~3/day Thai average");
  if (pieces <= 3) return t("around the ~3/day Thai average");
  if (pieces <= 5) return t("above the ~3/day Thai average");
  return t("far above the ~3/day Thai average");
}

function environmentBenchmark(profile, baseline) {
  const pieces = parseInt(profile.singleUsePlastics || 0);
  const notes = [
    tp("You report {pieces} single-use plastic pieces/day — {band}.",
      { pieces, band: plasticBandLabel(pieces) }),
    t("Banded around the post-plastic-ban Thai average; per-person distribution data is not published.")
  ];
  // The six GEB items — recycling, single-use avoidance, transit, energy
  // habits, eco-product choice — are still measured and still scored. They are
  // this app's own items on a frequency scale, with no population distribution
  // behind them either, so they cannot rescue the rank.
  const geb = (baseline || {}).geb;
  if (Number.isFinite(geb)) {
    notes.push(tp("Green everyday behavior {n}/24 across six habits — this app's own items, which have no published population distribution.", { n: geb }));
  }
  return {
    percentile: null,
    unranked: t("The only published Thai figure here is an average — about three single-use plastic pieces per person per day. An average can say which side of it you are on; it cannot say what share of people you are ahead of, because no per-person distribution of plastic use is published."),
    method: "estimate",
    population: null,
    summary: t("Single-use plastics and green habits — measured, not ranked"),
    notes,
    sources: [SOURCES.thaiPlastic]
  };
}

// --- HUMANITY'S FUTURE: long-term security vs Thai retirement coverage ---
//
// STAGE 1 (cited). Most Thai workers lack adequate retirement savings and ~2
// in 3 over-60s are ineligible for a social-security annuity, so holding
// long-term investments places a person above that majority. Two bands,
// non-overlapping — midpoints 71 and 28, matching the 70/30 this used to
// return.
//
// This aspect was the worst offender: a two-valued function of one checkbox,
// which meant the aspect carrying the app's "lift humanity up" thesis could
// only ever grade C or B, and every LFIS answer about legacy, philanthropy and
// long-horizon thinking changed the score but not the standing.
// `fallback` is the fixed 70/30 this returned before the two-stage design.
// THE RANK IS GONE, AND IT WAS AN INCOME PROXY (v64).
//
// Stage 1 used to be a two-band split on `profile.longTermInvestments`: holding
// a retirement product put you in [50, 92], not holding one put you in [8, 49].
// LFIS then positioned you inside whichever band the checkbox had already
// chosen — and the two-stage design is BAND-LOCKED, so stage 2 can never cross
// a stage-1 boundary. A farmer who had taught three children a trade and held a
// village together, with no pension, sat below every pension-holder in the
// country by construction, and nothing they answered could lift them out.
//
// The citation was never fake. Thai retirement coverage is a real published
// statistic — it just measures FINANCIAL SECURITY, while this aspect is about
// what a person leaves the people who come after them. A sound number
// answering the wrong question still ranks the wrong thing.
//
// The rank is removed rather than re-based, because there is nothing honest to
// re-base it on: round 7 looked for a Thai population distribution of purpose
// or generativity and found none. Both candidates its export returned failed
// verification — one contradicted this project's own verified round-2 finding
// on the TMHI-15, the other cited WVS Wave 7 variables that are demographic
// fields (Q262 is the respondent's age). See
// docs/research/round-7-purpose-generativity-aspects.md.
//
// This now follows relationshipsBenchmark above: measure it, show every real
// number, refuse the rank. `unranked` carries the reason, and every consumer
// already branches on a null percentile.
function humanityFutureBenchmark(profile, baseline) {
  const lfis = (baseline || {}).lfis;
  const notes = [
    t("Holding retirement investments no longer moves this aspect. That is a financial fact, and Finance is where this app scores financial facts.")
  ];
  // The raw reading is shown when there is one. The REASON for not ranking does
  // not depend on the instrument, so — unlike relationships, whose whole content
  // is its two instrument readings — this aspect still returns a benchmark on a
  // pre-baseline save. Withholding the explanation would leave the aspect
  // looking merely broken rather than deliberately unranked.
  if (Number.isFinite(lfis)) {
    // Same rule as the aspect bar: 4 points per item, and a save carrying no
    // `lfisItems` predates v65 and is on the 0-20 scale. Never substitute the
    // live instrument length for a baseline measured with a shorter one.
    const max = ((baseline || {}).lfisItems || 5) * 4;
    // The sentence ENUMERATES what the number contains, so it has to fork the
    // same way the denominator does. A pre-v65 baseline was measured on five
    // items and was never asked about maintaining; naming it there describes a
    // sixth answer that is not inside that sum. Found by reading the live site
    // with a v64-shaped save, not by any test — every fixture had prose and
    // denominator agreeing, so nothing ever compared the two.
    notes.unshift(max >= 24
      ? tp("Long-Term Future Index {n}/{max} — future skills, legacy, giving toward future generations, long-horizon planning, passing skills on, and maintaining what lasts.", { n: lfis, max })
      : tp("Long-Term Future Index {n}/{max} — future skills, legacy, giving toward future generations, long-horizon planning, and passing skills on. Taken before the maintaining item existed, so it is not counted in this total.", { n: lfis, max }));
  }
  return {
    percentile: null,
    unranked: t("No published Thai norm exists for purpose, legacy or generativity, so this app will not rank you on it."),
    method: "estimate",
    population: null,
    summary: t("Future orientation and legacy — measured, not ranked"),
    notes,
    sources: [SOURCES.thaiRetirement]
  };
}

// Returns {aspectKey: benchmark|null}. Survey-based aspects need
// state.baseline (raw instrument sums stored at onboarding) and return
// null for saves made before it existed.
export function getAllBenchmarks(state) {
  const profile = state.profile || {};
  const baseline = state.baseline || null;
  const set = {
    finance: financeBenchmark(profile),
    physical: physicalBenchmark(profile),
    // Takes `profile` for the age band its published percentile table is
    // stratified by, mirroring socialContributionBenchmark below.
    mental: mentalBenchmark(profile, baseline),
    // Takes `profile` for the same reason mental does: the one age-stratified
    // row its cited source publishes (CLS Table C5).
    relationships: relationshipsBenchmark(profile, baseline),
    personalGoals: personalGoalsBenchmark(baseline),
    // These three take `baseline` too: their cited sources publish
    // participation rates, not distributions, so the instrument sums are what
    // give the percentile any resolution inside the cited band.
    socialContribution: socialContributionBenchmark(profile, baseline),
    environment: environmentBenchmark(profile, baseline),
    humanityFuture: humanityFutureBenchmark(profile, baseline)
  };
  // Attach an indicative percentile range to every computable benchmark in one
  // place (immutably) so each *Benchmark function stays focused on its score.
  // Deep-verified aspects get the narrower band.
  //
  // An UNRANKED benchmark (relationships) has no percentile, so it gets no
  // range: a margin around a number that does not exist would be exactly the
  // precision theater this module refuses. Consumers must branch on the
  // percentile being finite, never assume `range` is present.
  const deepDone = (baseline && baseline.deepDone) || {};
  const withRanges = {};
  for (const [key, b] of Object.entries(set)) {
    if (!b) {
      withRanges[key] = null;
      continue;
    }
    const verified = !!deepDone[key];
    withRanges[key] = Number.isFinite(b.percentile)
      ? { ...b, range: percentileRange(b.percentile, b.method, verified), verified }
      : { ...b, range: null, verified };
  }
  return withRanges;
}

// Unique source list across a benchmark set, for the citations card.
export function collectSources(benchmarks) {
  const seen = new Set();
  const list = [];
  Object.values(benchmarks).forEach(b => {
    if (!b) return;
    b.sources.forEach(src => {
      if (!seen.has(src.url)) {
        seen.add(src.url);
        list.push(src);
      }
    });
  });
  return list;
}
