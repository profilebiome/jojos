/* =========================================================
   ui/battle-ui.js — presentación y animación del combate
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const $ = (id) => document.getElementById(id);
  const esc = JOJO.util.esc;

  const sleep = (ms) => new Promise(function (r) { setTimeout(r, ms); });

  /* el alto de la barra cambia con el ancho (nombres que parten línea) y al
     girar el móvil: se vuelve a medir sin esperar al siguiente turno */
  window.addEventListener("resize", function () {
    if (JOJO.ui && JOJO.ui.state && JOJO.ui.state.screen === "battle") {
      requestAnimationFrame(function () { JOJO.battleUI.measureHud(); });
    }
  });

  /* El retrato del luchador lo genera ui/portrait.js: SVG paramétrico con
     luz de borde, sombras de mandíbula, pelo por mechones y ropa por parte. */
  function figureMarkup(ch) {
    return JOJO.portrait.markup(ch);
  }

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
      const fx = $("fxLayer");
      if (fx) {
        fx.innerHTML = "";
        JOJO.fx && JOJO.fx.init(fx);
        JOJO.fx && JOJO.fx.resize();
      }
      const arena = document.querySelector(".arena");
      if (arena) arena.classList.remove("shake", "freeze");
      ["fighterP", "fighterE"].forEach(function (id) {
        const card = $(id);
        if (card) card.classList.remove("striking", "recoil", "casting", "hurt", "hit-flash");
      });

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
      this.addLog(hero.name + " vs " + foe.name + " — asalto 1", "gold");
      const self0 = this;
      $("btnFocus").onclick = function () { self0.playerAct(-1); };
      $("btnIntel").onclick = function () { JOJO.ui.openCharacter(self0.b.e.ch.id); };
      this.render();
      JOJO.ui.show("battle");
      if (JOJO.chatUI) JOJO.chatUI.connect();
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
      sigil.style.setProperty("--accent", ch.color || "#FF4332");
      sigil.setAttribute("data-tag", "PARTE " + ch.part + " · " + ch.role);
      sigil.innerHTML =
        '<div class="sigil-glow"></div>' +
        '<div class="sigil-glow two"></div>' +
        '<div class="sigil-grid"></div>' +
        '<div class="stage-figure" id="' + pre + 'Figure">' + figureMarkup(ch) + '</div>' +
        '<span class="sigil-kanji">' + ch.kanji + '</span>';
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
      } else if (this.busy) {
        banner.textContent = "Resolviendo el intercambio…";
        banner.className = "turn-banner busy";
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
      const mySp = this.b.p.sp;
      bar.innerHTML = acts.map(function (a) {
        const dis = !a.usable || !canAct;
        const short = mySp < a.cost;
        const why = short ? "Sin energía" : (a.cd > 0 ? "Enfriamiento " + a.cd + "T" : "");
        return (
          '<button class="abil' + (a.index === 3 ? " ulti" : "") + '" data-ab="' + a.index + '" ' + (dis ? "disabled" : "") + ">" +
            '<span class="ab-cost' + (short ? " short" : "") + '">' + a.cost + " EN</span>" +
            '<span class="ab-name"><span class="ab-num">' + (a.index + 1) + ".</span> " + esc(a.ability.name) + "</span>" +
            '<span class="ab-desc">' + esc(a.ability.desc) + "</span>" +
            (a.ability.quote ? '<span class="ab-cry">«' + esc(a.ability.quote) + "»</span>" : "") +
            (a.cd > 0 ? '<span class="ab-cd">CD ' + a.cd + "T</span>" : "") +
            (why ? '<span class="ab-why">' + esc(why) + "</span>" : "") +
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
      requestAnimationFrame(function () { self.measureHud(); });
    },

    /* La barra de poderes es fija abajo: se mide su alto para reservar el
       hueco y que la arena y el registro nunca queden detrás de ella. */
    measureHud: function () {
      const co = document.querySelector(".battle-controls");
      if (!co) return;
      const h = Math.ceil(co.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty("--hud-h", h + "px");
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
            const who = ev.side === "p" ? this.b.p.name : this.b.e.name;
            big.textContent = ev.name;
            big.classList.remove("big");
            void big.offsetWidth;
            big.classList.add("big");
            this.addLog(who + " → " + ev.name + (ev.quote ? "  «" + ev.quote + "»" : ""), ev.side === "p" ? "good" : "warn");
            if (ev.quote && (ev.name.length + ev.quote.length) > 40) {
              big.textContent = ev.quote;
            }
            const impactWho = $("impactWho");
            if (impactWho) impactWho.textContent = who + " · " + (ev.side === "p" ? this.b.p.stand : this.b.e.stand);
            const hits = this.isDamaging(ev.side, ev.id);
            this.playAbilityFx(ev.side, ev);
            JOJO.sfx.select();
            await sleep(hits ? 300 : 340);
            break;
          }
          case "damage": {
            this.floatDamage(ev.side, ev.value, ev.crit);
            this.hurt(ev.side);
            this.burst(ev.side, ev.crit);
            this.applyHpNow();
            if (ev.crit) { JOJO.sfx.crit(); this.shake(); }
            else if (ev.value > 0) JOJO.sfx.hit();
            if (ev.crit || ev.value >= 25) this.shake();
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
              if (!ev.regen) this.cast(ev.side);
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
            this.freeze();
            this.renderChips(this.b.snapshot());
            await sleep(460);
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

    /* ------------------------- efectos de combate ------------------------- */
    /* ¿La habilidad usada golpea al rival? (decide avance + estela) */
    isDamaging: function (sideKey, id) {
      if (!this.b) return false;
      const side = sideKey === "p" ? this.b.p : this.b.e;
      const ab = (side.ch.abilities || []).filter(function (a) { return a.id === id; })[0];
      if (!ab) return false;
      return (ab.effects || []).some(function (e) {
        if (e.type === "damage") return true;
        return e.type === "special" && (e.id === "execute" || e.id === "copy" || e.id === "steal");
      });
    },

    _card: function (side) { return $(side === "p" ? "fighterP" : "fighterE"); },

    /* punto de la figura en coordenadas de la capa FX */
    _fxPoint: function (side) {
      const layer = $("fxLayer");
      const fig = $(side === "p" ? "pFigure" : "eFigure");
      if (!layer || !fig) return null;
      const lr = layer.getBoundingClientRect();
      const r = fig.getBoundingClientRect();
      return {
        x: r.left + r.width / 2 - lr.left,
        y: r.top + r.height * 0.55 - lr.top
      };
    },

    strike: function (side) {
      const card = this._card(side);
      if (!card) return;
      card.classList.remove("striking");
      void card.offsetWidth;
      card.classList.add("striking");
      JOJO.fx && JOJO.fx.pose(side, "attack", 520);
      const token = (card._strikeToken = (card._strikeToken || 0) + 1);
      setTimeout(function () {
        if (card._strikeToken === token) card.classList.remove("striking");
      }, 640);
      const self = this;
      setTimeout(function () { self.slash(side); }, 150);
    },

    /* punto del pecho: los efectos golpean el cuerpo, no la cara */
    _chestPoint: function (side) {
      const p = this._fxPoint(side);
      if (!p) return null;
      return { x: p.x, y: p.y + 26 };
    },

    cast: function (side) {
      const card = this._card(side);
      if (!card) return;
      card.classList.remove("casting");
      void card.offsetWidth;
      card.classList.add("casting");
      JOJO.fx && JOJO.fx.pose(side, "cast", 760);
      const token = (card._castToken = (card._castToken || 0) + 1);
      setTimeout(function () {
        if (card._castToken === token) card.classList.remove("casting");
      }, 760);
      this.ring(side);
    },

    /* estela de golpe desde el atacante hacia el rival */
    slash: function (fromKey) {
      const layer = $("fxLayer");
      if (!layer || !this.b) return;
      const a = this._fxPoint(fromKey);
      const b = this._fxPoint(fromKey === "p" ? "e" : "p");
      if (!a || !b) return;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const angle = Math.atan2(dy, dx) * 180 / Math.PI;
      const ch = fromKey === "p" ? this.b.p.ch : this.b.e.ch;
      const el = document.createElement("div");
      el.className = "slash";
      el.style.left = a.x + "px";
      el.style.top = a.y + "px";
      el.style.width = len + "px";
      el.style.transform = "rotate(" + angle.toFixed(2) + "deg)";
      el.style.setProperty("--sc", ch.color || "#fff");
      layer.appendChild(el);
      setTimeout(function () { el.remove(); }, 640);
    },

    /* ------------------------- familias de efectos ------------------------- */
    /* Traduce la habilidad a una receta visual del motor de FX. */
    familyFor: function (ch, ab) {
      if (!ab) return "impact";
      const eff = ab.effects || [];
      const has = (k) => eff.some(function (e) { return e.type === k; });
      const status = (id) => eff.some(function (e) { return e.type === "status" && e.id === id; });
      const special = (id) => eff.some(function (e) { return e.type === "special" && (!id || e.id === id); });
      const dmg = eff.filter(function (e) { return e.type === "damage"; });
      const hits = dmg.reduce(function (n, e) { return n + (e.hits || 1); }, 0);
      const element = dmg[0] && dmg[0].element;
      const role = String(ch.role || "").toLowerCase();

      if (special("timeStop") || special("rewind") || special("erase") || special("nullify")) return "time";
      if (special("drainSp") || special("steal") || special("copy") || status("soul")) return "soul";
      if (special("execute")) return "pierce";
      if (status("freeze")) return "ice";
      if (status("burn")) return "fire";
      if (element === "hamon") return "hamon";
      if (element === "vampire") return "blood";
      if (status("reflect") || has("shield") || /guard|armadura|tanque/.test(role)) return "guard";
      if (!dmg.length && has("heal")) return "heal";
      if (!dmg.length && has("buff")) return "buff";
      if (!dmg.length && has("debuff")) return "debuff";
      if (!dmg.length && status("blind")) return "mind";
      if (dmg.length && dmg[0].ignoreDef) return "pierce";
      if (hits > 1) return "rush";
      if (/alcance|pistol|tiro|francotirador/.test(role) && dmg.length) return "shot";
      if (status("poison") || status("weaken") || status("blind")) return "debuff";
      if (has("debuff")) return "mind";
      return dmg.length ? "impact" : "buff";
    },

    playAbilityFx: function (side, ev) {
      if (!JOJO.fx || !JOJO.fx.play) return;
      const foeSide = side === "p" ? "e" : "p";
      const a = this._chestPoint(side);
      const b = this._chestPoint(foeSide);
      if (!a || !b) return;
      const ch = side === "p" ? this.b.p.ch : this.b.e.ch;
      const ab = (ch.abilities || []).filter(function (x) { return x.id === ev.id; })[0];
      const family = this.familyFor(ch, ab);
      const opts = {
        x: a.x, y: a.y, tx: b.x, ty: b.y,
        color: ch.color || "#FF4332",
        accent: (ch.gradient && ch.gradient[1]) || "#14141A",
        power: 1,
        dir: b.x >= a.x ? 1 : -1
      };
      const COLORS = {
        hamon: "#FFD25A", ice: "#9BE8FF", fire: "#FF8A3D", blood: "#C21A2A",
        soul: "#B98CFF", gravity: "#9A8CFF", lightning: "#CFE8FF",
        heal: "#7BE8C6", time: "#EAE4FF", guard: "#8FD8FF", mind: "#B98CFF"
      };
      if (COLORS[family]) opts.color = COLORS[family];

      const attacking = ["rush", "pierce", "shot", "hamon", "blood", "ice", "fire", "lightning", "soul", "gravity", "impact"].indexOf(family) >= 0;
      if (attacking) this.strike(side); else this.cast(side);

      if (family === "time") {
        JOJO.fx.setTimeScale(0.25, 1200);
        this.freeze();
        JOJO.fx.shake(2.2, 460);
      }
      if (family === "hamon" || family === "fire" || family === "lightning") JOJO.fx.flash(opts.color, 0.18, 0.22);

      JOJO.fx.play(family, opts);

      /* el contraataque de los que golpean varias veces suma un eco por golpe */
      const hits = (ab && ab.effects || []).reduce(function (n, e) {
        return n + (e.type === "damage" ? (e.hits || 1) : 0);
      }, 0);
      if (attacking && hits > 1) {
        for (let i = 1; i < Math.min(hits, 4); i++) {
          const self = this;
          setTimeout(function () {
            JOJO.fx.play("impact", Object.assign({}, opts, { power: 0.7 }));
            JOJO.fx.shake(0.8, 200);
          }, 90 * i);
        }
      }
      if (attacking && (family === "pierce" || family === "gravity")) JOJO.fx.shake(1.6, 300);
    },

    /* impacto sobre el que recibe el daño */
    burst: function (side, crit) {
      const layer = $("fxLayer");
      if (!layer || !this.b) return;
      const p = this._chestPoint(side);
      if (!p) return;
      const ch = side === "p" ? this.b.p.ch : this.b.e.ch;
      const color = crit ? "#ffcf57" : (ch.color || "#ff5aa8");
      const spark = document.createElement("div");
      spark.className = "burst" + (crit ? " crit" : "");
      spark.style.left = p.x + "px";
      spark.style.top = p.y + "px";
      spark.style.setProperty("--bc", color);
      layer.appendChild(spark);
      const shock = document.createElement("div");
      shock.className = "shock";
      shock.style.left = p.x + "px";
      shock.style.top = p.y + "px";
      shock.style.setProperty("--bc", color);
      layer.appendChild(shock);
      if (JOJO.fx && JOJO.fx.play) {
        JOJO.fx.play("impact", { x: p.x, y: p.y, tx: p.x, ty: p.y, color: color, accent: color, power: crit ? 1.9 : 1.1 });
        if (crit) JOJO.fx.shake(2.4, 380);
      }
      setTimeout(function () { spark.remove(); shock.remove(); }, 720);
    },

    /* anillo de energía al lanzar un poder de apoyo */
    ring: function (side) {
      const layer = $("fxLayer");
      if (!layer || !this.b) return;
      const p = this._fxPoint(side);
      if (!p) return;
      const ch = side === "p" ? this.b.p.ch : this.b.e.ch;
      const el = document.createElement("div");
      el.className = "cast-ring";
      el.style.left = p.x + "px";
      el.style.top = p.y + "px";
      el.style.setProperty("--bc", ch.color || "#2fe3d6");
      layer.appendChild(el);
      setTimeout(function () { el.remove(); }, 760);
    },

    shake: function () {
      if (JOJO.fx && JOJO.fx.shake) { JOJO.fx.shake(1.4, 320); return; }
      const arena = document.querySelector(".arena");
      if (!arena) return;
      arena.classList.remove("shake");
      void arena.offsetWidth;
      arena.classList.add("shake");
      setTimeout(function () { arena.classList.remove("shake"); }, 320);
    },

    freeze: function () {
      const arena = document.querySelector(".arena");
      if (!arena) return;
      arena.classList.add("freeze");
      setTimeout(function () { arena.classList.remove("freeze"); }, 820);
    },

    hurt: function (side) {
      const card = this._card(side);
      if (!card) return;
      card.classList.remove("recoil", "hit-flash");
      void card.offsetWidth;
      card.classList.add("recoil", "hit-flash");
      JOJO.fx && JOJO.fx.pose(side, "hit", 460);
      const token = (card._hurtToken = (card._hurtToken || 0) + 1);
      setTimeout(function () {
        if (card._hurtToken === token) card.classList.remove("recoil", "hit-flash");
      }, 460);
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

      /* créditos del perfil activo */
      let earned = 0;
      if (JOJO.profiles) {
        if (win) {
          earned = ({ easy: 6, normal: 10, hard: 14, brutal: 18 })[this.b.difficulty] || 10;
          JOJO.profiles.addCredits(earned);
        }
        JOJO.profiles.recordBattle(win);
        if (JOJO.adminUI) JOJO.adminUI.refreshChip();
      }

      /* si hay cuenta en línea, el servidor es quien apunta victorias y créditos */
      if (JOJO.online && JOJO.online.state.account) {
        JOJO.online.earnCredits(earned, win);
      }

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
        (earned > 0 ? "<div>Créditos<b>+" + earned + "</b></div>" : "") + "<div>PV restantes<b>" + hpLeft + "%</b></div>";

      const nextBtn = $("resNext");
      const next = ch ? JOJO.nextChapter(ch.id) : null;
      nextBtn.hidden = !(win && next);
      nextBtn.innerHTML = '<span class="k">▶</span><span class="lbl">' +
        (next ? "Siguiente episodio" : "Siguiente") + "</span>";
      const retryBtn = $("resRetry");
      retryBtn.hidden = false;
      retryBtn.innerHTML = '<span class="k">↻</span><span class="lbl">Reintentar<em>Otra vez el mismo combate</em></span>';
      const menuBtn = $("resMenu");
      menuBtn.hidden = false;
      menuBtn.innerHTML = '<span class="k">☰</span><span class="lbl">Menú<em>Volver al título</em></span>';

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
    if (e.key >= "1" && e.key <= "5") {
      const i = parseInt(e.key, 10) - 1;
      if (JOJO.battleUI.b.p.ch.abilities[i]) JOJO.battleUI.playerAct(i);
    } else if (e.key === "f" || e.key === "F") {
      JOJO.battleUI.playerAct(-1);
    }
  });
})(typeof window !== "undefined" ? window : globalThis);
