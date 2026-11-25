/**
 * tools/audit.mjs
 * Auditoría automática del juego: datos, referencias, balance y simulación.
 * Salida: reporte en .dev/docs/audit-report.md + resumen por consola.
 * Sale con código 1 si hay errores.
 */
import fs from "node:fs";
import path from "node:path";
import { loadGame, ROOT } from "./load.mjs";

const errors = [];
const warns = [];
const lines = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);

const EFFECT_TYPES = new Set(["damage", "heal", "sp", "buff", "debuff", "status", "shield", "cleanse", "special", "dodge"]);
const SPECIALS = new Set(["timeStop", "erase", "rewind", "nullify", "drainSp", "revive", "execute", "steal", "copy", "sacrifice"]);
const STATUSES = new Set(["stun", "bleed", "poison", "burn", "blind", "weaken", "regen", "reflect", "dodgeUp", "freeze", "soul"]);
const BUFF_STATS = new Set(["atk", "def", "spd", "crit"]);
const ELEMENTS = new Set(["stand", "hamon", "vampire", "physical"]);
const MODS = new Set([
  "crit", "dmg", "dmgTaken", "dodge", "spRegen", "spStart", "regen", "lifesteal", "thorns",
  "counter", "shieldStart", "healBonus", "immune", "statusPlus", "statusChance", "stackAtk",
  "stackDef", "stackSpd", "doubleHit", "revive", "selfDamage", "berserk", "spd"
]);

const started = Date.now();
let JOJO;
try {
  ({ JOJO } = loadGame(ROOT));
} catch (e) {
  console.error("No se pudo cargar el juego:", e.message);
  process.exit(1);
}

const roster = JOJO.roster;
const num = (v) => typeof v === "number" && isFinite(v);

/* ----------------------------- 1. estructura ----------------------------- */
lines.push("# Auditoría — JOJO Stand Battle", "");
lines.push("- Fecha: " + new Date().toISOString());
lines.push("- Versión: " + JOJO.version);
lines.push("- Luchadores: " + roster.length);
lines.push("- Episodios: " + JOJO.chapters.length);
lines.push("");

const seenIds = new Set();
for (const c of roster) {
  if (seenIds.has(c.id)) err("id duplicado: " + c.id);
  seenIds.add(c.id);
  for (const key of ["name", "stand", "part", "role"]) {
    if (!c[key]) err(c.id + ": falta el campo " + key);
  }
  if (!Array.isArray(c.gradient) || c.gradient.length !== 2) err(c.id + ": gradient inválido");
  if (!c.kanji) warn(c.id + ": sin kanji para el emblema");
  if (!c.lore || c.lore.length < 40) warn(c.id + ": lore demasiado corta");
  if (!num(c.hp) || c.hp < 110 || c.hp > 245) warn(c.id + ": PV fuera de rango (" + c.hp + ")");
  if (!num(c.atk) || c.atk < 13 || c.atk > 34) warn(c.id + ": ataque fuera de rango (" + c.atk + ")");
  if (!num(c.def) || c.def < 8 || c.def > 24) warn(c.id + ": defensa fuera de rango (" + c.def + ")");
  if (!num(c.spd) || c.spd < 8 || c.spd > 30) warn(c.id + ": velocidad fuera de rango (" + c.spd + ")");
  if (!num(c.sp) || c.sp < 90 || c.sp > 150) warn(c.id + ": energía fuera de rango (" + c.sp + ")");

  if (!c.passive || !c.passive.name || !c.passive.desc) err(c.id + ": pasiva incompleta");
  const mods = (c.passive && c.passive.mods) || {};
  for (const k of Object.keys(mods)) {
    if (!MODS.has(k)) err(c.id + ": mod pasivo desconocido '" + k + "'");
  }
  if (mods.immune) {
    for (const im of mods.immune) if (!STATUSES.has(im)) err(c.id + ": inmunidad desconocida '" + im + "'");
  }

  if (!Array.isArray(c.abilities) || c.abilities.length < 3) err(c.id + ": menos de 3 habilidades");
  if (c.abilities.length > 4) warn(c.id + ": más de 4 habilidades (" + c.abilities.length + ")");
  const ablIds = new Set();
  let hasUlt = false;
  for (const a of c.abilities) {
    if (ablIds.has(a.id)) err(c.id + ": id de habilidad duplicado " + a.id);
    ablIds.add(a.id);
    if (!a.name || !a.desc) err(c.id + "/" + a.id + ": nombre o descripción vacíos");
    if (!num(a.cost) || a.cost < 0 || a.cost > 55) err(c.id + "/" + a.id + ": coste inválido (" + a.cost + ")");
    if (!num(a.cd) || a.cd < 0 || a.cd > 6) err(c.id + "/" + a.id + ": enfriamiento inválido (" + a.cd + ")");
    if (a.cost >= 25) hasUlt = true;
    if (!Array.isArray(a.effects) || !a.effects.length) err(c.id + "/" + a.id + ": sin efectos");
    let totalDamage = 0;
    for (const e of a.effects || []) {
      if (!EFFECT_TYPES.has(e.type)) { err(c.id + "/" + a.id + ": efecto desconocido '" + e.type + "'"); continue; }
      switch (e.type) {
        case "damage": {
          if (!num(e.power) || e.power < 1 || e.power > 120) err(c.id + "/" + a.id + ": power inválido (" + e.power + ")");
          const hits = e.hits || 1;
          if (!num(hits) || hits < 1 || hits > 12) err(c.id + "/" + a.id + ": hits inválidos (" + hits + ")");
          if (e.element && !ELEMENTS.has(e.element)) err(c.id + "/" + a.id + ": elemento desconocido '" + e.element + "'");
          if (e.bonusVsStatus && !STATUSES.has(e.bonusVsStatus.id)) err(c.id + "/" + a.id + ": bonusVsStatus desconocido");
          totalDamage += e.power * hits;
          break;
        }
        case "heal":
          if (!num(e.value) && !num(e.pct)) err(c.id + "/" + a.id + ": heal sin valor");
          if (num(e.value) && (e.value < 0 || e.value > 120)) warn(c.id + "/" + a.id + ": heal inusual (" + e.value + ")");
          break;
        case "sp":
          if (!num(e.value) || Math.abs(e.value) > 60) err(c.id + "/" + a.id + ": sp inválido");
          break;
        case "buff":
        case "debuff":
          if (!BUFF_STATS.has(e.stat)) err(c.id + "/" + a.id + ": stat desconocida '" + e.stat + "'");
          if (!num(e.pct) || e.pct <= 0 || e.pct > 0.6) warn(c.id + "/" + a.id + ": pct de " + e.type + " inusual (" + e.pct + ")");
          if (!num(e.turns) || e.turns < 1 || e.turns > 6) warn(c.id + "/" + a.id + ": turns de " + e.type + " inusual (" + e.turns + ")");
          break;
        case "status":
          if (!STATUSES.has(e.id)) err(c.id + "/" + a.id + ": estado desconocido '" + e.id + "'");
          if (!num(e.turns) || e.turns < 1 || e.turns > 6) err(c.id + "/" + a.id + ": duración de estado inválida");
          if (e.chance != null && (!num(e.chance) || e.chance < 0 || e.chance > 1)) err(c.id + "/" + a.id + ": chance inválida");
          break;
        case "shield":
          if (!num(e.value) || e.value <= 0 || e.value > 90) err(c.id + "/" + a.id + ": escudo inválido");
          if (!num(e.turns) || e.turns < 1 || e.turns > 5) err(c.id + "/" + a.id + ": turnos de escudo inválidos");
          break;
        case "special":
          if (!SPECIALS.has(e.id)) err(c.id + "/" + a.id + ": especial desconocido '" + e.id + "'");
          break;
        case "dodge":
          if (!num(e.pct)) err(c.id + "/" + a.id + ": esquiva sin pct");
          break;
        default: break;
      }
    }
    // eficiencia de daño: referencia con def 15
    const refDef = 15;
    const perUse = totalDamage * (0.8 + c.atk / 50) * (100 / (100 + refDef * 2.6));
    if (totalDamage > 0) {
      const perEnergy = perUse / Math.max(1, a.cost);
      if (a.cost === 0 && perUse > 42) warn(c.id + "/" + a.id + ": daño gratis demasiado alto (" + Math.round(perUse) + ")");
      const hasSpecial = (a.effects || []).some((e) => e.type === "special");
      if (a.cost >= 12 && perEnergy < 0.9 && !hasSpecial) warn(c.id + "/" + a.id + ": daño por energía bajo (" + perEnergy.toFixed(2) + ")");
      if (a.cost >= 12 && perEnergy > 5.2) warn(c.id + "/" + a.id + ": daño por energía alto (" + perEnergy.toFixed(2) + ")");
    }
  }
  if (!hasUlt) warn(c.id + ": no tiene habilidad de coste alto (definitiva)");
}

/* ----------------------------- 2. historia ----------------------------- */
const wantParts = [1, 2, 3, 4, 5, 6];
for (const p of wantParts) {
  const season = JOJO.storyParts.find((s) => s.part === p);
  if (!season) { err("falta la parte " + p); continue; }
  const chs = JOJO.chaptersByPart(p);
  if (chs.length < 6) err("parte " + p + " tiene solo " + chs.length + " episodios");
  if (!season.color || !season.roman || !season.desc) err("parte " + p + ": metadatos incompletos");
  for (const ch of chs) {
    if (!JOJO.byId(ch.hero)) err(ch.id + ": héroe inexistente '" + ch.hero + "'");
    if (!JOJO.byId(ch.foe)) err(ch.id + ": enemigo inexistente '" + ch.foe + "'");
    if (!ch.dial || ch.dial.length < 2) err(ch.id + ": guion demasiado corto");
    for (const [who] of ch.dial || []) {
      if (who !== "narrator" && !JOJO.byId(who)) err(ch.id + ": interlocutor inexistente '" + who + "'");
    }
    if (!ch.desc) warn(ch.id + ": sin descripción");
    if (ch.boost) {
      if (!num(ch.boost.hp) || ch.boost.hp < 0.8 || ch.boost.hp > 1.6) err(ch.id + ": boost.hp inválido");
      if (!num(ch.boost.atk) || ch.boost.atk < 0.8 || ch.boost.atk > 1.5) err(ch.id + ": boost.atk inválido");
    }
  }
  const last = chs[chs.length - 1];
  const lastFoe = last && JOJO.byId(last.foe);
  if (lastFoe && !(lastFoe.tags || []).some((t) => t === "jefe" || t === "final")) {
    warn("parte " + p + ": el último episodio no es contra un jefe (" + lastFoe.name + ")");
  }
}

/* ----------------------------- 3. simulaciones ----------------------------- */
function simulate(heroId, foeId, difficulty, seed, heroBoost, foeBoost) {
  const b = new JOJO.Battle({
    hero: JOJO.byId(heroId), foe: JOJO.byId(foeId),
    difficulty: difficulty, seed: seed, heroBoost: heroBoost || null, foeBoost: foeBoost || null
  });
  b.start();
  let guard = 0;
  while (!b.over && guard++ < 4000) {
    const side = b.pendingSide();
    if (!side) break;
    const idx = b.aiChoose();
    const res = b.act(side, idx);
    if (res.error) return { broken: res.error, rounds: b.round, winner: null };
  }
  return {
    winner: b.winner,
    rounds: b.round,
    heroHp: b.p.hp / b.p.maxHp,
    foeHp: b.e.hp / b.e.maxHp,
    turns: b.stats.turns,
    guard: guard
  };
}

const SIMS = 90;
const STORY_HERO_BOOST = { hp: 1.12, atk: 1.08 };
const chapterRows = [];
for (const ch of JOJO.chapters) {
  let wins = 0, draws = 0, rounds = 0, broken = 0;
  for (let s = 0; s < SIMS; s++) {
    const r = simulate(ch.hero, ch.foe, "normal", 1000 + s * 7, ch.heroBoost || STORY_HERO_BOOST, ch.boost);
    if (r.broken) broken++;
    if (r.winner === "p") wins++;
    if (!r.winner) draws++;
    rounds += r.rounds || 0;
  }
  const rate = wins / SIMS;
  chapterRows.push({ id: ch.id, part: ch.part, title: ch.title, hero: ch.hero, foe: ch.foe, rate: rate, rounds: Math.round(rounds / SIMS), broken: broken, draws: draws });
  if (broken) err(ch.id + ": simulación rota (" + broken + "/" + SIMS + ")");
  if (rate < 0.12) err(ch.id + " (" + ch.title + "): imposible para la IA (" + Math.round(rate * 100) + "% victorias)");
  else if (rate < 0.28) warn(ch.id + " (" + ch.title + "): muy difícil (" + Math.round(rate * 100) + "%)");
  else if (rate > 0.97) warn(ch.id + " (" + ch.title + "): demasiado fácil (" + Math.round(rate * 100) + "%)");
}

// matriz completa: cada luchador contra cada luchador (1 simulación por par)
const matrix = [];
const winCount = {};
for (const a of roster) winCount[a.id] = 0;
let matrixBroken = 0;
for (let i = 0; i < roster.length; i++) {
  const a = roster[i];
  for (let j = 0; j < roster.length; j++) {
    if (i === j) continue;
    const b = roster[j];
    const r = simulate(a.id, b.id, "normal", 50000 + i * 131 + j, { hp: 1.12, atk: 1.08 }, null);
    if (r.broken) { matrixBroken++; if (matrixBroken < 6) err("matriz: " + a.id + " vs " + b.id + " roto: " + r.broken); continue; }
    if (r.winner === "p") winCount[a.id]++;
    matrix.push({ a: a.id, b: b.id, w: r.winner });
  }
}
if (matrixBroken) err("matriz de combate: " + matrixBroken + " combates rotos");

const totalPairs = roster.length * (roster.length - 1);
const zeroWin = Object.keys(winCount).filter((id) => winCount[id] === 0);
for (const id of zeroWin) err(id + ": no gana ningún combate en la matriz");
const winRates = Object.keys(winCount).map((id) => winCount[id] / (roster.length - 1));
const avgWin = winRates.reduce((a, b) => a + b, 0) / winRates.length;
const best = Object.keys(winCount).sort((a, b) => winCount[b] - winCount[a]).slice(0, 6);
const worst = Object.keys(winCount).sort((a, b) => winCount[a] - winCount[b]).slice(0, 6);

/* ----------------------------- 4. reporte ----------------------------- */
lines.push("## Verificación estructural", "");
lines.push("- Errores: **" + errors.length + "**");
lines.push("- Avisos: **" + warns.length + "**");
lines.push("- Pares simulados en la matriz: " + totalPairs);
lines.push("- Tasa media de victorias por Stand: " + (avgWin * 100).toFixed(1) + "%");
lines.push("");

lines.push("## Simulación de la historia (IA vs IA, 90 combates por episodio)", "");
lines.push("| Parte | Ep | Título | Héroe | Enemigo | Victorias | Asaltos |");
lines.push("|---|---|---|---|---|---|---|");
for (const r of chapterRows) {
  lines.push("| " + r.part + " | " + r.id + " | " + r.title + " | " + r.hero + " | " + r.foe + " | " + Math.round(r.rate * 100) + "% | " + r.rounds + " |");
}
lines.push("");
lines.push("## Stands más fuertes / más débiles (matriz completa)", "");
lines.push("- Top: " + best.map((id) => JOJO.byId(id).name + " (" + Math.round((winCount[id] / (roster.length - 1)) * 100) + "%)").join(", "));
lines.push("- Bottom: " + worst.map((id) => JOJO.byId(id).name + " (" + Math.round((winCount[id] / (roster.length - 1)) * 100) + "%)").join(", "));
lines.push("");

lines.push("## Errores", "");
if (!errors.length) lines.push("_Ninguno._");
else for (const e of errors) lines.push("- ❌ " + e);
lines.push("");
lines.push("## Avisos", "");
if (!warns.length) lines.push("_Ninguno._");
else for (const w of warns) lines.push("- ⚠️ " + w);
lines.push("");

const reportDir = path.join(ROOT, ".dev/docs");
fs.mkdirSync(reportDir, { recursive: true });
const reportPath = path.join(reportDir, "audit-report.md");
fs.writeFileSync(reportPath, lines.join("\n"), "utf8");

const elapsed = ((Date.now() - started) / 1000).toFixed(1);
console.log("══════════════════════════════════════════════");
console.log(" AUDITORÍA JOJO STAND BATTLE");
console.log("══════════════════════════════════════════════");
console.log(" Luchadores: " + roster.length + " · Episodios: " + JOJO.chapters.length);
console.log(" Errores: " + errors.length + " · Avisos: " + warns.length);
console.log(" Simulaciones: " + (chapterRows.length * SIMS + totalPairs) + " combates en " + elapsed + "s");
console.log(" Tasa media de victoria: " + (avgWin * 100).toFixed(1) + "%");
console.log(" Top: " + best.slice(0, 3).map((id) => JOJO.byId(id).name).join(", "));
console.log(" Bottom: " + worst.slice(0, 3).map((id) => JOJO.byId(id).name).join(", "));
console.log(" Reporte: " + path.relative(ROOT, reportPath));
if (errors.length) {
  console.log("\n── ERRORES ──");
  errors.slice(0, 40).forEach((e) => console.log("  ❌ " + e));
}
if (warns.length) {
  console.log("\n── AVISOS (primeros 15) ──");
  warns.slice(0, 15).forEach((w) => console.log("  ⚠️  " + w));
}
process.exit(errors.length ? 1 : 0);
