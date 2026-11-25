/* =========================================================
   PARTE II — BATTLE TENDENCY (1938-39)
   Hamon avanzado contra los Hombres del Pilar.
   ========================================================= */
JOJO.register([
  {
    id: "joseph", name: "Joseph Joestar", stand: "Hamon · Astucia", part: 2, side: "hero",
    role: "Tramposo Hamon", color: "#19cfc4", kanji: "策", gradient: ["#0f6f6a", "#071a1b"],
    cry: "¡TU PRÓXIMA FRASE ES...!",
    lore: "Nieto de Jonathan. Peleador callejero de Nueva York que improvisa, miente y gana. Su verdadero poder es prever el siguiente movimiento del rival.",
    tags: ["hamon", "estratega"],
    stats: { pw: "B", spd: "B", rng: "C", per: "A", prc: "A", pot: "A" },
    hp: 168, atk: 22, def: 16, spd: 20, sp: 115,
    passive: { name: "Tu próxima frase es...", desc: "+15% crítico y 12% de esquivar: siempre un paso adelante.", mods: { crit: 0.15, dodge: 0.12 } },
    abilities: [
      { id: "clacker", name: "Clacker Volley", cost: 8, cd: 0, desc: "Bolas metálicas con Hamon: 3 impactos de 9.", quote: "¡Clacker Boomerang!",
        effects: [{ type: "damage", power: 9, hits: 3, element: "hamon" }] },
      { id: "predict", name: "Tu próxima frase es…", cost: 14, cd: 1, desc: "Predice al rival: +35% crítico y -30% precisión enemiga.", quote: "…¡'cómo lo sabías'!",
        effects: [{ type: "buff", stat: "crit", pct: 0.35, turns: 3 }, { type: "status", id: "blind", turns: 2, chance: 0.8 }] },
      { id: "tommy", name: "Ametralladora Thompson", cost: 18, cd: 2, desc: "Ráfaga de 5 balas de 8 y sangrado.", quote: "¡Esto no es honorable, pero funciona!",
        effects: [{ type: "damage", power: 8, hits: 5 }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "final", name: "Ripple Overdrive Final", cost: 36, cd: 3, desc: "Hamon concentrado: 60 de daño y cura 30 PV.", quote: "¡Esto es el Hamon de los Joestar!",
        effects: [{ type: "damage", power: 60, element: "hamon" }, { type: "heal", value: 30 }] }
    ]
  },
  {
    id: "caesar", name: "Caesar A. Zeppeli", stand: "Burbujas de Hamon", part: 2, side: "hero",
    role: "Hamon burbuja", color: "#3f7bd6", kanji: "泡", gradient: ["#22407a", "#08101f"],
    cry: "¡BURBUJAS DE HAMON!",
    lore: "Nieto de Will Zeppeli. Pelea con burbujas cargadas de Hamon que cortan como cuchillas y controlan el campo de batalla.",
    tags: ["hamon"],
    stats: { pw: "B", spd: "B", rng: "C", per: "B", prc: "A", pot: "B" },
    hp: 156, atk: 21, def: 14, spd: 18, sp: 118,
    passive: { name: "Burbujas defensivas", desc: "Empieza con escudo de 30 y recupera 5 de energía por turno.", mods: { shieldStart: 30, spRegen: 5 } },
    abilities: [
      { id: "bubble", name: "Bubble Cutter", cost: 6, cd: 0, desc: "Burbujas afiladas: 2 cortes de 12.", quote: "¡Burbujas de Hamon!",
        effects: [{ type: "damage", power: 12, hits: 2, element: "hamon" }] },
      { id: "lens", name: "Bubble Lens", cost: 16, cd: 1, desc: "Lente de aire: 30 de daño y -25% defensa rival.", quote: "La luz del sol en mis manos.",
        effects: [{ type: "damage", power: 30, element: "hamon" }, { type: "debuff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "wall", name: "Muro de burbujas", cost: 15, cd: 2, desc: "Barrera de 50 PV y limpia estados.", quote: "No pasarán.",
        effects: [{ type: "shield", value: 50, turns: 2 }, { type: "cleanse" }] },
      { id: "finalbubble", name: "Burbuja Final", cost: 34, cd: 3, desc: "Explosión de Hamon: 3 golpes de 20 y aturde.", quote: "¡Por el honor de los Zeppeli!",
        effects: [{ type: "damage", power: 20, hits: 3, element: "hamon" }, { type: "status", id: "stun", turns: 1, chance: 0.4 }] }
    ]
  },
  {
    id: "lisa", name: "Lisa Lisa", stand: "Bufanda Satiporoja", part: 2, side: "hero",
    role: "Maestra Hamon", color: "#e6167f", kanji: "師", gradient: ["#6d0c3c", "#16030c"],
    cry: "¡Aprende, Joseph!",
    lore: "Maestra del Hamon en Venecia y madre secreta de Joseph. Su bufanda de 1000 años conduce el Hamon como un látigo de luz.",
    tags: ["hamon", "maestra"],
    stats: { pw: "B", spd: "A", rng: "C", per: "A", prc: "A", pot: "B" },
    hp: 158, atk: 23, def: 14, spd: 21, sp: 120,
    passive: { name: "Disciplina absoluta", desc: "+10% daño y empieza con 20 de energía extra.", mods: { dmg: 0.1, spStart: 20 } },
    abilities: [
      { id: "whip", name: "Látigo Satiporoja", cost: 7, cd: 0, desc: "24 de daño y 30% de sangrado.", quote: "El Hamon fluye por la seda.",
        effects: [{ type: "damage", power: 24, element: "hamon" }, { type: "status", id: "bleed", turns: 2, chance: 0.3 }] },
      { id: "snake", name: "Snake Muffler", cost: 16, cd: 1, desc: "Serpiente de seda: 20 de daño y aturde.", quote: "¡Muerde!",
        effects: [{ type: "damage", power: 20, element: "hamon" }, { type: "status", id: "stun", turns: 1, chance: 0.45 }] },
      { id: "flow", name: "Flujo de Hamon", cost: 18, cd: 2, desc: "Cura 35 PV y +30% ataque 3 turnos.", quote: "Respira desde el diafragma.",
        effects: [{ type: "heal", value: 35 }, { type: "buff", stat: "atk", pct: 0.3, turns: 3 }] },
      { id: "judgement", name: "Juicio de la maestra", cost: 34, cd: 3, desc: "Golpe de Hamon: 58 de daño perforante.", quote: "Has aprendido bien.",
        effects: [{ type: "damage", power: 58, element: "hamon", ignoreDef: true }] }
    ]
  },
  {
    id: "stroheim", name: "Rudol von Stroheim", stand: "Cuerpo cyborg nazi", part: 2, side: "hero",
    role: "Cyborg militar", color: "#8f887e", kanji: "機", gradient: ["#4b4a45", "#0c0c0b"],
    cry: "¡¡ALEMANIA ES LA MEJOR DEL MUNDO!!",
    lore: "Oficial alemán reconstruido como cyborg tras ser destrozado por Santviento. Su cuerpo es un arsenal y su orgullo, una ametralladora.",
    tags: ["cyborg", "tanque"],
    stats: { pw: "A", spd: "D", rng: "C", per: "A", prc: "C", pot: "C" },
    hp: 190, atk: 25, def: 19, spd: 12, sp: 110,
    passive: { name: "Ciencia alemana", desc: "Recibe 12% menos daño; +10% daño con armas.", mods: { dmgTaken: -0.12, dmg: 0.1 } },
    abilities: [
      { id: "mg", name: "Ametralladora de brazo", cost: 8, cd: 0, desc: "5 balas de 8.", quote: "¡Fuego!",
        effects: [{ type: "damage", power: 8, hits: 5 }] },
      { id: "laser", name: "Láser ocular", cost: 16, cd: 1, desc: "34 de daño perforante.", quote: "¡Tecnología superior!",
        effects: [{ type: "damage", power: 34, ignoreDef: true }] },
      { id: "armor", name: "Blindaje de acero", cost: 14, cd: 2, desc: "Barrera de 55 PV y +25% defensa.", quote: "Soy invencible.",
        effects: [{ type: "shield", value: 55, turns: 3 }, { type: "buff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "ultimate", name: "Cañón de brazo", cost: 32, cd: 3, desc: "Descarga masiva: 55 de daño y -20% defensa rival.", quote: "¡¡DEUTSCHLAND!!",
        effects: [{ type: "damage", power: 55 }, { type: "debuff", stat: "def", pct: 0.2, turns: 3 }] }
    ]
  },
  {
    id: "santana", name: "Santviento", stand: "Hombre del Pilar", part: 2, side: "foe",
    role: "Pilar absorbente", color: "#7bbf3f", kanji: "食", gradient: ["#2f5a12", "#0a1205"],
    cry: "…",
    lore: "El primero de los Hombres del Pilar en despertar. Absorbe carne con las costillas, se desarma el cuerpo y solo busca alimento.",
    tags: ["pillar", "absorción"],
    stats: { pw: "A", spd: "B", rng: "D", per: "A", prc: "C", pot: "B" },
    hp: 168, atk: 21, def: 18, spd: 17, sp: 112,
    passive: { name: "Absorción de carne", desc: "Absorbe 10 PV por cada golpe que conecta.", mods: { lifesteal: 0.08 } },
    abilities: [
      { id: "ribs", name: "Costillas devoradoras", cost: 6, cd: 0, desc: "27 de daño y absorbe 12 PV.", quote: "Hambre.",
        effects: [{ type: "damage", power: 27 }, { type: "heal", value: 12 }] },
      { id: "blade", name: "Brazo de sable", cost: 15, cd: 1, desc: "33 de daño y sangrado 2T.", quote: "…",
        effects: [{ type: "damage", power: 33 }, { type: "status", id: "bleed", turns: 2, chance: 0.7 }] },
      { id: "absorb", name: "Absorción total", cost: 18, cd: 2, desc: "Drena 20 PV y -30% ataque rival.", quote: "Tu cuerpo es alimento.",
        effects: [{ type: "damage", power: 22 }, { type: "heal", value: 20 }, { type: "debuff", stat: "atk", pct: 0.3, turns: 2 }] },
      { id: "rage", name: "Furia del Pilar", cost: 32, cd: 3, desc: "52 de daño y entra en frenesí: +30% ataque.", quote: "¡¡GAAAH!!",
        effects: [{ type: "damage", power: 52 }, { type: "buff", stat: "atk", pct: 0.3, turns: 3 }] }
    ]
  },
  {
    id: "esidisi", name: "Esidisi", stand: "Sangre hirviente", part: 2, side: "foe",
    role: "Pilar de fuego", color: "#e6167f", kanji: "炎", gradient: ["#6d0c3c", "#180409"],
    cry: "¡BWAHAHAHA!",
    lore: "Hombre del Pilar del modo fuego. Hierve su propia sangre para derretir todo lo que toca, y llora como un niño cuando pierde.",
    tags: ["pillar", "fuego"],
    stats: { pw: "A", spd: "B", rng: "C", per: "B", prc: "C", pot: "B" },
    hp: 182, atk: 26, def: 16, spd: 18, sp: 116,
    passive: { name: "Sangre ardiente", desc: "Sus golpes aplican quemadura; +10% daño.", mods: { dmg: 0.1, statusChance: 0.25 } },
    abilities: [
      { id: "boil", name: "Sangre hirviente", cost: 7, cd: 0, desc: "25 de daño y 50% de quemar.", quote: "¡Hierve!",
        effects: [{ type: "damage", power: 25 }, { type: "status", id: "burn", turns: 3, chance: 0.5 }] },
      { id: "flame", name: "Modo fuego", cost: 16, cd: 1, desc: "34 de daño y +25% ataque 3 turnos.", quote: "¡El fuego es mi sangre!",
        effects: [{ type: "damage", power: 34 }, { type: "buff", stat: "atk", pct: 0.25, turns: 3 }] },
      { id: "veins", name: "Venas ardientes", cost: 20, cd: 2, desc: "3 golpes de 13 y quemadura garantizada.", quote: "¡Todo arde!",
        effects: [{ type: "damage", power: 13, hits: 3 }, { type: "status", id: "burn", turns: 3, chance: 1 }] },
      { id: "eruption", name: "Erupción", cost: 34, cd: 3, desc: "58 de daño; +50% si el rival está quemado.", quote: "¡¡ARRANCA SU CABEZA!!",
        effects: [{ type: "damage", power: 58, bonusVsStatus: { id: "burn", mult: 1.5 } }] }
    ]
  },
  {
    id: "wamuu", name: "Wamuu", stand: "Modo Viento · Sandstorm", part: 2, side: "foe",
    role: "Guerrero del viento", color: "#19cfc4", kanji: "風", gradient: ["#0c5d59", "#05181a"],
    cry: "¡HOLY SANDSTORM!",
    lore: "El guerrero más honorable de los Hombres del Pilar. Ama el combate por encima de todo y respeta a quien le da una pelea digna.",
    tags: ["pillar", "viento", "jefe"],
    stats: { pw: "A", spd: "A", rng: "C", per: "B", prc: "A", pot: "A" },
    hp: 172, atk: 24, def: 17, spd: 22, sp: 120,
    passive: { name: "Modo viento", desc: "15% de esquivar y +10% velocidad efectiva.", mods: { dodge: 0.1, spd: 0.1 } },
    abilities: [
      { id: "sand", name: "Tormenta de arena", cost: 6, cd: 0, desc: "3 golpes de 9 y -15% precisión.", quote: "¡Holy Sandstorm!",
        effects: [{ type: "damage", power: 9, hits: 3 }, { type: "status", id: "blind", turns: 1, chance: 0.4 }] },
      { id: "vortex", name: "Vórtice de vacío", cost: 17, cd: 1, desc: "36 de daño y atrae: -30% velocidad rival.", quote: "El viento decide.",
        effects: [{ type: "damage", power: 36 }, { type: "debuff", stat: "spd", pct: 0.3, turns: 3 }] },
      { id: "divine", name: "Divine Sandstorm", cost: 24, cd: 2, desc: "Dos torbellinos de 22 y 40% de aturdir.", quote: "¡¡DIVINE SANDSTORM!!",
        effects: [{ type: "damage", power: 22, hits: 2 }, { type: "status", id: "stun", turns: 1, chance: 0.4 }] },
      { id: "finalwind", name: "Aliento final del viento", cost: 36, cd: 3, desc: "64 de daño perforante; se cura 20 PV.", quote: "¡Un guerrero muere de pie!",
        effects: [{ type: "damage", power: 58, ignoreDef: true }, { type: "heal", value: 20 }] }
    ]
  },
  {
    id: "kars", name: "Kars", stand: "Forma de Vida Definitiva", part: 2, side: "foe",
    role: "Pilar definitivo", color: "#f7c948", kanji: "光", gradient: ["#7a5b12", "#171005"],
    cry: "¡¡SOY LA FORMA DE VIDA SUPREMA!!",
    lore: "El creador de la máscara de piedra. Con la Piedra de Aja se convirtió en la forma de vida definitiva: inmune al sol, capaz de adoptar cualquier forma.",
    tags: ["pillar", "jefe", "final"],
    stats: { pw: "∞", spd: "A", rng: "C", per: "A", prc: "A", pot: "∞" },
    hp: 176, atk: 23, def: 20, spd: 22, sp: 130,
    passive: { name: "Forma de vida definitiva", desc: "Regenera 10 PV por turno y revive una vez con el 35% de PV.", mods: { regen: 5, revive: 0.2 } },
    abilities: [
      { id: "light", name: "Hoja de luz", cost: 8, cd: 0, desc: "30 de daño perforante.", quote: "La luz es mi arma.",
        effects: [{ type: "damage", power: 30, ignoreDef: true }] },
      { id: "blades", name: "Modo bestia", cost: 18, cd: 1, desc: "4 cuchillas de 12 y sangrado.", quote: "Adopto la forma que necesito.",
        effects: [{ type: "damage", power: 12, hits: 4 }, { type: "status", id: "bleed", turns: 2, chance: 0.6 }] },
      { id: "absorb2", name: "Absorción perfecta", cost: 20, cd: 2, desc: "Cura 40 PV y +30% defensa.", quote: "Nada me daña.",
        effects: [{ type: "heal", value: 24 }, { type: "buff", stat: "def", pct: 0.2, turns: 3 }] },
      { id: "ultimatekars", name: "Forma de Vida Definitiva", cost: 40, cd: 3, desc: "80 de daño y +40% a todas las stats por 3 turnos.", quote: "¡¡SOY EL SER SUPREMO!!",
        effects: [{ type: "damage", power: 70 }, { type: "buff", stat: "atk", pct: 0.35, turns: 3 }, { type: "buff", stat: "spd", pct: 0.35, turns: 3 }] }
    ]
  }
]);
