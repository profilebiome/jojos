/* =========================================================
   net.js — cuentas en línea, socket en vivo y estado de la sala
   Todo el estado de red vive aquí; ui/lobby.js solo dibuja.
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;

  const TOKEN_KEY = "jojo.standBattle.token.v1";
  const BACKEND_KEY = "jojo.standBattle.backend.v1";
  const RECONNECT_MIN = 1200;
  const RECONNECT_MAX = 12000;

  function storage() {
    try {
      const ls = global.localStorage;
      if (ls) { ls.getItem("__net"); return ls; }
    } catch (e) { /* sin localStorage */ }
    const mem = {};
    return {
      getItem: (k) => (k in mem ? mem[k] : null),
      setItem: (k, v) => { mem[k] = String(v); },
      removeItem: (k) => { delete mem[k]; }
    };
  }

  const net = JOJO.online = {
    /* ------------------------------- estado ------------------------------- */
    state: {
      mode: "offline",     // "online" | "local" (file://) | "offline"
      connected: false,
      busy: false,
      token: null,
      account: null,
      online: [],
      rooms: [],
      room: null,
      chat: [],
      roomChat: [],
      accounts: [],
      googleClientId: null,
      notice: "",
      error: ""
    },

    _handlers: {},
    on: function (evt, fn) {
      (this._handlers[evt] = this._handlers[evt] || []).push(fn);
      return fn;
    },
    off: function (evt, fn) {
      const list = this._handlers[evt];
      if (!list) return;
      const i = list.indexOf(fn);
      if (i >= 0) list.splice(i, 1);
    },
    emit: function (evt, payload) {
      (this._handlers[evt] || []).slice().forEach(function (fn) {
        try { fn(payload); } catch (err) { console.error(err); }
      });
    },

    /* ------------------------------- utilidades ------------------------------- */
    /* Dirección del servidor del juego. Permite que la web publicada como sitio
       estático (GitHub Pages) use un backend Node en otra dirección: se puede
       fijar con window.JOJO_API_BASE o desde la propia interfaz. */
    origin: function () {
      if (global.JOJO_API_BASE) return String(global.JOJO_API_BASE).replace(/\/+$/, "");
      const saved = storage().getItem(BACKEND_KEY);
      if (saved) return String(saved).replace(/\/+$/, "");
      if (global.location && /^https?:$/.test(global.location.protocol)) return global.location.origin;
      return null;
    },

    setBackend: function (url) {
      const clean = String(url || "").trim().replace(/\/+$/, "");
      if (!/^https?:\/\/[^\s]+$/i.test(clean)) return { ok: false, error: "Escribe una dirección http(s) válida." };
      storage().setItem(BACKEND_KEY, clean);
      this.disconnect();
      this.state.token = null;
      this.state.account = null;
      this.state.mode = "offline";
      this.loadConfig();
      if (this.state.token) this.connect();
      this.emit("status", this.state);
      return { ok: true, url: clean };
    },

    backendUrl: function () {
      return this.origin();
    },

    clearBackend: function () {
      storage().removeItem(BACKEND_KEY);
      this.disconnect();
      this.state.token = null;
      this.state.account = null;
      this.emit("status", this.state);
    },

    /* Comprueba que una dirección responde como servidor del juego. */
    probeBackend: async function (url) {
      const base = String(url || "").trim().replace(/\/+$/, "");
      if (!/^https?:\/\/[^\s]+$/i.test(base)) return { ok: false, error: "Dirección no válida." };
      try {
        const ctrl = new global.AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000);
        const res = await fetch(base + "/api/health", { signal: ctrl.signal, cache: "no-store" });
        clearTimeout(timer);
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || data.ok !== true) return { ok: false, error: "Esa dirección no parece el servidor del juego." };
        return { ok: true, online: data.online || 0, rooms: data.rooms || 0, accounts: data.accounts || 0 };
      } catch (e) {
        return { ok: false, error: "No se pudo conectar con esa dirección (¿está encendida y con CORS?)." };
      }
    },

    available: function () {
      return !!this.origin();
    },

    setError: function (msg) {
      this.state.error = msg || "";
      this.emit("status", this.state);
    },

    /* ------------------------------- API REST ------------------------------- */
    api: async function (method, path, body) {
      const origin = this.origin();
      if (!origin) {
        const e = new Error("Sin servidor: abre el juego con npm start.");
        e.offline = true;
        throw e;
      }
      const headers = { "Content-Type": "application/json" };
      if (this.state.token) headers.Authorization = "Bearer " + this.state.token;
      let res;
      try {
        res = await fetch(origin + path, {
          method,
          headers,
          body: body ? JSON.stringify(body) : undefined
        });
      } catch (err) {
        const e = new Error("No hay conexión con el servidor del juego.");
        e.offline = true;
        throw e;
      }
      let data = null;
      try { data = await res.json(); } catch (e) { data = null; }
      const isApi = !!data && typeof data === "object";
      if (!res.ok || !isApi || data.ok === false) {
        const e = new Error((isApi && data.error) || "El servidor respondió " + res.status);
        /* sin JSON = no hay API (hosting estático: 404/405/HTML); 5xx = caído */
        if (!isApi) e.offline = true;
        else if (res.status === 405 || res.status === 501 || res.status >= 500) e.offline = true;
        throw e;
      }
      return data;
    },

    /* ── Registro y entrada con respaldo local ──────────────────────────
       Si el servidor no responde (juego subido como sitio estático) la
       cuenta se crea igualmente en el perfil del navegador: el jugador
       queda registrado y conserva créditos y progreso. */
    localAuth: function (kind, name, pass) {
      if (!JOJO.profiles) return { ok: false, error: "No hay dónde guardar la cuenta." };
      const clean = String(name || "").trim();
      if (kind === "register") {
        let res = JOJO.profiles.create({ name: clean, pass: String(pass || ""), credits: 30 });
        if (!res.ok) {
          /* ya existe: si la contraseña coincide, entra directamente */
          const sign = JOJO.profiles.login(clean, String(pass || ""));
          if (!sign.ok) return { ok: false, error: res.error };
        } else {
          JOJO.profiles.login(clean, String(pass || ""));
        }
      } else {
        const sign = JOJO.profiles.login(clean, String(pass || ""));
        if (!sign.ok) return { ok: false, error: sign.error };
      }
      const p = JOJO.profiles.current();
      if (!p) return { ok: false, error: "No se pudo abrir la cuenta." };
      const st = this.state;
      st.mode = "local";
      st.connected = false;
      st.token = null;
      st.account = {
        id: p.id, name: p.name, role: p.role, provider: "local",
        credits: p.credits || 0, tokens: 0, wins: p.wins || 0, battles: p.battles || 0,
        local: true
      };
      if (JOJO.adminUI) JOJO.adminUI.refreshChip();
      this.emit("account", st.account);
      this.emit("status", st);
      return { ok: true, local: true, account: st.account };
    },

    /* ------------------------------- cuenta ------------------------------- */
    register: async function (name, pass) {
      this.state.busy = true;
      this.emit("status", this.state);
      try {
        const data = await this.api("POST", "/api/register", { name, pass });
        this.adopt(data.token, data.account, pass);
        return { ok: true, account: data.account };
      } catch (err) {
        if (err.offline) return this.localAuth("register", name, pass);
        return { ok: false, error: err.message };
      } finally {
        this.state.busy = false;
        this.emit("status", this.state);
      }
    },

    login: async function (name, pass) {
      this.state.busy = true;
      this.emit("status", this.state);
      try {
        const data = await this.api("POST", "/api/login", { name, pass });
        this.adopt(data.token, data.account, pass);
        return { ok: true, account: data.account };
      } catch (err) {
        if (err.offline) return this.localAuth("login", name, pass);
        /* el servidor ha perdido la cuenta (por ejemplo, data/ vacío tras un
           despliegue nuevo): si el perfil local coincide, deja entrar */
        if (/no existe/i.test(err.message || "")) {
          const local = this.localAuth("login", name, pass);
          if (local.ok) {
            this.state.notice = "Este servidor no tenía tu cuenta; has entrado con el perfil guardado en este navegador.";
            return local;
          }
        }
        return { ok: false, error: err.message };
      } finally {
        this.state.busy = false;
        this.emit("status", this.state);
      }
    },

    /* Entrada con Google: el navegador entrega un ID token y el servidor
       comprueba la firma. Nunca se envía ni se necesita el client secret. */
    googleLogin: async function (credential) {
      this.state.busy = true;
      this.emit("status", this.state);
      try {
        const data = await this.api("POST", "/api/google", { credential });
        this.adopt(data.token, data.account, null);
        return { ok: true, account: data.account };
      } catch (err) {
        return { ok: false, error: err.message };
      } finally {
        this.state.busy = false;
        this.emit("status", this.state);
      }
    },

    loadConfig: async function () {
      if (!this.available()) return;
      try {
        const data = await this.api("GET", "/api/config");
        const next = data.googleClientId || null;
        if (next !== this.state.googleClientId) {
          this.state.googleClientId = next;
          this.emit("config", next);
        }
      } catch (err) {
        this.state.googleClientId = null;
      }
    },

    adopt: function (token, account, pass) {
      const st = this.state;
      st.token = token;
      st.account = account;
      st.mode = "online";
      st.error = "";
      storage().setItem(TOKEN_KEY, token);
      this.mirrorLocal(account, pass);
      this.connect();
      this.emit("account", account);
      this.emit("status", st);
    },

    /* La cuenta en línea también se refleja en el perfil local, para que
       los créditos, el chip de cabecera y el panel funcionen igual.
       Especialmente importante para Yadiel: la sesión local se abre como
       administrador aunque la contraseña local del navegador sea otra. */
    mirrorLocal: function (account, pass) {
      if (!JOJO.profiles || !account) return;
      try {
        if (typeof JOJO.profiles.adoptOnline === "function") {
          JOJO.profiles.adoptOnline(account, pass);
        } else {
          let local = JOJO.profiles.all().filter(function (p) {
            return p.name.toLowerCase() === account.name.toLowerCase();
          })[0];
          if (!local) {
            local = JOJO.profiles.create({
              name: account.name,
              pass: pass || "g-" + Math.random().toString(36).slice(2, 10),
              credits: account.credits || 0
            }).profile;
          }
          if (local && pass) JOJO.profiles.login(account.name, pass);
        }
      } catch (e) { /* la cuenta en línea manda */ }
      if (JOJO.adminUI) JOJO.adminUI.refreshChip();
    },

    /* Refresca la cuenta activa y su espejo local (créditos que llegan del servidor). */
    applyAccount: function (account) {
      if (!account) return;
      const st = this.state;
      st.account = account;
      if (JOJO.profiles) {
        const local = JOJO.profiles.all().filter(function (p) {
          return p.name.toLowerCase() === account.name.toLowerCase();
        })[0];
        if (local) {
          if (typeof account.credits === "number") JOJO.profiles.setCredits(local.id, account.credits);
          if (account.role && local.role !== account.role) {
            local.role = account.role === "admin" ? "admin" : "player";
            if (JOJO.profiles.save) JOJO.profiles.save();
          }
        }
        if (JOJO.adminUI) JOJO.adminUI.refreshChip();
      }
      this.emit("account", account);
      this.emit("status", st);
    },

    logout: function () {
      const token = this.state.token;
      const st = this.state;
      st.token = null;
      st.account = null;
      st.room = null;
      st.roomChat = [];
      st.mode = this.available() ? "offline" : "local";
      st.error = "";
      storage().removeItem(TOKEN_KEY);
      this.disconnect();
      if (token) this.revoke(token);
      if (JOJO.profiles) {
        JOJO.profiles.logout();
        if (JOJO.adminUI) JOJO.adminUI.refreshChip();
      }
      this.emit("account", null);
      this.emit("status", st);
      this.emit("room", null);
    },

    /* Cierra la sesión en el servidor aunque el token ya no esté en memoria. */
    revoke: function (token) {
      const origin = this.origin();
      if (!origin) return;
      try {
        fetch(origin + "/api/logout", {
          method: "POST",
          headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }
        }).catch(function () {});
      } catch (e) { /* sin servidor */ }
    },

    restore: async function () {
      const st = this.state;
      if (!this.available()) { st.mode = "local"; st.notice = "Abre el juego con «npm start» para jugar en línea."; this.emit("status", st); return; }
      this.loadConfig();
      const token = storage().getItem(TOKEN_KEY);
      if (!token) { st.mode = "offline"; this.emit("status", st); return; }
      st.token = token;
      try {
        const data = await this.api("GET", "/api/me");
        st.account = data.account;
        st.mode = "online";
        st.online = data.online || [];
        this.mirrorLocal(data.account);
        this.connect();
        this.emit("account", data.account);
      } catch (err) {
        st.token = null;
        st.mode = "offline";
        storage().removeItem(TOKEN_KEY);
      }
      this.emit("status", st);
    },

    /* ------------------------------- socket ------------------------------- */
    connect: function () {
      const st = this.state;
      const origin = this.origin();
      if (!origin || !st.token) return;
      this.disconnect();
      const url = origin.replace(/^http/, "ws") + "/ws?token=" + encodeURIComponent(st.token);
      let ws;
      try {
        ws = new global.WebSocket(url);
      } catch (err) {
        this.scheduleReconnect();
        return;
      }
      this._ws = ws;
      this._retry = 0;
      st.mode = "online";

      ws.onopen = () => {
        st.connected = true;
        st.error = "";
        this._retry = 0;
        this.emit("status", st);
        this.startHeartbeat();
      };
      ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch (e) { return; }
        this.handle(msg);
      };
      ws.onclose = () => {
        const wasConnected = st.connected;
        st.connected = false;
        this.stopHeartbeat();
        this.emit("status", st);
        if (wasConnected) st.notice = "Conexión perdida. Reconectando…";
        this.scheduleReconnect();
      };
      ws.onerror = () => {
        st.connected = false;
        this.emit("status", st);
      };
    },

    disconnect: function () {
      this.stopHeartbeat();
      if (this._reconnectTimer) { clearTimeout(this._reconnectTimer); this._reconnectTimer = null; }
      const ws = this._ws;
      this._ws = null;
      if (ws) {
        ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
        try { ws.close(); } catch (e) { /* ya cerrado */ }
      }
      this.state.connected = false;
    },

    scheduleReconnect: function () {
      if (!this.state.token) return;
      if (this._reconnectTimer) return;
      const delay = Math.min(RECONNECT_MAX, RECONNECT_MIN * Math.pow(1.6, this._retry++ || 0));
      this._reconnectTimer = setTimeout(() => {
        this._reconnectTimer = null;
        this.connect();
      }, delay);
    },

    startHeartbeat: function () {
      this.stopHeartbeat();
      this._beat = setInterval(() => this.send({ t: "ping" }), 25000);
    },
    stopHeartbeat: function () {
      if (this._beat) { clearInterval(this._beat); this._beat = null; }
    },

    send: function (obj) {
      const ws = this._ws;
      if (!ws || ws.readyState !== 1) return false;
      try { ws.send(JSON.stringify(obj)); return true; } catch (e) { return false; }
    },

    /* ------------------------------- mensajes del servidor ------------------------------- */
    handle: function (msg) {
      const st = this.state;
      switch (msg.t) {
        case "welcome":
          st.account = msg.you || st.account;
          st.online = msg.online || [];
          st.connected = true;
          this.emit("account", st.account);
          this.emit("status", st);
          break;
        case "account":
          this.applyAccount(msg.account);
          break;
        case "presence":
          st.online = msg.online || [];
          this.emit("presence", st.online);
          break;
        case "chat":
          if (Array.isArray(msg.history)) st.chat = msg.history;
          else if (msg.msg) {
            st.chat = st.chat.concat([msg.msg]).slice(-80);
            this.emit("chat", msg.msg);
          }
          this.emit("chat:list", st.chat);
          break;
        case "rooms":
          st.rooms = msg.rooms || [];
          this.emit("rooms", st.rooms);
          break;
        case "room":
          st.room = msg.room;
          if (!msg.room) st.roomChat = [];
          this.emit("room", st.room);
          break;
        case "room:gone":
          st.room = null;
          st.roomChat = [];
          st.notice = msg.reason || "La sala se cerró.";
          this.emit("room", null);
          this.emit("status", st);
          break;
        case "room:chat":
          st.roomChat = msg.chat || [];
          this.emit("roomchat", st.roomChat);
          break;
        case "room:chat:msg":
          st.roomChat = st.roomChat.concat([msg.msg]).slice(-60);
          this.emit("roomchat", st.roomChat);
          break;
        case "room:duel":
          this.emit("duel", { seed: msg.seed, heroId: msg.heroId, foeId: msg.foeId, hostId: msg.hostId });
          break;
        case "room:act":
          this.emit("act", msg);
          break;
        case "room:state":
          this.emit("state", msg.state);
          break;
        case "room:finish":
          this.emit("finish", msg);
          break;
        case "room:reset":
          this.emit("reset", msg);
          break;
        case "error":
          st.error = msg.msg || "Error del servidor.";
          this.emit("status", st);
          break;
        default:
          break;
      }
    },

    /* ------------------------------- acciones ------------------------------- */
    chat: function (text) { return this.send({ t: "chat", text: text }); },    roomChat: function (text) { return this.send({ t: "room:chat", text: text }); },
    createRoom: function (name) { return this.send({ t: "room:create", name: name }); },
    joinRoom: function (code) { return this.send({ t: "room:join", code: code }); },
    leaveRoom: function () { return this.send({ t: "room:leave" }); },
    pick: function (chId) { return this.send({ t: "room:pick", chId: chId }); },
    unpick: function () { return this.send({ t: "room:unpick" }); },
    startDuel: function () { return this.send({ t: "room:start" }); },
    act: function (index) { return this.send({ t: "room:act", index: index }); },
    pushState: function (state) { return this.send({ t: "room:state", state: state }); },
    finishDuel: function (winnerId) { return this.send({ t: "room:finish", winnerId: winnerId }); },
    rematch: function () { return this.send({ t: "room:rematch" }); },

    isHost: function () {
      const room = this.state.room;
      const me = this.state.account;
      return !!(room && me && room.hostId === me.id);
    },

    /* ------------------------------- créditos ------------------------------- */
    isAdmin: function () {
      return !!(this.state.account && this.state.account.role === "admin");
    },

    /* ── Cuentas locales (juego publicado sin servidor Node) ──
       El dominio es estático: en vez de fallar con «El servidor respondió
       405», las cuentas y los créditos se gestionan con los perfiles de
       este navegador, que es donde vive el progreso. */
    localAccounts: function () {
      const all = (JOJO.profiles && JOJO.profiles.all()) || [];
      return all.map(function (p) {
        return {
          id: p.id, name: p.name, role: p.role, provider: "local",
          credits: p.credits || 0, tokens: 0,
          wins: p.wins || 0, battles: p.battles || 0, local: true
        };
      });
    },

    localAccountsResult: function () {
      this.state.accounts = this.localAccounts();
      this.emit("accounts", this.state.accounts);
      return { ok: true, accounts: this.state.accounts, local: true };
    },

    loadAccounts: async function () {
      if (!this.isAdmin()) return { ok: false, error: "Solo el administrador." };
      try {
        const data = await this.api("GET", "/api/accounts");
        this.state.accounts = data.accounts || [];
        this.emit("accounts", this.state.accounts);
        return { ok: true, accounts: this.state.accounts };
      } catch (err) {
        if (err.offline) return this.localAccountsResult();
        return { ok: false, error: err.message };
      }
    },

    setCredits: async function (accountId, credits) {
      try {
        const data = await this.api("POST", "/api/credits", { accountId: accountId, credits: credits });
        this.state.accounts = this.state.accounts.map(function (a) {
          return a.id === data.account.id ? data.account : a;
        });
        if (this.state.account && this.state.account.id === data.account.id) this.applyAccount(data.account);
        this.emit("accounts", this.state.accounts);
        return { ok: true, account: data.account };
      } catch (err) {
        if (err.offline) {
          const local = JOJO.profiles && JOJO.profiles.setCredits(accountId, credits);
          if (!local || !local.ok) return { ok: false, error: (local && local.error) || "No se pudo guardar." };
          const list = this.localAccountsResult().accounts;
          const acc = list.filter(function (a) { return a.id === accountId; })[0];
          return { ok: true, account: acc, local: true };
        }
        return { ok: false, error: err.message };
      }
    },

    /* ── Administración: cuentas y tokens ── */
    createAccount: async function (opts) {
      try {
        const data = await this.api("POST", "/api/admin/accounts", {
          name: opts.name, pass: opts.pass,
          tokens: opts.tokens, credits: opts.credits
        });
        this.state.accounts = this.state.accounts.concat([data.account]);
        this.emit("accounts", this.state.accounts);
        return { ok: true, account: data.account };
      } catch (err) {
        if (err.offline) {
          if (!JOJO.profiles) return { ok: false, error: "No hay dónde guardar la cuenta." };
          const made = JOJO.profiles.create({
            name: opts.name, pass: opts.pass, credits: opts.credits
          });
          if (!made.ok) return { ok: false, error: made.error };
          const list = this.localAccountsResult().accounts;
          const acc = list.filter(function (a) { return a.id === made.profile.id; })[0];
          return { ok: true, account: acc, local: true };
        }
        return { ok: false, error: err.message };
      }
    },

    grantTokens: async function (accountId, amount) {
      try {
        const data = await this.api("POST", "/api/admin/tokens", { accountId: accountId, amount: amount });
        this.state.accounts = this.state.accounts.map(function (a) {
          return a.id === data.account.id ? data.account : a;
        });
        if (this.state.account && this.state.account.id === data.account.id) this.applyAccount(data.account);
        this.emit("accounts", this.state.accounts);
        return { ok: true, account: data.account, granted: data.granted };
      } catch (err) {
        if (err.offline) {
          return { ok: false, error: "Los tokens son de las salas de duelo y necesitan el servidor Node. En el dominio, los créditos se reparten desde el panel de perfiles." };
        }
        return { ok: false, error: err.message };
      }
    },

    /* Créditos al ganar un combate: los valida el servidor. */
    earnCredits: async function (amount, win) {
      if (!this.state.account) return { ok: false };
      try {
        const data = await this.api("POST", "/api/earn", { amount: amount, win: !!win });
        this.applyAccount(data.account);
        return { ok: true, earned: data.earned };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    mySeat: function () {
      const room = this.state.room;
      const me = this.state.account;
      if (!room || !me) return null;
      if (room.hostId === me.id) return "host";
      if (room.guestId === me.id) return "guest";
      return null;
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
