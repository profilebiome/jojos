/* =========================================================
   ui/battle-ui.js — presentación y animación del combate
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const $ = (id) => document.getElementById(id);
  const esc = JOJO.util.esc;

  const sleep = (ms) => new Promise(function (r) { setTimeout(r, ms); });

  const bui = JOJO.battleUI = {
    b: null,
    ctx: null,
    busy: false,
    finished: false,
    _logHtml: [],

    /* ------------------------- arranque ------------------------- */
    start: function (opts) {
      const hero = JOJO.byId(opts.heroId);
      const foe = JOJO.byId(opts.foeId);
      if (!hero || !foe) { JOJO.ui.toast("Luchador no encontrado"); return; }
      this.ctx = opts;
      this.finished = false;
      this.busy = true;
      this._logHtml = [];

      const boost = opts.chapter && opts.chapter.boost ? opts.chapter.boost : null;
      const heroBoost = opts.chapter ? (opts.chapter.heroBoost || { hp: 1.12, atk: 1.08 }) : (opts.heroBoost || null);
      this.b = new JOJO.Battle({
        hero: hero, foe: foe,
        difficulty: opts.difficulty || "normal",
        seed: opts.seed,
        heroBoost: heroBoost,
        foeBoost: boost
      });

      $("battleTitle").innerHTML = opts.title || (esc(hero.name) + " <b>vs</b> " + esc(foe.name));
      $("impact").textContent = "";
      $("log").innerHTML = "";
      $("roundChip").textContent = "Asalto 1";
      $("actionBar").innerHTML = "";

      this.paintSide("p", hero);
      this.paintSide("e", foe);
      $("muP").innerHTML = esc(hero.name) + "<span>" + esc(hero.stand) + "</span>";
      $("muE").innerHTML = esc(foe.name) + "<span>" + esc(foe.stand) + "</span>";
      const mode = opts.chapter
        ? "Parte " + opts.chapter.season.roman + " · Episodio " + opts.chapter.n + " — " + opts.chapter.title
        : "Combate libre";
      $("muMini").textContent = mode;
      $("abilityOwner").textContent = hero.name;
      $("abilityStand").textContent = hero.stand;
      const self0 = this;
      $("btnFocus").onclick = function () { self0.playerAct(-1); };
      $("btnIntel").onclick = function () { JOJO.ui.openCharacter(self0.b.e.ch.id); };
      this.render();
      JOJO.ui.show("battle");
      JOJO.sfx.confirm();

      const self = this;
      const opening = this.b.start();
      this.animate(opening, function () { self.afterAction(); });
    },

    paintSide: function (side, ch) {
      const pre = side === "p" ? "p" : "e";
      $(pre + "Name").textContent = ch.name;
      $(pre + "Stand").textContent = ch.stand;
      const sigil = $(pre + "Sigil");
      sigil.style.setProperty("--g1", ch.gradient[0]);
      sigil.style.setProperty("--g2", ch.gradient[1]);
      sigil.innerHTML = '<span class="sigil-kanji">' + ch.kanji + "</span>";
      sigil.setAttribute("data-tag", "PARTE " + ch.part + " · " + ch.role);
    },

    /* ------------------------- pintura ------------------------- */
    render: function () {
      const snap = this.b.snapshot();
      this.paintBars("p", snap.p);
      this.paintBars("e", snap.e);
      $("roundChip").textContent = "Asalto " + snap.round;
      const pending = snap.pending;
      $("fighterP").classList.toggle("active", pending === "p");
      $("fighterE").classList.toggle("active", pending === "e");
      const banner = $("turnBanner");
      if (snap.over) {
        banner.textContent = snap.winner === "p" ? "Victoria" : "Derrota";
        banner.className = "turn-banner";
      } else if (pending === "p") {
        banner.textContent = "Tu turno — elige una habilidad";
        banner.className = "turn-banner you";
      } else {
        banner.textContent = snap.e.name + " está actuando…";
        banner.className = "turn-banner foe";
      }
      this.renderActions();
      this.renderChips(snap);
      const diff = (JOJO.CONFIG.difficulties[this.b.difficulty] || {}).label || this.b.difficulty;
      const info = $("battleFootInfo");
      if (info) {
        info.textContent = "Dificultad " + diff + " · Daño " + Math.round(this.b.stats.damageDealt) +
          " · Golpe máximo " + Math.round(this.b.stats.maxHit) + " · Asaltos " + snap.round;
      }
    },

    paintBars: function (pre, side) {
      const hp = Math.max(0, Math.round((side.hp / side.maxHp) * 100));
      const sp = Math.max(0, Math.round((side.sp / side.maxSp) * 100));
      $(pre + "HpBar").style.width = hp + "%";
      $(pre + "HpText").textContent = side.hp + " / " + side.maxHp + (side.shield ? "  ⛨" + side.shield : "");
      $(pre + "SpBar").style.width = sp + "%";
      $(pre + "SpText").textContent = "ENERGÍA " + side.sp + " / " + side.maxSp;
    },

    renderChips: function (snap) {
      const paint = function (pre, side) {
        const el = $(pre + "Chips");
        const chips = [];
        (side.statuses || []).forEach(function (s) {
          const kind = JOJO.CONFIG.statusKinds[s.id] || "debuff";
          chips.push('<span class="chip ' + kind + '">' + (JOJO.CONFIG.statusLabels[s.id] || s.id) + " " + s.turns + "T</span>");
        });
        (side.buffs || []).forEach(function (b) {
          const buff = b.pct >= 0;
          chips.push('<span class="chip ' + (buff ? "buff" : "debuff") + '">' + (buff ? "▲" : "▼") + " " + b.stat.toUpperCase() + " " + Math.round(b.pct * 100) + "% · " + b.turns + "T</span>");
        });
        if (side.shield > 0) chips.push('<span class="chip shield">⛨ Escudo ' + side.shield + "</span>");
        el.innerHTML = chips.join("");
      };
      paint("p", snap.p);
      paint("e", snap.e);
    },

    renderActions: function () {
      const bar = $("actionBar");
      if (this.finished) { bar.innerHTML = ""; return; }
      const acts = this.b.playerActions();
      const canAct = this.b.pendingSide() === "p" && !this.busy;
      bar.innerHTML = acts.map(function (a) {
        const dis = !a.usable || !canAct;
        return (
          '<button class="abil' + (a.index === 3 ? " ulti" : "") + '" data-ab="' + a.index + '" ' + (dis ? "disabled" : "") + ">" +
            '<span class="ab-cost">' + a.cost + " EN</span>" +
            '<span class="ab-name">' + (a.index + 1) + ". " + esc(a.ability.name) + "</span>" +
            '<span class="ab-desc">' + esc(a.ability.desc) + "</span>" +
            (a.ability.quote ? '<span class="ab-cry">«' + esc(a.ability.quote) + "»</span>" : "") +
            (a.cd > 0 ? '<span class="ab-cd">CD ' + a.cd + "T</span>" : "") +
          "</button>"
        );
      }).join("");

      const self = this;
      bar.querySelectorAll("[data-ab]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          self.playerAct(parseInt(btn.getAttribute("data-ab"), 10));
        });
      });

      $("abilityOwner").textContent = this.b.p.ch.name;
      $("abilityStand").textContent = this.b.p.ch.stand;
      const focus = $("btnFocus");
      if (focus) focus.disabled = !canAct;
      const intel = $("btnIntel");
      if (intel) intel.disabled = false;
    },

    addLog: function (text, cls) {
      this._logHtml.push('<div class="' + (cls || "") + '">' + esc(text) + "</div>");
      if (this._logHtml.length > 40) this._logHtml.shift();
      const el = $("log");
      el.innerHTML = this._logHtml.join("");
      el.scrollTop = el.scrollHeight;
    },

    /* ------------------------- turnos ------------------------- */
    playerAct: function (index) {
      if (this.busy || this.finished) return;
      const res = this.b.act("p", index);
      if (res.error) { JOJO.ui.toast("No puedes usar esa habilidad: " + res.error); return; }
      this.busy = true;
      this.render();
      const self = this;
      this.animate(res.events, function () { self.afterAction(); });
    },

    afterAction: function () {
      const self = this;
      if (this.b.over) {
        this.render();
        setTimeout(function () { self.finish(); }, 500);
        return;
      }
      const pending = this.b.pendingSide();
      this.busy = pending !== "p";
      this.render();
      if (pending === "e") {
        setTimeout(function () { self.enemyAct(); }, 620);
      }
    },

    async enemyAct() {
      if (this.finished || this.b.over) return;
      if (this.b.pendingSide() !== "e") return;
      const idx = this.b.aiChoose();
      const res = this.b.act("e", idx);
      this.busy = true;
      this.render();
      const self = this;
      this.animate(res.events, function () { self.afterAction(); });
    },

    /* ------------------------- animación ------------------------- */
    async animate(events, done) {
      const self = this;
      if (!events || !events.length) { done && done(); return; }
      for (const ev of events) {
        switch (ev.kind) {
          case "ability": {
            const big = $("impact");
            big.textContent = ev.name;
            big.classList.remove("big");
            void big.offsetWidth;
            big.classList.add("big");
            this.addLog((ev.side === "p" ? "Tú" : this.b.e.name) + " → " + ev.name + (ev.quote ? "  «" + ev.quote + "»" : ""), ev.side === "p" ? "good" : "warn");
            if (ev.quote && (ev.name.length + ev.quote.length) > 40) {
              big.textContent = ev.quote;
            }
            JOJO.sfx.select();
            await sleep(330);
            break;
          }
          case "damage": {
            this.floatDamage(ev.side, ev.value, ev.crit);
            this.hurt(ev.side);
            this.applyHpNow();
            if (ev.crit) JOJO.sfx.crit(); else if (ev.value > 0) JOJO.sfx.hit();
            if (!ev.quiet) {
              this.addLog(
                (ev.side === "p" ? this.b.p.name : this.b.e.name) + " recibe " + ev.value +
                (ev.crit ? " ¡CRÍTICO!" : "") + (ev.dot ? " [" + ev.dot + "]" : "") +
                (ev.reflected ? " [reflejado]" : "") + (ev.double ? " [duplicado]" : "") + (ev.counter ? " [contraataque]" : "") +
                (ev.self ? " [desgaste]" : ""),
                ev.side === "p" ? "warn" : "good"
              );
            }
            await sleep(ev.crit ? 300 : ev.quiet ? 120 : 200);
            break;
          }
          case "damageSummary": {
            this.addLog(
              (ev.side === "p" ? this.b.p.name : this.b.e.name) + " recibe " + ev.value +
              " de daño en " + ev.hits + " golpes" + (ev.crit ? " ¡con CRÍTICO!" : ""),
              ev.side === "p" ? "warn" : "good"
            );
            await sleep(160);
            break;
          }
          case "heal": {
            if (ev.value > 0) {
              this.floatDamage(ev.side, ev.value, false, true);
              JOJO.sfx.heal();
              this.applyHpNow();
              if (!ev.regen) this.addLog((ev.side === "p" ? this.b.p.name : this.b.e.name) + " recupera " + ev.value + " PV.", "good");
              await sleep(170);
            }
            break;
          }
          case "sp": {
            this.applyHpNow();
            await sleep(40);
            break;
          }
          case "status": {
            this.renderChips(this.b.snapshot());
            this.addLog((ev.side === "p" ? this.b.p.name : this.b.e.name) + ": " + (JOJO.CONFIG.statusLabels[ev.id] || ev.id) + " (" + ev.turns + "T)", "warn");
            await sleep(170);
            break;
          }
          case "statusImmune": {
            this.addLog("Inmune a " + ev.id, "gold");
            await sleep(120);
            break;
          }
          case "buff": {
            this.addLog((ev.side === "p" ? "Tú" : this.b.e.name) + " +" + Math.round(ev.pct * 100) + "% " + ev.stat + " (" + ev.turns + "T)", "good");
            this.renderChips(this.b.snapshot());
            await sleep(120);
            break;
          }
          case "debuff": {
            this.addLog((ev.side === "p" ? "Tú" : this.b.e.name) + " −" + Math.round(ev.pct * 100) + "% " + ev.stat + " (" + ev.turns + "T)", "warn");
            this.renderChips(this.b.snapshot());
            await sleep(120);
            break;
          }
          case "shield": {
            this.addLog("Barrera activa: " + ev.value + " PV", "gold");
            this.renderChips(this.b.snapshot());
            await sleep(160);
            break;
          }
          case "cleanse": {
            this.addLog("Estados negativos eliminados.", "good");
            this.renderChips(this.b.snapshot());
            await sleep(140);
            break;
          }
          case "miss": {
            const who = ev.side === "p" ? this.b.p.name : this.b.e.name;
            const reasons = {
              dodge: "esquiva", blind: "falla por ceguera", invuln: "es intocable",
              status: "resiste el efecto", resist: "resiste", rewind: "no puede rebobinar", copy: "no hay nada que copiar"
            };
            this.addLog(who + " " + (reasons[ev.reason] || "falla") + ".", "warn");
            await sleep(120);
            break;
          }
          case "special": {
            const labels = {
              timeStop: "¡EL TIEMPO SE DETIENE!",
              erase: "¡TIEMPO BORRADO!",
              rewind: "¡EL TIEMPO VUELVE ATRÁS!",
              nullify: "¡ATAQUE DEVUELTO A CERO!",
              drainSp: "ENERGÍA DRENADA",
              copy: "¡HABILIDAD COPIADA!",
              revive: "¡SE NIEGA A MORIR!",
              nullified: "¡ATAQUE ANULADO!"
            };
            const big = $("impact");
            big.textContent = labels[ev.id] || ev.id.toUpperCase();
            big.classList.remove("big");
            void big.offsetWidth;
            big.classList.add("big");
            JOJO.sfx.special();
            this.renderChips(this.b.snapshot());
            await sleep(420);
            break;
          }
          case "round": {
            $("roundChip").textContent = "Asalto " + ev.n;
            await sleep(60);
            break;
          }
          case "turn": {
            this.render();
            await sleep(40);
            break;
          }
          case "skip": {
            this.addLog((ev.side === "p" ? this.b.p.name : this.b.e.name) + " pierde el turno (" + ev.reason + ")", "warn");
            await sleep(240);
            break;
          }
          case "revive": {
            this.addLog((ev.side === "p" ? this.b.p.name : this.b.e.name) + " revive con " + ev.value + " PV", "gold");
            this.applyHpNow();
            await sleep(300);
            break;
          }
          case "victory":
          case "defeat": {
            await sleep(200);
            break;
          }
          default: break;
        }
      }
      this.render();
      done && done();
    },

    applyHpNow: function () {
      const snap = this.b.snapshot();
      this.paintBars("p", snap.p);
      this.paintBars("e", snap.e);
      this.renderChips(snap);
    },

    hurt: function (side) {
      const card = $(side === "p" ? "fighterP" : "fighterE");
      card.classList.add("hurt", "hit-flash");
      setTimeout(function () { card.classList.remove("hurt", "hit-flash"); }, 320);
    },

    floatDamage: function (side, value, crit, heal) {
      const card = $(side === "p" ? "fighterP" : "fighterE");
      const el = document.createElement("div");
      el.className = "dmg" + (crit ? " crit" : "") + (heal ? " heal" : "");
      el.textContent = (heal ? "+" : "−") + value;
      el.style.left = (28 + Math.random() * 40) + "%";
      el.style.top = (30 + Math.random() * 20) + "%";
      card.appendChild(el);
      setTimeout(function () { el.remove(); }, 1000);
    },

    /* ------------------------- fin ------------------------- */
    finish: function () {
      if (this.finished) return;
      this.finished = true;
      this.busy = true;
      const win = this.b.winner === "p";
      const snap = this.b.snapshot();
      const ctx = this.ctx || {};
      const ch = ctx.chapter;

      const save = JOJO.save.load();
      save.battles = (save.battles || 0) + 1;
      if (win) {
        save.wins = (save.wins || 0) + 1;
        save.bestiary[this.b.e.ch.id] = (save.bestiary[this.b.e.ch.id] || 0) + 1;
      }
      if (win && ch) {
        JOJO.save.clear(ch.id);
        save.last = ch.id;
      }
      JOJO.save.write();
      JOJO.ui.updateSaveChip();

      if (win) JOJO.sfx.win(); else JOJO.sfx.lose();

      $("resultStamp").textContent = win ? "VICTORY" : "DEFEAT";
      $("resultStamp").className = "result-stamp" + (win ? "" : " lose");
      $("resultTitle").textContent = win
        ? (ch ? "Episodio " + ch.n + " superado" : "¡Victoria!")
        : "Has caído";
      $("resultText").textContent = win
        ? (ch ? ch.title + " — " + ch.season.name : this.b.p.name + " derrota a " + this.b.e.name + ".")
        : this.b.p.name + " no pudo contra " + this.b.e.name + ". Ajusta tu estrategia: usa estados, guarda energía para la definitiva y aprovecha el escudo.";

      const rounds = snap.round;
      const hpLeft = Math.round((snap.p.hp / snap.p.maxHp) * 100);
      $("resultStats").innerHTML =
        "<div>Asaltos<b>" + rounds + "</b></div>" +
        "<div>Daño infligido<b>" + Math.round(this.b.stats.damageDealt) + "</b></div>" +
        "<div>Golpe máximo<b>" + Math.round(this.b.stats.maxHit) + "</b></div>" +
        "<div>PV restantes<b>" + hpLeft + "%</b></div>";

      const nextBtn = $("resNext");
      const next = ch ? JOJO.nextChapter(ch.id) : null;
      nextBtn.hidden = !(win && next);
      nextBtn.textContent = next ? "Siguiente episodio ▶" : "Siguiente";
      $("resRetry").hidden = false;
      $("resMenu").hidden = false;

      const self = this;
      $("resNext").onclick = function () {
        if (next) JOJO.ui.startChapter(next.id);
        else JOJO.ui.show("title");
      };
      $("resRetry").onclick = function () {
        self.start(Object.assign({}, ctx, { seed: undefined }));
      };
      $("resMenu").onclick = function () {
        JOJO.ui.show(ch ? "chapters" : "title");
        if (ch) JOJO.ui.renderChapters(ch.part);
      };

      JOJO.ui.show("result");
    },

    quit: function () {
      const ctx = this.ctx || {};
      this.finished = true;
      this.busy = false;
      this.b.over = true;
      JOJO.ui.toast("Has huido del combate.");
      if (ctx.chapter) JOJO.ui.renderChapters(ctx.chapter.part);
      else JOJO.ui.show("title");
    }
  };

  /* atajos de teclado 1-4 */
  document.addEventListener("keydown", function (e) {
    if (!JOJO.battleUI.b || JOJO.battleUI.finished) return;
    if (JOJO.ui.state.screen !== "battle") return;
    if (e.key >= "1" && e.key <= "4") {
      const i = parseInt(e.key, 10) - 1;
      if (JOJO.battleUI.b.p.ch.abilities[i]) JOJO.battleUI.playerAct(i);
    } else if (e.key === "5") {
      JOJO.battleUI.playerAct(-1);
    }
  });
})(typeof window !== "undefined" ? window : globalThis);
