// The first page's scene, the Hill of Low Stars (AGREEMENT.md sections 92, 93): eight unlit stars float low over a hilltop
// at dusk and Lumi stands among them. Every thing in it is its own painted piece (brief 57, cut by tools/hill-cut.py into
// kit/hill) and moves by itself: each blade, tuft, stem and flower in rig.js's wind, each star on its own slow swell, the
// clouds, the seeds in the air, a moth. Lumi looks up at the stars, turns, sees you and holds out a hand (brief 58).
import { createSprings, windAt } from "../places/rig.js";

const KIT = new URL("kit/hill", import.meta.url).href;
const img = (name, more = "") => `<img src="${KIT}/${name}.webp" alt="" ${more}>`;

// Where each floats: x, y (share of the scene), size (share of its height), near (how far it slides). As in the painting:
// two near ones at the edges, two middling, four far.
const STARS = [[0.09, 0.5, 0.17, 1], [0.29, 0.33, 0.1, 0.6], [0.46, 0.2, 0.055, 0.3], [0.63, 0.29, 0.065, 0.35],
  [0.81, 0.22, 0.1, 0.6], [0.92, 0.47, 0.15, 1], [0.73, 0.5, 0.075, 0.4], [0.13, 0.23, 0.05, 0.3]];   // all below the buttons at the top
const CLOUDS = [["cloud-1", -10, 55, 46, 0.12], ["cloud-5", 55, 57, 48, 0.18], ["cloud-3", 27, 61.5, 24, 0.1]];   // left %, top %, width %, how far it slides
// What grows: piece, x %, foot % of the height, its height % of the scene, 1 = turned to the other side. The hilltop's own
// painted grass stays with it; these stand in front of Lumi's hill, thick at both corners, with clear ground between.
const CORNERS = [
  ["blade-5", 4, 101, 27], ["blade-3", 11, 102, 23], ["blade-1", 1, 103, 25], ["blade-2", 15, 104, 19], ["tuft-2", 3, 103, 17], ["tuft-4", 17, 104, 14],
  ["stem-1", 8, 101, 14], ["stem-2", 21, 103, 11], ["tuft-5", 26, 104, 10],
  ["blade-5", 97, 101, 26, 1], ["blade-3", 90, 103, 20, 1], ["blade-1", 99, 103, 24, 1], ["blade-4", 86, 104, 15, 1], ["tuft-6", 96, 104, 16], ["tuft-3", 84, 104, 12, 1], ["stem-4", 91, 102, 13]
];
const FLOWERS = [["white-1", 6, 89, 7.5], ["white-3", 14, 94, 7], ["gold-1", 11.5, 86, 4.2], ["white-2", 22, 97, 6], ["gold-3", 27, 95, 4], ["gold-2", 2, 96, 4.6],
  ["white-3", 88, 93, 6.5], ["gold-1", 94, 88, 4.4], ["gold-2", 83, 96.5, 4], ["white-1", 97.5, 97, 6]];   // the bloom's middle; its stem is hidden in the leaves
const TURF = [["tuft-1", 31, 83.5, 4.5], ["tuft-3", 72, 84.5, 4.6], ["tuft-4", 62, 90, 5.4], ["tuft-2", 38, 92, 5.6], ["tuft-6", 21, 87, 5], ["tuft-5", 80, 89, 5]];
const SEEDS = [["seed-1", 0.13, 0.62, 0], ["seed-3", 0.09, 0.72, 11], ["seed-5", 0.16, 0.5, 23], ["seed-2", 0.11, 0.8, 31], ["seed-6", 0.08, 0.58, 40]];   // piece, size, height it drifts at, seconds later

const grows = ([name, x, foot, tall, turned], i, kind, z) => `<span class="blade" data-kind="${kind}" data-x="${x}" data-tall="${tall}" style="left:${x}%;top:${foot}%;height:${tall}%;z-index:${z}">${img(name, turned ? 'class="turned"' : "")}</span>`;

// Your asterism, once all eight are lit: round the sky from star to star, crossing nothing.
const RING = [7, 2, 4, 5, 6, 3, 1, 0];
const threads = () => `<svg class="threads" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">${RING.map((n, i) => {
  const [x1, y1] = STARS[n], [x2, y2] = STARS[RING[(i + 1) % RING.length]];
  return `<line style="--i:${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
}).join("")}</svg>`;

// Lumi's painted poses: 1 looking up at the stars, 2 turning, 3 seeing you, 4 a hand held out, 5 the same with a smile.
// [seconds from the start, pose]; then every BLINK seconds the smile, for SMILE seconds.
const GREETING = [[0, 1], [1.8, 2], [2.02, 3], [2.6, 4]], WATCHING = [[0, 1], [3.1, 2], [3.32, 5], [5.2, 4]], ENDING = [[0, 1], [7.4, 2], [7.62, 5], [9.6, 4]];
const BLINK = 7, SMILE = 1.3, POSES = [1, 2, 3, 4, 5], AT_REST = 4;
const poseAt = (t, story) => {
  const [since, pose] = story.findLast(([from]) => t >= from), last = story.at(-1)[0];
  return t > last && (t - last) % BLINK > BLINK - SMILE ? { pose: 5, since: t - ((t - last) % BLINK) + BLINK - SMILE } : t > last + BLINK ? { pose, since: t - ((t - last) % BLINK) } : { pose, since };
};

// lit: which of the eight are lit, in order; keys: their colours; lumi: whether they stand there. rising: the star that
// comes up to the middle of the sky now, lights there and goes back among the others; joined: the eight are joined.
export const hillScene = ({ lit, keys, lumi = true, rising = -1, joined = false }) => `<div class="scene hill">
  <picture class="sky-back"><source media="(orientation: landscape) and (min-width: 900px)" srcset="${KIT}/sky-wide.webp">${img("sky-tall")}</picture>
  <div class="far-stars">${Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 37 + 11) % 100}%;top:${(i * 23 + 5) % 44}%;--d:${(i % 5) * 0.9}s"></i>`).join("")}</div>
  ${CLOUDS.map(([n, x, y, w, near]) => img(n, `class="bank" data-near="${near}" style="left:${x}%;top:${y}%;width:${w}%"`)).join("")}
  ${img("ridge", 'class="land ridge" data-near="0.12"')}${img("village", 'class="land village" data-near="0.3"')}<div class="land crest">${img("crest")}</div>
  ${joined ? threads() : ""}
  ${STARS.map(([x, y, s, near], i) => `<span class="low-star${lit[i] ? " lit" : ""}${i === rising ? " rising" : ""}" data-near="${near}" data-n="${i}" style="left:${x * 100}%;top:${y * 100}%;height:${s * 100}%;--key:${keys[i]}">${i === rising ? img("star") : ""}${lit[i] ? img(`star-${i + 1}`, 'class="glass"') : img("star")}</span>`).join("")}
  ${TURF.map((p, i) => grows(p, i, "blade", 2)).join("")}
  ${lumi ? `<div class="keeper lumi" data-story="${rising < 0 ? "greeting" : joined ? "ending" : "watching"}" style="left:50%;top:95%;height:50%">${POSES.map((n) => img(`lumi-${n}`, n === AT_REST ? 'class="now"' : "")).join("")}</div>` : ""}
  ${CORNERS.map((p, i) => grows(p, i, "blade", 4)).join("")}
  ${FLOWERS.map(([name, x, y, tall]) => `<span class="blade bloom" data-kind="bloom" data-x="${x}" data-tall="${tall}" style="left:${x}%;top:${y}%;height:${tall}%;z-index:4">${img(name)}</span>`).join("")}
  ${SEEDS.map(([name, size]) => `<span class="seed" style="height:${size * 50}%">${img(name)}</span>`).join("")}
  <span class="moth">${img("moth-open")}${img("moth-shut")}</span></div>`;

// Moves every hill on the page, each piece by itself, until the scene is gone. still(): paused or reduced motion.
export function moveHill(root, still) {
  const scene = root.querySelector(".hill");
  if (!scene) return;
  const all = (q) => [...scene.querySelectorAll(q)];
  const blades = all(".blade"), stars = all(".low-star"), slides = all(".bank, .ridge, .village"), seeds = all(".seed"), moth = scene.querySelector(".moth");
  const lumi = scene.querySelector(".lumi"), story = { greeting: GREETING, watching: WATCHING, ending: ENDING }[lumi?.dataset.story];
  // area as rig.js reads it: a tall blade is heavier and swings slower
  const pieces = blades.map((el) => ({ kind: el.dataset.kind, area: 34 * el.dataset.tall ** 2, x: Number(el.dataset.x) * 9 }));
  const springs = createSprings(pieces, (p) => p.x);
  let look = 0, eased = 0, clock = 20, told = 0, last = null, seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(scene);
  scene.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") look = (e.clientX - scene.getBoundingClientRect().left) / scene.clientWidth - 0.5; });
  const place = () => {
    const w = scene.clientWidth, h = scene.clientHeight, side = 7 * Math.sin(clock * 0.21) - 34 * eased;   // the view drifts a little: near pieces slide further than far ones
    springs.step(clock);
    blades.forEach((el, i) => { el.style.transform = `translateX(${(side * (el.dataset.tall > 6 ? 1.5 : 0.8)).toFixed(2)}px) rotate(${springs.turn[i].toFixed(2)}deg)`; });
    slides.forEach((el, i) => { el.style.transform = `translateX(${(side * el.dataset.near + (el.classList.contains("bank") ? 26 * Math.sin(clock * 0.045 + i * 2) : 0)).toFixed(2)}px)`; });
    stars.forEach((el, i) => {   // each star rides its own slow swell
      const bob = Math.sin(clock * (0.5 + 0.07 * i) + i * 1.9) * (3 + 7 * el.dataset.near), lean = 5 * Math.sin(clock * (0.31 + 0.04 * i) + i);
      el.style.transform = `translate(${(side * el.dataset.near * 1.2).toFixed(2)}px, ${bob.toFixed(2)}px) rotate(${lean.toFixed(2)}deg)`;
    });
    seeds.forEach((el, i) => {   // carried across by the wind, sinking and lifted again; one every ten seconds or so
      const [, , y, late] = SEEDS[i], t = ((clock + late) % 46) / 46, s = clock + i * 5;
      const x = -0.08 + 1.2 * t + 0.02 * Math.sin(s * 0.9), up = 0.06 * Math.sin(s * 0.37) - 0.1 * t - 0.03 * windAt(x * 900, clock);
      el.style.transform = `translate(${(x * w).toFixed(1)}px, ${((y + up) * h).toFixed(1)}px) rotate(${(14 * Math.sin(s * 0.8) + 8).toFixed(1)}deg)`;
    });
    if (lumi && !still()) {
      const { pose, since } = poseAt(told, story), t = told - since;
      [...lumi.children].forEach((el, i) => el.classList.toggle("now", POSES[i] === pose));
      const lift = 1 + 0.004 * Math.sin(clock * 1.7) - (since ? 0.022 * Math.exp(-9 * t) * Math.cos(18 * t) : 0);   // breathing, and settling after each turn
      lumi.style.transform = `scale(${(2 - lift).toFixed(4)}, ${lift.toFixed(4)})`;
    }
    // The moth goes round the nearest star, wings beating; it settles for a while each time round.
    const round = (clock * 0.11) % 1, rest = Math.max(0, Math.min(1, (round - 0.72) * 12, (1 - round) * 12)), a = Math.min(round, 0.72) / 0.72 * 6.283;
    const far = 1 - rest, mx = (0.92 - (0.11 * Math.sin(a) + 0.05) * far) * w - 4, my = (0.445 - (0.07 * Math.cos(a * 2) + 0.05) * far) * h;
    moth.style.transform = `translate(${mx.toFixed(1)}px, ${my.toFixed(1)}px) rotate(${(rest ? -14 : 16 * Math.cos(a)).toFixed(1)}deg)`;
    moth.classList.toggle("shut", rest > 0.9 ? Math.sin(clock * 1.3) > -0.6 : false);
    moth.firstElementChild.style.transform = `scaleX(${(rest > 0.9 ? 1 : 0.55 + 0.45 * Math.cos(clock * 21)).toFixed(2)})`;
  };
  const frame = (ms) => {
    if (!scene.isConnected) return;
    requestAnimationFrame(frame);
    const dt = last === null ? 0 : Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (still() || !seen || !scene.clientWidth) return;
    clock += dt;
    if (lumi && [...lumi.children].every((el) => el.complete)) told += dt;   // the greeting waits for its pictures
    eased += (look - eased) * Math.min(1, dt * 2.5);
    place();
  };
  place();   // also stands right with no motion
  requestAnimationFrame(frame);
}
