/**
 * tools/test-relay.mjs — prueba del chat sin servidor propio (MQTT público)
 * Conecta el cliente real (src/net/relay.js) y un segundo cliente MQTT en
 * crudo, y comprueba envío, recepción, presencia y separación de canales.
 *
 *   node tools/test-relay.mjs
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ROOT } from "./load.mjs";

const BROKER = process.env.BROKER || "wss://broker.hivemq.com:8884/mqtt";
const code = fs.readFileSync(path.join(ROOT, "src/net/relay.js"), "utf8");

/* ------------------------- MQTT en crudo para el segundo cliente ------------------------- */
const enc = (s) => new TextEncoder().encode(s);
function utf8(s) { const b = enc(s); const o = new Uint8Array(b.length + 2); o[0] = b.length >> 8; o[1] = b.length & 0xff; o.set(b, 2); return o; }
function cat(ps) { let n = 0; for (const p of ps) n += p.length; const o = new Uint8Array(n); let x = 0; for (const p of ps) { o.set(p, x); x += p.length; } return o; }
function rl(n) { const out = []; do { let b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 0x80; out.push(b); } while (n > 0); return new Uint8Array(out); }
function pkt(t, f, body) { return cat([new Uint8Array([(t << 4) | f]), rl(body.length), body]); }
function connectPkt() { return pkt(1, 0, cat([utf8("MQTT"), new Uint8Array([0x04, 0x02, 0x00, 0x3c]), utf8("raw-" + Math.random().toString(36).slice(2, 8))])); }
function subPkt(topic) { return pkt(8, 2, cat([new Uint8Array([0x00, 0x01]), utf8(topic), new Uint8Array([0x00])])); }
function pubPkt(topic, text) { return pkt(3, 0, cat([utf8(topic), enc(text)])); }

function rawClient(topic) {
  const c = { frames: [], msgs: [], connack: false };
  const ws = new WebSocket(BROKER);
  ws.binaryType = "arraybuffer";
  c.ws = ws;
  ws.onopen = () => ws.send(connectPkt());
  ws.onmessage = (ev) => {
    const d = new Uint8Array(ev.data);
    const type = d[0] >> 4;
    if (type === 2) { c.connack = true; ws.send(subPkt(topic)); return; }
    if (type === 3) {
      const tl = (d[2] << 8) | d[3];
      const text = new TextDecoder().decode(d.subarray(4 + tl));
      try { c.msgs.push(JSON.parse(text)); } catch (e) { /* no json */ }
    }
  };
  c.pub = (obj) => { try { ws.send(pubPkt(topic, JSON.stringify(obj))); } catch (e) { /* nada */ } };
  c.close = () => { try { ws.close(); } catch (e) { /* nada */ } };
  return c;
}

/* ------------------------- cliente real ------------------------- */
function makeClient() {
  const sandbox = {
    console, Math, Date, JSON, Object, Array, Map, Set, String, Number, Boolean, Error,
    Promise, setTimeout, clearTimeout, setInterval, clearInterval,
    TextEncoder, TextDecoder, ArrayBuffer, Uint8Array, WebSocket
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.JOJO = {};
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: "src/net/relay.js" });
  sandbox.JOJO.relay.brokers = [BROKER];
  return sandbox.JOJO.relay;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fails = [];
const log = (ok, what, detail) => {
  console.log((ok ? "  ✅ " : "  ❌ ") + what + (detail && !ok ? " — " + detail : ""));
  if (!ok) fails.push(what);
};

const canal = "t" + Date.now().toString(36).slice(-6);
const relay = makeClient();
let status = "init";
relay.on("status", (s) => { status = s; });
relay.connect("Ana");
relay.setChannel(canal);

const raw = rawClient("jojosprofilebio/v1/" + canal);

console.log("══════════════════════════════════════════════");
console.log(" PRUEBA DEL CHAT SIN SERVIDOR (MQTT público)");
console.log("══════════════════════════════════════════════");
console.log("  broker: " + BROKER);
console.log("  canal:  " + canal);

for (let i = 0; i < 60 && !(relay.connected && raw.connack); i++) await sleep(250);
log(relay.connected, "El cliente del juego se conecta", "estado=" + status);
log(raw.connack, "El segundo cliente se conecta");
if (!relay.connected || !raw.connack) {
  console.log("──────────────────────────────────────────────");
  console.log(" FALLOS: " + fails.length + " (¿sin salida a internet o broker caído?)");
  process.exit(1);
}

await sleep(1500);

/* 1. el juego envía → lo recibe el segundo cliente */
relay.send("hola desde el juego " + canal);
let recibido = null;
for (let i = 0; i < 40 && !recibido; i++) {
  await sleep(250);
  recibido = raw.msgs.find((m) => m.k === "msg" && String(m.t).indexOf("hola desde el juego") === 0);
}
log(!!recibido, "El juego envía y el otro cliente recibe", JSON.stringify(raw.msgs.slice(-2)));
log(recibido && recibido.n === "Ana", "El mensaje lleva el nombre del autor", recibido && recibido.n);

/* 2. el otro cliente envía → lo recibe el juego */
const delOtro = [];
relay.on("message", (m) => delOtro.push(m));
raw.pub({ k: "msg", n: "Beto", t: "respuesta del otro lado " + canal, at: Date.now() });
let entrante = null;
for (let i = 0; i < 40 && !entrante; i++) {
  await sleep(250);
  entrante = delOtro.find((m) => String(m.t).indexOf("respuesta del otro lado") === 0);
}
log(!!entrante, "El juego recibe lo que manda el otro cliente", JSON.stringify(delOtro.slice(-2)));

/* 3. presencia */
raw.pub({ k: "presence", n: "Beto", at: Date.now() });
await sleep(1200);
log(relay.online().indexOf("Beto") >= 0, "La lista de conectados incluye al otro", JSON.stringify(relay.online()));

/* 4. los canales no se mezclan */
relay.setChannel("otro" + canal);
await sleep(800);
raw.pub({ k: "msg", n: "Beto", t: "esto es del canal viejo", at: Date.now() });
await sleep(1800);
const cruzado = relay.messagesFor("otro" + canal).some((m) => String(m.t).indexOf("esto es del canal viejo") >= 0);
log(!cruzado, "Los mensajes no se cruzan entre canales");

relay.close();
raw.close();
await sleep(300);
console.log("──────────────────────────────────────────────");
console.log(fails.length ? " FALLOS: " + fails.length : " Todo correcto.");
process.exit(fails.length ? 1 : 0);
