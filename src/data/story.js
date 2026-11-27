/* =========================================================
   story.js — Partes y episodios (modo historia)
   Cada episodio: héroe fijo (como en el anime), enemigo y guion.
   ========================================================= */

/* ---------------------------------------------------------
   Episodios añadidos a cada parte. Se insertan JUSTO ANTES
   del capítulo final de la parte para que el jefe siga siendo
   el último combate del recorrido.
   --------------------------------------------------------- */
const STORY_EXTRA = {
  1: [
    {
      title: "La cruz del trueno", hero: "dire", foe: "dio1",
      heroBoost: { hp: 1.25, atk: 1.28 },
      desc: "Dire se enfrenta solo a Dio en la mansión de Windknights. Sabe cómo termina y aun así levanta los brazos.",
      dial: [
        ["dire", "Dio Brando. He venido a terminar lo que Zeppeli empezó."],
        ["dio1", "Otro caballero con una técnica ridícula. ¿De verdad crees que puedes tocarme?"],
        ["dire", "No necesito tocarte. Necesito que estés quieto un segundo."],
        ["narrator", "El Hamon cruza el aire en forma de cruz. El hielo empieza a agrietarse."]
      ]
    },
    {
      title: "La profecía del maestro", hero: "tonpetty", foe: "jack",
      heroBoost: { hp: 1.25, atk: 1.2 },
      boost: { hp: 1.4, atk: 1.3 },
      desc: "Tonpetty abandona el Tíbet y encuentra al Destripador en los túneles de Londres antes que Jonathan.",
      dial: [
        ["jack", "Un anciano… ¿cuántos cortes aguanta un anciano?"],
        ["tonpetty", "Vi tu final hace cuarenta años, muchacho. No hay nada que puedas hacer para cambiarlo."],
        ["jack", "¡Mientes! ¡Nadie puede ver el futuro!"],
        ["tonpetty", "Entonces respira. Es lo último que harás con este cuerpo."]
      ]
    }
  ],
  2: [
    {
      title: "El maestro que temía morir", hero: "lisa", foe: "straizo",
      boost: { hp: 1.6, atk: 1.45 },
      desc: "Straizo le enseñó a Lisa Lisa todo lo que sabe. Ahora ha dejado de ser humano y ella tiene que devolverle la lección.",
      dial: [
        ["straizo", "Lisa Lisa… me diste la vida y yo te di el Hamon. Hoy te devuelvo el regalo."],
        ["lisa", "Maestro, se puso la máscara. Ya no queda nada de usted."],
        ["straizo", "Queda lo que siempre quise: no volver a envejecer."],
        ["lisa", "Entonces no le queda nada que yo pueda perdonar."]
      ]
    },
    {
      title: "La mansión de las agujas", hero: "joseph", foe: "wiredbeck",
      boost: { hp: 1.6, atk: 1.5 },
      desc: "Una mansión abandonada espera a Joseph y a Lisa Lisa. El pelo del dueño se ha vuelto un campo de agujas.",
      dial: [
        ["wiredbeck", "Entrad, entrad. El suelo está hecho de mi pelo y las paredes también."],
        ["joseph", "¡Y yo qué, tú te crees que voy a pisar eso!"],
        ["wiredbeck", "Los vampiros no piden permiso."],
        ["joseph", "Y yo no pido turno. ¡Hamon directo!"]
      ]
    },
    {
      title: "El discípulo enmascarado", hero: "joseph", foe: "straizo",
      boost: { hp: 1.6, atk: 1.4 },
      heroBoost: { hp: 1.15, atk: 1.1 },
      desc: "Straizo buscaba la máscara de piedra y ahora la lleva puesta. Joseph le corta el camino en un callejón de Nueva York.",
      dial: [
        ["straizo", "Tu abuelo Jonathan murió por gente como yo."],
        ["joseph", "Y tú vas a morir por gente como yo. Es simétrico, ¿no?"],
        ["straizo", "¡Ni tu Hamon ni tus chistes podrán detenerme!"],
        ["joseph", "De tus chistes nada opino, pero del mio: ¡prepárate!"]
      ]
    }
  ],
  3: [
    {
      title: "El halcón de El Cairo", hero: "iggy", foe: "petshop",
      heroBoost: { hp: 1.2, atk: 1.2 },
      desc: "Pet Shop guarda la entrada de la mansión de DIO. Iggy tiene un camino que cruzar y un halcón que atravesar.",
      dial: [
        ["narrator", "El Nilo, de noche. Un perro callejero y un halcón que no habla con nadie."],
        ["iggy", "¿Tú también quieres un trozo de mí? Pues ven."],
        ["narrator", "Horus levanta el hielo del cauce. The Fool responde con arena."],
        ["iggy", "¡No pienso quedarme a verlo! ¡Y vamos!"]
      ]
    },
    {
      title: "La taberna de la niebla", hero: "polnareff", foe: "enya",
      boost: { hp: 1.3, atk: 1.2 },
      desc: "Polnareff entra en una taberna vacía. La dueña sonríe como si supiera algo de su hermana.",
      dial: [
        ["enya", "Bienvenido, francés. Te prepararé algo calentito."],
        ["polnareff", "¿Dónde está la mujer que mató a mi hermana?"],
        ["enya", "Más cerca de lo que crees. Justice ya está cosiendo tus hombros."],
        ["polnareff", "¡No me hables de mi hermana con esa boca!"]
      ]
    },
    {
      title: "El videojuego del alma", hero: "kakyoin", foe: "telence",
      desc: "Kakyoin se sienta frente a una consola antigua. Lo que este hombre empieza a jugar es su alma.",
      dial: [
        ["telence", "¿Conoces F-Mega? ¿No? Bueno, tampoco van a llamarme tramposo."],
        ["kakyoin", "Hierophant Green ya está dentro de la consola."],
        ["telence", "Atum lee tu alma. Puedo saber qué botón pulsas antes de que lo pulses."],
        ["kakyoin", "Entonces sabrás que voy a ganar."]
      ]
    },
    {
      title: "El imán de la calle", hero: "joseph", foe: "mariah",
      desc: "Joseph y Avdol encuentran la toma de corriente equivocada. Ahora todos los metales de la calle van hacia ellos.",
      dial: [
        ["mariah", "Ya están magnetizados. ¿Ven esos cables? Ahí voy a terminar con ustedes."],
        ["joseph", "¡Avdol, no te muevas que soy un imán viviente!"],
        ["mariah", "Bastet no perdona. Ahora eres mi metal favorito."],
        ["joseph", "¡Pues ven a por mí, si tu Stand aguanta un Hamon con acento!"]
      ]
    },
    {
      title: "El miedo a los adultos", hero: "polnareff", foe: "alessi",
      boost: { hp: 1.35, atk: 1.2 },
      desc: "Alessi convierte a Polnareff en un niño de siete años. Silver Chariot no se vuelve más pequeño, pero Polnareff sí.",
      dial: [
        ["alessi", "¡Mira al valiente Polnareff! ¡Un niño con una espadita!"],
        ["polnareff", "¡Te voy a… espera, ¿por qué hablo así?"],
        ["alessi", "Porque Sethan te devolvió al año en que llorabas por tu hermana."],
        ["polnareff", "¡Entonces lloraré ahora y me llevo la espadita conmigo!"]
      ]
    },
    {
      title: "Los hermanos Boingo", hero: "joseph", foe: "oingo",
      boost: { hp: 1.3, atk: 1.15 },
      desc: "Un hombre con la cara de Joseph se le queda mirando demasiado tiempo. Probablemente no es Joseph.",
      dial: [
        ["oingo", "(…si parezco él, no sospechará nada. Perfecto.) JoJo, soy yo, tu amigo."],
        ["joseph", "Uh, yo también soy yo. Y ese truco tiene Khnum escrito en todas partes."],
        ["oingo", "¡Imposible! ¡Mi cara es idéntica!"],
        ["joseph", "Tu cara sí. Tu manera de respirar, no."]
      ]
    }
  ],
  4: [
    {
      title: "La trattoria milagrosa", hero: "okuyasu", foe: "tonio",
      heroBoost: { hp: 1.1, atk: 1.3 },
      boost: { hp: 1.6, atk: 1.2 },
      desc: "Okuyasu entra por primera vez en Trattoria Trussardi y descubre que un plato puede curarle cosas que ni sabía que tenía.",
      dial: [
        ["tonio", "Bienvenido. Esta noche solo sirvo lo que su cuerpo necesita."],
        ["okuyasu", "¿Y lo que mi cuerpo necesita es un duelo de Stands?"],
        ["tonio", "Pearl Jam cura. La pregunta es si tu Stand aguanta la receta."],
        ["okuyasu", "¡The Hand no rechaza una comida gratis!"]
      ]
    },
    {
      title: "El alienígena de Morioh", hero: "josuke", foe: "mikitaka",
      boost: { hp: 1.6, atk: 1.5 },
      desc: "Josuke conoce a un estudiante que asegura ser extraterrestre y que se acaba de convertir en un par de zapatos.",
      dial: [
        ["josuke", "A ver, repite eso de que eres de otro planeta."],
        ["mikitaka", "Mi Stand se llama Earth, Wind and Fire. ¿No te resulta obvio?"],
        ["josuke", "¡No, no me resulta obvio en absoluto!"],
        ["mikitaka", "Entonces tendrás que comprobarlo en combate."]
      ]
    },
    {
      title: "Piedra, papel o tijera", hero: "rohan", foe: "ken",
      boost: { hp: 1.3, atk: 1.2 },
      desc: "Un niño reta a Rohan a piedra, papel o tijera. Si pierde tres veces, perderá su Stand.",
      dial: [
        ["ken", "Si gano tres rondas, tu Heaven's Door es mío."],
        ["rohan", "Y si pierdo, ¿qué? ¿Me quedo sin poder leer a la gente? ¡Acepto!"],
        ["ken", "¡Piedra!"],
        ["rohan", "Ji, ji… esto es material para mi manga."]
      ]
    },
    {
      title: "La torre de hierro", hero: "koichi", foe: "toyohiro",
      boost: { hp: 1.2, atk: 1.2 },
      desc: "Koichi se acerca a una torre de hierro para investigar y descubre que el hombre que vive dentro no puede salir… y no quiere que nadie entre.",
      dial: [
        ["toyohiro", "Llevo tres años dentro de esta torre. Ni un paso más."],
        ["koichi", "¡Entonces no me acerco! ¡Echo un vistazo y me voy!"],
        ["toyohiro", "Nadie mira y se va. Super Fly no lo permite."],
        ["koichi", "Echoes ya está en el suelo, así que… ¡lo siento!" ]
      ]
    }
  ],
  5: [
    {
      title: "La prueba de la flecha", hero: "giorno", foe: "polpo",
      boost: { hp: 1.6, atk: 1.4 },
      desc: "Giorno entra en la celda del capo con una vela encendida. Si la llama se apaga, Black Sabbath despertará.",
      dial: [
        ["polpo", "Pasa, muchacho. Enciende la vela y no dejes que se apague."],
        ["giorno", "He venido a lo que vine, capo. Y no es precisamente a hablar."],
        ["polpo", "¿Sabes lo que hace Black Sabbath con los que se atreven?"],
        ["giorno", "Lo mismo que yo con los que se atreven. Vamos a verlo."]
      ]
    },
    {
      title: "El tiburón del canal", hero: "narancia", foe: "squalo",
      desc: "Squalo emerge del agua de Venecia. Narancia está en el aire, que es donde Aerosmith es más rápido.",
      dial: [
        ["squalo", "Puedo desaparecer en cualquier líquido. Tu avioncito no sirve de nada."],
        ["narancia", "Claro, por eso lo llamo ‘avioncito’ y no ‘detector de tiburones’."],
        ["squalo", "¡Clash te arrancará las piernas en el próximo salto!"],
        ["narancia", "Pues salta, que Aerosmith ya está encima de ti."]
      ]
    },
    {
      title: "La lengua que miente", hero: "narancia", foe: "tiziano",
      boost: { hp: 1.35, atk: 1.2 },
      desc: "Tiziano se esconde detrás de las palabras de Narancia. Todo lo que diga ahora puede volverse en su contra.",
      dial: [
        ["tiziano", "Di ‘voy a ganar’. Vamos, dilo."],
        ["narancia", "¡Voy a… ! ¿Por qué no puedo decirlo?"],
        ["tiziano", "Porque Talking Head está en tu lengua. Ahora mientes aunque no quieras."],
        ["narancia", "Entonces no hablaré. Solo dispararé."]
      ]
    },
    {
      title: "La piedra que rueda", hero: "bucciarati", foe: "scolippi",
      boost: { hp: 1.35, atk: 1.2 },
      desc: "Bucciarati interroga a un escultor que ha predicho seis muertes. La piedra que sigue a su hija no se puede romper.",
      dial: [
        ["scolippi", "No la sigo yo. La piedra sigue a tu hija. Ni siquiera yo puedo romperla."],
        ["bucciarati", "¿Y si me pongo delante de ella?"],
        ["scolippi", "Entonces también rodará hacia ti."],
        ["bucciarati", "Sticky Fingers ya está en el suelo. Vamos a ver qué rompe qué."]
      ]
    }
  ],
  6: [
    {
      title: "Highway to Hell", hero: "ermes", foe: "mcqueen",
      boost: { hp: 1.6, atk: 1.5 },
      desc: "Thunder McQueen quiere morir y llevarse a alguien por delante. Ermes ha decidido que no va a ser ella.",
      dial: [
        ["mcqueen", "Si me tiro, tú te caes. Si me ahogo, te ahogas. Bonito, ¿verdad?"],
        ["ermes", "Bonito sería que te callaras un rato."],
        ["mcqueen", "¡Highway to Hell ya está en tus tobillos!"],
        ["ermes", "Kiss tiene algo que decir sobre eso."]
      ]
    },
    {
      title: "La deuda de la granja", hero: "jolyne", foe: "miraschon",
      boost: { hp: 1.6, atk: 1.5 },
      desc: "Una apuesta de 120 minutos de flexiones en una granja de pollos. Si Jolyne pierde, Marilyn Manson se lleva algo más que tiempo.",
      dial: [
        ["miraschon", "¿Aceptas? Si pierdes, me quedo con tus órganos."],
        ["jolyne", "¿Cuántas flexiones decías? ¿120 en un minuto?"],
        ["miraschon", "Marilyn Manson ya está contando."],
        ["jolyne", "Pues que cuente, que Stone Free también está trabajando."]
      ]
    },
    {
      title: "El bebé verde", hero: "jolyne", foe: "greenbaby",
      boost: { hp: 1.6, atk: 1.5 },
      desc: "Un bebé nacido de un hueso de DIO. Cada paso hacia él reduce a Jolyne a la mitad de su tamaño.",
      dial: [
        ["jolyne", "¡Cada vez que me acerco me hago más pequeña!"],
        ["narrator", "El Bebé Verde sonríe. La hierba a su alrededor ya es un bosque de su altura."],
        ["jolyne", "Entonces dejaré de acercarme. Stone Free puede hilar desde aquí."],
        ["narrator", "El hilo atraviesa la guarida verde como si buscara a su padre."]
      ]
    }
  ],
  7: [
    {
      title: "El maestro y el discípulo", hero: "lisa", foe: "straizo",
      boost: { hp: 1.6, atk: 1.45 },
      desc: "El Straizo humano viaja en el tiempo para ver a su alumna con la máscara puesta. Lo que encuentra no es Lisa Lisa: es la mujer que lo matará.",
      dial: [
        ["straizo", "Te enseñé a respirar. ¿Quién te enseñó esto?"],
        ["lisa", "Usted, maestro. Usted me enseñó a no dudar nunca."],
        ["straizo", "Entonces he tardado setenta años en entender al Otro."],
        ["lisa", "No se ha entendido a sí mismo. Eso es distinto."]
      ]
    },
    {
      title: "Cazadores de almas", hero: "telence", foe: "darby",
      desc: "Dos hermanos jugadores se sientan frente a frente. Solo uno va a levantarse con la honestidad intacta.",
      dial: [
        ["darby", "Telence, no me hagas esto. Tú conoces mis reglas."],
        ["telence", "Hermano, tus reglas son pretextos. Vi tu alma antes de sentarme."],
        ["darby", "¡El Osiris no acepta apuestas sin apuestas!"],
        ["telence", "Entonces apostemos lo único que te queda: estoicismo."]
      ]
    },
    {
      title: "Cocina contra llamas", hero: "akira", foe: "tonio",
      boost: { hp: 1.6, atk: 1.2 },
      desc: "Akira Otoishi entra en la trattoria a comer gratis. Tonio, por primera vez, cocina algo que no sana nada.",
      dial: [
        ["akira", "¡Dame de comer y te dejo vivo! Red Hot Chili Pepper ya lamió tu instalación eléctrica."],
        ["tonio", "Los ingredientes de esta noche no van a curarte."],
        ["akira", "¿Y qué me van a hacer?"],
        ["tonio", "Picarte. Pearl Jam, al fuego."]
      ]
    },
    {
      title: "El halcón contra la pantera", hero: "petshop", foe: "towerofgray",
      desc: "Dos portadores voladores se cruzan en un crucero vacío: una pantera eléctrica y un halcón que dispara hielo desde el cielo.",
      dial: [
        ["towerofgray", "Te devoraré pluma por pluma, halcón de DIO."],
        ["towerofgray", "Mi Gray Fly ya está dentro de la cubierta. Todo metal de este barco es mío."],
        ["petshop", "(Graznido)"],
        ["narrator", "El halcón no responde: sube, gira y lanza esquirlas de hielo contra la pantera de seda."]
      ]
    }
  ]
};

JOJO.storyParts = [
  {
    part: 1, roman: "I", name: "Phantom Blood", es: "Sangre Fantasma",
    year: "1880 · Inglaterra", color: "#3f7bd6",
    desc: "El origen: un hermano adoptivo, una máscara de piedra y el Hamon como última defensa de la humanidad.",
    chapters: [
      {
        title: "El hermano maldito", hero: "jonathan", foe: "dio1",
        heroBoost: { hp: 1.2, atk: 1.15 },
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
        heroBoost: { hp: 1.28, atk: 1.2 },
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
        heroBoost: { hp: 1.5, atk: 1.4 },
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
        heroBoost: { hp: 1.22, atk: 1.16 },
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
        heroBoost: { hp: 1.46, atk: 1.36 },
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
  },
  {
    part: 7, roman: "VII", name: "Crónicas Apócrifas", es: "Historias paralelas",
    year: "Fuera del canon", color: "#ff6a4d",
    desc: "Duelos que nunca ocurrieron: generaciones cruzadas, viejos enemigos y revanchas imposibles. Nada de esto está en el anime, pero todo podría haber pasado.",
    chapters: [
      {
        title: "La ola contra el pilar", hero: "jonathan", foe: "santana",
        heroBoost: { hp: 1.2, atk: 1.15 },
        desc: "Un caballero de 1880 contra un hombre que lleva diez mil años dormido. El Hamon toca por primera vez un cuerpo de piedra.",
        dial: [
          ["narrator", "El pilar se abre en un sótano de México. Jonathan Joestar está muy lejos de casa."],
          ["santana", "…Comida. Eres comida que respira."],
          ["jonathan", "Soy un caballero. Y un caballero no se deja devorar."],
          ["santana", "Entonces respira más rápido. Te queda poco tiempo."]
        ]
      },
      {
        title: "Dos maestros del Hamon", hero: "zeppeli", foe: "caesar",
        desc: "Will A. Zeppeli contra Caesar Anthonio Zeppeli: el abuelo y el nieto, cara a cara, sin nada que perdonarse.",
        dial: [
          ["caesar", "Así que tú eres el Zeppeli del que habla la familia. Esperaba más."],
          ["zeppeli", "Y yo esperaba un alumno con humildad. Los dos estamos decepcionados."],
          ["caesar", "¡Burbujas de Hamon! ¡Esto es lo que tu apellido aprendió a hacer sin ti!"],
          ["zeppeli", "Entonces demuéstralo. El Hamon no se hereda: se respira."]
        ]
      },
      {
        title: "Ogre Street nunca olvida", hero: "speedwagon", foe: "jack",
        heroBoost: { hp: 1.15, atk: 1.1 },
        desc: "Sin Stand y sin Hamon: Robert E. O. Speedwagon contra el destripador que aterrorizó su barrio.",
        dial: [
          ["jack", "Un hombre sin poderes. Esto será rápido."],
          ["speedwagon", "Ogre Street me enseñó que un cuchillo se quita con otro cuchillo."],
          ["narrator", "El callejón huele a carbón, sangre y a una ciudad que no perdona."],
          ["speedwagon", "¡Y yo conozco cada esquina de esta ciudad!"]
        ]
      },
      {
        title: "El mismo rostro, otra época", hero: "dio1", foe: "dio3",
        heroBoost: { hp: 1.5, atk: 1.45 },
        desc: "El DIO de la máscara de piedra contra el DIO del mundo detenido. Dos vidas, un solo nombre.",
        dial: [
          ["narrator", "Un espejo que no debería existir devuelve dos reflejos idénticos y opuestos."],
          ["dio1", "Ese cuello… ese porte. Tú eres yo, pero con siglos encima."],
          ["dio3", "Y tú eres yo sin haber aprendido nada. Ni siquiera tienes un Stand."],
          ["dio1", "Tengo algo mejor: todo el tiempo del mundo para arrebatártelo."]
        ]
      },
      {
        title: "Fuego que no se apaga", hero: "avdol", foe: "esidisi",
        desc: "Magician's Red contra los modos de fuego de los hombres del pilar. Dos maneras de dominar la misma llama.",
        dial: [
          ["esidisi", "Tu fuego es pequeño, como tu tiempo en esta tierra."],
          ["avdol", "El fuego no se mide: se dirige. Y yo sé hacia dónde."],
          ["esidisi", "¡Entonces arde conmigo hasta que uno de los dos sea ceniza!"]
        ]
      },
      {
        title: "La espada que recuerda", hero: "polnareff", foe: "anubis",
        desc: "Anubis ha olvidado a todos sus usuarios. Polnareff quiere que recuerde el precio de cada uno.",
        dial: [
          ["anubis", "Otra mano, otra vida. Siempre encuentro quien me empuñe."],
          ["polnareff", "Yo conocí a Silver Chariot antes de conocerte. No eres tan especial."],
          ["anubis", "¡Entonces serás el hueso número cien de mi filo!"],
          ["polnareff", "Solo si consigues tocarme, chatarra."]
        ]
      },
      {
        title: "El cartel de Morioh", hero: "josuke", foe: "kira",
        heroBoost: { hp: 1.2, atk: 1.15 },
        desc: "Kira ha vuelto a Morioh, y esta vez nadie va a dejar que se esconda entre las paredes.",
        dial: [
          ["kira", "Solo quería una vida tranquila. Ustedes no me dejaron tenerla."],
          ["josuke", "Tranquila… con manos ajenas en el bolsillo. Eso no es vida."],
          ["kira", "Killer Queen ya tocó tu abrigo, Josuke."],
          ["josuke", "¡Crazy Diamond! ¡Entonces lo deshago todo!"]
        ]
      },
      {
        title: "Un segundo de más", hero: "jotaro", foe: "kirabtd",
        heroBoost: { hp: 1.18, atk: 1.12 },
        desc: "Bites the Dust reinicia el día. Star Platinum detiene un instante. Alguien tiene que ceder.",
        dial: [
          ["kirabtd", "Este día ya terminó cuatro veces, Jotaro. Siempre de la misma manera."],
          ["jotaro", "Entonces cambiaré la quinta. Star Platinum."],
          ["kirabtd", "¡No puedes vencer lo que ya ocurrió!"],
          ["jotaro", "Yare yare daze… El tiempo solo avanza para quien lo mira."]
        ]
      },
      {
        title: "Dos que borran el tiempo", hero: "giorno", foe: "diavolo",
        desc: "King Crimson borra el futuro; Gold Experience Requiem lo devuelve a cero. El mismo Passione, dos finales.",
        dial: [
          ["diavolo", "Ya vi cómo termina esto. Borraré ese instante."],
          ["giorno", "Ese es tu error, Diavolo: no hay final que puedas borrar dos veces."],
          ["diavolo", "¡KING CRIMSON!"],
          ["giorno", "Gold Experience Requiem. Vuelve a cero."]
        ]
      },
      {
        title: "La última moneda", hero: "mista", foe: "holhorse",
        desc: "Dos pistoleros, un callejón y seis balas que deciden cuál de los dos sale caminando.",
        dial: [
          ["holhorse", "El Emperor nunca falla. Es la ventaja de tener un arma que piensa."],
          ["mista", "El mío no piensa. Solo cuenta. Y nunca me deja en cuatro."],
          ["holhorse", "¿Superstición? En un tiroteo eso te mata."],
          ["mista", "No. Me mantiene vivo."]
        ]
      },
      {
        title: "El viento contra el cielo", hero: "weather", foe: "puccimih",
        heroBoost: { hp: 1.25, atk: 1.2 },
        desc: "Made in Heaven acelera el universo. Weather Report convoca la tormenta que puede detenerlo.",
        dial: [
          ["puccimih", "¡El tiempo se acelera! ¡Todo lo que amas ya es pasado!"],
          ["weather", "Entonces lloverá sobre el pasado."],
          ["puccimih", "¡Nadie puede alcanzarme a esta velocidad!"],
          ["weather", "No necesito alcanzarte. Solo necesito que el cielo te vea."]
        ]
      },
      {
        title: "La prisión de cristal", hero: "jolyne", foe: "pucci",
        heroBoost: { hp: 1.2, atk: 1.12 },
        desc: "Green Dolphin otra vez, la misma capilla, el mismo sacerdote. Jolyne ya sabe cómo termina.",
        dial: [
          ["pucci", "Volviste. El destino insiste en repetirse."],
          ["jolyne", "Volví porque mi padre me enseñó a no aceptar un guion escrito por otro."],
          ["pucci", "Whitesnake tomará tu memoria y tu Stand."],
          ["jolyne", "Stone Free ya está en tus pies, padre."]
        ]
      },
      {
        title: "El heredero de la flecha", hero: "giorno", foe: "puccimih",
        heroBoost: { hp: 1.2, atk: 1.18 },
        desc: "Dos hombres que tocaron el cielo con una flecha. Solo uno puede quedarse con el futuro.",
        dial: [
          ["puccimih", "La flecha me eligió para reescribir el universo."],
          ["giorno", "La flecha me eligió para que nadie más decida por los demás."],
          ["puccimih", "¡Made in Heaven no conoce rival!"],
          ["giorno", "Requiem tampoco conoce final."]
        ]
      },
      {
        title: "El trono de los siglos", hero: "kars", foe: "puccimih",
        heroBoost: { hp: 1.15, atk: 1.2 },
        desc: "El ser perfecto contra el sacerdote que reescribió el tiempo. Dos finales de dos sagas, frente a frente.",
        dial: [
          ["kars", "Diez mil años esperando la cima. Y ahora aparece un hombre que dice haber visto el final."],
          ["puccimih", "Yo no lo vi. Yo lo escribí."],
          ["kars", "Entonces escríbelo otra vez. Con mi nombre en la última página."],
          ["narrator", "El cielo se parte en dos: una mitad arde, la otra se acelera."]
        ]
      }
    ]
  }
];

/* ------------------- índice plano de episodios ------------------- */
/* Se reconstruye desde la lista base de cada parte, de modo que las
   ampliaciones de historia puedan añadirse y volver a indexar. */
JOJO.storyExtra = STORY_EXTRA;
JOJO.rebuildChapters = function () {
  JOJO.chapters = [];
  JOJO.chapterById = {};
  JOJO.storyParts.forEach(function (p) {
    if (!p._baseChapters) p._baseChapters = p.chapters.slice();
    const base = p._baseChapters;
    const extra = (JOJO.storyExtra && JOJO.storyExtra[p.part]) || [];
    const ordered = extra.length
      ? base.slice(0, -1).concat(extra, base.slice(-1))
      : base.slice();
    p.chapters = ordered;
    ordered.forEach(function (ch, i) {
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
  return JOJO.chapters;
};

JOJO.chaptersByPart = function (part) {
  return JOJO.chapters.filter(function (c) { return c.part === part; });
};

JOJO.nextChapter = function (id) {
  const i = JOJO.chapters.findIndex(function (c) { return c.id === id; });
  return i >= 0 && i < JOJO.chapters.length - 1 ? JOJO.chapters[i + 1] : null;
};

JOJO.rebuildChapters();
