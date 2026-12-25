// An upright place as a canvas of separate pieces (AGREEMENT.md sections 92, 93), cut from one painting by
// tools/scene-cut.py: the sky and the view behind everything, the still walls and ground, and in front some hundreds of
// leaves, lemons, lanterns, bells and awning edges that rig.js moves in one wind, each by its own weight. The view drifts
// a little and near things slide further than far ones; clouds pass, the sea glints, the boat rides on it. Between the sky
// and the near things lies the land (mid.webp), a layer of its own with its lakes, falls and mist (living.js). Petals,
// rings on the water and the lanterns' glow go over them (life.js).
import { createRig, loadRig } from "../places/rig.js";
import { PAINTERS } from "./living.js";
import { createLife } from "./life.js";

const OVER = 1.036;        // the layers stand a little larger than the frame, so no edge shows as they slide
const SIDE = 14;           // how far the view drifts at most, painting px
const RIPPLE = 2;          // rows of the sea moved together, painting px
const FORCE = 1.55;        // the wind is stronger here than in the wide places: on a phone these are a third the size
const GROUND = 0.3;        // the still part's nearness (tools/scenes: "near")

export const pieceScene = (kit, inside = "") => `<div class="cut pieces" data-kit="${new URL(`kit/${kit}/`, import.meta.url).href}">
  <canvas class="far"></canvas><img class="base" alt=""><canvas class="front"></canvas>${inside}</div>`;

const kits = new Map();   // each place's pieces, loaded once
const picture = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error(`${src} did not load`)); im.src = src; });

// A place's pictures (about 0.6 MB) are asked for once it comes into sight. In the reel that is one place early: the next
// one always shows at the foot.
const inSight = (el) => new Promise((ok) => {
  const eye = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) { eye.disconnect(); ok(); } });
  eye.observe(el);
});

// Moves every such place under root while it is on screen. still(): paused or reduced motion.
export function movePieces(root, still) { root.querySelectorAll(".pieces").forEach((el) => run(el, still)); }

async function run(el, still) {
  await inSight(el);
  const kit = new URL(el.dataset.kit), base = el.querySelector(".base");
  let rig, far, mid;
  base.src = new URL("base.webp", kit).href;
  if (!kits.has(kit.href)) kits.set(kit.href, loadRig(kit).then((r) => Promise.all([r, picture(new URL("far.webp", kit)), r.mid ? picture(new URL("mid.webp", kit)) : null])));
  try { [rig, far, mid] = await kits.get(kit.href); } catch (e) { kits.delete(kit.href); el.classList.add("ready"); console.error(e); return; }
  const [W, H] = rig.size, foot = Math.max(far.naturalHeight, mid?.naturalHeight ?? 0), painters = PAINTERS;
  const waters = rig.waters.map(({ area, horizon }) => {
    const [xs, ys] = [0, 1].map((k) => area.map((q) => q[k])), shore = new Path2D(`M${area.map((q) => q.join(" ")).join("L")}Z`);
    return { shore, horizon, x: Math.min(...xs), w: Math.max(...xs) - Math.min(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  });
  const back = createRig(rig, { only: (p) => p.back }), front = createRig(rig, { only: (p) => !p.back && !p.mid, painters, force: FORCE });
  const land = mid && createRig(rig, { only: (p) => p.mid, painters, force: FORCE });
  let life = null;   // the place is whole without it
  createLife(kit.pathname.split("/").at(-2), rig).then((made) => { life = made; }, (e) => console.error(e));
  const [farCtx, frontCtx] = [".far", ".front"].map((q) => el.querySelector(q).getContext("2d"));
  let look = 0, eased = 0, clock = 30, last = null, seen = true, drawn = 0;
  el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { const r = el.getBoundingClientRect(); look = (e.clientX - r.left) / r.width - 0.5; } });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(el);

  function size() {
    const w = Math.min(W, Math.round(el.clientWidth * OVER * Math.min(2, devicePixelRatio)));
    if (!w || frontCtx.canvas.width === w) return Boolean(w);
    Object.assign(frontCtx.canvas, { width: w, height: Math.round((w * H) / W) });
    Object.assign(farCtx.canvas, { width: w, height: Math.round((w * foot) / W) });
    return true;
  }
  // Water: each row slides to and fro by itself, more the nearer it is, inside its shore.
  function ripple(from) {
    for (const { shore, horizon, x, w, y0, y1 } of waters) {
      farCtx.save();
      farCtx.clip(shore);
      for (let y = y0; y < y1; y += RIPPLE) {
        const near = Math.min(1, (y - horizon) / Math.max(66, y1 - horizon));
        farCtx.drawImage(from, x, y, w, RIPPLE, x + (0.5 + 3 * near) * Math.sin(y * 0.55 - clock * 1.9 + 1.4 * Math.sin(clock * 0.6 + y * 0.13)) + (1 + 5.5 * near) * Math.sin(y * 0.13 - clock * 1.25), y, w, RIPPLE);
      }
      farCtx.restore();
    }
  }
  function draw() {
    const side = Math.max(-SIDE, Math.min(SIDE, 8 * Math.sin(clock * 0.23) - 24 * eased)), k = farCtx.canvas.width / W;
    base.style.transform = `translateX(${((side * GROUND * 100) / W).toFixed(4)}%)`;
    farCtx.setTransform(k, 0, 0, k, 0, 0);
    farCtx.clearRect(0, 0, W, foot);
    farCtx.drawImage(far, 0, 0);
    if (!mid) ripple(far);
    back.draw(farCtx, clock, { keep: true, shift: (ctx, p) => {
      if (p.kind === "cloud") ctx.translate(9 + 9 * Math.sin(clock * 0.05 + p.at[0]), 0);
      else {   // a boat: it drifts, rides up and down, and leans
        ctx.translate(16 * Math.sin(clock * 0.06) + 8, 0.9 * Math.sin(clock * 1.1));
        ctx.translate(...p.pivot); ctx.rotate(0.035 * Math.sin(clock * 0.8)); ctx.translate(-p.pivot[0], -p.pivot[1]);
      }
    } });
    farCtx.setTransform(k, 0, 0, k, 0, 0);
    life?.sky(farCtx, clock);
    if (!mid) life?.water(farCtx, clock);
    if (mid) {
      farCtx.setTransform(k, 0, 0, k, side * rig.mid * k, 0);
      farCtx.drawImage(mid, 0, 0);
      ripple(mid);
      life?.water(farCtx, clock);
      land.draw(farCtx, clock, { keep: true, side });
    }
    front.draw(frontCtx, clock, { side });
    frontCtx.setTransform(k, 0, 0, k, side * GROUND * k, 0);
    life?.front(frontCtx, clock);
    drawn += 1;
  }
  const frame = (ms) => {
    if (!el.isConnected) return;
    requestAnimationFrame(frame);
    const dt = last === null ? 0 : Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (!seen || !size() || (still() && drawn)) return;
    clock += dt;
    eased += (look - eased) * Math.min(1, dt * 2.5);
    draw();
    if (base.complete) el.classList.add("ready");
    else drawn = 0;   // all of it at once, not the leaves before their wall
  };
  addEventListener("resize", () => { drawn = 0; });
  requestAnimationFrame(frame);
}
