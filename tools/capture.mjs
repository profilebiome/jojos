/**
 * tools/capture.mjs — captura una pantalla con Chrome (CDP)
 * Uso: node tools/capture.mjs <url> <ancho> <alto> <archivo.png>
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { ROOT } from "./load.mjs";

const url = process.argv[2] || "http://127.0.0.1:4173/";
const width = Number(process.argv[3] || 1440);
const height = Number(process.argv[4] || 1000);
const out = process.argv[5] || ".dev/screens/captura.png";
const PORT = 9600 + Math.floor(Math.random() * 200);
const chromePath = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome"
].find((p) => fs.existsSync(p));
if (!chromePath) { console.error("Chrome no encontrado"); process.exit(1); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn(chromePath, [
  "--headless=new", "--remote-debugging-port=" + PORT,
  "--user-data-dir=" + path.join(ROOT, ".dev/tmp/cap-" + PORT),
  "--no-first-run", "--disable-gpu", "--hide-scrollbars", "--mute-audio",
  "--window-size=" + width + "," + height, "about:blank"
], { stdio: "ignore" });

(async () => {
  let tab = null;
  for (let i = 0; i < 80 && !tab; i++) {
    try {
      const r = await fetch("http://127.0.0.1:" + PORT + "/json/new?about:blank", { method: "PUT" });
      if (r.ok) tab = await r.json();
    } catch (e) {}
    if (!tab) await sleep(150);
  }
  if (!tab) throw new Error("DevTools no disponible");
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener("open", res, { once: true }); ws.addEventListener("error", rej, { once: true }); });
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  });
  const send = (method, params) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  await send("Page.enable");
  const mobileArg = process.argv[8];
  const mobile = mobileArg === undefined ? width < 600 : mobileArg === "1";
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile });
  await send("Page.navigate", { url });
  await sleep(2200);
  const script = process.argv[6];
  const waitAfter = Number(process.argv[7] || 2400);
  if (script) {
    await send("Runtime.enable");
    await send("Runtime.evaluate", { expression: script, awaitPromise: true });
    await sleep(waitAfter);
  }
  const r = await send("Page.captureScreenshot", { format: "png" });
  fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, out), Buffer.from(r.data, "base64"));
  ws.close();
  proc.kill();
  console.log("Captura: " + out + " (" + width + "x" + height + ")");
  process.exit(0);
})().catch((e) => { console.error(e.message); proc.kill(); process.exit(1); });
