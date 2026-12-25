// views/stickers.js - the stars of This week stick on like stickers the first time their list is well in view, one after
// another; after a goal is added, only its own does. `i` inside a star's box is what moves.

import { onAbort } from "./stage.js";
import { writeMotionStyle } from "./motion-mount.js";
import { animate, spring } from "../motion.js";

// A sticker sticks on: it drops in large and turned, and springs flat.
const STICK = { scale: 1.35, turn: -30, stiffness: 420, damping: 16, fadeMs: 150, staggerMs: 90 };
const STICK_THRESHOLD = 0.3;
const LISTS = [[".wk-tiles", ".wk-tile-star i"], [".pledge-list", ".pledge-sticker i"]];
const report = (err) => console.error("Sticker motion failed:", err);

function stickOn(el, delay, signal) {
  const pose = ([s, r]) => writeMotionStyle(el, {
    transform: s === 1 && r === 0 ? "" : `rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`
  });
  onAbort(signal, () => { pose([1, 0]); writeMotionStyle(el, { opacity: "" }); });
  pose([STICK.scale, STICK.turn]);
  writeMotionStyle(el, { opacity: 0 });
  return animate({ duration: 1, delay, update: () => {}, signal, reduced: "end" }).then(go => {
    if (!go) return false;
    animate({
      duration: STICK.fadeMs, signal, reduced: "end",
      update: (p) => writeMotionStyle(el, { opacity: p >= 1 ? "" : p.toFixed(3) })
    });
    return spring({
      from: [STICK.scale, STICK.turn], to: [1, 0], stiffness: STICK.stiffness, damping: STICK.damping,
      restDelta: 0.001, restSpeed: 0.01, update: pose, signal, reduced: "end"
    });
  });
}

function whenSeen(list, stickers, signal) {
  stickers.forEach(el => writeMotionStyle(el, { opacity: 0 }));
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    stickers.forEach((el, k) => stickOn(el, k * STICK.staggerMs, signal).catch(report));
  }, { threshold: STICK_THRESHOLD });
  onAbort(signal, () => {
    io.disconnect();
    stickers.forEach(el => writeMotionStyle(el, { opacity: "" }));
  });
  io.observe(list);
}

export function mountStickers(root, scope, { fresh = null, redrawn = false } = {}) {
  if (redrawn) {
    const el = fresh && root.querySelector(`[data-pledge="${CSS.escape(fresh)}"] .pledge-sticker i`);
    if (el) stickOn(el, 0, scope.signal).catch(report);
    return;
  }
  if (typeof IntersectionObserver !== "function") return;
  for (const [where, what] of LISTS) {
    const list = root.querySelector(where);
    const stickers = list ? [...list.querySelectorAll(what)] : [];
    if (stickers.length) whenSeen(list, stickers, scope.signal);
  }
}
