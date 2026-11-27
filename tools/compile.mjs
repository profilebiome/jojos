/**
 * tools/compile.mjs
 * Compila el juego a un ÚNICO archivo HTML autónomo (CSS + JS embebidos).
 * Salida: dist/index.html  (funciona incluso abriéndolo con file://)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { ROOT } from "./load.mjs";

const indexPath = path.join(ROOT, "index.html");
let html = fs.readFileSync(indexPath, "utf8");

/* ---------- inline del CSS ---------- */
let cssCount = 0;
html = html.replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g, (m, href) => {
  const abs = path.join(ROOT, href);
  if (!fs.existsSync(abs)) throw new Error("CSS no encontrado: " + href);
  cssCount++;
  const css = fs.readFileSync(abs, "utf8");
  return "<style>\n" + css + "\n</style>";
});

/* ---------- inline de los JS ---------- */
let jsCount = 0;
const jsWarnings = [];
html = html.replace(/<script\s+src="([^"]+)"\s*><\/script>/g, (m, src) => {
  const abs = path.join(ROOT, src);
  if (!fs.existsSync(abs)) throw new Error("JS no encontrado: " + src);
  jsCount++;
  const code = fs.readFileSync(abs, "utf8");
  if (code.indexOf("</script") >= 0) throw new Error("El archivo " + src + " contiene </script> y rompería el bundle");
  return "<script>\n/* ==== " + src + " ==== */\n" + code + "\n</script>";
});

/* ---------- comprobaciones ---------- */
const leftovers = [];
for (const m of html.matchAll(/<(script|link)[^>]*(src|href)="([^"]+)"/g)) {
  if (/^data:/.test(m[3]) || /^https?:\/\//.test(m[3])) continue;
  leftovers.push(m[3]);
}
if (leftovers.length) throw new Error("Referencias externas sin embeber: " + leftovers.join(", "));
if (!/<style>/.test(html) || cssCount !== 1) throw new Error("CSS no embebido correctamente (" + cssCount + ")");
if (jsCount < 10) throw new Error("Se esperaban al menos 10 scripts, se embebieron " + jsCount);
for (const need of ["JOJO.register", "class Battle", "storyParts", "battleUI"]) {
  if (html.indexOf(need) < 0) jsWarnings.push("No se encontró el marcador '" + need + "' en el bundle");
}

/* ---------- salida ---------- */
const distDir = path.join(ROOT, "dist");
fs.mkdirSync(distDir, { recursive: true });
const outPath = path.join(distDir, "index.html");
fs.writeFileSync(outPath, html, "utf8");

const size = Buffer.byteLength(html, "utf8");
const hash = crypto.createHash("sha256").update(html).digest("hex").slice(0, 16);
const meta = {
  builtAt: new Date().toISOString(),
  version: JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version,
  files: { css: cssCount, js: jsCount },
  bytes: size,
  sha256: hash,
  warnings: jsWarnings
};
fs.writeFileSync(path.join(distDir, "build.json"), JSON.stringify(meta, null, 2), "utf8");

/* version.json en la raíz: es lo que consulta la pantalla de actualización
   cuando el juego se sirve como estático (GitHub Pages, Netlify, Caddy…). */
const versionInfo = {
  version: meta.version,
  build: hash.slice(0, 12),
  at: meta.builtAt,
  bytes: size,
  sha256: hash
};
fs.writeFileSync(path.join(ROOT, "version.json"), JSON.stringify(versionInfo, null, 2) + "\n", "utf8");

console.log("══════════════════════════════════════════════");
console.log(" COMPILACIÓN — bundle autónomo");
console.log("══════════════════════════════════════════════");
console.log(" CSS embebidos: " + cssCount + " · JS embebidos: " + jsCount);
console.log(" Tamaño: " + (size / 1024).toFixed(1) + " KiB");
console.log(" SHA-256: " + hash);
console.log(" Salida: " + path.relative(ROOT, outPath));
console.log(" Versión: " + versionInfo.build + " (version.json)");
for (const w of jsWarnings) console.log(" ⚠️  " + w);
if (size > 900 * 1024) console.log(" ⚠️  El bundle supera 900 KiB");
