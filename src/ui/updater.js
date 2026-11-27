/* =========================================================
   fx/../ui/updater.js — «hay una versión nueva» sin recargar a mano
   Compara la huella del build cargado con la del servidor y, si
   cambió (porque editaste el proyecto o se redesplegó), muestra una
   pantalla pidiendo actualizar.
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const POLL_MS = 20000;
  const MIN_GAP_MS = 8000;
  const RELOAD_KEY = "jojo.update.tries.v1";

  const upd = JOJO.updater = {
    current: null,
    latest: null,
    shown: false,
    timer: 0,
    insist: 0,
    lastCheck: 0,

    /* Huella del estado publicado:
       1) /api/version  → servidor Node (calcula el hash de los archivos)
       2) /version.json → build estático generado por npm run build
       3) cabeceras del propio documento → ETag / Last-Modified del hosting
       Devuelve el primero que responda; así funciona en local, en dist/ y
       en cualquier hosting estático. */
    fingerprint: async function () {
      try {
        const r = await fetch("/api/version?t=" + Date.now(), { cache: "no-store" });
        if (r.ok) {
          const d = await r.json();
          if (d && d.build) return { id: "srv:" + d.build, build: d.build, at: d.at || null };
        }
      } catch (e) { /* sin API: probamos el build estático */ }

      try {
        const r = await fetch("/version.json?t=" + Date.now(), { cache: "no-store" });
        if (r.ok) {
          const d = await r.json();
          if (d && d.build) return { id: "ver:" + d.build, build: d.build, at: d.at || null };
        }
      } catch (e) { /* sin version.json */ }

      try {
        const r = await fetch(global.location.pathname + "?t=" + Date.now(), { method: "HEAD", cache: "no-store" });
        if (r.ok) {
          const etag = r.headers.get("etag") || "";
          const lm = r.headers.get("last-modified") || "";
          const len = r.headers.get("content-length") || "";
          const id = "hdr:" + etag + "|" + lm + "|" + len;
          if (etag || lm || len) return { id: id, build: (etag || lm || len).slice(0, 24), at: lm || null };
        }
      } catch (e) { /* hosting sin cabeceras */ }

      return null;
    },

    init: function () {
      const self = this;
      this.fingerprint().then(function (fp) {
        self.current = fp;
        self.latest = fp;
        // si aún no había huella, la primera válida es la de referencia
        self.startPolling();
      });
    },

    startPolling: function () {
      const self = this;
      if (this.timer) return;
      this.timer = setInterval(function () { self.check(true); }, POLL_MS);
      global.addEventListener("focus", function () { self.check(); });
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") self.check(true);
      });
    },

    check: async function (force) {
      const now = Date.now();
      if (!force && now - this.lastCheck < MIN_GAP_MS) return;
      this.lastCheck = now;
      const fp = await this.fingerprint();
      if (!fp) return;
      if (!this.current) { this.current = fp; return; }
      const prev = this.current;
      this.latest = fp;
      if (fp.id === prev.id) {
        /* si ya no hay nada nuevo, el aviso desaparece por sí solo */
        if (this.shown) this.hide();
        this.resetReloadTries();
        return;
      }
      /* si cambió la fuente de la huella (API → version.json → cabeceras),
         no es una actualización: reajustamos la referencia sin molestar. */
      if (fp.id.split(":")[0] !== prev.id.split(":")[0]) {
        this.current = fp;
        return;
      }
      this.show();
    },

    /* Recarga saltándose la caché del navegador: si el hosting sirve el HTML
       viejo, el aviso vuelve a salir en lugar de dar la actualización por hecha. */
    hardReload: function () {
      try {
        const n = (Number(global.sessionStorage.getItem(RELOAD_KEY)) || 0) + 1;
        global.sessionStorage.setItem(RELOAD_KEY, String(n));
      } catch (e) { /* sin sessionStorage */ }
      const base = global.location.pathname || "/";
      const url = base + "?v=" + Date.now() + (global.location.hash || "");
      global.location.replace(url);
    },

    reloadTries: function () {
      try { return Number(global.sessionStorage.getItem(RELOAD_KEY)) || 0; }
      catch (e) { return 0; }
    },

    resetReloadTries: function () {
      try { global.sessionStorage.removeItem(RELOAD_KEY); } catch (e) { /* nada */ }
    },

    /* Escape de emergencia: si el despliegue nunca llega, no dejamos al jugador
       fuera del juego para siempre. */
    forceDismiss: function () {
      this.showEscape = false;
      this.current = this.latest;
      this.resetReloadTries();
      this.hide();
    },

    show: function () {
      const self = this;
      this.shown = true;
      document.documentElement.classList.add("update-lock");
      let el = document.getElementById("updateOverlay");
      if (!el) {
        el = document.createElement("div");
        el.className = "update-screen";
        el.id = "updateOverlay";
        el.setAttribute("role", "dialog");
        el.setAttribute("aria-modal", "true");
        el.innerHTML =
          '<div class="update-card">' +
            '<span class="update-stamp">Actualización obligatoria</span>' +
            "<h2>Actualiza para seguir jugando</h2>" +
            "<p>Hay una versión nueva publicada. El juego se actualiza solo cuando recargas: se cierran las partidas que estén a medias, así que hazlo ahora.</p>" +
            '<div class="update-actions">' +
              '<button class="menu-btn primary" id="updateNow"><span class="k">↻</span>' +
                '<span class="lbl">Actualizar ahora<em>Recarga con la versión nueva</em></span></button>' +
            "</div>" +
            '<div class="update-meta" id="updateMeta"></div>' +
            '<div class="update-escape" id="updateEscape" hidden>' +
              '<p class="update-note">Si ya has recargado varias veces y el aviso sigue saliendo, el despliegue aún no ha terminado.</p>' +
              '<button class="btn-sm" id="updateSkip" type="button">Jugar con la versión que tengo</button>' +
            "</div>" +
          "</div>";
        document.body.appendChild(el);
        document.getElementById("updateNow").addEventListener("click", function () {
          self.hardReload();
        });
        document.getElementById("updateSkip").addEventListener("click", function () {
          self.forceDismiss();
        });
        /* el aviso no se puede cerrar: si algo lo quita, vuelve */
        const guard = new global.MutationObserver(function () {
          if (!document.getElementById("updateOverlay")) {
            global.setTimeout(function () { if (self.shown) self.show(); }, 400);
          }
        });
        guard.observe(document.body, { childList: true });
        global.addEventListener("keydown", function (ev) {
          if (self.shown && ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); }
        }, true);
      } else {
        el.hidden = false;
      }
      const meta = document.getElementById("updateMeta");
      if (meta && this.latest) {
        meta.textContent = "Versión cargada: " + (this.current && this.current.build) +
          " · Disponible: " + this.latest.build;
      }
      const escape = document.getElementById("updateEscape");
      if (escape) escape.hidden = this.reloadTries() < 3;
      el.hidden = false;
      if (JOJO.sfx && JOJO.sfx.confirm) JOJO.sfx.confirm();
      this.insist = 0;
      /* mientras el aviso esté abierto, insistimos cada 12 s por si la pestaña
         vuelve de segundo plano o el hosting tarda en propagar el despliegue */
      if (this._insistTimer) global.clearInterval(this._insistTimer);
      this._insistTimer = global.setInterval(function () {
        if (!self.shown) { global.clearInterval(self._insistTimer); return; }
        self.insist++;
        self.check(true);
        const el2 = document.getElementById("updateOverlay");
        if (!el2) self.show(); else el2.hidden = false;
      }, 12000);
    },

    hide: function () {
      const el = document.getElementById("updateOverlay");
      if (el) el.remove();
      document.documentElement.classList.remove("update-lock");
      if (this._insistTimer) { global.clearInterval(this._insistTimer); this._insistTimer = 0; }
      this.shown = false;
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
