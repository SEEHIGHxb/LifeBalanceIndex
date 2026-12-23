// How a painting fills the window (round 1 quality review, 2026-12-18: a short wide window, like the
// owner's side pane at 1333x640, showed bare bands down both sides). The painting now covers the window
// at every shape, a little larger than it (OVERSCAN) so the camera's slight drift never shows an edge.
// What does not fit is cut evenly from left and right, or from top and bottom (topShare of it from the top; the
// OVERSCAN itself always lies evenly round, so the drift has its margin at every edge).
// The pages place everything in painting px as x + px * s across and px * s down, inside #scene, which
// moveScene() shifts down by y: so nothing else changes.
export const OVERSCAN = 1.02;   // the drift reaches 8 painting px at most; 2% is 17 px each side

// To the nearest device px: what is drawn px for px (the world's floor) lands on the screen's own px, or the
// browser would blur it over two (round 2).
const whole = (px) => Math.round(px * devicePixelRatio) / devicePixelRatio;

// frame: the painting's [width, height]. Gives { s: window px per painting px, x, y: where its corner sits }.
export function frameView([fw, fh], topShare = 0.5) {
  const s = Math.max(innerHeight / fh, innerWidth / fw) * OVERSCAN;
  const fitted = fh * s / OVERSCAN;   // the painting's height without the margin
  return { s, x: whole((innerWidth - fw * s) / 2), y: whole((innerHeight - fitted) * topShare - (fh * s - fitted) / 2) };
}

// Moves the page's scene layers (.scene-layer: #scene, and the click spots with their name tags, kept apart
// so they still draw over the title card) by the view's y.
export function moveScene(v) {
  for (const layer of document.querySelectorAll(".scene-layer")) layer.style.transform = `translateY(${v.y.toFixed(3)}px)`;
}

// Where a page's painted things go: inside #scene (so they move with it), else before the click spots.
export function sceneLayer() {
  return document.getElementById("scene") ?? document.body;
}
