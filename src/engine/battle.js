/* =========================================================
   engine/battle.js — motor de combate por turnos
   Sin DOM: se puede ejecutar en Node para auditar y simular.
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const RNG = JOJO.RNG;
  const clamp = JOJO.util.clamp;

  const SP_REGEN = 8;
  const START_SP_PCT = 0.6;

  function makeSide(ch, key, difficulty, boost, rng) {
    const diff = JOJO.CONFIG.difficulties[difficulty] || JOJO.CONFIG.difficulties.normal;
    const isFoe = key === "e";
    const hpMod = isFoe ? diff.hp : 1;
    const atkMod = isFoe ? diff.atk : 1;
    const spMod = isFoe ? diff.sp : 1;
    const b = boost || { hp: 1, atk: 1 };
    const maxHp = Math.round(ch.hp * hpMod * (b.hp || 1));
    const maxSp = Math.round(ch.sp * spMod);
    const mods = ch.passive && ch.passive.mods ? ch.passive.mods : {};
    return {
      key: key,
      ch: ch,
      name: ch.name,
      stand: ch.stand,
      maxHp: maxHp,
      hp: maxHp,
      maxSp: maxSp,
      sp: Math.round(maxSp * START_SP_PCT) + (mods.spStart || 0),
      base: {
        atk: ch.atk * atkMod * (b.atk || 1),
        def: ch.def,
        spd: ch.spd
      },
      buffs: {},
      statuses: {},
      cooldowns: {},
      shield: mods.shieldStart || 0,
      shieldTurns: mods.shieldStart ? 2 : 0,
      invuln: 0,
      nextCrit: false,
      nullify: 0,
      extraTurns: 0,
      reviveUsed: false,
      stamp: 0,
      stackAtk: 0,
      stackDef: 0,
      stackSpd: 0,
      turnCount: 0,
      snap: null,
      lastAbility: null,
      mods: mods,
      cooldownSet: {}
    };
  }

  class Battle {
    constructor(opts) {
      const cfg = JOJO.CONFIG;
      this.rng = new RNG(opts.seed != null ? opts.seed : (Math.random() * 1e9) | 0);
      this.difficulty = opts.difficulty || "normal";
      this.diffCfg = cfg.difficulties[this.difficulty] || cfg.difficulties.normal;
      this.p = makeSide(opts.hero, "p", this.difficulty, opts.heroBoost, this.rng);
      this.e = makeSide(opts.foe, "e", this.difficulty, opts.foeBoost, this.rng);
      this.round = 0;
      this.order = [];
      this.turnIdx = 0;
      this.pending = null;
      this.over = false;
      this.winner = null;
      this.log = [];
      this.events = [];
      this.stats = { damageDealt: 0, damageTaken: 0, turns: 0, crits: 0, maxHit: 0 };
      this._started = false;
      this._stampSeq = 1;
    }

    /* ----------------------- utilidades ----------------------- */
    other(side) { return side === this.p ? this.e : this.p; }
    sideOf(key) { return key === "p" ? this.p : this.e; }
    mods(side) { return side.mods || {}; }

    eff(side, stat) {
      let pct = 0;
      if (side.buffs[stat]) pct += side.buffs[stat].pct;
      if (side.buffs.crit && stat === "crit") pct += side.buffs.crit.pct;
      if (stat === "atk") {
        pct += side.stackAtk;
        if (side.statuses.weaken) pct -= 0.25;
        const berserk = this.mods(side).berserk;
        if (berserk && side.hp / side.maxHp < 0.35) pct += berserk;
      }
      if (stat === "def") pct += side.stackDef;
      if (stat === "spd") pct += side.stackSpd + (this.mods(side).spd || 0);
      const base = stat === "crit" ? 0 : side.base[stat];
      return Math.max(1, base * (1 + pct));
    }

    critChance(side) {
      let c = 0.05 + (this.mods(side).crit || 0);
      if (side.buffs.crit) c += side.buffs.crit.pct;
      if (side.nextCrit) c = 1;
      return clamp(c, 0, 1);
    }

    dodgeChance(side) {
      let d = (this.mods(side).dodge || 0);
      if (side.statuses.dodgeUp) d += side.statuses.dodgeUp.value || 0.3;
      return clamp(d, 0, 0.85);
    }

    statusImmunity(side, id) {
      const immune = this.mods(side).immune || [];
      return immune.indexOf(id) >= 0;
    }

    /* ----------------------- aplicación de estados ----------------------- */
    applyStatus(target, id, turns, value) {
      if (this.statusImmunity(target, id)) {
        return { ok: false, reason: "immune", id: id };
      }
      const plus = this.mods(target).statusPlus || 0;
      const t = Math.max(1, Math.round(turns) + plus);
      const cur = target.statuses[id];
      if (cur) {
        cur.turns = Math.max(cur.turns, t);
        if (value != null) cur.value = value;
      } else {
        target.statuses[id] = { turns: t, value: value, stamp: this._stampSeq };
      }
      return { ok: true, id: id, turns: t };
    }

    applyBuff(target, stat, pct, turns) {
      const cur = target.buffs[stat];
      if (cur) {
        cur.pct = Math.max(cur.pct, pct);
        cur.turns = Math.max(cur.turns, turns);
        cur.stamp = Math.min(cur.stamp, this._stampSeq);
      } else {
        target.buffs[stat] = { pct: pct, turns: turns, stamp: this._stampSeq };
      }
    }

    /* ----------------------- daño ----------------------- */
    _elementMult(attacker, defender, effect) {
      let m = 1;
      if (effect.element === "hamon" && (defender.ch.tags || []).indexOf("vampiro") >= 0) m *= 1.3;
      if (effect.element === "vampire" && (defender.ch.tags || []).indexOf("hamon") >= 0) m *= 0.9;
      if (effect.bonusVsStatus && defender.statuses[effect.bonusVsStatus.id]) m *= effect.bonusVsStatus.mult || 1.5;
      return m;
    }

    dealDamage(attacker, defender, effect, isExtra) {
      const out = [];
      const hits = Math.max(1, effect.hits || 1);
      const ignoreDef = !!effect.ignoreDef;
      const ignoreShield = !!effect.ignoreShield;
      const def = ignoreDef ? 0 : this.eff(defender, "def");
      const atk = this.eff(attacker, "atk");
      const mitigation = 100 / (100 + def * 2.6);
      let total = 0;
      let crits = 0;

      for (let h = 0; h < hits; h++) {
        if (defender.hp <= 0) break;
        // invulnerabilidad (King Crimson / Cream)
        if (defender.invuln > 0) {
          out.push({ kind: "miss", side: defender.key, reason: "invuln" });
          continue;
        }
        // esquiva
        if (this.rng.chance(this.dodgeChance(defender))) {
          out.push({ kind: "miss", side: defender.key, reason: "dodge" });
          continue;
        }
        // ceguera del atacante
        if (attacker.statuses.blind && this.rng.chance(0.45)) {
          out.push({ kind: "miss", side: defender.key, reason: "blind" });
          continue;
        }
        let dmg = effect.power * (0.8 + atk / 50) * mitigation;
        dmg *= this._elementMult(attacker, defender, effect);
        dmg *= 1 + (this.mods(attacker).dmg || 0);
        dmg *= 1 - (this.mods(defender).dmgTaken || 0);
        dmg *= 1 + this.rng.range(-JOJO.CONFIG.variance, JOJO.CONFIG.variance);

        let crit = false;
        if (this.rng.chance(this.critChance(attacker))) {
          crit = true;
          dmg *= JOJO.CONFIG.critMult;
          crits++;
        }
        if (attacker.nextCrit && !isExtra) { dmg *= 1.2; attacker.nextCrit = false; }

        // escudo
        let shieldHit = 0;
        if (!ignoreShield && defender.shield > 0) {
          shieldHit = Math.min(defender.shield, dmg);
          defender.shield -= shieldHit;
          dmg -= shieldHit;
          if (defender.shield <= 0) { defender.shield = 0; defender.shieldTurns = 0; }
        }
        dmg = Math.max(0, Math.round(dmg));
        total += dmg;
        if (dmg > 0) defender.hp = Math.max(0, defender.hp - dmg);
        out.push({ kind: "damage", side: defender.key, value: dmg, crit: crit, shield: Math.round(shieldHit) });

        // lifesteal
        const ls = (this.mods(attacker).lifesteal || 0) + (effect.lifesteal || 0);
        if (ls > 0 && dmg > 0) {
          const heal = Math.round(dmg * ls);
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
          out.push({ kind: "heal", side: attacker.key, value: heal, drain: true });
        }
        // contragolpe pasivo
        const counter = this.mods(defender).counter || 0;
        if (counter > 0 && this.rng.chance(counter) && attacker.hp > 0 && defender.hp > 0) {
          const cd = Math.max(1, Math.round(defender.base.atk * 0.7));
          attacker.hp = Math.max(0, attacker.hp - cd);
          out.push({ kind: "damage", side: attacker.key, value: cd, crit: false, counter: true });
        }
        // reflejo pasivo / estado
        let refl = this.mods(defender).thorns || 0;
        if (defender.statuses.reflect) refl += defender.statuses.reflect.value || 0.3;
        if (refl > 0 && dmg > 0 && attacker.hp > 0) {
          const r = Math.round(dmg * refl);
          attacker.hp = Math.max(0, attacker.hp - r);
          out.push({ kind: "damage", side: attacker.key, value: r, crit: false, reflected: true });
        }
        // doble golpe (Kiss)
        const dbl = this.mods(attacker).doubleHit || 0;
        if (dbl > 0 && this.rng.chance(dbl) && defender.hp > 0) {
          const d2 = Math.round(dmg * 0.6);
          defender.hp = Math.max(0, defender.hp - d2);
          total += d2;
          out.push({ kind: "damage", side: defender.key, value: d2, crit: false, double: true });
        }
      }

      if (total > 0) {
        if (attacker.key === "p") this.stats.damageDealt += total;
        if (defender.key === "p") this.stats.damageTaken += total;
        if (total > this.stats.maxHit) this.stats.maxHit = total;
        this.stats.crits += crits;
      }
      return out;
    }

    /* ----------------------- resolución de una habilidad ----------------------- */
    useAbility(actor, ability) {
      const foe = this.other(actor);
      const ev = [];
      ev.push({ kind: "ability", side: actor.key, name: ability.name, quote: ability.quote || "", id: ability.id });
      this.log.push({ text: actor.name + " usa " + ability.name + ".", cls: actor.key === "p" ? "good" : "warn" });

      // anulación (Gold Experience Requiem)
      if (actor.nullify > 0) {
        actor.nullify -= 1;
        ev.push({ kind: "special", side: actor.key, id: "nullified" });
        this.log.push({ text: "¡El ataque de " + actor.name + " fue devuelto a cero!", cls: "gold" });
        return ev;
      }

      for (const eff of ability.effects || []) {
        if (this.over) break;
        switch (eff.type) {
          case "damage": {
            const dmgEv = this.dealDamage(actor, foe, eff, false);
            const direct = dmgEv.filter((e) => e.kind === "damage" && !e.reflected && !e.counter && !e.double);
            if (direct.length > 1) {
              direct.forEach((e) => { e.quiet = true; });
              dmgEv.push({
                kind: "damageSummary", side: foe.key,
                value: direct.reduce((a, b) => a + b.value, 0),
                hits: direct.length, crit: direct.some((e) => e.crit)
              });
            }
            ev.push.apply(ev, dmgEv);
            break;
          }
          case "heal": {
            let amount = eff.pct ? Math.round(actor.maxHp * eff.pct) : Math.round(eff.value || 0);
            amount = Math.round(amount * (1 + (this.mods(actor).healBonus || 0)));
            const before = actor.hp;
            actor.hp = Math.min(actor.maxHp, actor.hp + amount);
            ev.push({ kind: "heal", side: actor.key, value: actor.hp - before });
            this.log.push({ text: actor.name + " recupera " + (actor.hp - before) + " PV.", cls: "good" });
            break;
          }
          case "sp": {
            const before = actor.sp;
            actor.sp = clamp(actor.sp + eff.value, 0, actor.maxSp);
            ev.push({ kind: "sp", side: actor.key, value: actor.sp - before });
            break;
          }
          case "buff": {
            this.applyBuff(actor, eff.stat, eff.pct, eff.turns);
            ev.push({ kind: "buff", side: actor.key, stat: eff.stat, pct: eff.pct, turns: eff.turns });
            this.log.push({ text: actor.name + " gana +" + Math.round(eff.pct * 100) + "% " + eff.stat + ".", cls: "good" });
            break;
          }
          case "debuff": {
            if (this.rng.chance(0.9) && !this._isImmuneToDebuff(foe)) {
              this.applyBuff(foe, eff.stat, -eff.pct, eff.turns);
              ev.push({ kind: "debuff", side: foe.key, stat: eff.stat, pct: eff.pct, turns: eff.turns });
              this.log.push({ text: foe.name + " pierde " + Math.round(eff.pct * 100) + "% " + eff.stat + ".", cls: "warn" });
            } else {
              ev.push({ kind: "miss", side: foe.key, reason: "resist" });
            }
            break;
          }
          case "status": {
            let chance = eff.chance == null ? 1 : eff.chance;
            if ((actor.mods.statusChance || 0) > 0 && eff.chance != null && eff.chance < 1) {
              chance = clamp(chance + actor.mods.statusChance, 0, 1);
            }
            if (this.rng.chance(chance)) {
              const res = this.applyStatus(foe, eff.id, eff.turns, eff.value);
              if (res.ok) {
                ev.push({ kind: "status", side: foe.key, id: eff.id, turns: res.turns });
                this.log.push({ text: foe.name + ": " + (JOJO.CONFIG.statusLabels[eff.id] || eff.id) + " (" + res.turns + " turnos).", cls: "warn" });
              } else {
                ev.push({ kind: "statusImmune", side: foe.key, id: eff.id });
              }
            } else {
              ev.push({ kind: "miss", side: foe.key, reason: "status" });
            }
            break;
          }
          case "shield": {
            actor.shield = Math.max(actor.shield, Math.round(eff.value || 0));
            actor.shieldTurns = Math.max(actor.shieldTurns, eff.turns || 2);
            ev.push({ kind: "shield", side: actor.key, value: actor.shield });
            this.log.push({ text: actor.name + " levanta una barrera de " + actor.shield + ".", cls: "good" });
            break;
          }
          case "cleanse": {
            const removed = Object.keys(actor.statuses).filter((k) => {
              const kind = JOJO.CONFIG.statusKinds[k];
              return kind === "debuff";
            });
            removed.forEach((k) => { delete actor.statuses[k]; });
            ev.push({ kind: "cleanse", side: actor.key, removed: removed.length });
            if (removed.length) this.log.push({ text: actor.name + " limpia sus estados negativos.", cls: "good" });
            break;
          }
          case "special": {
            this._special(actor, foe, eff, ev);
            break;
          }
          default:
            this.log.push({ text: "Efecto desconocido: " + eff.type, cls: "warn" });
        }
      }
      actor.lastAbility = ability;
      return ev;
    }

    _isImmuneToDebuff(side) {
      return false;
    }

    _special(actor, foe, eff, ev) {
      switch (eff.id) {
        case "timeStop": {
          const n = eff.turns || 1;
          actor.extraTurns += n;
          ev.push({ kind: "special", side: actor.key, id: "timeStop", turns: n });
          this.log.push({ text: "¡EL TIEMPO SE DETIENE! " + actor.name + " actúa otra vez.", cls: "gold" });
          break;
        }
        case "erase": {
          const n = eff.turns || 1;
          actor.invuln = Math.max(actor.invuln, n);
          actor.nextCrit = true;
          ev.push({ kind: "special", side: actor.key, id: "erase", turns: n });
          this.log.push({ text: actor.name + " borra su propio tiempo: es intocable.", cls: "gold" });
          break;
        }
        case "rewind": {
          if (actor.snap) {
            actor.hp = Math.max(actor.hp, actor.snap.hp);
            actor.sp = Math.max(actor.sp, actor.snap.sp);
            actor.shield = Math.max(actor.shield, actor.snap.shield);
            const debuffs = Object.keys(actor.statuses).filter((k) => JOJO.CONFIG.statusKinds[k] === "debuff");
            debuffs.forEach((k) => delete actor.statuses[k]);
            ev.push({ kind: "special", side: actor.key, id: "rewind" });
            this.log.push({ text: "¡El tiempo vuelve atrás! " + actor.name + " recupera su estado anterior.", cls: "gold" });
          } else {
            ev.push({ kind: "miss", side: actor.key, reason: "rewind" });
          }
          break;
        }
        case "nullify": {
          foe.nullify += 1;
          ev.push({ kind: "special", side: actor.key, id: "nullify" });
          this.log.push({ text: "¡El próximo ataque de " + foe.name + " será devuelto a cero!", cls: "gold" });
          break;
        }
        case "drainSp": {
          const amount = Math.round(eff.value || 20);
          const stolen = Math.min(foe.sp, amount);
          foe.sp = Math.max(0, foe.sp - stolen);
          actor.sp = clamp(actor.sp + stolen, 0, actor.maxSp);
          ev.push({ kind: "special", side: actor.key, id: "drainSp", value: stolen });
          this.log.push({ text: actor.name + " drena " + stolen + " de energía de " + foe.name + ".", cls: "good" });
          break;
        }
        case "revive": {
          actor.reviveUsed = false; // permite el revival pasivo
          this.mods(actor).revive = eff.pct || 0.3;
          ev.push({ kind: "special", side: actor.key, id: "revive" });
          break;
        }
        case "execute": {
          const missing = 1 - foe.hp / foe.maxHp;
          const bonus = 1 + (eff.bonus || 0.5) * missing;
          const dmg = this.dealDamage(actor, foe, { power: 40 * bonus, ignoreDef: true }, false);
          ev.push.apply(ev, dmg);
          break;
        }
        case "steal":
        case "copy": {
          const abl = foe.lastAbility;
          if (abl) {
            this.log.push({ text: actor.name + " copia " + abl.name + "!", cls: "gold" });
            ev.push({ kind: "special", side: actor.key, id: "copy", name: abl.name });
            const copy = Object.assign({}, abl, { cost: 0, cd: 0 });
            const sub = this.useAbility(actor, copy);
            ev.push.apply(ev, sub);
          } else {
            ev.push({ kind: "miss", side: actor.key, reason: "copy" });
          }
          break;
        }
        default:
          this.log.push({ text: "Especial desconocido: " + eff.id, cls: "warn" });
      }
    }

    /* ----------------------- inicio/fin de turno ----------------------- */
    _startTurn(side) {
      side.stamp = ++this._stampSeq;
      side.turnCount++;
      this.stats.turns++;
      this.events.push({ kind: "turn", side: side.key });
      side.snap = {
        hp: side.hp, sp: side.sp, shield: side.shield,
        statuses: JSON.parse(JSON.stringify(side.statuses)),
        buffs: JSON.parse(JSON.stringify(side.buffs))
      };
      const ev = [];
      // invulnerabilidad: se consume al empezar el siguiente turno propio
      if (side.invuln > 0) side.invuln--;
      // daño de estados
      const s = side.statuses;
      if (s.bleed) {
        const d = 7;
        side.hp = Math.max(0, side.hp - d);
        ev.push({ kind: "damage", side: side.key, value: d, dot: "bleed" });
      }
      if (s.burn) {
        const d = Math.round(side.maxHp * 0.045);
        side.hp = Math.max(0, side.hp - d);
        ev.push({ kind: "damage", side: side.key, value: d, dot: "burn" });
      }
      if (s.poison) {
        const d = Math.round(side.maxHp * 0.05);
        side.hp = Math.max(0, side.hp - d);
        ev.push({ kind: "damage", side: side.key, value: d, dot: "poison" });
      }
      if (s.soul) {
        const d = Math.round(side.maxHp * 0.035);
        side.hp = Math.max(0, side.hp - d);
        side.sp = Math.max(0, side.sp - 6);
        ev.push({ kind: "damage", side: side.key, value: d, dot: "soul" });
      }
      if (ev.length) {
        this.log.push({ text: side.name + " sufre " + ev.reduce((a, b) => a + b.value, 0) + " de daño por estados.", cls: "warn" });
      }
      this.events.push.apply(this.events, ev);
      if (side.hp <= 0) this._checkDeath();
      return ev;
    }

    _endTurn(side) {
      const ev = [];
      // regeneración
      let regen = this.mods(side).regen || 0;
      if (side.statuses.regen) regen += side.statuses.regen.value || 8;
      if (regen > 0 && side.hp > 0 && side.hp < side.maxHp) {
        const before = side.hp;
        side.hp = Math.min(side.maxHp, side.hp + regen);
        ev.push({ kind: "heal", side: side.key, value: side.hp - before, regen: true });
      }
      // energía
      let sp = SP_REGEN + (this.mods(side).spRegen || 0);
      if (side.sp < side.maxSp) {
        const before = side.sp;
        side.sp = clamp(side.sp + sp, 0, side.maxSp);
        if (side.sp - before > 0) ev.push({ kind: "sp", side: side.key, value: side.sp - before });
      }
      // daño propio (Purple Haze)
      const self = this.mods(side).selfDamage || 0;
      if (self > 0 && side.hp > 1) {
        side.hp = Math.max(1, side.hp - self);
        ev.push({ kind: "damage", side: side.key, value: self, self: true });
      }
      // apilamientos (Anubis / Koichi / Pucci)
      if (this.mods(side).stackAtk) side.stackAtk += this.mods(side).stackAtk;
      if (this.mods(side).stackDef) side.stackDef += this.mods(side).stackDef;
      if (this.mods(side).stackSpd) side.stackSpd += this.mods(side).stackSpd;
      // decrementos
      for (const stat in side.buffs) {
        const b = side.buffs[stat];
        if (b.stamp !== side.stamp) {
          b.turns--;
          if (b.turns <= 0) delete side.buffs[stat];
        }
      }
      for (const id in side.statuses) {
        const st = side.statuses[id];
        if (st.stamp !== side.stamp) {
          st.turns--;
          if (st.turns <= 0) delete side.statuses[id];
        }
      }
      for (const id in side.cooldowns) {
        const cd = side.cooldowns[id];
        if (cd.stamp !== side.stamp) {
          cd.turns--;
          if (cd.turns <= 0) delete side.cooldowns[id];
        }
      }
      if (side.shield > 0) {
        side.shieldTurns--;
        if (side.shieldTurns <= 0) side.shield = 0;
      }
      this.events.push.apply(this.events, ev);
      return ev;
    }

    _checkDeath() {
      const p = this.p, e = this.e;
      for (const side of [p, e]) {
        if (side.hp > 0) continue;
        const rev = this.mods(side).revive || 0;
        if (rev > 0 && !side.reviveUsed) {
          side.reviveUsed = true;
          side.hp = Math.max(1, Math.round(side.maxHp * rev));
          this.log.push({ text: "¡" + side.name + " se niega a morir! Regresa con " + side.hp + " PV.", cls: "gold" });
          this.events.push({ kind: "revive", side: side.key, value: side.hp });
        }
      }
      if (p.hp <= 0 && e.hp <= 0) {
        this._finish("e");
      } else if (p.hp <= 0) {
        this._finish("e");
      } else if (e.hp <= 0) {
        this._finish("p");
      }
    }

    _finish(winner) {
      if (this.over) return;
      this.over = true;
      this.winner = winner;
      this.pending = null;
      this.events.push({ kind: winner === "p" ? "victory" : "defeat", side: winner });
      this.log.push({
        text: winner === "p" ? "¡VICTORIA! " + this.e.name + " ha caído." : "DERROTA. " + this.p.name + " ha caído.",
        cls: winner === "p" ? "good" : "warn"
      });
    }

    /* ----------------------- control de turnos ----------------------- */
    start() {
      if (this._started) return this.events.slice();
      this._started = true;
      this.events = [];
      this.log.push({ text: this.p.name + " (" + this.p.stand + ") vs " + this.e.name + " (" + this.e.stand + ")", cls: "gold" });
      this._beginRound();
      this._advance();
      return this.events.slice();
    }

    _beginRound() {
      this.round++;
      this.turnIdx = 0;
      const jitter = () => this.rng.range(0.92, 1.08);
      const ps = this.eff(this.p, "spd") * jitter();
      const es = this.eff(this.e, "spd") * jitter();
      this.order = ps >= es ? ["p", "e"] : ["e", "p"];
      this.events.push({ kind: "round", n: this.round });
      this.log.push({ text: "— Asalto " + this.round + " —", cls: "gold" });
      if (this.round > JOJO.CONFIG.maxRounds) {
        const pr = this.p.hp / this.p.maxHp;
        const er = this.e.hp / this.e.maxHp;
        this.log.push({ text: "El combate se agota. Gana quien resistió más.", cls: "warn" });
        this._finish(pr >= er ? "p" : "e");
      }
    }

    _advance() {
      while (!this.over && this.pending === null) {
        if (this.turnIdx >= this.order.length) {
          this._beginRound();
          if (this.over) return;
          continue;
        }
        const key = this.order[this.turnIdx];
        const side = this.sideOf(key);
        if (side.hp <= 0) { this.turnIdx++; continue; }
        if (side.statuses.stun || side.statuses.freeze) {
          const label = side.statuses.stun ? "aturdido" : "congelado";
          this._startTurn(side);
          if (side.hp <= 0) { this._checkDeath(); return; }
          this.log.push({ text: side.name + " está " + label + " y pierde el turno.", cls: "warn" });
          this.events.push({ kind: "skip", side: key, reason: label });
          this._endTurn(side);
          if (this._checkNoHp()) return;
          this.turnIdx++;
          continue;
        }
        this.pending = key;
      }
    }

    _checkNoHp() {
      if (this.p.hp <= 0 || this.e.hp <= 0) {
        this._checkDeath();
        return true;
      }
      return false;
    }

    pendingSide() { return this.over ? null : this.pending; }

    playerActions() {
      const side = this.p;
      return side.ch.abilities.map((ab, i) => {
        const cd = side.cooldowns[ab.id] ? side.cooldowns[ab.id].turns : 0;
        let reason = null;
        if (side.sp < ab.cost) reason = "Energía insuficiente";
        else if (cd > 0) reason = "Enfriamiento: " + cd + " turno" + (cd > 1 ? "s" : "");
        else if (this.pending !== "p" || this.over) reason = "Espera tu turno";
        return { index: i, ability: ab, cost: ab.cost, cd: cd, usable: !reason, reason: reason };
      });
    }

    act(key, index) {
      if (this.over) return { events: [], done: true };
      if (this.pending !== key) return { events: [], done: false, error: "no es el turno" };
      const side = this.sideOf(key);
      const foe = this.other(side);
      this.events = [];

      /* index -1 = concentrarse: recupera energía y cede el turno */
      if (index === -1) {
        this.pending = null;
        this._startTurn(side);
        const before = side.sp;
        side.sp = clamp(side.sp + 22, 0, side.maxSp);
        this.log.push({ text: side.name + " se concentra y recupera " + (side.sp - before) + " de energía.", cls: "good" });
        this.events.push({ kind: "sp", side: key, value: side.sp - before });
        if (!this.over) {
          const ended = this._endTurn(side);
          this.events.push.apply(this.events, ended);
        }
        this._checkDeath();
        if (!this.over) { this.turnIdx++; this._advance(); }
        return { events: this.events.slice(), done: this.over, winner: this.winner };
      }

      const ability = side.ch.abilities[index];
      if (!ability) return { events: [], done: false, error: "habilidad inexistente" };
      const cdLeft = side.cooldowns[ability.id] ? side.cooldowns[ability.id].turns : 0;
      if (cdLeft > 0 || side.sp < ability.cost) {
        this.pending = key;
        return { events: [], done: false, error: "no disponible" };
      }
      side.sp = Math.max(0, side.sp - ability.cost);
      if (ability.cd > 0) side.cooldowns[ability.id] = { turns: ability.cd, stamp: this._stampSeq };
      this.pending = null;

      this._startTurn(side);
      if (!this.over && side.hp > 0) {
        const used = this.useAbility(side, ability);
        this.events.push.apply(this.events, used);
        if (!this.over) {
          const ended = this._endTurn(side);
          this.events.push.apply(this.events, ended);
        }
        this._checkDeath();
      }

      if (!this.over) {
        if (side.extraTurns > 0) {
          side.extraTurns--;
          if (side.hp > 0 && foe.hp > 0) {
            this.pending = key;
            this.log.push({ text: side.name + " actúa de nuevo.", cls: "gold" });
          }
        } else if (this.pending === null) {
          this.turnIdx++;
          this._advance();
        }
      }
      const ev = this.events.slice();
      return { events: ev, done: this.over, winner: this.winner };
    }

    /* ----------------------- IA ----------------------- */
    aiScore(side, ability, index) {
      const foe = this.other(side);
      const hpPct = side.hp / side.maxHp;
      const foePct = foe.hp / foe.maxHp;
      let score = 0;
      const atk = this.eff(side, "atk");
      for (const eff of ability.effects || []) {
        switch (eff.type) {
          case "damage": {
            const hits = eff.hits || 1;
            let est = eff.power * hits * (0.8 + atk / 50) * (100 / (100 + this.eff(foe, "def") * 2.6));
            if (eff.ignoreDef) est *= 1.15;
            if (eff.bonusVsStatus && foe.statuses[eff.bonusVsStatus.id]) est *= eff.bonusVsStatus.mult || 1.5;
            // remate
            if (est >= foe.hp) score += 60;
            score += est;
            break;
          }
          case "heal": {
            const amount = eff.pct ? side.maxHp * eff.pct : (eff.value || 0);
            const missing = side.maxHp - side.hp;
            score += Math.min(amount, missing) * (1.4 + (1 - hpPct) * 2.2);
            break;
          }
          case "buff": {
            let sc = 26 * (eff.pct || 0.2) * (eff.turns || 2);
            const cur = side.buffs[eff.stat];
            if (cur && cur.pct >= (eff.pct || 0.2) * 0.9 && cur.turns > 1) sc *= 0.25;
            score += sc;
            break;
          }
          case "debuff": {
            let sc = 20 * (eff.pct || 0.2) * (eff.turns || 2);
            const cur = foe.buffs[eff.stat];
            if (cur && cur.pct <= -(eff.pct || 0.2) * 0.9 && cur.turns > 1) sc *= 0.2;
            score += sc;
            break;
          }
          case "status": {
            const st = eff.id;
            let sc = 0;
            if (st === "stun" || st === "freeze") sc = 34 * (eff.chance || 1) * (1 + (1 - foePct));
            else if (st === "bleed" || st === "poison" || st === "burn" || st === "soul") sc = 14 * (eff.chance || 1);
            else if (st === "blind" || st === "weaken") sc = 16 * (eff.chance || 1);
            else if (st === "reflect" || st === "dodgeUp") sc = 20 * (eff.chance || 1);
            else if (st === "regen") sc = 12;
            if (foe.statuses[st] && foe.statuses[st].turns > 1) sc *= 0.25;
            score += sc;
            break;
          }
          case "shield": {
            let sc = Math.min(eff.value || 0, side.maxHp * 0.35) * 0.9;
            if (side.shield > 0) sc *= 0.25;
            score += sc;
            break;
          }
          case "sp": score += 6 + Math.max(0, -(eff.value || 0)) * 0.5; break;
          case "cleanse": {
            const debuffs = Object.keys(side.statuses).filter((k) => JOJO.CONFIG.statusKinds[k] === "debuff");
            score += debuffs.length * 14;
            break;
          }
          case "special": {
            if (eff.id === "timeStop") score += 55;
            else if (eff.id === "erase") score += 46;
            else if (eff.id === "rewind") score += hpPct < 0.6 ? 50 : 26;
            else if (eff.id === "nullify") score += 40;
            else if (eff.id === "drainSp") score += 18;
            else if (eff.id === "revive") score += 30;
            else score += 20;
            break;
          }
          default: break;
        }
      }
      // evita gastar la definitiva sin necesidad
      if (ability.cost > side.maxSp * 0.38 && foePct > 0.5 && hpPct > 0.5) score *= 0.7;
      if (hpPct < 0.35 && ability.effects.some((e) => e.type === "heal")) score *= 1.6;
      if (ability.cost > side.sp) score = -1e6;
      // ruido según dificultad de la IA
      const noise = (1 - this.diffCfg.ai) * 0.8;
      score *= 1 + this.rng.range(-noise, noise);
      return score;
    }

    aiChoose() {
      const side = this.pending === "e" ? this.e : this.p;
      const opts = side.ch.abilities.map((ab, i) => ({ i: i, ab: ab })).filter((o) => {
        const cd = side.cooldowns[o.ab.id] ? side.cooldowns[o.ab.id].turns : 0;
        return cd <= 0 && side.sp >= o.ab.cost;
      });
      if (!opts.length) {
        return -1; // concentrarse
      }
      let bestIdx = opts[0].i, bestScore = -Infinity;
      for (const o of opts) {
        const s = this.aiScore(side, o.ab, o.i);
        if (s > bestScore) { bestScore = s; bestIdx = o.i; }
      }
      return bestIdx;
    }

    /* ----------------------- estado para la UI ----------------------- */
    snapshot() {
      const dump = (s) => ({
        key: s.key, name: s.name, stand: s.stand, chId: s.ch.id,
        hp: Math.round(s.hp), maxHp: s.maxHp, sp: Math.round(s.sp), maxSp: s.maxSp,
        shield: Math.round(s.shield),
        statuses: Object.keys(s.statuses).map((k) => ({ id: k, turns: s.statuses[k].turns })),
        buffs: Object.keys(s.buffs).map((k) => ({ stat: k, pct: s.buffs[k].pct, turns: s.buffs[k].turns })),
        cooldowns: Object.keys(s.cooldowns).map((k) => ({ id: k, turns: s.cooldowns[k].turns })),
        color: s.ch.color
      });
      return {
        round: this.round, pending: this.pending, over: this.over, winner: this.winner,
        p: dump(this.p), e: dump(this.e),
        log: this.log.slice(), stats: this.stats
      };
    }
  }

  JOJO.Battle = Battle;
})(typeof window !== "undefined" ? window : globalThis);
