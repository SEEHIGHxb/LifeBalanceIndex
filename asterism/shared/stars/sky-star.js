// The night sky (owner, round 20, 2026-11-28): stars do not hang in a place's daytime sky. Each place has a
// star glass (star-glass.js); clicking it lifts the view up into a night sky where every finished place's
// star shines, above where that place sits on the world map. A star not yet watched lights now, star by
// star and then its lines, and its keeper names it (the lines approved in round 20). Clicking a star opens
// your character's card (star-card.js). Until brief 20's painting, the sky itself is a stand-in: a soft
// night gradient with small stars drawn by code.
// The ending (2026-11-28): when the eighth star lights, faint lines join your eight stars into your
// asterism and Lumi says the ending (A2's, approved in both languages on 2026-11-02).
import { PLACES } from "../places.js";
import { starsSeen, markStarSeen } from "../progress.js";
import { openDirectRoute } from "../direct-route.js";
import { characterForChat, allCharacterStrings } from "./characters.js";
import { patternSvg } from "./patterns.js";
import { createStarCard, CARD_WORDS } from "./star-card.js";

const OPEN_MS = 900;     // the lift into the sky
const CLOSE_MS = 400;    // the fade back down
const LIGHT_MS = 4200;   // a new star: the lift, then star by star, then its lines
const ENDING_MS = 6500;  // after the last star: time to read its keeper's line, then Lumi's ending
const JOIN_GAP = 5;      // px the asterism's line keeps clear of a star's name
const DUST = 120;        // the small background stars of the stand-in sky
// Where each place's star hangs, in % of the sky: above where the place sits on map 2, fitted under the title.
const SLOTS = { highlands: [14, 36], workshop: [40, 28], lookout: [68, 22], market: [31, 58],
  crossroads: [60, 52], "still-water": [86, 50], commons: [22, 80], wildwood: [70, 80] };
// The keepers' naming lines, by chat (approved in round 20).
const NAMING = {
  mental: { keeper: "Nim", line: "Look up. Your star is lit: {thing}, for the {name}." },
  finance: { keeper: "Lumi", line: "Look up, your star is out: {thing}, for the {name}!" },
  // The six regions' keepers (2026-11-28, approved in round 22 with their Thai).
  physical: { keeper: "Kao", line: "Look up! There's your star: {thing}, for the {name}!" },
  relationships: { keeper: "Aun", line: "Look up, dear. Your star is lit: {thing}, for the {name}." },
  personalGoals: { keeper: "Fah", line: "Look up! Your star is lit: {thing}, for the {name}." },
  socialContribution: { keeper: "Pun", line: "Look, look! Your star is out: {thing}, for the {name}!" },
  environment: { keeper: "Ton", line: "Up there. Your star: {thing}, for the {name}." },
  humanityFuture: { keeper: "Tawan", line: "Look up. Your star is lit: {thing}, for the {name}." }
};
const WORDS = ["Your stars", "{n} of {m} lit", "Talk with each place's keeper to light its star.", "Not lit yet",
  "Your star: {name}", "A new star is waiting.", "See your star"];
const REGIONS = PLACES.filter((p) => SLOTS[p.id]);
// Your asterism: the eight stars joined in a ring, round the sky.
const ASTERISM = ["commons", "highlands", "workshop", "lookout", "still-water", "wildwood", "crossroads", "market"];
// Lumi's ending (A2's ending.js: line and buttons approved in both languages, 2026-11-02).
const ENDING = { keeper: "Lumi", line: "Look up. That's you, all of it. Come back whenever you change.",
  results: "See your results", keep: "Keep exploring", portrait: "c1-lumi-5.webp" };
const ASSETS = new URL("../../assets/", import.meta.url);
const FIT_GAP = 10;      // px kept clear between the stars, the heading and the low boxes
const MIN_FIT = 0.55;    // the smallest the star patterns shrink to make room (their names do not)

// The line through your eight patterns (drawn by joinStars() once they have their places).
function asterismSvg() {
  return `<svg class="night-asterism" aria-hidden="true" focusable="false"><path d=""/></svg>`;
}
// The parts of the way from a to b outside every box ([l, t, r, b]), as path commands.
function clearOf([ax, ay], [bx, by], boxes) {
  const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2));
  let d = "", drawing = false;
  for (let i = 0; i <= steps; i++) {
    const x = ax + ((bx - ax) * i) / steps, y = ay + ((by - ay) * i) / steps;
    const clear = !boxes.some(([l, t, r, b]) => x > l && x < r && y > t && y < b);
    if (clear) d += `${drawing ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    drawing = clear;
  }
  return d;
}

// The chats whose star is ready but has not been watched lighting yet.
export function freshStars() {
  const seen = starsSeen();
  return REGIONS.filter((p) => p.chat && !seen.includes(p.chat) && characterForChat(p.chat)).map((p) => p.chat);
}

// Brief 20's painted night sky (places/stars/, cut by tools/cut-star-glasses.py). Codex painted four;
// 4 is the pick (the quietest behind the patterns), and ?sky=1..4 shows any of them to compare.
const SKY_DIR = new URL("../../places/stars/", import.meta.url);
const SKY_PICK = 4;
const PLATE = [1672, 941];                    // the paintings' size; each covers the sky from its bottom centre
const MOONS = { 4: [1563, 47, 1598, 86] };    // the painted moon in the top corner (painting px: l, t, r, b)
const MOON_GAP = 12;                          // px kept between the moon and the Back button
function skyPick() {
  const asked = Number(new URLSearchParams(location.search).get("sky"));
  return [1, 2, 3, 4].includes(asked) ? asked : SKY_PICK;
}
function skyUrl() { return new URL(`night-sky-${skyPick()}.webp`, SKY_DIR).href; }

// The stand-in sky's small stars (shown until the painting loads, or if it can't): the same scatter
// every time (a seeded walk), none behind the words in
// the top corners (the title and count, the back button).
const CLEAR = [[0, 0, 220, 120], [820, 0, 1000, 100]];   // in the 1000 x 560 view
function dustSvg() {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const dots = Array.from({ length: DUST }, (_, i) => {
    const [x, y, r] = [rand() * 1000, rand() * 470, 0.6 + rand() * 1.4];
    const opacity = 0.35 + rand() * 0.55;
    if (CLEAR.some(([l, t, rr, b]) => x > l && x < rr && y > t && y < b)) return "";
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" style="--i:${i % 9}" opacity="${opacity.toFixed(2)}"/>`;
  }).join("");
  return `<svg class="night-dust" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${dots}</svg>`;
}

// t: the page's translator; here: this page's place id; backLabel: the back button's words, already
// translated; onChange: a star was watched lighting (the glass stops glowing); onClose: the sky is gone again.
// Gives { open, close, isOpen, state }.
// endingFace: Lumi's portrait for her ending line, when she wears another outfit where the sky opens (the
// Star Dial, brief 34); her Market "kind" face otherwise.
export function createNightSky({ t, reduced, here, backLabel, endingFace = ENDING.portrait, onChange = () => {}, onClose = () => {} }) {
  const card = createStarCard(t);
  let root = null, opener = null, timer = null, lightTimer = null, endingTimer = null;
  // The painting starts loading with the page, so it is ready by the first look up.
  const plate = new Image();
  plate.addEventListener("error", () => console.warn("The night sky painting could not load; the stand-in sky stays."));
  plate.src = skyUrl();

  // Puts the painting behind the sky once it has loaded (the stand-in shows until then).
  function paint(el) {
    const show = () => { el.style.setProperty("--night-plate", `url("${plate.src}")`); el.classList.add("is-painted"); };
    if (plate.complete && plate.naturalWidth) show();
    else plate.addEventListener("load", show, { once: true });
  }

  function build() {
    const el = document.createElement("div");
    el.className = `night-sky${reduced ? " is-reduced" : ""}`;
    paint(el);
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "night-title");
    el.innerHTML = `${dustSvg()}<div class="night-clouds" aria-hidden="true"></div>${asterismSvg()}
      <header class="night-head">
        <div class="night-heading"><h2 id="night-title"></h2><p class="night-count"></p><p class="night-hint"></p></div>
        <button type="button" class="lumi-button night-back"></button>
      </header>
      <p class="night-said" hidden></p>
      <ul class="night-slots"></ul>
      <section class="night-ending" aria-labelledby="night-ending-name" hidden>
        <img class="night-ending-face" alt="" src="${new URL(endingFace, ASSETS).href}" />
        <div class="night-ending-box">
          <p class="night-ending-name" id="night-ending-name"></p>
          <p class="night-ending-line"></p>
          <div class="night-ending-actions">
            <button type="button" class="lumi-button" data-act="results"></button>
            <button type="button" class="lumi-button is-quiet" data-act="keep"></button>
          </div>
        </div>
      </section>
      <p class="night-live sr-only" aria-live="polite"></p>`;
    el.querySelector(".night-back").addEventListener("click", close);
    el.querySelector("[data-act=results]").addEventListener("click", () => openDirectRoute(t, "Your results"));
    el.querySelector("[data-act=keep]").addEventListener("click", endEnding);
    el.addEventListener("keydown", (e) => {
      // Esc first puts the ending away (the sky stays), then comes back down from the sky. The direct
      // way's card, opened over the ending, takes its own Esc.
      if (e.key === "Escape" && document.querySelector(".route-card:not(.place-card):not([hidden])")) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (endingOpen()) endEnding(); else close(); return; }
      if (e.key !== "Tab") return;
      const stops = [...el.querySelectorAll("button")].filter((b) => !b.closest("[hidden]"));
      const i = stops.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === stops.length - 1) { e.preventDefault(); stops[e.shiftKey ? stops.length - 1 : 0].focus(); }
    });
    document.body.append(el);
    return el;
  }

  // The stars fit between the heading and whatever sits low in the sky (the keeper's line, or Lumi's
  // ending with her portrait), so none is hidden under them on any window (round 1 review: the ending
  // covered the Wildwood's star). The ring keeps its shape: the slots' heights are mapped into the room
  // left, and the star patterns shrink (down to MIN_FIT; their names keep their size) only as much as it
  // takes for no two stars' drawings and names to overlap.
  // The Back button keeps clear of the painted moon (round 1 review: it sat on it): where the two would
  // meet on this window, the button moves to the moon's left.
  function clearMoon(sky) {
    const back = root.querySelector(".night-back"), moon = MOONS[skyPick()];
    back.style.removeProperty("margin-right");
    if (!moon) return;
    const s = Math.max(sky.width / PLATE[0], sky.height / PLATE[1]);
    const ox = (sky.width - PLATE[0] * s) / 2, oy = sky.height - PLATE[1] * s;
    const [l, t, r, b] = moon.map((v, i) => (i % 2 ? oy : ox) + v * s);
    const at = back.getBoundingClientRect(), x0 = at.left - sky.left, x1 = at.right - sky.left;
    const y0 = at.top - sky.top, y1 = at.bottom - sky.top;
    if (x0 < r + MOON_GAP && x1 > l - MOON_GAP && y0 < b + MOON_GAP && y1 > t - MOON_GAP) {
      back.style.marginRight = `${Math.round(x1 - (l - MOON_GAP))}px`;
    }
  }

  function fitStars() {
    const sky = root.getBoundingClientRect();
    if (!sky.height) return;
    clearMoon(sky);
    const list = root.querySelector(".night-slots"), slots = [...list.children];
    const ending = root.querySelector(".night-ending"), said = root.querySelector(".night-said");
    // The ending is measured (unseen) from the start, when it will come, so the stars never jump.
    const willEnd = root.classList.contains("has-asterism") && ending.hidden && endingTimer;
    if (willEnd) { ending.style.visibility = "hidden"; ending.hidden = false; }
    const low = [ending, said].filter((el) => !el.hidden).map((el) => el.getBoundingClientRect().top);
    if (willEnd) { ending.hidden = true; ending.style.removeProperty("visibility"); }
    const top = root.querySelector(".night-head").getBoundingClientRect().bottom - sky.top + FIT_GAP;
    const bottom = Math.min(sky.height - FIT_GAP, ...low.map((y) => y - sky.top - FIT_GAP));
    const ys = REGIONS.map((p) => SLOTS[p.id][1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let fit = 1, at = [];
    for (; ; fit = Math.max(MIN_FIT, fit - 0.05)) {
      list.style.setProperty("--fit", fit.toFixed(2));
      const sizes = slots.map(drawnSize);
      const half = Math.max(...sizes.map(([, h]) => h)) / 2;
      const span = Math.max(0, bottom - top - 2 * half);
      at = REGIONS.map((p) => [SLOTS[p.id][0] / 100 * sky.width, top + half + (SLOTS[p.id][1] - y0) / (y1 - y0) * span]);
      const clear = at.every(([x, y], i) => at.every(([u, v], j) => j <= i ||
        Math.abs(x - u) >= (sizes[i][0] + sizes[j][0]) / 2 + FIT_GAP || Math.abs(y - v) >= (sizes[i][1] + sizes[j][1]) / 2 + FIT_GAP));
      if (clear || fit <= MIN_FIT) break;
    }
    if (fit >= 1) list.style.removeProperty("--fit");
    const tops = at.map(([, y]) => (100 * y / sky.height).toFixed(2));
    slots.forEach((li, i) => { li.style.top = `${tops[i]}%`; });
    if (root.classList.contains("has-asterism")) joinStars();
  }
  // Your asterism: from each pattern's star nearest its two neighbours to the next one's, passing no name
  // (round 3 review: it ran between the pattern and its name, touching neither, and through the names).
  function joinStars() {
    const sky = root.getBoundingClientRect(), svg = root.querySelector(".night-asterism");
    const middle = (el) => { const r = el.getBoundingClientRect(); return [(r.left + r.right) / 2 - sky.left, (r.top + r.bottom) / 2 - sky.top]; };
    const slotOf = (id) => root.querySelector(`.night-slot[data-place="${id}"]`);
    const arts = ASTERISM.map((id) => middle(slotOf(id).querySelector(".night-art")));
    const far = ([x, y], [u, v]) => Math.hypot(x - u, y - v), n = ASTERISM.length;
    const joints = ASTERISM.map((id, i) => {
      const way = (at) => far(at, arts[(i + n - 1) % n]) + far(at, arts[(i + 1) % n]);
      return [...slotOf(id).querySelectorAll(".star")].map(middle).reduce((best, at) => (way(at) < way(best) ? at : best));
    });
    const names = [...root.querySelectorAll(".night-name, .night-place")].map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);   // its words, not its line
      const r = range.getBoundingClientRect();
      return [r.left - sky.left - JOIN_GAP, r.top - sky.top - JOIN_GAP / 2, r.right - sky.left + JOIN_GAP, r.bottom - sky.top + JOIN_GAP / 2];
    });
    svg.setAttribute("viewBox", `0 0 ${sky.width} ${sky.height}`);
    svg.firstChild.setAttribute("d", joints.map((at, i) => clearOf(at, joints[(i + 1) % n], names)).join(""));
  }
  // What a slot draws (its pattern or ring, its name and place), without the button's empty padding.
  function drawnSize(li) {
    const rects = [...li.querySelectorAll(".night-art, .night-name, .night-place, .night-dim, .night-dim-name")].map((el) => el.getBoundingClientRect());
    return [Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left)),
      Math.max(...rects.map((r) => r.bottom)) - Math.min(...rects.map((r) => r.top))];
  }

  // One place's spot in the sky: its star (a button that opens the card) once its chat is finished,
  // else a faint point.
  function slot(place, lighting) {
    const li = document.createElement("li");
    li.className = "night-slot";
    li.dataset.place = place.id;
    const [x, y] = SLOTS[place.id];
    Object.assign(li.style, { left: `${x}%`, top: `${y}%` });
    const c = place.chat ? characterForChat(place.chat) : null;
    if (!c) {
      li.classList.add("is-dim");
      li.innerHTML = `<span class="night-dim" aria-hidden="true"></span><span class="night-dim-name" aria-hidden="true"></span><span class="sr-only"></span>`;
      li.querySelector(".night-dim-name").textContent = t(place.name);
      li.lastChild.textContent = `${t(place.name)}: ${t("Not lit yet")}`;
      return li;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = `night-star${lighting ? " is-lighting" : ""}`;
    button.dataset.chat = place.chat;
    button.innerHTML = `<span class="night-art">${patternSvg(c.pattern)}</span><span class="night-name"></span><span class="night-place"></span>`;
    button.querySelector(".night-name").textContent = t(c.name);
    button.querySelector(".night-place").textContent = t(place.name);
    button.setAttribute("aria-label", `${t("Your star: {name}", { name: t(c.name) })}, ${t(place.name)}`);
    button.addEventListener("click", () => card.open(c, { place: place.name, opener: button }));
    li.append(button);
    return li;
  }

  // The keeper's line for a star lighting now: this place's keeper first, else the first new one.
  // The line with the character's name kept in one piece: Thai has no spaces, so a line could end inside it.
  function unbroken(words, name) {
    const at = words.lastIndexOf(name);
    if (!name || at < 0) return [words];
    return [words.slice(0, at), Object.assign(document.createElement("span"), { className: "night-said-name", textContent: name }), words.slice(at + name.length)];
  }

  function naming(fresh) {
    const speaker = REGIONS.find((p) => p.id === here && fresh.includes(p.chat)) ?? REGIONS.find((p) => fresh.includes(p.chat));
    if (!speaker) return null;
    const c = characterForChat(speaker.chat), n = NAMING[speaker.chat];
    return n ? { chat: speaker.chat, keeper: t(n.keeper), name: t(c.name), words: t(n.line, { thing: t(c.thing), name: t(c.name) }) } : null;
  }

  // The ending: Lumi under your asterism, with the direct way and "Keep exploring".
  const endingOpen = () => Boolean(root && !root.querySelector(".night-ending").hidden);
  let newest = null;   // the chat whose star lit last
  function wordEnding() {   // before it shows, so fitStars() measures it as it will be (round 3 review: the stars jumped)
    const box = root.querySelector(".night-ending");
    box.querySelector(".night-ending-name").textContent = t(ENDING.keeper);
    box.querySelector(".night-ending-line").textContent = t(ENDING.line);
    box.querySelector("[data-act=results]").textContent = t(ENDING.results);
    box.querySelector("[data-act=keep]").textContent = t(ENDING.keep);
  }
  function showEnding() {
    const box = root.querySelector(".night-ending");
    root.querySelector(".night-said").hidden = true;
    box.hidden = false;
    endingTimer = null;
    fitStars();
    root.querySelector(".night-live").textContent = `${t(ENDING.keeper)}: ${t(ENDING.line)}`;
    box.querySelector("[data-act=results]").focus({ preventScroll: true });
  }
  function endEnding() {
    clearTimeout(endingTimer);
    root.querySelector(".night-ending").hidden = true;
    (root.querySelector(`.night-star[data-chat="${newest}"]`) ?? root.querySelector(".night-star") ?? root.querySelector(".night-back")).focus({ preventScroll: true });
  }

  // Lifts the view into the sky. Stars not yet watched light now, and a keeper names one. When the last
  // of the eight lights, the asterism draws and Lumi says the ending.
  // opener: where focus goes back to.
  function open({ opener: from = document.activeElement } = {}) {
    root ??= build();
    clearTimeout(timer);
    clearTimeout(lightTimer);
    clearTimeout(endingTimer);
    root.querySelector(".night-ending").hidden = true;
    const fresh = freshStars();
    const lit = REGIONS.filter((p) => p.chat && characterForChat(p.chat));
    const whole = lit.length === REGIONS.length, completing = whole && fresh.length > 0;
    root.classList.toggle("has-asterism", whole);
    root.classList.toggle("is-completing", completing && !reduced);
    root.querySelector("h2").textContent = t("Your stars");
    root.querySelector(".night-count").textContent = t("{n} of {m} lit", { n: lit.length, m: REGIONS.length });
    root.querySelector(".night-hint").textContent = t("Talk with each place's keeper to light its star.");
    root.querySelector(".night-hint").hidden = whole;   // nothing left to light
    root.querySelector(".night-back").textContent = backLabel;
    root.querySelector(".night-slots").replaceChildren(...REGIONS.map((p) => slot(p, !reduced && fresh.includes(p.chat))));
    const said = root.querySelector(".night-said"), live = root.querySelector(".night-live");
    const named = naming(fresh);
    said.hidden = !named;
    live.textContent = "";
    if (named) {
      said.replaceChildren(Object.assign(document.createElement("b"), { textContent: named.keeper }), " ", ...unbroken(named.words, named.name));
      setTimeout(() => { live.textContent = `${named.keeper}: ${named.words}`; }, reduced ? 50 : OPEN_MS);
    }
    fresh.forEach(markStarSeen);
    if (fresh.length) onChange();
    opener = from;
    document.body.classList.add("is-sky");
    root.classList.remove("is-closing");
    root.classList.toggle("is-opening", !reduced);
    root.hidden = false;
    if (!reduced) {
      timer = setTimeout(() => root.classList.remove("is-opening"), OPEN_MS);
      if (fresh.length) lightTimer = setTimeout(() => root.querySelectorAll(".is-lighting").forEach((b) => b.classList.remove("is-lighting")), LIGHT_MS);
    }
    const first = root.querySelector(`.night-star[data-chat="${named?.chat}"]`) ?? root.querySelector(".night-star") ?? root.querySelector(".night-back");
    first.focus({ preventScroll: true });
    // The same wait with reduced motion: it takes the movement away, not the time to read the keeper's line.
    newest = named?.chat ?? null;
    wordEnding();
    endingTimer = completing ? setTimeout(showEnding, ENDING_MS) : null;
    fitStars();
  }

  function close() {
    if (!root || root.hidden || root.classList.contains("is-closing")) return;
    card.close();
    clearTimeout(timer);
    clearTimeout(endingTimer);
    root.querySelector(".night-ending").hidden = true;
    const done = () => {
      root.hidden = true;
      root.classList.remove("is-closing", "is-opening");
      document.body.classList.remove("is-sky");
      opener?.focus?.({ preventScroll: true });
      onClose();
    };
    if (reduced) return done();
    root.classList.add("is-closing");
    timer = setTimeout(done, CLOSE_MS);
  }

  const isOpen = () => Boolean(root && !root.hidden);
  addEventListener("resize", () => { if (isOpen()) fitStars(); });
  const placesOf = (sel) => (root ? [...root.querySelectorAll(sel)].map((b) => b.closest("li").dataset.place) : []);
  return {
    open,
    close,
    isOpen,
    // Test hook: { open, lit: place ids, lighting: place ids, dim: place ids, said, card: the open card's name or null }.
    state: () => ({
      open: isOpen(),
      lit: placesOf(".night-star"),
      lighting: placesOf(".night-star.is-lighting"),
      dim: placesOf(".night-slot.is-dim .night-dim"),
      said: root && !root.querySelector(".night-said").hidden ? root.querySelector(".night-said").textContent : null,
      card: card.isOpen() ? card.element().querySelector(".star-name").textContent : null,
      asterism: Boolean(root?.classList.contains("has-asterism")),
      ending: endingOpen()
    })
  };
}

// Every string the sky, its stars and the card can show (for the pages' missing-Thai check).
export function starStrings() {
  return [...WORDS, ...CARD_WORDS, ...Object.values(NAMING).flatMap((n) => [n.keeper, n.line]), ...allCharacterStrings(),
    ...REGIONS.map((p) => p.name), ENDING.keeper, ENDING.line, ENDING.results, ENDING.keep];
}
