/* =========================================================
   ui/chat.js — chat en vivo dentro del combate
   Usa el relay MQTT de net/relay.js, así que funciona sin servidor
   propio (el juego vive en un dominio estático). Se abre con el
   botón de la cabecera del combate y no tapa la barra de poderes.
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  if (!JOJO) return;
  const $ = (id) => document.getElementById(id);
  const esc = JOJO.util.esc;

  function initials(name) {
    const s = String(name || "?").trim();
    const parts = s.split(/\s+/).filter(Boolean);
    return ((parts[0] || "?")[0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
  }

  function clock(at) {
    const d = new Date(at || Date.now());
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  const chat = JOJO.chatUI = {
    built: false,
    isOpen: false,
    unread: 0,

    /* ------------------------------ arranque ------------------------------ */
    init: function () {
      if (this.built) return;
      this.built = true;
      const self = this;

      const btn = $("battleChatBtn");
      if (btn) btn.addEventListener("click", function () { self.toggle(); });
      const close = $("battleChatClose");
      if (close) close.addEventListener("click", function () { self.close(); });
      const overlay = $("battleChat");
      if (overlay) {
        overlay.addEventListener("click", function (ev) {
          if (ev.target === overlay) self.close();
        });
      }
      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && self.isOpen) self.close();
      });

      const form = $("relayForm");
      if (form) {
        form.addEventListener("submit", function (ev) {
          ev.preventDefault();
          const input = $("relayInput");
          const text = (input.value || "").trim();
          if (!text) return;
          if (!JOJO.relay || !JOJO.relay.connected) {
            JOJO.ui && JOJO.ui.toast("Conectando con el chat, espera un segundo…");
            return;
          }
          if (JOJO.relay.send(text)) input.value = "";
        });
      }

      const join = document.querySelector("#battleChat form[data-relay-join]");
      if (join) {
        join.addEventListener("submit", function (ev) {
          ev.preventDefault();
          const code = (join.elements.code.value || "").trim().toLowerCase();
          if (!code) return;
          JOJO.relay.setChannel(code);
          join.reset();
          self.paint();
        });
      }

      const chans = $("relayChannels");
      if (chans) {
        chans.addEventListener("click", function (ev) {
          const b = ev.target.closest("[data-relay-ch]");
          if (!b) return;
          JOJO.relay.setChannel(b.getAttribute("data-relay-ch"));
          self.paint();
        });
      }

      const r = JOJO.relay;
      if (r) {
        r.on("status", function () { self.paint(); });
        r.on("message", function () {
          if (!self.isOpen) { self.unread++; self.paintBadge(); }
          self.paint();
        });
        r.on("presence", function () { self.paint(); });
        r.on("channel", function () { self.paint(); });
      }
      this.paintBadge();
    },

    /* Nombre visible en el chat: el del perfil activo. */
    myName: function () {
      const p = JOJO.profiles && JOJO.profiles.current && JOJO.profiles.current();
      const acc = JOJO.online && JOJO.online.state && JOJO.online.state.account;
      return (p && p.name) || (acc && acc.name) || "Jugador";
    },

    /* Conecta solo la primera vez (o si se cayó y el usuario lo reabre). */
    connect: function () {
      const r = JOJO.relay;
      if (!r) return;
      if (!r.name) r.setName(this.myName());
      if (r.connected || r.ws) return;
      r.connect(this.myName());
    },

    /* El nombre del chat sigue al perfil activo (por si cambia de cuenta). */
    syncName: function () {
      const r = JOJO.relay;
      if (r && r.connected && r.name !== this.myName()) r.setName(this.myName());
    },

    /* ------------------------------ abrir / cerrar ------------------------------ */
    toggle: function () { this.isOpen ? this.close() : this.open(); },

    open: function () {
      const overlay = $("battleChat");
      if (!overlay) return;
      this.isOpen = true;
      this.unread = 0;
      this.paintBadge();
      overlay.hidden = false;
      this.syncName();
      this.connect();
      this.paint();
      const self = this;
      setTimeout(function () {
        const input = $("relayInput");
        if (input && self.isOpen) input.focus({ preventScroll: true });
      }, 60);
    },

    close: function () {
      const overlay = $("battleChat");
      this.isOpen = false;
      if (overlay) overlay.hidden = true;
    },

    paintBadge: function () {
      const b = $("battleChatBadge");
      if (!b) return;
      if (this.unread > 0 && !this.isOpen) {
        b.hidden = false;
        b.textContent = this.unread > 9 ? "9+" : String(this.unread);
      } else {
        b.hidden = true;
      }
    },

    /* ------------------------------ pintado ------------------------------ */
    paint: function () {
      const r = JOJO.relay;
      const log = $("relayLog");
      const tag = $("relayStatus");
      const online = $("relayOnline");
      if (!r) return;
      if (tag) {
        tag.textContent = r.connected ? "conectado" : "conectando…";
        tag.className = "relay-status" + (r.connected ? " ok" : " warn");
      }
      if (!log) return;
      const me = this.myName();
      const lista = r.messagesFor(r.channel);
      log.innerHTML = lista.length
        ? lista.map(function (m) {
            const mine = m.n === me;
            return (
              '<div class="chat-msg' + (mine ? " mine" : "") + '">' +
                '<span class="cm-av" aria-hidden="true">' + esc(initials(m.n)) + "</span>" +
                '<div class="cm-body"><div class="cm-head"><b>' + esc(mine ? "Tú" : m.n) +
                  "</b><time>" + clock(m.at) + '</time></div><p class="cm-text">' +
                  esc(m.t) + "</p></div></div>"
            );
          }).join("")
        : '<p class="chat-empty">' + (r.connected
            ? "Nadie ha escrito todavía en este canal. Rompe el hielo."
            : "Conectando con el chat…") + "</p>";
      log.scrollTop = log.scrollHeight;

      if (online) {
        const users = r.online();
        online.innerHTML = users.length
          ? users.map(function (n) {
              return '<span class="ol-chip"><i>' + esc(initials(n)) + "</i>" + esc(n) + "</span>";
            }).join("")
          : '<span class="ol-chip empty">nadie más conectado</span>';
      }

      const chans = $("relayChannels");
      if (chans) {
        chans.querySelectorAll("[data-relay-ch]").forEach(function (b) {
          b.classList.toggle("on", b.getAttribute("data-relay-ch") === r.channel);
        });
      }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
