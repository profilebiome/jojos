/* =========================================================
   story.powers.js — ampliación del modo historia
   Episodios de los luchadores de roster.powers.js repartidos por
   las Partes II–VII. Se indexan llamando a JOJO.rebuildChapters().
   ========================================================= */
(function () {
  "use strict";
  const ADD = {
    2: [
      {
        title: "El cuchillo del desierto", hero: "joseph", foe: "donovan",
        boost: { hp: 1.25, atk: 1.2 },
        desc: "Un asesino contratado sigue a Joseph por el desierto de México. Solo hay una duna entre la vida y el filo.",
        dial: [
          ["donovan", "No sé quién eres, pero alguien pagó mucho por tu cabeza."],
          ["joseph", "¡Pues dile a ese alguien que suba el precio, que estoy caro!"],
          ["donovan", "En el desierto no hay testigos. Solo arena."],
          ["joseph", "Y yo tengo un truco que la arena no aguanta: ¡Hamon!"]
        ]
      }
    ],
    3: [
      {
        title: "El sol que no se pone", hero: "joseph", foe: "arabiafats",
        boost: { hp: 1.3, atk: 1.2 },
        desc: "En mitad del desierto, un segundo sol aparece en el cielo. Joseph sabe que ningún sol se queda quieto.",
        dial: [
          ["arabiafats", "¡Mirad! ¡El sol ha salido dos veces hoy!"],
          ["joseph", "Ese no es el sol, es un Stand con muy mal gusto."],
          ["arabiafats", "¡The Sun te derretirá antes de que puedas rodearlo!"],
          ["joseph", "Pues tendré que apagarlo. ¡Avdol, el espejo!"]
        ]
      },
      {
        title: "El barro que recuerda", hero: "polnareff", foe: "cameo",
        boost: { hp: 1.6, atk: 1.5 },
        desc: "Cameo ofrece deseos en un pozo del desierto. Polnareff solo quiere uno: volver a ver a su hermana.",
        dial: [
          ["cameo", "Pide un deseo. Cualquiera. Judgement lo cumplirá."],
          ["polnareff", "Quiero ver a mi hermana otra vez."],
          ["cameo", "Como desees… pero el barro recuerda peor que tú."],
          ["polnareff", "¡Eso no es ella! ¡Silver Chariot, rompe esa cosa!"]
        ]
      },
      {
        title: "El parásito", hero: "joseph", foe: "nena",
        boost: { hp: 1.28, atk: 1.18 },
        desc: "Una chica amable les ofrece agua en el camino. Joseph siente algo húmedo subiendo por su brazo.",
        dial: [
          ["nena", "Beban, están agotados después de tanto desierto."],
          ["joseph", "Qué amable… ¿y por qué te crece la manga?"],
          ["nena", "Porque Empress ya está en tu sangre, viejo."],
          ["joseph", "¡Entonces tendré que sacarte antes de que crezcas más!"]
        ]
      },
      {
        title: "El coche imposible", hero: "polnareff", foe: "zz",
        boost: { hp: 1.6, atk: 1.5 },
        desc: "Un coche aparece en mitad del desierto pidiendo pelea. Cuando se acerca, deja de parecer un coche.",
        dial: [
          ["zz", "¡Este es mi territorio, francés! ¡Wheel of Fortune no deja pasar a nadie!"],
          ["polnareff", "¿Y qué territorio es este? ¿El de los ridículos?"],
          ["zz", "¡Te arrepentirás! ¡Cañón de ruedas, dispara!"],
          ["polnareff", "Silver Chariot: corta esas ruedas."]
        ]
      }
    ],
    4: [
      {
        title: "La cita de Cinderella", hero: "yukako", foe: "aya",
        boost: { hp: 1.6, atk: 1.5 },
        desc: "Yukako quiere un rostro nuevo para el día de su cita. Aya Tsuji le advierte que Cinderella cobra en suerte.",
        dial: [
          ["aya", "Un cambio de rostro dura lo que dura la cita. ¿Seguro que quieres eso?"],
          ["yukako", "Quiero que Koichi me mire distinto una sola vez."],
          ["aya", "Cinderella también cambia la suerte. La tuya ya no será tuya."],
          ["yukako", "¡Entonces prefiero mi cara y mi Stand, gracias!"]
        ]
      },
      {
        title: "Mírame el miedo", hero: "josuke", foe: "terunosuke",
        boost: { hp: 1.6, atk: 1.5 },
        desc: "Terunosuke solo necesita ver qué gesto hace Josuke cuando teme. Si lo descubre, lo doblará como papel.",
        dial: [
          ["terunosuke", "Todo el mundo tiene un gesto. El tuyo lo veré hoy."],
          ["josuke", "¿Y si nunca tengo miedo?"],
          ["terunosuke", "Entonces tendrás que aguantar a Enigma hasta sentirlo."],
          ["josuke", "Crazy Diamond no necesita miedo para repartir."]
        ]
      },
      {
        title: "La espalda maldita", hero: "rohan", foe: "masazo",
        boost: { hp: 1.5, atk: 1.4 },
        desc: "Rohan quiere leer a Masazo, pero Cheap Trick solo pide una cosa: que alguien mire su espalda.",
        dial: [
          ["masazo", "No te acerques por detrás. No mires. Es lo único que te pido."],
          ["rohan", "Un hombre que no quiere que lo lean. Eso sí es interesante."],
          ["masazo", "Cheap Trick mata a quien ve mi espalda. Ya ha pasado cuatro veces."],
          ["rohan", "Entonces tendré que leer tu cara. Heaven's Door."]
        ]
      }
    ],
    5: [
      {
        title: "El avión sin retorno", hero: "bucciarati", foe: "carne",
        desc: "En el avión, uno de los miembros de La Squadra muere antes de la pelea. Su Stand no muere con él.",
        dial: [
          ["carne", "Si me matas, empeora. Notorious B.I.G. no entiende de vivos."],
          ["bucciarati", "Entonces no pienso matarte. Pienso tirarte."],
          ["carne", "¡Perseguirá todo lo que se mueva en este avión!"],
          ["bucciarati", "Sticky Fingers: abre una puerta al mar."]
        ]
      }
    ],
    6: [
      {
        title: "La memoria de tres recuerdos", hero: "jolyne", foe: "miumiu",
        boost: { hp: 1.5, atk: 1.4 },
        desc: "Miu Miu borra la memoria a corto plazo de Jolyne. Cada día conoce a alguien nuevo. Cada día, su enemigo.",
        dial: [
          ["miumiu", "¿Otra vez aquí? Te lo he contado todo cinco veces."],
          ["jolyne", "Entonces déjame un mensaje en la pared antes de que lo olvide."],
          ["miumiu", "Jail House Lock no deja mensajes. Solo deja huecos."],
          ["jolyne", "Pues Stone Free escribirá con hilo, y el hilo no olvida."]
        ]
      },
      {
        title: "El yoyó ácido", hero: "anasui", foe: "dang",
        boost: { hp: 1.5, atk: 1.4 },
        desc: "Un guardia juega con un yoyó en el pasillo. El suelo de metal se está disolviendo bajo los pies.",
        dial: [
          ["dang", "El yoyó te ha tocado. Ya puedes llorar."],
          ["anasui", "Diver Down: si puedo tocar una pared, puedo deshacer el ácido."],
          ["dang", "No queda pared. Solo ácido y tú."],
          ["anasui", "Entonces usaré tu yoyó de pared."]
        ]
      }
    ],
    7: [
      {
        title: "El sol contra el cuchillo", hero: "arabiafats", foe: "donovan",
        boost: { hp: 1.2, atk: 1.15 },
        desc: "Dos verdugos de desierto se encuentran en una duna que no aparece en ningún mapa.",
        dial: [
          ["donovan", "Nunca he fallado un tiro en el desierto."],
          ["arabiafats", "Yo nunca he fallado un mediodía."],
          ["donovan", "Entonces te cubriré los ojos con arena."],
          ["narrator", "El segundo sol sale sobre la duna. El cuchillo brilla y se derrite."]
        ]
      },
      {
        title: "El barro contra la carne", hero: "carne", foe: "cameo",
        boost: { hp: 1.3, atk: 1.2 },
        desc: "Una masa que no muere y un barro que da forma a los muertos. Solo uno puede seguir caminando.",
        dial: [
          ["cameo", "Judgement puede darte lo que quieras. ¿Qué quiere una cosa que ya está muerta?"],
          ["carne", "Comer."],
          ["cameo", "Entonces te daré un ejército de barro."],
          ["carne", "El barro también se digiere."]
        ]
      },
      {
        title: "Dos memorias", hero: "telence", foe: "miumiu",
        boost: { hp: 1.2, atk: 1.2 },
        desc: "Un ladrón de almas contra una ladrona de recuerdos. Atum lee el alma; Jail House Lock borra lo leído.",
        dial: [
          ["telence", "Puedo ver tu alma en un juego. Es lo único que necesito."],
          ["miumiu", "Y yo puedo hacer que olvides que estabas jugando."],
          ["telence", "Atum, apunta cada recuerdo antes de que desaparezca."],
          ["miumiu", "Qué tierno. Ya lo he borrado."]
        ]
      },
      {
        title: "La corona de crisálida", hero: "aya", foe: "greenbaby",
        boost: { hp: 1.2, atk: 1.1 },
        desc: "Cinderella acepta embellecer al Bebé Verde. El bebé solo quiere crecer, y crecer es encoger al mundo.",
        dial: [
          ["aya", "Siéntate, pequeño. Cinderella te hará el ser más hermoso de Morioh."],
          ["greenbaby", "…(el bebé mira su propia mano, que ya es una montaña)"],
          ["aya", "Espera. ¿Por qué la camilla es cada vez más grande?"],
          ["narrator", "La esteticista sigue en su sitio: es el mundo el que se ha vuelto diminuto."]
        ]
      }
    ]
  };

  Object.keys(ADD).forEach(function (part) {
    const n = Number(part);
    JOJO.storyExtra[n] = (JOJO.storyExtra[n] || []).concat(ADD[n]);
  });
  JOJO.rebuildChapters();
})();
