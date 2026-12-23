// The painted places joined to the app, walked in a browser. Run in CI by
// .github/workflows/ci.yml, not by `node --test` (it needs a server).
//
//   A. a computer's first visit   -> the places' welcome, the Star Dial; what
//                                    Lumi is told is in the journey's form, and
//                                    what the form is told is in Lumi's chat
//   B. the ninth chat finished    -> the app has its Overview, the place leads
//                                    to its own area, the chat opens on its recap
//   C. Erase                      -> the welcome again, no answer left behind
//   D. offline                    -> a place seen before opens, one that was
//                                    not says so, and the app itself opens
//   E. a phone                    -> keeps the app's own Landing
//
// A runs in English with motion, B in Thai with reduced motion.
// Usage: node tests/places-e2e.mjs <base-url>
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { chromium } from "playwright";

const BASE = process.argv[2] || "http://127.0.0.1:8181";
const COMPUTER = { viewport: { width: 1440, height: 900 } };
const problems = [];
const browser = await chromium.launch();

function watch(context, flow, { offline = () => false, base = BASE } = {}) {
  context.on("page", (page) => {
    page.on("pageerror", (err) => problems.push(`${flow} uncaught: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !offline()) problems.push(`${flow} console.error: ${msg.text()}`);
    });
    page.on("response", (res) => {
      if (res.status() >= 400) problems.push(`${flow}: HTTP ${res.status()} ${res.url()}`);
    });
    page.on("request", (req) => {
      const url = new URL(req.url());
      if (url.protocol.startsWith("http") && url.origin !== new URL(base).origin) problems.push(`${flow}: went off this address: ${req.url()}`);
    });
  });
}

// Polled from here: the pages' rules refuse the string eval waitForFunction uses.
async function until(page, what, test, arg, timeout = 30000) {
  for (const end = Date.now() + timeout; Date.now() < end;) {
    if (await page.evaluate(test, arg).catch(() => false)) return;
    await page.waitForTimeout(50);
  }
  throw new Error(`waited ${timeout / 1000} s for ${what} at ${page.url()}`);
}

async function arrive(page, id) {
  await until(page, `the place ${id}`, (place) => window.region?.id === place, id);
  await page.evaluate(() => window.region.ready);
}

// The keeper is the first stop for Tab. Enter hurries a line along.
async function talkUntil(page, selector) {
  await page.focus('[data-place="keeper"]');
  await page.keyboard.press("Enter");
  const shown = page.locator(`.lumi-chat:not([hidden]) ${selector}`);
  for (let i = 0; i < 40 && !(await shown.isVisible()); i++) {
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);
  }
  await shown.waitFor({ timeout: 2000 });
  return shown;
}

// The open chat answered to its end: the first choice each time, or a 1.
async function answerAll(page) {
  const chat = (selector) => page.locator(`.lumi-chat:not([hidden]) ${selector}`);
  for (let i = 0; i < 120 && !(await chat(".lumi-result").isVisible()); i++) {
    const typed = await chat(".lumi-input").count();
    if (typed) await chat(".lumi-input").fill("1");
    await page.keyboard.press(!typed && (await chat(".lumi-choices").isVisible()) ? "1" : "Enter");
    await page.waitForTimeout(80);
  }
  await chat(".lumi-result").waitFor({ timeout: 2000 });
}

const stored = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const text = (page) => page.evaluate(() => document.body.innerText);

// Every chat answered (each question's first choice, the smallest number),
// but the chat `left`, not begun.
async function answerAllBut(page, left) {
  await page.evaluate(async (notBegun) => {
    const { AREAS } = await import(new URL("./shared/questionnaire/areas.js", location.href).href);
    const chats = {};
    for (const [chat, area] of Object.entries(AREAS)) {
      if (chat === notBegun) continue;
      const answers = {};
      for (const group of area.groups) {
        group.items.forEach((raw, i) => {
          const item = typeof raw === "string" ? {} : raw;
          const options = item.options ?? group.options;
          answers[`${group.key}-${i + (group.first ?? 1)}`] = options ? options[Math.min(i % 3, options.length - 1)].v : (item.input.min ?? 1);
        });
      }
      chats[chat] = { index: 0, answers, done: true };
    }
    localStorage.setItem("asterism-progress", JSON.stringify({ version: 1, chats }));
  }, left);
}

// --- A. a first visit ---------------------------------------------------------
try {
  const context = await browser.newContext(COMPUTER);
  watch(context, "A");
  const page = await context.newPage();
  await page.goto(`${BASE}/`);
  await page.waitForURL(/\/asterism\/welcome\.html/);
  await until(page, "the welcome", () => Boolean(window.welcome));
  await page.click("#begin");
  await arrive(page, "star-dial");
  const entry = await talkUntil(page, ".lumi-input");
  // The age by its line first, then by the box.
  const line = page.locator(".lumi-chat:not([hidden]) .nl-range");
  const at = await line.boundingBox();
  await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
  const dragged = Number(await entry.inputValue());
  if (Math.abs(dragged - 57.5) > 2) problems.push(`A: the middle of the age line gave ${dragged}`);
  await entry.fill("41");
  await page.keyboard.press("Enter");
  await until(page, "the age to be kept", () => JSON.parse(localStorage.getItem("asterism-progress"))?.chats.opening.answers["about-2"] !== undefined);
  // On to the app's own form, from the chat.
  await page.keyboard.press("Escape");
  await page.goto(`${BASE}/#/journey`);
  await page.waitForSelector("#onboarding-form");
  const typed = await page.evaluate(() => [document.getElementById("onb-age").value, document.querySelector("#onb-page-0 .nl-range")?.getAttribute("aria-valuetext")]);
  if (typed.join() !== "41,41") problems.push(`A: the journey opened with "${typed}", not what Lumi was told`);
  await page.fill("#onb-age", "42");
  await page.waitForTimeout(500);
  await page.goto(`${BASE}/asterism/place.html?place=star-dial`);
  await arrive(page, "star-dial");
  const dial = (await page.evaluate(() => window.region.map.states())).find((s) => s.id === "star-dial");
  if (dial?.key !== "half") problems.push(`A: the map says the Star Dial is "${dial?.text}"`);
  const again = await page.evaluate(async () => (await import(new URL("./shared/progress.js", location.href).href)).savedChat("opening").answers["about-2"]);
  if (Number(again) !== 42) problems.push(`A: the chat has the age ${again}, not the journey's 42`);
  if (/mock-?up/i.test(await text(page))) problems.push("A: a page calls itself a mock-up");
  await context.close();
} catch (err) {
  problems.push(`A (first visit): ${err.message}`);
}

// --- A2. numbers told to the keepers, shown in the form's own week, steps and counts ---
try {
  const context = await browser.newContext({ ...COMPUTER, reducedMotion: "reduce" });
  watch(context, "A2");
  const page = await context.newPage();
  await page.goto(`${BASE}/privacy.html`);
  await page.evaluate(() => localStorage.setItem("asterism-progress", JSON.stringify({ version: 1, seen: [], chats: {
    physical: { index: 9, done: false, answers: { "activity-1": 2, "activity-2": 35, "activity-3": 0, "activity-5": 7, "activity-6": 30 } },
    personalGoals: { index: 3, done: false, answers: { "learning-1": 3 } },
    socialContribution: { index: 3, done: false, answers: { "giving-1": 500, "giving-2": 3 } },
    environment: { index: 7, done: false, answers: { "plastics-1": 12 } }
  } })));
  const GIVEN = "2,35,0,0,7,30,3,500,3,12";
  const shown = () => page.evaluate(() => ["vig-days", "vig-mins", "mod-days", "mod-mins", "walk-days", "walk-mins", "learning", "donations", "volunteer", "plastics"]
    .map((id) => document.getElementById(`onb-${id}`).value).join());
  const open = async () => {
    await page.goto(`${BASE}/#/journey`);
    await page.waitForSelector("#onboarding-form");
    await page.waitForTimeout(300);
  };
  await open();
  const first = await shown();
  const painted = await page.evaluate(() => [document.querySelectorAll('[data-easy="week"] .wk-cell input:checked').length,
    document.querySelector('input[name="onb-vig-mins-len"]:checked')?.value, document.querySelector('input[name="onb-plastics-last"]')?.checked].join());
  if (first !== GIVEN || painted !== "9,35,true") problems.push(`A2: the form shows ${first} (${painted}), not what the keepers were told`);
  // Typing anywhere saves the draft; the same answers come back after a reload.
  await page.evaluate(() => document.getElementById("onb-water").dispatchEvent(new Event("input", { bubbles: true })));
  await page.waitForTimeout(600);
  await page.reload();
  await page.waitForSelector("#onboarding-form");
  await page.waitForTimeout(300);
  if ((await shown()) !== GIVEN) problems.push(`A2: after a reload the form shows ${await shown()}`);
  await page.click("#onb-resume-clear");
  const cleared = await shown();
  if (cleared.replace(/,/g, "") !== "") problems.push(`A2: Start over left ${cleared}`);
  await context.close();
} catch (err) {
  problems.push(`A2 (the keepers' numbers in the form): ${err.message}`);
}

// --- B, C. finishing in the places, then Erase ----------------------------------
try {
  const context = await browser.newContext({ ...COMPUTER, reducedMotion: "reduce" });
  await context.addInitScript(() => localStorage.setItem("lifequest_lang", "th"));
  watch(context, "B");
  const page = await context.newPage();
  await page.goto(`${BASE}/asterism/place.html?place=wildwood`);
  await arrive(page, "wildwood");
  await answerAllBut(page, "environment");
  await page.reload();
  await arrive(page, "wildwood");
  if (await stored(page, "lifequest_state")) problems.push("B: the app was handed the answers with a chat still open");
  await talkUntil(page, ".lumi-choices");
  await answerAll(page);
  await page.keyboard.press("Escape");
  await until(page, "the answers to reach the app", () => JSON.parse(localStorage.getItem("lifequest_state"))?.onboarded === true);
  const first = await stored(page, "lifequest_state");
  if (first.profile.name !== "Guest") problems.push(`B: nobody was asked a name, yet the app has "${first.profile.name}"`);
  await page.reload();
  await arrive(page, "wildwood");
  // Finished: the chat opens on its recap at once.
  await talkUntil(page, ".lumi-result");
  const said = await page.evaluate(() => ({ thai: window.region.missingThai(), lang: document.documentElement.lang }));
  if (said.lang !== "th" || said.thai.length) problems.push(`B: without Thai: ${JSON.stringify(said)}`);
  await page.click('.lumi-chat:not([hidden]) [data-act="direct"]');
  await page.waitForURL(/#\/aspect\/environment$/);
  await page.waitForSelector('#brand-home[href="#/welcome"]', { state: "attached" });
  if ((await stored(page, "lifequest_state")).baseline.timestamp !== first.baseline.timestamp) problems.push("B: the answers were handed over twice");

  await page.goto(`${BASE}/#/profile`);
  await page.click("#btn-reset-data");
  await page.click(".btn-reset-confirm");
  await page.waitForURL(/\/asterism\/welcome\.html/);
  const left = await page.evaluate(() => ["asterism-progress", "lifequest_draft_onboarding"].filter((k) => localStorage.getItem(k)));
  const state = await stored(page, "lifequest_state");
  if (left.length || state?.onboarded) problems.push(`C: after Erase there is still ${left.join(", ") || "a finished journey"}`);
  await context.close();
} catch (err) {
  problems.push(`B/C (finishing, erasing): ${err.message}`);
}

// --- D. offline -----------------------------------------------------------------
// The browser's own offline switch does not reach a service worker's requests,
// so this flow has a server of its own and closes it. Its name is not plain
// localhost, where sw.js asks the network first: this is the worker as shipped.
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
async function ownServer() {
  const root = new URL("..", import.meta.url);
  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://127.0.0.1");
    try {
      const body = await readFile(new URL(`.${pathname.endsWith("/") ? `${pathname}index.html` : pathname}`, root));
      res.writeHead(200, { "Content-Type": TYPES[extname(pathname) || ".html"] ?? "application/octet-stream" }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((up) => server.listen(0, "127.0.0.1", up));
  const close = () => new Promise((down) => {
    server.close(down);
    server.closeAllConnections();
  });
  return { base: `http://asterism.localhost:${server.address().port}`, close };
}

try {
  let offline = false;
  const { base, close } = await ownServer();
  const context = await browser.newContext({ ...COMPUTER, reducedMotion: "reduce" });
  watch(context, "D", { offline: () => offline, base });
  const page = await context.newPage();
  await page.goto(`${base}/asterism/welcome.html`);
  await until(page, "the offline worker", () => Boolean(navigator.serviceWorker.controller));
  await page.goto(`${base}/asterism/place.html?place=star-dial`);
  await arrive(page, "star-dial");
  await page.waitForLoadState("networkidle");
  offline = true;
  await close();
  if (await page.evaluate(() => fetch("./README.md").then(() => true, () => false))) problems.push("D: the server is still answering");
  await page.reload();
  await arrive(page, "star-dial");
  await page.goto(`${base}/asterism/place.html?place=market`);
  await page.waitForSelector("#load-error", { timeout: 30000 });
  await page.goto(`${base}/#/journey`);
  await page.waitForSelector("#onboarding-form");
  await context.close();
} catch (err) {
  problems.push(`D (offline): ${err.message}`);
}

// --- E. a phone -------------------------------------------------------------------
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  watch(context, "E");
  const page = await context.newPage();
  await page.goto(`${BASE}/`);
  await page.waitForSelector(".landing");
  if (page.url().includes("/asterism/")) problems.push("E: a phone was sent to the places");
  await context.close();
} catch (err) {
  problems.push(`E (phone): ${err.message}`);
}

await browser.close();
if (problems.length) {
  console.error("PLACES E2E FAILED:");
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log("places e2e passed: the welcome, one set of answers, the hand-over, Erase, offline, and the phone's Landing");
