// load-error.js - the card shown when a place cannot load: its scripts or its
// keeper did not arrive, or the link names no place. A classic script, so it
// works when no module does. Its Thai repeats words/th.js's.
(() => {
  const TH = {
    "This place could not load.": "โหลดที่นี่ไม่สำเร็จ",
    "Check your connection, then try again.": "ตรวจสอบการเชื่อมต่อ แล้วลองอีกครั้ง",
    "Try again": "ลองอีกครั้ง",
    "See the direct way": "ดูทางลัด"
  };
  const isThai = () => {
    try {
      return (localStorage.getItem("lifequest_lang") ?? navigator.language.slice(0, 2)) === "th";
    } catch {
      return navigator.language.slice(0, 2) === "th"; // storage is blocked
    }
  };
  let shown = false;
  // Loads cut short because the page is leaving are not load errors.
  let leaving = false;
  addEventListener("beforeunload", () => { leaving = true; });
  addEventListener("pagehide", () => { leaving = true; });

  window.showLoadError = (error) => {
    if (shown || window.regionStarted || leaving) return;
    shown = true;
    console.error("This place could not load:", error);
    const card = document.getElementById("load-error");
    if (isThai()) card.querySelectorAll("[data-say]").forEach((el) => { el.textContent = TH[el.dataset.say] ?? el.dataset.say; });
    card.querySelector("[data-act=retry]").addEventListener("click", () => location.reload());
    // The journey's own pages, by their address: a module may be what failed.
    card.querySelector("[data-act=direct]").addEventListener("click", () => { location.href = "../#/journey"; });
    card.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const stops = [...card.querySelectorAll("button")];
      const at = stops.indexOf(document.activeElement);
      if (e.shiftKey ? at <= 0 : at === stops.length - 1) {
        e.preventDefault();
        stops[e.shiftKey ? stops.length - 1 : 0].focus();
      }
    });
    card.hidden = false;
    card.querySelector("button").focus();
  };
  // An error a script throws reaches the window; a script that never arrived
  // is only seen on the way down (capture).
  addEventListener("error", (e) => {
    if (e.target instanceof HTMLScriptElement) window.showLoadError("a script could not load");
    else if (e.target === window) window.showLoadError(e.error ?? e.message);
  }, true);
})();
