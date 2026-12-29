// views/share.js - the sheet that shows a reader's constellation card (views/share-card.js) and hands it off.
//
// There is no "post to my Instagram story" button, because no web page can have one: Meta asks for a native app with a
// registered App ID and says that mobile websites cannot use it. The sheet makes a picture and offers it to
// navigator.share(), where Instagram is one of the choices.
//
// Left out of the coverage gate (package.json): the sheet reads its own elements back out of a live document, draws on
// a real canvas and hands over a File, none of which the unit tests' stand-in document has. tests/e2e.mjs flow 4 drives
// it in a real browser instead. What can be tested without one lives in views/share-card.js.
import { t, tp } from "../i18n.js";
import { escapeHtml, openDialog } from "./helpers.js";
import { CARD_W, CARD_H, cardData, paintCard } from "./share-card.js";

// Save is a download arrow, Share the arrow out of a tray, Close a cross.
const ICON_SAVE = `<path d="M12 3v12M7.5 10.5L12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
const ICON_SEND = `<path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 12v7.5h14V12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
const ICON_CLOSE = `<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`;
const icon = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${path}</svg>`;

const PICTURE = "image/jpeg";
const fileName = () => `asterism-${new Date().toISOString().slice(0, 10)}.jpg`;

// Asked with a real File: navigator.share exists in browsers that still refuse one.
function canShareFiles() {
  try {
    const probe = new File([new Blob(["p"], { type: PICTURE })], "p.jpg", { type: PICTURE });
    return !!navigator.canShare?.({ files: [probe] });
  } catch {
    return false;
  }
}

const action = (id, label, path, kind) =>
  `<button type="button" class="share-act ${kind}" id="${id}" disabled><span class="share-act-label">${escapeHtml(label)}</span>${icon(path)}</button>`;

function sheetMarkup({ title, subtitle }, shareable) {
  return `
    <div class="share-sheet">
      <h2 class="share-title">${escapeHtml(t("Share your constellation"))}</h2>
      <canvas id="share-preview" class="share-preview" width="${CARD_W}" height="${CARD_H}" role="img" aria-label="${escapeHtml(tp("Your card: {name}, {subtitle}", { name: title, subtitle }))}"></canvas>
      <p class="share-trouble" role="alert" hidden>${escapeHtml(t("The card did not load. Check your connection, then open it again."))}</p>
      <div class="share-actions">
        ${action("share-save", t("Save image"), ICON_SAVE, "is-save")}
        ${shareable ? action("share-send", t("Share"), ICON_SEND, "is-send") : ""}
      </div>
      <button type="button" class="share-x" id="share-close" aria-label="${escapeHtml(t("Close"))}">${icon(ICON_CLOSE)}</button>
    </div>`;
}

// Opens the card for this reader's answers. Nothing opens before every region has a character: the pages that call it
// show how many are left in place of their button.
export function openShareSheet(state) {
  const data = cardData(state);
  if (!data) return null;
  const { overlay, close } = openDialog({ label: t("Share your constellation"), html: sheetMarkup(data, canShareFiles()) });
  const $ = (s) => overlay.querySelector(s);
  const preview = $("#share-preview");
  let blob = null, objectUrl = null;

  // The picture is made as the sheet opens, never inside a press: on iOS navigator.share() has to be reached from the
  // press itself, and waiting for the canvas there would lose it.
  const ready = paintCard(preview, data).then(made => {
    blob = made;
    preview.classList.add("is-drawn");
    overlay.querySelectorAll(".share-act").forEach(button => { button.disabled = false; });
  }).catch(err => {
    console.error("The share card was not drawn:", err);
    $(".share-trouble").hidden = false;
  });

  $("#share-send")?.addEventListener("click", async () => {
    try {
      await navigator.share({ files: [new File([blob], fileName(), { type: PICTURE })] });
    } catch (err) {
      // AbortError is the reader closing their phone's own share list.
      if (err.name !== "AbortError") console.error("Sharing failed:", err);
    }
  });
  $("#share-save").addEventListener("click", () => {
    objectUrl ??= URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName();
    link.click();
  });
  const dismiss = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    close();
  };
  $("#share-close").addEventListener("click", dismiss);
  return { overlay, close: dismiss, ready };
}
