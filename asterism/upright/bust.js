// The keeper beside the questions, alive: breathing, looking up when a number is being dragged, lips moving while a new line
// comes, and a nod for every answer, the same whichever it is. The faces are the painted ones, laid over each other
// (tools/face-cut.py); "talk" is the calm one with its mouth open. Nothing here is waited for.
const FACES = ["calm", "warm", "thinking", "kind", "talk"];
const LIP_MS = 110, LETTER_MS = 42, LEAST_MS = 500, MOST_MS = 2100;   // how fast lips move, and how long for a line
const NOD_MS = 620, THINK_MS = 900;
const LIPS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0];         // open or shut, never quite the same twice

export const bustMarkup = (kit, who, name, pace = 1) => `<div class="bust" role="img" aria-label="${name}" style="--pace:${pace}">${
  FACES.map((f) => `<img data-face="${f}" src="${kit}faces/${who}-${f}.webp" alt=""${f === "calm" ? ' class="now"' : ""}>`).join("")}</div>`;

// still(): paused or reduced motion; then the face alone changes, once.
export function wake(el, still) {
  const faces = [...el.children];
  let lips = 0, after = 0, rest = "calm";
  const wear = (face) => faces.forEach((im) => im.classList.toggle("now", im.dataset.face === face));
  const quiet = () => { clearInterval(lips); clearTimeout(after); };
  const back = (ms) => { after = setTimeout(() => wear(rest), ms); };
  return {
    // face: what they wear once it is said
    say(words, face = "calm") {
      quiet();
      rest = face;
      if (still()) return wear(rest);
      const until = performance.now() + Math.min(MOST_MS, Math.max(LEAST_MS, words.length * LETTER_MS));
      let n = Math.floor(words.length % LIPS.length);
      lips = setInterval(() => {
        if (!el.isConnected || performance.now() > until || still()) { quiet(); return wear(rest); }
        n = (n + 1) % LIPS.length;
        wear(LIPS[n] ? "talk" : "calm");
      }, LIP_MS);
    },
    nod() {
      quiet();
      rest = "calm";
      wear("kind");
      if (!still()) { el.classList.remove("nod"); void el.offsetWidth; el.classList.add("nod"); }
      back(NOD_MS);
    },
    think() { quiet(); wear("thinking"); back(THINK_MS); }
  };
}
