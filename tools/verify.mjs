/**
 * tools/verify.mjs
 * Verificación real en navegador con Chrome DevTools Protocol (sin dependencias).
 * - Carga el juego (dev y bundle compilado)
 * - Captura errores de consola y excepciones
 * - Recorre las pantallas y juega varios turnos
 * - Guarda capturas en .dev/screens/
 *
 * Uso: node tools/verify.mjs [url]
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { ROOT } from "./load.mjs";

const BASE = process.argv[2] || "http://127.0.0.1:4173/";
const PORT = 9400 + Math.floor(Math.random() * 200);
const CHROME_CANDIDATES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium"
];
const chromePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromePath) {
  console.error("No se encontró Chrome/Edge para verificar.");
  process.exit(1);
}

const shotsDir = path.join(ROOT, ".dev/screens");
fs.mkdirSync(shotsDir, { recursive: true });
const tmpProfile = path.join(ROOT, ".dev/tmp/chrome-profile-" + PORT + "-" + Date.now().toString(36));
fs.mkdirSync(tmpProfile, { recursive: true });

const errors = [];
const warns = [];
const checks = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function chrome(args) {
  return spawn(chromePath, args, { stdio: "ignore" });
}

const proc = chrome([
  "--headless=new",
  "--remote-debugging-port=" + PORT,
  "--user-data-dir=" + tmpProfile,
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-gpu",
  "--disable-extensions",
  "--hide-scrollbars",
  "--mute-audio",
  "--window-size=1440,1100",
  "about:blank"
]);

async function waitDevtools() {
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch("http://127.0.0.1:" + PORT + "/json/version");
      if (r.ok) return await r.json();
    } catch (e) { /* aún no */ }
    await sleep(150);
  }
  throw new Error("DevTools no respondió");
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.handlers = new Map();
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        const hs = this.handlers.get(msg.method) || [];
        hs.forEach((h) => h(msg.params));
      }
    });
  }
  open() {
    return new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => {
        if (this.pending.has(id)) { this.pending.delete(id); reject(new Error("CDP timeout: " + method)); }
      }, 20000);
    });
  }
  on(method, fn) {
    if (!this.handlers.has(method)) this.handlers.set(method, []);
    this.handlers.get(method).push(fn);
  }
}

async function run() {
  const version = await waitDevtools();
  const tabRes = await fetch("http://127.0.0.1:" + PORT + "/json/new?about:blank", { method: "PUT" });
  const tab = await tabRes.json();
  const cdp = new CDP(tab.webSocketDebuggerUrl);
  await cdp.open();

  cdp.on("Runtime.exceptionThrown", (p) => {
    const d = p.exceptionDetails;
    errors.push("Excepción: " + (d.exception && (d.exception.description || d.exception.value) || d.text) + " @" + d.url + ":" + d.lineNumber);
  });
  cdp.on("Runtime.consoleAPICalled", (p) => {
    const txt = (p.args || []).map((a) => a.value != null ? String(a.value) : a.description || a.type).join(" ");
    if (p.type === "error") errors.push("console.error: " + txt);
    else if (p.type === "warning") warns.push("console.warn: " + txt);
  });
  cdp.on("Log.entryAdded", (p) => {
    if (p.entry.level === "error") errors.push("log: " + p.entry.text + " (" + p.entry.url + ")");
  });

  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

  const evalJs = async (expr) => {
    const r = await cdp.send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error("Eval error: " + (r.exceptionDetails.exception && r.exceptionDetails.exception.description));
    return r.result.value;
  };

  const go = async (hash, wait = 900) => {
    await cdp.send("Page.navigate", { url: BASE + (hash || "") });
    await sleep(wait);
  };

  const shot = async (name, full) => {
    const r = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!full });
    const file = path.join(shotsDir, name + ".png");
    fs.writeFileSync(file, Buffer.from(r.data, "base64"));
    return path.relative(ROOT, file);
  };

  const check = (name, ok, detail) => {
    checks.push({ name, ok, detail });
    if (!ok) errors.push("Check falló: " + name + (detail ? " — " + detail : ""));
  };

  /* ---------- 1. título ---------- */
  await go("#");
  const title = await evalJs("document.querySelector('#screen-title').classList.contains('active')");
  check("Pantalla de título activa", title === true);
  const rosterLen = await evalJs("window.JOJO && JOJO.roster.length");
  check("Roster cargado (" + rosterLen + " luchadores)", rosterLen > 79, "roster=" + rosterLen);
  const chapterLen = await evalJs("JOJO.chapters.length");
  check("Episodios cargados (" + chapterLen + ")", chapterLen > 79, "chapters=" + chapterLen);
  const missing = await evalJs("JOJO.roster.filter(c=>!c.abilities.length||!c.passive||!c.lore).length");
  check("Todos los luchadores tienen kit completo", missing === 0, "incompletos=" + missing);
  const noFoot = await evalJs("document.getElementById('progressText') === null && document.getElementById('resetBtn') === null");
  check("El título no muestra progreso ni reinicio", noFoot === true);
  await shot("01-titulo");

  /* ---------- 2. partes ---------- */
  await go("#partes");
  const partCards = await evalJs("document.querySelectorAll('.part-card').length");
  check("7 tarjetas de parte", partCards === 7, "cards=" + partCards);
  await shot("02-partes");

  /* ---------- 3. episodios ---------- */
  await go("#parte3");
  const chapterRows = await evalJs("document.querySelectorAll('.chapter').length");
  check("Lista de episodios de la parte 3", chapterRows > 10, "filas=" + chapterRows);
  await shot("03-episodios");

  /* ---------- 4. archivo ---------- */
  await go("#archivo");
  const cards = await evalJs("document.querySelectorAll('.card').length");
  check("Archivo muestra todo el roster", cards === rosterLen, "cards=" + cards);
  const pixelArt = await evalJs(`(function(){
    const figs = document.querySelectorAll('#rosterGrid .card-fig svg');
    const first = figs[0];
    const jotaro = document.querySelector('#rosterGrid [data-char=\\"jotaro\\"] .card-fig svg');
    const giorno = document.querySelector('#rosterGrid [data-char=\\"giorno\\"] .card-fig svg');
    return {
      figs: figs.length,
      paths: first ? first.querySelectorAll('path').length : 0,
      crisp: first ? first.getAttribute('shape-rendering') : '',
      distintos: !!(jotaro && giorno && jotaro.innerHTML !== giorno.innerHTML)
    };
  })()`);
  check("Los personajes se dibujan en pixel-art nítido",
    pixelArt.figs === cards && pixelArt.paths > 4 && pixelArt.crisp === "crispEdges", JSON.stringify(pixelArt));
  check("Cada personaje tiene un sprite propio", pixelArt.distintos === true, JSON.stringify(pixelArt));
  await shot("04-archivo");
  await evalJs("JOJO.ui.openCharacter('giorno')");
  await sleep(320);
  const modalVisible = await evalJs("!document.getElementById('modal').hidden");
  check("Ficha de personaje abre", modalVisible === true);
  await shot("05-ficha");
  await evalJs("JOJO.ui.closeModal()");

  /* ---------- 5. versus ---------- */
  await go("#versus");
  const picks = await evalJs("document.querySelectorAll('#pickerA .pick').length");
  check("Selector de combate libre completo", picks === rosterLen, "picks=" + picks);
  // buscador de personaje por nombre
  const found = await evalJs(`(function(){
    const inp = document.getElementById('searchA');
    inp.value = 'giorno';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    const n = document.querySelectorAll('#pickerA .pick').length;
    const first = document.querySelector('#pickerA .pick .pk-name');
    return { n: n, first: first ? first.textContent : '' };
  })()`);
  check("El buscador encuentra al personaje", found.n >= 1 && found.n <= 3 && /Giorno/i.test(found.first), JSON.stringify(found));
  await evalJs("document.querySelector('#pickerA .pick').click()");
  await sleep(200);
  const chosen = await evalJs("document.querySelector('#vsChosenA .vc-name').textContent + ' · ' + document.querySelector('#vsChosenA .vc-stand').textContent");
  check("El personaje elegido enseña su nombre y Stand", /Giorno Giovanna · Gold Experience/i.test(chosen), chosen);
  const matchup = await evalJs("document.querySelector('#vsMatchup').textContent");
  check("Cabecera VS con los dos nombres", /Giorno Giovanna/i.test(matchup) && /DIO/i.test(matchup), matchup);
  const abilChips = await evalJs("document.querySelectorAll('#vsChosenA .vc-abils span').length");
  check("El elegido lista sus habilidades", abilChips === 5, "habilidades=" + abilChips);
  await shot("06-versus");

  /* ---------- 5b. perfil y panel de administración ---------- */
  await go("#");
  const blocked = await evalJs("(function(){ JOJO.profiles.logout(); JOJO.ui.show('admin'); return document.querySelector('.screen.active').id; })()");
  check("Sin sesión el panel de administración se cierra", blocked === "screen-title", blocked);
  const adminCards = await evalJs("(function(){ const r = JOJO.profiles.login('Yadiel','Yadiel12'); if(!r.ok) return 'login-fail'; JOJO.adminUI.refreshChip(); JOJO.ui.show('admin'); return document.querySelectorAll('#adminBody .admin-card').length; })()");
  check("Yadiel entra como administrador y ve su panel", adminCards === 4, "cards=" + adminCards);
  const chip = await evalJs("document.getElementById('profileChip').textContent");
  check("El chip de perfil enseña nombre y créditos", chip.indexOf("Yadiel") >= 0 && /(250|∞)/.test(chip), chip);
  const adminInf = await evalJs("(function(){ const g = JOJO.profiles.current(); return g && g.role === 'admin' ? 'admin' : 'no'; })()");
  check("Yadiel es administrador con créditos ilimitados", adminInf === "admin", adminInf);
  const managed = await evalJs("(function(){ const n = 'Prueba' + Date.now(); const r = JOJO.profiles.create({name:n, pass:'prueba1', credits:5}); if(!r.ok) return r.error; JOJO.profiles.setCredits(r.profile.id, 99); const p = JOJO.profiles.all().find(x=>x.name===n); const credits = p.credits; const del = JOJO.profiles.remove(p.id); return credits + '/' + (del.ok ? 'del' : 'nodel') + '/' + JOJO.profiles.all().filter(x=>x.role!=='admin').length; })()");
  check("El admin crea, edita créditos y borra perfiles", managed === "99/del/0", managed);
  await shot("06b-admin");
  await evalJs("JOJO.profiles.logout(); JOJO.adminUI.refreshChip()");

  /* ---------- 5c. sala de juegos en línea ---------- */
  await go("#sala", 1300);
  const authView = await evalJs("!!document.querySelector('.lobby-auth')");
  check("La sala de juegos pide una cuenta", authView === true);
  await sleep(1800);
  const googleId = await evalJs("(function(){ return JOJO.online.state.googleClientId || ''; })()");
  check("La página conoce el client ID de Google", /apps\.googleusercontent\.com$/.test(String(googleId)), googleId);
  const googleSlot = await evalJs("(function(){ return document.querySelectorAll('#googleBtn iframe, #googleBtn div').length; })()");
  check("El botón de Google se dibuja en la entrada", googleSlot > 0, "nodos=" + googleSlot);
  const online = await evalJs(`(async function(){
    const name = 'Verif' + Date.now().toString(36).slice(-5);
    const res = await JOJO.online.register(name, 'prueba1');
    if (!res.ok) return 'error:' + res.error;
    await new Promise(function(r){ setTimeout(r, 900); });
    return JOJO.online.state.account ? JOJO.online.state.account.name : 'sin cuenta';
  })()`);
  check("La cuenta en línea se crea desde la página", /^Verif/.test(String(online)), online);
  await sleep(400);
  const lobbyReady = await evalJs("(function(){ JOJO.ui.show('lobby'); return !!document.querySelector('.lobby-grid') && !!document.querySelector('#lobbyRoomPanel') && !document.querySelector('#lobbyChatList'); })()");
  check("La sala de juegos dibuja las salas y ya no tiene chat", lobbyReady === true);
  const roomCode = await evalJs(`(async function(){
    JOJO.online.createRoom('Sala de prueba');
    await new Promise(function(r){ setTimeout(r, 900); });
    const room = JOJO.online.state.room;
    return room ? room.code : 'sin sala';
  })()`);
  check("Se crea una sala con código de 4 caracteres", /^[A-Z0-9]{4}$/.test(String(roomCode)), roomCode);
  const pickOk = await evalJs("(function(){ const sel = document.querySelector('#roomPick'); if (!sel) return 'sin selector'; sel.value = 'giorno'; sel.dispatchEvent(new Event('change', { bubbles: true })); return 'ok'; })()");
  await sleep(700);
  const picked = await evalJs("(function(){ const r = JOJO.online.state.room; return r && r.picks ? Object.keys(r.picks).length : 0; })()");
  check("El jugador elige su Stand dentro de la sala", pickOk === "ok" && picked >= 1, JSON.stringify({ pickOk, picked }));
  await shot("06c-sala");

  /* ---------- 5d. cuentas en línea y créditos ---------- */
  const adminOnline = await evalJs(`(async function(){
    JOJO.online.logout();
    let r = await JOJO.online.login('Yadiel', 'Yadiel12');
    if (!r.ok) r = await JOJO.online.register('Yadiel', 'Yadiel12');
    if (!r.ok) return 'error:' + r.error;
    return r.account.role;
  })()`);
  check("El administrador entra en línea", adminOnline === "admin", adminOnline);
  const credits = await evalJs(`(async function(){
    const acc = await JOJO.online.loadAccounts();
    if (!acc.ok) return 'error:' + acc.error;
    const other = (acc.accounts || []).filter(function(a){ return a.id !== JOJO.online.state.account.id; })[0];
    if (!other) return 'sin cuentas';
    const res = await JOJO.online.setCredits(other.id, 77);
    return res.ok ? String(res.account.credits) : 'error:' + res.error;
  })()`);
  check("El admin reparte créditos en línea", credits === "77", credits);
  const tokensFlow = await evalJs(`(async function(){
    const n = 'Tok' + Date.now().toString(36).slice(-5);
    const c = await JOJO.online.createAccount({ name: n, pass: 'prueba1', tokens: 7, credits: 0 });
    if (!c.ok) return 'error:' + c.error;
    const before = c.account.tokens;
    const g = await JOJO.online.grantTokens(c.account.id, 1000);
    if (!g.ok) return 'error:' + g.error;
    const infinite = JOJO.online.state.account.infiniteTokens === true;
    return before + '/' + g.account.tokens + '/' + (infinite ? '∞' : 'no');
  })()`);
  check("El admin crea usuarios y reparte tokens sin límite", tokensFlow === "7/1007/∞", tokensFlow);
  await evalJs("(async function(){ await JOJO.online.loadAccounts(); JOJO.lobby.built = false; JOJO.ui.show('lobby'); return true; })()");
  await sleep(600);
  await sleep(500);
  await shot("06d-cuentas");
  await evalJs("JOJO.online.logout();");

  /* ---------- 6. combate real ---------- */
  await go("#combate=jotaro:dio3", 1400);
  const inBattle = await evalJs("document.querySelector('#screen-battle').classList.contains('active')");
  check("El combate arranca", inBattle === true);
  const hp0 = await evalJs("JOJO.battleUI.b ? JOJO.battleUI.b.p.hp : -1");
  check("Estado de combate inicializado", hp0 > 0, "hp=" + hp0);
  const abilBtns = await evalJs("document.querySelectorAll('#actionBar .abil').length");
  const owner = await evalJs("document.getElementById('abilityOwner').textContent + '|' + document.getElementById('abilityStand').textContent");
  check("La barra son solo las 5 habilidades del personaje", abilBtns === 5, "botones=" + abilBtns);
  check("La barra enseña el nombre del personaje", /Jotaro Kujo\|Star Platinum/.test(owner), owner);
  const mu = await evalJs("document.getElementById('muP').textContent + ' vs ' + document.getElementById('muE').textContent");
  check("Nombres enfrentados visibles en combate", /Jotaro Kujo/.test(mu) && /DIO/.test(mu), mu);
  const chatUi = await evalJs("(function(){ const b = document.getElementById('battleChatBtn'); const o = document.getElementById('battleChat'); if (!b || !o) return 'sin chat'; b.click(); const abierto = JOJO.chatUI.isOpen && !o.hidden && !!document.getElementById('relayForm'); JOJO.chatUI.close(); return abierto ? 'ok' : 'no abre'; })()");
  check("El chat en vivo se abre dentro del combate", chatUi === "ok", chatUi);
  await shot("07-combate", true);

  // juega hasta 6 turnos
  for (let i = 0; i < 8; i++) {
    const res = await evalJs("(function(){ if(!JOJO.battleUI.b || JOJO.battleUI.finished) return 'over'; if(JOJO.battleUI.b.pendingSide()!=='p') return 'wait'; const acts=JOJO.battleUI.b.playerActions(); const a=acts.find(x=>x.usable)||acts[0]; JOJO.battleUI.playerAct(a? a.index : -1); return 'act'; })()");
    if (res === "over") break;
    await sleep(1500);
  }
  const state = await evalJs("JOJO.battleUI.b ? {round: JOJO.battleUI.b.round, hp: JOJO.battleUI.b.p.hp, ehp: JOJO.battleUI.b.e.hp, over: JOJO.battleUI.b.over} : null");
  check("El combate avanza (asaltos > 1)", state && state.round > 1, JSON.stringify(state));
  check("Hay daño en el combate", state && (state.hp < 275 || state.ehp < 200), JSON.stringify(state));
  await shot("08-combate-turnos", true);

  /* ---------- 7. diálogo de historia ---------- */
  await go("#episodio=p1e1", 700);
  const dlgVisible = await evalJs("!document.getElementById('dialogue').hidden");
  check("Diálogo de episodio visible", dlgVisible === true);
  await shot("09-dialogo");

  // avanzar todo el diálogo y comprobar que arranca el combate del episodio
  const lines = await evalJs("JOJO.chapterById['p1e1'].dial.length");
  for (let i = 0; i < lines; i++) {
    await evalJs("document.getElementById('dlgNext').click()");
    await sleep(220);
  }
  await sleep(700);
  const storyBattle = await evalJs("document.querySelector('#screen-battle').classList.contains('active') && JOJO.battleUI.b.e.ch.id === 'dio1'");
  check("El episodio arranca su combate", storyBattle === true);

  /* ---------- 7b. resultado tras ganar/perder en UI ---------- */
  await go("#combate=jotaro:towerofgray", 900);
  let resultSeen = false;
  for (let i = 0; i < 45 && !resultSeen; i++) {
    const step = await evalJs("(function(){const B=JOJO.battleUI; if(!B.b) return 'nobattle'; if(B.finished) return 'done'; if(B.b.over) return 'over'; if(B.b.pendingSide()==='p'){const a=B.b.playerActions().find(x=>x.usable); B.playerAct(a? a.index : -1); return 'act';} return 'wait';})()");
    if (step === "done") resultSeen = true;
    await sleep(650);
  }
  await sleep(700);
  const resultActive = await evalJs("document.querySelector('#screen-result').classList.contains('active')");
  check("Pantalla de resultado aparece al terminar", resultActive === true);
  await shot("11-resultado");

  /* ---------- 7c. persistencia del progreso ---------- */
  await go("#");
  await evalJs("JOJO.save.clear('p1e1'); JOJO.ui.updateSaveChip(); 'ok'");
  await cdp.send("Page.navigate", { url: BASE + "#" });
  await sleep(900);
  const savedChip = await evalJs("document.getElementById('saveChip').textContent");
  const savedContinue = await evalJs("document.getElementById('continueHint').textContent");
  check("El progreso persiste tras recargar", /(^|\/)1\/\d+/.test(savedChip), savedChip);
  check("Continuar apunta al siguiente episodio", /Ep\.|Parte/.test(savedContinue), savedContinue);
  await evalJs("JOJO.save.reset()");

  /* ---------- 8. batalla completa automática (rapidez) ---------- */
  await go("#combate=giorno:diavolo", 900);
  const auto = await evalJs(`(function(){
    const B = JOJO.battleUI;
    let guard = 0;
    while (B.b && !B.b.over && guard++ < 400) {
      const side = B.b.pendingSide();
      if (!side) break;
      const idx = B.b.aiChoose();
      const res = B.b.act(side, idx);
      if (res.error) return "error:" + res.error;
    }
    return B.b ? ("winner:" + B.b.winner + ":rounds:" + B.b.round) : "nobattle";
  })()`);
  check("Batalla completa termina sin errores", /^winner:(p|e)/.test(auto), auto);
  await shot("10-combate-final");

  /* ---------- fin ---------- */
  await cdp.send("Page.navigate", { url: BASE });
  await sleep(400);

  cdp.ws.close();
  proc.kill();

  const okCount = checks.filter((c) => c.ok).length;
  console.log("══════════════════════════════════════════════");
  console.log(" VERIFICACIÓN EN NAVEGADOR");
  console.log("══════════════════════════════════════════════");
  console.log(" Navegador: " + path.basename(chromePath));
  for (const c of checks) console.log("  " + (c.ok ? "✅" : "❌") + " " + c.name + (c.detail && !c.ok ? " — " + c.detail : ""));
  console.log(" Capturas: " + path.relative(ROOT, shotsDir) + " (" + fs.readdirSync(shotsDir).length + " archivos)");
  console.log(" Errores JS: " + errors.length + " · Avisos: " + warns.length);
  if (errors.length) { console.log("\n── ERRORES ──"); errors.slice(0, 20).forEach((e) => console.log("  " + e)); }
  if (warns.length) { console.log("\n── AVISOS ──"); warns.slice(0, 10).forEach((e) => console.log("  " + e)); }

  const report = { at: new Date().toISOString(), base: BASE, checks, errors, warns, shots: fs.readdirSync(shotsDir) };
  fs.writeFileSync(path.join(ROOT, ".dev/docs/browser-report.json"), JSON.stringify(report, null, 2));
  process.exit(errors.length ? 1 : 0);
}

process.on("exit", () => { try { proc.kill(); } catch (e) {} });

run().catch((e) => {
  console.error("Fallo la verificación:", e.message);
  try { proc.kill(); } catch (_) {}
  process.exit(1);
});
