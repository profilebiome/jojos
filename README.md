# JOJO — STAND BATTLE: Stardust Legacy

Juego de combate por turnos basado en **JoJo's Bizarre Adventure**, con **111 luchadores**
(Partes I a VI) y **120 episodios** de modo historia que recorren el anime parte por parte,
enemigo por enemigo, hasta el final de *Stone Ocean*, más una Parte VII apócrifa de duelos
que nunca ocurrieron. Incluye **sala de juegos en línea** (cuentas, chat en vivo, salas y
duelos por turnos) y un **sistema visual pixel-art**: cada luchador tiene su propio sprite
con la gorra de Jotaro, el tupé de Josuke, los rizos de Giorno o los moños de Jolyne, más
efectos de partículas por familia de poder.

| Parte | Luchadores | Episodios |
|---|---|---|
| I — Phantom Blood | 11 | 9 |
| II — Battle Tendency | 11 | 12 |
| III — Stardust Crusaders | 27 | 24 |
| IV — Diamond is Unbreakable | 19 | 19 |
| V — Golden Wind | 21 | 17 |
| VI — Stone Ocean | 22 | 17 |
| VII — Crónicas Apócrifas | (crossover) | 22 |
| **Total** | **111** | **120** |

- **Todos los Stands son jugables** con **5 habilidades**: las 4 propias del roster más una quinta
  generada según su arquetipo (cuerpo a cuerpo, hamon, sangre, jefe, guardia, mente o a distancia).
- **Modo historia**: diálogos, jefes por episodio y progreso guardado (Partes I–VII).
- **Combate libre**: buscador de personaje por nombre o Stand, ficha del elegido con sus
  habilidades y enfrentamiento cara a cara (4 dificultades).
- **Archivo de Stands**: fichas con stats hexagonales, pasivas, habilidades y lore.
- **Sala de juegos en línea**: cuenta en el servidor (nombre y contraseña **o Google**),
  chat en vivo, presencia, salas privadas con código de 4 letras y duelos por turnos
  entre dos jugadores.
- **Créditos y tokens en el servidor**: el administrador (Yadiel) crea cuentas y reparte
  créditos y **tokens sin límite**; cada duelo cuesta 1 token y el jugador ve su saldo
  actualizarse en vivo.
- **Perfiles y créditos**: cada jugador entra con su nombre y contraseña en este navegador,
  gana créditos al ganar combates y ve su saldo en la cabecera.
- **Panel de administración** (solo **Yadiel**): crear perfiles y cuentas en línea, editar
  nombres, créditos, tokens y contraseñas, y cambiar su propio nombre y contraseña desde
  *Mi perfil*.
- Sin dependencias, sin imágenes externas: HTML + CSS + JavaScript puro.

---

## Cómo jugar

```bash
npm start                 # servidor local en http://127.0.0.1:4173/
# o directamente:
node serve.mjs 4173
```

Abre **http://127.0.0.1:4173/** en el navegador.

También existe un **bundle autónomo** de un solo archivo:

```bash
npm run build             # genera dist/index.html (CSS + JS embebidos)
```

Ese archivo se puede abrir con doble clic (`file://`) o servirse desde
`http://127.0.0.1:4173/dist/`. El bundle es de un solo jugador: la sala en línea
necesita el servidor (`npm start`) para las cuentas y el socket.

### Enlaces directos (rutas hash)

| URL | Pantalla |
|---|---|
| `/#partes` | Selección de parte |
| `/#parte3` | Episodios de la Parte III |
| `/#archivo` | Archivo de Stands |
| `/#versus` | Combate libre |
| `/#sala` | Sala de juegos en línea |
| `/#episodio=p3e13` | Inicia el episodio 13 de la Parte III |
| `/#combate=jotaro:dio3` | Combate libre directo |

### Controles

- **Ratón**: todo el juego.
- **1–5**: usar habilidad. **F**: concentrarse (recupera energía). **Esc**: huir / cerrar ficha.
- **Espacio / Enter**: avanzar diálogo.

---

## Sistema visual

- **Sprites pixel-art** (`src/ui/portrait.js`): cada luchador se dibuja en una rejilla de
48×60 píxeles con su peinado, ropa, color de ojos y accesorios del anime (la gorra y la
cadena de Jotaro, el tupé de Josuke, los tres rizos y la mariquita de Giorno, los moños de
Jolyne, la cinta con corazones de DIO, la armadura de Kars, el pelo-cepillo de Polnareff…).
El SVG agrupa los píxeles por color y usa `shape-rendering: crispEdges`, así que se ve
nítido en cualquier tamaño y sin imágenes externas.
- **Efectos de poder** (`src/fx/engine.js`): canvas 2D con física real (gravedad, arrastre,
turbulencia, giro) y **una receta por familia**: ráfaga, perforante, disparo, Hamon, sangre,
hielo, fuego, rayo, alma, gravedad, tiempo, guardia, curación, mente, mejora, castigo e
impacto. Llevan anillos de choque, destellos de pantalla, glifos kanji y sacudida de cámara.
- **Poses**: ataque (embestida), golpe (retroceso), casteo (elevación), guardia y KO, con
el espejo del lado enemigo resuelto por variable CSS.
- La familia de efectos se deduce de la habilidad: elemento, estados que aplica, si es
múltiple, perforante, de apoyo o un especial (parón de tiempo, borrado, drenaje…).

---

## Sistema de combate

- Turnos por **velocidad** (con variación). Cada luchador tiene PV, energía y 5 habilidades
  con coste y enfriamiento. La barra de acción muestra **solo las habilidades del personaje
  en combate** (con su nombre y el de su Stand); concentrarse y analizar van aparte.
- **Estados**: aturdido, congelado, sangrado, veneno, quemadura, ciego, debilitado,
  regeneración, reflejo, esquiva, alma robada.
- **Especiales icónicos**: parada de tiempo (*The World*, *Star Platinum*), borrado de
  tiempo (*King Crimson*), reinicio (*Bites the Dust*), devolver a cero
  (*Gold Experience Requiem*), invulnerabilidad del vacío (*Cream*), resurrección
  (*Kars*, *Made in Heaven*), drenaje de energía (*Whitesnake*, *Osiris*).
- **Pasivas** declarativas: crítico, daño, evasión, regeneración, robo de vida,
  contraataque, reflejo, acumulación de stats, inmunidades, doble golpe…
- **IA** con puntuación de efectos (remates, curas, buffs/debuffs sin repetir,
  escudos, especiales) y 4 niveles de dificultad.

Las habilidades se declaran como datos (`src/data/roster.*.js`), el motor las interpreta
(`src/engine/battle.js`), y la UI solo anima los eventos que devuelve el motor.

---

## Estructura

```
index.html                 shell de la aplicación (pantallas)
styles/main.css            estética manga (semitono, tipografía, paneles)
src/core.js                RNG, guardado, registro de roster, vocabulario de efectos
src/data/roster.part1..6.js  79 luchadores clásicos con stats, pasivas y habilidades
src/data/roster.extra.js     21 luchadores añadidos a las Partes I–VI
src/data/roster.powers.js     11 luchadores con kits de fuego, veneno, gravedad y disparo
src/data/story.js          7 partes, episodios, diálogos y boosts narrativos
src/data/story.powers.js   ampliación de la historia (Partes II–VII)
src/fx/engine.js           motor de efectos: partículas, rayos, ondas y cámara
src/ui/portrait.js         sprites pixel-art por personaje (peinado, ropa, accesorios)
src/engine/battle.js       motor de combate (sin DOM: testeable en Node)
src/audio.js               SFX sintetizados con WebAudio
src/admin.js               perfiles locales, créditos, sesión y panel de administración
src/net.js                 cuentas en línea (clave y Google), socket, chat y créditos
src/ui/screens.js          navegación, archivo, versus, diálogos, ficha
src/ui/lobby.js            sala de juegos: chat, salas y duelo por turnos
src/ui/battle-ui.js        presentación y animación del combate
src/main.js                arranque, rutas hash, fondo ゴゴゴ
serve.mjs                  servidor estático + API de cuentas + WebSocket de salas
                           (incluye la verificación RS256 de los ID tokens de Google)
tools/load.mjs             carga el juego en un contexto Node (vm)
tools/audit.mjs            auditoría de datos + 23.000 combates simulados
tools/compile.mjs          compila el bundle autónomo dist/index.html
tools/verify.mjs           verificación real en Chrome (CDP) + capturas
tools/test-online.mjs      prueba de humo del chat y del duelo en línea
tools/probe.mjs            evalúa JS en la página cargada (depuración)
```

---

## Sala de juegos en línea

El servidor (`serve.mjs`) no usa dependencias: implementa la API de cuentas con
`node:http` y el protocolo WebSocket a mano sobre el mismo puerto.

| Ruta | Qué hace |
|---|---|
| `POST /api/register` | Crea la cuenta y devuelve un token de sesión |
| `POST /api/login` | Abre sesión con nombre y contraseña |
| `POST /api/google` | Entra (o crea la cuenta) con un ID token de Google |
| `GET /api/config` | Client ID público de Google para el botón de la página |
| `GET /api/me` | Datos de la cuenta del token |
| `POST /api/logout` | Cierra la sesión |
| `GET /api/accounts` | Lista todas las cuentas (**solo administrador**) |
| `POST /api/credits` | Pone los créditos de una cuenta (**solo administrador**) |
| `POST /api/admin/accounts` | Crea una cuenta con tokens y créditos (**solo administrador**) |
| `POST /api/admin/tokens` | Suma o resta tokens sin límite práctico (**solo administrador**) |
| `POST /api/earn` | Suma los créditos de un combate (con techo del servidor) |
| `WS /ws?token=…` | Chat en vivo, presencia, salas y duelos |

- Las contraseñas se guardan con **scrypt** y sal por cuenta en `data/accounts.json`
  (ignorado por git). `Yadiel` se crea como administrador.
- **Chat global** para todos los conectados y **chat privado** dentro de cada sala.
- **Salas** con código de 4 letras: el anfitrión elige Stand, el invitado el suyo y el
  anfitrión lanza el duelo. El anfitrión arbitra la partida con el mismo motor del juego
  y transmite el estado turno por turno, así que ambos ven exactamente el mismo combate.
- Al entrar con una cuenta en línea también se crea el perfil local del mismo nombre, de
  modo que los créditos y el panel de administración siguen funcionando.
- **Créditos y tokens en el servidor**: el administrador los reparte desde *Sala de juegos →
  Usuarios en línea y tokens* o desde *Admin*, y el jugador los ve actualizarse en la
  cabecera sin recargar. Cada duelo cuesta **1 token** a cada jugador; Yadiel tiene tokens
  infinitos y puede crear cuentas y dar +1, +5, +25, +1.000 o los que quiera.
- Para jugar con otras personas en la misma red: `HOST=0.0.0.0 node serve.mjs 4173`
  (el servidor imprime el enlace de tu red al arrancar).

```bash
npm run test:online       # chat + duelo completo entre dos cuentas de prueba
```

### Entrar con Google

El botón de Google usa **Google Identity Services** y el flujo de *ID token*: la página
recibe un JWT firmado por Google y el servidor comprueba la firma RS256 con las claves
públicas de Google (`https://www.googleapis.com/oauth2/v3/certs`), además de `iss`, `aud`,
`exp` y el correo verificado. **No hace falta el client secret**: ese dato solo se usaría
en un intercambio de código OAuth desde el servidor, y nunca debe subirse al repositorio.

Client ID usado (público, en `serve.mjs` y servido por `/api/config`):

```
1078350440915-0pq25qgl4bdnimaeshqrpardma7qtpqk.apps.googleusercontent.com
```

Para que el botón funcione hay que autorizar los orígenes en
**Google Cloud Console → APIs y servicios → Credenciales → tu cliente OAuth**:

1. *Orígenes de JavaScript autorizados*: `http://localhost:4173` y, si vas a jugar en
   red, `http://192.168.1.47:4173` (tu IP local, la que imprime el servidor).
2. *URIs de redirección autorizados*: no hacen falta con `ux_mode: "popup"`.
3. Si cambias de client ID, defínelo con `GOOGLE_CLIENT_ID=… node serve.mjs` en lugar de
   tocar el código.

La primera vez que alguien entra con Google se crea su cuenta automáticamente (y aparece
en la lista de créditos del administrador).

Si el navegador muestra **Error 400: origin_mismatch**, es Google avisando de que la
dirección desde la que abres el juego no está autorizada. El origen debe coincidir
exactamente: `http://localhost:4173` y `http://127.0.0.1:4173` son orígenes distintos y hay
que registrar el que uses. La propagación tarda entre 5 y 30 minutos, y el juego te indica
en el formulario qué origen falta cuando Google devuelve el error.

---

## Chat: dos modos que conviven

El juego trae **dos transportes de chat** y elige solo:

| Modo | Cuándo se usa | Qué permite |
|---|---|---|
| **Servidor propio** (`serve.mjs`) | cuando hay backend (tu PC o un hosting Node) | cuentas, créditos, tokens, salas con código, chat global y de sala, duelos en vivo |
| **Relay público** (`src/net/relay.js`) | cuando la web es estática (GitHub Pages) | chat en vivo sin instalar nada: canal general + canales por código de sala, con lista de conectados |

El relay es MQTT 3.1.1 escrito a mano sobre un WebSocket, apuntando al broker público
y gratuito `broker.hivemq.com` (con `broker.emqx.io` y `test.mosquitto.org` como
respaldo). **No requiere cuenta, ni clave, ni servidor**: funciona en la web publicada
tal cual. Los mensajes de cada canal viajan por el tema
`jojosprofilebio/v1/<canal>`; el canal `general` es la plaza y cualquier código de
sala abre un canal privado improvisado.

> Es un broker público: no hay contraseñas ni datos privados, y cualquiera que conozca
> el nombre del canal podría leerlo. Para un chat con cuentas y salas reales, usa el
> servidor propio (abajo).

### Desplegar el servidor del chat (gratis, 5 minutos)

El repo ya trae todo listo para desplegarlo sin tocar código:

- **Render** → `render.yaml` (Blueprints, plan gratuito, con disco para `data/`)
- **Railway** → `railway.json`
- **Docker / VPS** → `Dockerfile` (`docker build -t jojos . && docker run -p 8080:8080 -v jojos-data:/data jojos`)

Pasos con Render:

1. Entra en [render.com](https://render.com) con GitHub → **New → Blueprint** → elige el repo.
2. Espera a que termine; te dará una URL tipo `https://jojos-chat.onrender.com`.
3. Abre el juego publicado (o local) → *Sala de juegos* → en **Conectar servidor** pega esa URL.
4. Ya tienes chat con cuentas, créditos, tokens y **salas de duelo** desde cualquier sitio.
5. Opcional: en Render → *Settings → Custom Domain* añade `chat.profilebio.me` y crea el
   `CNAME` en tu DNS.

Variables útiles del servidor: `PORT`, `HOST` (`0.0.0.0` para red local), `DATA_DIR`
(carpeta de `accounts.json`) y `GOOGLE_CLIENT_ID`.

```bash
npm run test:relay   # prueba el chat sin servidor contra el broker público
```

## Despliegue y actualizaciones

Repositorio: **https://github.com/profilebiome/jojos**
Sitio del juego: **https://jojos.profilebio.me**

### Publicar

El repo trae un workflow (`.github/workflows/deploy.yml`) que en cada push a `main`
**audita, compila y publica** el juego en GitHub Pages. Para activarlo una sola vez:

1. *Settings → Pages → Source*: **GitHub Actions**.
2. *Settings → Pages → Custom domain*: `jojos.profilebio.me` (el repo ya lleva `CNAME`).
3. En el DNS del dominio, apunta `jojos` a GitHub Pages (`A` a las IPs de Pages o
   `CNAME` a `profilebiome.github.io`).

Si prefieres tu propio servidor, basta con servir `index.html`, `styles/`, `src/`, `dist/`,
`version.json` y ejecutar `npm run build` en cada despliegue (o `node serve.mjs`).

### La pantalla de «hay una actualización»

`src/ui/updater.js` compara la huella del juego cargado con la publicada y, si cambia,
muestra una pantalla con **Actualizar ahora** / **Seguir con esta versión**.

- Comprueba al volver a la pestaña, al recuperar el foco y cada 45 s.
- Fuentes de la huella, en este orden:
  1. `GET /api/version` → el servidor Node calcula un hash de `index.html`, `styles/` y `src/`
     (cambia con cualquier edición, incluso un `git pull`, sin recompilar).
  2. `GET /version.json` → lo escribe `npm run build` en la raíz; es la señal para hosting
     estático (Pages, Netlify, Cloudflare…).
  3. `ETag` / `Last-Modified` del propio documento: red de seguridad para cualquier hosting.
- Así, editas en GitHub → el workflow reconstruye y publica → las pestañas abiertas ofrecen
  recargar con la versión nueva en menos de un minuto.

### Google en producción

Añade también el dominio real a *Orígenes de JavaScript autorizados* del cliente OAuth:

```
https://jojos.profilebio.me
```

## Auditoría y verificación

```bash
npm run audit     # valida datos/referencias y simula la historia y la matriz completa
npm run build     # compila el bundle
npm run verify    # abre Chrome headless, recorre pantallas, juega turnos y captura
npm run test:online  # chat y duelo en línea con dos cuentas de prueba
npm run release   # audit + build + verify
```

`tools/audit.mjs` comprueba:

- ids duplicados, campos obligatorios, rangos de stats y de habilidades;
- tipos de efecto, estados, especiales, stats de buff y mods pasivos desconocidos;
- existencia de héroes, enemigos e interlocutores en el guion;
- **90 simulaciones IA vs IA por episodio** (detecta episodios imposibles o triviales);
- **matriz completa luchador vs luchador** (12.210 combates) para detectar Stands inviables.

`tools/verify.mjs` recorre el juego real en Chrome: título, partes, episodios, archivo,
ficha, combate libre, perfil, panel de administración, **sala de juegos en línea**
(registro, chat, creación de sala y elección de Stand), combate por turnos y resultado.

El reporte se escribe en `.dev/docs/audit-report.md` y el de navegador en
`.dev/docs/browser-report.json`. Las capturas quedan en `.dev/screens/`.

Estado actual: **0 errores** de auditoría y **0 errores JS** en navegador.

---

## Notas de diseño

- Los episodios usan al héroe canónico del anime. Los jefes finales de cada parte reciben
  un `heroBoost` narrativo para que el combate sea exigente pero ganable (la IA de la
  auditoría sirve de referencia; un jugador humano lo supera con más holgura).
- Partes I y II no tienen Stands: usan **Hamon** y vampiros con el mismo motor, y el Hamon
  hace daño extra contra enemigos con el tag `vampiro`.
- El progreso se guarda en `localStorage` (`jojo.standBattle.save.v1`).
- La cuenta en línea vive en el servidor (`data/accounts.json`); el perfil local del mismo
  nombre se crea al entrar para que créditos y administración sigan disponibles.
- Todo el arte es CSS/SVG generado: cero recursos externos, funciona offline.

Proyecto fan sin ánimo de lucro. *JoJo's Bizarre Adventure* es obra de Hirohiko Araki.
