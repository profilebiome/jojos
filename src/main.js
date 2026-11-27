/* =========================================================
   main.js — arranque de la aplicación
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;

  function gogogo() {
    const layer = document.getElementById("gogogo");
    if (!layer) return;
    const words = ["ゴゴゴゴ", "ゴ", "ドドド", "バババ", "ズズズ", "オラオラ", "ムダムダ", "ゴゴゴ"];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.textContent = words[i % words.length];
      s.style.left = (Math.random() * 95) + "%";
      s.style.top = (Math.random() * 100) + "%";
      s.style.setProperty("--r", (Math.random() * 40 - 20).toFixed(1) + "deg");
      s.style.animationDuration = (14 + Math.random() * 22).toFixed(1) + "s";
      s.style.animationDelay = (-Math.random() * 20).toFixed(1) + "s";
      s.style.opacity = (0.35 + Math.random() * 0.65).toFixed(2);
      frag.appendChild(s);
    }
    layer.appendChild(frag);
  }

  function boot() {
    try {
      JOJO.buildIndex();
    } catch (err) {
      console.error(err);
      document.body.insertAdjacentHTML(
        "afterbegin",
        '<div style="padding:16px;background:#7a0000;color:#fff;font-family:sans-serif">' +
        "Error cargando el roster: " + String(err && err.message) + "</div>"
      );
      return;
    }
    JOJO.settings.load();
    JOJO.save.load();
    JOJO.ui.init();
    if (JOJO.lobby) JOJO.lobby.init();
    if (JOJO.chatUI) {
      JOJO.chatUI.init();
      /* el broker tarda unos segundos en aceptar la conexión: se deja lista
         en segundo plano para que el chat del combate abra al instante */
      setTimeout(function () { JOJO.chatUI.connect(); }, 4000);
    }
    if (JOJO.updater) JOJO.updater.init();
    gogogo();
    document.body.classList.add("ready");
    route();
  }

  /* Enlaces directos: #partes, #parte3, #archivo, #versus, #episodio=p3e13, #combate=jotaro:dio3 */
  function route() {
    const hash = (location.hash || "").replace(/^#\/?/, "");
    if (!hash) return false;
    const eq = hash.indexOf("=");
    const key = eq >= 0 ? hash.slice(0, eq) : hash;
    const val = eq >= 0 ? decodeURIComponent(hash.slice(eq + 1)) : "";
    const partMatch = /^parte(\d+)$/.exec(key);
    if (partMatch) { JOJO.ui.renderChapters(parseInt(partMatch[1], 10)); return true; }
    switch (key) {
      case "partes": JOJO.ui.show("parts"); return true;
      case "parte": JOJO.ui.renderChapters(parseInt(val, 10)); return true;
      case "archivo": JOJO.ui.show("roster"); return true;
      case "versus": JOJO.ui.show("versus"); return true;
      case "sala": JOJO.ui.show("lobby"); return true;
      case "admin": JOJO.ui.show("admin"); return true;
      case "episodio": JOJO.ui.startChapter(val); return true;
      case "combate": {
        const parts = val.split(":");
        if (parts[0] && parts[1]) {
          JOJO.ui.state.versus = { a: parts[0], b: parts[1] };
          JOJO.battleUI.start({
            heroId: parts[0], foeId: parts[1], difficulty: "normal",
            title: "Combate libre · " + parts[0] + " vs " + parts[1]
          });
          return true;
        }
        return false;
      }
      default: return false;
    }
  }
  window.addEventListener("hashchange", route);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  // API de depuración para consola
  JOJO.debug = {
    battle: function (a, b, diff) {
      return new JOJO.Battle({ hero: JOJO.byId(a), foe: JOJO.byId(b), difficulty: diff || "normal" });
    },
    roster: function () { return JOJO.roster.map(function (c) { return c.id + " — " + c.name + " (" + c.stand + ")"; }).join("\n"); }
  };
})(typeof window !== "undefined" ? window : globalThis);
