// Static cross-file consistency guards (same approach as the i18n coverage
// guard): facts that live in more than one file must agree, and a mismatch
// must fail CI rather than ship.
//
//   1. Plastics unit: the onboarding question, the scoring bands, the
//      benchmark, and every display string are all in pieces/DAY. The
//      question label drifting back to "per Week" (the original review
//      finding) silently zeroes honest answers, so the unit is pinned here.
//   2. Release version: APP_VERSION, the ?v=N cache busters, and the service
//      worker's CACHE_NAME must all agree. This is not cosmetic. ui.js was
//      once a 1,400-line monolith and is now a barrel over views/*.js — an
//      identical URL serving completely different code. A browser still
//      holding ui.js?v=21 from before that split keeps running the monolith,
//      so a half-bumped release ships a torn app to returning users only,
//      which no amount of local testing would catch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { APP_VERSION } from "../version.js";
import { lfisWeight, FINANCE_INCOME_WEIGHT, FINANCE_WELLBEING_WEIGHT } from "../scoring.js";
import { getAllBenchmarks } from "../benchmarks.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Every file that renders or scores user-facing text.
function sourceFiles() {
  const rootJs = readdirSync(root).filter(f => f.endsWith(".js"));
  const viewJs = existsSync(join(root, "views"))
    ? readdirSync(join(root, "views")).map(f => join("views", f)).filter(f => f.endsWith(".js"))
    : [];
  return [...rootJs, ...viewJs, "index.html"];
}

const read = f => readFileSync(join(root, f), "utf8");

test("plastics are asked, scored, and displayed in pieces per DAY everywhere", () => {
  const sources = sourceFiles().map(f => ({ f, src: read(f) }));

  // The question itself must be phrased per day…
  // (since v120 a tally of what "a usual day" brings, counted "{n} pieces a day"; since v175 each thing counted).
  const asksPerDay = sources.some(({ src }) => src.includes("How many of each does a usual day bring you?") && src.includes("{n} pieces a day"));
  assert.ok(asksPerDay, "the plastic tally must ask about a usual day and count pieces a day");

  // …and no file may reintroduce a weekly phrasing for plastics.
  for (const { f, src } of sources) {
    assert.ok(
      !/plastic[^"'`]*per week/i.test(src),
      `${f}: plastics phrased per week — the scoring bands and Thai-average benchmark are daily`
    );
  }
});

test("every ?v=N cache buster matches APP_VERSION", () => {
  // Any ?v=<digits> in the files that reference versioned assets. privacy.html
  // was left out of this list for six releases and silently drifted to ?v=27,
  // serving a stale stylesheet to anyone who opened it — a page omitted from
  // the guard is a page nobody notices going stale.
  //
  // app.js is no longer on the list: its one ?v= was the import of ui.js, the
  // barrel of every screen, and the screens now load on demand
  // (view-loader.js). The screens never carried a version of their own; the
  // service worker revalidates every module (sw.js).
  for (const f of ["index.html", "privacy.html"]) {
    const found = [...read(f).matchAll(/\?v=(\d+)/g)].map(m => m[1]);
    assert.ok(found.length > 0, `${f}: expected at least one ?v=N cache buster`);
    for (const v of found) {
      assert.equal(v, APP_VERSION, `${f}: ?v=${v} drifted from APP_VERSION ${APP_VERSION}`);
    }
  }
});

test("the service worker is registered at a versioned URL", () => {
  // THIS FAILS ON THE DEFECT, and the defect is one a release cannot see.
  //
  // `/sw.js` is served through a CDN that answered `cf-cache-status: HIT` with
  // `Cache-Control: max-age=14400`. With a bare `register("./sw.js")` the
  // browser's update check fetched that cached copy, found it identical to the
  // worker it already had, and installed nothing -- so the previous worker kept
  // serving its own precache and the new release was invisible for four hours
  // while the HTML from the edge already asked for it. v82 shipped that way.
  //
  // A version in the script URL makes it a new URL per release, which the CDN
  // has nothing to hit. Reverting to a bare path would restore a bug whose only
  // symptom is "the deploy did nothing", days after the commit that caused it.
  // release.js since v195: app.js and the places in asterism/ both call it.
  const src = read("release.js");
  const call = src.match(/serviceWorker[\s\S]{0,80}?\.register\(\s*([^,)]+)/);
  assert.ok(call, "release.js no longer registers a service worker");
  assert.match(read("app.js"), /keepFresh\(\)/, "app.js no longer calls it");
  assert.match(
    call[1], /\$\{APP_VERSION\}/,
    "the service worker script URL must carry ${APP_VERSION}. A bare \"./sw.js\" is " +
    "cached by the CDN, so the browser never sees a new worker and the release " +
    "does not reach anyone already using the app."
  );
  assert.match(
    src, /updateViaCache:\s*"none"/,
    "register() must pass updateViaCache: \"none\" so the browser's own HTTP cache " +
    "cannot hold the worker script either"
  );
});

test("the service worker CACHE_NAME matches APP_VERSION", () => {
  const src = read("sw.js");
  const found = [...src.matchAll(/lifequest-v(\d+)/g)].map(m => m[1]);
  assert.ok(found.length > 0, "sw.js: expected a lifequest-vN CACHE_NAME");
  for (const v of found) {
    assert.equal(v, APP_VERSION, `sw.js: CACHE_NAME v${v} drifted from APP_VERSION ${APP_VERSION}`);
  }
  // A stale CACHE_NAME leaves the old cache live; a stale ?v= inside the shell
  // list precaches a URL the page never requests.
  for (const v of [...src.matchAll(/\?v=(\d+)/g)].map(m => m[1])) {
    assert.equal(v, APP_VERSION, `sw.js: APP_SHELL ?v=${v} drifted from APP_VERSION ${APP_VERSION}`);
  }
});

test("the footer version the user sees comes from APP_VERSION, not a literal", () => {
  // index.html ships a placeholder, but applyChromeTranslations must overwrite
  // it from the constant — otherwise the footer can silently claim a version
  // the code isn't.
  assert.match(
    read("app.js"),
    /setText\("footer-version",\s*tp\("Version \{v\}",\s*\{\s*v:\s*APP_VERSION\s*\}\)\)/,
    "app.js must render the footer version from APP_VERSION"
  );
});

test("the service worker precaches every module in the graph", () => {
  // The shell list is hand-maintained. A module added to views/ but forgotten
  // here still works online and breaks only offline — the exact bug a local
  // check never sees. cache.addAll is atomic, so a path that 404s would also
  // silently disable the whole offline shell.
  const shell = read("sw.js");
  const missing = sourceFiles()
    .filter(f => f.endsWith(".js") && f !== "sw.js")
    .map(f => f.split("\\").join("/"))
    .filter(f => !shell.includes(`"./${f}"`));
  assert.deepEqual(missing, [], `sw.js APP_SHELL is missing: ${missing.join(", ")}`);
});

// --- v77: THREE STALE CONSTANTS THAT NO TEST COULD SEE -------------------
//
// Each of these was a weight or a field name left behind by an earlier release.
// All three survived every existing test, because each test either exercised a
// different code path or manufactured the shape the broken code expected. They
// are pinned here together, as one class of defect: a number that must agree
// with another number in a different file.
//
// THESE ARE DRIFT GUARDS, NOT THE PRIMARY TESTS. A regex over source text
// cannot tell a right weight from a wrong one — it only proves the two sites
// still read the same named constant. The behaviour is asserted where it
// belongs, and those are the tests that would fail on a wrong number:
//   * the CFPB-10 weight -> tests/deep-carry.test.mjs
//   * the lfisWeight delta -> tests/weekly.test.mjs
//   * the giving-share field -> tests/benchmarks.test.mjs
// Keep both: the behavioural test catches a wrong value, this catches the
// literal creeping back in beside the constant.

test("the deep CFPB-10 swap uses the SAME well-being weight as the composite", () => {
  // v69 reweighted finance to 0.15/0.85. deepAssessmentScore kept the pre-v69
  // 0.4 until v77, so completing the full 10-item CFPB -- the app's own
  // "Verified" tier -- moved the score by less than half of what the same
  // instrument moves at onboarding. More evidence counted for less.
  const src = readFileSync(join(root, "scoring.js"), "utf8");
  const composite = src.match(/\(FINANCE_INCOME_WEIGHT \* S_income\) \+ \(FINANCE_WELLBEING_WEIGHT \* S_wellbeing\)/);
  assert.ok(composite, "the composite must read its weights from the named constants");
  const deep = src.match(/currentScore \+ FINANCE_WELLBEING_WEIGHT \* \(DEEP_NORM\.cfpb10/);
  assert.ok(deep, "the deep swap must read the SAME constant, never a literal");
  assert.equal(FINANCE_INCOME_WEIGHT + FINANCE_WELLBEING_WEIGHT, 1,
    "the two finance weights must sum to 1.0");
});

test("humanityFuture deltas use the same per-term weight as the composite", () => {
  // v65 added the sixth LFIS item and moved the per-term weight from 0.25 to
  // 0.2. Both delta sites kept 0.25, overstating every post-v65 user's weekly
  // and profile-edit shifts on this aspect by 25%. scoring.js carries a comment
  // warning about exactly this ("the v64 grit removal showed what happens when
  // a weight chain lives as a bare literal in more than one file") -- and then
  // contained the bug it warned about, for twelve versions.
  assert.equal(lfisWeight(6), 0.2, "a v65+ baseline is on five terms at 0.2");
  assert.equal(lfisWeight(5), 0.25, "a pre-v65 baseline is on four terms at 0.25");
  assert.equal(lfisWeight(undefined), 0.25, "a baseline with no stored count predates v65");

  const src = readFileSync(join(root, "scoring.js"), "utf8");
  assert.equal(src.match(/\(0\.25 \* 0\.5\) \* \(futureStudyScore/g), null,
    "no delta site may hardcode the pre-v65 0.25 again");
  assert.equal((src.match(/lfisWeight\(baseline && baseline\.lfisItems\) \* 0\.5/g) || []).length, 2,
    "both delta sites must route through lfisWeight");
});

test("the giving-share term reads a field that profiles actually carry", () => {
  // socialContributionBenchmark read `profile.monthlyIncome` -- a Midori
  // connector payload key that has never existed on a profile -- so `share` was
  // always null and the 0.4-weighted giving-magnitude half of stage 2 never ran
  // for any real user. The one test covering it set monthlyIncome in its own
  // fixture, manufacturing the field and passing on a shape production never
  // produces. This asserts against the real field name.
  const src = readFileSync(join(root, "benchmarks.js"), "utf8");
  assert.equal(src.match(/profile\.monthlyIncome/g), null,
    "benchmarks.js must not read the connector-only monthlyIncome key");

  const profile = {
    income: 20000, region: "Provinces", volunteeringHours: 0,
    singleUsePlastics: 3, longTermInvestments: false
  };
  const baseline = { ptm: 10, geb: 12, lfis: 10 };
  const token = getAllBenchmarks({ profile: { ...profile, monthlyDonations: 50 }, baseline });
  const generous = getAllBenchmarks({ profile: { ...profile, monthlyDonations: 1500 }, baseline });
  assert.ok(generous.socialContribution.percentile > token.socialContribution.percentile,
    "giving magnitude must move the standing when income is on the profile");
});

test("the browser CI runs is the one package.json declares, exactly", () => {
  // Third mirrored fact, added in v79. The smoke and e2e flows are the only
  // check that the app BOOTS, and which Chromium they boot is decided by the
  // Playwright version. package.json declared ^1.56.0 while CI installed
  // 1.49.1, and because the project ships no lockfile the caret was never a
  // pin: nothing reconciled the two, and nothing would have noticed if the
  // range had started resolving somewhere else entirely. A drifting browser
  // does not fail loudly -- it fails on whichever PR is open the day a new
  // release lands, in a job whose failure looks like the PR's fault.
  const ci = read(".github/workflows/ci.yml");
  const declared = JSON.parse(read("package.json")).devDependencies.playwright;
  const installed = ci.match(/npm install --no-save playwright@(\S+)/);

  assert.ok(installed, "the CI smoke job no longer installs playwright by an explicit version");
  assert.equal(declared, installed[1],
    "package.json and the CI smoke job disagree on the Playwright version");
  assert.match(declared, /^\d+\.\d+\.\d+$/,
    "the Playwright version must be exact -- with no lockfile a range is not a pin");
});


test("no research round doc can be lying about whether it is finished", () => {
  // FOURTH MIRRORED FACT, added after round 3. A round's status lives in two
  // places -- the doc's own header, and whether the work is actually done --
  // and those drifted apart for six weeks. round-3-age-stratified-norms.md
  // read "OPEN -- not yet answered" while its answer sat processed and shipped
  // inside benchmarks.js, under a heading naming the very date the brief was
  // written. Nothing was wrong with the research; the file was simply wrong
  // about itself, and an auditor reading the directory would have concluded a
  // high-priority round had been dropped.
  //
  // This cannot check "is the work done" -- no test can. What it CAN do is
  // force the claim to be declared in two places, so closing a round means
  // editing this list and opening one means the same. A status line that
  // drifts now fails CI instead of quietly misinforming the next reader.
  const dir = join(root, "docs", "research");
  const docs = readdirSync(dir).filter(f => /^round-.*\.md$/.test(f)).sort();
  assert.ok(docs.length >= 16, "the round docs moved or vanished");

  // Every round currently OPEN. Empty is the correct state: every round is
  // either closed or explicitly PARTLY CLOSED with its open asks written down.
  const DECLARED_OPEN = new Set([]);

  const open = [];
  for (const f of docs) {
    const text = readFileSync(join(dir, f), "utf8");
    // Accepts "Status:" and the bold "**Status:**" the round-2 pair uses.
    const status = text.match(/^\*{0,2}Status:?\*{0,2}\s*(.+)$/m);
    assert.ok(status, `${f} carries no Status line -- a round doc must say whether it is finished`);
    if (/^\*{0,2}OPEN\b/i.test(status[1].trim())) open.push(f);
  }

  const undeclared = open.filter(f => !DECLARED_OPEN.has(f));
  assert.deepEqual(undeclared, [],
    `these docs say OPEN but are not declared open in this test: ${undeclared.join(", ")}`
    + " -- either the round is finished and its status is stale, or add it to DECLARED_OPEN");

  const stale = [...DECLARED_OPEN].filter(f => !open.includes(f));
  assert.deepEqual(stale, [],
    `DECLARED_OPEN names rounds that are no longer OPEN: ${stale.join(", ")}`
    + " -- remove them, so this list keeps meaning something");
});
