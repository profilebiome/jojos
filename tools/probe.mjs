/**
 * tools/probe.mjs — evalúa JS en la página cargada y lo imprime (solo desarrollo)
 * Uso: node tools/probe.mjs <url> <archivo-con-expresion> [ancho] [alto]
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { ROOT } from "./load.mjs";

const url = process.argv[2] || "http://127.0.0.1:4173/";
const exprFile = process.argv[3];
const width = Number(process.argv[4] || 1440);
const height = Number(process.argv[5] || 1000);
const PORT = 9800 + Math.floor(Math.random() * 150);
const chromePath = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome"
].find((p) => fs.existsSync(p));
if (!chromePath) { console.error("Chrome no encontrado"); process.exit(1); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn(chromePath, [
  "--headless=new", "--remote-debugging-port=" + PORT,
  "--user-data-dir=" + path.join(ROOT, ".dev/tmp/probe-" + PORT),
  "--no-first-run", "--disable-gpu", "--hide-scrollbars", "--mute-audio",
  "--window-size=" + width + "," + height, "about:blank"
], { stdio: "ignore" });

(async () => {
  let tab = null;
  for (let i = 0; i < 80 && !tab; i++) {
    try {
      const r = await fetch("http://127.0.0.1:" + PORT + "/json/new?about:blank", { method: "PUT" });
      if (r.ok) tab = await r.json();
    } catch (e) { /* noop */ }
    if (!tab) await sleep(150);
  }
  if (!tab) throw new Error("DevTools no disponible");
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener("open", res, { once: true }); ws.addEventListener("error", rej, { once: true }); });
  let id = 0;
  const pending = new Map();
  const logs = [];
  ws.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === "Runtime.consoleAPICalled") {
      logs.push(m.params.type + ": " + (m.params.args || []).map((a) => a.value != null ? a.value : a.description).join(" "));
    }
    if (m.method === "Runtime.exceptionThrown") {
      const d = m.params.exceptionDetails;
      logs.push("EXCEPTION: " + ((d.exception && d.exception.description) || d.text));
    }
  });
  const send = (method, params) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => m.error ? rej(new Error(m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 700 });
  await send("Page.navigate", { url });
  await sleep(2200);
  const expr = fs.readFileSync(path.join(ROOT, exprFile), "utf8");
  const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) console.log("EVAL EXCEPTION:", JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
  else console.log(typeof r.result.value === "string" ? r.result.value : JSON.stringify(r.result.value, null, 2));
  if (logs.length) console.log("\n--- consola ---\n" + logs.join("\n"));
  ws.close();
  proc.kill();
  process.exit(0);
})().catch((e) => { console.error(e.message); proc.kill(); process.exit(1); });
