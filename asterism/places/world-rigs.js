// The things of a world that are hung together from separate pieces (rig.js), in place of the one still picture the
// kit has of them: world.rigs, a list of { piece: the cut-out's name, rig: its folder in the kit }. Each is drawn on
// its own canvas over its still image, at its depth, like the wind's pieces (world-wind.js). A rig with a still picture
// of its own (rig.json's still: the piece without what moves) hangs over that instead, which stays in view for the wind
// to move the rest of the piece (an awning, a curtain): made before the wind, so the wind reads it.
import { loadRig, createRig } from "./rig.js";

export async function createRigs({ cutouts, specs, base }) {
  const moving = [];
  for (const { piece, rig: folder } of specs) {
    const placed = cutouts.filter((c) => c.name === piece && c.kind !== "shadow" && c.kind !== "reflection");
    if (!placed.length) continue;
    const at = new URL(`${folder}/`, base), loaded = await loadRig(at);
    const still = loaded.still && Object.assign(new Image(), { src: new URL(loaded.still, at).href });
    await still?.decode();
    for (const c of placed) {
      if (still) {
        c.img.src = still.src;
        await c.img.decode();
      }
      const canvas = Object.assign(document.createElement("canvas"), { className: "world-piece world-rig", hidden: true });
      canvas.dataset.piece = piece;
      Object.assign(canvas.style, { position: "absolute", left: "0", top: "0", pointerEvents: "none", zIndex: c.img.style.zIndex });
      c.img.after(canvas);
      moving.push({ c, over: Boolean(still), canvas, ctx: canvas.getContext("2d"), rig: createRig(loaded, { x: c.l, scale: c.w / loaded.size[0] }) });
    }
  }
  if (!moving.length) return null;
  let on = false;
  return {
    count: moving.length,
    size(v) {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      for (const { c, canvas } of moving) {
        canvas.width = Math.max(1, Math.round(c.w * v.s * ratio));
        canvas.height = Math.max(1, Math.round(c.h * v.s * ratio));
      }
    },
    running(next) {
      on = next;
      for (const { c, canvas, over } of moving) {
        if (over) canvas.hidden = false;      // paused, its leaves stay where they are: the still picture has none
        else {
          canvas.hidden = !on;
          c.img.style.visibility = on ? "hidden" : "";
        }
      }
    },
    draw(seconds) {
      if (!on) return;
      for (const { c, canvas, ctx, rig } of moving) {
        const { width, height, transform, opacity, clipPath } = c.img.style;   // where its still image is now
        Object.assign(canvas.style, { width, height, transform, opacity, clipPath });
        rig.draw(ctx, seconds);
      }
    }
  };
}
