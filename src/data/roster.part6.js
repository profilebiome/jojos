/* =========================================================
   PARTE VI — STONE OCEAN (2011)
   La prisión Green Dolphin Street y el fin del universo.
   ========================================================= */
JOJO.register([
  {
    id: "jolyne", name: "Jolyne Cujoh", stand: "Stone Free", part: 6, side: "hero",
    role: "Hilos", color: "#19cfc4", kanji: "糸", gradient: ["#0c6360", "#05181a"],
    cry: "¡ORA ORA ORA!",
    lore: "Hija de Jotaro, encarcelada por un crimen que no cometió. Stone Free deshace su cuerpo en hilos: puede atar, cortar y escuchar todo lo que tiembla.",
    tags: ["hilos", "protagonista"],
    stats: { pw: "A", spd: "A", rng: "B", per: "A", prc: "A", pot: "A" },
    hp: 175, atk: 26, def: 16, spd: 22, sp: 124,
    passive: { name: "Hilos de Stone Free", desc: "Sus ataques pueden atrapar; +15% crítico.", mods: { crit: 0.15, statusChance: 0.2 } },
    abilities: [
      { id: "ora6", name: "ORA ORA ORA", cost: 11, cd: 0, desc: "4 golpes de 11 y 25% de sangrado.", quote: "¡ORA ORA ORA!",
        effects: [{ type: "damage", power: 11, hits: 4 }, { type: "status", id: "bleed", turns: 2, chance: 0.25 }] },
      { id: "string", name: "Hilos de piedra", cost: 15, cd: 1, desc: "Atrapa: 26 de daño y 70% de aturdir.", quote: "¡Te tengo!",
        effects: [{ type: "damage", power: 26 }, { type: "status", id: "stun", turns: 1, chance: 0.7 }] },
      { id: "web", name: "Red de hilos", cost: 17, cd: 2, desc: "Barrera de 50 PV y -25% velocidad rival.", quote: "¡No te muevas!",
        effects: [{ type: "shield", value: 50, turns: 2 }, { type: "debuff", stat: "spd", pct: 0.25, turns: 2 }] },
      { id: "stonefree", name: "Stone Free · Hilo final", cost: 36, cd: 3, desc: "5 golpes de 13 que ignoran defensa.", quote: "¡¡STONE FREE!!",
        effects: [{ type: "damage", power: 13, hits: 5, ignoreDef: true }] }
    ]
  },
  {
    id: "ermes", name: "Ermes Costello", stand: "Kiss", part: 6, side: "hero",
    role: "Calcomanías", color: "#f7c948", kanji: "貼", gradient: ["#7a5b12", "#171005"],
    cry: "¡KISS!",
    lore: "Compañera de celda de Jolyne. Kiss son pegatinas que duplican objetos: un golpe se convierte en dos, una herida en dos heridas.",
    tags: ["duplicación"],
    stats: { pw: "A", spd: "B", rng: "E", per: "B", prc: "B", pot: "B" },
    hp: 168, atk: 25, def: 16, spd: 20, sp: 120,
    passive: { name: "Duplicación", desc: "Todos sus ataques tienen un 25% de golpear dos veces.", mods: { doubleHit: 0.25 } },
    abilities: [
      { id: "sticker", name: "Pegatina", cost: 7, cd: 0, desc: "24 de daño y -20% defensa.", quote: "¡Kiss!",
        effects: [{ type: "damage", power: 24 }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }] },
      { id: "double", name: "Duplicar", cost: 16, cd: 1, desc: "3 golpes de 12 duplicados.", quote: "¡Dos por uno!",
        effects: [{ type: "damage", power: 12, hits: 3 }] },
      { id: "healsticker", name: "Pegatina curativa", cost: 15, cd: 2, desc: "Cura 40 PV y limpia estados.", quote: "Esto te va a doler… pero te cura.",
        effects: [{ type: "heal", value: 40 }, { type: "cleanse" }] },
      { id: "kissult", name: "Kiss · Doble impacto", cost: 34, cd: 3, desc: "4 golpes de 16 y -25% ataque rival.", quote: "¡¡KISS!!",
        effects: [{ type: "damage", power: 16, hits: 4 }, { type: "debuff", stat: "atk", pct: 0.25, turns: 3 }] }
    ]
  },
  {
    id: "anasui", name: "Narciso Anasui", stand: "Diver Down", part: 6, side: "hero",
    role: "Inmersión", color: "#e6167f", kanji: "潜", gradient: ["#6d0c3c", "#17030a"],
    cry: "¡DIVER DOWN!",
    lore: "El preso obsesionado con Jolyne. Diver Down se sumerge en la materia y la reescribe desde dentro: puede romper un cuerpo desde sus huesos.",
    tags: ["perforante", "cerca"],
    stats: { pw: "A", spd: "B", rng: "C", per: "B", prc: "A", pot: "B" },
    hp: 172, atk: 27, def: 16, spd: 21, sp: 120,
    passive: { name: "Inmersión", desc: "+15% daño; sus golpes ignoran el 20% de la defensa.", mods: { dmg: 0.15 } },
    abilities: [
      { id: "dive", name: "Inmersión", cost: 7, cd: 0, desc: "26 de daño perforante.", quote: "¡Diver Down!",
        effects: [{ type: "damage", power: 26, ignoreDef: true }] },
      { id: "rewrite", name: "Reescribir el cuerpo", cost: 17, cd: 1, desc: "32 de daño y -30% defensa rival.", quote: "Tu cuerpo es mi terreno.",
        effects: [{ type: "damage", power: 32 }, { type: "debuff", stat: "def", pct: 0.3, turns: 3 }] },
      { id: "guard", name: "Guardia de Diver", cost: 14, cd: 2, desc: "Barrera de 45 PV y reflejo 30% 2T.", quote: "No te acerques a ella.",
        effects: [{ type: "shield", value: 45, turns: 2 }, { type: "status", id: "reflect", turns: 2, value: 0.3 }] },
      { id: "diverult", name: "Diver Down · Núcleo", cost: 36, cd: 3, desc: "62 de daño que ignora defensa y escudo.", quote: "¡¡DIVER DOWN!!",
        effects: [{ type: "damage", power: 62, ignoreDef: true, ignoreShield: true }] }
    ]
  },
  {
    id: "weather", name: "Weather Report", stand: "Weather Report", part: 6, side: "hero",
    role: "Clima", color: "#6be3ff", kanji: "天", gradient: ["#1a4b5c", "#05141a"],
    cry: "¡WEATHER REPORT!",
    lore: "Amnésico y silencioso, con un Stand que controla el clima. Cuando recuerda su pasado, su Heavy Weather puede destruir la humanidad.",
    tags: ["clima", "poder"],
    stats: { pw: "A", spd: "B", rng: "A", per: "A", prc: "B", pot: "A" },
    hp: 170, atk: 25, def: 16, spd: 19, sp: 128,
    passive: { name: "Control del clima", desc: "+10% daño y recupera 6 de energía por turno.", mods: { dmg: 0.1, spRegen: 6 } },
    abilities: [
      { id: "bolt", name: "Rayo", cost: 8, cd: 0, desc: "26 de daño y 40% de quemar.", quote: "El clima me obedece.",
        effects: [{ type: "damage", power: 26 }, { type: "status", id: "burn", turns: 2, chance: 0.4 }] },
      { id: "rain", name: "Lluvia ácida", cost: 17, cd: 1, desc: "3 golpes de 12 y -25% defensa.", quote: "Que llueva.",
        effects: [{ type: "damage", power: 12, hits: 3 }, { type: "debuff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "fog", name: "Niebla", cost: 14, cd: 2, desc: "Ciega 2 turnos y +25% esquiva.", quote: "No verás nada.",
        effects: [{ type: "status", id: "blind", turns: 2, chance: 1 }, { type: "status", id: "dodgeUp", turns: 2, value: 0.25 }] },
      { id: "heavy", name: "Heavy Weather", cost: 40, cd: 4, desc: "Arcoíris letal: 72 de daño y -35% defensa.", quote: "¡¡HEAVY WEATHER!!",
        effects: [{ type: "damage", power: 72 }, { type: "debuff", stat: "def", pct: 0.35, turns: 3 }] }
    ]
  },
  {
    id: "ff", name: "F. F.", stand: "Foo Fighters", part: 6, side: "hero",
    role: "Plankton", color: "#7bbf3f", kanji: "菌", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡FOO FIGHTERS!",
    lore: "Un Stand creado del plancton de Green Dolphin Street. Consiguió un cuerpo y una conciencia propia, y eligió proteger a sus amigos.",
    tags: ["plankton", "regeneración"],
    stats: { pw: "B", spd: "B", rng: "C", per: "A", prc: "C", pot: "B" },
    hp: 166, atk: 23, def: 15, spd: 19, sp: 122,
    passive: { name: "Cuerpo de plancton", desc: "Regenera 10 PV por turno e ignora veneno.", mods: { regen: 10, immune: ["poison"] } },
    abilities: [
      { id: "plankton", name: "Disparo de plancton", cost: 6, cd: 0, desc: "23 de daño.", quote: "¡Foo Fighters!",
        effects: [{ type: "damage", power: 23 }] },
      { id: "absorbff", name: "Absorber agua", cost: 14, cd: 1, desc: "Cura 35 PV y +25% defensa.", quote: "Solo necesito agua.",
        effects: [{ type: "heal", value: 35 }, { type: "buff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "gun", name: "Pistola de plancton", cost: 18, cd: 2, desc: "4 balas de 11 y sangrado.", quote: "¡Apunten!",
        effects: [{ type: "damage", power: 11, hits: 4 }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "ffult", name: "Foo Fighters · Marea", cost: 32, cd: 3, desc: "54 de daño y cura 25 PV.", quote: "¡¡FOO FIGHTERS!!",
        effects: [{ type: "damage", power: 54 }, { type: "heal", value: 25 }] }
    ]
  },
  {
    id: "emporio", name: "Emporio Alnin", stand: "Burning Down the House", part: 6, side: "hero",
    role: "Fantasma", color: "#c9c0b2", kanji: "幽", gradient: ["#4b463c", "#0c0b09"],
    cry: "¡Burning Down the House!",
    lore: "Un niño nacido en prisión que puede entrar en habitaciones fantasma. Su Stand no pelea, pero guarda objetos y secretos que salvan vidas.",
    tags: ["fantasma", "soporte"],
    stats: { pw: "E", spd: "B", rng: "C", per: "A", prc: "A", pot: "A" },
    hp: 145, atk: 17, def: 13, spd: 18, sp: 128,
    passive: { name: "Habitación fantasma", desc: "20% de esquiva y +15 de energía por turno.", mods: { dodge: 0.2, spRegen: 15 } },
    abilities: [
      { id: "ghostgun", name: "Pistola fantasma", cost: 8, cd: 0, desc: "16 de daño y -25% precisión rival.", quote: "¡No es un juguete!",
        effects: [{ type: "damage", power: 16 }, { type: "status", id: "blind", turns: 2, chance: 0.5 }] },
      { id: "room", name: "Habitación de fantasmas", cost: 14, cd: 1, desc: "+50% esquiva por 2 turnos.", quote: "Aquí no pueden entrar.",
        effects: [{ type: "status", id: "dodgeUp", turns: 2, value: 0.5 }] },
      { id: "wire", name: "Alambre de piano", cost: 16, cd: 2, desc: "22 de daño y 60% de aturdir.", quote: "¡Trampa lista!",
        effects: [{ type: "damage", power: 22 }, { type: "status", id: "stun", turns: 1, chance: 0.6 }] },
      { id: "burn", name: "Burning Down the House", cost: 30, cd: 3, desc: "44 de daño y +30% crítico 2 turnos.", quote: "¡Encontré la manera!",
        effects: [{ type: "damage", power: 44 }, { type: "buff", stat: "crit", pct: 0.3, turns: 2 }] }
    ]
  },
  {
    id: "pucci", name: "Enrico Pucci", stand: "Whitesnake", part: 6, side: "foe",
    role: "Sacerdote", color: "#c9c0b2", kanji: "白", gradient: ["#4b463c", "#0c0b09"],
    cry: "¡WHITESNAKE!",
    lore: "El sacerdote que siguió el plan de DIO para alcanzar el cielo. Whitesnake roba los discos del alma: memoria y Stand, uno por uno.",
    tags: ["alma", "jefe"],
    stats: { pw: "B", spd: "B", rng: "C", per: "A", prc: "A", pot: "∞" },
    hp: 192, atk: 26, def: 18, spd: 21, sp: 130,
    passive: { name: "Plan para el cielo", desc: "Recupera 8 de energía por turno; sus efectos duran más.", mods: { spRegen: 8, statusPlus: 1 } },
    abilities: [
      { id: "snake", name: "Whitesnake", cost: 8, cd: 0, desc: "26 de daño y roba 15 de energía.", quote: "¡Whitesnake!",
        effects: [{ type: "damage", power: 26 }, { type: "special", id: "drainSp", value: 15 }] },
      { id: "disc", name: "Robar el disco", cost: 20, cd: 2, desc: "Roba un disco: 30 de daño y -40% ataque rival.", quote: "Tu memoria es mía.",
        effects: [{ type: "damage", power: 30 }, { type: "debuff", stat: "atk", pct: 0.4, turns: 3 }] },
      { id: "illusion", name: "Ilusión", cost: 14, cd: 1, desc: "Ciega 2T y +30% esquiva.", quote: "¿Realidad o sueño?",
        effects: [{ type: "status", id: "blind", turns: 2, chance: 0.9 }, { type: "status", id: "dodgeUp", turns: 2, value: 0.3 }] },
      { id: "cmoon", name: "C-Moon", cost: 38, cd: 3, desc: "Invierte la gravedad: 62 de daño y aturde.", quote: "¡¡C-MOON!!",
        effects: [{ type: "damage", power: 62 }, { type: "status", id: "stun", turns: 1, chance: 0.6 }] }
    ]
  },
  {
    id: "puccimih", name: "Pucci · Made in Heaven", stand: "Made in Heaven", part: 6, side: "foe",
    role: "Jefe final", color: "#f7c948", kanji: "天", gradient: ["#7a5b12", "#171005"],
    cry: "¡MADE IN HEAVEN! ¡EL CIELO ES MÍO!",
    lore: "La evolución final de Whitesnake. Made in Heaven acelera el tiempo hasta que el universo se reinicia: el destino se convierte en algo que se puede reescribir.",
    tags: ["tiempo", "jefe", "final"],
    stats: { pw: "∞", spd: "∞", rng: "A", per: "A", prc: "A", pot: "∞" },
    hp: 182, atk: 26, def: 20, spd: 24, sp: 140,
    passive: { name: "Aceleración temporal", desc: "Gana +10% de velocidad cada turno y regenera 12 PV.", mods: { stackSpd: 0.05, regen: 6 } },
    abilities: [
      { id: "mihslap", name: "Golpe acelerado", cost: 10, cd: 0, desc: "3 golpes de 14 con velocidad anormal.", quote: "¡El tiempo es mío!",
        effects: [{ type: "damage", power: 14, hits: 3 }] },
      { id: "accel", name: "Acelerar", cost: 18, cd: 1, desc: "+45% velocidad y +25% crítico por 3 turnos.", quote: "¡Más rápido! ¡Más rápido!",
        effects: [{ type: "buff", stat: "spd", pct: 0.45, turns: 3 }, { type: "buff", stat: "crit", pct: 0.25, turns: 3 }] },
      { id: "timestop2", name: "Tiempo acelerado", cost: 30, cd: 2, desc: "Turno extra + 30 de daño.", quote: "¡El universo se reinicia!",
        effects: [{ type: "special", id: "timeStop", turns: 1 }, { type: "damage", power: 24 }] },
      { id: "heaven", name: "Made in Heaven", cost: 46, cd: 4, desc: "90 de daño que ignora defensa; el tiempo se acelera.", quote: "¡¡MADE IN HEAVEN!!",
        effects: [{ type: "damage", power: 64, ignoreDef: true }, { type: "buff", stat: "spd", pct: 0.25, turns: 2 }] }
    ]
  },
  {
    id: "gwess", name: "Gwess", stand: "Goo Goo Dolls", part: 6, side: "foe",
    role: "Encogimiento", color: "#7b3fb8", kanji: "縮", gradient: ["#3a2352", "#0b0713"],
    cry: "¡GOO GOO DOLLS!",
    lore: "La primera compañera de celda de Jolyne. Goo Goo Dolls encoge a las personas y las mete dentro de ratones disecados.",
    tags: ["encogimiento", "psicológico"],
    stats: { pw: "C", spd: "B", rng: "D", per: "B", prc: "C", pot: "C" },
    hp: 160, atk: 19, def: 13, spd: 19, sp: 116,
    passive: { name: "Sádica", desc: "Sus debuffs duran +1 turno y hace +10% daño a rivales debilitados.", mods: { statusPlus: 1, dmg: 0.1 } },
    abilities: [
      { id: "shrink2", name: "Encoger", cost: 6, cd: 0, desc: "18 de daño y -30% ataque.", quote: "¡Ahora eres mi mascota!",
        effects: [{ type: "damage", power: 18 }, { type: "debuff", stat: "atk", pct: 0.3, turns: 3 }] },
      { id: "mouse", name: "Ratón disecado", cost: 14, cd: 1, desc: "22 de daño y 55% de aturdir.", quote: "¡Entra ahí!",
        effects: [{ type: "damage", power: 22 }, { type: "status", id: "stun", turns: 1, chance: 0.55 }] },
      { id: "taunt", name: "Humillación", cost: 12, cd: 2, desc: "-35% defensa y roba 15 de energía.", quote: "¡Mírate, tan pequeño!",
        effects: [{ type: "debuff", stat: "def", pct: 0.35, turns: 3 }, { type: "special", id: "drainSp", value: 15 }] },
      { id: "doll", name: "Goo Goo Dolls", cost: 28, cd: 3, desc: "42 de daño y -40% ataque rival.", quote: "¡¡GOO GOO DOLLS!!",
        effects: [{ type: "damage", power: 42 }, { type: "debuff", stat: "atk", pct: 0.4, turns: 3 }] }
    ]
  },
  {
    id: "lang", name: "Lang Rangler", stand: "Jumpin' Jack Flash", part: 6, side: "foe",
    role: "Gravedad cero", color: "#6be3ff", kanji: "無", gradient: ["#1a4b5c", "#05141a"],
    cry: "¡JUMPIN' JACK FLASH!",
    lore: "Un asesino que puede anular la gravedad. En su zona de gravedad cero, los objetos flotan y el oxígeno se convierte en veneno.",
    tags: ["gravedad", "veneno"],
    stats: { pw: "C", spd: "A", rng: "C", per: "B", prc: "B", pot: "C" },
    hp: 168, atk: 22, def: 14, spd: 22, sp: 120,
    passive: { name: "Gravedad cero", desc: "18% de esquiva; sus venenos duran más.", mods: { dodge: 0.18, statusPlus: 1 } },
    abilities: [
      { id: "zero", name: "Gravedad cero", cost: 7, cd: 0, desc: "20 de daño y -30% velocidad.", quote: "¡Flota!",
        effects: [{ type: "damage", power: 20 }, { type: "debuff", stat: "spd", pct: 0.3, turns: 3 }] },
      { id: "float", name: "Flotar", cost: 13, cd: 1, desc: "+55% esquiva 1 turno y +20 energía.", quote: "¡No puedo caer!",
        effects: [{ type: "status", id: "dodgeUp", turns: 1, value: 0.55 }, { type: "sp", value: 20 }] },
      { id: "vacuum", name: "Vacío", cost: 18, cd: 2, desc: "Veneno 3T y -25% ataque.", quote: "Sin oxígeno no hay lucha.",
        effects: [{ type: "status", id: "poison", turns: 3, chance: 0.9 }, { type: "debuff", stat: "atk", pct: 0.25, turns: 3 }] },
      { id: "jjf", name: "Jumpin' Jack Flash", cost: 30, cd: 3, desc: "46 de daño y aturde 1 turno.", quote: "¡¡JUMPIN' JACK FLASH!!",
        effects: [{ type: "damage", power: 46 }, { type: "status", id: "stun", turns: 1, chance: 0.7 }] }
    ]
  },
  {
    id: "westwood", name: "Viviano Westwood", stand: "Planet Waves", part: 6, side: "foe",
    role: "Meteoritos", color: "#c71f2d", kanji: "隕", gradient: ["#6d1018", "#170305"],
    cry: "¡PLANET WAVES!",
    lore: "Un guardia que descubrió su Stand y decidió que la humanidad debía ser destruida. Planet Waves llama meteoritos desde el espacio.",
    tags: ["meteoro", "tanque"],
    stats: { pw: "A", spd: "C", rng: "A", per: "B", prc: "C", pot: "C" },
    hp: 186, atk: 26, def: 18, spd: 15, sp: 118,
    passive: { name: "Piel de meteoro", desc: "Recibe 12% menos daño; sus ataques múltiples son brutales.", mods: { dmgTaken: -0.12, dmg: 0.1 } },
    abilities: [
      { id: "rock", name: "Meteorito", cost: 7, cd: 0, desc: "26 de daño y 30% de quemar.", quote: "¡Del cielo!",
        effects: [{ type: "damage", power: 26 }, { type: "status", id: "burn", turns: 2, chance: 0.3 }] },
      { id: "rain", name: "Lluvia de meteoritos", cost: 18, cd: 1, desc: "4 impactos de 10.", quote: "¡Que caiga el cielo!",
        effects: [{ type: "damage", power: 10, hits: 4 }] },
      { id: "crater", name: "Cráter", cost: 17, cd: 2, desc: "32 de daño y -30% velocidad.", quote: "¡El suelo se rompe!",
        effects: [{ type: "damage", power: 32 }, { type: "debuff", stat: "spd", pct: 0.3, turns: 2 }] },
      { id: "planet", name: "Planet Waves · Extinción", cost: 34, cd: 3, desc: "6 meteoritos de 10 que ignoran defensa.", quote: "¡¡PLANET WAVES!!",
        effects: [{ type: "damage", power: 10, hits: 6, ignoreDef: true }] }
    ]
  },
  {
    id: "kenzou", name: "Kenzou", stand: "Dragon's Dream", part: 6, side: "foe",
    role: "Feng shui", color: "#f7c948", kanji: "龍", gradient: ["#7a5b12", "#171005"],
    cry: "¡DRAGON'S DREAM!",
    lore: "Un anciano asesino que cree en el feng shui absoluto. Dragon's Dream le dice dónde está la 'buena suerte' y dónde la muerte segura.",
    tags: ["feng shui", "precision"],
    stats: { pw: "C", spd: "C", rng: "B", per: "A", prc: "A", pot: "C" },
    hp: 158, atk: 21, def: 15, spd: 15, sp: 126,
    passive: { name: "Buena suerte", desc: "22% de esquivar; +15% crítico.", mods: { dodge: 0.22, crit: 0.15 } },
    abilities: [
      { id: "point", name: "Punto de muerte", cost: 6, cd: 0, desc: "20 de daño perforante.", quote: "¡Ahí!",
        effects: [{ type: "damage", power: 20, ignoreDef: true }] },
      { id: "fengshui", name: "Feng shui", cost: 14, cd: 1, desc: "+30% crítico y -25% defensa rival.", quote: "El dragón me lo dijo.",
        effects: [{ type: "buff", stat: "crit", pct: 0.3, turns: 3 }, { type: "debuff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "water", name: "Agua maldita", cost: 15, cd: 2, desc: "Previene la curación: -35% ataque y veneno 2T.", quote: "El agua te juzgará.",
        effects: [{ type: "debuff", stat: "atk", pct: 0.35, turns: 3 }, { type: "status", id: "poison", turns: 2, chance: 0.7 }] },
      { id: "dragon", name: "Dragon's Dream", cost: 30, cd: 3, desc: "50 de daño y +30% esquiva por 2 turnos.", quote: "¡¡DRAGON'S DREAM!!",
        effects: [{ type: "damage", power: 50 }, { type: "status", id: "dodgeUp", turns: 2, value: 0.3 }] }
    ]
  },
  {
    id: "ungalo", name: "Ungalo", stand: "Bohemian Rhapsody", part: 6, side: "foe",
    role: "Ficción viva", color: "#7b3fb8", kanji: "絵", gradient: ["#3a2352", "#0b0713"],
    cry: "¡BOHEMIAN RHAPSODY!",
    lore: "El hijo de DIO que odia el mundo. Bohemian Rhapsody hace que los personajes de ficción cobren vida y ataquen a los humanos.",
    tags: ["ficción", "caos"],
    stats: { pw: "B", spd: "B", rng: "A", per: "B", prc: "A", pot: "∞" },
    hp: 160, atk: 24, def: 14, spd: 19, sp: 126,
    passive: { name: "Personajes vivos", desc: "Cada turno gana +7% ataque; sus estados son impredecibles.", mods: { stackAtk: 0.07 } },
    abilities: [
      { id: "fairy", name: "Hada de los cuentos", cost: 7, cd: 0, desc: "22 de daño y -20% precisión.", quote: "¡Despierten, personajes!",
        effects: [{ type: "damage", power: 22 }, { type: "status", id: "blind", turns: 1, chance: 0.4 }] },
      { id: "story", name: "Historia viva", cost: 17, cd: 1, desc: "3 golpes de 12 y -25% defensa.", quote: "Tu cuento termina mal.",
        effects: [{ type: "damage", power: 12, hits: 3 }, { type: "debuff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "revive", name: "Reescribir el final", cost: 18, cd: 2, desc: "Se cura 30 PV y limpia estados.", quote: "¡Mi historia no termina aquí!",
        effects: [{ type: "heal", value: 30 }, { type: "cleanse" }] },
      { id: "bohemian", name: "Bohemian Rhapsody", cost: 36, cd: 3, desc: "58 de daño y 70% de aturdir.", quote: "¡¡BOHEMIAN RHAPSODY!!",
        effects: [{ type: "damage", power: 58 }, { type: "status", id: "stun", turns: 1, chance: 0.7 }] }
    ]
  },
  {
    id: "rikiel", name: "Rikiel", stand: "Sky High", part: 6, side: "foe",
    role: "Bastones", color: "#7bbf3f", kanji: "棒", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡SKY HIGH!",
    lore: "Otro hijo de DIO, inseguro y enfermizo. Sky High usa bastones que se comen la energía del enemigo: un Stand que mata lentamente y sin ruido.",
    tags: ["energía", "drenaje"],
    stats: { pw: "C", spd: "B", rng: "A", per: "B", prc: "A", pot: "B" },
    hp: 156, atk: 22, def: 14, spd: 20, sp: 122,
    passive: { name: "Hambre de energía", desc: "Absorbe 8 PV por golpe conectado.", mods: { lifesteal: 0.08 } },
    abilities: [
      { id: "rod", name: "Bastón", cost: 6, cd: 0, desc: "20 de daño y roba 12 de energía.", quote: "¡Sky High!",
        effects: [{ type: "damage", power: 20 }, { type: "special", id: "drainSp", value: 12 }] },
      { id: "swarmrod", name: "Enjambre de bastones", cost: 17, cd: 1, desc: "4 golpes de 9.", quote: "¡No puedo parar!",
        effects: [{ type: "damage", power: 9, hits: 4 }] },
      { id: "drainrod", name: "Drenar", cost: 16, cd: 2, desc: "26 de daño y absorbe 22 PV.", quote: "Tu energía me hace bien.",
        effects: [{ type: "damage", power: 26 }, { type: "heal", value: 22 }] },
      { id: "skyult", name: "Sky High · Cielo", cost: 32, cd: 3, desc: "50 de daño y -40% energía rival.", quote: "¡¡SKY HIGH!!",
        effects: [{ type: "damage", power: 50 }, { type: "special", id: "drainSp", value: 40 }] }
    ]
  },
  {
    id: "versus", name: "Versus", stand: "Under World", part: 6, side: "foe",
    role: "Memoria", color: "#8f887e", kanji: "記", gradient: ["#4b4a45", "#0c0c0b"],
    cry: "¡UNDER WORLD!",
    lore: "El último hijo de DIO. Under World extrae recuerdos del suelo y los convierte en desastres reales: cada memoria es una tragedia que se repite.",
    tags: ["memoria", "desastre"],
    stats: { pw: "B", spd: "B", rng: "A", per: "A", prc: "B", pot: "A" },
    hp: 158, atk: 24, def: 15, spd: 18, sp: 126,
    passive: { name: "Memorias del suelo", desc: "Recupera 7 de energía y 6 PV por turno.", mods: { spRegen: 7, regen: 4 } },
    abilities: [
      { id: "memory", name: "Extraer memoria", cost: 7, cd: 0, desc: "22 de daño y roba 12 de energía.", quote: "Esta memoria te matará.",
        effects: [{ type: "damage", power: 22 }, { type: "special", id: "drainSp", value: 12 }] },
      { id: "disaster", name: "Desastre", cost: 18, cd: 1, desc: "3 golpes de 12 y 55% de aturdir.", quote: "¡Ocurrió otra vez!",
        effects: [{ type: "damage", power: 12, hits: 3 }, { type: "status", id: "stun", turns: 1, chance: 0.55 }] },
      { id: "rewindm", name: "Reescribir la memoria", cost: 16, cd: 2, desc: "Cura 30 PV y +25% defensa.", quote: "Puedo cambiar el pasado.",
        effects: [{ type: "heal", value: 30 }, { type: "buff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "underworld", name: "Under World", cost: 34, cd: 3, desc: "54 de daño y veneno 3T.", quote: "¡¡UNDER WORLD!!",
        effects: [{ type: "damage", power: 54 }, { type: "status", id: "poison", turns: 3, chance: 0.9 }] }
    ]
  },
  {
    id: "johngalli", name: "Johngalli A.", stand: "Manhattan Transfer", part: 6, side: "foe",
    role: "Francotirador", color: "#3f7bd6", kanji: "狙", gradient: ["#1f3f7d", "#080d1c"],
    cry: "¡MANHATTAN TRANSFER!",
    lore: "Un asesino ciego que sirve a DIO. Manhattan Transfer lee las corrientes de aire para dirigir balas imposibles, incluso a través de la prisión.",
    tags: ["rango", "asesino"],
    stats: { pw: "A", spd: "C", rng: "A", per: "B", prc: "A", pot: "C" },
    hp: 164, atk: 25, def: 14, spd: 17, sp: 118,
    passive: { name: "Corriente de aire", desc: "+15% crítico y sus disparos ignoran la defensa.", mods: { crit: 0.15 } },
    abilities: [
      { id: "bullet", name: "Bala dirigida", cost: 6, cd: 0, desc: "24 de daño.", quote: "El aire te delata.",
        effects: [{ type: "damage", power: 24 }] },
      { id: "ricochet3", name: "Rebote de aire", cost: 16, cd: 1, desc: "3 balas de 11 que ignoran defensa.", quote: "¡No hay rincón seguro!",
        effects: [{ type: "damage", power: 11, hits: 3, ignoreDef: true }] },
      { id: "scope", name: "Apuntar", cost: 13, cd: 2, desc: "+35% crítico y -25% velocidad rival.", quote: "Te tengo en la mira.",
        effects: [{ type: "buff", stat: "crit", pct: 0.35, turns: 2 }, { type: "debuff", stat: "spd", pct: 0.25, turns: 2 }] },
      { id: "snipe6", name: "Manhattan Transfer", cost: 32, cd: 3, desc: "5 balas de 10.", quote: "¡¡MANHATTAN TRANSFER!!",
        effects: [{ type: "damage", power: 10, hits: 5 }] }
    ]
  },
  {
    id: "sportsmaxx", name: "Sports Maxx", stand: "Limp Bizkit", part: 6, side: "foe",
    role: "Zombis", color: "#7bbf3f", kanji: "屍", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡LIMP BIZKIT!",
    lore: "El traficante que mata por diversión. Limp Bizkit trae de vuelta a los muertos como zombis invisibles que obedecen su voluntad.",
    tags: ["zombi", "resurrección"],
    stats: { pw: "B", spd: "C", rng: "C", per: "A", prc: "C", pot: "B" },
    hp: 170, atk: 24, def: 16, spd: 15, sp: 118,
    passive: { name: "Ejército invisible", desc: "Revive una vez con el 25% de PV; inmune al veneno.", mods: { revive: 0.25, immune: ["poison"] } },
    abilities: [
      { id: "zombie", name: "Zombi invisible", cost: 7, cd: 0, desc: "23 de daño y -15% precisión.", quote: "¡Levántate!",
        effects: [{ type: "damage", power: 23 }, { type: "status", id: "blind", turns: 1, chance: 0.4 }] },
      { id: "bite2", name: "Mordida zombi", cost: 15, cd: 1, desc: "26 de daño y sangrado 3T.", quote: "¡Te comerán vivo!",
        effects: [{ type: "damage", power: 26 }, { type: "status", id: "bleed", turns: 3, chance: 0.8 }] },
      { id: "pack", name: "Manada", cost: 18, cd: 2, desc: "4 golpes de 10 y -20% defensa.", quote: "No están solos.",
        effects: [{ type: "damage", power: 10, hits: 4 }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }] },
      { id: "limpult", name: "Limp Bizkit", cost: 34, cd: 3, desc: "52 de daño y absorbe 25 PV.", quote: "¡¡LIMP BIZKIT!!",
        effects: [{ type: "damage", power: 52 }, { type: "heal", value: 25 }] }
    ]
  }
]);
