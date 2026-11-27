/**
 * tools/test-online.mjs — prueba de humo del modo en línea
 *
 *   node tools/test-online.mjs [http://127.0.0.1:4173]
 *
 * Registra dos cuentas de prueba, abre dos sockets, comprueba el chat
 * y juega un duelo completo dentro de una sala. Sale con código 1 si algo falla.
 */
import { loadGame } from "./load.mjs";

const BASE = process.argv[2] || "http://127.0.0.1:4173";
const WS_BASE = BASE.replace(/^http/, "ws");
const { JOJO } = loadGame();

const failures = [];
const log = (ok, what, detail) => {
  console.log((ok ? "  ✅ " : "  ❌ ") + what + (detail && !ok ? " — " + detail : ""));
  if (!ok) failures.push(what + (detail ? " — " + detail : ""));
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(path, body) {
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return res.json();
}

function connect(token) {
  const ws = new WebSocket(WS_BASE + "/ws?token=" + encodeURIComponent(token));
  const client = { ws, msgs: [], waiters: [], account: null };
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    client.msgs.push(msg);
    for (let i = client.waiters.length - 1; i >= 0; i--) {
      if (client.waiters[i].test(msg)) {
        const { resolve } = client.waiters[i];
        client.waiters.splice(i, 1);
        resolve(msg);
      }
    }
  });
  client.send = (obj) => ws.send(JSON.stringify(obj));
  client.waitFor = (test, ms = 6000) =>
    new Promise((resolve, reject) => {
      const existing = client.msgs.find(test);
      if (existing) return resolve(existing);
      const t = setTimeout(() => reject(new Error("timeout esperando mensaje")), ms);
      client.waiters.push({ test, resolve: (m) => { clearTimeout(t); resolve(m); } });
    });
  client.ready = new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  return client;
}

/* ---------------- clientes con la lógica de duelo del navegador ---------------- */
function duelHostLogic(client) {
  const duel = { battle: null, over: false };
  client.onDuel = (msg) => {
    const hero = JOJO.byId(msg.heroId);
    const foe = JOJO.byId(msg.foeId);
    duel.battle = new JOJO.Battle({ hero, foe, difficulty: "normal", seed: msg.seed });
    duel.battle.start();
    publish();
  };
  client.onGuestAct = (msg) => {
    if (!duel.battle || duel.battle.over) return;
    if (duel.battle.pendingSide() !== "e") return;
    duel.battle.act("e", msg.index);
    publish();
  };
  function publish() {
    const b = duel.battle;
    const state = b.snapshot();
    state.log = b.log.slice(-16);
    client.send({ t: "room:state", state });
    if (b.over) {
      duel.over = true;
      client.send({ t: "room:finish", winnerId: null });
    }
  }
  client.publish = publish;
  client.duel = duel;
}

function duelGuestLogic(client) {
  const chosen = [];
  client.onState = (state) => {
    if (!state || state.over) return;
    if (state.pending !== "e") return;
    const mine = state.e;
    const ch = JOJO.byId(mine.chId);
    const cds = {};
    (mine.cooldowns || []).forEach((c) => { cds[c.id] = c.turns; });
    let index = -1;
    ch.abilities.forEach((ab, i) => {
      if (index < 0 && mine.sp >= ab.cost && !(cds[ab.id] > 0)) index = i;
    });
    chosen.push(index);
    client.send({ t: "room:act", index });
  };
  client.acts = chosen;
}

async function run() {
  const suffix = Date.now().toString(36).slice(-5);
  const A = await api("/api/register", { name: "Host" + suffix, pass: "prueba123" });
  const B = await api("/api/register", { name: "Rival" + suffix, pass: "prueba123" });
  log(A.ok && B.ok, "Registro de dos cuentas", JSON.stringify(A.error || B.error));

  const host = connect(A.token);
  const guest = connect(B.token);
  await Promise.all([host.ready, guest.ready]);
  host.account = (await host.waitFor((m) => m.t === "welcome")).you;
  guest.account = (await guest.waitFor((m) => m.t === "welcome")).you;
  log(host.account.name === A.account.name, "El anfitrión recibe su sesión", host.account.name);

  /* chat global */
  host.send({ t: "chat", text: "hola sala" });
  const chat = await guest.waitFor((m) => m.t === "chat" && m.msg && m.msg.text === "hola sala");
  log(chat.msg.from === host.account.name, "El chat global llega al otro jugador", chat.msg.from);

  /* sala */
  host.send({ t: "room:create", name: "Prueba" });
  const room = (await host.waitFor((m) => m.t === "room")).room;
  log(!!room && room.code.length === 4, "La sala se crea con código de 4 letras", room && room.code);

  guest.send({ t: "room:join", code: room.code });
  const joined = await guest.waitFor((m) => m.t === "room" && m.room && m.room.guestId);
  log(!!joined.room.guestId, "El invitado entra con el código");

  /* selección de Stands */
  const picks = [JOJO.roster[3].id, JOJO.roster[10].id];
  host.send({ t: "room:pick", chId: picks[0] });
  guest.send({ t: "room:pick", chId: picks[1] });
  const ready = await host.waitFor((m) => m.t === "room" && m.room && Object.keys(m.room.picks).length === 2);
  log(Object.keys(ready.room.picks).length === 2, "Los dos eligen Stand");

  /* duelo */
  duelHostLogic(host);
  duelGuestLogic(guest);
  guest.ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.t === "room:state") guest.onState(msg.state);
  });
  host.ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.t === "room:duel") host.onDuel(msg);
    if (msg.t === "room:act") host.onGuestAct(msg);
  });

  host.send({ t: "room:start" });
  const duelMsg = await guest.waitFor((m) => m.t === "room:duel");
  log(duelMsg.heroId === picks[0] && duelMsg.foeId === picks[1], "El duelo se anuncia a los dos", JSON.stringify(duelMsg));

  /* el anfitrión juega sus turnos hasta que el duelo termine */
  const deadline = Date.now() + 25000;
  let guard = 0;
  await host.waitFor((m) => m.t === "room:duel", 4000).catch(() => null);
  while (!host.duel.over && Date.now() < deadline && guard++ < 400) {
    const b = host.duel.battle;
    if (!b) { await sleep(20); continue; }
    if (b.pendingSide() === "p") {
      const index = b.aiChoose();
      b.act("p", index);
      host.publish();
    } else {
      await sleep(12);
    }
  }

  log(host.duel.over === true, "El duelo termina", "asaltos=" + (host.duel.battle && host.duel.battle.round));
  const winner = host.duel.battle && host.duel.battle.winner;
  log(winner === "p" || winner === "e", "Hay un ganador", String(winner));
  log(guest.acts.length > 0, "El invitado jugó turnos por el socket", "acciones=" + guest.acts.length);

  const finished = await guest.waitFor((m) => m.t === "room:finish", 4000).catch(() => null);
  log(!!finished, "El resultado se difunde a la sala");

  /* chat de la sala */
  host.send({ t: "room:chat", text: "buena partida" });
  const rc = await guest.waitFor((m) => m.t === "room:chat:msg" && m.msg.text === "buena partida", 4000).catch(() => null);
  log(!!rc, "El chat privado de la sala funciona");

  /* ---------- cuentas y créditos desde el servidor ---------- */
  let admin = await api("/api/login", { name: "Yadiel", pass: "Yadiel12" });
  if (!admin.ok) admin = await api("/api/register", { name: "Yadiel", pass: "Yadiel12" });
  log(admin.ok && admin.account.role === "admin", "El administrador entra en el servidor", JSON.stringify(admin.error));

  const listed = await fetch(BASE + "/api/accounts", { headers: { Authorization: "Bearer " + admin.token } }).then((r) => r.json());
  log(listed.ok && listed.accounts.some((a) => a.id === guest.account.id), "El admin lista las cuentas en línea", JSON.stringify(listed.error));

  const forbidden = await fetch(BASE + "/api/accounts", { headers: { Authorization: "Bearer " + B.token } }).then((r) => r.json());
  log(forbidden.ok === false, "Un jugador no puede listar cuentas", JSON.stringify(forbidden));

  const setCredits = await fetch(BASE + "/api/credits", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + admin.token },
    body: JSON.stringify({ accountId: guest.account.id, credits: 424 })
  }).then((r) => r.json());
  log(setCredits.ok && setCredits.account.credits === 424, "El admin pone créditos a una cuenta", JSON.stringify(setCredits.error));

  const pushed = await guest.waitFor((m) => m.t === "account" && m.account && m.account.credits === 424, 4000).catch(() => null);
  log(!!pushed, "Los créditos llegan en vivo al jugador por el socket");

  /* ---------- tokens: coste de duelo y reparto del administrador ---------- */
  const hostMe = await fetch(BASE + "/api/me", { headers: { Authorization: "Bearer " + A.token } }).then((r) => r.json());
  log(hostMe.account.tokens === 2, "El duelo descuenta 1 token al anfitrión", "tokens=" + hostMe.account.tokens);
  log(admin.account.infiniteTokens === true, "El administrador tiene tokens infinitos");

  const created = await fetch(BASE + "/api/admin/accounts", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + admin.token },
    body: JSON.stringify({ name: "Creado" + suffix, pass: "prueba123", tokens: 7, credits: 0 })
  }).then((r) => r.json());
  log(created.ok && created.account.tokens === 7 && created.account.role === "player",
    "El admin crea una cuenta con tokens", JSON.stringify(created.error || created.account));

  const granted = await fetch(BASE + "/api/admin/tokens", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + admin.token },
    body: JSON.stringify({ accountId: created.account.id, amount: 5000 })
  }).then((r) => r.json());
  log(granted.ok && granted.account.tokens === 5007, "El admin reparte 5.000 tokens de golpe", JSON.stringify(granted.error || granted.account));

  const grantedLive = await fetch(BASE + "/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: created.account.name, pass: "prueba123" }) })
    .then((r) => r.json());
  log(grantedLive.ok && grantedLive.account.tokens === 5007, "La cuenta nueva entra con sus tokens");

  const stolenGrant = await fetch(BASE + "/api/admin/tokens", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + B.token },
    body: JSON.stringify({ accountId: guest.account.id, amount: 999 })
  }).then((r) => r.json());
  log(stolenGrant.ok === false, "Un jugador no puede crearse tokens", JSON.stringify(stolenGrant));

  const noTokens = await fetch(BASE + "/api/admin/tokens", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + admin.token },
    body: JSON.stringify({ accountId: guest.account.id, amount: -2 })
  }).then((r) => r.json());
  log(noTokens.ok && noTokens.account.tokens === 0, "El admin también puede retirar tokens", JSON.stringify(noTokens.error || noTokens.account));

  /* ---------- Google Sign-In ---------- */
  const config = await fetch(BASE + "/api/config").then((r) => r.json());
  log(!!(config.ok && config.googleClientId), "La página recibe el client ID de Google", JSON.stringify(config));

  const forged = await fetch(BASE + "/api/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential: "aaa.bbb.ccc" })
  }).then((r) => r.json());
  log(forged.ok === false, "Google rechaza una credencial falsa", JSON.stringify(forged));

  host.ws.close();
  guest.ws.close();
}

console.log("══════════════════════════════════════════════");
console.log(" PRUEBA DEL MODO EN LÍNEA");
console.log("══════════════════════════════════════════════");
run()
  .catch((err) => { failures.push("Excepción: " + err.message); console.error("  ❌", err.message); })
  .finally(() => {
    console.log("──────────────────────────────────────────────");
    console.log(failures.length ? " FALLOS: " + failures.length : " Todo correcto.");
    process.exit(failures.length ? 1 : 0);
  });
