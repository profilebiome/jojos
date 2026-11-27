/* =========================================================
   admin.js — perfiles locales, créditos y panel de administración
   Todo se guarda en este navegador (localStorage). El perfil
   「Yadiel」 es el único administrador y puede editar su nombre,
   su contraseña y los perfiles/créditos del resto de usuarios.
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const esc = JOJO.util.esc;
  const $ = (id) => document.getElementById(id);

  const KEY = "jojo.standBattle.profiles.v1";
  const SESSION_KEY = "jojo.standBattle.session.v1";
  const SALT = "jojo::stand::battle::v1";
  const SEED = { id: "u-yadiel", name: "Yadiel", pass: "Yadiel12", credits: 250 };

  /* ------------------------- almacenamiento ------------------------- */
  const memory = {};
  function store() {
    try {
      const ls = global.localStorage;
      if (ls) { ls.getItem("__probe"); return ls; }
    } catch (e) { /* sin localStorage */ }
    return {
      getItem: (k) => (k in memory ? memory[k] : null),
      setItem: (k, v) => { memory[k] = String(v); },
      removeItem: (k) => { delete memory[k]; }
    };
  }

  /* hash ligero: evita guardar la contraseña en texto plano */
  function hashPass(pw) {
    let h = 2166136261 >>> 0;
    const s = SALT + "|" + String(pw == null ? "" : pw);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ("00000000" + h.toString(16)).slice(-8);
  }

  let cache = null;
  function persist(data) {
    cache = data;
    try { store().setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function seedProfile() {
    return {
      id: SEED.id, name: SEED.name, pass: hashPass(SEED.pass), role: "admin",
      credits: SEED.credits, createdAt: Date.now(), wins: 0, battles: 0
    };
  }
  function read() {
    if (cache) return cache;
    let data = null;
    try {
      const raw = store().getItem(KEY);
      if (raw) data = JSON.parse(raw);
    } catch (e) { data = null; }
    if (!data || !Array.isArray(data.profiles) || !data.profiles.length) {
      data = { v: 1, profiles: [seedProfile()] };
      persist(data);
      return data;
    }
    data.profiles.forEach(function (p) {
      if (p.wins == null) p.wins = 0;
      if (p.battles == null) p.battles = 0;
      if (p.credits == null) p.credits = 0;
      if (!p.role) p.role = "player";
    });
    cache = data;
    return data;
  }
  function save() { persist(cache || read()); }
  function sessionId() {
    try { return store().getItem(SESSION_KEY); } catch (e) { return null; }
  }
  function setSession(id) {
    try {
      if (id) store().setItem(SESSION_KEY, id);
      else store().removeItem(SESSION_KEY);
    } catch (e) {}
  }
  function byName(name) {
    const n = String(name || "").trim().toLowerCase();
    return read().profiles.filter(function (p) { return p.name.toLowerCase() === n; })[0] || null;
  }
  function byId(id) {
    return read().profiles.filter(function (p) { return p.id === id; })[0] || null;
  }
  function newId() {
    return "u-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e4).toString(36);
  }
  function fail(msg) { return { ok: false, error: msg }; }

  /* ------------------------- API de perfiles ------------------------- */
  const profiles = JOJO.profiles = {
    all: function () { return read().profiles.slice(); },
    get: function (id) { return byId(id); },
    current: function () {
      const id = sessionId();
      return id ? byId(id) : null;
    },
    isAdmin: function (p) { return !!p && p.role === "admin"; },
    adminProfile: function () {
      return read().profiles.filter(function (p) { return p.role === "admin"; })[0] || null;
    },

    login: function (name, pass) {
      const p = byName(name);
      if (!p) return fail("No existe ese perfil.");
      if (p.pass !== hashPass(pass)) return fail("Contraseña incorrecta.");
      setSession(p.id);
      return { ok: true, profile: p };
    },
    logout: function () {
      setSession(null);
      if (JOJO.ui && JOJO.ui.state.screen === "admin") JOJO.ui.show("title");
      return { ok: true };
    },

    /* Abre (o crea) el perfil local que refleja una cuenta en línea y deja
       la sesión iniciada. Así Yadiel entra como administrador aunque la
       contraseña local del navegador no coincida con la de su cuenta. */
    adoptOnline: function (account, pass) {
      if (!account) return null;
      const data = read();
      let p = byName(account.name);
      if (!p) {
        p = {
          id: newId(), name: account.name,
          pass: hashPass(pass || "online-" + Math.random().toString(36).slice(2, 10)),
          role: "player", credits: 0, createdAt: Date.now(), wins: 0, battles: 0
        };
        data.profiles.push(p);
      }
      p.name = account.name;
      p.role = account.role === "admin" ? "admin" : "player";
      const credits = typeof account.credits === "number" ? account.credits : p.credits;
      p.credits = Math.max(0, Math.min(99999, parseInt(credits, 10) || 0));
      if (pass && String(pass).length >= 4) p.pass = hashPass(pass);
      cache = data;
      persist(data);
      setSession(p.id);
      return p;
    },

    save: function () { save(); },

    create: function (opts) {
      const o = opts || {};
      const name = String(o.name || "").trim();
      const pass = String(o.pass || "");
      if (name.length < 2) return fail("El nombre necesita al menos 2 caracteres.");
      if (pass.length < 4) return fail("La contraseña necesita al menos 4 caracteres.");
      if (byName(name)) return fail("Ya existe un perfil con ese nombre.");
      const data = read();
      const p = {
        id: newId(), name: name, pass: hashPass(pass), role: "player",
        credits: Math.max(0, Math.min(99999, parseInt(o.credits, 10) || 0)),
        createdAt: Date.now(), wins: 0, battles: 0
      };
      data.profiles.push(p);
      save();
      return { ok: true, profile: p };
    },

    rename: function (id, name) {
      const p = byId(id);
      if (!p) return fail("Perfil inexistente.");
      const clean = String(name || "").trim();
      if (clean.length < 2) return fail("El nombre necesita al menos 2 caracteres.");
      const other = byName(clean);
      if (other && other.id !== p.id) return fail("Ya existe un perfil con ese nombre.");
      p.name = clean;
      save();
      return { ok: true, profile: p };
    },

    setPassword: function (id, next) {
      const p = byId(id);
      if (!p) return fail("Perfil inexistente.");
      if (String(next || "").length < 4) return fail("La contraseña necesita al menos 4 caracteres.");
      p.pass = hashPass(next);
      save();
      return { ok: true };
    },

    changePassword: function (id, oldPass, next) {
      const p = byId(id);
      if (!p) return fail("Perfil inexistente.");
      if (p.pass !== hashPass(oldPass)) return fail("La contraseña actual no coincide.");
      return this.setPassword(id, next);
    },

    setCredits: function (id, value) {
      const p = byId(id);
      if (!p) return fail("Perfil inexistente.");
      p.credits = Math.max(0, Math.min(99999, parseInt(value, 10) || 0));
      save();
      return { ok: true, credits: p.credits };
    },

    addCredits: function (n) {
      const p = this.current();
      if (!p) return fail("Sin perfil activo.");
      p.credits = Math.max(0, Math.min(99999, p.credits + (parseInt(n, 10) || 0)));
      save();
      return { ok: true, credits: p.credits };
    },

    remove: function (id) {
      const me = this.current();
      const p = byId(id);
      if (!p) return fail("Perfil inexistente.");
      if (p.role === "admin") return fail("El administrador no puede eliminarse.");
      if (me && me.id === id) return fail("No puedes eliminar el perfil activo.");
      const data = read();
      data.profiles = data.profiles.filter(function (x) { return x.id !== id; });
      save();
      return { ok: true };
    },

    recordBattle: function (win) {
      const p = this.current();
      if (!p) return { ok: false };
      p.battles = (p.battles || 0) + 1;
      if (win) p.wins = (p.wins || 0) + 1;
      save();
      return { ok: true };
    }
  };

  /* ------------------------- interfaz ------------------------- */
  const ui = JOJO.adminUI = {
    initials: function (name) {
      return String(name || "?").trim().slice(0, 1).toUpperCase();
    },

    refreshChip: function () {
      const chip = $("profileChip");
      const me = profiles.current();
      const online = JOJO.online && JOJO.online.state ? JOJO.online.state.account : null;
      if (chip) {
        chip.classList.toggle("is-on", !!me);
        const tokens = online && !online.local
          ? '<span class="pc-tokens" title="Tokens para duelos">⬢ ' +
            (online.infiniteTokens ? "∞" : (online.tokens || 0)) + "</span>"
          : "";
        chip.innerHTML = me
          ? '<span class="pc-avatar">' + esc(this.initials(me.name)) + '</span>' +
            '<span class="pc-name">' + esc(me.name) + '</span>' + tokens +
            '<span class="pc-credits">' + (me.role === "admin" ? "∞" : me.credits) + " ¢</span>"
          : '<span class="pc-avatar">?</span><span class="pc-name">Entrar</span>';
      }
      const nav = $("adminNav");
      if (nav) nav.hidden = !profiles.isAdmin(me);
    },

    openProfile: function () {
      const modal = $("profileModal");
      const card = $("profileCard");
      if (!modal || !card) return;
      this.paintProfile();
      modal.hidden = false;
    },
    closeProfile: function () {
      const modal = $("profileModal");
      if (modal) modal.hidden = true;
    },

    _msg: function (text, kind) {
      const el = document.querySelector("#profileModal:not([hidden]) [data-msg]") ||
        document.querySelector("#adminBody [data-msg]");
      if (el) { el.textContent = text || ""; el.className = "p-msg" + (kind ? " " + kind : ""); }
    },

    paintProfile: function () {
      const card = $("profileCard");
      if (!card) return;
      const me = profiles.current();
      if (!me) {
        card.innerHTML =
          '<button class="modal-close" data-act="close-profile">✕</button>' +
          '<h3 class="p-title">Perfil</h3>' +
          '<form class="p-form" data-form="login">' +
            '<label>Perfil<input class="search" name="name" autocomplete="username" required></label>' +
            '<label>Contraseña<input class="search" type="password" name="pass" autocomplete="current-password" required></label>' +
            '<div class="p-msg" data-msg></div>' +
            '<button class="btn-sm primary" type="submit">Entrar</button>' +
          "</form>";
        this._bindProfile();
        return;
      }
      const admin = profiles.isAdmin(me);
      card.innerHTML =
        '<button class="modal-close" data-act="close-profile">✕</button>' +
        '<h3 class="p-title">' + esc(me.name) + "</h3>" +
        '<div class="p-tags">' +
          '<span class="role-tag ' + (admin ? "admin" : "player") + '">' + (admin ? "Administrador" : "Jugador") + "</span>" +
          '<span class="p-tag">' + me.wins + " victorias · " + me.battles + " combates</span>" +
        "</div>" +
        '<div class="p-credits-big"><b>' + (me.role === "admin" ? "∞" : me.credits) + "</b><span>créditos</span></div>" +
        (JOJO.online && JOJO.online.state.account
          ? '<div class="p-tokens"><b>' +
              (JOJO.online.state.account.infiniteTokens ? "∞" : (JOJO.online.state.account.tokens || 0)) +
            "</b><span>tokens para duelos</span></div>"
          : "") +
        (admin ? '<button class="menu-btn primary" data-act="open-admin"><span class="k">⚙</span><span class="lbl">Panel de administración<em>Usuarios, tokens y créditos</em></span></button>' : "") +
        '<form class="p-form" data-form="self-pass">' +
          "<label>Contraseña actual<input class=\"search\" type=\"password\" name=\"old\" required></label>" +
          "<label>Contraseña nueva<input class=\"search\" type=\"password\" name=\"next\" required></label>" +
          '<div class="p-msg" data-msg></div>' +
          '<button class="btn-sm primary" type="submit">Cambiar contraseña</button>' +
        "</form>" +
        '<button class="btn-sm danger wide" data-act="logout">Cerrar sesión</button>';
      this._bindProfile();
    },

    _bindProfile: function () {
      const card = $("profileCard");
      if (!card || card._bound) return;
      card._bound = true;
      card.addEventListener("submit", (ev) => {
        const form = ev.target.closest("form[data-form]");
        if (!form) return;
        ev.preventDefault();
        const kind = form.getAttribute("data-form");
        const f = form.elements;
        let res;
        if (kind === "login") {
          res = profiles.login(f.name.value, f.pass.value);
          if (!res.ok) { this._msg(res.error, "bad"); return; }
          this.paintProfile();
          this.refreshChip();
          JOJO.sfx && JOJO.sfx.confirm();
          JOJO.ui.toast("Bienvenido, " + res.profile.name + ".");
          /* si hay servidor, abrimos también la sesión en línea con los mismos
             datos para que el panel pueda gestionar usuarios y créditos */
          if (JOJO.online && JOJO.online.available() && !JOJO.online.state.account) {
            JOJO.online.login(f.name.value, f.pass.value).then((r) => {
              if (r && r.ok && JOJO.ui && JOJO.ui.state.screen === "admin") JOJO.adminUI.render();
            });
          }
          return;
        }
        const me = profiles.current();
        if (!me) return;
        if (kind === "self-pass") {
          res = profiles.changePassword(me.id, f.old.value, f.next.value);
          if (!res.ok) { this._msg(res.error, "bad"); return; }
          this._msg("Contraseña actualizada.", "ok");
          form.reset();
          JOJO.ui.toast("Contraseña actualizada.");
        }
      });
      card.addEventListener("click", (ev) => {
        const btn = ev.target.closest("[data-act]");
        if (!btn) return;
        const act = btn.getAttribute("data-act");
        if (act === "close-profile") this.closeProfile();
        if (act === "logout") {
          profiles.logout();
          this.refreshChip();
          this.closeProfile();
          JOJO.ui.toast("Sesión cerrada.");
        }
        if (act === "open-admin") {
          this.closeProfile();
          JOJO.ui.show("admin");
        }
        if (act === "open-lobby") {
          JOJO.ui.show("lobby");
        }
      });
    },

    /* ------------------------- panel ------------------------- */
    render: function () {
      const body = $("adminBody");
      if (!body) return;
      const me = profiles.current();
      if (!profiles.isAdmin(me)) {
        body.innerHTML = '<p class="admin-note">Solo el administrador puede abrir este panel.</p>';
        return;
      }
      const users = profiles.all();
      $("adminSub").textContent =
        users.length + (users.length === 1 ? " perfil · " : " perfiles · ") +
        users.reduce(function (a, u) { return a + u.credits; }, 0) + " créditos en circulación";
      body.innerHTML =
        '<div class="admin-grid">' +
          this._selfCard(me) +
          this._createCard() +
          this._usersCard(users, me) +
          this._onlineCard() +
        "</div>";
      this._bindAdmin();
      this.refreshOnline();
    },

    /* Cuentas del servidor cuando hay backend; si el juego vive en un
       dominio estático, el mismo panel gestiona los perfiles del navegador
       (el chat en vivo ahora está dentro de los combates). */
    _onlineCard: function () {
      const online = JOJO.online && JOJO.online.state.mode === "online";
      return (
        '<section class="admin-card wide">' +
          "<h3>" + (online ? "Usuarios en línea y tokens" : "Cuentas y créditos") + "</h3>" +
          '<p class="admin-note">' + (online
            ? "Aquí están las cuentas del servidor. Yadiel puede crear usuarios, darles tokens sin límite (1, 5, 25, 1.000 o los que quieras) y repartir créditos. Cada duelo cuesta 1 token; el administrador tiene tokens infinitos."
            : "El juego funciona sin servidor: las cuentas, los créditos y el progreso se guardan en este navegador. Crea jugadores aquí o en «Nuevo perfil»; el chat en vivo se abre dentro de los combates.") + "</p>" +
          '<div id="adminOnlineHost"></div>' +
          (online ? '<button class="btn-sm" data-act="open-lobby">Abrir la sala de juegos</button>' : "") +
        "</section>"
      );
    },

    refreshOnline: function () {
      const host = $("adminOnlineHost");
      if (!host || !JOJO.lobby) return;
      if (!JOJO.online || !JOJO.online.isAdmin()) {
        host.innerHTML =
          '<p class="admin-note">Conéctate con tu cuenta de Yadiel para crear usuarios, darles créditos y tokens y ver el chat.</p>' +
          '<form class="p-form" data-form="admin-online">' +
            '<label>Cuenta<input class="search" name="name" value="Yadiel" autocomplete="username"></label>' +
            '<label>Contraseña<input class="search" type="password" name="pass" autocomplete="current-password"></label>' +
            '<div class="p-msg" data-msg></div>' +
            '<button class="btn-sm primary" type="submit">Conectar</button>' +
          "</form>";
        const form = host.querySelector('form[data-form="admin-online"]');
        if (form) {
          form.addEventListener("submit", async (ev) => {
            ev.preventDefault();
            const f = form.elements;
            const msg = host.querySelector("[data-msg]");
            if (msg) { msg.textContent = "Conectando…"; msg.className = "p-msg"; }
            const res = await JOJO.online.login(f.name.value.trim(), f.pass.value);
            if (!res.ok) {
              if (msg) { msg.textContent = res.error || "No se pudo conectar."; msg.className = "p-msg bad"; }
              return;
            }
            if (!JOJO.online.isAdmin()) {
              if (msg) { msg.textContent = "Esa cuenta no es administradora."; msg.className = "p-msg bad"; }
              return;
            }
            if (JOJO.adminUI) JOJO.adminUI.refreshChip();
            this.refreshOnline();
          });
        }
        return;
      }
      host.innerHTML = JOJO.lobby.viewAccounts();
      JOJO.lobby.bindAccounts(host);
      if (JOJO.online.state.mode === "online") JOJO.lobby.ensureAccounts();
      else if (!(JOJO.online.state.accounts || []).length) JOJO.online.loadAccounts();
    },

    _selfCard: function (me) {
      return (
        '<section class="admin-card">' +
          "<h3>Mi perfil</h3>" +
          '<p class="admin-note">Eres el único administrador. Puedes cambiar tu nombre y tu contraseña cuando quieras.</p>' +
          '<form class="p-form" data-form="admin-rename">' +
            '<label>Nombre de administrador<input class="search" name="name" value="' + esc(me.name) + '"></label>' +
            '<button class="btn-sm primary" type="submit">Guardar nombre</button>' +
          "</form>" +
          '<form class="p-form" data-form="admin-pass">' +
            '<label>Contraseña actual<input class="search" type="password" name="old"></label>' +
            '<label>Contraseña nueva<input class="search" type="password" name="next"></label>' +
            '<button class="btn-sm primary" type="submit">Cambiar contraseña</button>' +
          "</form>" +
          '<div class="p-msg" data-msg></div>' +
        "</section>"
      );
    },

    _createCard: function () {
      return (
        '<section class="admin-card">' +
          "<h3>Nuevo perfil</h3>" +
          '<p class="admin-note">Crea jugadores con su contraseña y sus créditos iniciales.</p>' +
          '<form class="p-form" data-form="admin-create">' +
            '<label>Nombre<input class="search" name="name"></label>' +
            '<label>Contraseña<input class="search" type="password" name="pass"></label>' +
            '<label>Créditos<input class="search" type="number" name="credits" min="0" max="99999" value="0"></label>' +
            '<div class="p-msg" data-msg></div>' +
            '<button class="btn-sm primary" type="submit">Crear perfil</button>' +
          "</form>" +
        "</section>"
      );
    },

    _usersCard: function (users, me) {
      const rows = users.map(function (u) {
        const self = u.id === me.id;
        return (
          "<tr>" +
            '<td data-label="Perfil"><input class="search mini" data-name="' + u.id + '" value="' + esc(u.name) + '"' + (self ? " disabled" : "") + "></td>" +
            '<td data-label="Rol"><span class="role-tag ' + (u.role === "admin" ? "admin" : "player") + '">' + (u.role === "admin" ? "Admin" : "Jugador") + "</span></td>" +
            '<td data-label="Créditos"><input class="search mini num" type="number" min="0" max="99999" data-credits="' + u.id + '" value="' + u.credits + '"></td>' +
            '<td data-label="Nueva contraseña"><input class="search mini" type="password" data-pass="' + u.id + '"></td>' +
            '<td class="admin-actions" data-label="">' +
              '<button class="btn-sm" data-act="save" data-id="' + u.id + '">Guardar</button>' +
              (u.role === "admin" ? "" : '<button class="btn-sm danger" data-act="del" data-id="' + u.id + '">Eliminar</button>') +
            "</td>" +
          "</tr>"
        );
      }).join("");

      return (
        '<section class="admin-card wide">' +
          "<h3>Perfiles y créditos</h3>" +
          '<p class="admin-note">Edita el nombre, los créditos o la contraseña de cualquier jugador. El administrador no se puede eliminar.</p>' +
          '<div class="admin-scroll">' +
            '<table class="admin-table">' +
              "<thead><tr><th>Perfil</th><th>Rol</th><th>Créditos</th><th>Contraseña</th><th></th></tr></thead>" +
              "<tbody>" + rows + "</tbody>" +
            "</table>" +
          "</div>" +
          '<div class="p-msg" data-msg></div>' +
        "</section>"
      );
    },

    _bindAdmin: function () {
      const body = $("adminBody");
      if (!body || body._bound) return;
      body._bound = true;

      body.addEventListener("submit", (ev) => {
        const form = ev.target.closest("form[data-form]");
        if (!form) return;
        ev.preventDefault();
        const kind = form.getAttribute("data-form");
        const f = form.elements;
        let res;
        if (kind === "admin-rename") {
          const me = profiles.current();
          res = profiles.rename(me.id, f.name.value);
          if (!res.ok) return this._msg(res.error, "bad");
          this.refreshChip();
          JOJO.ui.toast("Nombre actualizado.");
          return this.render();
        }
        if (kind === "admin-pass") {
          const me = profiles.current();
          res = profiles.changePassword(me.id, f.old.value, f.next.value);
          if (!res.ok) return this._msg(res.error, "bad");
          form.reset();
          this._msg("Contraseña del administrador actualizada.", "ok");
          return;
        }
        if (kind === "admin-create") {
          res = profiles.create({ name: f.name.value, pass: f.pass.value, credits: f.credits.value });
          if (!res.ok) return this._msg(res.error, "bad");
          JOJO.ui.toast("Perfil creado: " + res.profile.name);
          return this.render();
        }
      });

      body.addEventListener("click", (ev) => {
        const btn = ev.target.closest("[data-act]");
        if (!btn || btn.tagName === "FORM") return;
        const act = btn.getAttribute("data-act");
        const id = btn.getAttribute("data-id");
        if (act === "save") {
          const name = body.querySelector('[data-name="' + id + '"]');
          const credits = body.querySelector('[data-credits="' + id + '"]');
          const pass = body.querySelector('[data-pass="' + id + '"]');
          let res;
          if (name && !name.disabled) {
            res = profiles.rename(id, name.value);
            if (!res.ok) return this._msg(res.error, "bad");
          }
          res = profiles.setCredits(id, credits.value);
          if (!res.ok) return this._msg(res.error, "bad");
          if (pass && pass.value) {
            res = profiles.setPassword(id, pass.value);
            if (!res.ok) return this._msg(res.error, "bad");
          }
          this.refreshChip();
          JOJO.ui.toast("Perfil actualizado.");
          return this.render();
        }
        if (act === "open-lobby") {
          JOJO.ui.show("lobby");
          return;
        }
        if (act === "del") {
          const p = profiles.get(id);
          if (!p) return;
          if (!confirm("¿Eliminar el perfil de " + p.name + "? Sus créditos se pierden.")) return;
          const res = profiles.remove(id);
          if (!res.ok) return this._msg(res.error, "bad");
          JOJO.ui.toast("Perfil eliminado.");
          return this.render();
        }
      });
    },

    init: function () {
      const chip = $("profileChip");
      if (chip) chip.addEventListener("click", () => this.openProfile());
      const modal = $("profileModal");
      if (modal) {
        modal.addEventListener("click", (ev) => { if (ev.target === modal) this.closeProfile(); });
      }
      document.addEventListener("keydown", (ev) => {
        const m = $("profileModal");
        if (ev.key === "Escape" && m && !m.hidden) this.closeProfile();
      });
      this.refreshChip();
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
