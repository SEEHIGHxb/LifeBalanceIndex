// The button that pauses what moves on its own (WCAG 2.2.2; owner, round 35), for the regions and the welcome.
// The choice is kept for every page. It shows a symbol (owner, round 36): two bars while things move, a
// triangle while paused; its words are its name for screen readers and its tooltip.
const KEY = "asterism-motion";
export const MOTION_WORDS = ["Pause motion", "Play motion"];
const ICONS = [
  '<rect x="5" y="4" width="4.2" height="14" rx="1.4"/><rect x="12.8" y="4" width="4.2" height="14" rx="1.4"/>',
  '<path d="M7 4.2 Q6 3.6 6 4.8 V17.2 Q6 18.4 7 17.8 L17.4 11.6 Q18.3 11 17.4 10.4 Z"/>'];

function remembered() {
  try { return localStorage.getItem(KEY) === "paused"; } catch { return false; /* private mode: not kept */ }
}

// t: the page's translator; onChange(paused): called after each press. Gives { el, paused(), show() }.
export function createMotionButton({ t, onChange = () => {} }) {
  let paused = remembered();
  const el = Object.assign(document.createElement("button"), { type: "button", id: "motion" });
  const show = () => {
    const word = t(MOTION_WORDS[paused ? 1 : 0]);
    el.innerHTML = `<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false" fill="currentColor">${ICONS[paused ? 1 : 0]}</svg>`;
    el.setAttribute("aria-label", word);
    el.title = word;
  };
  el.addEventListener("click", () => {
    paused = !paused;
    try { localStorage.setItem(KEY, paused ? "paused" : "playing"); } catch { /* private mode: not kept */ }
    onChange(paused);
    show();
  });
  show();
  return { el, paused: () => paused, show };
}
