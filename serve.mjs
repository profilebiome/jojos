/**
 * serve.mjs — servidor local con sala de juegos en línea (sin dependencias)
 *
 *   node serve.mjs [puerto]
 *
 * Además de servir el juego, expone:
 *   POST /api/register  { name, pass }   → crea cuenta y devuelve token
 *   POST /api/login     { name, pass }   → devuelve token
 *   POST /api/logout    (Authorization)  → cierra la sesión
 *   GET  /api/me        (Authorization)  → datos de la cuenta
 *   GET  /api/health                     → estado del servidor
 *   WS   /ws?token=…                     → chat en vivo y salas de duelo
 *
 * Las cuentas se guardan en data/accounts.json (fuera de git).
 */
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.argv[2] || process.env.PORT || 4173);
const HOST = process.env.HOST || "0.0.0.0";

const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data");
const ACCOUNTS_FILE = path.join(DATA_DIR, "accounts.json");
const ADMIN_NAME = "yadiel";

const MAX_BODY = 16 * 1024;
const MAX_FRAME = 16 * 1024;
const CHAT_HISTORY = 60;
const ROOM_CHAT_HISTORY = 40;
const MAX_ROOMS = 40;
const CHAT_WINDOW_MS = 6000;
const CHAT_WINDOW_MAX = 12;
const DUEL_COST = 1;          // tokens que cuesta cada duelo
const START_TOKENS = 3;       // tokens de bienvenida para cuentas nuevas
const START_CREDITS = 30;     // créditos de bienvenida
const MAX_TOKEN_GRANT = 1000000;

/* ══════════════════════════════ cuentas ══════════════════════════════ */

function emptyStore() {
  return { v: 1, nextId: 1, accounts: [], sessions: {} };
}

function loadStore() {
  try {
    const raw = fs.readFileSync(ACCOUNTS_FILE, "utf8");
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.accounts)) return emptyStore();
    data.sessions = data.sessions && typeof data.sessions === "object" ? data.sessions : {};
    data.nextId = Number(data.nextId) || data.accounts.length + 1;
    /* Las cuentas anteriores al sistema de tokens reciben los de bienvenida. */
    data.accounts.forEach((a) => {
      if (a.tokens === undefined) a.tokens = a.role === "admin" ? 0 : START_TOKENS;
    });
    return data;
  } catch {
    return emptyStore();
  }
}

let store = loadStore();

/* Escritura inmediata y atómica: una cuenta registrada no se pierde aunque
   el proceso muera justo después. */
let saving = false;
function saveStore() {
  if (saving) return;
  saving = true;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = ACCOUNTS_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(store, null, 2), "utf8");
    fs.renameSync(tmp, ACCOUNTS_FILE);
  } catch (err) {
    console.error("No se pudieron guardar las cuentas:", err.message);
  } finally {
    saving = false;
  }
}

function hashPassword(pass, salt) {
  const useSalt = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(pass), useSalt, 32).toString("hex");
  return { salt: useSalt, hash };
}

function verifyPassword(pass, account) {
  try {
    const { hash } = hashPassword(pass, account.salt);
    const a = Buffer.from(hash, "hex");
    const b = Buffer.from(account.hash, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function findAccount(name) {
  const needle = String(name || "").trim().toLowerCase();
  return store.accounts.find((a) => a.name.toLowerCase() === needle) || null;
}

function accountById(id) {
  return store.accounts.find((a) => a.id === id) || null;
}

function publicAccount(a) {
  if (!a) return null;
  const admin = a.role === "admin";
  return {
    id: a.id,
    name: a.name,
    role: a.role,
    provider: a.provider || "password",
    email: a.email || null,
    picture: a.picture || null,
    credits: admin ? null : (a.credits || 0),
    infiniteCredits: admin,
    tokens: admin ? null : (a.tokens || 0),
    infiniteTokens: admin,
    wins: a.wins || 0,
    battles: a.battles || 0,
    createdAt: a.createdAt
  };
}

/* El administrador tiene tokens infinitos; el resto gasta uno por duelo. */
function canPayDuel(account) {
  return !!account && (account.role === "admin" || (account.tokens || 0) >= DUEL_COST);
}

function payDuel(account) {
  if (!account || account.role === "admin") return true;
  if ((account.tokens || 0) < DUEL_COST) return false;
  account.tokens = (account.tokens || 0) - DUEL_COST;
  return true;
}

function createToken(accountId) {
  const token = crypto.randomBytes(24).toString("hex");
  store.sessions[token] = accountId;
  // poda: como mucho 400 sesiones vivas
  const keys = Object.keys(store.sessions);
  if (keys.length > 400) keys.slice(0, keys.length - 400).forEach((k) => delete store.sessions[k]);
  saveStore();
  return token;
}

function accountFromToken(token) {
  if (!token) return null;
  const id = store.sessions[token];
  return id ? accountById(id) : null;
}

function tokenFromRequest(req) {
  const header = String(req.headers.authorization || "");
  const match = /^Bearer\s+([a-f0-9]{16,})$/i.exec(header.trim());
  return match ? match[1] : null;
}

/* ══════════════════════════════ Google Sign-In ══════════════════════════════
   Solo hace falta el **client ID** público: el navegador entrega un ID token
   (JWT firmado por Google) y aquí se verifica la firma RS256 con las claves
   públicas de Google. El client secret NO se usa ni debe estar en el proyecto. */

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ||
  "1078350440915-0pq25qgl4bdnimaeshqrpardma7qtpqk.apps.googleusercontent.com";
const GOOGLE_CERTS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const GOOGLE_ISSUERS = new Set(["accounts.google.com", "https://accounts.google.com"]);

let googleKeys = { at: 0, keys: [] };

function b64urlToBuffer(text) {
  return Buffer.from(String(text).replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

async function fetchGoogleKeys(force) {
  const fresh = Date.now() - googleKeys.at < 55 * 60 * 1000;
  if (!force && fresh && googleKeys.keys.length) return googleKeys.keys;
  const res = await fetch(GOOGLE_CERTS_URL, { headers: { "Cache-Control": "no-cache" } });
  if (!res.ok) throw new Error("No se pudieron leer las claves de Google.");
  const data = await res.json();
  const keys = Array.isArray(data.keys) ? data.keys : [];
  if (!keys.length) throw new Error("Google devolvió una lista de claves vacía.");
  googleKeys = { at: Date.now(), keys };
  return keys;
}

async function verifyGoogleIdToken(idToken) {
  const parts = String(idToken || "").split(".");
  if (parts.length !== 3) throw new Error("Credencial de Google inválida.");

  let header, payload;
  try {
    header = JSON.parse(b64urlToBuffer(parts[0]).toString("utf8"));
    payload = JSON.parse(b64urlToBuffer(parts[1]).toString("utf8"));
  } catch {
    throw new Error("Credencial de Google ilegible.");
  }
  if (header.alg !== "RS256") throw new Error("Algoritmo de firma no admitido.");

  const signed = Buffer.from(parts[0] + "." + parts[1]);
  const signature = b64urlToBuffer(parts[2]);
  let keys = await fetchGoogleKeys(false);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await fetchGoogleKeys(true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) throw new Error("La clave de firma de Google no está disponible.");

  const key = crypto.createPublicKey({ key: { kty: "RSA", n: jwk.n, e: jwk.e }, format: "jwk" });
  if (!crypto.verify("RSA-SHA256", signed, key, signature)) {
    throw new Error("La firma del token de Google no es válida.");
  }

  const now = Math.floor(Date.now() / 1000);
  if (!GOOGLE_ISSUERS.has(String(payload.iss))) throw new Error("Emisor de Google no reconocido.");
  if (String(payload.aud) !== GOOGLE_CLIENT_ID) throw new Error("El token pertenece a otra aplicación.");
  if (!payload.exp || payload.exp < now - 60) throw new Error("El token de Google ha caducado.");
  if (!payload.sub) throw new Error("El token de Google no identifica al usuario.");
  if (payload.email && payload.email_verified === false) throw new Error("Tu correo de Google no está verificado.");

  return payload;
}

function uniqueName(base) {
  const clean = String(base || "Jugador").replace(/[^\p{L}\p{N} ._-]/gu, "").trim().slice(0, 16) || "Jugador";
  let candidate = clean;
  let n = 2;
  while (findAccount(candidate)) candidate = clean.slice(0, 13) + " " + n++;
  return candidate;
}

/* ══════════════════════════════ salas y chat ══════════════════════════════ */

const lobbyChat = [];
const rooms = new Map();
const sockets = new Set();

const AUTH_CODE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function roomCode() {
  let code;
  do {
    code = Array.from({ length: 4 }, () => AUTH_CODE[crypto.randomInt(AUTH_CODE.length)]).join("");
  } while ([...rooms.values()].some((r) => r.code === code));
  return code;
}

function newRoom(host, name) {
  const id = crypto.randomBytes(6).toString("hex");
  const room = {
    id,
    code: roomCode(),
    name: String(name || "").slice(0, 28) || "Sala de " + host.name,
    hostId: host.id,
    hostName: host.name,
    guestId: null,
    guestName: null,
    picks: {},
    status: "waiting",
    seed: null,
    chat: [],
    createdAt: Date.now()
  };
  rooms.set(id, room);
  return room;
}

function publicRoom(r) {
  return {
    id: r.id,
    code: r.code,
    name: r.name,
    hostId: r.hostId,
    hostName: r.hostName,
    guestId: r.guestId,
    guestName: r.guestName,
    status: r.status,
    picks: r.picks,
    seed: r.seed,
    seats: r.guestId ? 2 : 1
  };
}

function roomsPayload() {
  return [...rooms.values()]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, MAX_ROOMS)
    .map(publicRoom);
}

function onlineByAccount() {
  const map = new Map();
  for (const s of sockets) {
    if (!s.account) continue;
    const entry = map.get(s.account.id) || { id: s.account.id, name: s.account.name, role: s.account.role, sockets: 0 };
    entry.sockets += 1;
    map.set(s.account.id, entry);
  }
  return [...map.values()].map(({ id, name, role }) => ({ id, name, role }));
}

function pushChat(bucket, msg, cap) {
  bucket.push(msg);
  while (bucket.length > cap) bucket.shift();
}

/* ══════════════════════════════ WebSocket ══════════════════════════════ */

const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

function frame(opcode, payload) {
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  header[0] = 0x80 | opcode;
  return Buffer.concat([header, payload]);
}

function send(sock, obj) {
  if (sock.closed || !sock.socket.writable) return;
  try {
    sock.socket.write(frame(0x1, Buffer.from(JSON.stringify(obj), "utf8")));
  } catch {
    closeSocket(sock);
  }
}

function sendAll(list, obj) {
  for (const s of list) send(s, obj);
}

function broadcast(obj) {
  sendAll([...sockets].filter((s) => s.account), obj);
}

function broadcastPresence() {
  broadcast({ t: "presence", online: onlineByAccount() });
}

function broadcastRooms() {
  broadcast({ t: "rooms", rooms: roomsPayload() });
}

function sendRoom(room) {
  sendAll([...sockets].filter((s) => s.roomId === room.id), { t: "room", room: publicRoom(room) });
}

/* Avisa a un jugador de que su cuenta cambió (créditos, victorias, rango). */
function notifyAccount(account) {
  if (!account) return;
  sendAll([...sockets].filter((s) => s.accountId === account.id), {
    t: "account",
    account: publicAccount(account)
  });
}

function closeSocket(sock) {
  if (sock.closed) return;
  sock.closed = true;
  sockets.delete(sock);
  try { sock.socket.end(); } catch { /* ya cerrado */ }
  leaveRoom(sock, true);
  broadcastPresence();
}

function joinRoom(sock, room) {
  if (sock.roomId && sock.roomId !== room.id) leaveRoom(sock, false);
  sock.roomId = room.id;
  send(sock, { t: "room", room: publicRoom(room) });
  send(sock, { t: "room:chat", chat: room.chat.slice(-ROOM_CHAT_HISTORY) });
  sendRoom(room);
  broadcastRooms();
}

function leaveRoom(sock, silent) {
  const room = sock.roomId ? rooms.get(sock.roomId) : null;
  sock.roomId = null;
  if (!room) return;
  if (room.guestId === sock.accountId) {
    room.guestId = null;
    room.guestName = null;
    delete room.picks[room.hostId];
    room.status = "waiting";
    room.seed = null;
  } else if (room.hostId === sock.accountId) {
    // el anfitrión se va: la sala se cierra
    rooms.delete(room.id);
    for (const s of sockets) {
      if (s.roomId === room.id) s.roomId = null;
      if (s.account) send(s, { t: "room:gone", id: room.id, reason: "El anfitrión cerró la sala." });
    }
    broadcastRooms();
    return;
  }
  if (!silent) sendRoom(room);
  broadcastRooms();
}

/* límite solo para el chat: las acciones de duelo viajan sin freno */
function chatLimited(sock) {
  const now = Date.now();
  if (now - sock.windowStart > CHAT_WINDOW_MS) {
    sock.windowStart = now;
    sock.windowCount = 0;
  }
  if (++sock.windowCount > CHAT_WINDOW_MAX) {
    send(sock, { t: "error", msg: "Vas demasiado rápido. Espera unos segundos." });
    return true;
  }
  return false;
}

function handleMessage(sock, raw) {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }
  if (!msg || typeof msg.t !== "string") return;
  const account = sock.account;
  if (!account) return;
  const now = Date.now();

  switch (msg.t) {
    case "ping":
      send(sock, { t: "pong" });
      break;

    case "chat": {
      if (chatLimited(sock)) return;
      const text = String(msg.text || "").replace(/\s+/g, " ").trim().slice(0, 280);
      if (!text) return;
      const entry = { id: crypto.randomBytes(4).toString("hex"), from: account.name, fromId: account.id, text, at: now };
      pushChat(lobbyChat, entry, CHAT_HISTORY);
      broadcast({ t: "chat", msg: entry });
      break;
    }

    case "room:create": {
      if (rooms.size >= MAX_ROOMS) {
        send(sock, { t: "error", msg: "Hay demasiadas salas abiertas. Prueba más tarde." });
        return;
      }
      // una sala por jugador
      for (const r of [...rooms.values()]) {
        if (r.hostId === account.id || r.guestId === account.id) rooms.delete(r.id);
      }
      const room = newRoom(account, msg.name);
      joinRoom(sock, room);
      break;
    }

    case "room:join": {
      const code = String(msg.code || "").toUpperCase().trim();
      const room = [...rooms.values()].find((r) => r.code === code || r.id === String(msg.id || ""));
      if (!room) {
        send(sock, { t: "error", msg: "Esa sala ya no existe." });
        return;
      }
      if (room.hostId === account.id) { joinRoom(sock, room); return; }
      if (room.guestId && room.guestId !== account.id) {
        send(sock, { t: "error", msg: "La sala está completa." });
        return;
      }
      room.guestId = account.id;
      room.guestName = account.name;
      room.status = "waiting";
      joinRoom(sock, room);
      broadcastRooms();
      break;
    }

    case "room:leave": {
      leaveRoom(sock, false);
      break;
    }

    case "room:pick": {
      const room = sock.roomId ? rooms.get(sock.roomId) : null;
      if (!room) return;
      if (room.status === "duel" || room.status === "done") {
        send(sock, { t: "error", msg: "El duelo ya empezó. Esperad la revancha." });
        return;
      }
      room.picks[account.id] = String(msg.chId || "").slice(0, 40);
      sendRoom(room);
      broadcastRooms();
      break;
    }

    case "room:unpick": {
      const room = sock.roomId ? rooms.get(sock.roomId) : null;
      if (!room) return;
      delete room.picks[account.id];
      sendRoom(room);
      broadcastRooms();
      break;
    }

    case "room:start": {
      const room = sock.roomId ? rooms.get(sock.roomId) : null;
      if (!room || room.hostId !== account.id) return;
      if (!room.guestId) {
        send(sock, { t: "error", msg: "Necesitas un rival en la sala." });
        return;
      }
      const a = room.picks[room.hostId];
      const b = room.picks[room.guestId];
      if (!a || !b) {
        send(sock, { t: "error", msg: "Cada jugador debe elegir su Stand." });
        return;
      }
      const hostAcc = accountById(room.hostId);
      const guestAcc = accountById(room.guestId);
      if (!canPayDuel(hostAcc)) {
        send(sock, { t: "error", msg: "No te quedan tokens. Pídele más a Yadiel en la sala de juegos." });
        return;
      }
      if (!canPayDuel(guestAcc)) {
        const msg = "A " + room.guestName + " no le quedan tokens. Yadiel puede darle más desde el panel de administración.";
        send(sock, { t: "error", msg: msg });
        sendAll([...sockets].filter((s) => s.accountId === room.guestId), { t: "error", msg: "No te quedan tokens. Pídele más a Yadiel en la sala de juegos." });
        return;
      }
      payDuel(hostAcc);
      payDuel(guestAcc);
      saveStore();
      notifyAccount(hostAcc);
      notifyAccount(guestAcc);
      room.status = "duel";
      room.seed = crypto.randomInt(1, 2 ** 30);
      sendRoom(room);
      sendAll([...sockets].filter((s) => s.roomId === room.id), {
        t: "room:duel",
        seed: room.seed,
        heroId: a,
        foeId: b,
        hostId: room.hostId
      });
      broadcastRooms();
      break;
    }

    case "room:act": {
      const room = sock.roomId ? rooms.get(sock.roomId) : null;
      if (!room) return;
      const host = [...sockets].find((s) => s.roomId === room.id && s.accountId === room.hostId);
      if (!host) {
        send(sock, { t: "error", msg: "El anfitrión se desconectó; el duelo se detuvo." });
        return;
      }
      // el anfitrión arbitra: él recibe la acción del invitado
      if (sock.accountId === room.hostId) return;
      send(host, { t: "room:act", fromId: sock.accountId, index: Number(msg.index) });
      break;
    }

    case "room:state": {
      const room = sock.roomId ? rooms.get(sock.roomId) : null;
      if (!room || room.hostId !== account.id) return;
      sendAll([...sockets].filter((s) => s.roomId === room.id && s.accountId !== account.id), {
        t: "room:state",
        state: msg.state
      });
      break;
    }

    case "room:finish": {
      const room = sock.roomId ? rooms.get(sock.roomId) : null;
      if (!room || room.hostId !== account.id) return;
      if (room.status === "duel") room.status = "done";
      sendAll([...sockets].filter((s) => s.roomId === room.id), {
        t: "room:finish",
        winnerId: msg.winnerId || null
      });
      sendRoom(room);
      broadcastRooms();
      break;
    }

    case "room:rematch": {
      const room = sock.roomId ? rooms.get(sock.roomId) : null;
      if (!room || room.hostId !== account.id) return;
      room.status = "waiting";
      room.seed = null;
      room.picks = {};
      sendAll([...sockets].filter((s) => s.roomId === room.id), { t: "room:reset" });
      sendRoom(room);
      broadcastRooms();
      break;
    }

    case "room:chat": {
      const room = sock.roomId ? rooms.get(sock.roomId) : null;
      if (!room) return;
      if (chatLimited(sock)) return;
      const text = String(msg.text || "").replace(/\s+/g, " ").trim().slice(0, 280);
      if (!text) return;
      const entry = { id: crypto.randomBytes(4).toString("hex"), from: account.name, fromId: account.id, text, at: now };
      pushChat(room.chat, entry, ROOM_CHAT_HISTORY);
      sendAll([...sockets].filter((s) => s.roomId === room.id), { t: "room:chat:msg", msg: entry });
      break;
    }

    default:
      break;
  }
}

function handleUpgrade(req, socket) {
  let url;
  try {
    url = new URL(req.url, "http://localhost");
  } catch {
    socket.destroy();
    return;
  }
  if (url.pathname !== "/ws") {
    socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
    socket.destroy();
    return;
  }
  const key = req.headers["sec-websocket-key"];
  if (!key || String(req.headers.upgrade || "").toLowerCase() !== "websocket") {
    socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
    socket.destroy();
    return;
  }
  const account = accountFromToken(url.searchParams.get("token"));
  const accept = crypto.createHash("sha1").update(key + WS_GUID).digest("base64");
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
    "Upgrade: websocket\r\n" +
    "Connection: Upgrade\r\n" +
    "Sec-WebSocket-Accept: " + accept + "\r\n\r\n"
  );
  socket.setNoDelay(true);

  const sock = {
    socket,
    account,
    accountId: account ? account.id : null,
    roomId: null,
    buffer: Buffer.alloc(0),
    closed: false,
    alive: true,
    windowStart: Date.now(),
    windowCount: 0
  };
  sockets.add(sock);

  if (account) {
    send(sock, { t: "welcome", you: publicAccount(account), online: onlineByAccount() });
    send(sock, { t: "chat", history: lobbyChat.slice(-CHAT_HISTORY) });
    send(sock, { t: "rooms", rooms: roomsPayload() });
    broadcastPresence();
  } else {
    send(sock, { t: "error", msg: "Sesión no válida. Vuelve a entrar." });
  }

  socket.on("data", (chunk) => {
    sock.buffer = Buffer.concat([sock.buffer, chunk]);
    if (sock.buffer.length > MAX_FRAME * 4) { closeSocket(sock); return; }
    for (;;) {
      const parsed = parseFrame(sock.buffer);
      if (!parsed) break;
      sock.buffer = sock.buffer.subarray(parsed.size);
      const { opcode, payload } = parsed;
      sock.alive = true;
      if (opcode === 0x8) { closeSocket(sock); return; }
      if (opcode === 0x9) {
        try { socket.write(frame(0xA, payload)); } catch { /* ignora */ }
        continue;
      }
      if (opcode === 0xA) continue;
      if (opcode === 0x1) handleMessage(sock, payload.toString("utf8"));
    }
  });
  socket.on("error", () => closeSocket(sock));
  socket.on("close", () => closeSocket(sock));
}

function parseFrame(buf) {
  if (buf.length < 2) return null;
  const b0 = buf[0];
  const b1 = buf[1];
  const opcode = b0 & 0x0f;
  const masked = (b1 & 0x80) === 0x80;
  let len = b1 & 0x7f;
  let offset = 2;
  if (len === 126) {
    if (buf.length < offset + 2) return null;
    len = buf.readUInt16BE(offset);
    offset += 2;
  } else if (len === 127) {
    if (buf.length < offset + 8) return null;
    const big = buf.readBigUInt64BE(offset);
    if (big > BigInt(MAX_FRAME)) return { opcode: 0x8, payload: Buffer.alloc(0), size: buf.length };
    len = Number(big);
    offset += 8;
  }
  let mask = null;
  if (masked) {
    if (buf.length < offset + 4) return null;
    mask = buf.subarray(offset, offset + 4);
    offset += 4;
  }
  if (buf.length < offset + len) return null;
  let payload = buf.subarray(offset, offset + len);
  if (mask) {
    payload = Buffer.from(payload);
    for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
  }
  return { opcode, payload, size: offset + len };
}

/* latido: cierra conexiones muertas */
setInterval(() => {
  for (const sock of [...sockets]) {
    if (!sock.alive) { closeSocket(sock); continue; }
    sock.alive = false;
    try { sock.socket.write(frame(0x9, Buffer.alloc(0))); } catch { closeSocket(sock); }
  }
}, 30000);

/* ══════════════════════════════ HTTP ══════════════════════════════ */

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

const BLOCKED = new Set(["data", ".git", "node_modules", ".dev"]);

function json(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
  });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error("cuerpo demasiado grande")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {});
      } catch {
        reject(new Error("JSON inválido"));
      }
    });
    req.on("error", reject);
  });
}

function requireFields(body, fields) {
  for (const f of fields) {
    const v = body[f];
    if (typeof v !== "string" || !v.trim()) return "Falta el campo " + f + ".";
  }
  return null;
}

/* Huella de los archivos del juego: cambia con cualquier edición.
   La usa /api/version para que el cliente ofrezca la actualización. */
let stampCache = { at: 0, value: null };
function sourceStamp() {
  const now = Date.now();
  if (stampCache.value && now - stampCache.at < 1000) return stampCache.value;
  const files = [];
  const walk = (rel) => {
    const abs = path.join(ROOT, rel);
    let stat;
    try { stat = fs.statSync(abs); } catch { return; }
    if (stat.isDirectory()) {
      for (const name of fs.readdirSync(abs)) {
        if (BLOCKED.has(name) || name.startsWith(".")) continue;
        walk(rel + "/" + name);
      }
      return;
    }
    if (!/\.(html|css|js|json)$/.test(rel)) return;
    files.push(rel + ":" + stat.size + ":" + Math.round(stat.mtimeMs));
  };
  walk("index.html");
  walk("styles");
  walk("src");
  files.sort();
  const hash = crypto.createHash("sha256").update(files.join("|")).digest("hex").slice(0, 12);
  const value = {
    build: hash,
    at: files.length ? new Date(Math.max(...files.map((f) => Number(f.split(":")[2])))).toISOString() : null,
    files: files.length
  };
  stampCache = { at: now, value: value };
  return value;
}

async function handleApi(req, res, pathname) {
  /* preflight CORS: permite que la web estática use este servidor */
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Max-Age": "86400"
    });
    res.end();
    return true;
  }
  if (pathname === "/api/health") {
    json(res, 200, { ok: true, online: onlineByAccount().length, rooms: rooms.size, accounts: store.accounts.length });
    return true;
  }

  if (pathname === "/api/register" && req.method === "POST") {
    let body;
    try { body = await readBody(req); } catch (err) { json(res, 400, { ok: false, error: err.message }); return true; }
    const missing = requireFields(body, ["name", "pass"]);
    if (missing) { json(res, 400, { ok: false, error: missing }); return true; }
    const name = String(body.name).trim().slice(0, 20);
    const pass = String(body.pass);
    if (name.length < 2) { json(res, 400, { ok: false, error: "El nombre necesita al menos 2 caracteres." }); return true; }
    if (!/^[\p{L}\p{N} ._-]+$/u.test(name)) { json(res, 400, { ok: false, error: "El nombre solo admite letras, números, espacios, punto y guion." }); return true; }
    if (pass.length < 4) { json(res, 400, { ok: false, error: "La contraseña necesita al menos 4 caracteres." }); return true; }
    if (findAccount(name)) { json(res, 409, { ok: false, error: "Ya existe una cuenta con ese nombre." }); return true; }
    const { salt, hash } = hashPassword(pass);
    const account = {
      id: "a" + store.nextId++,
      name,
      salt,
      hash,
      role: name.toLowerCase() === ADMIN_NAME ? "admin" : "player",
      provider: "password",
      credits: name.toLowerCase() === ADMIN_NAME ? 250 : START_CREDITS,
      tokens: name.toLowerCase() === ADMIN_NAME ? 0 : START_TOKENS,
      wins: 0,
      battles: 0,
      createdAt: Date.now()
    };
    store.accounts.push(account);
    const token = createToken(account.id);
    json(res, 200, { ok: true, token, account: publicAccount(account) });
    return true;
  }

  if (pathname === "/api/login" && req.method === "POST") {
    let body;
    try { body = await readBody(req); } catch (err) { json(res, 400, { ok: false, error: err.message }); return true; }
    const missing = requireFields(body, ["name", "pass"]);
    if (missing) { json(res, 400, { ok: false, error: missing }); return true; }
    const account = findAccount(body.name);
    if (!account) { json(res, 401, { ok: false, error: "No existe esa cuenta." }); return true; }
    if (!verifyPassword(body.pass, account)) { json(res, 401, { ok: false, error: "Contraseña incorrecta." }); return true; }
    const token = createToken(account.id);
    json(res, 200, { ok: true, token, account: publicAccount(account) });
    return true;
  }

  if (pathname === "/api/me" && req.method === "GET") {
    const account = accountFromToken(tokenFromRequest(req));
    if (!account) { json(res, 401, { ok: false, error: "Sesión no válida." }); return true; }
    json(res, 200, { ok: true, account: publicAccount(account), online: onlineByAccount() });
    return true;
  }

  if (pathname === "/api/version" && req.method === "GET") {
    json(res, 200, { ok: true, build: sourceStamp().build, at: sourceStamp().at, files: sourceStamp().files });
    return true;
  }

  if (pathname === "/api/config" && req.method === "GET") {
    json(res, 200, { ok: true, googleClientId: GOOGLE_CLIENT_ID, providers: ["password", "google"] });
    return true;
  }

  /* Entrada con Google: el navegador manda el ID token y aquí se valida. */
  if (pathname === "/api/google" && req.method === "POST") {
    let body;
    try { body = await readBody(req); } catch (err) { json(res, 400, { ok: false, error: err.message }); return true; }
    let payload;
    try {
      payload = await verifyGoogleIdToken(body.credential);
    } catch (err) {
      json(res, 401, { ok: false, error: err.message });
      return true;
    }

    let account = store.accounts.find((a) => a.googleSub && a.googleSub === payload.sub) || null;
    if (!account && payload.email) {
      account = store.accounts.find((a) => a.email && a.email.toLowerCase() === String(payload.email).toLowerCase()) || null;
    }
    if (account) {
      account.googleSub = payload.sub;
      account.provider = "google";
      account.email = payload.email || account.email || null;
      account.picture = payload.picture || account.picture || null;
    } else {
      const wanted = String(payload.name || payload.given_name || (payload.email || "Jugador").split("@")[0]);
      const name = uniqueName(wanted);
      account = {
        id: "a" + store.nextId++,
        name,
        salt: null,
        hash: null,
        role: name.toLowerCase() === ADMIN_NAME ? "admin" : "player",
        provider: "google",
        googleSub: payload.sub,
        email: payload.email || null,
        picture: payload.picture || null,
        credits: name.toLowerCase() === ADMIN_NAME ? 250 : 0,
        tokens: name.toLowerCase() === ADMIN_NAME ? 0 : START_TOKENS,
        wins: 0,
        battles: 0,
        createdAt: Date.now()
      };
      store.accounts.push(account);
    }
    saveStore();
    const token = createToken(account.id);
    json(res, 200, { ok: true, token, account: publicAccount(account) });
    return true;
  }

  /* Cuentas en línea: solo el administrador las ve y les pone créditos. */
  if (pathname === "/api/accounts" && req.method === "GET") {
    const me = accountFromToken(tokenFromRequest(req));
    if (!me) { json(res, 401, { ok: false, error: "Sesión no válida." }); return true; }
    if (me.role !== "admin") { json(res, 403, { ok: false, error: "Solo el administrador puede ver las cuentas." }); return true; }
    json(res, 200, { ok: true, accounts: store.accounts.map(publicAccount), online: onlineByAccount() });
    return true;
  }

  if (pathname === "/api/credits" && req.method === "POST") {
    const me = accountFromToken(tokenFromRequest(req));
    if (!me) { json(res, 401, { ok: false, error: "Sesión no válida." }); return true; }
    if (me.role !== "admin") { json(res, 403, { ok: false, error: "Solo el administrador puede repartir créditos." }); return true; }
    let body;
    try { body = await readBody(req); } catch (err) { json(res, 400, { ok: false, error: err.message }); return true; }
    const target = accountById(String(body.accountId || ""));
    if (!target) { json(res, 404, { ok: false, error: "Esa cuenta no existe." }); return true; }
    const value = Math.max(0, Math.min(99999, parseInt(body.credits, 10) || 0));
    target.credits = value;
    saveStore();
    notifyAccount(target);
    json(res, 200, { ok: true, account: publicAccount(target) });
    return true;
  }

  /* ── Administración de cuentas ─────────────────────────────────────────
     Solo Yadiel. Puede crear cuentas y repartir tokens sin límite: cada
     llamada puede sumar hasta 1.000.000 y no hay tope de saldo. */
  if (pathname === "/api/admin/accounts" && req.method === "POST") {
    const me = accountFromToken(tokenFromRequest(req));
    if (!me) { json(res, 401, { ok: false, error: "Sesión no válida." }); return true; }
    if (me.role !== "admin") { json(res, 403, { ok: false, error: "Solo el administrador puede crear cuentas." }); return true; }
    let body;
    try { body = await readBody(req); } catch (err) { json(res, 400, { ok: false, error: err.message }); return true; }
    const name = String(body.name || "").trim().slice(0, 20);
    const pass = String(body.pass || "");
    if (name.length < 2) { json(res, 400, { ok: false, error: "El nombre necesita al menos 2 caracteres." }); return true; }
    if (!/^[\p{L}\p{N} ._-]+$/u.test(name)) { json(res, 400, { ok: false, error: "El nombre solo admite letras, números, espacios, punto y guion." }); return true; }
    if (pass.length < 4) { json(res, 400, { ok: false, error: "La contraseña necesita al menos 4 caracteres." }); return true; }
    if (findAccount(name)) { json(res, 409, { ok: false, error: "Ya existe una cuenta con ese nombre." }); return true; }
    const { salt, hash } = hashPassword(pass);
    const account = {
      id: "a" + store.nextId++,
      name,
      salt,
      hash,
      role: "player",
      provider: "password",
      credits: Math.max(0, Math.min(99999, parseInt(body.credits, 10) || 0)),
      tokens: Math.max(0, Math.min(MAX_TOKEN_GRANT, parseInt(body.tokens, 10) || 0)),
      wins: 0,
      battles: 0,
      createdAt: Date.now()
    };
    store.accounts.push(account);
    saveStore();
    json(res, 200, { ok: true, account: publicAccount(account) });
    return true;
  }

  if (pathname === "/api/admin/tokens" && req.method === "POST") {
    const me = accountFromToken(tokenFromRequest(req));
    if (!me) { json(res, 401, { ok: false, error: "Sesión no válida." }); return true; }
    if (me.role !== "admin") { json(res, 403, { ok: false, error: "Solo el administrador puede repartir tokens." }); return true; }
    let body;
    try { body = await readBody(req); } catch (err) { json(res, 400, { ok: false, error: err.message }); return true; }
    const target = accountById(String(body.accountId || ""));
    if (!target) { json(res, 404, { ok: false, error: "Esa cuenta no existe." }); return true; }
    const amount = Math.floor(Number(body.amount));
    if (!isFinite(amount) || amount === 0) { json(res, 400, { ok: false, error: "Indica cuántos tokens dar." }); return true; }
    if (Math.abs(amount) > MAX_TOKEN_GRANT) { json(res, 400, { ok: false, error: "Como máximo 1.000.000 de tokens por operación." }); return true; }
    const before = target.tokens || 0;
    target.tokens = Math.max(0, Math.min(999999999, before + amount));
    saveStore();
    notifyAccount(target);
    json(res, 200, { ok: true, account: publicAccount(target), granted: target.tokens - before });
    return true;
  }

  /* Créditos ganados al terminar un combate (el servidor pone el techo). */
  if (pathname === "/api/earn" && req.method === "POST") {
    const me = accountFromToken(tokenFromRequest(req));
    if (!me) { json(res, 401, { ok: false, error: "Sesión no válida." }); return true; }
    let body;
    try { body = await readBody(req); } catch (err) { json(res, 400, { ok: false, error: err.message }); return true; }
    const won = body.win === true;
    const earned = Math.max(0, Math.min(won ? 20 : 4, parseInt(body.amount, 10) || 0));
    me.battles = (me.battles || 0) + 1;
    if (won) me.wins = (me.wins || 0) + 1;
    me.credits = Math.max(0, Math.min(99999, (me.credits || 0) + earned));
    saveStore();
    notifyAccount(me);
    json(res, 200, { ok: true, account: publicAccount(me), earned });
    return true;
  }

  if (pathname === "/api/logout" && req.method === "POST") {
    const token = tokenFromRequest(req);
    if (token && store.sessions[token]) {
      delete store.sessions[token];
      saveStore();
    }
    json(res, 200, { ok: true });
    return true;
  }

  if (pathname.startsWith("/api/")) {
    json(res, 404, { ok: false, error: "Ruta de API desconocida." });
    return true;
  }

  return false;
}

const server = http.createServer(async (req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400).end("Bad request");
    return;
  }

  if (urlPath.startsWith("/api/")) {
    try {
      const handled = await handleApi(req, res, urlPath);
      if (handled) return;
    } catch (err) {
      json(res, 500, { ok: false, error: "Error interno: " + err.message });
      return;
    }
  }

  if (urlPath.endsWith("/")) urlPath += "index.html";
  const rel = urlPath.replace(/^\/+/, "");
  const firstSegment = rel.split("/")[0];
  if (BLOCKED.has(firstSegment)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("404");
    return;
  }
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

server.on("upgrade", handleUpgrade);

server.listen(PORT, HOST, () => {
  const shown = HOST === "0.0.0.0" ? "127.0.0.1" : HOST;
  const url = "http://" + shown + ":" + PORT + "/";
  const lan = [];
  if (HOST === "0.0.0.0") {
    for (const list of Object.values(os.networkInterfaces())) {
      for (const iface of list || []) {
        if (iface.family === "IPv4" && !iface.internal) lan.push("http://" + iface.address + ":" + PORT + "/");
      }
    }
  }
  console.log("══════════════════════════════════════════════");
  console.log(" JOJO — STAND BATTLE · servidor local");
  console.log("══════════════════════════════════════════════");
  console.log(" Juego:   " + url);
  console.log(" Bundle:  " + url + "dist/");
  console.log(" En línea: chat en vivo y salas de duelo");
  console.log(" Cuentas: " + path.relative(ROOT, ACCOUNTS_FILE) + " (" + store.accounts.length + ")");
  if (lan.length) {
    console.log(" En tu red (pasa este enlace a tus amigos):");
    lan.forEach((u) => console.log("   " + u));
  } else {
    console.log(" Escucha: " + HOST + ":" + PORT);
  }
  console.log(" Ctrl+C para detener");
});
