/* =========================================================
   ui/lobby.js — sala de juegos en línea: cuentas, chat y duelos
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const esc = JOJO.util.esc;
  const $ = (id) => document.getElementById(id);

  const net = () => JOJO.online;

  function clock(at) {
    const d = new Date(at || Date.now());
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function initials(name) {
    const s = String(name || "?").trim();
    return (s[0] || "?").toUpperCase();
  }

  /* =========================== estado del duelo =========================== */
  const duel = {
    battle: null,
    hostId: null,
    heroId: null,
    foeId: null,
    last: null,
    over: false,
    winnerId: null
  };

  function resetDuel() {
    duel.battle = null;
    duel.hostId = null;
    duel.heroId = null;
    duel.foeId = null;
    duel.last = null;
    duel.over = false;
    duel.winnerId = null;
  }

  const lobby = JOJO.lobby = {
    built: false,
    tab: "login",

    /* ------------------------------ ciclo de vida ------------------------------ */
    init: function () {
      const n = net();
      if (!n) return;
      n.on("status", () => this.paintAll());
      n.on("account", (acc) => {
        /* mantiene al día la lista de cuentas del administrador */
        const st = n.state;
        if (acc && Array.isArray(st.accounts) && st.accounts.length) {
          st.accounts = st.accounts.map(function (a) { return a.id === acc.id ? acc : a; });
        }
      });
      n.on("account", () => this.paintAll());
      n.on("chat:list", () => this.paintChat());
      n.on("chat", () => { this.paintChat(); this.markUnread(); });
      n.on("rooms", () => { this.paintSub(); this.paintRoomList(); });
      n.on("presence", () => { this.paintSub(); this.paintOnline(); });
      n.on("accounts", () => {
        if (!net().state.room) this.paintRoomList();
        const host = document.getElementById("adminOnlineHost");
        if (host && JOJO.adminUI && JOJO.adminUI.refreshOnline) JOJO.adminUI.refreshOnline();
      });
      n.on("account", () => this.paintSub());
      n.on("config", () => this.renderGoogle());
      n.on("room", () => this.paintRoom());
      n.on("roomchat", () => this.paintRoomChat());
      n.on("duel", (msg) => this.onDuel(msg));
      n.on("act", (msg) => this.onGuestAct(msg));
      n.on("state", (state) => this.onState(state));
      n.on("finish", (msg) => this.onFinish(msg));
      n.on("reset", () => { resetDuel(); this.paintRoom(); });
      n.restore();
    },

    /* ------------------------------ pintado general ------------------------------ */
    paintSub: function () {
      const sub = $("lobbySub");
      if (!sub) return;
      const st = net().state;
      if (st.account && st.account.local) {
        const enLinea = JOJO.relay && JOJO.relay.connected ? JOJO.relay.online().length : 0;
        sub.textContent = "Cuenta local · chat en vivo (" + (JOJO.relay && JOJO.relay.connected ? enLinea + " en línea" : "conectando…") +
          ") · las salas de duelo necesitan el servidor";
        return;
      }
      const tokens = st.account
        ? (st.account.infiniteTokens ? "∞ tokens" : (st.account.tokens || 0) + (st.account.tokens === 1 ? " token" : " tokens"))
        : "";
      sub.textContent = st.account
        ? "Conectado como " + st.account.name + " · " + tokens + " · " + st.online.length + " en línea · " +
          (st.rooms.length === 1 ? "1 sala abierta" : st.rooms.length + " salas abiertas")
        : "Regístrate o entra para chatear y retar a tus amigos en una sala privada.";
    },

    paintAll: function () {
      const host = $("lobbyBody");
      if (!host) return;
      const st = net().state;
      this.paintSub();
      this.clearUnread();
      if (!st.account) {
        host.innerHTML = this.viewAuth();
        this.bindAuth();
        return;
      }
      if (st.account.local) {
        this.built = false;
        host.innerHTML = this.viewLocalAccount();
        this.bindLocalAccount();
        this.initRelay();
        this.bindRelay();
        this.paintRelay();
        return;
      }
      if (!this.built || !$("lobbyChatList")) {
        host.innerHTML = this.viewLobby();
        this.bindLobby();
        this.built = true;
      }
      this.paintChat();
      this.paintOnline();
      this.paintRoomList();
      this.paintRoom();
      this.paintAdminHost();
    },

    /* El panel de usuarios/tokens va a todo el ancho, debajo de las dos
       columnas: dentro de la tarjeta de salas se cortaba la tabla. */
    paintAdminHost: function () {
      const host = $("lobbyAdminHost");
      if (!host) return;
      if (!net().isAdmin()) {
        host.innerHTML = "";
        host._sig = "";
        return;
      }
      const st = net().state;
      const sig = (st.accounts || []).map(function (a) {
        return a.id + ":" + a.tokens + ":" + a.credits + ":" + a.wins + ":" + a.battles;
      }).join("|");
      if (host._sig === sig && host.childElementCount) return;
      host._sig = sig;
      host.innerHTML = this.viewAccounts();
      this.bindAccounts(host);
      this.ensureAccounts();
    },

    /* ------------------------------ vista: entrar ------------------------------ */
    viewAuth: function () {
      const st = net().state;
      const notice = st.notice || (st.mode === "local"
        ? "Abre el juego con «npm start» para jugar en línea con tus amigos."
        : "");
      const tab = this.tab === "register" ? "register" : "login";
      return (
        '<div class="lobby-auth">' +
          '<div class="auth-card">' +
            '<div class="auth-tabs">' +
              '<button class="auth-tab ' + (tab === "login" ? "on" : "") + '" data-auth-tab="login">Entrar</button>' +
              '<button class="auth-tab ' + (tab === "register" ? "on" : "") + '" data-auth-tab="register">Crear cuenta</button>' +
            "</div>" +
            '<form class="auth-form" data-auth="' + tab + '" autocomplete="off">' +
              '<label class="field-plain">Nombre<input name="name" autocomplete="username" maxlength="20"></label>' +
              '<label class="field-plain">Contraseña<input name="pass" type="password" autocomplete="current-password" maxlength="64"></label>' +
              (tab === "register"
                ? '<label class="field-plain">Repetir contraseña<input name="pass2" type="password" autocomplete="new-password" maxlength="64"></label>'
                : "") +
              '<div class="auth-msg" data-auth-msg>' + (st.error ? esc(st.error) : "") + "</div>" +
              '<button class="menu-btn primary" type="submit"><span class="k">' + (tab === "register" ? "＋" : "▶") +
                '</span><span class="lbl">' + (tab === "register" ? "Crear mi cuenta" : "Entrar") + "</span></button>" +
            "</form>" +
            '<div class="auth-or"><i></i><span>o</span><i></i></div>' +
            '<div class="auth-google" id="googleBtn"></div>' +
            '<p class="auth-note auth-google-note" id="googleNote" hidden>Google no pudo validar este origen. Añade esta dirección en los orígenes autorizados del cliente OAuth (Google Cloud Console) y espera unos minutos.</p>' +
            (notice ? '<p class="auth-note">' + esc(notice) + "</p>" : "") +
          "</div>" +
          '<div class="auth-side">' +
            '<div class="auth-side-art" aria-hidden="true">ゴ</div>' +
            '<h3>Qué puedes hacer en línea</h3>' +
            '<ul class="auth-list">' +
              "<li><b>Chat en vivo</b> con todos los jugadores conectados.</li>" +
              "<li><b>Salas privadas</b> con código para tus amigos y colegas.</li>" +
              "<li><b>Duelos por turnos</b> entre dos personas, Stand contra Stand.</li>" +
            "</ul>" +
            '<button class="link" data-auth-tab="register">Todavía no tengo cuenta</button>' +
          "</div>" +
        "</div>"
      );
    },

    bindAuth: function () {
      const host = $("lobbyBody");
      if (!host) return;
      this.renderGoogle();
      host.querySelectorAll("[data-auth-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          JOJO.sfx && JOJO.sfx.select();
          this.tab = btn.getAttribute("data-auth-tab");
          net().state.error = "";
          this.paintAll();
        });
      });
      const form = host.querySelector("form[data-auth]");
      if (!form) return;
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const kind = form.getAttribute("data-auth");
        const f = form.elements;
        const msg = host.querySelector("[data-auth-msg]");
        const name = f.name.value.trim();
        const pass = f.pass.value;
        if (!name || !pass) { if (msg) msg.textContent = "Rellena el nombre y la contraseña."; return; }
        if (kind === "register" && pass !== f.pass2.value) {
          if (msg) msg.textContent = "Las contraseñas no coinciden.";
          return;
        }
        if (msg) msg.textContent = "Conectando…";
        const res = kind === "register" ? await net().register(name, pass) : await net().login(name, pass);
        if (!res.ok) {
          if (msg) msg.textContent = res.error || "No se pudo entrar.";
          return;
        }
        JOJO.sfx && JOJO.sfx.confirm();
        JOJO.ui && JOJO.ui.toast(res.local
          ? "Cuenta creada y guardada en este navegador: " + res.account.name
          : "En línea como " + res.account.name + ".");
        this.built = false;
        this.paintAll();
      });
    },

    /* ------------------------------ Google Sign-In ------------------------------ */
    _gsi: null,

    loadGoogleScript: function () {
      if (this._gsi) return this._gsi;
      this._gsi = new Promise((resolve, reject) => {
        const id = "gsi-client";
        const existing = document.getElementById(id);
        if (existing) {
          existing.addEventListener("load", () => resolve(true), { once: true });
          if (global.google && global.google.accounts) resolve(true);
          return;
        }
        const script = document.createElement("script");
        script.id = id;
        script.src = "https://accounts.google.com/gsi/client?hl=es";
        script.async = true;
        script.defer = true;
        script.addEventListener("load", () => resolve(true), { once: true });
        script.addEventListener("error", () => reject(new Error("No se pudo cargar Google")), { once: true });
        document.head.appendChild(script);
      });
      return this._gsi;
    },

    renderGoogle: function () {
      const holder = $("googleBtn");
      const st = net().state;
      if (!holder) return;
      if (!st.googleClientId) {
        holder.innerHTML = "";
        if (st.mode === "online" || st.mode === "offline") net().loadConfig();
        return;
      }
      if (this._googleRendered === st.googleClientId && holder.childElementCount) return;
      this.loadGoogleScript().then(() => {
        if (!global.google || !global.google.accounts || !$("googleBtn")) return;
        if (!this._googleInit || this._googleInitFor !== st.googleClientId) {
          global.google.accounts.id.initialize({
            client_id: st.googleClientId,
            callback: (response) => this.onGoogleCredential(response),
            error_callback: (err) => this.onGoogleError(err),
            ux_mode: "popup",
            auto_select: false,
            cancel_on_tap_outside: true
          });
          this._googleInit = true;
          this._googleInitFor = st.googleClientId;
        }
        holder.innerHTML = "";
        global.google.accounts.id.renderButton(holder, {
          type: "standard",
          theme: "filled_black",
          size: "large",
          shape: "pill",
          text: "signin_with",
          logo_alignment: "left",
          locale: "es",
          width: 320
        });
        this._googleRendered = st.googleClientId;
      }).catch(() => {
        if (holder) holder.innerHTML = '<p class="auth-note">No se pudo cargar Google.</p>';
      });
    },

    onGoogleError: function (err) {
      const note = $("googleNote");
      if (!note) return;
      const origin = (global.location && global.location.origin) || "este origen";
      note.hidden = false;
      note.textContent = "Google rechazó " + origin + " (" + ((err && (err.type || err.message)) || "origin_mismatch") +
        "). Añade esa dirección en «Orígenes de JavaScript autorizados» del cliente OAuth y espera unos minutos.";
    },

    onGoogleCredential: async function (response) {
      const msg = document.querySelector("[data-auth-msg]");
      if (!response || !response.credential) {
        if (msg) msg.textContent = "Google no devolvió una credencial válida.";
        return;
      }
      if (msg) msg.textContent = "Conectando con Google…";
      const res = await net().googleLogin(response.credential);
      if (!res.ok) {
        if (msg) msg.textContent = res.error || "No se pudo entrar con Google.";
        return;
      }
      JOJO.sfx && JOJO.sfx.confirm();
      JOJO.ui && JOJO.ui.toast("Bienvenido, " + res.account.name + ".");
      this.built = false;
      this.paintAll();
    },

    /* Cuenta guardada solo en este navegador (juego publicado sin servidor). */
    viewLocalAccount: function () {
      const st = net().state;
      const a = st.account || {};
      return (
        '<div class="local-account">' +
          '<div class="la-card">' +
            '<span class="la-stamp">Cuenta activa</span>' +
            '<h3>' + esc(a.name || "Jugador") + "</h3>" +
            '<p class="la-meta">Perfil guardado en este navegador · ' +
              (a.role === "admin" ? "administrador" : "jugador") + "</p>" +
            '<div class="la-credits"><b>' + (a.role === "admin" ? "∞" : (a.credits || 0)) +
              "</b><span>créditos</span></div>" +
            '<p class="la-note">Tu cuenta queda guardada aquí: puedes cerrar el juego y volver cuando quieras sin perder créditos ni progreso.</p>' +
            '<div class="la-actions">' +
              '<button class="btn-sm" data-la="title">Ir a jugar</button>' +
              '<button class="btn-sm" data-la="logout">Cerrar sesión</button>' +
            "</div>" +
          "</div>" +
          this.viewRelay() +
          this.viewBackendConnect() +
        "</div>"
      );
    },

    /* Chat en vivo sin servidor propio (broker MQTT público y gratuito). */
    viewRelay: function () {
      return (
        '<div class="la-card relay-card">' +
          '<header class="relay-head">' +
            "<h3>Chat en vivo</h3>" +
            '<span class="relay-status" id="relayStatus">conectando…</span>' +
          "</header>" +
          '<div class="relay-channels" id="relayChannels">' +
            '<button class="relay-ch on" data-relay-ch="general">General</button>' +
            '<form class="relay-join" data-relay-join>' +
              '<input name="code" maxlength="6" aria-label="Código de sala">' +
              '<button class="btn-sm" type="submit">Entrar en sala</button>' +
            "</form>" +
          "</div>" +
          '<div class="relay-log" id="relayLog"></div>' +
          '<form class="chat-form" id="relayForm" autocomplete="off">' +
            '<input id="relayInput" maxlength="280" aria-label="Mensaje">' +
            '<button class="btn-sm primary" type="submit">Enviar</button>' +
          "</form>" +
          '<div class="online-strip"><span class="ol-title">En línea</span><div class="ol-list" id="relayOnline"></div></div>' +
        "</div>"
      );
    },

    viewBackendConnect: function () {
      const st = net().state;
      return (
        '<div class="la-card la-connect">' +
          '<div class="la-connect-head">Salas de duelo y cuentas en línea</div>' +
          '<p class="la-note">El chat ya funciona sin servidor. Las salas de duelo y las cuentas con créditos necesitan el servidor Node del juego: si lo tienes encendido (o lo despliegas en un hosting gratis), pega aquí su dirección.</p>' +
          '<form class="la-form" data-backend>' +
            '<input class="search" name="url" placeholder="https://mi-servidor.com" value="' + esc(st.backendHint || "") + '">' +
            '<button class="btn-sm primary" type="submit">Conectar</button>' +
          "</form>" +
          '<div class="p-msg" data-backend-msg></div>' +
        "</div>"
      );
    },

    /* ---- ciclo de vida del chat sin servidor ---- */
    initRelay: function () {
      if (this._relayReady || !JOJO.relay) return;
      this._relayReady = true;
      const r = JOJO.relay;
      r.on("status", () => { this.paintRelay(); });
      r.on("message", () => { this.paintRelay(); });
      r.on("presence", () => { this.paintRelay(); });
      r.on("channel", () => { this.paintRelay(); });
      const st = net().state;
      r.connect((st.account && st.account.name) || "Jugador");
      r.setChannel("general");
    },

    paintRelay: function () {
      const log = $("relayLog");
      const tag = $("relayStatus");
      const online = $("relayOnline");
      const r = JOJO.relay;
      if (!log || !r) return;
      const st = net().state;
      const me = (st.account && st.account.name) || r.name;
      if (tag) {
        tag.textContent = r.connected ? "conectado" : "reconectando…";
        tag.className = "relay-status" + (r.connected ? " ok" : " warn");
      }
      const lista = r.messagesFor(r.channel);
      log.innerHTML = lista.length
        ? lista.map((m) => {
            const mine = m.n === me;
            return (
              '<div class="chat-msg' + (mine ? " mine" : "") + '">' +
                '<span class="cm-av" aria-hidden="true">' + esc(initials(m.n)) + "</span>" +
                '<div class="cm-body"><div class="cm-head"><b>' + esc(mine ? "Tú" : m.n) +
                  "</b><time>" + clock(m.at) + '</time></div><p class="cm-text">' +
                  esc(m.t) + "</p></div></div>"
            );
          }).join("")
        : '<p class="chat-empty">' + (r.connected ? "Nadie ha escrito todavía en este canal." : "Conectando con el chat…") + "</p>";
      log.scrollTop = log.scrollHeight;
      if (online) {
        const users = r.online();
        online.innerHTML = users.length
          ? users.map((n) => '<span class="ol-chip"><i>' + esc(initials(n)) + "</i>" + esc(n) + "</span>").join("")
          : '<span class="ol-chip empty">nadie más conectado</span>';
      }
      const chans = $("relayChannels");
      if (chans) {
        chans.querySelectorAll("[data-relay-ch]").forEach((b) => {
          b.classList.toggle("on", b.getAttribute("data-relay-ch") === r.channel);
        });
      }
    },

    bindRelay: function () {
      const form = $("relayForm");
      if (form && !form._bound) {
        form._bound = true;
        form.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const input = $("relayInput");
          const text = (input.value || "").trim();
          if (!text) return;
          if (!JOJO.relay.connected) { JOJO.ui && JOJO.ui.toast("Conectando con el chat, espera un segundo…"); return; }
          JOJO.relay.send(text);
          input.value = "";
        });
      }
      const join = document.querySelector("form[data-relay-join]");
      if (join && !join._bound) {
        join._bound = true;
        join.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const code = (join.elements.code.value || "").trim().toLowerCase();
          if (!code) return;
          JOJO.relay.setChannel(code);
          join.reset();
          this.paintRelay();
        });
      }
      const chans = $("relayChannels");
      if (chans && !chans._bound) {
        chans._bound = true;
        chans.addEventListener("click", (ev) => {
          const b = ev.target.closest("[data-relay-ch]");
          if (!b) return;
          JOJO.relay.setChannel(b.getAttribute("data-relay-ch"));
        });
      }
    },

    bindLocalAccount: function () {
      const host = $("lobbyBody");
      if (!host) return;
      host.querySelectorAll("[data-la]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const act = btn.getAttribute("data-la");
          if (act === "title") { JOJO.ui && JOJO.ui.show("title"); return; }
          if (act === "logout") {
            net().logout();
            this.built = false;
            this.tab = "login";
            this.paintAll();
          }
        });
      });
      const form = host.querySelector("form[data-backend]");
      if (!form) return;
      const msg = host.querySelector("[data-backend-msg]");
      const say = (text, bad) => {
        if (!msg) return;
        msg.textContent = text;
        msg.className = "p-msg " + (bad ? "bad" : "ok");
      };
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const url = form.elements.url.value.trim();
        if (!url) return;
        say("Comprobando el servidor…");
        const probe = await net().probeBackend(url);
        if (!probe.ok) { say(probe.error, true); return; }
        net().setBackend(url);
        say("Servidor encontrado (" + probe.online + " en línea, " + probe.rooms + " salas). Entra con tu nombre y contraseña para jugar en línea.");
        JOJO.sfx && JOJO.sfx.confirm();
        setTimeout(() => {
          net().logout();
          this.built = false;
          this.tab = "login";
          this.paintAll();
        }, 900);
      });
    },
    viewLobby: function () {
      return (
        '<div class="lobby-grid">' +
          '<section class="lcard chat-card">' +
            '<header class="lcard-head">' +
              "<h3>Chat en vivo</h3>" +
              '<span class="lcard-tag" id="lobbyStatusTag">—</span>' +
            "</header>" +
            '<div class="chat-log" id="lobbyChatList"></div>' +
            '<form class="chat-form" id="lobbyChatForm" autocomplete="off">' +
              '<input id="lobbyChatInput" maxlength="280" aria-label="Mensaje">' +
              '<button class="btn-sm primary" type="submit">Enviar</button>' +
            "</form>" +
            '<div class="online-strip"><span class="ol-title">En línea</span><div class="ol-list" id="lobbyOnlineList"></div></div>' +
          "</section>" +
          '<section class="lcard rooms-card">' +
            '<header class="lcard-head">' +
              "<h3>Salas de duelo</h3>" +
              '<button class="btn-sm ghost" id="lobbyLogout">Cerrar sesión</button>' +
            "</header>" +
            '<div id="lobbyRoomPanel"></div>' +
          "</section>" +
        "</div>" +
        '<div id="lobbyAdminHost" class="lobby-admin"></div>'
      );
    },

    bindLobby: function () {
      const form = $("lobbyChatForm");
      if (form) {
        form.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const input = $("lobbyChatInput");
          const text = (input.value || "").trim();
          if (!text) return;
          net().chat(text);
          input.value = "";
        });
      }
      const out = $("lobbyLogout");
      if (out) out.addEventListener("click", () => {
        net().logout();
        this.built = false;
        this.tab = "login";
        this.paintAll();
      });
    },

    /* ------------------------------ chat ------------------------------ */
    paintChat: function () {
      const list = $("lobbyChatList");
      const tag = $("lobbyStatusTag");
      const st = net().state;
      if (tag) {
        tag.textContent = st.connected ? "conectado" : "reconectando…";
        tag.className = "lcard-tag" + (st.connected ? " ok" : " warn");
      }
      if (!list) return;
      const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
      list.innerHTML = st.chat.length
        ? st.chat.map((m) => {
            const mine = st.account && m.fromId === st.account.id;
            return (
              '<div class="chat-msg' + (mine ? " mine" : "") + '">' +
                '<span class="cm-av" aria-hidden="true">' + esc(initials(m.from)) + "</span>" +
                '<div class="cm-body">' +
                  '<div class="cm-head"><b>' + esc(mine ? "Tú" : m.from) + "</b><time>" + clock(m.at) + "</time></div>" +
                  '<p class="cm-text">' + esc(m.text) + "</p>" +
                "</div>" +
              "</div>"
            );
          }).join("")
        : '<p class="chat-empty">Nadie ha escrito todavía. Rompe el hielo.</p>';
      if (atBottom) list.scrollTop = list.scrollHeight;
    },

    /* aviso de mensajes nuevos cuando no estás en la pantalla */
    markUnread: function () {
      const onLobby = JOJO.ui && JOJO.ui.state.screen === "lobby";
      if (onLobby) return;
      this._unread = (this._unread || 0) + 1;
      const nav = $("lobbyNav");
      if (nav) {
        nav.classList.add("has-unread");
        nav.setAttribute("data-unread", this._unread > 9 ? "9+" : String(this._unread));
      }
    },

    clearUnread: function () {
      this._unread = 0;
      const nav = $("lobbyNav");
      if (nav) {
        nav.classList.remove("has-unread");
        nav.removeAttribute("data-unread");
      }
    },

    paintOnline: function () {
      const list = $("lobbyOnlineList");
      if (!list) return;
      const st = net().state;
      list.innerHTML = st.online.length
        ? st.online.map((u) =>
            '<span class="ol-chip"><i>' + esc(initials(u.name)) + "</i>" + esc(u.name) + "</span>"
          ).join("")
        : '<span class="ol-chip empty">nadie más conectado</span>';
    },

    /* ------------------------------ salas ------------------------------ */
    paintRoomList: function () {
      const panel = $("lobbyRoomPanel");
      if (!panel) return;
      const st = net().state;
      if (st.room) { this.paintRoom(); return; }
      const rooms = st.rooms;
      panel.innerHTML =
        (st.account
          ? '<div class="room-tokenbar"><span>⬢ ' +
              (st.account.infiniteTokens ? "∞ tokens (administrador)" : (st.account.tokens || 0) + " tokens") +
            '</span><em>Cada duelo cuesta 1 token' +
            (net().isAdmin() ? ". Yadiel reparte tokens sin límite desde aquí abajo." : ". Pídeselos a Yadiel.") +
            "</em></div>"
          : "") +
        '<div class="room-forms">' +
          '<div class="room-block">' +
            '<div class="rb-head">Crear sala</div>' +
            '<p class="rb-hint">Te damos un código de 4 letras para pasar a tu rival.</p>' +
            '<form class="room-form" data-room="create" autocomplete="off">' +
              '<input name="name" maxlength="28" aria-label="Nombre de la sala">' +
              '<button class="btn-sm primary" type="submit">Crear y obtener código</button>' +
            "</form>" +
          "</div>" +
          '<div class="room-block">' +
            '<div class="rb-head">Unirse con código</div>' +
            '<p class="rb-hint">Escribe el código que te ha pasado el anfitrión.</p>' +
            '<form class="room-form" data-room="join" autocomplete="off">' +
              '<input name="code" maxlength="4" class="code-input" aria-label="Código de sala">' +
              '<button class="btn-sm" type="submit">Entrar en la sala</button>' +
            "</form>" +
          "</div>" +
        "</div>" +
        (st.error ? '<p class="room-error">' + esc(st.error) + "</p>" : "") +
        '<div class="room-list">' +
          (rooms.length
            ? rooms.map((r) =>
                '<button class="room-row" data-room-join="' + esc(r.code) + '">' +
                  '<span class="rr-code">' + esc(r.code) + "</span>" +
                  '<span class="rr-body">' +
                    '<span class="rr-name">' + esc(r.name) + "</span>" +
                    '<span class="rr-meta">' + esc(r.hostName) + (r.guestName ? " · vs " + esc(r.guestName) : " · esperando rival") + "</span>" +
                  "</span>" +
                  '<span class="rr-status ' + (r.seats > 1 ? "full" : "") + '">' + (r.status === "duel" ? "EN DUELO" : r.seats + "/2") + "</span>" +
                "</button>"
              ).join("")
            : '<p class="room-empty">No hay salas abiertas. Crea la primera y comparte el código.</p>') +
        "</div>";
      this.bindRoomForms(panel);
      this.paintAdminHost();
    },

    /* ------------------------------ administración: usuarios, tokens y créditos ------------------------------ */
    ensureAccounts: function () {
      if (!net().isAdmin()) return;
      const st = net().state;
      if ((st.accounts || []).length || this._accLoading) return;
      this._accLoading = true;
      const done = () => { this._accLoading = false; };
      net().loadAccounts().then(done, done);
    },

    viewAccounts: function () {
      const st = net().state;
      const list = st.accounts || [];
      const rows = list.map((a) => {
        const isMe = st.account && a.id === st.account.id;
        const provider = a.provider === "google" ? "Google" : "Clave";
        const tokenCell = a.infiniteTokens
          ? '<b class="acc-inf">∞</b>'
          : String(a.tokens || 0);
        const tokenOps = a.infiniteTokens
          ? '<span class="acc-inflabel">ilimitados</span>'
          : '<div class="acc-token-btns">' +
              [1, 5, 25].map((n) =>
                '<button class="btn-sm tiny" type="button" data-grant="' + esc(a.id) + '" data-amount="' + n + '">+' + n + "</button>"
              ).join("") +
              '<button class="btn-sm tiny" type="button" data-grant="' + esc(a.id) + '" data-amount="1000">+1k</button>' +
            "</div>";
        return (
          '<tr data-acc="' + esc(a.id) + '">' +
            '<td class="acc-name" data-label="">' + esc(a.name) + (isMe ? ' <span class="acc-me">tú</span>' : "") +
              '<span class="acc-meta">' + provider + (a.email ? " · " + esc(a.email) : "") + "</span></td>" +
            '<td class="acc-stats" data-label="Marcador">' + a.wins + "V · " + a.battles + "C</td>" +
            '<td class="acc-tokens" data-label="Tokens">' + tokenCell + "</td>" +
            '<td class="acc-token-ops" data-label="">' + tokenOps + "</td>" +
            '<td class="acc-credits" data-label="Créditos"><input class="search mini num" type="number" min="0" max="99999" value="' + (a.credits || 0) + '" data-cred="' + esc(a.id) + '"></td>' +
            '<td class="acc-actions" data-label=""><button class="btn-sm" type="button" data-cred-save="' + esc(a.id) + '">Guardar</button></td>' +
          "</tr>"
        );
      }).join("");
      return (
        '<div class="acc-panel">' +
          '<header class="acc-head"><h4>Usuarios en línea y tokens</h4>' +
            '<div class="acc-head-ops"><span class="acc-hint">Solo Yadiel ve este panel</span>' +
              '<button class="btn-sm ghost" id="accReload" type="button">Actualizar</button></div></header>' +
          '<form class="acc-create" data-admin-create autocomplete="off">' +
            '<div class="ac-title">Crear usuario</div>' +
            '<label>Nombre<input class="search mini" name="name" maxlength="20" placeholder="Jugador"></label>' +
            '<label>Contraseña<input class="search mini" name="pass" type="password" maxlength="64" placeholder="clave"></label>' +
            '<label>Tokens<input class="search mini num" name="tokens" type="number" min="0" value="5"></label>' +
            '<label>Créditos<input class="search mini num" name="credits" type="number" min="0" value="0"></label>' +
            '<button class="btn-sm primary" type="submit">Crear cuenta</button>' +
          "</form>" +
          (list.length
            ? '<div class="acc-scroll"><table class="acc-table">' +
                "<thead><tr><th>Cuenta</th><th>Marcador</th><th>Tokens</th><th>Dar tokens</th><th>Créditos</th><th></th></tr></thead>" +
                "<tbody>" + rows + "</tbody></table></div>"
            : '<p class="acc-empty">Cargando las cuentas del servidor…</p>') +
          '<p class="p-msg" data-acc-msg></p>' +
        "</div>"
      );
    },

    bindAccounts: function (panel) {
      if (!panel || panel._accBound) return;
      panel._accBound = true;
      const show = function (text, kind) {
        const msg = panel.querySelector("[data-acc-msg]");
        if (msg) { msg.textContent = text || ""; msg.className = "p-msg" + (kind ? " " + kind : ""); }
      };

      panel.addEventListener("submit", async (ev) => {
        const form = ev.target.closest("form[data-admin-create]");
        if (!form) return;
        ev.preventDefault();
        const f = form.elements;
        const btn = form.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;
        const res = await net().createAccount({
          name: f.name.value, pass: f.pass.value,
          tokens: f.tokens.value, credits: f.credits.value
        });
        if (btn) btn.disabled = false;
        if (!res.ok) return show(res.error, "bad");
        form.reset();
        f.tokens.value = 5; f.credits.value = 0;
        JOJO.sfx && JOJO.sfx.confirm();
        show("Cuenta creada: " + res.account.name + " · " + (res.account.tokens || 0) + " tokens", "ok");
        if (JOJO.ui) JOJO.ui.toast("Cuenta creada: " + res.account.name);
        this.paintRoomList();
      });

      panel.addEventListener("click", async (ev) => {
        const grant = ev.target.closest("[data-grant]");
        if (grant) {
          grant.disabled = true;
          const res = await net().grantTokens(grant.getAttribute("data-grant"), parseInt(grant.getAttribute("data-amount"), 10));
          grant.disabled = false;
          if (!res.ok) return show(res.error, "bad");
          JOJO.sfx && JOJO.sfx.confirm();
          show("+" + res.granted + " tokens a " + res.account.name + " · ahora tiene " + (res.account.tokens || 0), "ok");
          this.paintRoomList();
          return;
        }
        const reload = ev.target.closest("#accReload");
        if (reload) {
          reload.disabled = true;
          const res = await net().loadAccounts();
          reload.disabled = false;
          if (!res.ok) return show(res.error, "bad");
          show("Cuentas actualizadas.", "ok");
          this.paintRoomList();
          return;
        }
        const saveBtn = ev.target.closest("[data-cred-save]");
        if (saveBtn) {
          const id = saveBtn.getAttribute("data-cred-save");
          const input = panel.querySelector('[data-cred="' + id + '"]');
          const value = input ? parseInt(input.value, 10) || 0 : 0;
          const res = await net().setCredits(id, value);
          if (!res.ok) return show(res.error, "bad");
          show("Créditos de " + res.account.name + ": " + res.account.credits + " ¢", "ok");
          JOJO.sfx && JOJO.sfx.confirm();
          this.paintRoomList();
        }
      });
    },

    bindRoomForms: function (panel) {
      panel.querySelectorAll("form[data-room]").forEach((form) => {
        form.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const kind = form.getAttribute("data-room");
          if (kind === "create") {
            net().createRoom(form.elements.name.value.trim());
          } else {
            const code = (form.elements.code.value || "").toUpperCase().trim();
            if (!code) return;
            net().joinRoom(code);
          }
          form.reset();
        });
      });
      panel.querySelectorAll("[data-room-join]").forEach((btn) => {
        btn.addEventListener("click", () => {
          JOJO.sfx && JOJO.sfx.select();
          net().joinRoom(btn.getAttribute("data-room-join"));
        });
      });
    },

    /* ------------------------------ panel de la sala ------------------------------ */
    paintRoom: function () {
      const panel = $("lobbyRoomPanel");
      if (!panel) return;
      const st = net().state;
      const room = st.room;
      if (!room) { this.paintRoomList(); return; }

      const me = st.account;
      const amHost = room.hostId === me.id;
      const seat = amHost ? "host" : "guest";
      const hostPick = JOJO.byId(room.picks[room.hostId]);
      const guestPick = JOJO.byId(room.picks[room.guestId]);

      const seatHtml = function (who, name, pick, mine) {
        return (
          '<div class="seat' + (mine ? " mine" : "") + '">' +
            (pick ? '<div class="seat-fig" aria-hidden="true">' + JOJO.portrait.markup(pick) + "</div>" : "") +
            '<div class="seat-role">' + who + "</div>" +
            '<div class="seat-name">' + (name ? esc(name) : "—") + "</div>" +
            '<div class="seat-stand">' + (pick ? esc(pick.stand) : name ? "eligiendo…" : "libre") + "</div>" +
          "</div>"
        );
      };

      const duelActive = (room.status === "duel" || room.status === "done") && (duel.last || duel.hostId);

      panel.innerHTML =
        '<div class="room-head">' +
          '<div class="room-codewrap">' +
            '<div class="room-codetop">' +
              '<span class="room-code">' + esc(room.code) + "</span>" +
              '<button class="btn-sm" id="roomCopy" type="button">Copiar código</button>' +
            "</div>" +
            '<span class="room-codelabel">Pásaselo a tu rival para que entre</span>' +
          "</div>" +
          '<button class="btn-sm ghost" id="roomLeave">Salir de la sala</button>' +
        "</div>" +
        '<div class="room-name">' + esc(room.name) + "</div>" +
        '<div class="seats">' +
          seatHtml("Anfitrión", room.hostName, hostPick, amHost) +
          '<span class="seat-vs">VS</span>' +
          seatHtml("Rival", room.guestName, guestPick, !amHost) +
        "</div>" +
        (duelActive ? this.viewDuel() : this.viewPicking(room, seat, amHost, hostPick, guestPick)) +
        '<div class="room-chat">' +
          '<div class="rc-head">Chat de la sala</div>' +
          '<div class="rc-log" id="roomChatList"></div>' +
          '<form class="chat-form" id="roomChatForm" autocomplete="off">' +
            '<input id="roomChatInput" maxlength="280" aria-label="Mensaje de la sala">' +
            '<button class="btn-sm" type="submit">Enviar</button>' +
          "</form>" +
        "</div>" +
        (st.error ? '<p class="room-error">' + esc(st.error) + "</p>" : "");

      /* enlaces */
      const leave = $("roomLeave");
      if (leave) leave.addEventListener("click", () => { net().leaveRoom(); resetDuel(); });
      const copy = $("roomCopy");
      if (copy) copy.addEventListener("click", () => {
        try {
          navigator.clipboard.writeText(room.code);
          JOJO.ui && JOJO.ui.toast("Código copiado: " + room.code);
        } catch (e) {
          JOJO.ui && JOJO.ui.toast("Código: " + room.code);
        }
      });
      const rcForm = $("roomChatForm");
      if (rcForm) {
        rcForm.addEventListener("submit", (ev) => {
          ev.preventDefault();
          const input = $("roomChatInput");
          const text = (input.value || "").trim();
          if (!text) return;
          net().roomChat(text);
          input.value = "";
        });
      }
      this.bindPicking();
      this.bindDuel(panel);
      this.paintRoomChat();
      if (duelActive) {
        this.paintDuel();
        if (duel.over) this.paintResult();
      }
    },

    /* Marcador final persistente: sobrevive a cualquier repintado de la sala. */
    paintResult: function () {
      const st = net().state;
      const room = st.room;
      const end = $("duelEnd");
      if (!end || !room) return;
      const mine = !!(st.account && duel.winnerId === st.account.id);
      const winnerName = duel.winnerId === room.hostId ? room.hostName : (room.guestName || "el rival");
      end.hidden = false;
      end.textContent = mine ? "¡VICTORIA!" : "DERROTA";
      end.className = "duel-end " + (mine ? "win" : "lose");
      const actions = $("duelActions");
      if (actions) {
        actions.innerHTML =
          (net().isHost() ? '<button class="btn-sm primary" id="duelAgain">Revancha</button>' : "") +
          '<p class="duel-wait">' + esc(winnerName) + " gana el duelo." +
            (net().isHost() ? "" : " El anfitrión puede lanzar la revancha.") + "</p>";
        const again = $("duelAgain");
        if (again) again.addEventListener("click", () => net().rematch());
      }
    },

    viewPicking: function (room, seat, amHost, hostPick, guestPick) {
      const myPick = seat === "host" ? hostPick : guestPick;
      const ready = !!(hostPick && guestPick);
      const acc = net().state.account;
      const canPay = !!(acc && (acc.infiniteTokens || (acc.tokens || 0) >= 1));
      const options = JOJO.roster.map((c) =>
        '<option value="' + c.id + '"' + (myPick && myPick.id === c.id ? " selected" : "") + ">" +
          esc(c.name) + " — " + esc(c.stand) + "</option>"
      ).join("");
      const startHint = !room.guestName ? "Esperando rival" : (ready ? (canPay ? "Todo listo · 1 token" : "Sin tokens") : "Faltan los dos Stands");
      return (
        '<div class="pick-panel">' +
          '<label class="pick-label">Tu Stand' +
            '<select id="roomPick" class="pick-select"><option value="">— elige tu luchador —</option>' + options + "</select>" +
          "</label>" +
          '<p class="pick-cost">Cada duelo cuesta <b>1 token</b> a cada jugador. ' +
            (acc && acc.infiniteTokens ? "Como administrador tienes tokens infinitos." :
              "Te quedan <b>" + ((acc && acc.tokens) || 0) + "</b>.") + "</p>" +
          (amHost
            ? '<button class="menu-btn primary" id="roomStart"' + (ready && canPay ? "" : " disabled") + '>' +
                '<span class="k">VS</span><span class="lbl">Empezar duelo<em>' + startHint + "</em></span></button>"
            : '<p class="pick-wait">El anfitrión inicia el duelo cuando ambos hayáis elegido.</p>') +
        "</div>"
      );
    },

    bindPicking: function () {
      const sel = $("roomPick");
      if (sel) {
        sel.addEventListener("change", () => {
          const v = sel.value;
          JOJO.sfx && JOJO.sfx.select();
          if (v) net().pick(v);
          else net().unpick();
        });
      }
      const start = $("roomStart");
      if (start) {
        start.addEventListener("click", () => {
          JOJO.sfx && JOJO.sfx.confirm();
          net().startDuel();
        });
      }
    },

    /* ------------------------------ duelo ------------------------------ */
    viewDuel: function () {
      return (
        '<div class="duel" id="duelBoard">' +
          '<div class="duel-strip">' +
            '<span class="duel-round" id="duelRound">Asalto 1</span>' +
            '<span class="duel-turn" id="duelTurn">—</span>' +
          "</div>" +
          '<div class="duel-fighters" id="duelFighters"></div>' +
          '<div class="duel-log" id="duelLog"></div>' +
          '<div class="duel-actions" id="duelActions"></div>' +
          '<div class="duel-end" id="duelEnd" hidden></div>' +
        "</div>"
      );
    },

    mySide: function () {
      const st = net().state;
      if (!st.room || !st.account) return null;
      return st.account.id === duel.hostId ? "p" : "e";
    },

    onDuel: function (msg) {
      resetDuel();
      duel.hostId = msg.hostId;
      duel.heroId = msg.heroId;
      duel.foeId = msg.foeId;
      if (net().state.account && msg.hostId === net().state.account.id) {
        const hero = JOJO.byId(msg.heroId);
        const foe = JOJO.byId(msg.foeId);
        if (!hero || !foe) return;
        duel.battle = new JOJO.Battle({ hero: hero, foe: foe, difficulty: "normal", seed: msg.seed });
        duel.battle.start();
        this.publish();
      }
      this.paintRoom();
    },

    onGuestAct: function (msg) {
      if (!duel.battle || duel.over) return;
      const st = net().state;
      if (!st.room || msg.fromId !== st.room.guestId) return;
      if (duel.battle.pendingSide() !== "e") return;
      this.applyAct("e", Number(msg.index));
    },

    onState: function (state) {
      if (!state) return;
      duel.last = state;
      if (state.over) duel.over = true;
      this.paintDuel();
    },

    applyAct: function (side, index) {
      const b = duel.battle;
      if (!b || b.over) return;
      if (b.pendingSide() !== side) return;
      const res = b.act(side, index);
      if (res && res.error) { this.publish(); return; }
      JOJO.sfx && JOJO.sfx.hit();
      this.publish();
      if (b.over) {
        const st = net().state;
        if (!st.room) return;
        const winnerId = b.winner === "p" ? st.room.hostId : st.room.guestId;
        duel.winnerId = winnerId;
        net().finishDuel(winnerId);
      }
    },

    publish: function () {
      const b = duel.battle;
      if (!b) return;
      const state = b.snapshot();
      state.log = b.log.slice(-16);
      state.heroId = duel.heroId;
      state.foeId = duel.foeId;
      duel.last = state;
      net().pushState(state);
      this.paintDuel();
    },

    paintDuel: function () {
      const state = duel.last;
      if (!state) return;
      const st = net().state;
      const side = this.mySide();

      const round = $("duelRound");
      const turn = $("duelTurn");
      const wrap = $("duelFighters");
      const log = $("duelLog");
      const actions = $("duelActions");
      const end = $("duelEnd");
      if (!wrap) return;

      if (round) round.textContent = "Asalto " + (state.round || 1);
      if (turn) {
        if (state.over) turn.textContent = "duelo terminado";
        else if (state.pending === side) { turn.textContent = "tu turno"; turn.className = "duel-turn mine"; }
        else { turn.textContent = "turno del rival"; turn.className = "duel-turn wait"; }
      }

      const sideHtml = function (s, mine) {
        const pct = Math.max(0, Math.round((s.hp / s.maxHp) * 100));
        const spPct = Math.max(0, Math.round((s.sp / s.maxSp) * 100));
        const statuses = (s.statuses || []).map((x) => '<span class="st-chip">' + esc(JOJO.CONFIG.statusLabels[x.id] || x.id) + " " + x.turns + "T</span>").join("");
        return (
          '<div class="duel-side' + (mine ? " mine" : "") + '">' +
            '<div class="ds-name" style="color:' + (s.color || "#f4ead8") + '">' + esc(s.name) + "</div>" +
            '<div class="ds-stand">' + esc(s.stand) + "</div>" +
            '<div class="ds-bar hp"><i style="width:' + pct + '%"></i><span>' + s.hp + "/" + s.maxHp + "</span></div>" +
            '<div class="ds-bar sp"><i style="width:' + spPct + '%"></i><span>' + s.sp + "/" + s.maxSp + "</span></div>" +
            (s.shield ? '<div class="ds-shield">barrera ' + s.shield + "</div>" : "") +
            (statuses ? '<div class="ds-status">' + statuses + "</div>" : "") +
          "</div>"
        );
      };

      wrap.innerHTML = sideHtml(state.p, side === "p") + '<span class="duel-vs">VS</span>' + sideHtml(state.e, side === "e");

      if (log) {
        log.innerHTML = (state.log || []).map((entry) =>
          '<div class="dl-line ' + (entry.cls || "") + '">' + esc(entry.text) + "</div>"
        ).join("");
        log.scrollTop = log.scrollHeight;
      }

      if (actions) {
        if (state.over) {
          actions.innerHTML = "";
        } else if (state.pending !== side) {
          actions.innerHTML = '<p class="duel-wait">Esperando el movimiento del rival…</p>';
        } else {
          const mine = side === "p" ? state.p : state.e;
          const ch = JOJO.byId(mine.chId);
          const cds = {};
          (mine.cooldowns || []).forEach((c) => { cds[c.id] = c.turns; });
          actions.innerHTML = (ch ? ch.abilities : []).map((ab, i) => {
            const cd = cds[ab.id] || 0;
            const disabled = mine.sp < ab.cost || cd > 0;
            return (
              '<button class="duel-abil" data-abil="' + i + '"' + (disabled ? " disabled" : "") + ">" +
                '<span class="da-name">' + esc(ab.name) + "</span>" +
                '<span class="da-cost">' + ab.cost + " ⚡" + (cd > 0 ? " · " + cd + "T" : "") + "</span>" +
              "</button>"
            );
          }).join("") +
          '<button class="duel-abil util" data-abil="-1"><span class="da-name">Concentrarse</span><span class="da-cost">+22 ⚡</span></button>';
        }
      }

      if (end && state.over && !end.hidden) {
        const won = state.winner === side;
        end.textContent = won ? "¡VICTORIA!" : "DERROTA";
        end.className = "duel-end " + (won ? "win" : "lose");
      }
    },

    bindDuel: function (panel) {
      const actions = $("duelActions");
      if (!actions) return;
      actions.addEventListener("click", (ev) => {
        const btn = ev.target.closest("[data-abil]");
        if (!btn || btn.disabled) return;
        const index = Number(btn.getAttribute("data-abil"));
        const st = net().state;
        const side = this.mySide();
        if (!duel.battle) {
          // invitado: envía su acción al anfitrión
          net().act(index);
          actions.innerHTML = '<p class="duel-wait">Movimiento enviado…</p>';
          return;
        }
        if (duel.battle.pendingSide() !== side) return;
        this.applyAct(side, index);
      });
    },

    onFinish: function (msg) {
      duel.over = true;
      duel.winnerId = msg.winnerId || null;
      const st = net().state;
      if (!st.room) return;
      this.paintResult();
      if (JOJO.sfx) {
        const mine = st.account && msg.winnerId === st.account.id;
        mine ? JOJO.sfx.win() : JOJO.sfx.lose();
      }
      if (JOJO.profiles) JOJO.profiles.recordBattle(!!(st.account && msg.winnerId === st.account.id));
    },

    paintRoomChat: function () {
      const list = $("roomChatList");
      if (!list) return;
      const st = net().state;
      const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
      list.innerHTML = st.roomChat.length
        ? st.roomChat.map((m) => {
            const mine = st.account && m.fromId === st.account.id;
            return (
              '<div class="chat-msg room' + (mine ? " mine" : "") + '">' +
                '<span class="cm-av" aria-hidden="true">' + esc(initials(m.from)) + "</span>" +
                '<div class="cm-body">' +
                  '<div class="cm-head"><b>' + esc(mine ? "Tú" : m.from) + "</b></div>" +
                  '<p class="cm-text">' + esc(m.text) + "</p>" +
                "</div>" +
              "</div>"
            );
          }).join("")
        : '<p class="chat-empty">Chat privado de la sala. Solo lo ven los dos jugadores.</p>';
      if (atBottom) list.scrollTop = list.scrollHeight;
    }
  };

})(typeof window !== "undefined" ? window : globalThis);
