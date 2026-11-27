/**
 * tools/load.mjs
 * Carga el juego (datos + motor) dentro de un contexto de Node
 * para poder auditarlo y simular combates sin navegador.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const GAME_FILES = [
  "src/core.js",
  "src/data/roster.part1.js",
  "src/data/roster.part2.js",
  "src/data/roster.part3.js",
  "src/data/roster.part4.js",
  "src/data/roster.part5.js",
  "src/data/roster.part6.js",
  "src/data/roster.extra.js",
  "src/data/roster.powers.js",
  "src/data/story.js",
  "src/data/story.powers.js",
  "src/engine/battle.js"
];

export function loadGame(root = ROOT) {
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    Map,
    Set,
    String,
    Number,
    Boolean,
    Error,
    Infinity,
    setTimeout,
    clearTimeout
  };
  const ctx = vm.createContext(sandbox);
  for (const rel of GAME_FILES) {
    const abs = path.join(root, rel);
    const code = fs.readFileSync(abs, "utf8");
    vm.runInContext(code, ctx, { filename: rel });
  }
  const JOJO = ctx.JOJO;
  if (!JOJO) throw new Error("El contexto no expuso JOJO");
  JOJO.buildIndex();
  return { JOJO, ctx };
}
