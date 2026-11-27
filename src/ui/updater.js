/* =========================================================
   fx/../ui/updater.js — «hay una versión nueva» sin recargar a mano
   Compara la huella del build cargado con la del servidor y, si
   cambió (porque editaste el proyecto o se redesplegó), muestra una
   pantalla pidiendo actualizar.
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const POLL_MS = 45000;
  const MIN_GAP_MS = 8000;

  const upd = JOJO.updater = {
    current: null,
    latest: null,
    dismissed: null,
    shown: false,
    timer: 0,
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
      this.timer = setInterval(function () { self.check(); }, POLL_MS);
      global.addEventListener("focus", function () { self.check(); });
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") self.check();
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
      if (fp.id === prev.id) return;
      /* si cambió la fuente de la huella (API → version.json → cabeceras),
         no es una actualización: reajustamos la referencia sin molestar. */
      if (fp.id.split(":")[0] !== prev.id.split(":")[0]) {
        this.current = fp;
        return;
      }
      if (this.shown) return;
      if (this.dismissed === fp.id) return;
      this.show();
    },

    show: function () {
      if (this.shown) return;
      const self = this;
      this.shown = true;
      let el = document.getElementById("updateOverlay");
      if (!el) {
        el = document.createElement("div");
        el.className = "update-screen";
        el.id = "updateOverlay";
        el.setAttribute("role", "dialog");
        el.setAttribute("aria-modal", "true");
        el.innerHTML =
          '<div class="update-card">' +
            '<span class="update-stamp">Nueva versión</span>' +
            "<h2>El juego tiene una actualización</h2>" +
            "<p>Hay cambios publicados desde que abriste esta pestaña. Recarga para jugar la última versión.</p>" +
            '<div class="update-actions">' +
              '<button class="menu-btn primary" id="updateNow"><span class="k">↻</span>' +
                '<span class="lbl">Actualizar ahora<em>Recarga con la versión nueva</em></span></button>' +
              '<button class="btn-sm" id="updateLater">Seguir con esta versión</button>' +
            "</div>" +
            '<div class="update-meta" id="updateMeta"></div>' +
          "</div>";
        document.body.appendChild(el);
        document.getElementById("updateNow").addEventListener("click", function () {
          global.location.reload();
        });
        document.getElementById("updateLater").addEventListener("click", function () {
          self.dismissed = self.latest ? self.latest.id : null;
          self.hide();
        });
      } else {
        el.hidden = false;
      }
      const meta = document.getElementById("updateMeta");
      if (meta && this.latest) {
        meta.textContent = "Versión cargada: " + (this.current && this.current.build) +
          " · Disponible: " + this.latest.build;
      }
      el.hidden = false;
      if (JOJO.sfx && JOJO.sfx.confirm) JOJO.sfx.confirm();
    },

    hide: function () {
      const el = document.getElementById("updateOverlay");
      if (el) el.hidden = true;
      this.shown = false;
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
