/* =========================================================
   core.js — namespace, RNG, utilidades, guardado y registro
   ========================================================= */
(function (global) {
  "use strict";

  const JOJO = global.JOJO = global.JOJO || {};

  /* ------------------------- RNG (seedable) ------------------------- */
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  class RNG {
    constructor(seed) {
      this.seed = typeof seed === "number" ? seed >>> 0 : hashSeed(String(seed == null ? Date.now() : seed));
      this._s = this.seed || 1;
    }
    next() {
      // mulberry32
      this._s = (this._s + 0x6d2b79f5) >>> 0;
      let t = this._s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    range(min, max) { return min + this.next() * (max - min); }
    int(min, max) { return Math.floor(this.range(min, max + 1)); }
    chance(p) { return this.next() < p; }
    pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(this.next() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
  }
  JOJO.RNG = RNG;

  /* ------------------------- utilidades ------------------------- */
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const round1 = (v) => Math.round(v * 10) / 10;
  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  JOJO.util = { clamp, round1, esc, hashSeed };

  /* ------------------------- constantes de juego ------------------------- */
  JOJO.CONFIG = {
    version: "1.0.0",
    saveKey: "jojo.standBattle.save.v1",
    settingsKey: "jojo.standBattle.settings.v1",
    critMult: 1.65,
    variance: 0.09,
    maxRounds: 60,
    difficulties: {
      easy:   { label: "Fácil",   hp: 0.82, atk: 0.85, ai: 0.55, sp: 0.85 },
      normal: { label: "Normal",  hp: 1.00, atk: 1.00, ai: 0.75, sp: 1.00 },
      hard:   { label: "Difícil", hp: 1.22, atk: 1.14, ai: 0.9,  sp: 1.1 },
      brutal: { label: "Brutal",  hp: 1.5,  atk: 1.3,  ai: 1.0,  sp: 1.2 }
    },
    statLabels: {
      pw: "Potencia destructiva",
      spd: "Velocidad",
      rng: "Alcance",
      per: "Persistencia",
      prc: "Precisión",
      pot: "Potencial"
    },
    statShort: { pw: "POT", spd: "VEL", rng: "ALC", per: "PER", prc: "PRE", pot: "DES" },
    gradeValue: { "∞": 6, "A": 5, "B": 4, "C": 3, "D": 2, "E": 1, "Ø": 0 },
    gradeColors: { "∞": "#ff4fa3", "A": "#f7c948", "B": "#19cfc4", "C": "#3f7bd6", "D": "#8f887e", "E": "#6c655c", "Ø": "#4a4540" },
    statusLabels: {
      stun: "Aturdido",
      bleed: "Sangrado",
      poison: "Veneno",
      blind: "Cegado",
      weaken: "Debilitado",
      regen: "Regeneración",
      reflect: "Reflejo",
      freeze: "Congelado",
      burn: "Quemado",
      soul: "Alma robada"
    },
    statusKinds: {
      stun: "debuff", freeze: "debuff", blind: "debuff", weaken: "debuff", bleed: "debuff",
      poison: "debuff", burn: "debuff", soul: "debuff", regen: "buff", reflect: "buff"
    }
  };

  /* ------------------------- registro de roster ------------------------- */
  JOJO.parts = JOJO.parts || [];              // [{part, title, ...}] lo llena story.js
  JOJO.rosterRaw = [];                        // luchadores sin indexar
  JOJO.register = function (fighters, partInfo) {
    if (Array.isArray(fighters)) JOJO.rosterRaw.push.apply(JOJO.rosterRaw, fighters);
    if (partInfo) JOJO.parts.push(partInfo);
  };

  /* ------------------------- poderes extra (5.º slot) -------------------------
     Cada luchador recibe una técnica más según su arquetipo. Se resuelve en
     el índice para que los datos del roster no tengan que repetirla en cada ficha. */
  const EXTRA_POWERS = {
    rush: {
      name: "Ráfaga de Stand",
      desc: "Encadena dos golpes rápidos con {stand}. Barata y con enfriamiento corto.",
      quote: "¡ATATATATA!",
      cost: 18, cd: 2,
      effects: [{ type: "damage", power: 26, hits: 2 }]
    },
    hamon: {
      name: "Sobrecarga de Hamon",
      desc: "Concentra la respiración en {stand}: golpe solar que además sube tu ataque.",
      quote: "¡Respiro profundo!",
      cost: 16, cd: 2,
      effects: [{ type: "damage", power: 30, element: "hamon" }, { type: "buff", stat: "atk", pct: 0.18, turns: 2 }]
    },
    blood: {
      name: "Festín de sangre",
      desc: "Muerde y drena con {stand}: daño, curación propia y sangrado en el rival.",
      quote: "¡Tu sangre me pertenece!",
      cost: 18, cd: 2,
      effects: [{ type: "damage", power: 22 }, { type: "heal", pct: 0.09 }, { type: "status", id: "bleed", turns: 2, chance: 0.6 }]
    },
    boss: {
      name: "Decreto del jefe",
      desc: "{stand} atraviesa la guardia: daño perforante y defensa rival rota.",
      quote: "¡Arrodíllate!",
      cost: 24, cd: 3,
      effects: [{ type: "damage", power: 28, ignoreDef: true }, { type: "debuff", stat: "def", pct: 0.18, turns: 2 }]
    },
    guard: {
      name: "Guardia absoluta",
      desc: "{stand} se repliega: barrera, defensa reforzada y regeneración.",
      quote: "No pienso ceder.",
      cost: 14, cd: 2,
      effects: [{ type: "shield", value: 26, turns: 2 }, { type: "buff", stat: "def", pct: 0.3, turns: 2 }, { type: "status", id: "regen", turns: 2 }]
    },
    mind: {
      name: "Lectura del rival",
      desc: "Estudia el patrón enemigo con {stand}: energía, precisión y rival más lento.",
      quote: "Ya vi tu próximo movimiento.",
      cost: 12, cd: 2,
      effects: [{ type: "sp", value: 16 }, { type: "buff", stat: "crit", pct: 0.2, turns: 3 }, { type: "debuff", stat: "spd", pct: 0.2, turns: 2 }]
    },
    ranged: {
      name: "Disparo calculado",
      desc: "Aprovecha el alcance de {stand}: daño perforante y ceguera probable.",
      quote: "No necesito ver para acertar.",
      cost: 16, cd: 2,
      effects: [{ type: "damage", power: 32, ignoreDef: true }, { type: "status", id: "blind", turns: 2, chance: 0.55 }]
    }
  };

  JOJO.extraPowerKind = function (ch) {
    const tags = ch.tags || [];
    const role = String(ch.role || "").toLowerCase();
    const has = function (list) { return list.some(function (t) { return tags.indexOf(t) >= 0; }); };
    if (has(["vampiro", "vampire", "zombie"])) return "blood";
    if (has(["hamon"]) || role.indexOf("hamon") >= 0) return "hamon";
    if (role.indexOf("jefe") >= 0 || has(["jefe", "final"])) return "boss";
    if (role.indexOf("tanque") >= 0 || role.indexOf("armadura") >= 0 || role.indexOf("guard") >= 0) return "guard";
    if (role.indexOf("alcance") >= 0 || role.indexOf("pistol") >= 0 || role.indexOf("francotirador") >= 0 || role.indexOf("tiro") >= 0) return "ranged";
    if (role.indexOf("apest") >= 0 || role.indexOf("estrateg") >= 0 || role.indexOf("ment") >= 0 || role.indexOf("alquimista") >= 0) return "mind";
    return "rush";
  };

  JOJO.extraPower = function (ch, index) {
    const kind = JOJO.extraPowerKind(ch);
    const base = EXTRA_POWERS[kind] || EXTRA_POWERS.rush;
    return {
      id: ch.id + "-x" + (index == null ? "" : index),
      name: base.name,
      desc: base.desc.replace("{stand}", ch.stand || ch.name),
      quote: base.quote,
      cost: base.cost,
      cd: base.cd,
      target: "foe",
      effects: JSON.parse(JSON.stringify(base.effects))
    };
  };

  /* Índice y normalización del roster (se ejecuta al iniciar la app) */
  JOJO.buildIndex = function () {
    const byId = new Map();
    const list = [];
    for (const raw of JOJO.rosterRaw) {
      if (!raw || !raw.id) continue;
      if (byId.has(raw.id)) throw new Error("id duplicado en roster: " + raw.id);
      const ch = Object.assign({}, raw);
      ch.stats = Object.assign({ pw: "C", spd: "C", rng: "C", per: "C", prc: "C", pot: "C" }, ch.stats || {});
      ch.side = ch.side || "foe";
      ch.role = ch.role || "Stand";
      ch.abilities = (ch.abilities || []).map(function (a, i) {
        return Object.assign({ id: a.id || (ch.id + "-a" + i), cost: 0, cd: 0, target: "foe", effects: [] }, a);
      });
      if (ch.abilities.length < 5) ch.abilities.push(JOJO.extraPower(ch, ch.abilities.length));
      if (!ch.passive) ch.passive = { name: "Instinto de combate", desc: "Sin efecto pasivo especial.", mods: {} };
      ch.passive.mods = ch.passive.mods || {};
      byId.set(ch.id, ch);
      list.push(ch);
    }
    JOJO.roster = list;
    JOJO.byId = function (id) { return byId.get(id) || null; };
    JOJO.rosterByPart = function (p) { return list.filter(function (c) { return c.part === p; }); };
    return list;
  };

  /* ------------------------- guardado ------------------------- */
  const DEFAULT_SAVE = {
    version: 1,
    cleared: {},        // id de episodio -> true
    currentChapter: null,
    difficulty: "normal",
    bestiary: {},       // id de luchador derrotado -> veces
    playtime: 0,
    battles: 0,
    wins: 0,
    last: null
  };

  const memoryStore = {};
  function store() {
    try {
      const ls = global.localStorage;
      if (ls) { ls.getItem("__t"); return ls; }
    } catch (e) { /* no disponible */ }
    return {
      getItem: (k) => (k in memoryStore ? memoryStore[k] : null),
      setItem: (k, v) => { memoryStore[k] = String(v); },
      removeItem: (k) => { delete memoryStore[k]; }
    };
  }

  JOJO.save = {
    data: null,
    load() {
      if (this.data) return this.data;
      let d = null;
      try {
        const raw = store().getItem(JOJO.CONFIG.saveKey);
        if (raw) d = JSON.parse(raw);
      } catch (e) { d = null; }
      this.data = Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_SAVE)), d || {});
      this.data.cleared = this.data.cleared || {};
      this.data.bestiary = this.data.bestiary || {};
      return this.data;
    },
    write() {
      try { store().setItem(JOJO.CONFIG.saveKey, JSON.stringify(this.data)); } catch (e) { /* ignora */ }
    },
    reset() {
      this.data = JSON.parse(JSON.stringify(DEFAULT_SAVE));
      this.write();
      try { store().removeItem(JOJO.CONFIG.saveKey); } catch (e) {}
    },
    isCleared(chapterId) { return !!this.load().cleared[chapterId]; },
    clear(chapterId) {
      const d = this.load();
      d.cleared[chapterId] = true;
      d.currentChapter = chapterId;
      this.write();
    },
    counts() {
      const d = this.load();
      return { cleared: Object.keys(d.cleared).length, battles: d.battles || 0, wins: d.wins || 0 };
    }
  };

  JOJO.settings = {
    data: { audio: true, sfx: true },
    load() {
      try {
        const raw = store().getItem(JOJO.CONFIG.settingsKey);
        if (raw) this.data = Object.assign(this.data, JSON.parse(raw));
      } catch (e) {}
      return this.data;
    },
    write() {
      try { store().setItem(JOJO.CONFIG.settingsKey, JSON.stringify(this.data)); } catch (e) {}
    }
  };

  /* ------------------------- helpers de efectos ------------------------- */
  // Normaliza un efecto corto a objeto completo.
  JOJO.effectTable = {
    damage: { power: 30, hits: 1, element: "stand" },
    heal: { value: 0, pct: 0 },
    sp: { value: 0 },
    buff: { stat: "atk", pct: 0.2, turns: 3 },
    debuff: { stat: "atk", pct: 0.2, turns: 3 },
    status: { id: "stun", turns: 1, chance: 1 },
    shield: { value: 0, turns: 2 },
    dodge: { pct: 0.3, turns: 1 },
    cleanse: {},
    special: { id: "timeStop", turns: 1 }
  };

  JOJO.describeEffects = function (effects) {
    if (!Array.isArray(effects)) return "—";
    const parts = [];
    for (const e of effects) {
      switch (e.type) {
        case "damage": {
          const hits = e.hits || 1;
          parts.push(
            (e.ignoreDef ? "Daño perforante " : "Daño ") +
            Math.round(e.power) + (hits > 1 ? " ×" + hits + " golpes" : "") +
            (e.element && e.element !== "stand" ? " [" + e.element + "]" : "")
          );
          break;
        }
        case "heal":
          parts.push("Cura " + (e.pct ? Math.round(e.pct * 100) + "% PV" : Math.round(e.value || 0) + " PV"));
          break;
        case "sp": parts.push((e.value >= 0 ? "+" : "") + Math.round(e.value) + " energía"); break;
        case "buff": parts.push("+" + Math.round(e.pct * 100) + "% " + e.stat + " (" + e.turns + " turnos)"); break;
        case "debuff": parts.push("-" + Math.round(e.pct * 100) + "% " + e.stat + " al rival (" + e.turns + " turnos)"); break;
        case "status": parts.push(JOJO.CONFIG.statusLabels[e.id] + " " + e.turns + "T" + (e.chance < 1 ? " (" + Math.round(e.chance * 100) + "%)" : "")); break;
        case "shield": parts.push("Barrera " + Math.round(e.value || 0) + " (" + e.turns + "T)"); break;
        case "dodge": parts.push("Esquiva " + Math.round(e.pct * 100) + "%"); break;
        case "cleanse": parts.push("Limpia estados"); break;
        case "special": parts.push(JOJO.describeSpecial(e)); break;
        default: parts.push(e.type);
      }
    }
    return parts.join(" · ");
  };

  JOJO.describeSpecial = function (e) {
    switch (e.id) {
      case "timeStop": return "DETIENE EL TIEMPO (" + (e.turns || 1) + " turno extra)";
      case "erase": return "BORRA SU TURNO: invulnerable + crítico garantizado";
      case "rewind": return "REINICIA el turno: recupera el estado anterior";
      case "nullify": return "ANULA la próxima habilidad rival";
      case "revive": return "Resurrección al " + Math.round((e.pct || 0.3) * 100) + "% PV (1 vez)";
      case "execute": return "Ejecución: +" + Math.round((e.bonus || 0.5) * 100) + "% daño por PV perdido";
      case "steal": return "ROBA y usa la próxima habilidad del rival";
      case "drainSp": return "Drena " + (e.value || 20) + " de energía";
      case "copy": return "COPIA la última habilidad usada por el rival";
      case "sacrifice": return "Sacrifica " + Math.round((e.pct || 0.15) * 100) + "% PV por daño masivo";
      default: return "Efecto especial: " + e.id;
    }
  };

  JOJO.version = JOJO.CONFIG.version;
})(typeof window !== "undefined" ? window : globalThis);
