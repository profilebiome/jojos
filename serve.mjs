/**
 * serve.mjs — servidor local estático (sin dependencias)
 * Uso: node serve.mjs [puerto]
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.argv[2] || process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8",
  ".woff2": "font/woff2"
};

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400).end("Bad request");
    return;
  }
  if (urlPath.endsWith("/")) urlPath += "index.html";
  const rel = urlPath.replace(/^\/+/, "");
  const abs = path.resolve(ROOT, rel);
  if (!abs.startsWith(ROOT)) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  fs.readFile(abs, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        "<!doctype html><meta charset='utf-8'><body style='font-family:sans-serif;background:#0b0b10;color:#f4ead8;padding:40px'>" +
        "<h1>404</h1><p>No existe <code>" + rel.replace(/[<>&]/g, "") + "</code></p>" +
        "<p><a style='color:#f7c948' href='/'>Volver al juego</a></p></body>"
      );
      return;
    }
    const ext = path.extname(abs).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  const url = "http://" + HOST + ":" + PORT + "/";
  console.log("══════════════════════════════════════════════");
  console.log(" JOJO — STAND BATTLE · servidor local");
  console.log("══════════════════════════════════════════════");
  console.log(" Juego:  " + url);
  console.log(" Bundle: " + url + "dist/");
  console.log(" Ctrl+C para detener");
});
