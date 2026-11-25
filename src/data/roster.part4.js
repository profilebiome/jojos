/* =========================================================
   PARTE IV — DIAMOND IS UNBREAKABLE (1999)
   Morioh: el pueblo donde todos esconden un Stand.
   ========================================================= */
JOJO.register([
  {
    id: "josuke", name: "Josuke Higashikata", stand: "Crazy Diamond", part: 4, side: "hero",
    role: "Restauración", color: "#e6167f", kanji: "修", gradient: ["#6d0c3c", "#17030a"],
    cry: "¡DORARARARARA!",
    lore: "Hijo secreto de Joseph Joestar. Su Stand puede reparar cualquier cosa… o deformarla. Un chico amable con un peinado que jamás debe insultarse.",
    tags: ["curación", "protagonista"],
    stats: { pw: "A", spd: "B", rng: "E", per: "A", prc: "B", pot: "A" },
    hp: 172, atk: 25, def: 17, spd: 20, sp: 122,
    passive: { name: "Restauración", desc: "Recupera 6 PV por turno y cura 20% más con sus habilidades.", mods: { regen: 6, healBonus: 0.2 } },
    abilities: [
      { id: "dora", name: "DORARARA", cost: 10, cd: 0, desc: "Ráfaga de 4 golpes de 11.", quote: "¡DORARARARARA!",
        effects: [{ type: "damage", power: 11, hits: 4 }] },
      { id: "fix", name: "Crazy Diamond · Reparar", cost: 16, cd: 1, desc: "Restaura 40 PV y limpia estados.", quote: "¡Puedo arreglarlo!",
        effects: [{ type: "heal", value: 40 }, { type: "cleanse" }] },
      { id: "warp", name: "Deformar", cost: 18, cd: 2, desc: "Deforma el terreno: 32 de daño y -30% defensa.", quote: "No toques mi pelo.",
        effects: [{ type: "damage", power: 32 }, { type: "debuff", stat: "def", pct: 0.3, turns: 3 }] },
      { id: "great", name: "GREAT DAZE", cost: 36, cd: 3, desc: "Golpe restaurador: 58 de daño y cura 35 PV.", quote: "¡¡DORARARARARARARA!!",
        effects: [{ type: "damage", power: 58 }, { type: "heal", value: 35 }, { type: "buff", stat: "atk", pct: 0.2, turns: 2 }] }
    ]
  },
  {
    id: "okuyasu", name: "Okuyasu Nijimura", stand: "The Hand", part: 4, side: "hero",
    role: "Borrado espacial", color: "#3f7bd6", kanji: "削", gradient: ["#1f3f7d", "#080d1c"],
    cry: "¡ZA HANDO!",
    lore: "El hermano menor de Keicho. Su Stand borra el espacio entre dos puntos: un poder enorme en manos de alguien demasiado bueno para usarlo.",
    tags: ["espacio", "tanque"],
    stats: { pw: "A", spd: "C", rng: "D", per: "B", prc: "D", pot: "B" },
    hp: 180, atk: 26, def: 18, spd: 15, sp: 116,
    passive: { name: "Fuerza bruta", desc: "+15% daño y sus ataques ignoran el 25% de la defensa.", mods: { dmg: 0.15 } },
    abilities: [
      { id: "zahando", name: "ZA HANDO", cost: 8, cd: 0, desc: "Borra el espacio: 27 de daño.", quote: "¡ZA HANDO!",
        effects: [{ type: "damage", power: 27 }] },
      { id: "erase", name: "Borrar distancia", cost: 16, cd: 1, desc: "33 de daño perforante e ignora escudo.", quote: "¡Acorto la distancia!",
        effects: [{ type: "damage", power: 33, ignoreDef: true, ignoreShield: true }] },
      { id: "sweep", name: "Barrido dimensional", cost: 20, cd: 2, desc: "3 barridos de 14 y -25% defensa.", quote: "¡No hay nada que no pueda borrar!",
        effects: [{ type: "damage", power: 14, hits: 3 }, { type: "debuff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "big", name: "Borrado total", cost: 34, cd: 3, desc: "56 de daño que ignora defensa y escudo.", quote: "¡¡ZA HANDO!!",
        effects: [{ type: "damage", power: 56, ignoreDef: true, ignoreShield: true }] }
    ]
  },
  {
    id: "koichi", name: "Koichi Hirose", stand: "Echoes ACT 3", part: 4, side: "hero",
    role: "Gravedad", color: "#19cfc4", kanji: "響", gradient: ["#0c5d59", "#05181a"],
    cry: "¡ECHOES ACT 3!",
    lore: "El chico que empezó siendo el más débil del grupo y terminó siendo un héroe. Echoes evoluciona con él: ACT 3 pesa como tres toneladas.",
    tags: ["gravedad", "soporte"],
    stats: { pw: "B", spd: "B", rng: "B", per: "B", prc: "A", pot: "∞" },
    hp: 158, atk: 22, def: 15, spd: 18, sp: 124,
    passive: { name: "Evolución", desc: "Gana +6% de ataque y +6% defensa cada turno hasta el 4.º.", mods: { stackAtk: 0.06, stackDef: 0.06 } },
    abilities: [
      { id: "freeze3", name: "3 Freeze", cost: 10, cd: 0, desc: "22 de daño y -35% velocidad por 3 turnos.", quote: "¡Echoes ACT 3!",
        effects: [{ type: "damage", power: 22 }, { type: "debuff", stat: "spd", pct: 0.35, turns: 3 }] },
      { id: "sound", name: "Eco de sonido", cost: 13, cd: 1, desc: "19 de daño y -25% precisión rival.", quote: "El sonido rebota.",
        effects: [{ type: "damage", power: 19 }, { type: "status", id: "blind", turns: 2, chance: 0.85 }] },
      { id: "gravity", name: "Gravedad mutante", cost: 18, cd: 2, desc: "Atrapa: 26 de daño y 65% de congelar.", quote: "¡Quédate en el suelo!",
        effects: [{ type: "damage", power: 26 }, { type: "status", id: "freeze", turns: 1, chance: 0.65 }] },
      { id: "act3", name: "ACT 3 · Final", cost: 32, cd: 3, desc: "5 golpes de 12 y -40% velocidad.", quote: "¡Ya no soy un cobarde!",
        effects: [{ type: "damage", power: 12, hits: 5 }, { type: "debuff", stat: "spd", pct: 0.4, turns: 3 }] }
    ]
  },
  {
    id: "rohan", name: "Rohan Kishibe", stand: "Heaven's Door", part: 4, side: "hero",
    role: "Manipulación mental", color: "#f7c948", kanji: "書", gradient: ["#7a5b12", "#171005"],
    cry: "¡HEAVEN'S DOOR!",
    lore: "Mangaka de Morioh. Con solo tocar a alguien, lo convierte en un libro abierto y escribe nuevas reglas en su alma: para Rohan, la gente es material de investigación.",
    tags: ["mental", "control"],
    stats: { pw: "D", spd: "C", rng: "D", per: "A", prc: "A", pot: "A" },
    hp: 160, atk: 24, def: 13, spd: 17, sp: 130,
    passive: { name: "Lectura", desc: "Empieza con 20 de energía extra y +15% daño crítico.", mods: { spStart: 20, crit: 0.15 } },
    abilities: [
      { id: "read", name: "Leer tu vida", cost: 8, cd: 0, desc: "20 de daño y roba 15 de energía.", quote: "Sé todo sobre ti.",
        effects: [{ type: "damage", power: 24 }, { type: "special", id: "drainSp", value: 18 }] },
      { id: "write", name: "Escribir una regla", cost: 15, cd: 1, desc: "Escribe 'no puedes atacar': 70% de aturdir 1T.", quote: "¡Heaven's Door!",
        effects: [{ type: "status", id: "stun", turns: 1, chance: 0.7 }] },
      { id: "rewrite", name: "Reescribir", cost: 18, cd: 2, desc: "Reescribe la memoria: -40% ataque y -30% defensa.", quote: "Tu mente es un libro abierto.",
        effects: [{ type: "debuff", stat: "atk", pct: 0.4, turns: 3 }, { type: "debuff", stat: "def", pct: 0.3, turns: 3 }] },
      { id: "pinkdark", name: "Pink Dark Boy", cost: 32, cd: 3, desc: "Tu propia vida como arma: 54 de daño y roba 25 PV.", quote: "¡El siguiente capítulo será tu fin!",
        effects: [{ type: "damage", power: 58 }, { type: "heal", value: 28 }] }
    ]
  },
  {
    id: "kira", name: "Yoshikage Kira", stand: "Killer Queen", part: 4, side: "foe",
    role: "Asesino en serie", color: "#7b3fb8", kanji: "爆", gradient: ["#3a2352", "#0b0713"],
    cry: "¡KILLER QUEEN!",
    lore: "Un oficinista de Morioh con una vida tranquila y un hobby terrible: colecciona manos. Killer Queen convierte cualquier objeto en una bomba.",
    tags: ["explosivo", "jefe"],
    stats: { pw: "A", spd: "B", rng: "E", per: "A", prc: "A", pot: "A" },
    hp: 186, atk: 27, def: 18, spd: 21, sp: 124,
    passive: { name: "Bomba de contacto", desc: "Sus ataques pueden quemar; 10% de daño adicional.", mods: { statusChance: 0.3, dmg: 0.1 } },
    abilities: [
      { id: "touch", name: "Toque explosivo", cost: 8, cd: 0, desc: "28 de daño y 40% de quemar.", quote: "Mi nombre es Yoshikage Kira.",
        effects: [{ type: "damage", power: 28 }, { type: "status", id: "burn", turns: 2, chance: 0.4 }] },
      { id: "sheer", name: "Sheer Heart Attack", cost: 20, cd: 2, desc: "Bomba autónoma: 3 explosiones de 14.", quote: "¡Te encontraré!",
        effects: [{ type: "damage", power: 14, hits: 3 }] },
      { id: "quiet", name: "Vida tranquila", cost: 16, cd: 1, desc: "Se cura 35 PV y +25% defensa.", quote: "Solo quiero dormir en paz.",
        effects: [{ type: "heal", value: 35 }, { type: "buff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "bites", name: "Bites the Dust", cost: 40, cd: 4, desc: "Reinicia el tiempo: recupera el estado del turno anterior y 3 golpes de 16.", quote: "¡Bites the Dust!",
        effects: [{ type: "special", id: "rewind" }, { type: "damage", power: 16, hits: 3 }] }
    ]
  },
  {
    id: "kirabtd", name: "Kira · Bites the Dust", stand: "Killer Queen · Third Bomb", part: 4, side: "foe",
    role: "Jefe de Morioh", color: "#c71f2d", kanji: "刻", gradient: ["#6d1018", "#170305"],
    cry: "¡Bites the Dust! ¡MI OBRA ESTÁ COMPLETA!",
    lore: "Kira con la Tercera Bomba instalada: si el tiempo vuelve atrás, la explosión se repite. La forma más cercana a la inmortalidad de un asesino común.",
    tags: ["explosivo", "jefe", "final"],
    stats: { pw: "A", spd: "A", rng: "E", per: "A", prc: "A", pot: "∞" },
    hp: 196, atk: 27, def: 19, spd: 23, sp: 130,
    passive: { name: "Tercera bomba", desc: "Regenera 8 PV por turno y revive una vez con el 30% de PV.", mods: { regen: 8, revive: 0.3 } },
    abilities: [
      { id: "bomb", name: "Bomba de contacto", cost: 10, cd: 0, desc: "30 de daño y 40% de quemar.", quote: "¡Killer Queen!",
        effects: [{ type: "damage", power: 30 }, { type: "status", id: "burn", turns: 2, chance: 0.4 }] },
      { id: "sheer2", name: "Sheer Heart Attack · Final", cost: 22, cd: 2, desc: "5 explosiones de 11 y -20% defensa.", quote: "¡Nadie puede escapar!",
        effects: [{ type: "damage", power: 11, hits: 5 }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }] },
      { id: "rewindb", name: "Bites the Dust · Reinicio", cost: 34, cd: 3, desc: "Rebobina el tiempo: recupera su estado anterior y limpia estados.", quote: "El tiempo vuelve a empezar.",
        effects: [{ type: "special", id: "rewind" }, { type: "heal", value: 20 }] },
      { id: "third", name: "Tercera Bomba", cost: 44, cd: 4, desc: "80 de daño que ignora escudo y quemadura 3T.", quote: "¡¡MI OBRA ESTÁ COMPLETA!!",
        effects: [{ type: "damage", power: 66, ignoreShield: true }, { type: "status", id: "burn", turns: 3, chance: 1 }] }
    ]
  },
  {
    id: "yukako", name: "Yukako Yamagishi", stand: "Love Deluxe", part: 4, side: "foe",
    role: "Cabello vivo", color: "#7b3fb8", kanji: "髪", gradient: ["#3a2352", "#0b0713"],
    cry: "¡KOICHI ES MÍO!",
    lore: "Enamorada obsesiva de Koichi. Su cabello crece sin límite y atrapa, corta o estrangula: el amor más peligroso de Morioh.",
    tags: ["cabello", "control"],
    stats: { pw: "B", spd: "C", rng: "C", per: "A", prc: "C", pot: "B" },
    hp: 158, atk: 23, def: 14, spd: 17, sp: 116,
    passive: { name: "Cabello infinito", desc: "Sus ataques pueden atrapar; +10% daño.", mods: { dmg: 0.1, statusChance: 0.2 } },
    abilities: [
      { id: "hairwhip", name: "Látigo de cabello", cost: 6, cd: 0, desc: "22 de daño y -20% velocidad.", quote: "¡No mires a otras!",
        effects: [{ type: "damage", power: 22 }, { type: "debuff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "bindhair", name: "Atar", cost: 14, cd: 1, desc: "Atrapa: 18 de daño y 70% de aturdir.", quote: "¡Eres mío!",
        effects: [{ type: "damage", power: 18 }, { type: "status", id: "stun", turns: 1, chance: 0.7 }] },
      { id: "drain2", name: "Absorber vida", cost: 16, cd: 2, desc: "26 de daño y absorbe 20 PV.", quote: "Tu energía es mía.",
        effects: [{ type: "damage", power: 26 }, { type: "heal", value: 20 }] },
      { id: "love", name: "Love Deluxe", cost: 32, cd: 3, desc: "Marea de cabello: 5 golpes de 12 y atrapa.", quote: "¡¡KOICHI!!",
        effects: [{ type: "damage", power: 12, hits: 5 }, { type: "status", id: "stun", turns: 1, chance: 0.4 }] }
    ]
  },
  {
    id: "keicho", name: "Keicho Nijimura", stand: "Bad Company", part: 4, side: "foe",
    role: "Ejército", color: "#7bbf3f", kanji: "軍", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡BAD COMPANY!",
    lore: "El hermano mayor que buscaba matar a su padre con la flecha. Bad Company es un ejército en miniatura con tanques, helicópteros y soldados.",
    tags: ["ejército", "rango"],
    stats: { pw: "B", spd: "C", rng: "A", per: "B", prc: "B", pot: "C" },
    hp: 168, atk: 24, def: 16, spd: 16, sp: 118,
    passive: { name: "Fuego de supresión", desc: "+10% daño y sus ataques múltiples son más precisos.", mods: { dmg: 0.1 } },
    abilities: [
      { id: "squad", name: "Pelotón", cost: 7, cd: 0, desc: "4 soldados de 8.", quote: "¡Bad Company!",
        effects: [{ type: "damage", power: 8, hits: 4 }] },
      { id: "heli", name: "Ataque de helicópteros", cost: 16, cd: 1, desc: "3 ráfagas de 12 y sangrado.", quote: "¡Cielo cubierto!",
        effects: [{ type: "damage", power: 12, hits: 3 }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "tank", name: "Tanque", cost: 18, cd: 2, desc: "35 de daño perforante y -20% defensa.", quote: "¡Fuego de artillería!",
        effects: [{ type: "damage", power: 35, ignoreDef: true }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }] },
      { id: "battalion", name: "Batallón completo", cost: 34, cd: 3, desc: "8 ataques de 8.", quote: "¡¡ADELANTE!!",
        effects: [{ type: "damage", power: 8, hits: 8 }] }
    ]
  },
  {
    id: "akira", name: "Akira Otoishi", stand: "Red Hot Chili Pepper", part: 4, side: "foe",
    role: "Electricidad", color: "#f7c948", kanji: "電", gradient: ["#7a5b12", "#171005"],
    cry: "¡RED HOT CHILI PEPPER!",
    lore: "Guitarrista que robó la flecha para despertar Stands y desafiar a Jotaro. Su Stand viaja por cables eléctricos y se alimenta de la red.",
    tags: ["electricidad", "velocidad"],
    stats: { pw: "A", spd: "A", rng: "B", per: "C", prc: "B", pot: "B" },
    hp: 156, atk: 25, def: 14, spd: 23, sp: 122,
    passive: { name: "Absorber electricidad", desc: "Recupera 10 de energía por turno.", mods: { spRegen: 8 } },
    abilities: [
      { id: "zap", name: "Descarga", cost: 8, cd: 0, desc: "24 de daño y 35% de quemar.", quote: "¡Zzzt!",
        effects: [{ type: "damage", power: 24 }, { type: "status", id: "burn", turns: 2, chance: 0.35 }] },
      { id: "cable", name: "Viaje por cable", cost: 14, cd: 1, desc: "+50% esquiva 1 turno y +20 energía.", quote: "¡Estoy en la red!",
        effects: [{ type: "status", id: "dodgeUp", turns: 1, value: 0.5 }, { type: "sp", value: 20 }] },
      { id: "surge", name: "Sobrecarga", cost: 20, cd: 2, desc: "3 descargas de 14 y -30% precisión.", quote: "¡Se acabó la fiesta!",
        effects: [{ type: "damage", power: 14, hits: 3 }, { type: "status", id: "blind", turns: 2, chance: 0.6 }] },
      { id: "gig", name: "Concierto eléctrico", cost: 36, cd: 3, desc: "70 de daño y roba 25 de energía.", quote: "¡¡ROCK AND ROLL!!",
        effects: [{ type: "damage", power: 62 }, { type: "special", id: "drainSp", value: 25 }] }
    ]
  },
  {
    id: "shigechi", name: "Shigekiyo Yangu", stand: "Harvest", part: 4, side: "foe",
    role: "Enjambre", color: "#c9a227", kanji: "収", gradient: ["#5c4a10", "#121007"],
    cry: "¡HARVEST! ¡DINERO!",
    lore: "El chico avaro que descubrió un Stand de 500 pequeños soldados. Recolectan cualquier cosa… y pueden inyectar objetos dentro del cuerpo.",
    tags: ["enjambre", "recolección"],
    stats: { pw: "C", spd: "B", rng: "A", per: "C", prc: "B", pot: "C" },
    hp: 138, atk: 21, def: 14, spd: 19, sp: 120,
    passive: { name: "Recolectores", desc: "Recupera 8 de energía y 5 PV cada turno.", mods: { spRegen: 8, regen: 3 } },
    abilities: [
      { id: "swarm2", name: "Enjambre de Harvest", cost: 6, cd: 0, desc: "5 picotazos de 5.", quote: "¡Recolecten!",
        effects: [{ type: "damage", power: 5, hits: 5 }] },
      { id: "inject", name: "Inyectar objeto", cost: 15, cd: 1, desc: "24 de daño y 60% de sangrado 3T.", quote: "¡Tengo algo para ti!",
        effects: [{ type: "damage", power: 24 }, { type: "status", id: "bleed", turns: 3, chance: 0.6 }] },
      { id: "loot", name: "Botín", cost: 13, cd: 2, desc: "Roba 30 de energía y se cura 15 PV.", quote: "¡Todo es mío!",
        effects: [{ type: "special", id: "drainSp", value: 30 }, { type: "heal", value: 15 }] },
      { id: "million", name: "Millón de picotazos", cost: 30, cd: 3, desc: "10 golpes de 5.", quote: "¡¡EL DINERO ES MÍO!!",
        effects: [{ type: "damage", power: 5, hits: 8 }] }
    ]
  },
  {
    id: "angelo", name: "Anjuro Katagiri", stand: "Aqua Necklace", part: 4, side: "foe",
    role: "Agua asesina", color: "#3f7bd6", kanji: "水", gradient: ["#1f3f7d", "#080d1c"],
    cry: "¡AQUA NECKLACE!",
    lore: "El criminal que aterrorizó Morioh antes de Josuke. Su Stand es agua líquida que entra por la boca y mata desde dentro.",
    tags: ["agua", "asesino"],
    stats: { pw: "B", spd: "C", rng: "C", per: "A", prc: "B", pot: "C" },
    hp: 164, atk: 23, def: 15, spd: 17, sp: 116,
    passive: { name: "Cuerpo de agua", desc: "Ignora sangrado y recibe 10% menos daño físico.", mods: { immune: ["bleed"], dmgTaken: -0.1 } },
    abilities: [
      { id: "splash2", name: "Chorro", cost: 6, cd: 0, desc: "21 de daño y -15% precisión.", quote: "¡Te ahogarás!",
        effects: [{ type: "damage", power: 21 }, { type: "status", id: "blind", turns: 1, chance: 0.4 }] },
      { id: "inside", name: "Entrar al cuerpo", cost: 16, cd: 1, desc: "26 de daño y veneno 3T.", quote: "Estoy dentro de ti.",
        effects: [{ type: "damage", power: 26 }, { type: "status", id: "poison", turns: 3, chance: 0.85 }] },
      { id: "flood", name: "Inundación", cost: 18, cd: 2, desc: "3 golpes de 12 y -25% velocidad.", quote: "¡Todo se inunda!",
        effects: [{ type: "damage", power: 12, hits: 3 }, { type: "debuff", stat: "spd", pct: 0.25, turns: 2 }] },
      { id: "drown", name: "Ahogar", cost: 30, cd: 3, desc: "48 de daño y 70% de aturdir.", quote: "¡Adiós, Josuke!",
        effects: [{ type: "damage", power: 48 }, { type: "status", id: "stun", turns: 1, chance: 0.7 }] }
    ]
  },
  {
    id: "yuya", name: "Yuya Fungami", stand: "Highway Star", part: 4, side: "foe",
    role: "Cazador", color: "#e6167f", kanji: "追", gradient: ["#6d0c3c", "#17030a"],
    cry: "¡HIGHWAY STAR!",
    lore: "Un chico herido que se alimenta de la energía de las personas a través de su Stand. Highway Star lo persigue todo, sin descanso, sin ruido.",
    tags: ["persecución", "drenaje"],
    stats: { pw: "B", spd: "A", rng: "A", per: "A", prc: "B", pot: "C" },
    hp: 172, atk: 24, def: 14, spd: 22, sp: 120,
    passive: { name: "Cazador implacable", desc: "Absorbe 10 PV por golpe conectado; +10% velocidad.", mods: { lifesteal: 0.1, spd: 0.1 } },
    abilities: [
      { id: "chase", name: "Persecución", cost: 6, cd: 0, desc: "23 de daño y roba 10 de energía.", quote: "¡Te encontraré!",
        effects: [{ type: "damage", power: 23 }, { type: "special", id: "drainSp", value: 10 }] },
      { id: "room", name: "Habitación de la muerte", cost: 17, cd: 1, desc: "30 de daño y veneno 2T.", quote: "¡Sin escapatoria!",
        effects: [{ type: "damage", power: 30 }, { type: "status", id: "poison", turns: 2, chance: 0.7 }] },
      { id: "speed", name: "Velocidad total", cost: 14, cd: 2, desc: "+40% velocidad y +20% ataque 2 turnos.", quote: "¡Nadie es más rápido!",
        effects: [{ type: "buff", stat: "spd", pct: 0.4, turns: 2 }, { type: "buff", stat: "atk", pct: 0.2, turns: 2 }] },
      { id: "drainall", name: "Drenaje total", cost: 32, cd: 3, desc: "50 de daño y absorbe 30 PV.", quote: "¡Tu energía es deliciosa!",
        effects: [{ type: "damage", power: 50 }, { type: "heal", value: 30 }] }
    ]
  }
]);
