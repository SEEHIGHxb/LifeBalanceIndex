// The keeper beside the questions, alive: breathing, looking up when a number is being dragged, lips moving while a new line
// comes, and one small nod for every answer, the same whichever it is. The nod keeps the face it finds: the smiling ones
// are drawn with the head at another tilt, and a change after every answer shook it (owner, 2026-12-25). The faces are the painted ones, laid over each other
// (tools/face-cut.py); "talk" is the calm one with its mouth open. Nothing here is waited for.
const FACES = ["calm", "warm", "thinking", "kind", "talk"];
const LIP_MS = 140, LETTER_MS = 36, LEAST_MS = 420, MOST_MS = 1500;   // how fast lips move, and how long for a line
const THINK_MS = 1400;
const LIPS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0];         // open or shut, never quite the same twice

export const bustMarkup = (kit, who, name, pace = 1) => `<div class="bust" role="img" aria-label="${name}" style="--pace:${pace}">${
  FACES.map((f) => `<img data-face="${f}" src="${kit}faces/${who}-${f}.webp" alt=""${f === "calm" ? ' class="now"' : ""}>`).join("")}</div>`;

// still(): paused or reduced motion; then the face alone changes, once.
export function wake(el, still) {
  const faces = [...el.children];
  let lips = 0, after = 0, rest = "calm";
  const wear = (face) => faces.forEach((im) => im.classList.toggle("now", im.dataset.face === face));
  const quiet = () => { clearInterval(lips); clearTimeout(after); el.classList.remove("speaking"); };
  const back = (ms) => { after = setTimeout(() => wear(rest), ms); };
  return {
    // face: what they wear once it is said
    say(words, face = "calm") {
      quiet();
      rest = face;
      if (still()) return wear(rest);
      const until = performance.now() + Math.min(MOST_MS, Math.max(LEAST_MS, words.length * LETTER_MS));
      let n = Math.floor(words.length % LIPS.length);
      el.classList.add("speaking");
      lips = setInterval(() => {
        if (!el.isConnected || performance.now() > until || still()) { quiet(); return wear(rest); }
        n = (n + 1) % LIPS.length;
        wear(LIPS[n] ? "talk" : "calm");
      }, LIP_MS);
    },
    nod() {
      quiet();
      rest = "calm";
      wear(rest);
      if (!still()) { el.classList.remove("nod"); void el.offsetWidth; el.classList.add("nod"); }
    },
    think() { quiet(); wear("thinking"); back(THINK_MS); }
  };
}
