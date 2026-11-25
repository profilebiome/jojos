/* =========================================================
   story.js — Partes y episodios (modo historia)
   Cada episodio: héroe fijo (como en el anime), enemigo y guion.
   ========================================================= */

JOJO.storyParts = [
  {
    part: 1, roman: "I", name: "Phantom Blood", es: "Sangre Fantasma",
    year: "1880 · Inglaterra", color: "#3f7bd6",
    desc: "El origen: un hermano adoptivo, una máscara de piedra y el Hamon como última defensa de la humanidad.",
    chapters: [
      {
        title: "El hermano maldito", hero: "jonathan", foe: "dio1",
        desc: "Dio Brando ha llegado a la mansión Joestar. Solo hay una forma de detenerlo.",
        dial: [
          ["narrator", "Inglaterra, 1880. La mansión Joestar recibe a un niño adoptado con ojos de serpiente."],
          ["dio1", "JoJo… siempre serás un segundón. Yo seré el que herede todo."],
          ["jonathan", "¡Dio! ¡No permitiré que destruyas a mi familia!"],
          ["dio1", "Entonces muere como un caballero… ¡patético!"]
        ]
      },
      {
        title: "El destripador de las alcantarillas", hero: "zeppeli", foe: "jack",
        desc: "Jack the Ripper acecha en los túneles de Londres. El Hamon debe encontrarle primero.",
        dial: [
          ["jack", "Cuchillos… tantos cuchillos… ¡Los cortaré a todos!"],
          ["zeppeli", "Respira, Jonathan. El Hamon no perdona a los que no respiran."],
          ["narrator", "El aire de las alcantarillas se vuelve electricidad solar."]
        ]
      },
      {
        title: "Chain Death Match", hero: "jonathan", foe: "tarkus",
        desc: "Tarkus, el caballero gigante, reta a Jonathan en el cementerio de Windknights.",
        dial: [
          ["tarkus", "¡MUERE COMO UN CABALLERO, JOJO!"],
          ["jonathan", "Mi honor no se mide en fuerza… ¡sino en voluntad!"],
          ["tarkus", "¡Entonces te aplastaré a ti y a tu voluntad!"]
        ]
      },
      {
        title: "La danza del viento", hero: "jonathan", foe: "bruford",
        desc: "Bruford, el espadachín de cabello azul, baila con su espada. Jonathan debe responder.",
        dial: [
          ["bruford", "Observa mi danza. Es lo último que verás."],
          ["jonathan", "Un caballero no baila para matar, Bruford. ¡Baila para vivir!"],
          ["bruford", "…Tal vez aún recuerde el significado del honor."]
        ]
      },
      {
        title: "La cabeza de serpientes", hero: "zeppeli", foe: "doobie",
        desc: "Doobie guarda el paso hacia el castillo de Dio con un cerebro lleno de serpientes.",
        dial: [
          ["doobie", "¡Mi cabeza te devorará antes de que puedas respirar!"],
          ["zeppeli", "Un Hamon bien dirigido no necesita aire limpio."],
          ["narrator", "El veneno hierve antes de tocar la piel del maestro."]
        ]
      },
      {
        title: "El mercader de venenos", hero: "speedwagon", foe: "wangchan",
        desc: "Sin Hamon, sin Stand: solo un sombrero afilado y el instinto de Ogre Street.",
        dial: [
          ["wangchan", "¡Jijiji! ¡Un insecto sin poderes!"],
          ["speedwagon", "En Ogre Street aprendí algo: los insectos también muerden."],
          ["wangchan", "¡Veneno! ¡Veneno por todas partes!"]
        ]
      },
      {
        title: "SRWWRYYYY", hero: "jonathan", foe: "dio1",
        desc: "El castillo de Dio. La última batalla entre dos hermanos que nunca lo fueron.",
        dial: [
          ["dio1", "¡Mira mi poder, JoJo! ¡Soy inmortal!"],
          ["jonathan", "No eres inmortal, Dio. Solo tienes miedo."],
          ["dio1", "¡¡SRWWRYYYY!! ¡MUERE!"],
          ["narrator", "El sol entra por la ventana del castillo. El Hamon arde como nunca."]
        ],
        boost: { hp: 1.1, atk: 1.08 }
      }
    ]
  },
  {
    part: 2, roman: "II", name: "Battle Tendency", es: "Tendencia de Batalla",
    year: "1938 · Nueva York / Roma / Suiza", color: "#19cfc4",
    desc: "Los Hombres del Pilar despiertan. Joseph Joestar improvisa, miente y sobrevive.",
    chapters: [
      {
        title: "El hombre del pilar", hero: "joseph", foe: "santana",
        desc: "Santviento despierta en una base nazi. Joseph llega tarde… y con muchas ideas malas.",
        dial: [
          ["narrator", "México, 1938. Un ser dormido durante milenios abre los ojos."],
          ["joseph", "¡Tu próxima frase es… 'hambre'!"],
          ["santana", "…Hambre."],
          ["joseph", "¡Lo sabía! Ahora, ¿cómo se detiene a este tipo?"]
        ]
      },
      {
        title: "Ciencia alemana", hero: "stroheim", foe: "santana",
        desc: "Stroheim demuestra el poder de la tecnología alemana contra el Hombre del Pilar.",
        dial: [
          ["stroheim", "¡¡LA CIENCIA ALEMANA ES LA MEJOR DEL MUNDO!!"],
          ["santana", "…"],
          ["stroheim", "¡Ametralladora de brazo, fuego!"]
        ]
      },
      {
        title: "Sangre hirviente", hero: "joseph", foe: "esidisi",
        desc: "Esidisi ha llegado a Venecia. Su sangre hierve y su odio también.",
        dial: [
          ["esidisi", "¡BWAHAHAHA! ¡Lloraré mientras te mato!"],
          ["joseph", "Este tipo llora, ríe y quema… ¿y yo soy el raro?"],
          ["esidisi", "¡Mi sangre es fuego, muchacho!"]
        ]
      },
      {
        title: "El duelo del carro", hero: "caesar", foe: "wamuu",
        desc: "El carro de caballos, el anillo y el honor: Caesar contra Wamuu.",
        dial: [
          ["wamuu", "Demuestra tu honor, Zeppeli. Sin trampas."],
          ["caesar", "¡Burbujas de Hamon! ¡Esto es por mi familia!"],
          ["wamuu", "¡Un guerrero digno! ¡Holy Sandstorm!"]
        ]
      },
      {
        title: "Duelo de honor", hero: "joseph", foe: "wamuu",
        desc: "Joseph acepta el desafío de Wamuu. Solo uno saldrá con honor.",
        dial: [
          ["wamuu", "JoJo, tu abuelo murió con honor. ¿Tú también lo harás?"],
          ["joseph", "Pienso morir de viejo… ¡así que empecemos!"],
          ["wamuu", "¡¡DIVINE SANDSTORM!!"]
        ]
      },
      {
        title: "La maestra", hero: "lisa", foe: "wamuu",
        desc: "Lisa Lisa entra al combate para demostrar que el Hamon no entiende de edades.",
        dial: [
          ["lisa", "El Hamon es respiración, no fuerza. Observa."],
          ["wamuu", "Una mujer… no, una guerrera. ¡Interesante!"],
          ["lisa", "¡Satiporoja, muerde!"]
        ]
      },
      {
        title: "La piedra de Aja", hero: "joseph", foe: "esidisi",
        desc: "Esidisi ha robado la Piedra de Aja. Joseph lo persigue sin pensarlo dos veces.",
        dial: [
          ["esidisi", "¡La Piedra de Aja será de Kars!"],
          ["joseph", "¡Tú próxima frase es 'mi cuerpo se está deshaciendo'!"],
          ["esidisi", "¡MI CUERPO…! ¿Cómo lo sabías?"],
          ["joseph", "Porque soy un Joestar, idiota."]
        ]
      },
      {
        title: "Forma de Vida Definitiva", hero: "joseph", foe: "kars",
        heroBoost: { hp: 1.38, atk: 1.3 },
        desc: "Kars se ha convertido en la forma de vida suprema. El volcán es la última esperanza.",
        dial: [
          ["kars", "¡¡SOY LA FORMA DE VIDA SUPREMA!! Ningún humano puede tocarme."],
          ["joseph", "Puede que no pueda tocarte… pero un volcán sí."],
          ["kars", "¡¡NOOOO!! ¡EL ESPACIO! ¡MI CUERPO SE CONGELA!"],
          ["narrator", "Kars deja de pensar. El universo lo expulsa."]
        ],
        boost: { hp: 1.12, atk: 1.1 }
      }
    ]
  },
  {
    part: 3, roman: "III", name: "Stardust Crusaders", es: "Los Cruzados de las Estrellas",
    year: "1988-89 · Japón → Egipto", color: "#7b3fb8",
    desc: "Cincuenta días, nueve Stands enemigos y un vampiro esperando en El Cairo.",
    chapters: [
      {
        title: "Tower of Gray", hero: "jotaro", foe: "towerofgray",
        desc: "Un vuelo a Singapur, una mosca asesina y un anciano que ya no puede hablar.",
        dial: [
          ["narrator", "Un vuelo comercial rumbo a Singapur. Algo se mueve demasiado rápido."],
          ["towerofgray", "¡Tu lengua será mi trofeo!"],
          ["jotaro", "Yare yare daze… Star Platinum."]
        ]
      },
      {
        title: "Yellow Temperance", hero: "jotaro", foe: "rubberz",
        desc: "Kakyoin no es Kakyoin. El limo amarillo devora todo lo que toca.",
        dial: [
          ["rubberz", "¿No me reconoces, JoJo? Soy tu amigo Kakyoin."],
          ["jotaro", "Kakyoin nunca se ríe así. Y nunca huele a podrido."],
          ["rubberz", "¡Entonces te tragaré entero!"]
        ]
      },
      {
        title: "Hanged Man", hero: "polnareff", foe: "hangedman",
        desc: "El hombre del espejo asesinó a la hermana de Polnareff. Hoy se cobra la deuda.",
        dial: [
          ["polnareff", "¡J. Geil! ¡Por mi hermana, te mataré!"],
          ["hangedman", "Solo existo en los reflejos, francés. ¡No puedes tocarme!"],
          ["polnareff", "Entonces te sacaré del reflejo."]
        ]
      },
      {
        title: "La niebla de Justice", hero: "polnareff", foe: "justice",
        desc: "Enya controla a los muertos con su niebla. Un pueblo entero se levanta.",
        dial: [
          ["justice", "¡Mis marionetas no sienten dolor!"],
          ["polnareff", "¡Yo sí! ¡Y eso me hace más fuerte!"],
          ["justice", "¡Justice te arrancará la vida por la boca!"]
        ]
      },
      {
        title: "Pesadilla a bordo", hero: "kakyoin", foe: "death13",
        desc: "En el mundo de los sueños, un bebé es un dios. Kakyoin lo descubre demasiado tarde.",
        dial: [
          ["death13", "¡En tu sueño mando yo, Kakyoin!"],
          ["kakyoin", "Hierophant Green… ¡no puedo invocarlo! ¿Dónde estoy?"],
          ["death13", "¡Bienvenido a mi pesadilla!"]
        ]
      },
      {
        title: "Anubis, la espada", hero: "polnareff", foe: "anubis",
        desc: "La espada que aprende. Cuanto más tiempo pasa, más rápido olvida Polnareff cómo ganó.",
        dial: [
          ["anubis", "¡Ya recuerdo tu estocada! ¡Otra vez no funcionará!"],
          ["polnareff", "Entonces inventaré una nueva… ¡cada vez!"],
          ["anubis", "¡MÁS! ¡MÁS MEMORIA!"]
        ]
      },
      {
        title: "Emperor", hero: "jotaro", foe: "holhorse",
        desc: "Hol Horse y Emperor, el revólver que dispara desde cualquier ángulo.",
        dial: [
          ["holhorse", "¡No soy buen tipo, pero soy el mejor tirador!"],
          ["jotaro", "Entonces te romperé el dedo."],
          ["holhorse", "¡¡EMPEROR!!"]
        ]
      },
      {
        title: "Geb, el agua que mata", hero: "jotaro", foe: "ndoul",
        desc: "En el desierto, un ciego mata desde kilómetros de distancia.",
        dial: [
          ["ndoul", "Te oigo respirar, Jotaro Kujo."],
          ["jotaro", "Entonces deja de escuchar."],
          ["ndoul", "¡Geb! ¡Corta su garganta!"]
        ]
      },
      {
        title: "Lovers", hero: "kakyoin", foe: "lovers",
        desc: "Steely Dan esconde su Stand dentro de Jotaro. Cada golpe duele el doble.",
        dial: [
          ["lovers", "¡Pégame si quieres! ¡Tu amigo sentirá cada golpe!"],
          ["kakyoin", "Entonces entraré en tu cuerpo y lo sacaré."],
          ["lovers", "¡Nadie ha sobrevivido a Lovers!"]
        ]
      },
      {
        title: "Osiris, la apuesta", hero: "jotaro", foe: "darby",
        desc: "D'Arby no pelea: apuesta. Y en su juego, perder significa perder el alma.",
        dial: [
          ["darby", "Una apuesta, Jotaro. Tu alma contra la mía."],
          ["jotaro", "¿Y si hago trampa?"],
          ["darby", "¡Entonces sabré que tienes miedo! ¡OH MY GOD!"]
        ]
      },
      {
        title: "Cream, el vacío", hero: "polnareff", foe: "vanilla",
        desc: "Vanilla Ice ha borrado a Avdol e Iggy. Polnareff pelea con lo que le queda.",
        heroBoost: { hp: 1.15, atk: 1.1 },
        dial: [
          ["vanilla", "¡Por mi señor DIO, borraré tu existencia!"],
          ["polnareff", "¡Avdol! ¡Iggy! ¡Esto es por ustedes!"],
          ["vanilla", "¡Cream devora todo lo que toca!"]
        ],
        boost: { hp: 1.05, atk: 1.05 }
      },
      {
        title: "Iggy y el vacío", hero: "iggy", foe: "vanilla",
        desc: "Un perro callejero contra el vacío absoluto. The Fool no piensa rendirse.",
        heroBoost: { hp: 1.42, atk: 1.32 },
        dial: [
          ["vanilla", "Un perro… ¿en serio? ¡Patético!"],
          ["iggy", "¡GRRRAAAH!"],
          ["narrator", "The Fool se levanta una y otra vez, hecho de arena y orgullo."]
        ]
      },
      {
        title: "ZA WARUDO", hero: "jotaro", foe: "dio3",
        desc: "El Cairo. DIO detiene el tiempo. Jotaro aprende a moverse dentro de él.",
        dial: [
          ["dio3", "¡ZA WARUDO! ¡El tiempo se detiene para todos menos para mí!"],
          ["jotaro", "Entonces… solo tengo que moverme un poco."],
          ["dio3", "¡MUDA MUDA MUDA MUDA!"],
          ["jotaro", "¡ORA ORA ORA ORA!"]
        ],
        boost: { hp: 1.05, atk: 1.05 }
      },
      {
        title: "El mundo de DIO", hero: "jotaro", foe: "dio3",
        desc: "La batalla final en las calles de El Cairo. El sol está a punto de salir.",
        dial: [
          ["dio3", "¡ROAD ROLLER DA!"],
          ["jotaro", "¡Star Platinum! ¡Detén el tiempo!"],
          ["dio3", "¡¡IMPOSIBLE!! ¡MI MUNDO…!"],
          ["narrator", "El sol de El Cairo destruye lo que queda de DIO. El viaje termina."]
        ],
        boost: { hp: 1.15, atk: 1.12 }
      }
    ]
  },
  {
    part: 4, roman: "IV", name: "Diamond is Unbreakable", es: "Diamante Irrompible",
    year: "1999 · Morioh", color: "#e6167f",
    desc: "Un pueblo tranquilo, una flecha misteriosa y un asesino que solo quiere vivir en paz.",
    chapters: [
      {
        title: "Aqua Necklace", hero: "josuke", foe: "angelo",
        desc: "Un criminal ha vuelto a Morioh. Su Stand es agua… y le encanta entrar en los cuerpos.",
        dial: [
          ["angelo", "¡Soy libre! ¡Y este pueblo es mi nuevo patio de juegos!"],
          ["josuke", "Mi abuelo murió por tu culpa. Crazy Diamond te devolverá el favor."],
          ["angelo", "¡Soy agua! ¡No puedes golpear el agua!"]
        ]
      },
      {
        title: "Bad Company", hero: "josuke", foe: "keicho",
        desc: "Keicho Nijimura dispara flechas para crear Stands… incluido el ejército de su hermano.",
        dial: [
          ["keicho", "Bad Company, ¡pelotón de asalto!"],
          ["josuke", "¿Un ejército en miniatura? ¡Eso no es justo!"],
          ["keicho", "La justicia no existe en este pueblo."]
        ]
      },
      {
        title: "Red Hot Chili Pepper", hero: "okuyasu", foe: "akira",
        desc: "Akira Otoishi viaja por los cables de Morioh. Okuyasu corre más rápido de lo que piensa.",
        dial: [
          ["akira", "¡Soy la estrella del rock de este pueblo!"],
          ["okuyasu", "¡No entiendo nada de música, pero ZA HANDO sí!"],
          ["akira", "¡Zzzzt! ¡Electricidad al 100%!"]
        ]
      },
      {
        title: "Love Deluxe", hero: "koichi", foe: "yukako",
        desc: "Yukako ama a Koichi. Su cabello no acepta un no por respuesta.",
        dial: [
          ["yukako", "¡Koichi! ¡Eres mío y de nadie más!"],
          ["koichi", "¡Echoes! ¡Necesito ayuda!"],
          ["yukako", "¡Mi cabello crece sin límite!"]
        ]
      },
      {
        title: "El rayo de Morioh", hero: "josuke", foe: "akira",
        desc: "Akira ha absorbido toda la electricidad del pueblo. Josuke debe cortarle el suministro.",
        dial: [
          ["akira", "¡Sin cables no soy nada, pero ahora soy la red entera!"],
          ["josuke", "Entonces te devolveré a la batería."],
          ["akira", "¡A ver si puedes seguirme a esta velocidad!"]
        ],
        boost: { hp: 1.05, atk: 1.05 }
      },
      {
        title: "Harvest", hero: "rohan", foe: "shigechi",
        desc: "Shigechi ha encontrado un tesoro. Rohan quiere dibujarlo, y todo Morioh quiere el dinero.",
        dial: [
          ["shigechi", "¡Harvest! ¡Recolecten todo el dinero!"],
          ["rohan", "Tú… tienes un Stand muy interesante. Déjame leerte."],
          ["shigechi", "¡No! ¡Es mío! ¡TODO ES MÍO!"]
        ]
      },
      {
        title: "El ejército de Shigechi", hero: "josuke", foe: "shigechi",
        desc: "Un millón de pequeños enemigos. Crazy Diamond no puede reparar la codicia.",
        dial: [
          ["shigechi", "¡Mi Harvest es invencible!"],
          ["josuke", "No es invencible. Solo son muchos."],
          ["shigechi", "¡¡ATACAAAAAAN!!"]
        ]
      },
      {
        title: "Highway Star", hero: "okuyasu", foe: "yuya",
        desc: "Yuya persigue sin descanso. Okuyasu descubre que la velocidad no se borra.",
        dial: [
          ["yuya", "Highway Star nunca se detiene. Vive de tu energía."],
          ["okuyasu", "¡Entonces borro el espacio entre los dos!"],
          ["yuya", "¡Demasiado lento, amigo!"]
        ]
      },
      {
        title: "El cazador", hero: "koichi", foe: "yuya",
        desc: "Koichi está solo. Echoes ACT 3 debe pesar más que su miedo.",
        dial: [
          ["yuya", "Tu energía es la mejor de todas, niño."],
          ["koichi", "¡Echoes ACT 3! ¡3 FREEZE!"],
          ["yuya", "¡¿Gravedad?! ¡¿Cuándo aprendiste eso?!"]
        ]
      },
      {
        title: "Sheer Heart Attack", hero: "josuke", foe: "kira",
        desc: "Kira ha dejado a Sheer Heart Attack suelto. La bomba persigue el calor.",
        dial: [
          ["kira", "Mi nombre es Yoshikage Kira. Amo morir… y amo las manos."],
          ["josuke", "Eres el asesino de Morioh. ¡Crazy Diamond!"],
          ["kira", "Sheer Heart Attack… ¡encuentra su calor!"]
        ]
      },
      {
        title: "La flecha y el asesino", hero: "rohan", foe: "kira",
        heroBoost: { hp: 1.18, atk: 1.12 },
        desc: "Rohan leyó a Kira y encontró su nombre. Ahora Kira quiere borrar el libro.",
        dial: [
          ["rohan", "Ya sé quién eres, Yoshikage Kira. Y ya lo he escrito."],
          ["kira", "Entonces tendré que quemar ese libro… y a ti con él."],
          ["rohan", "¡Heaven's Door!"]
        ]
      },
      {
        title: "Bites the Dust", hero: "josuke", foe: "kirabtd",
        desc: "Kira ha instalado la Tercera Bomba. Si el tiempo vuelve atrás, todos mueren otra vez.",
        dial: [
          ["kirabtd", "¡Bites the Dust! ¡El tiempo se repetirá hasta que Morioh olvide!"],
          ["josuke", "¡Crazy Diamond puede arreglar todo… incluso esto!"],
          ["kirabtd", "¡Mi obra está completa! ¡MORIOH ES MÍO!"]
        ],
        boost: { hp: 1.1, atk: 1.1 }
      }
    ]
  },
  {
    part: 5, roman: "V", name: "Golden Wind", es: "Viento Dorado",
    year: "2001 · Italia", color: "#f7c948",
    desc: "Passione, la mafia de los Stands. Un chico con un sueño quiere convertirse en Gang-Star.",
    chapters: [
      {
        title: "Little Feet", hero: "giorno", foe: "formaggio",
        desc: "Formaggio encoge a Giorno hasta que su propio cuerpo es una amenaza.",
        dial: [
          ["formaggio", "¡Little Feet! ¡Cada vez más pequeño!"],
          ["giorno", "El tamaño no importa cuando puedes crear vida."],
          ["formaggio", "¡Nadie sobrevive a una gota de agua a este tamaño!"]
        ]
      },
      {
        title: "Man in the Mirror", hero: "abbacchio", foe: "illuso",
        desc: "Illuso arrastra a Abbacchio al mundo del espejo. Moody Blues debe recordar cómo salir.",
        dial: [
          ["illuso", "¡Aquí dentro solo yo puedo usar mi Stand!"],
          ["abbacchio", "Moody Blues reproduce el pasado… incluso el tuyo."],
          ["illuso", "¡Nadie escapa del espejo!"]
        ]
      },
      {
        title: "Grateful Dead", hero: "bucciarati", foe: "prosciutto",
        desc: "En el tren a Florencia, el envejecimiento de Grateful Dead devora a todos.",
        dial: [
          ["prosciutto", "¡Grateful Dead! ¡Envejezcan todos!"],
          ["bucciarati", "¡Sticky Fingers! ¡Te abriré como una bolsa!"],
          ["prosciutto", "¡Un capo no debería morir por sus subordinados!"]
        ]
      },
      {
        title: "White Album", hero: "mista", foe: "ghiaccio",
        desc: "El lago congelado. White Album es una armadura que no deja ninguna brecha.",
        dial: [
          ["ghiaccio", "¡Mi armadura de hielo es perfecta!"],
          ["mista", "Perfecta no significa sin agujeros."],
          ["ghiaccio", "¡¡WHITE ALBUM!!"]
        ]
      },
      {
        title: "Baby Face", hero: "giorno", foe: "melone",
        desc: "Melone ha creado un homúnculo con la sangre de Giorno. El hijo cazará al padre.",
        dial: [
          ["melone", "¡Nace, pequeño! ¡Encuentra a tu presa!"],
          ["giorno", "Crear vida es mi poder. No el tuyo."],
          ["melone", "¡Entonces veamos qué vida es más fuerte!"]
        ]
      },
      {
        title: "Green Day", hero: "narancia", foe: "cioccolata",
        desc: "Un helicóptero, un bosque de moho y un médico que se ríe de los muertos.",
        dial: [
          ["cioccolata", "¡Desciende! ¡Todo lo que baja muere!"],
          ["narancia", "¡Aerosmith! ¡Bombardea ese bosque!"],
          ["cioccolata", "¡Mil muertes! ¡MIL! ¡JAJAJA!"]
        ]
      },
      {
        title: "Oasis", hero: "trish", foe: "secco",
        desc: "Trish descubre que no necesita que nadie la proteja. Su Stand se llama Spice Girl.",
        dial: [
          ["secco", "¡El suelo es mío! ¡Te hundirás!"],
          ["trish", "¡WANNABE! ¡Todo se vuelve blando!"],
          ["secco", "¡Una mujer… con poder propio! ¡Imposible!"]
        ]
      },
      {
        title: "La huida", hero: "mista", foe: "secco",
        desc: "Secco no se rinde. Mista debe encontrar el ángulo que nadie más ve.",
        dial: [
          ["secco", "¡Estoy debajo de ti, siempre debajo de ti!"],
          ["mista", "Nunca apuesto con cuatro balas… ¡pero contigo haré una excepción!"],
          ["secco", "¡¡OASIS!!"]
        ]
      },
      {
        title: "Metallica", hero: "giorno", foe: "risotto",
        desc: "Risotto crea cuchillas dentro del cuerpo de Giorno. La sangre se vuelve un arma.",
        dial: [
          ["risotto", "El hierro de tu sangre es mi arma."],
          ["giorno", "Entonces usaré la vida que me queda."],
          ["risotto", "¡Nadie sobrevive a Metallica!"]
        ]
      },
      {
        title: "El Boss", hero: "bucciarati", foe: "diavolo",
        heroBoost: { hp: 1.36, atk: 1.28 },
        desc: "Bucciarati descubre la verdad: el Boss es un hombre que borra el tiempo.",
        dial: [
          ["diavolo", "¡KING CRIMSON! ¡Tu futuro ya fue borrado!"],
          ["bucciarati", "¡No me importa el futuro! ¡Me importa la verdad!"],
          ["diavolo", "¡Nadie puede escapar de su destino!"]
        ],
        boost: { hp: 1.08, atk: 1.08 }
      },
      {
        title: "Camino al Coliseo", hero: "giorno", foe: "diavolo",
        desc: "Giorno y Diavolo se encuentran en Roma. La flecha espera en el Coliseo.",
        dial: [
          ["diavolo", "¡Eres un insecto con un sueño ridículo!"],
          ["giorno", "Un sueño no se borra, Diavolo. Se hereda."],
          ["diavolo", "¡MUDA MUDA MUDA!"]
        ],
        boost: { hp: 1.05, atk: 1.05 }
      },
      {
        title: "Gold Experience Requiem", hero: "giorno", foe: "diavolo",
        desc: "La flecha ha elegido. Gold Experience Requiem devuelve todo a cero.",
        dial: [
          ["giorno", "¡Gold Experience Requiem! ¡Tú nunca alcanzarás la verdad!"],
          ["diavolo", "¡¡IMPOSIBLE!! ¡¿Cómo?! ¡¿Por qué no puedo moverme?!"],
          ["giorno", "Vuelves a cero, una y otra vez. Para siempre."],
          ["narrator", "Diavolo muere infinitamente. Giorno se convierte en el Gang-Star."]
        ],
        boost: { hp: 1.1, atk: 1.1 }
      }
    ]
  },
  {
    part: 6, roman: "VI", name: "Stone Ocean", es: "Océano de Piedra",
    year: "2011 · Green Dolphin Street", color: "#19cfc4",
    desc: "La prisión, el padre ausente y un sacerdote que quiere reiniciar el universo.",
    chapters: [
      {
        title: "Goo Goo Dolls", hero: "jolyne", foe: "gwess",
        desc: "Primera celda, primera compañera, primer Stand enemigo. Jolyne apenas despierta al suyo.",
        dial: [
          ["gwess", "¡Ahora eres mi mascota, Jolyne!"],
          ["jolyne", "¡Stone Free! ¡Deshazme de esto!"],
          ["gwess", "¡Nadie la ha visto! ¡Nadie puede ayudarte!"]
        ]
      },
      {
        title: "Manhattan Transfer", hero: "jolyne", foe: "johngalli",
        desc: "Un francotirador ciego dispara desde la azotea de la prisión.",
        dial: [
          ["johngalli", "El aire me dice exactamente dónde estás."],
          ["jolyne", "Entonces voy a cambiar el aire."],
          ["johngalli", "¡Manhattan Transfer, no falla nunca!"]
        ]
      },
      {
        title: "Gravedad cero", hero: "jolyne", foe: "lang",
        desc: "Lang anula la gravedad. Jolyne flota sin control mientras el oxígeno se agota.",
        dial: [
          ["lang", "¡Jumpin' Jack Flash! ¡Aquí no hay arriba ni abajo!"],
          ["jolyne", "¡Mis hilos no necesitan gravedad!"],
          ["lang", "¡Nadie escapa del vacío!"]
        ]
      },
      {
        title: "Limp Bizkit", hero: "ermes", foe: "sportsmaxx",
        desc: "Sports Maxx ha traído de vuelta a los muertos. Ermes tiene cuentas pendientes.",
        dial: [
          ["sportsmaxx", "¡Los muertos son invisibles y hambrientos!"],
          ["ermes", "Tú mataste a mi hermana. ¡Kiss te devolverá el doble!"],
          ["sportsmaxx", "¡Ya estás muerta y no lo sabes!"]
        ]
      },
      {
        title: "Planet Waves", hero: "ff", foe: "westwood",
        desc: "Meteoritos caen sobre Green Dolphin. F.F. debe elegir entre su cuerpo y sus amigos.",
        dial: [
          ["westwood", "¡La humanidad debe desaparecer!"],
          ["ff", "Soy plancton, pero sé lo que es la amistad."],
          ["westwood", "¡¡PLANET WAVES!!"]
        ]
      },
      {
        title: "Dragon's Dream", hero: "weather", foe: "kenzou",
        desc: "Kenzou lee el feng shui del combate. Weather solo necesita una nube.",
        dial: [
          ["kenzou", "¡El dragón me dice dónde vas a morir!"],
          ["weather", "Entonces le diré al dragón que llueva."],
          ["kenzou", "¡Nadie escapa del feng shui!"]
        ]
      },
      {
        title: "Under World", hero: "anasui", foe: "versus",
        desc: "Versus convierte recuerdos en desastres. Anasui quiere que Jolyne viva.",
        dial: [
          ["versus", "¡Under World! ¡Este recuerdo es un avión que cae!"],
          ["anasui", "¡Diver Down! ¡Entraré en la memoria!"],
          ["versus", "¡Todos los recuerdos son tragedias!"]
        ]
      },
      {
        title: "Whitesnake", hero: "jolyne", foe: "pucci",
        desc: "Pucci ha robado el disco de Jotaro. Jolyne pelea por la memoria de su padre.",
        dial: [
          ["pucci", "Tu padre ya no puede usar su Stand. Su memoria está en mi mano."],
          ["jolyne", "¡Devuélveme a mi papá!"],
          ["pucci", "¡Whitesnake! ¡Tu alma será un disco más!"]
        ]
      },
      {
        title: "Bohemian Rhapsody", hero: "anasui", foe: "ungalo",
        desc: "Los personajes de ficción se vuelven reales y atacan Green Dolphin.",
        dial: [
          ["ungalo", "¡Que todos los cuentos se vuelvan reales y maten!"],
          ["anasui", "¿Cuentos? Yo también tengo una historia que termina bien."],
          ["ungalo", "¡¡BOHEMIAN RHAPSODY!!"]
        ]
      },
      {
        title: "Made in Heaven", hero: "weather", foe: "puccimih",
        heroBoost: { hp: 1.3, atk: 1.25 },
        desc: "Pucci acelera el tiempo. Weather recuerda quién es y qué debe hacer.",
        dial: [
          ["puccimih", "¡Made in Heaven! ¡El universo se reinicia!"],
          ["weather", "No sé quién soy… pero sé que debo detenerte."],
          ["puccimih", "¡El destino ya está escrito! ¡Solo falta que amanezca!"]
        ],
        boost: { hp: 1.05, atk: 1.05 }
      },
      {
        title: "El cielo de Pucci", hero: "jolyne", foe: "puccimih",
        heroBoost: { hp: 1.25, atk: 1.2 },
        desc: "El universo se deshace. Jolyne se enfrenta al final de toda historia.",
        dial: [
          ["puccimih", "¡Camina, universo! ¡Hacia el cielo!"],
          ["jolyne", "¡No me importa el universo! ¡Me importa mi familia!"],
          ["puccimih", "¡Entonces repite conmigo el mismo final!"]
        ],
        boost: { hp: 1.1, atk: 1.1 }
      },
      {
        title: "El último disco", hero: "emporio", foe: "puccimih",
        desc: "Emporio tiene la única oportunidad: una habitación fantasma y un disco con una canción nueva.",
        heroBoost: { hp: 1.75, atk: 1.65 },
        dial: [
          ["emporio", "¡Tengo el disco que necesita Weather Report!"],
          ["puccimih", "¡Un niño sin Stand de combate no puede hacer nada!"],
          ["emporio", "¡No necesito pelear! ¡Necesito recordar!"],
          ["narrator", "El universo se reinicia… pero Jolyne Cujoh vuelve a respirar."]
        ],
        boost: { hp: 1.0, atk: 1.12 }
      }
    ]
  }
];

/* ------------------- índice plano de episodios ------------------- */
JOJO.chapters = [];
JOJO.chapterById = {};
JOJO.storyParts.forEach(function (p) {
  p.chapters.forEach(function (ch, i) {
    const id = "p" + p.part + "e" + (i + 1);
    const norm = Object.assign({
      id: id, part: p.part, n: i + 1, season: p,
      title: ch.title, hero: ch.hero, foe: ch.foe, desc: ch.desc || "",
      dial: ch.dial || [], boost: ch.boost || null, reward: ch.reward || null
    }, ch);
    norm.id = id;
    norm.part = p.part;
    norm.n = i + 1;
    norm.season = p;
    JOJO.chapters.push(norm);
    JOJO.chapterById[id] = norm;
  });
  p.chapters = JOJO.chapters.filter(function (c) { return c.part === p.part; });
});

JOJO.chaptersByPart = function (part) {
  return JOJO.chapters.filter(function (c) { return c.part === part; });
};

JOJO.nextChapter = function (id) {
  const i = JOJO.chapters.findIndex(function (c) { return c.id === id; });
  return i >= 0 && i < JOJO.chapters.length - 1 ? JOJO.chapters[i + 1] : null;
};
