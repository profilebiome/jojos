/* =========================================================
   PARTE I — PHANTOM BLOOD (1880s)
   Hamon contra vampiros. Aquí no hay Stands: hay Voluntad.
   ========================================================= */
JOJO.register([
  {
    id: "jonathan", name: "Jonathan Joestar", stand: "Hamon · Overdrive", part: 1, side: "hero",
    role: "Caballero Hamon", color: "#3f7bd6", kanji: "波", gradient: ["#25437a", "#0a1020"],
    cry: "¡SUNLIGHT YELLOW OVERDRIVE!",
    lore: "El primer Joestar. Un caballero de corazón noble que aprendió el Hamon para detener a su hermano adoptivo, Dio Brando, y a los no-muertos que lo sirven.",
    tags: ["hamon", "caballero"],
    stats: { pw: "B", spd: "C", rng: "E", per: "A", prc: "B", pot: "A" },
    hp: 172, atk: 22, def: 18, spd: 14, sp: 110,
    passive: { name: "Corazón de caballero", desc: "Recibe un 10% menos de daño y empieza con escudo de 15.", mods: { dmgTaken: -0.1, shieldStart: 15 } },
    abilities: [
      { id: "zoompunch", name: "Zoom Punch", cost: 8, cd: 0, desc: "Estira el brazo con Hamon. 24 de daño y 25% de aturdir.", quote: "¡Zoom Punch!",
        effects: [{ type: "damage", power: 24, element: "hamon" }, { type: "status", id: "stun", turns: 1, chance: 0.25 }] },
      { id: "overdrive", name: "Overdrive Escarlata", cost: 16, cd: 1, desc: "Onda de vida: 34 de daño Hamon y quema la carne del no-muerto.", quote: "¡Hamon Overdrive!",
        effects: [{ type: "damage", power: 34, element: "hamon" }, { type: "status", id: "burn", turns: 2, chance: 0.5 }] },
      { id: "sunlight", name: "Sunlight Yellow Overdrive", cost: 28, cd: 2, desc: "Ráfaga de 3 ondas solares (18 c/u) y recupera 18 PV.", quote: "¡SUNLIGHT YELLOW OVERDRIVE!",
        effects: [{ type: "damage", power: 18, hits: 3, element: "hamon" }, { type: "heal", value: 18 }] },
      { id: "joestar", name: "Último aliento Joestar", cost: 38, cd: 3, desc: "Todo el Hamon en un golpe: 56 de daño y +30% defensa por 3 turnos.", quote: "¡Mi corazón late por la justicia!",
        effects: [{ type: "damage", power: 56, element: "hamon" }, { type: "buff", stat: "def", pct: 0.3, turns: 3 }] }
    ]
  },
  {
    id: "zeppeli", name: "Will A. Zeppeli", stand: "Hamon · Técnica Zeppeli", part: 1, side: "hero",
    role: "Maestro Hamon", color: "#19cfc4", kanji: "仙", gradient: ["#0f6b66", "#081a1a"],
    cry: "¡SUNLIGHT YELLOW OVERDRIVE!",
    lore: "Maestro italiano del Hamon que buscaba la Piedra de Aja para vengar a su padre. Enseñó a Jonathan que respirar es vivir y que el sacrificio puede ser una elección.",
    tags: ["hamon", "maestro"],
    stats: { pw: "B", spd: "B", rng: "D", per: "A", prc: "A", pot: "B" },
    hp: 152, atk: 21, def: 14, spd: 17, sp: 118,
    passive: { name: "Respiración perfecta", desc: "Recupera 6 de energía al final de cada uno de sus turnos.", mods: { spRegen: 6 } },
    abilities: [
      { id: "ripple", name: "Ripple Cutting", cost: 6, cd: 0, desc: "Mano de Hamon: 22 de daño y +8 energía.", quote: "Respira. Siente.",
        effects: [{ type: "damage", power: 22, element: "hamon" }, { type: "sp", value: 8 }] },
      { id: "healing", name: "Hamon curativo", cost: 14, cd: 1, desc: "Cura 30 PV y limpia estados negativos.", quote: "El Hamon también sana.",
        effects: [{ type: "heal", value: 30 }, { type: "cleanse" }] },
      { id: "spin", name: "Ripple Spin Kick", cost: 20, cd: 1, desc: "Patada giratoria: 3 golpes de 12 y -25% defensa rival.", quote: "¡Gira con el sol!",
        effects: [{ type: "damage", power: 12, hits: 3, element: "hamon" }, { type: "debuff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "sacrifice", name: "Sacrificio de Zeppeli", cost: 32, cd: 3, desc: "Entrega su vida por el alumno: 62 de daño y cura 25 PV.", quote: "¡JoJo, hereda mi voluntad!",
        effects: [{ type: "damage", power: 62, element: "hamon" }, { type: "heal", value: 25 }, { type: "buff", stat: "atk", pct: 0.2, turns: 2 }] }
    ]
  },
  {
    id: "speedwagon", name: "Robert E. O. Speedwagon", stand: "Sombrero de acero", part: 1, side: "hero",
    role: "Matón con corazón", color: "#f7c948", kanji: "帽", gradient: ["#7a5b12", "#181206"],
    cry: "¡JOJO! ¡CUIDADO!",
    lore: "Un matón de los suburbios de Londres que se volvió el mejor aliado de Jonathan. No tiene poderes, pero tiene un sombrero afilado y un instinto callejero incomparable.",
    tags: ["humano"],
    stats: { pw: "E", spd: "C", rng: "E", per: "A", prc: "C", pot: "D" },
    hp: 166, atk: 20, def: 16, spd: 13, sp: 100,
    passive: { name: "Instinto callejero", desc: "15% de probabilidad de esquivar cualquier ataque.", mods: { dodge: 0.2 } },
    abilities: [
      { id: "blade", name: "Sombrero cortante", cost: 5, cd: 0, desc: "Lanza el sombrero: 18 de daño y 30% de sangrado.", quote: "¡Toma esto!",
        effects: [{ type: "damage", power: 18 }, { type: "status", id: "bleed", turns: 2, chance: 0.3 }] },
      { id: "sand", name: "Truco callejero", cost: 12, cd: 1, desc: "Tira arena a los ojos: -40% precisión y -20% velocidad.", quote: "¡En la calle también se pelea!",
        effects: [{ type: "status", id: "blind", turns: 2, chance: 0.9 }, { type: "debuff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "shield", name: "¡Atrás, JoJo!", cost: 16, cd: 2, desc: "Se interpone: barrera de 40 PV y +20% defensa.", quote: "¡No te voy a dejar solo!",
        effects: [{ type: "shield", value: 40, turns: 2 }, { type: "buff", stat: "def", pct: 0.2, turns: 2 }] },
      { id: "spirit", name: "Coraje de Ogre Street", cost: 26, cd: 2, desc: "Barrera de 55 PV y +25% ataque por 3 turnos.", quote: "¡Ogre Street no se rinde!",
        effects: [{ type: "shield", value: 55, turns: 3 }, { type: "buff", stat: "atk", pct: 0.25, turns: 3 }] }
    ]
  },
  {
    id: "dio1", name: "Dio Brando", stand: "Vampiro · Piedra de Aja", part: 1, side: "foe",
    role: "Vampiro ancestral", color: "#c71f2d", kanji: "血", gradient: ["#6d1018", "#170305"],
    cry: "¡MUÉRETE, JOJO!",
    lore: "El hermano adoptivo que envenenó a su padre y se convirtió en vampiro con la máscara de piedra. Su ambición no conoce límites ni muerte.",
    tags: ["vampiro", "jefe"],
    stats: { pw: "A", spd: "B", rng: "D", per: "A", prc: "B", pot: "B" },
    hp: 185, atk: 26, def: 16, spd: 19, sp: 120,
    passive: { name: "Regeneración vampírica", desc: "Recupera 8 PV al final de cada turno y drena vida con sus colmillos.", mods: { regen: 8, lifesteal: 0.12 } },
    abilities: [
      { id: "claws", name: "Garras de no-muerto", cost: 6, cd: 0, desc: "26 de daño y 25% de sangrado.", quote: "¡Patético!",
        effects: [{ type: "damage", power: 26, element: "vampire" }, { type: "status", id: "bleed", turns: 2, chance: 0.25 }] },
      { id: "bite", name: "Dientes de vampiro", cost: 12, cd: 1, desc: "22 de daño y absorbe 18 PV.", quote: "Tu sangre es mía.",
        effects: [{ type: "damage", power: 22, element: "vampire" }, { type: "heal", value: 18 }] },
      { id: "freeze", name: "Espacio congelado", cost: 18, cd: 2, desc: "Congela el aire: 20 de daño y 60% de congelar 1 turno.", quote: "Quédate quieto.",
        effects: [{ type: "damage", power: 20, element: "vampire" }, { type: "status", id: "freeze", turns: 1, chance: 0.6 }] },
      { id: "srwryyy", name: "SRWWRYYYY", cost: 36, cd: 3, desc: "Estalla en furia: 48 de daño, +30% ataque y -30% defensa rival.", quote: "¡¡SRWWRYYYY!!",
        effects: [{ type: "damage", power: 48, element: "vampire" }, { type: "buff", stat: "atk", pct: 0.3, turns: 3 }, { type: "debuff", stat: "def", pct: 0.3, turns: 3 }] }
    ]
  },
  {
    id: "tarkus", name: "Tarkus", stand: "Caballero oscuro", part: 1, side: "foe",
    role: "Tanque no-muerto", color: "#7b3fb8", kanji: "巨", gradient: ["#3a2352", "#0d0814"],
    cry: "¡CHAIN DEATH MATCH!",
    lore: "Caballero zombie de tamaño colosal al servicio de Dio, famoso por su fuerza brutal y por retar a los humanos en cadenas mortales.",
    tags: ["vampiro", "tanque"],
    stats: { pw: "A", spd: "E", rng: "E", per: "A", prc: "D", pot: "D" },
    hp: 200, atk: 27, def: 20, spd: 10, sp: 105,
    passive: { name: "Cuerpo de zombi", desc: "Recibe 15% menos de daño; inmune a sangrado.", mods: { dmgTaken: -0.15, immune: ["bleed"] } },
    abilities: [
      { id: "fist", name: "Puño demoledor", cost: 5, cd: 0, desc: "28 de daño.", quote: "¡Aplastar!",
        effects: [{ type: "damage", power: 28 }] },
      { id: "chains", name: "Chain Death Match", cost: 18, cd: 2, desc: "Cadena de muerte: 32 de daño y 60% de aturdir.", quote: "¡Muere como un caballero!",
        effects: [{ type: "damage", power: 32 }, { type: "status", id: "stun", turns: 1, chance: 0.6 }] },
      { id: "bones", name: "Lluvia de huesos", cost: 14, cd: 1, desc: "Escombros: 3 golpes de 10 y -20% velocidad rival.", quote: "¡Nada puede detenerme!",
        effects: [{ type: "damage", power: 10, hits: 3 }, { type: "debuff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "crush", name: "Abrazo de la muerte", cost: 30, cd: 3, desc: "Agarra al rival: 52 de daño y lo debilita un 30%.", quote: "¡Te llevaré conmigo al infierno!",
        effects: [{ type: "damage", power: 52 }, { type: "debuff", stat: "atk", pct: 0.3, turns: 3 }] }
    ]
  },
  {
    id: "bruford", name: "Bruford", stand: "Espada · Danza del Viento", part: 1, side: "foe",
    role: "Caballero zombie", color: "#19cfc4", kanji: "剣", gradient: ["#0d5754", "#05171a"],
    cry: "¡DANZA DEL VIENTO!",
    lore: "El caballero que perdió todo por lealtad. Sus cabellos se volvieron azules al morir, y aun como zombi conserva su honor de espadachín.",
    tags: ["vampiro", "espada"],
    stats: { pw: "B", spd: "A", rng: "D", per: "B", prc: "A", pot: "C" },
    hp: 162, atk: 24, def: 15, spd: 18, sp: 112,
    passive: { name: "Técnica de esgrima", desc: "+15% de daño y sangrado prolongado con sus golpes.", mods: { dmg: 0.15 } },
    abilities: [
      { id: "dance", name: "Danza del Viento", cost: 7, cd: 0, desc: "Corte doble: 2 golpes de 13 y 25% de sangrado.", quote: "¡Observa mi danza!",
        effects: [{ type: "damage", power: 13, hits: 2 }, { type: "status", id: "bleed", turns: 2, chance: 0.25 }] },
      { id: "hair", name: "Cabello de acero", cost: 14, cd: 1, desc: "16 de daño y -35% precisión rival.", quote: "Ni tu Hamon corta mi lealtad.",
        effects: [{ type: "damage", power: 16 }, { type: "status", id: "blind", turns: 2, chance: 0.75 }] },
      { id: "honor", name: "Golpe de honor", cost: 22, cd: 2, desc: "40 de daño y +25% precisión para el siguiente ataque.", quote: "Por mi rey y mi honor.",
        effects: [{ type: "damage", power: 40 }, { type: "buff", stat: "crit", pct: 0.25, turns: 2 }] },
      { id: "lament", name: "Lamento del caballero", cost: 32, cd: 3, desc: "58 de daño perforante, ignorando defensas.", quote: "¡Que mi espada cante!",
        effects: [{ type: "damage", power: 58, ignoreDef: true }] }
    ]
  },
  {
    id: "jack", name: "Jack the Ripper", stand: "Cuchillos de niebla", part: 1, side: "foe",
    role: "Asesino", color: "#8f887e", kanji: "刃", gradient: ["#4a4640", "#0b0a09"],
    cry: "¡CORTARÉ TODO!",
    lore: "El asesino que Dio reclutó en las alcantarillas de Londres. Lanza cuchillos desde la oscuridad y no siente ningún remordimiento.",
    tags: ["vampiro", "asesino"],
    stats: { pw: "B", spd: "B", rng: "C", per: "D", prc: "C", pot: "D" },
    hp: 148, atk: 24, def: 12, spd: 15, sp: 108,
    passive: { name: "Emboscada", desc: "+12% de daño cuando el rival tiene más del 70% de PV.", mods: { dmg: 0.12 } },
    abilities: [
      { id: "knife", name: "Lluvia de cuchillos", cost: 5, cd: 0, desc: "3 cuchillos: 8 ×3 de daño.", quote: "¡Corta, corta!",
        effects: [{ type: "damage", power: 8, hits: 3 }] },
      { id: "throat", name: "Corte al cuello", cost: 14, cd: 1, desc: "30 de daño y 60% de sangrado.", quote: "¡Silencio!",
        effects: [{ type: "damage", power: 30 }, { type: "status", id: "bleed", turns: 3, chance: 0.6 }] },
      { id: "smoke", name: "Nube de niebla", cost: 12, cd: 2, desc: "Se oculta: +45% esquiva por 2 turnos.", quote: "No puedes verme.",
        effects: [{ type: "status", id: "dodgeUp", turns: 2, value: 0.45 }] },
      { id: "frenzy", name: "Carnicería", cost: 30, cd: 3, desc: "6 cortes de 9 y -25% defensa rival.", quote: "¡MARAVILLOSO!",
        effects: [{ type: "damage", power: 9, hits: 6 }, { type: "debuff", stat: "def", pct: 0.25, turns: 3 }] }
    ]
  },
  {
    id: "doobie", name: "Doobie", stand: "Vampiro de la cabeza", part: 1, side: "foe",
    role: "Vampiro bestia", color: "#7bbf3f", kanji: "蛇", gradient: ["#2f5a12", "#0a1205"],
    cry: "¡MI CABEZA TE DEVORARÁ!",
    lore: "Vampiro con serpientes por cerebro. Dio lo puso a cuidar el paso hacia el castillo: un monstruo que mata por instinto.",
    tags: ["vampiro", "veneno"],
    stats: { pw: "C", spd: "C", rng: "D", per: "B", prc: "D", pot: "D" },
    hp: 152, atk: 20, def: 13, spd: 16, sp: 104,
    passive: { name: "Sangre venenosa", desc: "Sus ataques pueden envenenar; inmune al veneno.", mods: { immune: ["poison"], statusChance: 0.2 } },
    abilities: [
      { id: "snakes", name: "Serpientes cerebrales", cost: 6, cd: 0, desc: "20 de daño y 40% de veneno.", quote: "¡Silbido!",
        effects: [{ type: "damage", power: 20 }, { type: "status", id: "poison", turns: 3, chance: 0.4 }] },
      { id: "venom", name: "Mordisco tóxico", cost: 15, cd: 1, desc: "18 de daño y veneno garantizado 3 turnos.", quote: "Mi veneno no tiene cura.",
        effects: [{ type: "damage", power: 18 }, { type: "status", id: "poison", turns: 3, chance: 1 }] },
      { id: "fear", name: "Rostro de horror", cost: 13, cd: 2, desc: "Aterroriza: -30% ataque rival por 3 turnos.", quote: "¡Mírame bien!",
        effects: [{ type: "status", id: "weaken", turns: 3, chance: 1 }, { type: "debuff", stat: "atk", pct: 0.3, turns: 3 }] },
      { id: "devour", name: "Devorar", cost: 28, cd: 3, desc: "44 de daño y absorbe 22 PV.", quote: "¡Tu carne es mía!",
        effects: [{ type: "damage", power: 44 }, { type: "heal", value: 22 }] }
    ]
  },
  {
    id: "wangchan", name: "Wang Chan", stand: "Veneno oriental", part: 1, side: "foe",
    role: "Alquimista", color: "#9b7a2f", kanji: "毒", gradient: ["#4a3812", "#100c04"],
    cry: "¡JAJAJA! ¡ERE UN INSECTO!",
    lore: "Mercader de venenos que sirvió a Dio por dinero. Cobarde y cruel, experto en toxinas que paralizan antes de matar.",
    tags: ["vampiro", "veneno"],
    stats: { pw: "C", spd: "D", rng: "C", per: "D", prc: "B", pot: "C" },
    hp: 138, atk: 19, def: 12, spd: 14, sp: 106,
    passive: { name: "Toxinas orientales", desc: "Los venenos duran un turno más.", mods: { statusPlus: 1 } },
    abilities: [
      { id: "needle", name: "Aguja envenenada", cost: 5, cd: 0, desc: "16 de daño y 45% de veneno.", quote: "¡Jiji!",
        effects: [{ type: "damage", power: 16 }, { type: "status", id: "poison", turns: 3, chance: 0.45 }] },
      { id: "paralyze", name: "Parálisis", cost: 14, cd: 1, desc: "55% de congelar y -20% velocidad.", quote: "No puedes moverte, ¿verdad?",
        effects: [{ type: "status", id: "freeze", turns: 1, chance: 0.55 }, { type: "debuff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "cloud", name: "Nube tóxica", cost: 17, cd: 2, desc: "Veneno 4 turnos y -25% defensa.", quote: "¡Respira, respira!",
        effects: [{ type: "status", id: "poison", turns: 4, chance: 0.9 }, { type: "debuff", stat: "def", pct: 0.25, turns: 3 }] },
      { id: "harvest", name: "Cosecha de almas", cost: 30, cd: 3, desc: "40 de daño; si el rival está envenenado, +60%.", quote: "¡Tu alma es mía!",
        effects: [{ type: "damage", power: 40, bonusVsStatus: { id: "poison", mult: 1.6 } }] }
    ]
  }
]);
