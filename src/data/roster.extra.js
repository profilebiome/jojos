/* =========================================================
   ROSTER EXTRA — luchadores añadidos a las Partes I–VI
   Mismo formato que roster.part1..6: 4 habilidades propias,
   la quinta la genera core.js según el arquetipo.
   ========================================================= */
JOJO.register([

  /* ------------------------------ PARTE I ------------------------------ */
  {
    id: "dire", name: "Dire", stand: "Hamon · Thunder Cross", part: 1, side: "hero",
    role: "Caballero Hamon", color: "#5aa9e6", kanji: "雷", gradient: ["#1d4a72", "#070f19"],
    cry: "¡THUNDER CROSS SPLIT ATTACK!",
    lore: "Caballero de Hamon y amigo de Zeppeli. Su técnica cruzada partió el cráneo de un vampiro y le costó la vida: entregó el cuerpo para salvar a Jonathan.",
    tags: ["hamon", "caballero", "sacrificio"],
    stats: { pw: "B", spd: "B", rng: "E", per: "B", prc: "A", pot: "C" },
    hp: 154, atk: 21, def: 13, spd: 18, sp: 110,
    passive: { name: "Espíritu de sacrificio", desc: "Represalia del 18% cuando le golpean y recibe un 5% menos de daño.", mods: { counter: 0.18, dmgTaken: -0.05 } },
    abilities: [
      { id: "thundercross", name: "Thunder Cross Split Attack", cost: 10, cd: 0, desc: "Cruz de Hamon en la cabeza: 26 de daño y 30% de aturdir.", quote: "¡Abre los brazos y muere!", effects: [{ type: "damage", power: 26, element: "hamon" }, { type: "status", id: "stun", turns: 1, chance: 0.3 }] },
      { id: "direfocus", name: "Respiración de acero", cost: 12, cd: 1, desc: "Depura el Hamon: +14 energía y +20% de ataque por 2 turnos.", quote: "Respira hondo, Dire.", effects: [{ type: "sp", value: 14 }, { type: "buff", stat: "atk", pct: 0.2, turns: 2 }] },
      { id: "direfist", name: "Puño directo", cost: 8, cd: 0, desc: "Golpe recto sin adornos: 22 de daño y -12% defensa rival.", quote: "¡Sin trucos!", effects: [{ type: "damage", power: 22, element: "physical" }, { type: "debuff", stat: "def", pct: 0.12, turns: 2 }] },
      { id: "direlast", name: "Último aliento", cost: 30, cd: 3, desc: "Todo el Hamon en un golpe final: 52 de daño y barrera de 20.", quote: "¡No pienso retroceder!", effects: [{ type: "damage", power: 52, element: "hamon" }, { type: "shield", value: 20, turns: 2 }] }
    ]
  },
  {
    id: "tonpetty", name: "Tonpetty", stand: "Hamon · Visión del destino", part: 1, side: "hero",
    role: "Maestro Hamon", color: "#c9a227", kanji: "占", gradient: ["#6b5410", "#141006"],
    cry: "El futuro ya está escrito…",
    lore: "Maestro tibetano del Hamon que leyó el destino de Zeppeli: le advirtió que moriría en la mansión de Windknights y aun así le enseñó todo lo que sabía.",
    tags: ["hamon", "maestro", "oraculo"],
    stats: { pw: "C", spd: "C", rng: "B", per: "A", prc: "A", pot: "B" },
    hp: 148, atk: 18, def: 15, spd: 13, sp: 132,
    passive: { name: "Visión del destino", desc: "Recupera 8 de energía por turno y tiene +4% de crítico.", mods: { spRegen: 8, crit: 0.04 } },
    abilities: [
      { id: "tp_heal", name: "Sanación Hamon", cost: 12, cd: 1, desc: "Cura 26 PV y limpia todos los estados negativos.", quote: "El cuerpo recuerda cómo sanar.", effects: [{ type: "heal", value: 26 }, { type: "cleanse" }] },
      { id: "tp_foresee", name: "Presagio", cost: 8, cd: 0, desc: "Lee el golpe antes de que exista: esquiva 30% este turno y +8 energía.", quote: "Ya lo vi venir.", effects: [{ type: "dodge", pct: 0.3, turns: 1 }, { type: "sp", value: 8 }] },
      { id: "tp_wave", name: "Onda solar", cost: 14, cd: 1, desc: "Hamon puro: 30 de daño solar.", quote: "Respira y deja que el sol pase.", effects: [{ type: "damage", power: 30, element: "hamon" }] },
      { id: "tp_lesson", name: "Lección del maestro", cost: 26, cd: 2, desc: "40 de daño solar, +25% defensa por 3 turnos y cura 8% de los PV máximos.", quote: "Aprende o muere.", effects: [{ type: "damage", power: 40, element: "hamon" }, { type: "buff", stat: "def", pct: 0.25, turns: 3 }, { type: "heal", pct: 0.08 }] }
    ]
  },

  /* ------------------------------ PARTE II ----------------------------- */
  {
    id: "straizo", name: "Straizo", stand: "Vampiro · Space Ripper", part: 2, side: "foe",
    role: "Vampiro de la máscara", color: "#b5435a", kanji: "裂", gradient: ["#5c1524", "#140609"],
    cry: "¡Space Ripper Stingy Eyes!",
    lore: "Discípulo de Tonpetty que envejeció con miedo a la muerte. Se puso la máscara de piedra para volver a ser joven y pagó con su humanidad y su vida.",
    tags: ["vampiro", "ojo", "sangre"],
    stats: { pw: "A", spd: "B", rng: "B", per: "C", prc: "B", pot: "C" },
    hp: 166, atk: 23, def: 14, spd: 17, sp: 108,
    passive: { name: "Sed de sangre", desc: "Se cura un 12% del daño que inflige y regenera 3 PV por turno.", mods: { lifesteal: 0.12, regen: 3 } },
    abilities: [
      { id: "stingyeyes", name: "Space Ripper Stingy Eyes", cost: 18, cd: 1, desc: "Chorro de fluido ocular a presión: 38 de daño y sangrado probable.", quote: "¡Ni un solo hueso quedará entero!", effects: [{ type: "damage", power: 38, element: "vampire" }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "straizoheal", name: "Carne que se cierra", cost: 14, cd: 1, desc: "Regeneración vampírica: cura 16% de los PV máximos y activa regeneración.", quote: "Mi cuerpo no conoce heridas.", effects: [{ type: "heal", pct: 0.16 }, { type: "status", id: "regen", turns: 2 }] },
      { id: "straizogrip", name: "Garra de sangre", cost: 8, cd: 0, desc: "Zarpazo que bebe: 22 de daño y cura 5% de los PV máximos.", quote: "Tu sangre, por cortesía.", effects: [{ type: "damage", power: 22, element: "vampire" }, { type: "heal", pct: 0.05 }] },
      { id: "straizosurge", name: "Estallido vampírico", cost: 30, cd: 2, desc: "Dos descargas de energía de la máscara: 30 de daño cada una.", quote: "¡MIS QUINIENTOS AÑOS SON AHORA!", effects: [{ type: "damage", power: 30, hits: 2, element: "vampire" }] }
    ]
  },
  {
    id: "wiredbeck", name: "Wired Beck", stand: "Cabellera de agujas", part: 2, side: "foe",
    role: "Vampiro menor", color: "#8a6f9e", kanji: "針", gradient: ["#3a2b4a", "#100a16"],
    cry: "¡Mi pelo os atravesará!",
    lore: "Preso fugado convertido en vampiro por los hombres del pilar. Su pelo se convierte en miles de agujas que esperan en la oscuridad de una mansión abandonada.",
    tags: ["vampiro", "trampa"],
    stats: { pw: "C", spd: "B", rng: "D", per: "C", prc: "C", pot: "D" },
    hp: 138, atk: 19, def: 11, spd: 19, sp: 102,
    passive: { name: "Piel de agujas", desc: "Devuelve un 12% del daño cuerpo a cuerpo recibido.", mods: { thorns: 0.12 } },
    abilities: [
      { id: "hairspikes", name: "Cabellera de agujas", cost: 10, cd: 0, desc: "20 de daño y sangrado probable en el rival.", quote: "¡Sal de las sombras!", effects: [{ type: "damage", power: 20, element: "physical" }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "webtrap", name: "Red de pelo", cost: 12, cd: 1, desc: "-20% velocidad rival por 2 turnos y debilidad.", quote: "No hay dónde pisar.", effects: [{ type: "debuff", stat: "spd", pct: 0.2, turns: 2 }, { type: "status", id: "weaken", turns: 2 }] },
      { id: "beckbite", name: "Mordisco", cost: 8, cd: 0, desc: "Colmillos: 18 de daño y cura 6% de los PV máximos.", quote: "Solo un bocado.", effects: [{ type: "damage", power: 18, element: "vampire" }, { type: "heal", pct: 0.06 }] },
      { id: "beckfrenzy", name: "Frenesí de agujas", cost: 25, cd: 2, desc: "Tres tandas de agujas: 16 de daño cada una.", quote: "¡MILES! ¡MILES!", effects: [{ type: "damage", power: 16, hits: 3, element: "physical" }] }
    ]
  },

  /* ------------------------------ PARTE III ---------------------------- */
  {
    id: "petshop", name: "Pet Shop", stand: "Horus", part: 3, side: "foe",
    role: "Ave de presa", color: "#5fd0d8", kanji: "隼", gradient: ["#12565c", "#041518"],
    cry: "¡Grazna el halcón!",
    lore: "Halcón de DIO en la mansión de El Cairo. Su Stand Horus dispara esquirlas de hielo desde el aire y ha matado a cualquiera que se acerque a los portales.",
    tags: ["ave", "hielo", "alcance"],
    stats: { pw: "A", spd: "A", rng: "B", per: "C", prc: "A", pot: "D" },
    hp: 150, atk: 24, def: 10, spd: 26, sp: 116,
    passive: { name: "Vuelo rasante", desc: "Esquiva un 16% más y critica un 5% más.", mods: { dodge: 0.16, crit: 0.05 } },
    abilities: [
      { id: "iceshards", name: "Esquirlas de hielo", cost: 14, cd: 1, desc: "30 de daño y 45% de congelar al rival.", quote: "¡Kiiiieee!", effects: [{ type: "damage", power: 30 }, { type: "status", id: "freeze", turns: 2, chance: 0.45 }] },
      { id: "petshopdive", name: "Picado", cost: 8, cd: 0, desc: "Caída en picado: 22 de daño y +20% velocidad por 1 turno.", quote: "¡Desde el cielo!", effects: [{ type: "damage", power: 22 }, { type: "buff", stat: "spd", pct: 0.2, turns: 1 }] },
      { id: "horusgust", name: "Ráfaga de Horus", cost: 22, cd: 2, desc: "Dos ráfagas de hielo: 26 de daño cada una.", quote: "El viento también corta.", effects: [{ type: "damage", power: 26, hits: 2 }] },
      { id: "iceprison", name: "Prisión de hielo", cost: 28, cd: 3, desc: "36 de daño, congelación casi segura y -25% velocidad rival.", quote: "Ni una pluma se moverá.", effects: [{ type: "damage", power: 36 }, { type: "status", id: "freeze", turns: 2, chance: 0.9 }, { type: "debuff", stat: "spd", pct: 0.25, turns: 3 }] }
    ]
  },
  {
    id: "enya", name: "Enya Geil", stand: "Justice", part: 3, side: "foe",
    role: "Bruja de niebla", color: "#9b6bd6", kanji: "霧", gradient: ["#412a63", "#0d0916"],
    cry: "¡Mi Justice abrirá tu pecho!",
    lore: "Anciana dueña de una taberna y mano derecha de DIO. Su Justice convierte la niebla en un titiritero que abre agujeros en el cuerpo de sus víctimas.",
    tags: ["niebla", "mente", "zombi"],
    stats: { pw: "C", spd: "D", rng: "C", per: "A", prc: "B", pot: "D" },
    hp: 144, atk: 17, def: 13, spd: 11, sp: 128,
    passive: { name: "La vieja del carrito", desc: "+12% de probabilidad al aplicar estados y recibe 6% menos de daño.", mods: { statusChance: 0.12, dmgTaken: -0.06 } },
    abilities: [
      { id: "foggrip", name: "Mano de niebla", cost: 12, cd: 0, desc: "22 de daño y 50% de debilitar al rival.", quote: "La niebla te abraza.", effects: [{ type: "damage", power: 22 }, { type: "status", id: "weaken", turns: 2, chance: 0.5 }] },
      { id: "justicehorde", name: "Legión de Justice", cost: 20, cd: 2, desc: "Tres zarpazos de niebla: 14 de daño cada uno.", quote: "¡Atacad por mí!", effects: [{ type: "damage", power: 14, hits: 3 }] },
      { id: "foghole", name: "Agujero en el pecho", cost: 18, cd: 1, desc: "26 de daño, sangrado y cura 7% de los PV máximos.", quote: "¡Justicia divina!", effects: [{ type: "damage", power: 26 }, { type: "status", id: "bleed", turns: 2 }, { type: "heal", pct: 0.07 }] },
      { id: "fogfear", name: "Lectura del miedo", cost: 26, cd: 2, desc: "34 de daño, -25% ataque rival por 3 turnos y ceguera probable.", quote: "Sé lo que temes.", effects: [{ type: "damage", power: 34 }, { type: "debuff", stat: "atk", pct: 0.25, turns: 3 }, { type: "status", id: "blind", turns: 2, chance: 0.8 }] }
    ]
  },
  {
    id: "telence", name: "Telence T. D'Arby", stand: "Atum", part: 3, side: "foe",
    role: "Jugador de almas", color: "#d8b04a", kanji: "魂", gradient: ["#6b5218", "#151004"],
    cry: "¡Atrápalo, Atum!",
    lore: "Hermano de D'Arby y aficionado a los videojuegos. Con Atum lee el alma de su rival en juegos de baseball para apostarla y arrebatársela.",
    tags: ["mente", "alma", "juego"],
    stats: { pw: "B", spd: "C", rng: "C", per: "A", prc: "A", pot: "C" },
    hp: 158, atk: 21, def: 15, spd: 15, sp: 122,
    passive: { name: "Apuesta psicológica", desc: "+7% de crítico y empieza con 12 de energía extra.", mods: { crit: 0.07, spStart: 12 } },
    abilities: [
      { id: "soulsteal", name: "Robo de alma", cost: 16, cd: 1, desc: "28 de daño y copia la última habilidad usada por el rival.", quote: "Tu alma ya es mía.", effects: [{ type: "damage", power: 28, element: "physical" }, { type: "special", id: "steal" }] },
      { id: "darbguess", name: "Adivinar", cost: 10, cd: 0, desc: "20 de daño y +10 de energía con cada acierto.", quote: "Sé lo que vas a sacar.", effects: [{ type: "damage", power: 20, element: "physical" }, { type: "sp", value: 10 }] },
      { id: "atumstrike", name: "Atum: corriente", cost: 22, cd: 2, desc: "44 de daño y 30% de aturdir.", quote: "¡Te dije que perderías!", effects: [{ type: "damage", power: 44 }, { type: "status", id: "stun", turns: 1, chance: 0.3 }] },
      { id: "soultrap", name: "Trampa de almas", cost: 30, cd: 3, desc: "34 de daño, robo de alma y -20% defensa rival por 3 turnos.", quote: "Apuestas tu alma. Yo también.", effects: [{ type: "damage", power: 34, element: "physical" }, { type: "status", id: "soul", turns: 2, chance: 0.7 }, { type: "debuff", stat: "def", pct: 0.2, turns: 3 }] }
    ]
  },
  {
    id: "mariah", name: "Mariah", stand: "Bastet", part: 3, side: "foe",
    role: "Magnetismo", color: "#e0719b", kanji: "磁", gradient: ["#66243c", "#180810"],
    cry: "¡Ahora todo el metal es mío!",
    lore: "Asesina de DIO que usa Bastet para magnetizar a cualquiera que toque una toma de corriente. Su trampa más peligrosa es que no se siente hasta que ya es tarde.",
    tags: ["iman", "trampa", "mujer"],
    stats: { pw: "C", spd: "B", rng: "D", per: "B", prc: "C", pot: "B" },
    hp: 148, atk: 19, def: 12, spd: 20, sp: 118,
    passive: { name: "Atracción magnética", desc: "Esquiva un 12% más y recupera 5 de energía por turno.", mods: { dodge: 0.12, spRegen: 5 } },
    abilities: [
      { id: "magnetize", name: "Magnetizar", cost: 10, cd: 0, desc: "-15% ataque rival por 2 turnos y debilidad.", quote: "Ahora eres un imán.", effects: [{ type: "debuff", stat: "atk", pct: 0.15, turns: 2 }, { type: "status", id: "weaken", turns: 2 }] },
      { id: "static", name: "Descarga estática", cost: 14, cd: 1, desc: "28 de daño y 35% de aturdir.", quote: "¡La corriente no perdona!", effects: [{ type: "damage", power: 28 }, { type: "status", id: "stun", turns: 1, chance: 0.35 }] },
      { id: "attraction", name: "Atracción de metal", cost: 20, cd: 2, desc: "36 de daño y sangrado probable.", quote: "Todo el hierro de la calle viene a ti.", effects: [{ type: "damage", power: 36 }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "polarity", name: "Inversión de polos", cost: 26, cd: 3, desc: "40 de daño, -30% velocidad y -20% defensa rival por 3 turnos.", quote: "Se acabó el juego.", effects: [{ type: "damage", power: 40 }, { type: "debuff", stat: "spd", pct: 0.3, turns: 3 }, { type: "debuff", stat: "def", pct: 0.2, turns: 3 }] }
    ]
  },
  {
    id: "alessi", name: "Alessi", stand: "Sethan", part: 3, side: "foe",
    role: "Regresión", color: "#8fa8c8", kanji: "戻", gradient: ["#33445c", "#0a0f16"],
    cry: "¡Vuelve a ser un bebé!",
    lore: "Asesino de DIO con alma de matón. Su Sethan devuelve a sus víctimas a la infancia: solo ataca a niños porque, en el fondo, teme a los adultos.",
    tags: ["mente", "tiempo", "cobarde"],
    stats: { pw: "D", spd: "C", rng: "C", per: "B", prc: "B", pot: "D" },
    hp: 136, atk: 16, def: 11, spd: 16, sp: 124,
    passive: { name: "Miedo a los adultos", desc: "+8% de daño infligido y +8% de esquiva.", mods: { dmg: 0.08, dodge: 0.08 } },
    abilities: [
      { id: "ageregress", name: "Regresión infantil", cost: 12, cd: 1, desc: "-25% ataque y -20% defensa rival por 2 turnos, y debilidad.", quote: "Otra vez niño, otra vez débil.", effects: [{ type: "debuff", stat: "atk", pct: 0.25, turns: 2 }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }, { type: "status", id: "weaken", turns: 2 }] },
      { id: "shadowscythe", name: "Guadaña de sombra", cost: 10, cd: 0, desc: "22 de daño desde el suelo.", quote: "¡Sethan, por ahí!", effects: [{ type: "damage", power: 22, element: "physical" }] },
      { id: "alessipanic", name: "Pánico", cost: 18, cd: 1, desc: "24 de daño, ceguera probable y +8 de energía.", quote: "¡No, no, no!", effects: [{ type: "damage", power: 24 }, { type: "status", id: "blind", turns: 2, chance: 0.5 }, { type: "sp", value: 8 }] },
      { id: "sethanrush", name: "Sethan al ataque", cost: 26, cd: 2, desc: "Dos golpes del Stand: 22 de daño cada uno.", quote: "¡Acábalo, Sethan!", effects: [{ type: "damage", power: 22, hits: 2 }] }
    ]
  },
  {
    id: "oingo", name: "Oingo", stand: "Khnum", part: 3, side: "foe",
    role: "Disfraz", color: "#c07a3a", kanji: "扮", gradient: ["#5c3512", "#160c05"],
    cry: "¡Nadie sabrá que soy yo!",
    lore: "Hermano de Boingo y especialista en disfraces. Khnum le permite cambiar de cara y de cuerpo: prefiere un plan ridículo que funcione antes que pelear de verdad.",
    tags: ["disfraz", "trampa", "hermanos"],
    stats: { pw: "E", spd: "C", rng: "D", per: "B", prc: "C", pot: "A" },
    hp: 132, atk: 15, def: 12, spd: 15, sp: 120,
    passive: { name: "Cara de otro", desc: "Esquiva un 10% más y critica un 4% más.", mods: { dodge: 0.1, crit: 0.04 } },
    abilities: [
      { id: "disguise", name: "Disfraz perfecto", cost: 8, cd: 2, desc: "Esquiva 30% este turno y recupera 10 de energía.", quote: "¿Quién, yo?", effects: [{ type: "dodge", pct: 0.3, turns: 1 }, { type: "sp", value: 10 }] },
      { id: "cheapshot", name: "Golpe sucio", cost: 6, cd: 0, desc: "18 de daño por la espalda.", quote: "¡Mientras mirabas al otro lado!", effects: [{ type: "damage", power: 18, element: "physical" }] },
      { id: "khnumblast", name: "Descarga de Khnum", cost: 16, cd: 1, desc: "30 de daño y ceguera probable.", quote: "¡Mi cara también es un arma!", effects: [{ type: "damage", power: 30 }, { type: "status", id: "blind", turns: 2, chance: 0.4 }] },
      { id: "boingoplan", name: "Plan de Boingo", cost: 25, cd: 3, desc: "38 de daño y +25% de crítico por 3 turnos.", quote: "¡Boingo dice que ganamos!", effects: [{ type: "damage", power: 38 }, { type: "buff", stat: "crit", pct: 0.25, turns: 3 }] }
    ]
  },

  /* ------------------------------ PARTE IV ----------------------------- */
  {
    id: "tonio", name: "Tonio Trussardi", stand: "Pearl Jam", part: 4, side: "hero",
    role: "Cocinero", color: "#e8a33d", kanji: "味", gradient: ["#6d4a12", "#170f04"],
    cry: "¡Buen provecho!",
    lore: "Chef italiano que regenta el restaurante Trattoria Trussardi en Morioh. Pearl Jam purifica los ingredientes: sus platos curan cualquier enfermedad… con un dolor insoportable.",
    tags: ["curacion", "cocina", "aliado"],
    stats: { pw: "E", spd: "D", rng: "D", per: "A", prc: "A", pot: "C" },
    hp: 158, atk: 16, def: 16, spd: 12, sp: 130,
    passive: { name: "Cocina curativa", desc: "Sus curaciones curan un 25% más y regenera 4 PV por turno.", mods: { healBonus: 0.25, regen: 4 } },
    abilities: [
      { id: "healmeal", name: "Plato reconfortante", cost: 12, cd: 1, desc: "Cura 20% de los PV máximos y limpia estados.", quote: "Esto te devolverá la vida.", effects: [{ type: "heal", pct: 0.2 }, { type: "cleanse" }] },
      { id: "spice", name: "Especias", cost: 8, cd: 0, desc: "+12 energía y +15% defensa por 2 turnos.", quote: "Un poco más de orégano.", effects: [{ type: "sp", value: 12 }, { type: "buff", stat: "def", pct: 0.15, turns: 2 }] },
      { id: "pearljam", name: "Pearl Jam", cost: 16, cd: 2, desc: "Cura 34 PV y +18% ataque por 3 turnos.", quote: "La comida es medicina.", effects: [{ type: "heal", value: 34 }, { type: "buff", stat: "atk", pct: 0.18, turns: 3 }] },
      { id: "skillet", name: "Sartén de hierro", cost: 25, cd: 2, desc: "34 de daño y 25% de aturdir.", quote: "¡Fuera de mi cocina!", effects: [{ type: "damage", power: 34, element: "physical" }, { type: "status", id: "stun", turns: 1, chance: 0.25 }] }
    ]
  },
  {
    id: "mikitaka", name: "Mikitaka Hazekura", stand: "Earth, Wind and Fire", part: 4, side: "hero",
    role: "Alienígena", color: "#7ce0b0", kanji: "星", gradient: ["#1d5c46", "#05140f"],
    cry: "Creo que soy un extraterrestre.",
    lore: "Estudiante que asegura venir de otro planeta. Su Stand le permite transformarse en cualquier objeto: un dado, un cubo, un paracaídas. Josuke nunca supo si creerle.",
    tags: ["forma", "misterio", "aliado"],
    stats: { pw: "D", spd: "C", rng: "C", per: "A", prc: "C", pot: "A" },
    hp: 150, atk: 17, def: 14, spd: 15, sp: 126,
    passive: { name: "Forma cambiante", desc: "Esquiva un 14% más y recibe un 6% menos de daño.", mods: { dodge: 0.14, dmgTaken: -0.06 } },
    abilities: [
      { id: "transform", name: "Transformación", cost: 10, cd: 1, desc: "Barrera de 24 y +20% defensa por 2 turnos.", quote: "Ahora soy un cubo.", effects: [{ type: "shield", value: 24, turns: 2 }, { type: "buff", stat: "def", pct: 0.2, turns: 2 }] },
      { id: "icecream", name: "Cucurucho", cost: 6, cd: 0, desc: "Cura 7% de los PV máximos y +8 energía.", quote: "Prueba esto, es de mi planeta.", effects: [{ type: "heal", pct: 0.07 }, { type: "sp", value: 8 }] },
      { id: "earthwind", name: "Earth, Wind and Fire", cost: 18, cd: 1, desc: "32 de daño al convertirse en látigo.", quote: "¡No me gusta pelear!", effects: [{ type: "damage", power: 32 }] },
      { id: "alienform", name: "Forma alienígena", cost: 26, cd: 2, desc: "Dos transformaciones ofensivas: 24 de daño cada una.", quote: "Mi cuerpo es cualquier cosa.", effects: [{ type: "damage", power: 24, hits: 2 }] }
    ]
  },
  {
    id: "ken", name: "Ken Oyanagi", stand: "Boy II Man", part: 4, side: "foe",
    role: "Apostador", color: "#6fa8e0", kanji: "拳", gradient: ["#2c4a70", "#080f19"],
    cry: "¡Piedra, papel o tijera!",
    lore: "Niño que reta a los adultos a piedra, papel o tijera. Boy II Man le roba un tercio del Stand al rival por cada ronda perdida: tres derrotas y el Stand cambia de dueño.",
    tags: ["mente", "juego", "niño"],
    stats: { pw: "E", spd: "C", rng: "E", per: "B", prc: "C", pot: "A" },
    hp: 140, atk: 16, def: 12, spd: 17, sp: 120,
    passive: { name: "Juego de piedra-papel-tijera", desc: "+6% de crítico y +10% de probabilidad al aplicar estados.", mods: { crit: 0.06, statusChance: 0.1 } },
    abilities: [
      { id: "rps", name: "Piedra, papel o tijera", cost: 8, cd: 0, desc: "20 de daño y 25% de aturdir.", quote: "¡Tijera!", effects: [{ type: "damage", power: 20, element: "physical" }, { type: "status", id: "stun", turns: 1, chance: 0.25 }] },
      { id: "stealstand", name: "Robo de Stand", cost: 16, cd: 2, desc: "Copia la última habilidad del rival y la usa gratis.", quote: "Si gano, tu Stand es mío.", effects: [{ type: "special", id: "steal" }] },
      { id: "boy2man", name: "Boy II Man", cost: 20, cd: 1, desc: "34 de daño y +10 energía.", quote: "¡Otra ronda!", effects: [{ type: "damage", power: 34, element: "physical" }, { type: "sp", value: 10 }] },
      { id: "finalgame", name: "Partida final", cost: 26, cd: 3, desc: "30 de daño, -25% ataque rival por 3 turnos y +15% de crítico propio.", quote: "¡Todo o nada!", effects: [{ type: "damage", power: 30, element: "physical" }, { type: "debuff", stat: "atk", pct: 0.25, turns: 3 }, { type: "buff", stat: "crit", pct: 0.15, turns: 2 }] }
    ]
  },
  {
    id: "toyohiro", name: "Toyohiro Kanedaichi", stand: "Super Fly", part: 4, side: "foe",
    role: "Torre de acero", color: "#8d99a8", kanji: "塔", gradient: ["#3b444f", "#0a0d11"],
    cry: "¡Nunca saldrás de aquí!",
    lore: "Hombre que vive atrapado dentro de una torre de hierro desde que su propio Stand lo encadenó a ella. Su Super Fly refleja cualquier ataque con toda la fuerza que recibe.",
    tags: ["trampa", "defensa", "torre"],
    stats: { pw: "D", spd: "E", rng: "B", per: "A", prc: "C", pot: "D" },
    hp: 176, atk: 18, def: 21, spd: 9, sp: 112,
    passive: { name: "Torre de acero", desc: "Recibe un 12% menos de daño y devuelve un 10%.", mods: { dmgTaken: -0.12, thorns: 0.1 } },
    abilities: [
      { id: "towershot", name: "Disparo desde la torre", cost: 12, cd: 0, desc: "26 de daño desde la altura.", quote: "Aquí arriba nadie me alcanza.", effects: [{ type: "damage", power: 26 }] },
      { id: "ironwalls", name: "Muros de hierro", cost: 10, cd: 1, desc: "Barrera de 30 y +25% defensa por 2 turnos.", quote: "El acero aguanta todo.", effects: [{ type: "shield", value: 30, turns: 2 }, { type: "buff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "reflectshot", name: "Rebote", cost: 18, cd: 2, desc: "28 de daño y estado Reflejo por 2 turnos.", quote: "Vuelve a ti.", effects: [{ type: "damage", power: 28 }, { type: "status", id: "reflect", turns: 2 }] },
      { id: "superfly", name: "Super Fly", cost: 28, cd: 3, desc: "Dos embestidas de acero: 26 de daño cada una.", quote: "¡Estás dentro de mi jaula!", effects: [{ type: "damage", power: 26, hits: 2 }] }
    ]
  },

  /* ------------------------------ PARTE V ------------------------------ */
  {
    id: "polpo", name: "Polpo", stand: "Black Sabbath", part: 5, side: "foe",
    role: "Capo de Passione", color: "#a88bd8", kanji: "闇", gradient: ["#3f2f63", "#0b0814"],
    cry: "¡Enciende, Black Sabbath!",
    lore: "Capo obeso y tiránico de Passione que guardaba la Flecha en su celda. Black Sabbath nace de la sombra del cuerpo de su portador y arrastra a las almas a la oscuridad.",
    tags: ["jefe", "sombra", "flecha"],
    stats: { pw: "A", spd: "D", rng: "C", per: "A", prc: "B", pot: "C" },
    hp: 190, atk: 22, def: 17, spd: 10, sp: 118,
    passive: { name: "Autoridad del capo", desc: "Recibe un 8% menos de daño y empieza con barrera de 20.", mods: { dmgTaken: -0.08, shieldStart: 20 } },
    abilities: [
      { id: "arrowtest", name: "Prueba de la flecha", cost: 12, cd: 1, desc: "26 de daño y 60% de debilitar.", quote: "Si sirves, vivirás.", effects: [{ type: "damage", power: 26, element: "physical" }, { type: "status", id: "weaken", turns: 2, chance: 0.6 }] },
      { id: "blacksabbath", name: "Black Sabbath", cost: 20, cd: 1, desc: "34 de daño y 40% de robar el alma.", quote: "La oscuridad no perdona.", effects: [{ type: "damage", power: 34 }, { type: "status", id: "soul", turns: 1, chance: 0.4 }] },
      { id: "darkness", name: "Oscuridad", cost: 16, cd: 2, desc: "18 de daño, ceguera y -20% ataque rival por 2 turnos.", quote: "Aquí no hay luz.", effects: [{ type: "damage", power: 18 }, { type: "status", id: "blind", turns: 2 }, { type: "debuff", stat: "atk", pct: 0.2, turns: 2 }] },
      { id: "capoverdict", name: "Veredicto del capo", cost: 30, cd: 3, desc: "46 de daño y +20% defensa por 3 turnos.", quote: "Nadie sale de Passione.", effects: [{ type: "damage", power: 46 }, { type: "buff", stat: "def", pct: 0.2, turns: 3 }] }
    ]
  },
  {
    id: "squalo", name: "Squalo", stand: "Clash", part: 5, side: "foe",
    role: "Tiburón", color: "#4f9fd8", kanji: "鮫", gradient: ["#1b4a6b", "#050e15"],
    cry: "¡Clash, al agua!",
    lore: "Miembro de La Squadra que persigue al equipo de Bucciarati por los canales de Venecia. Clash se teletransporta entre líquidos abriendo su mandíbula de tiburón.",
    tags: ["agua", "persecucion", "squadra"],
    stats: { pw: "B", spd: "A", rng: "C", per: "C", prc: "B", pot: "D" },
    hp: 162, atk: 23, def: 13, spd: 23, sp: 112,
    passive: { name: "Instinto de tiburón", desc: "+6% de crítico y +8% de esquiva.", mods: { crit: 0.06, dodge: 0.08 } },
    abilities: [
      { id: "sharkbite", name: "Mordisco", cost: 8, cd: 0, desc: "24 de daño con la mandíbula de Clash.", quote: "¡Te tengo!", effects: [{ type: "damage", power: 24 }] },
      { id: "clashdash", name: "Clash: salto", cost: 14, cd: 1, desc: "30 de daño y +20% velocidad por 2 turnos.", quote: "El agua es mi camino.", effects: [{ type: "damage", power: 30 }, { type: "buff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "waterrush", name: "Carga acuática", cost: 20, cd: 2, desc: "Dos embestidas desde el canal: 26 de daño cada una.", quote: "¡No puedes correr más rápido que el agua!", effects: [{ type: "damage", power: 26, hits: 2 }] },
      { id: "sharkfrenzy", name: "Frenesí de tiburón", cost: 28, cd: 3, desc: "Tres mordiscos: 20 de daño cada uno.", quote: "¡SANGRE EN EL AGUA!", effects: [{ type: "damage", power: 20, hits: 3 }] }
    ]
  },
  {
    id: "tiziano", name: "Tiziano", stand: "Talking Head", part: 5, side: "foe",
    role: "Manipulador", color: "#d8a0c8", kanji: "舌", gradient: ["#5c2f4a", "#15080f"],
    cry: "Di la verdad… o mejor, no.",
    lore: "Compañero de Squalo y el cerebro del dúo. Talking Head se cuela en la lengua del rival y le obliga a mentir: cada verdad que intente decir, se convierte en una mentira.",
    tags: ["mente", "lengua", "squadra"],
    stats: { pw: "E", spd: "C", rng: "B", per: "A", prc: "B", pot: "C" },
    hp: 146, atk: 17, def: 12, spd: 14, sp: 124,
    passive: { name: "Lengua mentirosa", desc: "+12% de probabilidad al aplicar estados y recupera 6 de energía por turno.", mods: { statusChance: 0.12, spRegen: 6 } },
    abilities: [
      { id: "talkinghead", name: "Talking Head", cost: 12, cd: 1, desc: "-25% ataque rival por 2 turnos y ceguera probable.", quote: "Todo lo que digas será mentira.", effects: [{ type: "debuff", stat: "atk", pct: 0.25, turns: 2 }, { type: "status", id: "blind", turns: 2, chance: 0.5 }] },
      { id: "tonguelash", name: "Látigo de lengua", cost: 6, cd: 0, desc: "18 de daño.", quote: "¡Cállate ya!", effects: [{ type: "damage", power: 18 }] },
      { id: "whisper", name: "Susurro", cost: 10, cd: 0, desc: "+10 energía y +15% de crítico por 2 turnos.", quote: "Escucha bien.", effects: [{ type: "sp", value: 10 }, { type: "buff", stat: "crit", pct: 0.15, turns: 2 }] },
      { id: "mindpoison", name: "Veneno de la mente", cost: 26, cd: 3, desc: "36 de daño, veneno y -20% defensa rival por 2 turnos.", quote: "La verdad duele más que esto.", effects: [{ type: "damage", power: 36 }, { type: "status", id: "poison", turns: 3 }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }] }
    ]
  },
  {
    id: "scolippi", name: "Scolippi", stand: "Rolling Stones", part: 5, side: "foe",
    role: "Escultor del destino", color: "#a8a29a", kanji: "石", gradient: ["#46403a", "#0e0c0a"],
    cry: "La piedra ya decidió por ti.",
    lore: "Escultor que predijo su propia muerte. Su Rolling Stones sigue a quien está a punto de morir y se convierte en una piedra imparable: no se puede destruir, solo aceptar.",
    tags: ["destino", "mente", "piedra"],
    stats: { pw: "D", spd: "C", rng: "C", per: "A", prc: "A", pot: "B" },
    hp: 154, atk: 18, def: 15, spd: 13, sp: 126,
    passive: { name: "Piedra rodante", desc: "Recibe un 5% menos de daño y +5% de crítico.", mods: { dmgTaken: -0.05, crit: 0.05 } },
    abilities: [
      { id: "rollingstones", name: "Rolling Stones", cost: 16, cd: 2, desc: "30 de daño y debilidad al rival.", quote: "Ya no puedes huir de ella.", effects: [{ type: "damage", power: 30 }, { type: "status", id: "weaken", turns: 2 }] },
      { id: "fate", name: "Presagio", cost: 8, cd: 0, desc: "Esquiva 25% este turno y +8 energía.", quote: "Lo vi antes de que ocurriera.", effects: [{ type: "dodge", pct: 0.25, turns: 1 }, { type: "sp", value: 8 }] },
      { id: "stonegrasp", name: "Agarre de piedra", cost: 12, cd: 1, desc: "24 de daño y 30% de aturdir.", quote: "La piedra no suelta.", effects: [{ type: "damage", power: 24 }, { type: "status", id: "stun", turns: 1, chance: 0.3 }] },
      { id: "destino", name: "Sentencia del destino", cost: 28, cd: 3, desc: "30 de daño y ejecución: cuanto más herido el rival, más duele.", quote: "Todo final es un comienzo.", effects: [{ type: "damage", power: 30 }, { type: "special", id: "execute" }] }
    ]
  },

  /* ------------------------------ PARTE VI ----------------------------- */
  {
    id: "mcqueen", name: "Thunder McQueen", stand: "Highway to Hell", part: 6, side: "foe",
    role: "Mártir del dolor", color: "#b06a6a", kanji: "苦", gradient: ["#5a2323", "#140707"],
    cry: "¡Si yo muero, tú mueres conmigo!",
    lore: "Preso obsesionado con el suicidio. Highway to Hell comparte cualquier daño que él reciba con su víctima: mientras él sufra, el otro sufrirá exactamente lo mismo.",
    tags: ["dolor", "reflejo", "preso"],
    stats: { pw: "D", spd: "C", rng: "C", per: "B", prc: "C", pot: "D" },
    hp: 168, atk: 17, def: 16, spd: 14, sp: 114,
    passive: { name: "Dolor compartido", desc: "Devuelve un 18% del daño recibido.", mods: { thorns: 0.18 } },
    abilities: [
      { id: "highwayhell", name: "Highway to Hell", cost: 18, cd: 1, desc: "22 de daño y estado Reflejo por 2 turnos.", quote: "¡Siente lo que yo siento!", effects: [{ type: "damage", power: 22 }, { type: "status", id: "reflect", turns: 2 }] },
      { id: "sharedharm", name: "Castigo compartido", cost: 12, cd: 0, desc: "26 de daño y sangrado probable.", quote: "¡Mi dolor es tu dolor!", effects: [{ type: "damage", power: 26, element: "physical" }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "despair", name: "Desesperación", cost: 8, cd: 0, desc: "-15% ataque rival por 2 turnos y +8 energía.", quote: "¿Ves? No hay salida.", effects: [{ type: "debuff", stat: "atk", pct: 0.15, turns: 2 }, { type: "sp", value: 8 }] },
      { id: "highwayfinal", name: "Sentencia compartida", cost: 28, cd: 3, desc: "Dos zarpazos del Stand: 24 de daño cada uno.", quote: "¡Nos vamos juntos!", effects: [{ type: "damage", power: 24, hits: 2 }] }
    ]
  },
  {
    id: "miraschon", name: "Miraschon", stand: "Marilyn Manson", part: 6, side: "foe",
    role: "Cobradora", color: "#d85a8a", kanji: "債", gradient: ["#5c1f3a", "#14060c"],
    cry: "¡Paga lo que debes!",
    lore: "Presidiaria que apostó con Jolyne en la granja de pollos. Marilyn Manson cobra las deudas literalmente: si pierdes la apuesta, te saca un órgano como pago.",
    tags: ["deuda", "mente", "apuesta"],
    stats: { pw: "C", spd: "C", rng: "C", per: "A", prc: "B", pot: "C" },
    hp: 152, atk: 19, def: 13, spd: 16, sp: 122,
    passive: { name: "Deuda pendiente", desc: "+6% de crítico y roba un 8% del daño infligido.", mods: { crit: 0.06, lifesteal: 0.08 } },
    abilities: [
      { id: "debt", name: "Cobro de deuda", cost: 10, cd: 0, desc: "22 de daño y cura 6% de los PV máximos.", quote: "Interés incluido.", effects: [{ type: "damage", power: 22 }, { type: "heal", pct: 0.06 }] },
      { id: "marilynmanson", name: "Marilyn Manson", cost: 18, cd: 1, desc: "30 de daño y 50% de robar el alma.", quote: "¡Págame ahora!", effects: [{ type: "damage", power: 30 }, { type: "status", id: "soul", turns: 1, chance: 0.5 }] },
      { id: "collateral", name: "Garantía", cost: 14, cd: 2, desc: "Barrera de 26 y +18% ataque por 2 turnos.", quote: "Todo tiene un precio.", effects: [{ type: "shield", value: 26, turns: 2 }, { type: "buff", stat: "atk", pct: 0.18, turns: 2 }] },
      { id: "finalbill", name: "Factura final", cost: 27, cd: 3, desc: "Dos golpes del Stand: 24 de daño cada uno.", quote: "¡La cuenta está cerrada!", effects: [{ type: "damage", power: 24, hits: 2 }] }
    ]
  },
  {
    id: "greenbaby", name: "El Bebé Verde", stand: "Green, Green Grass", part: 6, side: "foe",
    role: "Crecimiento", color: "#7de07d", kanji: "苗", gradient: ["#1d5c1d", "#05140d"],
    cry: "…(el bebé sonríe)",
    lore: "Nace del hueso de DIO y se alimenta de la voluntad de los demás. Su Stand encoge cualquier cosa que se le acerque a una escala donde una brizna de hierba es una muralla.",
    tags: ["crecimiento", "mente", "misterio"],
    stats: { pw: "C", spd: "D", rng: "D", per: "A", prc: "C", pot: "A" },
    hp: 146, atk: 16, def: 14, spd: 11, sp: 128,
    passive: { name: "Encogimiento", desc: "Esquiva un 18% más y recibe un 6% menos de daño.", mods: { dodge: 0.18, dmgTaken: -0.06 } },
    abilities: [
      { id: "shrink", name: "Reducción", cost: 12, cd: 1, desc: "-20% ataque y -20% defensa rival por 2 turnos, y debilidad.", quote: "Todo se vuelve diminuto.", effects: [{ type: "debuff", stat: "atk", pct: 0.2, turns: 2 }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }, { type: "status", id: "weaken", turns: 2 }] },
      { id: "greengrass", name: "Hierba verde", cost: 8, cd: 0, desc: "Cura 8% de los PV máximos y +8 energía.", quote: "Un brote crece bajo sus pies.", effects: [{ type: "heal", pct: 0.08 }, { type: "sp", value: 8 }] },
      { id: "greengrin", name: "Sonrisa verde", cost: 16, cd: 1, desc: "28 de daño y veneno probable.", quote: "¡Je!", effects: [{ type: "damage", power: 28 }, { type: "status", id: "poison", turns: 2, chance: 0.5 }] },
      { id: "grasshome", name: "Green, Green Grass of Home", cost: 26, cd: 3, desc: "Dos latigazos de hierba: 22 de daño cada uno.", quote: "La hierba ya es un bosque.", effects: [{ type: "damage", power: 22, hits: 2 }] }
    ]
  }
]);
