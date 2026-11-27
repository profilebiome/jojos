/* =========================================================
   roster.powers.js — luchadores de las Partes III–VI con kits
   pensados para las familias de efectos del motor visual:
   fuego, veneno, gravedad, disparo, mente, vacío y sombra.
   ========================================================= */
JOJO.register([

  /* ------------------------------ PARTE III ---------------------------- */
  {
    id: "arabiafats", name: "Arabia Fats", stand: "The Sun", part: 3, side: "foe",
    role: "Calor de alcance", color: "#FF9A3C", kanji: "陽", gradient: ["#6b3a10", "#160b04"],
    cry: "El sol también es un Stand.",
    lore: "Asesino de DIO que espera en el desierto con su Stand The Sun: un sol artificial que dispara rayos de calor capaces de derretir una roca a cien metros.",
    tags: ["fuego", "alcance", "desierto"],
    stats: { pw: "A", spd: "D", rng: "A", per: "C", prc: "B", pot: "D" },
    hp: 148, atk: 24, def: 12, spd: 11, sp: 120,
    passive: { name: "Calor sofocante", desc: "Sus ataques queman con más facilidad (+15% de probabilidad de estado).", mods: { statusChance: 0.15 } },
    abilities: [
      { id: "sunbeam", name: "Rayo solar", cost: 12, cd: 0, desc: "Haz de calor: 26 de daño y quemadura probable.", quote: "¡Mira el sol de frente!", effects: [{ type: "damage", power: 26 }, { type: "status", id: "burn", turns: 2, chance: 0.55 }] },
      { id: "heathaze", name: "Calina", cost: 8, cd: 1, desc: "Esquiva 25% este turno y recupera 10 de energía.", quote: "No puedes apuntar a lo que no ves.", effects: [{ type: "dodge", pct: 0.25, turns: 1 }, { type: "sp", value: 10 }] },
      { id: "sunburst", name: "Estallido solar", cost: 22, cd: 2, desc: "34 de daño y -20% precisión (ataque) del rival por 2 turnos.", quote: "¡El desierto te devora!", effects: [{ type: "damage", power: 34 }, { type: "debuff", stat: "atk", pct: 0.2, turns: 2 }] },
      { id: "solardei", name: "Mediodía eterno", cost: 30, cd: 3, desc: "48 de daño y quemadura casi segura.", quote: "¡Aquí nunca anochece!", effects: [{ type: "damage", power: 48 }, { type: "status", id: "burn", turns: 3, chance: 0.9 }] }
    ]
  },
  {
    id: "cameo", name: "Cameo", stand: "Judgement", part: 3, side: "foe",
    role: "Barro y promesas", color: "#B08A5A", kanji: "土", gradient: ["#4d3a22", "#120d07"],
    cry: "Pide un deseo. Te lo concederé… a mi manera.",
    lore: "Sirviente de DIO que concede deseos con Judgement: convierte el barro en caricaturas de los muertos que el rival más quería, y las lanza a matar.",
    tags: ["barro", "invocacion", "trampa"],
    stats: { pw: "B", spd: "C", rng: "C", per: "B", prc: "C", pot: "C" },
    hp: 156, atk: 21, def: 15, spd: 14, sp: 124,
    passive: { name: "Deseo retorcido", desc: "Recibe un 8% menos de daño mientras tenga barrera.", mods: { dmgTaken: -0.08, shieldStart: 12 } },
    abilities: [
      { id: "judgement", name: "Judgement", cost: 14, cd: 1, desc: "Invoca un golem de barro: 28 de daño y debilidad.", quote: "¡Como tú lo pediste!", effects: [{ type: "damage", power: 28 }, { type: "status", id: "weaken", turns: 2, chance: 0.6 }] },
      { id: "mudwall", name: "Muro de barro", cost: 10, cd: 2, desc: "Barrera de 28 y +20% defensa por 3 turnos.", quote: "El barro aguanta todo.", effects: [{ type: "shield", value: 28, turns: 3 }, { type: "buff", stat: "def", pct: 0.2, turns: 3 }] },
      { id: "claygrip", name: "Agarre de arcilla", cost: 12, cd: 0, desc: "22 de daño y 40% de aturdir.", quote: "No te muevas… todavía.", effects: [{ type: "damage", power: 22 }, { type: "status", id: "stun", turns: 1, chance: 0.4 }] },
      { id: "golemfrenzy", name: "Legión de barro", cost: 28, cd: 3, desc: "Tres golpes de golem: 18 de daño cada uno.", quote: "¡Todos tus muertos vienen a por ti!", effects: [{ type: "damage", power: 18, hits: 3 }] }
    ]
  },
  {
    id: "nena", name: "Nena", stand: "Empress", part: 3, side: "foe",
    role: "Parásito", color: "#C86AA8", kanji: "蛭", gradient: ["#5c2a48", "#150710"],
    cry: "Ya estoy dentro de ti.",
    lore: "Falsa aliada de la expedición Joestar. Empress crece sobre el cuerpo de su víctima con cada gota de su propia sangre hasta convertirla en una masa de carne.",
    tags: ["parasito", "veneno", "mujer"],
    stats: { pw: "C", spd: "D", rng: "C", per: "A", prc: "C", pot: "B" },
    hp: 150, atk: 18, def: 16, spd: 12, sp: 130,
    passive: { name: "Crecimiento", desc: "Gana 3 de ataque acumulativo por turno y regenera 4 PV.", mods: { stackAtk: 0.04, regen: 4 } },
    abilities: [
      { id: "empressgrip", name: "Empress", cost: 12, cd: 0, desc: "Se adhiere: 24 de daño y veneno probable.", quote: "¡No puedo salir!", effects: [{ type: "damage", power: 24 }, { type: "status", id: "poison", turns: 3, chance: 0.55 }] },
      { id: "bloodgrowth", name: "Sangre nutricia", cost: 10, cd: 1, desc: "Cura 14% de sus PV máximos.", quote: "Tu sangre me hace crecer.", effects: [{ type: "heal", pct: 0.14 }] },
      { id: "crawl", name: "Reptar", cost: 8, cd: 0, desc: "+8 energía y +15% velocidad por 2 turnos.", quote: "Cada centímetro cuenta.", effects: [{ type: "sp", value: 8 }, { type: "buff", stat: "spd", pct: 0.15, turns: 2 }] },
      { id: "engulf", name: "Cuerpo devorado", cost: 26, cd: 2, desc: "40 de daño, veneno y -20% defensa rival.", quote: "¡Ahora eres mío!", effects: [{ type: "damage", power: 40 }, { type: "status", id: "poison", turns: 2 }, { type: "debuff", stat: "def", pct: 0.2, turns: 2 }] }
    ]
  },
  {
    id: "zz", name: "ZZ", stand: "Wheel of Fortune", part: 3, side: "foe",
    role: "Metal y ruedas", color: "#9AA3AE", kanji: "車", gradient: ["#3c434c", "#0b0e11"],
    cry: "¡Este coche es un tanque!",
    lore: "Matón de DIO que convierte un coche en una máquina de guerra con Wheel of Fortune. Su chulería es tan grande como su cañón. Tanto, que se rinde al primer susto.",
    tags: ["metal", "cobarde", "vehiculo"],
    stats: { pw: "A", spd: "C", rng: "B", per: "C", prc: "C", pot: "D" },
    hp: 168, atk: 23, def: 18, spd: 13, sp: 114,
    passive: { name: "Blindaje de hojalata", desc: "Recibe un 10% menos de daño y empieza con barrera de 16.", mods: { dmgTaken: -0.1, shieldStart: 16 } },
    abilities: [
      { id: "cannon", name: "Cañón de ruedas", cost: 14, cd: 1, desc: "Disparo de metralla: 30 de daño perforante.", quote: "¡Aplastado!", effects: [{ type: "damage", power: 30, ignoreDef: true }] },
      { id: "armorplate", name: "Chapa de acero", cost: 10, cd: 1, desc: "Barrera de 30 y +25% defensa por 2 turnos.", quote: "Ni un arañazo.", effects: [{ type: "shield", value: 30, turns: 2 }, { type: "buff", stat: "def", pct: 0.25, turns: 2 }] },
      { id: "wheelrush", name: "Embestida", cost: 20, cd: 2, desc: "36 de daño y 30% de aturdir.", quote: "¡Aparta de la carretera!", effects: [{ type: "damage", power: 36 }, { type: "status", id: "stun", turns: 1, chance: 0.3 }] },
      { id: "scrapstorm", name: "Tormenta de chatarra", cost: 28, cd: 3, desc: "Dos andanadas: 24 de daño cada una.", quote: "¡Tengo más tornillos que tú!", effects: [{ type: "damage", power: 24, hits: 2 }] }
    ]
  },

  /* ------------------------------ PARTE IV ----------------------------- */
  {
    id: "aya", name: "Aya Tsuji", stand: "Cinderella", part: 4, side: "foe",
    role: "Belleza y suerte", color: "#F07AB4", kanji: "美", gradient: ["#6b2a4a", "#170812"],
    cry: "La belleza tiene un precio.",
    lore: "Esteticista de Morioh que cambia rasgos con Cinderella: mientras el cliente espera su cita, la suerte también cambia de dueño. Su marido es su mejor anuncio y su peor advertencia.",
    tags: ["mente", "belleza", "mujer"],
    stats: { pw: "D", spd: "C", rng: "E", per: "A", prc: "B", pot: "A" },
    hp: 150, atk: 17, def: 14, spd: 16, sp: 128,
    passive: { name: "Cita pendiente", desc: "+10% de probabilidad al aplicar estados y 5 de energía por turno.", mods: { statusChance: 0.1, spRegen: 5 } },
    abilities: [
      { id: "makeover", name: "Cambio de rostro", cost: 12, cd: 1, desc: "-25% ataque rival por 3 turnos y debilidad.", quote: "Te dejaré irreconocible.", effects: [{ type: "debuff", stat: "atk", pct: 0.25, turns: 3 }, { type: "status", id: "weaken", turns: 2 }] },
      { id: "luckpass", name: "Transferir suerte", cost: 10, cd: 2, desc: "+20% crítico propio y +15% defensa por 2 turnos.", quote: "Hoy la suerte es mía.", effects: [{ type: "buff", stat: "crit", pct: 0.2, turns: 2 }, { type: "buff", stat: "def", pct: 0.15, turns: 2 }] },
      { id: "lashout", name: "Manicura afilada", cost: 14, cd: 0, desc: "26 de daño y ceguera probable.", quote: "¡No te toques la cara!", effects: [{ type: "damage", power: 26 }, { type: "status", id: "blind", turns: 2, chance: 0.45 }] },
      { id: "cinderellafinal", name: "Cita final", cost: 27, cd: 3, desc: "36 de daño y robo de alma.", quote: "¿Firmamos el contrato?", effects: [{ type: "damage", power: 36 }, { type: "status", id: "soul", turns: 2, chance: 0.6 }] }
    ]
  },
  {
    id: "terunosuke", name: "Terunosuke Miyamoto", stand: "Enigma", part: 4, side: "foe",
    role: "Papel y miedo", color: "#C8B8A0", kanji: "紙", gradient: ["#4a4235", "#100e0a"],
    cry: "Muéstrame tu miedo.",
    lore: "Estudiante que dobla a sus víctimas como papel con Enigma. Solo funciona si descubre qué gesto hace su rival cuando siente miedo; por eso observa, espera y anota.",
    tags: ["mente", "trampa", "papel"],
    stats: { pw: "C", spd: "C", rng: "D", per: "A", prc: "B", pot: "C" },
    hp: 152, atk: 19, def: 15, spd: 15, sp: 126,
    passive: { name: "Observar el miedo", desc: "+8% de crítico y +12% de probabilidad de estado.", mods: { crit: 0.08, statusChance: 0.12 } },
    abilities: [
      { id: "enigmafold", name: "Doblar", cost: 14, cd: 1, desc: "28 de daño y 45% de aturdir al rival.", quote: "Ya sé qué haces cuando temes.", effects: [{ type: "damage", power: 28 }, { type: "status", id: "stun", turns: 1, chance: 0.45 }] },
      { id: "papercut", name: "Corte de papel", cost: 8, cd: 0, desc: "20 de daño y sangrado probable.", quote: "El papel corta más que el acero.", effects: [{ type: "damage", power: 20 }, { type: "status", id: "bleed", turns: 2, chance: 0.5 }] },
      { id: "seal", name: "Sellado en papel", cost: 18, cd: 2, desc: "Ceguera y -20% ataque rival por 2 turnos.", quote: "Ahora eres una hoja.", effects: [{ type: "status", id: "blind", turns: 2 }, { type: "debuff", stat: "atk", pct: 0.2, turns: 2 }] },
      { id: "enigmaend", name: "Página final", cost: 28, cd: 3, desc: "30 de daño, robo de alma y -25% defensa rival.", quote: "Te guardaré en el estante.", effects: [{ type: "damage", power: 30 }, { type: "status", id: "soul", turns: 2, chance: 0.7 }, { type: "debuff", stat: "def", pct: 0.25, turns: 2 }] }
    ]
  },
  {
    id: "masazo", name: "Masazo Kinoto", stand: "Cheap Trick", part: 4, side: "foe",
    role: "Sombra a la espalda", color: "#8E8E9A", kanji: "背", gradient: ["#3a3a44", "#0b0b0f"],
    cry: "No dejes que nadie te vea la espalda.",
    lore: "Arquitecto que carga con Cheap Trick: un Stand que vive en su espalda y mata a quien la mire. Cuando alguien lo ve, el Stand salta a esa persona y hereda su cuerpo.",
    tags: ["sombra", "trampa", "maldicion"],
    stats: { pw: "B", spd: "B", rng: "E", per: "C", prc: "A", pot: "D" },
    hp: 146, atk: 22, def: 12, spd: 20, sp: 118,
    passive: { name: "Espalda maldita", desc: "Devuelve un 16% del daño recibido.", mods: { thorns: 0.16 } },
    abilities: [
      { id: "cheapstab", name: "Apuñalar por la espalda", cost: 10, cd: 0, desc: "24 de daño y 35% de sangrado.", quote: "Nunca me verás venir.", effects: [{ type: "damage", power: 24 }, { type: "status", id: "bleed", turns: 2, chance: 0.35 }] },
      { id: "shadowstep", name: "Paso de sombra", cost: 8, cd: 1, desc: "Esquiva 30% este turno y +10 energía.", quote: "Detrás de ti.", effects: [{ type: "dodge", pct: 0.3, turns: 1 }, { type: "sp", value: 10 }] },
      { id: "cheaptrick", name: "Cheap Trick", cost: 18, cd: 2, desc: "30 de daño y estado Reflejo por 2 turnos.", quote: "¡Mírame la espalda!", effects: [{ type: "damage", power: 30 }, { type: "status", id: "reflect", turns: 2 }] },
      { id: "backbreak", name: "Carga de la espalda", cost: 27, cd: 3, desc: "Tres cortes rápidos: 20 de daño cada uno.", quote: "¡Ya eres mi siguiente cuerpo!", effects: [{ type: "damage", power: 20, hits: 3 }] }
    ]
  },

  /* ------------------------------ PARTE V ------------------------------ */
  {
    id: "carne", name: "Carne", stand: "Notorious B.I.G.", part: 5, side: "foe",
    role: "Masa inmortal", color: "#7A2038", kanji: "肉", gradient: ["#3d0f1c", "#0d0407"],
    cry: "No puedo morir. Solo crecer.",
    lore: "Miembro de La Squadra que muere en el avión y deja suelto a Notorious B.I.G.: una masa de carne que persigue al enemigo más rápido y devora todo lo que se mueve.",
    tags: ["carne", "inmortal", "persecucion"],
    stats: { pw: "A", spd: "D", rng: "B", per: "A", prc: "C", pot: "B" },
    hp: 206, atk: 24, def: 16, spd: 10, sp: 116,
    passive: { name: "Ya está muerto", desc: "Revive una vez al 35% de sus PV y se cura un 10% del daño que inflige.", mods: { revive: 0.35, lifesteal: 0.1 } },
    abilities: [
      { id: "bigdevour", name: "Devorar", cost: 14, cd: 0, desc: "26 de daño y cura 8% de sus PV máximos.", quote: "Todo se lo come.", effects: [{ type: "damage", power: 26 }, { type: "heal", pct: 0.08 }] },
      { id: "bigmass", name: "Masa creciente", cost: 12, cd: 1, desc: "Barrera de 26 y +18% ataque por 3 turnos.", quote: "Cuanto más como, más grande soy.", effects: [{ type: "shield", value: 26, turns: 3 }, { type: "buff", stat: "atk", pct: 0.18, turns: 3 }] },
      { id: "bigchase", name: "Persecución", cost: 20, cd: 2, desc: "34 de daño y -20% velocidad rival.", quote: "No puedes correr más rápido que yo.", effects: [{ type: "damage", power: 34 }, { type: "debuff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "bigfinal", name: "Masa final", cost: 30, cd: 3, desc: "Dos mordiscos de carne: 26 de daño cada uno.", quote: "¡Nadie sale del avión!", effects: [{ type: "damage", power: 26, hits: 2 }] }
    ]
  },

  /* ------------------------------ PARTE VI ----------------------------- */
  {
    id: "miumiu", name: "Miu Miu", stand: "Jail House Lock", part: 6, side: "foe",
    role: "Memoria robada", color: "#8AC8E8", kanji: "忘", gradient: ["#2c4a5c", "#070f14"],
    cry: "No recuerdas nada de lo que acabas de ver.",
    lore: "Reclusa de Green Dolphin que borra la memoria a corto plazo de quien mira su Stand. Jolyne puede hablar con ella cada día y, cada día, la conoce por primera vez.",
    tags: ["mente", "memoria", "mujer"],
    stats: { pw: "C", spd: "D", rng: "C", per: "A", prc: "B", pot: "B" },
    hp: 152, atk: 18, def: 15, spd: 12, sp: 130,
    passive: { name: "Olvido inmediato", desc: "Esquiva un 12% más y empieza con 14 de energía extra.", mods: { dodge: 0.12, spStart: 14 } },
    abilities: [
      { id: "jailmemory", name: "Jail House Lock", cost: 14, cd: 1, desc: "30 de daño y ceguera que confunde al rival.", quote: "¿Quién eres tú, otra vez?", effects: [{ type: "damage", power: 30 }, { type: "status", id: "blind", turns: 2, chance: 0.6 }] },
      { id: "erase3", name: "Borrar tres recuerdos", cost: 12, cd: 2, desc: "-25% ataque rival por 3 turnos y debilidad.", quote: "Ya se te ha olvidado pelear.", effects: [{ type: "debuff", stat: "atk", pct: 0.25, turns: 3 }, { type: "status", id: "weaken", turns: 2 }] },
      { id: "quietstep", name: "Paso silencioso", cost: 8, cd: 0, desc: "+10 energía y +20% velocidad por 2 turnos.", quote: "No hago ruido.", effects: [{ type: "sp", value: 10 }, { type: "buff", stat: "spd", pct: 0.2, turns: 2 }] },
      { id: "forgetall", name: "Olvido total", cost: 28, cd: 3, desc: "34 de daño, aturdimiento probable y robo de alma.", quote: "Olvida hasta tu nombre.", effects: [{ type: "damage", power: 34 }, { type: "status", id: "stun", turns: 1, chance: 0.4 }, { type: "status", id: "soul", turns: 2, chance: 0.5 }] }
    ]
  },
  {
    id: "dang", name: "D an G", stand: "Yo-Yo Ma", part: 6, side: "foe",
    role: "Gas ácido", color: "#A8D84A", kanji: "酸", gradient: ["#3f5c14", "#0c1104"],
    cry: "El yoyó ya te ha tocado.",
    lore: "Guardia de Green Dolphin con un Stand que parece un yoyó inofensivo. En realidad segrega un ácido que disuelve la ropa, la piel y la voluntad de quien lo persigue.",
    tags: ["acido", "veneno", "guardia"],
    stats: { pw: "B", spd: "C", rng: "C", per: "B", prc: "C", pot: "C" },
    hp: 164, atk: 21, def: 15, spd: 15, sp: 120,
    passive: { name: "Ácido persistente", desc: "+12% de probabilidad de estado y regenera 3 PV por turno.", mods: { statusChance: 0.12, regen: 3 } },
    abilities: [
      { id: "acidspit", name: "Escupitajo ácido", cost: 12, cd: 0, desc: "24 de daño y veneno probable.", quote: "Pica, ¿verdad?", effects: [{ type: "damage", power: 24 }, { type: "status", id: "poison", turns: 3, chance: 0.6 }] },
      { id: "yoyohit", name: "Golpe de yoyó", cost: 10, cd: 1, desc: "26 de daño y -15% defensa rival por 2 turnos.", quote: "¡Vuelve y va!", effects: [{ type: "damage", power: 26 }, { type: "debuff", stat: "def", pct: 0.15, turns: 2 }] },
      { id: "acidcloud", name: "Nube ácida", cost: 18, cd: 2, desc: "Ceguera y debilidad por 2 turnos.", quote: "Respira hondo.", effects: [{ type: "status", id: "blind", turns: 2 }, { type: "status", id: "weaken", turns: 2 }] },
      { id: "dissolve", name: "Disolución", cost: 28, cd: 3, desc: "38 de daño y veneno sin salvación.", quote: "Ya no queda nada de ti.", effects: [{ type: "damage", power: 38 }, { type: "status", id: "poison", turns: 3 }] }
    ]
  },
  {
    id: "donovan", name: "Donovan", stand: "Cuchillo del desierto", part: 2, side: "foe",
    role: "Asesino a sueldo", color: "#C9A06A", kanji: "砂", gradient: ["#4d3a22", "#120d07"],
    cry: "El desierto no perdona a los que dudan.",
    lore: "Asesino contratado por los nazis para cazar a Joseph en el desierto de México. Pelea con cuchillos, trampas de arena y la paciencia de quien ha matado desde lejos muchas veces.",
    tags: ["desierto", "cuchillo", "alcance"],
    stats: { pw: "B", spd: "B", rng: "B", per: "C", prc: "A", pot: "C" },
    hp: 158, atk: 22, def: 14, spd: 19, sp: 114,
    passive: { name: "Emboscada", desc: "+7% de crítico y +8% de esquiva.", mods: { crit: 0.07, dodge: 0.08 } },
    abilities: [
      { id: "knifethrow", name: "Cuchillo certero", cost: 10, cd: 0, desc: "24 de daño perforante a distancia.", quote: "No lo verás venir.", effects: [{ type: "damage", power: 24, ignoreDef: true }] },
      { id: "sandeater", name: "Trampa de arena", cost: 12, cd: 1, desc: "Ceguera 2 turnos y -15% ataque rival.", quote: "Aquí el suelo se traga a los imprudentes.", effects: [{ type: "status", id: "blind", turns: 2, chance: 0.7 }, { type: "debuff", stat: "atk", pct: 0.15, turns: 2 }] },
      { id: "ambush", name: "Acecho", cost: 8, cd: 1, desc: "+18% crítico por 2 turnos y +10 energía.", quote: "Paciencia.", effects: [{ type: "buff", stat: "crit", pct: 0.18, turns: 2 }, { type: "sp", value: 10 }] },
      { id: "donovanfinal", name: "Sentencia del desierto", cost: 27, cd: 3, desc: "Dos cortes rápidos: 22 de daño cada uno y sangrado.", quote: "Aquí termina tu viaje.", effects: [{ type: "damage", power: 22, hits: 2 }, { type: "status", id: "bleed", turns: 2, chance: 0.6 }] }
    ]
  }
]);
