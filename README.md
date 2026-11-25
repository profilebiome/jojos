# JOJO — STAND BATTLE: Stardust Legacy

Juego de combate por turnos basado en **JoJo's Bizarre Adventure**, con **79 luchadores**
(Partes I a VI) y **65 episodios** de modo historia que recorren el anime parte por parte,
enemigo por enemigo, hasta el final de *Stone Ocean*.

| Parte | Luchadores | Episodios |
|---|---|---|
| I — Phantom Blood | 9 | 7 |
| II — Battle Tendency | 8 | 8 |
| III — Stardust Crusaders | 17 | 14 |
| IV — Diamond is Unbreakable | 12 | 12 |
| V — Golden Wind | 16 | 12 |
| VI — Stone Ocean | 17 | 12 |
| **Total** | **79** | **65** |

- **Todos los Stands son jugables** con sus 4 habilidades propias (**316 habilidades**, 579 efectos).
- **Modo historia**: diálogos, jefes por episodio y progreso guardado (Partes I–VI).
- **Combate libre**: buscador de personaje por nombre o Stand, ficha del elegido con sus
  habilidades y enfrentamiento cara a cara (4 dificultades).
- **Archivo de Stands**: fichas con stats hexagonales, pasivas, habilidades y lore.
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
`http://127.0.0.1:4173/dist/`.

### Enlaces directos (rutas hash)

| URL | Pantalla |
|---|---|
| `/#partes` | Selección de parte |
| `/#parte3` | Episodios de la Parte III |
| `/#archivo` | Archivo de Stands |
| `/#versus` | Combate libre |
| `/#episodio=p3e13` | Inicia el episodio 13 de la Parte III |
| `/#combate=jotaro:dio3` | Combate libre directo |

### Controles

- **Ratón**: todo el juego.
- **1–4**: usar habilidad. **5**: concentrarse (recupera energía). **Esc**: huir / cerrar ficha.
- **Espacio / Enter**: avanzar diálogo.

---

## Sistema de combate

- Turnos por **velocidad** (con variación). Cada luchador tiene PV, energía y 4 habilidades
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
src/data/roster.part1..6.js  79 luchadores con stats, pasivas y habilidades
src/data/story.js          6 partes, 65 episodios, diálogos y boosts narrativos
src/engine/battle.js       motor de combate (sin DOM: testeable en Node)
src/audio.js               SFX sintetizados con WebAudio
src/ui/screens.js          navegación, archivo, versus, diálogos, ficha
src/ui/battle-ui.js        presentación y animación del combate
src/main.js                arranque, rutas hash, fondo ゴゴゴ
serve.mjs                  servidor estático local
tools/load.mjs             carga el juego en un contexto Node (vm)
tools/audit.mjs            auditoría de datos + 12.000 combates simulados
tools/compile.mjs          compila el bundle autónomo dist/index.html
tools/verify.mjs           verificación real en Chrome (CDP) + capturas
```

---

## Auditoría y verificación

```bash
npm run audit     # valida datos/referencias y simula la historia y la matriz completa
npm run build     # compila el bundle
npm run verify    # abre Chrome headless, recorre pantallas, juega turnos y captura
npm run release   # audit + build + verify
```

`tools/audit.mjs` comprueba:

- ids duplicados, campos obligatorios, rangos de stats y de habilidades;
- tipos de efecto, estados, especiales, stats de buff y mods pasivos desconocidos;
- existencia de héroes, enemigos e interlocutores en el guion;
- **90 simulaciones IA vs IA por episodio** (detecta episodios imposibles o triviales);
- **matriz completa luchador vs luchador** (6.162 combates) para detectar Stands inviables.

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
- Todo el arte es CSS/SVG generado: cero recursos externos, funciona offline.

Proyecto fan sin ánimo de lucro. *JoJo's Bizarre Adventure* es obra de Hirohiko Araki.
