// Your star in one place, on a page of its own: the character your answers draw, what you told its keeper, one thing to
// try, and the research folded away. The words are the app's (shared/stars/characters.js). A character that carries the
// free helplines shows them first.
import { DISCLAIMER } from "../shared/stars/characters.js";
import { patternSvg } from "../shared/stars/patterns.js";

export const helplines = (c, t) => (c?.helplines ? `<ul class="help">${c.helplines.map((h) => `<li>${t(h.label)} <a href="tel:${h.tel}">${h.tel}</a></li>`).join("")}</ul>` : "");

// p: the place; c: its character or null; recap: { lines, fact } or null; say(text): a sentence as markup; buttons: markup.
export function minePage(p, { c, recap, t, say, buttons }) {
  const list = (items, name) => `<ul class="${name}">${items.join("")}</ul>`;
  return `<header class="mine-head"><div class="mine-art">${c ? patternSvg(c.pattern) : ""}</div>
      <p class="where">${t(p.name)} · ${t(p.area)}</p><h1 class="hook" tabindex="-1">${t(c?.name ?? "Done")}</h1>${c ? `<p class="line">${say(t(c.line))}</p>` : ""}</header>
    <div class="mine-body">${helplines(c, t)}
      ${c ? list(c.sides.map((s) => `<li>${t(s.label)}<b>${t(s.value)}</b></li>`), "sides") : ""}
      ${recap ? `<section><h2>${t("What you told {name}", { name: t(p.keeper) })}</h2>${recap.lines.map((l) => `<p>${say(l)}</p>`).join("")}<p class="fact">${say(recap.fact)}</p></section>` : ""}
      ${c ? `<section class="try"><h2>${t("Try this:").replace(/[:：]\s*$/, "")}</h2><p>${say(t(c.tip))}</p></section>
      <details><summary>${t("What the research says")}</summary>${list(c.research.map((r) => `<li>${say(t(r))}</li>`), "research")}
        <p>${t("The four characters in this region")}: ${c.cast.map((n, i) => (i === c.index ? `<b>${t(n)}</b>` : t(n))).join(" · ")}</p></details>` : ""}
      ${buttons}${c ? `<p class="note">${say(t(DISCLAIMER))}</p>` : ""}</div>`;
}
