/* =========================================================
   PARTE V — GOLDEN WIND (2001)
   Passione: el sueño de un gangster con un sueño.
   ========================================================= */
JOJO.register([
  {
    id: "giorno", name: "Giorno Giovanna", stand: "Gold Experience", part: 5, side: "hero",
    role: "Vida", color: "#f7c948", kanji: "命", gradient: ["#7a5b12", "#171005"],
    cry: "¡MUDA MUDA MUDA!",
    lore: "Hijo de DIO criado en Italia. Quiere convertirse en 'Gang-Star' para cambiar la mafia desde dentro. Su Stand crea vida a partir de la materia.",
    tags: ["vida", "protagonista"],
    stats: { pw: "A", spd: "B", rng: "C", per: "A", prc: "A", pot: "∞" },
    hp: 178, atk: 26, def: 17, spd: 21, sp: 126,
    passive: { name: "Creación de vida", desc: "Recupera 7 PV por turno; sus curas son un 25% más efectivas.", mods: { regen: 7, healBonus: 0.25 } },
    abilities: [
      { id: "muda", name: "MUDA MUDA MUDA", cost: 11, cd: 0, desc: "Ráfaga de 5 golpes de 10.", quote: "¡MUDA MUDA MUDA!",
        effects: [{ type: "damage", power: 10, hits: 5 }] },
      { id: "life", name: "Crear vida", cost: 16, cd: 1, desc: "Crea vida curativa: +45 PV y limpia estados.", quote: "La vida siempre encuentra un camino.",
        effects: [{ type: "heal", value: 45 }, { type: "cleanse" }] },
      { id: "sense", name: "Sentido de la vida", cost: 15, cd: 2, desc: "Percibe el alma: +30% crítico, +20% velocidad.", quote: "Siento cada latido.",
        effects: [{ type: "buff", stat: "crit", pct: 0.3, turns: 3 }, { type: "buff", stat: "spd", pct: 0.2, turns: 3 }] },
      { id: "ger", name: "Gold Experience Requiem", cost: 44, cd: 4, desc: "Anula el próximo ataque rival y devuelve el tiempo: 62 de daño + reinicio de estado.", quote: "¡¡GOLD EXPERIENCE REQUIEM!!",
        effects: [{ type: "special", id: "nullify" }, { type: "special", id: "rewind" }, { type: "damage", power: 62 }] }
    ]
  },
  {
    id: "bucciarati", name: "Bruno Bucciarati", stand: "Sticky Fingers", part: 5, side: "hero",
    role: "Cierres", color: "#3f7bd6", kanji: "縫", gradient: ["#1f3f7d", "#080d1c"],
    cry: "¡ARI ARI ARI!",
    lore: "Capo del equipo de Passione. Su Stand crea cierres que abren cualquier cosa: paredes, cuerpos, dimensiones. Tiene un sentido del honor inquebrantable.",
    tags: ["espacio", "protagonista"],
    stats: { pw: "A", spd: "B", rng: "C", per: "A", prc: "A", pot: "B" },
    hp: 180, atk: 26, def: 18, spd: 20, sp: 122,
    passive: { name: "Cierre táctico", desc: "Recibe 10% menos daño y empieza con escudo de 20.", mods: { dmgTaken: -0.1, shieldStart: 20 } },
    abilities: [
      { id: "ari", name: "ARI ARI ARI", cost: 10, cd: 0, desc: "4 golpes de 11 y 25% de sangrado.", quote: "¡ARI ARI ARI!",
        effects: [{ type: "damage", power: 11, hits: 4 }, { type: "status", id: "bleed", turns: 2, chance: 0.25 }] },
      { id: "zip", name: "Cierre · Borrar espacio", cost: 16, cd: 1, desc: "32 de daño perforante que ignora escudo.", quote: "¡STICKY FINGERS!",
        effects: [{ type: "damage", power: 32, ignoreDef: true, ignoreShield: true }] },
      { id: "open", name: "Abrir el cuerpo", cost: 18, cd: 2, desc: "28 de daño y -30% defensa rival.", quote: "Te abriré en dos.",
        effects: [{ type: "damage", power: 28 }, { type: "debuff", stat: "def", pct: 0.3, turns: 3 }] },
      { id: "arrivederci", name: "Arrivederci", cost: 36, cd: 3, desc: "58 de daño perforante y limpia estados.", quote: "¡ARRIVEDERCI!",
        effects: [{ type: "damage", power: 58, ignoreDef: true }, { type: "cleanse" }] }
    ]
  },
  {
    id: "mista", name: "Guido Mista", stand: "Sex Pistols", part: 5, side: "hero",
    role: "Pistolero", color: "#19cfc4", kanji: "銃", gradient: ["#0c5d59", "#05181a"],
    cry: "¡SEX PISTOLS!",
    lore: "El tirador del equipo, supersticioso hasta el extremo: odia el número 4. Sus seis pequeños Stands controlan las balas en el aire.",
    tags: ["rango", "pistola"],
    stats: { pw: "A", spd: "B", rng: "A", per: "B", prc: "A", pot: "C" },
    hp: 166, atk: 25, def: 14, spd: 20, sp: 118,
    passive: { name: "Superstición del 4", desc: "+20% crítico; nunca usa 4 balas, siempre 5 o más.", mods: { crit: 0.2 } },
    abilities: [
      { id: "shot1", name: "Disparo de Pistols", cost: 7, cd: 0, desc: "2 balas de 13.", quote: "¡Vamos, Pistols!",
        effects: [{ type: "damage", power: 13, hits: 2 }] },
      { id: "ricochet2", name: "Balas dirigidas", cost: 16, cd: 1, desc: "3 balas de 12 que ignoran defensa.", quote: "¡Nadie esquiva esto!",
        effects: [{ type: "damage", power: 12, hits: 3, ignoreDef: true }] },
      { id: "reload", name: "Recargar", cost: 10, cd: 2, desc: "+30 energía y +25% precisión por 2 turnos.", quote: "Cinco balas. Siempre cinco.",
        effects: [{ type: "sp", value: 30 }, { type: "buff", stat: "crit", pct: 0.25, turns: 2 }] },
      { id: "six", name: "Six Bullets", cost: 34, cd: 3, desc: "6 balas de 11 y -25% defensa.", quote: "¡¡SEX PISTOLS!!",
        effects: [{ type: "damage", power: 11, hits: 6 }, { type: "debuff", stat: "def", pct: 0.25, turns: 2 }] }
    ]
  },
  {
    id: "narancia", name: "Narancia Ghirga", stand: "Aerosmith", part: 5, side: "hero",
    role: "Avión de combate", color: "#7bbf3f", kanji: "空", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡AEROSMITH!",
    lore: "El chico impulsivo del equipo. Aerosmith es un avión que detecta el CO2 y bombardea sin piedad: la mejor artillería de Passione.",
    tags: ["rango", "bombardeo"],
    stats: { pw: "A", spd: "B", rng: "A", per: "C", prc: "B", pot: "B" },
    hp: 155, atk: 24, def: 13, spd: 21, sp: 118,
    passive: { name: "Radar de CO2", desc: "+15% precisión; detecta al rival aunque se esconda.", mods: { crit: 0.15 } },
    abilities: [
      { id: "mg2", name: "Ametralladora aérea", cost: 7, cd: 0, desc: "4 balas de 8.", quote: "¡Ríndete!",
        effects: [{ type: "damage", power: 8, hits: 4 }] },
      { id: "bomb", name: "Bomba Aerosmith", cost: 17, cd: 1, desc: "36 de daño y quemadura.", quote: "¡Bomba va!",
        effects: [{ type: "damage", power: 36 }, { type: "status", id: "burn", turns: 2, chance: 0.7 }] },
      { id: "radar", name: "Radar de CO2", cost: 12, cd: 2, desc: "+35% precisión y -30% esquiva rival.", quote: "Respiro tu posición.",
        effects: [{ type: "buff", stat: "crit", pct: 0.35, turns: 3 }, { type: "status", id: "blind", turns: 2, chance: 0.6 }] },
      { id: "raid", name: "Bombardeo total", cost: 33, cd: 3, desc: "6 bombas de 10 y -20% defensa.", quote: "¡¡AEROSMITH!!",
        effects: [{ type: "damage", power: 10, hits: 6 }, { type: "debuff", stat: "def", pct: 0.2, turns: 3 }] }
    ]
  },
  {
    id: "abbacchio", name: "Leone Abbacchio", stand: "Moody Blues", part: 5, side: "hero",
    role: "Replay", color: "#7b3fb8", kanji: "録", gradient: ["#3a2352", "#0b0713"],
    cry: "¡MOODY BLUES!",
    lore: "Ex policía marcado por la culpa. Moody Blues reproduce el pasado de cualquier persona y lugar: el mejor investigador del equipo.",
    tags: ["investigación", "soporte"],
    stats: { pw: "D", spd: "C", rng: "B", per: "A", prc: "A", pot: "C" },
    hp: 174, atk: 23, def: 16, spd: 16, sp: 126,
    passive: { name: "Reproducción", desc: "Copia la última habilidad del rival al empezar el combate.", mods: { spRegen: 9 } },
    abilities: [
      { id: "replay", name: "Reproducir pasado", cost: 8, cd: 0, desc: "18 de daño y roba 15 de energía.", quote: "Veamos qué pasó.",
        effects: [{ type: "damage", power: 22 }, { type: "special", id: "drainSp", value: 15 }] },
      { id: "analyse", name: "Analizar", cost: 12, cd: 1, desc: "Revela y debilita: -30% ataque y -20% defensa.", quote: "Conozco tu pasado.",
        effects: [{ type: "debuff", stat: "atk", pct: 0.3, turns: 3 }, { type: "debuff", stat: "def", pct: 0.2, turns: 3 }] },
      { id: "healreplay", name: "Rebobinar heridas", cost: 16, cd: 2, desc: "Cura 35 PV y +25% defensa.", quote: "Puedo volver atrás.",
        effects: [{ type: "heal", value: 35 }, { type: "buff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "truth", name: "La verdad del pasado", cost: 32, cd: 3, desc: "52 de daño y limpia todos los buffs rivales (debilita 40%).", quote: "¡No puedes escapar de tu historia!",
        effects: [{ type: "damage", power: 58 }, { type: "debuff", stat: "atk", pct: 0.4, turns: 3 }] }
    ]
  },
  {
    id: "fugo", name: "Pannacotta Fugo", stand: "Purple Haze", part: 5, side: "hero",
    role: "Virus", color: "#7b3fb8", kanji: "疫", gradient: ["#3a2352", "#0b0713"],
    cry: "¡PURPLE HAZE!",
    lore: "El genio del equipo, y el más inestable. Purple Haze libera un virus que devora la carne en segundos: un arma que también amenaza a su portador.",
    tags: ["virus", "peligro"],
    stats: { pw: "∞", spd: "C", rng: "E", per: "D", prc: "B", pot: "B" },
    hp: 152, atk: 27, def: 13, spd: 16, sp: 120,
    passive: { name: "Veneno propio", desc: "+20% daño, pero pierde 5 PV por turno.", mods: { dmg: 0.2, selfDamage: 5 } },
    abilities: [
      { id: "hazeblow", name: "Puñetazo viral", cost: 8, cd: 0, desc: "26 de daño y veneno 2T.", quote: "¡No te acerques!",
        effects: [{ type: "damage", power: 26 }, { type: "status", id: "poison", turns: 2, chance: 0.8 }] },
      { id: "virus", name: "Nube de virus", cost: 18, cd: 1, desc: "24 de daño y veneno 4T garantizado.", quote: "¡Se disuelve!",
        effects: [{ type: "damage", power: 24 }, { type: "status", id: "poison", turns: 4, chance: 1 }] },
      { id: "ragefugo", name: "Ira contenida", cost: 15, cd: 2, desc: "+35% ataque y +25% crítico por 3 turnos.", quote: "No puedo controlarlo…",
        effects: [{ type: "buff", stat: "atk", pct: 0.35, turns: 3 }, { type: "buff", stat: "crit", pct: 0.25, turns: 3 }] },
      { id: "purpleult", name: "Purple Haze · Colapso", cost: 36, cd: 3, desc: "60 de daño y veneno 3T; el virus se expande.", quote: "¡¡PURPLE HAZE!!",
        effects: [{ type: "damage", power: 60 }, { type: "status", id: "poison", turns: 3, chance: 1 }, { type: "debuff", stat: "def", pct: 0.3, turns: 3 }] }
    ]
  },
  {
    id: "trish", name: "Trish Una", stand: "Spice Girl", part: 5, side: "hero",
    role: "Ablandar", color: "#e6167f", kanji: "軟", gradient: ["#6d0c3c", "#17030a"],
    cry: "¡WANNABE!",
    lore: "La hija del Boss. Al principio solo una carga que proteger; al final, una luchadora que descubrió su propio Stand y su propio valor.",
    tags: ["soporte", "defensa"],
    stats: { pw: "B", spd: "C", rng: "D", per: "A", prc: "C", pot: "A" },
    hp: 172, atk: 24, def: 17, spd: 17, sp: 120,
    passive: { name: "Ablandar", desc: "Recibe 15% menos daño: su cuerpo se vuelve elástico.", mods: { dmgTaken: -0.15 } },
    abilities: [
      { id: "soften", name: "WANNABE", cost: 8, cd: 0, desc: "Ablanda el ataque: 20 de daño y -20% ataque rival.", quote: "¡Wannabe!",
        effects: [{ type: "damage", power: 26 }, { type: "debuff", stat: "atk", pct: 0.2, turns: 2 }] },
      { id: "elastic", name: "Cuerpo elástico", cost: 14, cd: 1, desc: "Barrera de 45 PV y limpia estados.", quote: "No me vas a romper.",
        effects: [{ type: "shield", value: 45, turns: 2 }, { type: "cleanse" }] },
      { id: "rebound", name: "Rebote elástico", cost: 18, cd: 2, desc: "Devuelve el daño: reflejo 40% por 2 turnos y +25% defensa.", quote: "¡Devuélvelo!",
        effects: [{ type: "status", id: "reflect", turns: 2, value: 0.4 }, { type: "buff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "spiceult", name: "Spice Girl · Determinación", cost: 32, cd: 3, desc: "48 de daño y cura 30 PV.", quote: "¡No soy la hija de nadie!",
        effects: [{ type: "damage", power: 58 }, { type: "heal", value: 30 }] }
    ]
  },
  {
    id: "diavolo", name: "Diavolo", stand: "King Crimson", part: 5, side: "foe",
    role: "Jefe final", color: "#c71f2d", kanji: "王", gradient: ["#6d1018", "#170305"],
    cry: "¡KING CRIMSON!",
    lore: "El Boss de Passione. King Crimson borra el tiempo: todo lo que ocurre en esos segundos desaparece, y solo Diavolo recuerda el resultado.",
    tags: ["tiempo", "jefe", "final"],
    stats: { pw: "A", spd: "A", rng: "C", per: "A", prc: "A", pot: "A" },
    hp: 188, atk: 25, def: 19, spd: 24, sp: 132,
    passive: { name: "Epitafio", desc: "Ve el futuro: +15% esquiva y +15% crítico.", mods: { dodge: 0.1, crit: 0.12 } },
    abilities: [
      { id: "muda2", name: "MUDA MUDA", cost: 12, cd: 0, desc: "Ráfaga de King Crimson: 5 golpes de 11.", quote: "¡MUDA MUDA MUDA!",
        effects: [{ type: "damage", power: 11, hits: 5 }] },
      { id: "epitaph", name: "Epitafio", cost: 16, cd: 1, desc: "Ve 10 segundos: +40% crítico y -30% precisión rival.", quote: "Ya vi cómo termina esto.",
        effects: [{ type: "buff", stat: "crit", pct: 0.25, turns: 3 }, { type: "status", id: "blind", turns: 2, chance: 0.7 }] },
      { id: "erasure", name: "Borrar el tiempo", cost: 30, cd: 3, desc: "Borra su turno: invulnerable 1 turno y el siguiente ataque es crítico.", quote: "¡KING CRIMSON!",
        effects: [{ type: "special", id: "erase", turns: 1 }] },
      { id: "crimsonult", name: "El final del Boss", cost: 42, cd: 4, desc: "78 de daño que ignora defensa y escudo.", quote: "¡Nadie puede escapar de su destino!",
        effects: [{ type: "damage", power: 62, ignoreDef: true, ignoreShield: true }] }
    ]
  },
  {
    id: "risotto", name: "Risotto Nero", stand: "Metallica", part: 5, side: "foe",
    role: "Cuchillas internas", color: "#8f887e", kanji: "鉄", gradient: ["#4b4a45", "#0c0c0b"],
    cry: "¡METALLICA!",
    lore: "El líder de La Squadra Esecuzioni. Metallica crea objetos de hierro dentro del cuerpo del enemigo: cuchillas que salen desde dentro.",
    tags: ["hierro", "asesino"],
    stats: { pw: "A", spd: "B", rng: "D", per: "A", prc: "A", pot: "B" },
    hp: 186, atk: 28, def: 16, spd: 20, sp: 124,
    passive: { name: "Camuflaje", desc: "20% de esquivar y sus ataques ignoran el 30% de la defensa.", mods: { dodge: 0.2, dmg: 0.1 } },
    abilities: [
      { id: "blades2", name: "Cuchillas internas", cost: 8, cd: 0, desc: "26 de daño perforante y sangrado.", quote: "El hierro está en tu sangre.",
        effects: [{ type: "damage", power: 26, ignoreDef: true }, { type: "status", id: "bleed", turns: 2, chance: 0.6 }] },
      { id: "scissors", name: "Tijeras de hierro", cost: 18, cd: 1, desc: "34 de daño y -30% defensa.", quote: "¡Corte!",
        effects: [{ type: "damage", power: 34 }, { type: "debuff", stat: "def", pct: 0.3, turns: 3 }] },
      { id: "hidden", name: "Desaparecer", cost: 14, cd: 2, desc: "+50% esquiva por 2 turnos y +20% ataque.", quote: "No sabes dónde estoy.",
        effects: [{ type: "status", id: "dodgeUp", turns: 2, value: 0.5 }, { type: "buff", stat: "atk", pct: 0.2, turns: 2 }] },
      { id: "metalstorm", name: "Tormenta de metal", cost: 36, cd: 3, desc: "6 cuchillas de 10 que ignoran defensa.", quote: "¡¡METALLICA!!",
        effects: [{ type: "damage", power: 10, hits: 6, ignoreDef: true }] }
    ]
  },
  {
    id: "prosciutto", name: "Prosciutto", stand: "Grateful Dead", part: 5, side: "foe",
    role: "Envejecimiento", color: "#c9a227", kanji: "老", gradient: ["#5c4a10", "#121007"],
    cry: "¡GRATEFUL DEAD!",
    lore: "Ejecutor de La Squadra. Grateful Dead envejece a todo el que toca: cuanto más cerca del cuerpo, más rápido se consume la vida.",
    tags: ["envejecimiento", "debuff"],
    stats: { pw: "B", spd: "B", rng: "E", per: "A", prc: "B", pot: "C" },
    hp: 172, atk: 24, def: 16, spd: 18, sp: 118,
    passive: { name: "Aura de envejecimiento", desc: "Sus debuffs duran +1 turno y siempre aplica sangrado.", mods: { statusPlus: 1, statusChance: 0.25 } },
    abilities: [
      { id: "age", name: "Toque de vejez", cost: 6, cd: 0, desc: "22 de daño y -25% velocidad.", quote: "Envejece.",
        effects: [{ type: "damage", power: 22 }, { type: "debuff", stat: "spd", pct: 0.25, turns: 3 }] },
      { id: "grateful", name: "Grateful Dead", cost: 18, cd: 2, desc: "30 de daño y -30% ataque por 4 turnos.", quote: "¡Nadie envejece más rápido!",
        effects: [{ type: "damage", power: 30 }, { type: "debuff", stat: "atk", pct: 0.3, turns: 4 }] },
      { id: "grip", name: "Agarre", cost: 14, cd: 1, desc: "20 de daño y 65% de aturdir.", quote: "No te sueltes.",
        effects: [{ type: "damage", power: 20 }, { type: "status", id: "stun", turns: 1, chance: 0.65 }] },
      { id: "decay", name: "Descomposición", cost: 34, cd: 3, desc: "52 de daño, veneno 3T y -35% defensa.", quote: "¡Todo se consume!",
        effects: [{ type: "damage", power: 52 }, { type: "status", id: "poison", turns: 3, chance: 0.9 }, { type: "debuff", stat: "def", pct: 0.35, turns: 3 }] }
    ]
  },
  {
    id: "ghiaccio", name: "Ghiaccio", stand: "White Album", part: 5, side: "foe",
    role: "Armadura de hielo", color: "#6be3ff", kanji: "氷", gradient: ["#1a4b5c", "#05141a"],
    cry: "¡WHITE ALBUM!",
    lore: "El ejecutor más ruidoso de La Squadra. White Album lo envuelve en una armadura de hielo absoluto que congela todo lo que toca.",
    tags: ["hielo", "tanque"],
    stats: { pw: "B", spd: "B", rng: "E", per: "A", prc: "B", pot: "C" },
    hp: 170, atk: 23, def: 16, spd: 19, sp: 118,
    passive: { name: "Hielo absoluto", desc: "Recibe 15% menos daño; sus ataques congelan.", mods: { dmgTaken: -0.1, statusChance: 0.25 } },
    abilities: [
      { id: "ice", name: "Patada de hielo", cost: 6, cd: 0, desc: "23 de daño y -20% velocidad.", quote: "¡Ssssh!",
        effects: [{ type: "damage", power: 23 }, { type: "debuff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "freeze2", name: "Congelar", cost: 16, cd: 1, desc: "24 de daño y 60% de congelar 1T.", quote: "¡Quédate quieto!",
        effects: [{ type: "damage", power: 24 }, { type: "status", id: "freeze", turns: 1, chance: 0.6 }] },
      { id: "armor2", name: "Armadura White Album", cost: 15, cd: 2, desc: "Barrera de 55 PV y +30% defensa.", quote: "Soy invulnerable.",
        effects: [{ type: "shield", value: 38, turns: 3 }, { type: "buff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "absolute", name: "Cero absoluto", cost: 34, cd: 3, desc: "54 de daño y 75% de congelar 1T.", quote: "¡¡WHITE ALBUM!!",
        effects: [{ type: "damage", power: 46 }, { type: "status", id: "freeze", turns: 1, chance: 0.7 }] }
    ]
  },
  {
    id: "melone", name: "Melone", stand: "Baby Face", part: 5, side: "foe",
    role: "Homúnculo", color: "#7b3fb8", kanji: "誕", gradient: ["#3a2352", "#0b0713"],
    cry: "¡BABY FACE!",
    lore: "El ejecutor que crea vida con su Stand: homúnculos que persiguen a su presa sin descanso. Un artista de la crueldad.",
    tags: ["creación", "persecución"],
    stats: { pw: "B", spd: "A", rng: "A", per: "B", prc: "A", pot: "A" },
    hp: 158, atk: 24, def: 14, spd: 21, sp: 122,
    passive: { name: "Creación de homúnculos", desc: "+10% ataque cada 2 turnos y +8 de energía por turno.", mods: { stackAtk: 0.05, spRegen: 8 } },
    abilities: [
      { id: "baby", name: "Baby Face ataca", cost: 7, cd: 0, desc: "24 de daño y -20% defensa.", quote: "Mi hijo te encontrará.",
        effects: [{ type: "damage", power: 24 }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }] },
      { id: "spawn", name: "Crear homúnculo", cost: 16, cd: 1, desc: "+25% ataque y +25% velocidad por 3 turnos.", quote: "Nace. Crece. Caza.",
        effects: [{ type: "buff", stat: "atk", pct: 0.25, turns: 3 }, { type: "buff", stat: "spd", pct: 0.25, turns: 3 }] },
      { id: "chase2", name: "Persecución", cost: 18, cd: 2, desc: "32 de daño y veneno 2T.", quote: "No hay escape posible.",
        effects: [{ type: "damage", power: 32 }, { type: "status", id: "poison", turns: 2, chance: 0.8 }] },
      { id: "homunculus", name: "Homúnculo perfecto", cost: 34, cd: 3, desc: "56 de daño y absorbe 25 PV.", quote: "¡¡BABY FACE!!",
        effects: [{ type: "damage", power: 56 }, { type: "heal", value: 25 }] }
    ]
  },
  {
    id: "illuso", name: "Illuso", stand: "Man in the Mirror", part: 5, side: "foe",
    role: "Espejo", color: "#3f7bd6", kanji: "鏡", gradient: ["#1f3f7d", "#080d1c"],
    cry: "¡MAN IN THE MIRROR!",
    lore: "El ejecutor que arrastra a sus víctimas al mundo del espejo, donde solo él puede usar su Stand. Aislamiento perfecto, muerte garantizada.",
    tags: ["espejo", "control"],
    stats: { pw: "C", spd: "B", rng: "C", per: "B", prc: "B", pot: "C" },
    hp: 154, atk: 21, def: 15, spd: 19, sp: 122,
    passive: { name: "Mundo de espejos", desc: "18% de esquiva y +15% daño cuando ataca desde el espejo.", mods: { dodge: 0.12, dmg: 0.1 } },
    abilities: [
      { id: "mirrorslash", name: "Corte desde el espejo", cost: 6, cd: 0, desc: "22 de daño y 30% de sangrado.", quote: "Te veo desde el otro lado.",
        effects: [{ type: "damage", power: 22 }, { type: "status", id: "bleed", turns: 2, chance: 0.3 }] },
      { id: "pull", name: "Arrastrar al espejo", cost: 17, cd: 1, desc: "28 de daño y 70% de aturdir.", quote: "¡Ven conmigo!",
        effects: [{ type: "damage", power: 28 }, { type: "status", id: "stun", turns: 1, chance: 0.7 }] },
      { id: "hide", name: "Ocultarse", cost: 13, cd: 2, desc: "+60% esquiva 1 turno y +20 energía.", quote: "Aquí no puedes alcanzarme.",
        effects: [{ type: "status", id: "dodgeUp", turns: 1, value: 0.6 }, { type: "sp", value: 20 }] },
      { id: "mirrorlock", name: "Encierro de espejos", cost: 32, cd: 3, desc: "48 de daño; el rival no puede curarse (-40% ataque).", quote: "¡No hay salida!",
        effects: [{ type: "damage", power: 48 }, { type: "debuff", stat: "atk", pct: 0.4, turns: 3 }] }
    ]
  },
  {
    id: "formaggio", name: "Formaggio", stand: "Little Feet", part: 5, side: "foe",
    role: "Encogimiento", color: "#7bbf3f", kanji: "縮", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡LITTLE FEET!",
    lore: "El ejecutor que encoge a sus víctimas hasta que desaparecen. Un hombre pequeño con un Stand que hace todo pequeño… excepto su crueldad.",
    tags: ["encogimiento", "debuff"],
    stats: { pw: "C", spd: "A", rng: "E", per: "B", prc: "C", pot: "B" },
    hp: 154, atk: 21, def: 14, spd: 22, sp: 116,
    passive: { name: "Pequeño pero letal", desc: "+20% esquiva; sus debuffs reducen mucho más.", mods: { dodge: 0.2 } },
    abilities: [
      { id: "shrink", name: "Encoger", cost: 7, cd: 0, desc: "18 de daño y -30% ataque.", quote: "¡Cada vez más pequeño!",
        effects: [{ type: "damage", power: 18 }, { type: "debuff", stat: "atk", pct: 0.3, turns: 3 }] },
      { id: "scurry", name: "Escabullirse", cost: 12, cd: 1, desc: "+50% esquiva 1 turno y -25% velocidad rival.", quote: "¡Ni me ves!",
        effects: [{ type: "status", id: "dodgeUp", turns: 1, value: 0.5 }, { type: "debuff", stat: "spd", pct: 0.25, turns: 2 }] },
      { id: "needle", name: "Alfiler gigante", cost: 16, cd: 2, desc: "30 de daño perforante.", quote: "Para ti, esto es enorme.",
        effects: [{ type: "damage", power: 30, ignoreDef: true }] },
      { id: "tiny", name: "Little Feet · Final", cost: 30, cd: 3, desc: "44 de daño y -45% ataque por 3 turnos.", quote: "¡Desaparece del mundo!",
        effects: [{ type: "damage", power: 44 }, { type: "debuff", stat: "atk", pct: 0.45, turns: 3 }] }
    ]
  },
  {
    id: "cioccolata", name: "Cioccolata", stand: "Green Day", part: 5, side: "foe",
    role: "Moho", color: "#7bbf3f", kanji: "菌", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡GREEN DAY!",
    lore: "El exmédico que disfruta de la muerte ajena. Green Day libera un moho que devora a todo el que desciende: cuanto más baja la altura, más rápido muere.",
    tags: ["moho", "veneno", "jefe"],
    stats: { pw: "A", spd: "C", rng: "A", per: "A", prc: "B", pot: "A" },
    hp: 184, atk: 26, def: 16, spd: 17, sp: 126,
    passive: { name: "Moho descendente", desc: "Sus venenos hacen +30% de daño y duran más.", mods: { statusPlus: 1, dmg: 0.1 } },
    abilities: [
      { id: "mold", name: "Moho", cost: 7, cd: 0, desc: "22 de daño y veneno 3T.", quote: "¡Desciende!",
        effects: [{ type: "damage", power: 22 }, { type: "status", id: "poison", turns: 3, chance: 0.85 }] },
      { id: "spores", name: "Esporas", cost: 18, cd: 1, desc: "3 nubes de 12 y -25% defensa.", quote: "¡Todo se cubre de verde!",
        effects: [{ type: "damage", power: 12, hits: 3 }, { type: "debuff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "moldwall", name: "Muro de moho", cost: 16, cd: 2, desc: "Barrera de 50 PV y +25% defensa.", quote: "Mi cuerpo es moho.",
        effects: [{ type: "shield", value: 50, turns: 2 }, { type: "buff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "city", name: "Ciudad de moho", cost: 36, cd: 3, desc: "56 de daño y veneno 4T; +50% si ya estaba envenenado.", quote: "¡¡GREEN DAY!!",
        effects: [{ type: "damage", power: 56, bonusVsStatus: { id: "poison", mult: 1.5 } }, { type: "status", id: "poison", turns: 4, chance: 1 }] }
    ]
  },
  {
    id: "secco", name: "Secco", stand: "Oasis", part: 5, side: "foe",
    role: "Licuado del suelo", color: "#c9a227", kanji: "泥", gradient: ["#5c4a10", "#121007"],
    cry: "¡OASIS!",
    lore: "El compañero fiel de Cioccolata. Oasis convierte el suelo en barro y lo atraviesa como un pez: si estás de pie, ya estás atrapado.",
    tags: ["tierra", "movilidad"],
    stats: { pw: "A", spd: "B", rng: "E", per: "B", prc: "C", pot: "C" },
    hp: 162, atk: 22, def: 17, spd: 20, sp: 120,
    passive: { name: "Nadar en la tierra", desc: "12% de esquiva y +12% daño cuando ataca desde el suelo.", mods: { dodge: 0.08, dmg: 0.12 } },
    abilities: [
      { id: "mud", name: "Barro", cost: 6, cd: 0, desc: "24 de daño y -20% velocidad.", quote: "¡El suelo es mío!",
        effects: [{ type: "damage", power: 24 }, { type: "debuff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "swim", name: "Nadar bajo tierra", cost: 14, cd: 1, desc: "+45% esquiva 1 turno y +15 energía.", quote: "¡Aquí abajo!",
        effects: [{ type: "status", id: "dodgeUp", turns: 1, value: 0.45 }, { type: "sp", value: 15 }] },
      { id: "sink", name: "Hundir", cost: 18, cd: 2, desc: "28 de daño y 65% de aturdir.", quote: "Te hundes conmigo.",
        effects: [{ type: "damage", power: 28 }, { type: "status", id: "stun", turns: 1, chance: 0.65 }] },
      { id: "mudslide", name: "Alud de barro", cost: 34, cd: 3, desc: "54 de daño y -35% defensa.", quote: "¡¡OASIS!!",
        effects: [{ type: "damage", power: 50 }, { type: "debuff", stat: "def", pct: 0.35, turns: 3 }] }
    ]
  }
]);
