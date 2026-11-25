/* =========================================================
   PARTE III — STARDUST CRUSADERS (1988-89)
   El viaje de 50 días: todos los Stands enemigos, uno a uno.
   ========================================================= */
JOJO.register([
  {
    id: "jotaro", name: "Jotaro Kujo", stand: "Star Platinum", part: 3, side: "hero",
    role: "Cuerpo a cuerpo", color: "#3f7bd6", kanji: "星", gradient: ["#1f3f7d", "#080d1c"],
    cry: "¡ORA ORA ORA ORA!",
    lore: "Un estudiante de 17 años encerrado en una celda por un Stand que no comprendía. Frío, directo y brutalmente preciso: el pilar de los Stardust Crusaders.",
    tags: ["cerca", "protagonista"],
    stats: { pw: "A", spd: "A", rng: "E", per: "A", prc: "A", pot: "A" },
    hp: 175, atk: 27, def: 18, spd: 23, sp: 120,
    passive: { name: "Precisión de Star Platinum", desc: "+18% crítico y +10% daño: nunca falla a corta distancia.", mods: { crit: 0.18, dmg: 0.1 } },
    abilities: [
      { id: "ora", name: "ORA ORA ORA", cost: 12, cd: 0, desc: "Ráfaga demoledora: 5 golpes de 10.", quote: "¡ORA ORA ORA ORA!",
        effects: [{ type: "damage", power: 10, hits: 5 }] },
      { id: "starfinger", name: "Star Finger", cost: 15, cd: 1, desc: "Dedo extendido: 36 de daño perforante.", quote: "¡Star Finger!",
        effects: [{ type: "damage", power: 36, ignoreDef: true }] },
      { id: "yare", name: "Yare yare daze", cost: 16, cd: 2, desc: "Calma absoluta: limpia estados, +25% crítico y +20 energía.", quote: "Yare yare daze…",
        effects: [{ type: "cleanse" }, { type: "buff", stat: "crit", pct: 0.25, turns: 3 }, { type: "sp", value: 20 }] },
      { id: "world", name: "Star Platinum: The World", cost: 40, cd: 4, desc: "Detiene el tiempo 1 turno y ataca con 50 de daño.", quote: "¡Star Platinum: The World!",
        effects: [{ type: "special", id: "timeStop", turns: 1 }, { type: "damage", power: 50 }] }
    ]
  },
  {
    id: "avdol", name: "Muhammad Avdol", stand: "Magician's Red", part: 3, side: "hero",
    role: "Fuego", color: "#e6167f", kanji: "炎", gradient: ["#6d0c3c", "#17030a"],
    cry: "¡CROSSFIRE HURRICANE!",
    lore: "Egipto, cartomancia y fuego. Avdol es el guía espiritual del grupo: prudente, sabio y capaz de convertir el aire en una tormenta de llamas.",
    tags: ["fuego", "soporte"],
    stats: { pw: "A", spd: "C", rng: "B", per: "B", prc: "B", pot: "B" },
    hp: 160, atk: 24, def: 15, spd: 16, sp: 118,
    passive: { name: "Cartomancia", desc: "+15% de probabilidad de aplicar quemadura.", mods: { statusChance: 0.3 } },
    abilities: [
      { id: "crossfire", name: "Crossfire Hurricane", cost: 10, cd: 0, desc: "Ankh de fuego: 26 de daño y quema.", quote: "¡Crossfire Hurricane!",
        effects: [{ type: "damage", power: 26 }, { type: "status", id: "burn", turns: 2, chance: 0.6 }] },
      { id: "bind", name: "Red Bind", cost: 14, cd: 1, desc: "Ataduras de fuego: 18 de daño y congelar (parálisis) 1T.", quote: "¡Red Bind!",
        effects: [{ type: "damage", power: 18 }, { type: "status", id: "freeze", turns: 1, chance: 0.6 }] },
      { id: "lifedetector", name: "Life Detector", cost: 12, cd: 2, desc: "Detecta el alma rival: +30% precisión y +15 energía.", quote: "Siento tu presencia.",
        effects: [{ type: "buff", stat: "crit", pct: 0.3, turns: 3 }, { type: "sp", value: 15 }] },
      { id: "hurricane", name: "Crossfire Hurricane Special", cost: 34, cd: 3, desc: "Explosión solar: 3 impactos de 21 y quemadura 3T.", quote: "¡¡CROSSFIRE HURRICANE SPECIAL!!",
        effects: [{ type: "damage", power: 21, hits: 3 }, { type: "status", id: "burn", turns: 3, chance: 0.9 }] }
    ]
  },
  {
    id: "kakyoin", name: "Noriaki Kakyoin", stand: "Hierophant Green", part: 3, side: "hero",
    role: "Alcance medio", color: "#7bbf3f", kanji: "緑", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡EMERALD SPLASH!",
    lore: "El estudiante que atacó a Jotaro bajo el control de DIO y luego se volvió su amigo más leal. Su Stand es veneno, hilos y esmeraldas.",
    tags: ["rango", "estratega"],
    stats: { pw: "C", spd: "B", rng: "A", per: "B", prc: "A", pot: "A" },
    hp: 152, atk: 22, def: 14, spd: 18, sp: 122,
    passive: { name: "Hilos de Hierophant", desc: "+12% daño y sus ataques ignoran un 20% de la defensa.", mods: { dmg: 0.12 } },
    abilities: [
      { id: "splash", name: "Emerald Splash", cost: 8, cd: 0, desc: "Lluvia de esmeraldas: 3 golpes de 10.", quote: "¡EMERALD SPLASH!",
        effects: [{ type: "damage", power: 10, hits: 3 }] },
      { id: "coil", name: "Hierophant's Coil", cost: 14, cd: 1, desc: "Atrapa al rival: 20 de daño y -30% velocidad.", quote: "No te muevas.",
        effects: [{ type: "damage", power: 20 }, { type: "debuff", stat: "spd", pct: 0.3, turns: 3 }] },
      { id: "barrier", name: "Barrera de esmeraldas", cost: 16, cd: 2, desc: "Barrera de 45 PV y limpia estados.", quote: "Mi Stand es mi escudo.",
        effects: [{ type: "shield", value: 45, turns: 2 }, { type: "cleanse" }] },
      { id: "20m", name: "20 Metros Emerald Splash", cost: 34, cd: 3, desc: "Toda su energía en un ataque: 6 golpes de 12 y aturde.", quote: "¡A 20 metros de distancia!",
        effects: [{ type: "damage", power: 12, hits: 6 }, { type: "status", id: "stun", turns: 1, chance: 0.5 }] }
    ]
  },
  {
    id: "polnareff", name: "Jean Pierre Polnareff", stand: "Silver Chariot", part: 3, side: "hero",
    role: "Esgrima", color: "#c9c0b2", kanji: "剣", gradient: ["#4b463c", "#0c0b09"],
    cry: "¡SILVER CHARIOT!",
    lore: "Francés, maestro del acero y buscador de la verdad. Pelea con una armadura viviente que corta el aire a velocidad de rayo.",
    tags: ["espada", "velocidad"],
    stats: { pw: "B", spd: "A", rng: "C", per: "B", prc: "A", pot: "B" },
    hp: 158, atk: 25, def: 14, spd: 22, sp: 116,
    passive: { name: "Espadachín", desc: "+12% daño y 10% de contraatacar cuando recibe un golpe.", mods: { dmg: 0.12, counter: 0.1 } },
    abilities: [
      { id: "rapier", name: "Estocada de plata", cost: 7, cd: 0, desc: "2 estocadas de 13.", quote: "¡En garde!",
        effects: [{ type: "damage", power: 13, hits: 2 }] },
      { id: "armor", name: "Armadura desprendida", cost: 15, cd: 1, desc: "Suelta la armadura: +45% ataque, -25% defensa.", quote: "¡La velocidad es mi armadura!",
        effects: [{ type: "buff", stat: "atk", pct: 0.45, turns: 3 }, { type: "debuff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "thousand", name: "Mil Cortes", cost: 22, cd: 2, desc: "6 cortes de 9 y sangrado.", quote: "¡Demasiado lento!",
        effects: [{ type: "damage", power: 9, hits: 6 }, { type: "status", id: "bleed", turns: 3, chance: 0.7 }] },
      { id: "silverult", name: "Silver Chariot · Rayo", cost: 34, cd: 3, desc: "Destello de acero: 60 de daño perforante.", quote: "¡Mi espada es un rayo!",
        effects: [{ type: "damage", power: 60, ignoreDef: true }] }
    ]
  },
  {
    id: "iggy", name: "Iggy", stand: "The Fool", part: 3, side: "hero",
    role: "Arena", color: "#c9a227", kanji: "砂", gradient: ["#5c4a10", "#121007"],
    cry: "¡GRRRR!",
    lore: "Un perro callejero de Nueva York con un Stand de arena. Orgulloso e independiente, se convirtió en el héroe inesperado de la batalla contra Vanilla Ice.",
    tags: ["arena", "animal"],
    stats: { pw: "B", spd: "A", rng: "C", per: "C", prc: "B", pot: "B" },
    hp: 170, atk: 25, def: 13, spd: 21, sp: 112,
    passive: { name: "Instinto salvaje", desc: "+15% de esquivar ataques.", mods: { dodge: 0.15 } },
    abilities: [
      { id: "sandclaw", name: "Garra de arena", cost: 6, cd: 0, desc: "24 de daño y -20% precisión.", quote: "¡Grrr!",
        effects: [{ type: "damage", power: 24 }, { type: "status", id: "blind", turns: 1, chance: 0.5 }] },
      { id: "sandstorm", name: "Tormenta de arena", cost: 15, cd: 1, desc: "3 golpes de 11 y +30% esquiva 2 turnos.", quote: "¡Grruuuff!",
        effects: [{ type: "damage", power: 11, hits: 3 }, { type: "status", id: "dodgeUp", turns: 2, value: 0.3 }] },
      { id: "beast", name: "The Fool · Bestia", cost: 20, cd: 2, desc: "38 de daño y +25% ataque.", quote: "¡GRRRAAAH!",
        effects: [{ type: "damage", power: 38 }, { type: "buff", stat: "atk", pct: 0.25, turns: 3 }] },
      { id: "glider", name: "Alas de arena", cost: 32, cd: 3, desc: "Ataque aéreo: 52 de daño perforante y esquiva total 1 turno.", quote: "¡El perro vuela!",
        effects: [{ type: "damage", power: 52, ignoreDef: true }, { type: "status", id: "dodgeUp", turns: 1, value: 0.9 }] }
    ]
  },
  {
    id: "dio3", name: "DIO", stand: "The World", part: 3, side: "foe",
    role: "Jefe final", color: "#f7c948", kanji: "世", gradient: ["#7a5b12", "#170f03"],
    cry: "¡ZA WARUDO! ¡MUDA MUDA MUDA!",
    lore: "Cien años bajo el océano no hicieron más que alimentar su ambición. Con The World detiene el tiempo y golpea sin que nadie pueda defenderse.",
    tags: ["vampiro", "jefe", "final"],
    stats: { pw: "A", spd: "A", rng: "C", per: "A", prc: "A", pot: "A" },
    hp: 190, atk: 26, def: 19, spd: 25, sp: 130,
    passive: { name: "El mundo de DIO", desc: "Regenera 10 PV por turno y empieza con 25 de energía extra.", mods: { regen: 10, spStart: 25 } },
    abilities: [
      { id: "muda", name: "MUDA MUDA MUDA", cost: 12, cd: 0, desc: "Ráfaga de The World: 5 golpes de 11.", quote: "¡MUDA MUDA MUDA!",
        effects: [{ type: "damage", power: 11, hits: 5 }] },
      { id: "knives", name: "Lluvia de cuchillos", cost: 16, cd: 1, desc: "6 cuchillos de 8 y sangrado.", quote: "¡Demasiado lento!",
        effects: [{ type: "damage", power: 8, hits: 6 }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "zawarudo", name: "ZA WARUDO", cost: 34, cd: 3, desc: "Detiene el tiempo: turno extra y 35 de daño garantizado.", quote: "¡ZA WARUDO! ¡Toki wo tomare!",
        effects: [{ type: "special", id: "timeStop", turns: 1 }, { type: "damage", power: 28 }] },
      { id: "roadroller", name: "ROAD ROLLER DA!", cost: 44, cd: 4, desc: "Aplasta con una apisonadora: 85 de daño.", quote: "¡¡ROAD ROLLER DA!!",
        effects: [{ type: "damage", power: 72 }, { type: "debuff", stat: "def", pct: 0.3, turns: 2 }] }
    ]
  },
  {
    id: "vanilla", name: "Vanilla Ice", stand: "Cream", part: 3, side: "foe",
    role: "Vacío devorador", color: "#7b3fb8", kanji: "虚", gradient: ["#3a2352", "#0b0713"],
    cry: "¡MI SEÑOR DIO!",
    lore: "El sirviente más fanático de DIO. Cream lo borra todo: si entra en el vacío de su boca, nada sobrevive. Se cortó la cabeza por su señor.",
    tags: ["vacío", "jefe"],
    stats: { pw: "A", spd: "B", rng: "E", per: "A", prc: "B", pot: "B" },
    hp: 160, atk: 24, def: 17, spd: 20, sp: 118,
    passive: { name: "Devorado por el vacío", desc: "Sus golpes ignoran el 30% de la defensa rival.", mods: { dmg: 0.1 } },
    abilities: [
      { id: "voidslap", name: "Mano del vacío", cost: 8, cd: 0, desc: "29 de daño perforante.", quote: "¡Desaparece!",
        effects: [{ type: "damage", power: 25, ignoreDef: true }] },
      { id: "cream", name: "Cream · Esfera", cost: 20, cd: 2, desc: "Bola devoradora: 42 de daño e invulnerabilidad 1 turno.", quote: "¡Todo será borrado!",
        effects: [{ type: "damage", power: 34, ignoreDef: true }, { type: "special", id: "erase", turns: 1 }] },
      { id: "hunger", name: "Hambre del vacío", cost: 16, cd: 1, desc: "38 de daño y absorbe 20 PV.", quote: "Tu vida me pertenece.",
        effects: [{ type: "damage", power: 38 }, { type: "heal", value: 20 }] },
      { id: "annihilation", name: "Aniquilación", cost: 40, cd: 4, desc: "Borra la existencia: 75 de daño que ignora defensa y escudo.", quote: "¡Por mi señor DIO!",
        effects: [{ type: "damage", power: 58, ignoreDef: true, ignoreShield: true }] }
    ]
  },
  {
    id: "holhorse", name: "Hol Horse", stand: "Emperor", part: 3, side: "foe",
    role: "Pistolero", color: "#c9a227", kanji: "弾", gradient: ["#5c4a10", "#121007"],
    cry: "¡EMPEROR!",
    lore: "El pistolero que siempre trabaja en pareja… y siempre acaba huyendo solo. Emperor es un revólver que dispara desde cualquier ángulo, incluso desde dentro de tu cuerpo.",
    tags: ["rango", "pistola"],
    stats: { pw: "B", spd: "B", rng: "A", per: "C", prc: "A", pot: "C" },
    hp: 168, atk: 23, def: 14, spd: 19, sp: 116,
    passive: { name: "Nunca trabajo solo", desc: "+12% de daño y dispara desde ángulos imposibles.", mods: { dmg: 0.12 } },
    abilities: [
      { id: "shot", name: "Disparo de Emperor", cost: 6, cd: 0, desc: "2 balas de 12.", quote: "¡Emperor!",
        effects: [{ type: "damage", power: 12, hits: 2 }] },
      { id: "ricochet", name: "Rebote imposible", cost: 16, cd: 1, desc: "32 de daño perforante desde un ángulo ciego.", quote: "¡Ni lo verás venir!",
        effects: [{ type: "damage", power: 32, ignoreDef: true }] },
      { id: "cover", name: "Fuego de cobertura", cost: 13, cd: 2, desc: "+30% precisión y -25% defensa rival.", quote: "¡Tú distrae, yo disparo!",
        effects: [{ type: "buff", stat: "crit", pct: 0.3, turns: 2 }, { type: "debuff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "storm", name: "Lluvia de balas", cost: 32, cd: 3, desc: "7 balas de 9.", quote: "¡Todo el tambor!",
        effects: [{ type: "damage", power: 9, hits: 7 }] }
    ]
  },
  {
    id: "ndoul", name: "N'Doul", stand: "Geb", part: 3, side: "foe",
    role: "Francotirador ciego", color: "#3f7bd6", kanji: "水", gradient: ["#1f3f7d", "#080d1c"],
    cry: "¡GEB!",
    lore: "Ciego, pero percibe cada vibración en la arena. Geb es agua que corta como un láser desde kilómetros de distancia. Respetó a Jotaro hasta el final.",
    tags: ["rango", "agua"],
    stats: { pw: "A", spd: "B", rng: "A", per: "B", prc: "A", pot: "C" },
    hp: 170, atk: 25, def: 14, spd: 19, sp: 118,
    passive: { name: "Oído absoluto", desc: "+20% de precisión y 15% de esquivar.", mods: { crit: 0.15, dodge: 0.15 } },
    abilities: [
      { id: "waterblade", name: "Filo de agua", cost: 7, cd: 0, desc: "27 de daño a distancia.", quote: "Te oigo respirar.",
        effects: [{ type: "damage", power: 27 }] },
      { id: "snipe", name: "Geb · Francotirador", cost: 18, cd: 1, desc: "40 de daño perforante.", quote: "¡Ahí estás!",
        effects: [{ type: "damage", power: 40, ignoreDef: true }] },
      { id: "sandblind", name: "Arena en los ojos", cost: 12, cd: 2, desc: "Ciega al rival 2 turnos y le baja la velocidad.", quote: "No puedes verme.",
        effects: [{ type: "status", id: "blind", turns: 2, chance: 1 }, { type: "debuff", stat: "spd", pct: 0.25, turns: 2 }] },
      { id: "tsunami", name: "Tsunami de Geb", cost: 34, cd: 3, desc: "Ola gigante: 5 golpes de 13.", quote: "¡El desierto es mi océano!",
        effects: [{ type: "damage", power: 13, hits: 5 }] }
    ]
  },
  {
    id: "darby", name: "Daniel J. D'Arby", stand: "Osiris", part: 3, side: "foe",
    role: "Apostador", color: "#7b3fb8", kanji: "魂", gradient: ["#3a2352", "#0b0713"],
    cry: "¡OH MY GOD!",
    lore: "El tahúr que apuesta almas. Su Stand Osiris roba el alma de quien pierde una apuesta… y D'Arby nunca pierde sin trampa.",
    tags: ["alma", "trampa"],
    stats: { pw: "C", spd: "D", rng: "D", per: "A", prc: "A", pot: "C" },
    hp: 166, atk: 20, def: 15, spd: 14, sp: 124,
    passive: { name: "Tramposo profesional", desc: "+8 de energía por turno y sus estados duran más.", mods: { spRegen: 8, statusPlus: 1 } },
    abilities: [
      { id: "bet", name: "Apuesta de almas", cost: 8, cd: 0, desc: "22 de daño y 35% de robar alma.", quote: "¡Apuesto tu alma!",
        effects: [{ type: "damage", power: 22 }, { type: "status", id: "soul", turns: 3, chance: 0.35 }] },
      { id: "cheat", name: "Trampa en la manga", cost: 14, cd: 1, desc: "Drena 25 de energía y aplica alma 2T.", quote: "Nunca apuesto sin ventaja.",
        effects: [{ type: "special", id: "drainSp", value: 25 }, { type: "status", id: "soul", turns: 2, chance: 0.8 }] },
      { id: "soulsteal", name: "Osiris · Robo de alma", cost: 20, cd: 2, desc: "30 de daño y absorbe 25 PV.", quote: "¡Tu alma es mía!",
        effects: [{ type: "damage", power: 30 }, { type: "heal", value: 25 }] },
      { id: "allin", name: "All-In", cost: 36, cd: 3, desc: "55 de daño y -40% ataque rival por 3 turnos.", quote: "¡¡OH MY GOD!!",
        effects: [{ type: "damage", power: 55 }, { type: "debuff", stat: "atk", pct: 0.4, turns: 3 }] }
    ]
  },
  {
    id: "death13", name: "Mannish Boy", stand: "Death 13", part: 3, side: "foe",
    role: "Pesadilla", color: "#6b5b95", kanji: "夢", gradient: ["#2e2648", "#0a0814"],
    cry: "¡DREAM!",
    lore: "Un bebé de dos años con el Stand más cruel: entra en los sueños y mata allí, donde nadie puede defenderse al despertar.",
    tags: ["sueño", "mental"],
    stats: { pw: "B", spd: "C", rng: "D", per: "A", prc: "B", pot: "C" },
    hp: 158, atk: 23, def: 14, spd: 15, sp: 120,
    passive: { name: "En el sueño, dios", desc: "Recibe 10% menos daño y sus estados duran +1 turno.", mods: { dmgTaken: -0.1, statusPlus: 1 } },
    abilities: [
      { id: "nightmare", name: "Pesadilla", cost: 8, cd: 0, desc: "24 de daño y -25% ataque.", quote: "¡Yo mando aquí!",
        effects: [{ type: "damage", power: 24 }, { type: "status", id: "weaken", turns: 1, chance: 0.4 }] },
      { id: "sleep", name: "Sueño eterno", cost: 16, cd: 1, desc: "70% de congelar 1 turno y veneno 2T.", quote: "Duerme…",
        effects: [{ type: "status", id: "freeze", turns: 1, chance: 0.7 }, { type: "status", id: "poison", turns: 2, chance: 0.6 }] },
      { id: "dreamworld", name: "Mundo de pesadilla", cost: 18, cd: 2, desc: "30 de daño y -30% defensa.", quote: "Aquí no hay nadie que te salve.",
        effects: [{ type: "damage", power: 30 }, { type: "debuff", stat: "def", pct: 0.3, turns: 2 }] },
      { id: "eater", name: "Dream Eater", cost: 34, cd: 3, desc: "Devora el sueño: 58 de daño y absorbe 30 PV.", quote: "¡Concédeme tu pesadilla!",
        effects: [{ type: "damage", power: 58 }, { type: "heal", value: 30 }] }
    ]
  },
  {
    id: "anubis", name: "Anubis", stand: "Espada poseída", part: 3, side: "foe",
    role: "Posesión", color: "#c71f2d", kanji: "刃", gradient: ["#6d1018", "#170305"],
    cry: "¡MÁS! ¡MÁS MEMORIA!",
    lore: "Una espada sin usuario que aprende cada ataque que sobrevive. Al principio es débil, pero cada turno se vuelve más letal.",
    tags: ["espada", "crecimiento"],
    stats: { pw: "A", spd: "B", rng: "E", per: "A", prc: "A", pot: "A" },
    hp: 178, atk: 23, def: 17, spd: 19, sp: 116,
    passive: { name: "Memoria de la espada", desc: "Gana +8% de ataque cada turno (sin límite).", mods: { stackAtk: 0.06 } },
    abilities: [
      { id: "slash", name: "Corte de Anubis", cost: 6, cd: 0, desc: "25 de daño y sangrado 2T.", quote: "¡Recuerdo ese ataque!",
        effects: [{ type: "damage", power: 25 }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "memory", name: "Aprender el golpe", cost: 14, cd: 1, desc: "+25% ataque y defensa por 3 turnos.", quote: "Ya conozco tu técnica.",
        effects: [{ type: "buff", stat: "atk", pct: 0.25, turns: 3 }, { type: "buff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "frenzy", name: "Frenesí de la espada", cost: 20, cd: 2, desc: "4 cortes de 12 y -20% defensa rival.", quote: "¡MÁS! ¡MÁS!",
        effects: [{ type: "damage", power: 12, hits: 4 }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }] },
      { id: "possess", name: "Control de la espada", cost: 34, cd: 3, desc: "60 de daño; el rival pierde su turno (aturdido).", quote: "¡Tu cuerpo es mío!",
        effects: [{ type: "damage", power: 60 }, { type: "status", id: "stun", turns: 1, chance: 0.7 }] }
    ]
  },
  {
    id: "hangedman", name: "J. Geil", stand: "Hanged Man", part: 3, side: "foe",
    role: "Viaje por espejos", color: "#7bbf3f", kanji: "鏡", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡HANGED MAN!",
    lore: "El hombre que viaja por superficies reflectantes y ataca desde los reflejos. Su Stand es un muñeco de luz que corta desde el espejo.",
    tags: ["reflejo", "asesino"],
    stats: { pw: "B", spd: "A", rng: "B", per: "C", prc: "A", pot: "C" },
    hp: 150, atk: 24, def: 12, spd: 22, sp: 114,
    passive: { name: "Reflejo perfecto", desc: "20% de esquivar y +10% crítico.", mods: { dodge: 0.2, crit: 0.1 } },
    abilities: [
      { id: "mirror", name: "Cuchilla del espejo", cost: 6, cd: 0, desc: "23 de daño y sangrado.", quote: "¡Desde el reflejo!",
        effects: [{ type: "damage", power: 23 }, { type: "status", id: "bleed", turns: 2, chance: 0.4 }] },
      { id: "reflect", name: "Salto de espejo", cost: 14, cd: 1, desc: "60% de esquiva por 2 turnos y +15 energía.", quote: "Estoy en todas partes.",
        effects: [{ type: "status", id: "dodgeUp", turns: 2, value: 0.6 }, { type: "sp", value: 15 }] },
      { id: "stab", name: "Estocada reflejada", cost: 17, cd: 2, desc: "34 de daño perforante.", quote: "¡Ni lo verás!",
        effects: [{ type: "damage", power: 34, ignoreDef: true }] },
      { id: "mirrorworld", name: "Mundo de espejos", cost: 32, cd: 3, desc: "4 cortes de 14 y +25% esquiva.", quote: "¡Todas las superficies son mías!",
        effects: [{ type: "damage", power: 14, hits: 4 }, { type: "status", id: "dodgeUp", turns: 2, value: 0.25 }] }
    ]
  },
  {
    id: "justice", name: "Enya the Hag", stand: "Justice", part: 3, side: "foe",
    role: "Necromancia", color: "#7b3fb8", kanji: "死", gradient: ["#3a2352", "#0b0713"],
    cry: "¡JUSTICE!",
    lore: "La vieja aliada de DIO que controla cadáveres con la niebla de Justice. Su propio odio es tan grande que hasta el muerto se levanta.",
    tags: ["muerte", "niebla"],
    stats: { pw: "C", spd: "D", rng: "B", per: "A", prc: "C", pot: "C" },
    hp: 174, atk: 21, def: 15, spd: 13, sp: 120,
    passive: { name: "Niebla de la muerte", desc: "Sus ataques envenenan y drenan energía.", mods: { statusChance: 0.3 } },
    abilities: [
      { id: "fog", name: "Niebla de Justice", cost: 7, cd: 0, desc: "20 de daño y veneno 3T.", quote: "Respira la niebla.",
        effects: [{ type: "damage", power: 20 }, { type: "status", id: "poison", turns: 3, chance: 0.8 }] },
      { id: "puppet", name: "Marioneta de cadáver", cost: 16, cd: 1, desc: "28 de daño y roba 15 de energía.", quote: "Tu cuerpo ya no te obedece.",
        effects: [{ type: "damage", power: 28 }, { type: "special", id: "drainSp", value: 15 }] },
      { id: "curse", name: "Maldición", cost: 15, cd: 2, desc: "-35% ataque rival y alma robada 2T.", quote: "¡Morirás como todos!",
        effects: [{ type: "debuff", stat: "atk", pct: 0.35, turns: 3 }, { type: "status", id: "soul", turns: 2, chance: 0.7 }] },
      { id: "horde", name: "Pueblo de muertos", cost: 34, cd: 3, desc: "48 de daño y veneno 4T.", quote: "¡Los muertos marchan!",
        effects: [{ type: "damage", power: 48 }, { type: "status", id: "poison", turns: 4, chance: 1 }] }
    ]
  },
  {
    id: "lovers", name: "Steely Dan", stand: "Lovers", part: 3, side: "foe",
    role: "Sabotaje", color: "#c9a227", kanji: "虫", gradient: ["#5c4a10", "#121007"],
    cry: "¡Lovers! ¡Grrr!",
    lore: "Un matón que esconde su Stand dentro del cuerpo de Jotaro. Cada daño que recibe Dan se multiplica y vuelve al portador.",
    tags: ["parásito", "mental"],
    stats: { pw: "D", spd: "A", rng: "A", per: "C", prc: "C", pot: "C" },
    hp: 142, atk: 18, def: 12, spd: 20, sp: 116,
    passive: { name: "Dolor compartido", desc: "Devuelve el 20% del daño recibido al atacante.", mods: { thorns: 0.2 } },
    abilities: [
      { id: "buzz", name: "Picotazos", cost: 6, cd: 0, desc: "16 de daño y veneno 2T.", quote: "¡Bzzz!",
        effects: [{ type: "damage", power: 16 }, { type: "status", id: "poison", turns: 2, chance: 0.6 }] },
      { id: "invade", name: "Invadir el cuerpo", cost: 15, cd: 1, desc: "24 de daño y roba 20 de energía.", quote: "Estoy dentro de ti.",
        effects: [{ type: "damage", power: 24 }, { type: "special", id: "drainSp", value: 20 }] },
      { id: "mock", name: "Burlarse", cost: 12, cd: 2, desc: "+40% reflejo por 2 turnos y +20% defensa.", quote: "¡Pégame! ¡No te atreves!",
        effects: [{ type: "status", id: "reflect", turns: 2, value: 0.4 }, { type: "buff", stat: "def", pct: 0.2, turns: 2 }] },
      { id: "punish", name: "Dolor multiplicado", cost: 30, cd: 3, desc: "42 de daño y refleja 30% por 3 turnos.", quote: "¡Siente mi dolor!",
        effects: [{ type: "damage", power: 42 }, { type: "status", id: "reflect", turns: 3, value: 0.3 }] }
    ]
  },
  {
    id: "towerofgray", name: "Gray Fly", stand: "Tower of Gray", part: 3, side: "foe",
    role: "Insecto asesino", color: "#8f887e", kanji: "舌", gradient: ["#4b4a45", "#0c0c0b"],
    cry: "¡TOWER OF GRAY!",
    lore: "El primer enemigo del viaje. Su Stand es una mosca que devora lenguas a velocidad imposible: atacar, volver y desaparecer.",
    tags: ["insecto", "velocidad"],
    stats: { pw: "D", spd: "A", rng: "C", per: "E", prc: "B", pot: "D" },
    hp: 152, atk: 20, def: 12, spd: 24, sp: 108,
    passive: { name: "Impulso de insecto", desc: "+15% esquiva: es casi imposible de golpear.", mods: { dodge: 0.15 } },
    abilities: [
      { id: "tongue", name: "Lengua devoradora", cost: 5, cd: 0, desc: "17 de daño y sangrado.", quote: "¡Delicioso!",
        effects: [{ type: "damage", power: 17 }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "dive", name: "Picado supersónico", cost: 15, cd: 1, desc: "28 de daño perforante.", quote: "¡No puedes seguirme!",
        effects: [{ type: "damage", power: 28, ignoreDef: true }] },
      { id: "swarm", name: "Enjambre", cost: 18, cd: 2, desc: "5 picotazos de 6 y -20% velocidad.", quote: "¡Bzzzzzz!",
        effects: [{ type: "damage", power: 6, hits: 5 }, { type: "debuff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "tongues", name: "Colección de lenguas", cost: 28, cd: 3, desc: "48 de daño y roba 20 PV.", quote: "¡Tu lengua es mía!",
        effects: [{ type: "damage", power: 48 }, { type: "heal", value: 20 }] }
    ]
  },
  {
    id: "rubberz", name: "Rubber Soul", stand: "Yellow Temperance", part: 3, side: "foe",
    role: "Mimetismo", color: "#c9a227", kanji: "粘", gradient: ["#5c4a10", "#121007"],
    cry: "¡YELLOW TEMPERANCE!",
    lore: "Un asesino que se disfraza de Kakyoin con su Stand de limo amarillo. Devora todo lo que toca y no siente dolor.",
    tags: ["limo", "mimetismo"],
    stats: { pw: "C", spd: "D", rng: "E", per: "A", prc: "C", pot: "C" },
    hp: 176, atk: 21, def: 16, spd: 12, sp: 110,
    passive: { name: "Cuerpo de limo", desc: "Se cura 12 PV por turno e ignora sangrado.", mods: { regen: 12, immune: ["bleed"] } },
    abilities: [
      { id: "slime", name: "Golpe de limo", cost: 6, cd: 0, desc: "20 de daño y -15% precisión.", quote: "¡Blub!",
        effects: [{ type: "damage", power: 20 }, { type: "status", id: "blind", turns: 1, chance: 0.4 }] },
      { id: "devour", name: "Devorar todo", cost: 15, cd: 1, desc: "26 de daño y absorbe 18 PV.", quote: "¡Todo es comida!",
        effects: [{ type: "damage", power: 26 }, { type: "heal", value: 18 }] },
      { id: "mimic", name: "Cara de Kakyoin", cost: 14, cd: 2, desc: "+30% defensa y limpia estados.", quote: "¿No me reconoces?",
        effects: [{ type: "buff", stat: "def", pct: 0.3, turns: 3 }, { type: "cleanse" }] },
      { id: "swallow", name: "Tragar entero", cost: 30, cd: 3, desc: "46 de daño y absorbe 25 PV.", quote: "¡Glups!",
        effects: [{ type: "damage", power: 46 }, { type: "heal", value: 25 }] }
    ]
  }
]);
