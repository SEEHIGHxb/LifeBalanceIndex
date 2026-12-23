// Your character's card (owner, round 20: separate sections, type sized to how much each part matters).
// Top to bottom: who you are here (your star on a patch of night sky, the name large, its line); for the
// Wayfarer the app's helplines straight after; the two sides it was drawn from, as two tiles; one thing
// to try, in its own warm box; the research behind it, folded away; the app's note that it is for fun,
// smallest. Every word but the section label "Drawn from your answers" is the app's own.
import { DISCLAIMER } from "./characters.js";
import { patternSvg } from "./patterns.js";

export const CARD_WORDS = ["Your character", "Drawn from your answers", "Try this:", "The four characters in this region",
  "What the research says", "Close · Esc"];

const el = (tag, className, text) => Object.assign(document.createElement(tag), { className, ...(text === undefined ? {} : { textContent: text }) });

// t: the page's translator. Gives { open(character, { place, opener }), close(), isOpen() }.
export function createStarCard(t) {
  let card = null, opener = null;

  function build() {
    const root = el("div", "route-card star-card");
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-labelledby", "star-card-name");
    root.innerHTML = `
      <article class="route-panel star-panel">
        <div class="star-scroll">
        <header class="star-head">
          <p class="star-kicker"></p>
          <div class="star-art"></div>
          <h2 id="star-card-name" class="star-name"></h2>
          <p class="star-line"></p>
        </header>
        <ul class="star-help" hidden></ul>
        <section class="star-section">
          <h3 class="star-label" data-word="Drawn from your answers"></h3>
          <ul class="star-sides"></ul>
        </section>
        <section class="star-section star-try">
          <h3 class="star-label" data-word="Try this:"></h3>
          <p class="star-tip"></p>
        </section>
        <details class="star-section star-more">
          <summary data-word="What the research says"></summary>
          <p class="star-cast"></p>
          <ul class="star-research"></ul>
        </details>
        </div>
        <footer class="star-foot">
          <p class="star-note"></p>
          <button type="button" class="route-close" data-word="Close · Esc"></button>
        </footer>
      </article>`;
    root.addEventListener("click", (e) => { if (e.target === root) close(); });
    root.querySelector(".route-close").addEventListener("click", close);
    // Opened, the research shows at once: on a low window it unfolded below the card's edge.
    root.querySelector(".star-more").addEventListener("toggle", (e) => { if (e.target.open) e.target.scrollIntoView({ block: "start" }); });
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key !== "Tab") return;
      const stops = [...root.querySelectorAll("summary, a, button")];
      const i = stops.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === stops.length - 1) { e.preventDefault(); e.stopPropagation(); stops[e.shiftKey ? stops.length - 1 : 0].focus(); }
    });
    document.body.append(root);
    return root;
  }

  // c: a character (characters.js); place: its place's name in English.
  function open(c, { place, opener: from = document.activeElement } = {}) {
    card ??= build();
    const q = (s) => card.querySelector(s);
    // A section's label is a heading, so the app's "Try this:" loses its colon there.
    for (const node of card.querySelectorAll("[data-word]")) node.textContent = t(node.dataset.word).replace(/[:：]\s*$/, "");
    q(".star-kicker").textContent = `${t("Your character")} · ${t(place)}`;
    q(".star-art").innerHTML = patternSvg(c.pattern);
    q(".star-name").textContent = t(c.name);
    q(".star-line").textContent = t(c.line);
    const help = q(".star-help");
    help.hidden = !c.helplines;
    help.replaceChildren(...(c.helplines ?? []).map((h) => {
      const li = el("li", "", `${t(h.label)} `);
      li.append(Object.assign(el("a", "", h.tel), { href: `tel:${h.tel}` }));
      return li;
    }));
    q(".star-sides").replaceChildren(...c.sides.map((s) => {
      const li = el("li", "star-side");
      li.append(el("span", "star-side-label", t(s.label)), el("strong", "star-side-value", t(s.value)));
      return li;
    }));
    q(".star-tip").textContent = t(c.tip);
    const cast = q(".star-cast");
    cast.replaceChildren(`${t("The four characters in this region")}: `);
    c.cast.forEach((name, i) => {
      if (i) cast.append(" · ");
      cast.append(i === c.index ? el("b", "", t(name)) : t(name));
    });
    q(".star-research").replaceChildren(...c.research.map((r) => el("li", "", t(r))));
    q(".star-more").open = false;
    q(".star-note").textContent = t(DISCLAIMER);
    opener = from;
    card.hidden = false;
    q(".star-scroll").scrollTop = 0;
    q(".route-close").focus();
  }

  function close() {
    if (!card || card.hidden) return;
    card.hidden = true;
    opener?.focus?.();
  }

  return { open, close, isOpen: () => Boolean(card && !card.hidden), element: () => card };
}
