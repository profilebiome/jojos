/* =========================================================
   ui/portrait.js — sprites pixel-art de los luchadores
   Cada personaje se dibuja en una rejilla de 48×60 píxeles con
   su peinado, ropa, color de ojos y accesorios icónicos del anime:
   la gorra de Jotaro, el tupé de Josuke, los rizos de Giorno,
   los moños de Jolyne, la melena de DIO, la armadura de Kars…
   El SVG se compone agrupando píxeles por color (rutas de una sola
   pasada), así el resultado es nítido, ligero y sin imágenes externas.
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const esc = JOJO.util.esc;

  const W = 48;
  const H = 60;
  const U = 4; // tamaño de cada píxel en unidades del viewBox

  /* ------------------------------ color ------------------------------ */
  function hash(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function shade(hex, amount) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || "#888888"));
    if (!m) return hex || "#888888";
    const out = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)].map(function (v) {
      const n = amount < 0 ? v * (1 + amount) : v + (255 - v) * amount;
      return Math.max(0, Math.min(255, Math.round(n)));
    });
    return "#" + out.map(function (v) { return v.toString(16).padStart(2, "0"); }).join("");
  }

  function mix(a, b, t) {
    const pa = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(a || "#000000"));
    const pb = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(b || "#ffffff"));
    if (!pa || !pb) return a || b;
    const out = [1, 2, 3].map(function (i) {
      const va = parseInt(pa[i], 16);
      const vb = parseInt(pb[i], 16);
      return Math.round(va + (vb - va) * Math.max(0, Math.min(1, t)));
    });
    return "#" + out.map(function (v) { return v.toString(16).padStart(2, "0"); }).join("");
  }

  const SKIN = {
    fair:  { hi: "#FFE4C4", base: "#EFCBA4", shadow: "#C3936B" },
    warm:  { hi: "#F0CDA2", base: "#D9A878", shadow: "#A8764E" },
    olive: { hi: "#E8CDA0", base: "#CFAA78", shadow: "#9C774C" },
    deep:  { hi: "#C08A5E", base: "#9A6440", shadow: "#6B4127" },
    pale:  { hi: "#F4EDE6", base: "#E2D5CB", shadow: "#B29F94" },
    stone: { hi: "#E6DCCC", base: "#CBBBA4", shadow: "#9A8974" },
    metal: { hi: "#E3EAF0", base: "#B7C2CC", shadow: "#7D8A96" }
  };

  const EYE = {
    blue: "#4E8CD0",
    teal: "#2FA89B",
    amber: "#D8A43A",
    green: "#4E9A4A",
    red: "#C0392B",
    violet: "#8A5AC0",
    grey: "#7E8A99",
    brown: "#7A4A2A"
  };

  /* ---------------------- rasgos icónicos por personaje ---------------------- */
  /* style: cap · pompadour · curls · buns · spiky · slick · swept · long · bob
     short · bang · tower · bun · headband · hat · tophat · helmet · horned · bald
     outfit: victorian · suit · coat · school · open · prison · tank · pillar
             dress · military · robe · armor · shirt
     extra: star · chain · heart · ladybug · zipper · cross · scar · markings · scarf */
  const LOOKS = {
    /* Parte I */
    jonathan: { hair: "#3B2A22", style: "swept", outfit: "victorian", extra: "star", eyes: "blue" },
    zeppeli: { hair: "#C9CEDA", style: "tophat", outfit: "victorian", eyes: "grey" },
    speedwagon: { hair: "#D8B56A", style: "hat", outfit: "victorian", eyes: "grey" },
    dio1: { hair: "#E4C56B", style: "slick", outfit: "victorian", extra: "heart", skin: "pale", eyes: "amber", evil: true },
    tarkus: { hair: "#2A2A33", style: "bald", outfit: "armor", skin: "pale", eyes: "grey" },
    bruford: { hair: "#3A3A4A", style: "long", outfit: "armor", skin: "pale", eyes: "grey" },
    jack: { hair: "#2A2320", style: "hat", outfit: "coat", eyes: "red", evil: true },
    doobie: { hair: "#231C1A", style: "bald", outfit: "robe", skin: "pale", eyes: "red", evil: true },
    wangchan: { hair: "#231C1A", style: "bald", outfit: "robe", eyes: "red", evil: true },
    dire: { hair: "#4A3A2A", style: "spiky", outfit: "tank", eyes: "brown" },
    tonpetty: { hair: "#D8D3C8", style: "bald", outfit: "robe", eyes: "grey" },

    /* Parte II */
    joseph: { hair: "#5A3B26", style: "swept", outfit: "tank", extra: "scarf", eyes: "teal" },
    caesar: { hair: "#E6C86F", style: "long", outfit: "suit", eyes: "green" },
    lisa: { hair: "#2A2230", style: "long", outfit: "dress", eyes: "brown" },
    stroheim: { hair: "#C9CEDA", style: "helmet", outfit: "military", skin: "metal", eyes: "blue" },
    santana: { hair: "#8A7A5A", style: "horned", outfit: "pillar", skin: "stone", eyes: "amber" },
    esidisi: { hair: "#6B2A2A", style: "bald", outfit: "pillar", skin: "stone", eyes: "red", extra: "markings", evil: true },
    wamuu: { hair: "#D8C27A", style: "horned", outfit: "pillar", skin: "stone", eyes: "amber", evil: true },
    kars: { hair: "#C9B6E0", style: "long", outfit: "pillar", skin: "stone", eyes: "red", extra: "markings", evil: true, cloth: "#C9BBA6" },
    straizo: { hair: "#2A2430", style: "slick", outfit: "coat", skin: "pale", eyes: "red", evil: true },
    donovan: { hair: "#3A2A22", style: "hat", outfit: "coat", eyes: "brown", evil: true },
    wiredbeck: { hair: "#3A2A22", style: "spiky", outfit: "tank", skin: "pale", eyes: "grey", evil: true },

    /* Parte III */
    jotaro: { hair: "#161A26", style: "cap", outfit: "coat", extra: "chain", eyes: "teal", cloth: "#1D2740" },
    avdol: { hair: "#2B2B33", style: "short", outfit: "robe", skin: "deep", eyes: "amber", extra: "headband", cloth: "#8E2B2B" },
    kakyoin: { hair: "#A83A2E", style: "bang", outfit: "school", eyes: "violet", cloth: "#2E6B3A" },
    polnareff: { hair: "#D5D9E4", style: "tower", outfit: "tank", eyes: "blue", cloth: "#17171F" },
    iggy: { beast: "dog" },
    dio3: { hair: "#E8CC6E", style: "long", outfit: "open", extra: "heart", skin: "pale", eyes: "amber", evil: true, cloth: "#C09A2E" },
    vanilla: { hair: "#D8D4E2", style: "bald", outfit: "robe", skin: "pale", eyes: "red", evil: true },
    holhorse: { hair: "#D8B56A", style: "hat", outfit: "coat", eyes: "brown" },
    ndoul: { hair: "#2A2A33", style: "bald", outfit: "robe", skin: "deep", eyes: "grey", evil: true },
    darby: { hair: "#3A2E4A", style: "slick", outfit: "suit", eyes: "grey", evil: true },
    telence: { hair: "#3A2E4A", style: "slick", outfit: "shirt", eyes: "grey", evil: true },
    death13: { hair: "#B9B0A0", style: "short", outfit: "shirt", eyes: "blue" },
    anubis: { hair: "#3A2A22", style: "swept", outfit: "tank", skin: "stone", eyes: "red", evil: true },
    hangedman: { hair: "#3A2A22", style: "bald", outfit: "coat", eyes: "grey", evil: true },
    justice: { hair: "#B9B4AC", style: "bun", outfit: "dress", eyes: "grey", evil: true },
    lovers: { hair: "#2A2430", style: "slick", outfit: "suit", eyes: "brown", evil: true },
    towerofgray: { hair: "#3A3A4A", style: "spiky", outfit: "coat", eyes: "red", evil: true },
    rubberz: { hair: "#7A8A3A", style: "short", outfit: "tank", eyes: "green", evil: true },
    mariah: { hair: "#4A2B2B", style: "long", outfit: "dress", skin: "warm", eyes: "brown", evil: true },
    alessi: { hair: "#3A2A22", style: "swept", outfit: "tank", eyes: "brown", evil: true },
    oingo: { hair: "#3A2A22", style: "short", outfit: "shirt", eyes: "brown" },
    petshop: { beast: "bird" },
    nena: { hair: "#8A4A6A", style: "long", outfit: "dress", eyes: "violet", evil: true },
    zz: { hair: "#3A2A22", style: "bald", outfit: "tank", eyes: "grey", evil: true },
    arabiafats: { hair: "#2A2430", style: "short", outfit: "robe", eyes: "grey", evil: true },
    cameo: { hair: "#5A4A2A", style: "spiky", outfit: "robe", eyes: "amber", evil: true },

    /* Parte IV */
    josuke: { hair: "#1E2230", style: "pompadour", outfit: "school", extra: "chain", eyes: "blue", cloth: "#1F2B4A" },
    okuyasu: { hair: "#22242E", style: "spiky", outfit: "school", extra: "scar", eyes: "brown" },
    koichi: { hair: "#B9B0A0", style: "short", outfit: "school", eyes: "brown" },
    rohan: { hair: "#4E7A4A", style: "headband", outfit: "suit", eyes: "green" },
    kira: { hair: "#D8C98A", style: "slick", outfit: "suit", eyes: "violet", evil: true },
    kirabtd: { hair: "#D8C98A", style: "slick", outfit: "suit", eyes: "violet", evil: true },
    yukako: { hair: "#2A2230", style: "long", outfit: "school", eyes: "brown", evil: true },
    keicho: { hair: "#2A2430", style: "short", outfit: "school", eyes: "grey" },
    akira: { hair: "#3A2A22", style: "spiky", outfit: "tank", eyes: "amber", evil: true },
    shigechi: { hair: "#3A2A22", style: "short", outfit: "shirt", eyes: "brown", evil: true },
    angelo: { hair: "#2A2430", style: "bald", outfit: "tank", skin: "warm", eyes: "grey", evil: true },
    yuya: { hair: "#3A2A22", style: "swept", outfit: "shirt", eyes: "brown", evil: true },
    tonio: { hair: "#3A2A22", style: "short", outfit: "shirt", eyes: "brown" },
    mikitaka: { hair: "#D8C27A", style: "long", outfit: "suit", eyes: "green" },
    ken: { hair: "#3A2A22", style: "short", outfit: "shirt", eyes: "brown" },
    toyohiro: { hair: "#3A2A22", style: "short", outfit: "tank", eyes: "brown", evil: true },
    aya: { hair: "#6B4A3A", style: "long", outfit: "dress", eyes: "brown", evil: true },
    terunosuke: { hair: "#3A2A22", style: "slick", outfit: "school", eyes: "grey", evil: true },
    masazo: { hair: "#3A2A22", style: "short", outfit: "shirt", eyes: "grey" },

    /* Parte V */
    giorno: { hair: "#E8CC6E", style: "curls", outfit: "open", extra: "ladybug", eyes: "green", cloth: "#B45C8C" },
    bucciarati: { hair: "#1C1F2B", style: "bob", outfit: "suit", extra: "zipper", eyes: "blue", cloth: "#E8E8F0" },
    mista: { hair: "#1C1F2B", style: "hat", outfit: "open", extra: "ladybug", eyes: "brown", cloth: "#2A3A6A" },
    narancia: { hair: "#1C1F2B", style: "spiky", outfit: "open", extra: "headband", eyes: "brown", cloth: "#2A3A6A" },
    abbacchio: { hair: "#CFCFDA", style: "long", outfit: "suit", eyes: "violet", cloth: "#17171F" },
    fugo: { hair: "#E8E2D5", style: "short", outfit: "suit", eyes: "red", cloth: "#3A2A3A" },
    trish: { hair: "#E79AB8", style: "long", outfit: "dress", eyes: "green", cloth: "#E7A6BE" },
    diavolo: { hair: "#E0608A", style: "spiky", outfit: "open", eyes: "green", evil: true, cloth: "#8A1F3A", pattern: "spots" },
    risotto: { hair: "#CFCFDA", style: "short", outfit: "suit", skin: "pale", eyes: "red", evil: true },
    prosciutto: { hair: "#D8C27A", style: "slick", outfit: "suit", eyes: "blue", evil: true },
    ghiaccio: { hair: "#7FA8C9", style: "bob", outfit: "suit", eyes: "blue", evil: true },
    melone: { hair: "#3A2A22", style: "long", outfit: "open", eyes: "violet", evil: true },
    illuso: { hair: "#2A2430", style: "long", outfit: "suit", eyes: "red", evil: true },
    formaggio: { hair: "#3A2A22", style: "spiky", outfit: "shirt", eyes: "brown", evil: true },
    cioccolata: { hair: "#2A2A33", style: "short", outfit: "suit", eyes: "green", evil: true },
    secco: { hair: "#2A2A33", style: "bald", outfit: "tank", skin: "pale", eyes: "red", evil: true },
    polpo: { hair: "#2A2A33", style: "bald", outfit: "robe", eyes: "grey", evil: true },
    squalo: { hair: "#3A2A22", style: "short", outfit: "shirt", eyes: "blue", evil: true },
    tiziano: { hair: "#B9B0A0", style: "short", outfit: "suit", eyes: "violet", evil: true },
    scolippi: { hair: "#3A2A22", style: "short", outfit: "shirt", eyes: "brown" },
    carne: { hair: "#2A2430", style: "bald", outfit: "tank", eyes: "red", evil: true },

    /* Parte VI */
    jolyne: { hair: "#2E7D6B", style: "buns", outfit: "prison", extra: "star", eyes: "green", cloth: "#2C7A6A" },
    ermes: { hair: "#3A2A22", style: "buns", outfit: "prison", skin: "deep", eyes: "brown", cloth: "#2C7A6A" },
    anasui: { hair: "#E79AB8", style: "hat", outfit: "prison", eyes: "violet", cloth: "#2C7A6A" },
    weather: { hair: "#E8E8F0", style: "hat", outfit: "coat", eyes: "blue", cloth: "#17171F" },
    ff: { hair: "#2E8A5A", style: "short", outfit: "prison", skin: "pale", eyes: "green", cloth: "#2C7A6A" },
    emporio: { hair: "#3A2A22", style: "hat", outfit: "shirt", eyes: "brown", cloth: "#2A3A6A" },
    pucci: { hair: "#E8E4F0", style: "short", outfit: "robe", extra: "cross", skin: "pale", eyes: "grey", evil: true, cloth: "#E8E4F0" },
    puccimih: { hair: "#E8E4F0", style: "short", outfit: "robe", extra: "cross", skin: "pale", eyes: "grey", glow: true, evil: true },
    gwess: { hair: "#C97A9A", style: "bob", outfit: "prison", eyes: "violet", evil: true },
    lang: { hair: "#3A2A22", style: "short", outfit: "prison", eyes: "grey", evil: true },
    westwood: { hair: "#3A2A22", style: "bald", outfit: "prison", eyes: "brown", evil: true },
    kenzou: { hair: "#B9B4AC", style: "bald", outfit: "robe", eyes: "grey", evil: true },
    ungalo: { hair: "#3A2A22", style: "short", outfit: "shirt", eyes: "brown", evil: true },
    rikiel: { hair: "#3A2A22", style: "short", outfit: "shirt", eyes: "brown", evil: true },
    versus: { hair: "#2A2430", style: "short", outfit: "shirt", eyes: "grey", evil: true },
    johngalli: { hair: "#2A2430", style: "hat", outfit: "coat", eyes: "grey", evil: true },
    sportsmaxx: { hair: "#3A2A22", style: "short", skin: "deep", outfit: "prison", eyes: "brown", evil: true },
    mcqueen: { hair: "#3A2A22", style: "short", outfit: "prison", eyes: "brown", evil: true },
    miraschon: { hair: "#B9B0A0", style: "bob", outfit: "prison", eyes: "grey", evil: true },
    greenbaby: { hair: "#4E7A4A", style: "bald", outfit: "shirt", skin: "pale", eyes: "green", evil: true },
    miumiu: { hair: "#3A2A22", style: "buns", outfit: "prison", eyes: "brown", evil: true },
    dang: { hair: "#3A2A22", style: "hat", outfit: "shirt", eyes: "grey", evil: true }
  };

  const STYLE_TAGS = [
    ["calvo", "bald"], ["sombrero", "hat"], ["hat", "hat"], ["preso", "buns"],
    ["cyborg", "helmet"], ["pilar", "horned"], ["mujer", "long"]
  ];

  const HAIR_FALLBACK = ["#2A2430", "#3A2A22", "#E4C56B", "#C9CEDA", "#4A2B2B"];

  function outfitFor(ch) {
    switch (ch.part) {
      case 1: return "victorian";
      case 2: return "suit";
      case 3: return "coat";
      case 4: return "school";
      case 5: return "open";
      case 6: return "prison";
      default: return "coat";
    }
  }

  function styleFor(ch) {
    const tags = ch.tags || [];
    const role = String(ch.role || "").toLowerCase();
    for (let i = 0; i < STYLE_TAGS.length; i++) {
      if (tags.indexOf(STYLE_TAGS[i][0]) >= 0 || role.indexOf(STYLE_TAGS[i][0]) >= 0) return STYLE_TAGS[i][1];
    }
    const h = hash(ch.id + "hair") % 4;
    if (ch.part === 3 || ch.part === 5) return h < 3 ? "slick" : "short";
    if (ch.part === 2) return h < 2 ? "swept" : "spiky";
    return h < 2 ? "spiky" : "swept";
  }

  function skinFor(ch) {
    const tags = ch.tags || [];
    const role = String(ch.role || "").toLowerCase();
    const has = function (t) { return tags.indexOf(t) >= 0; };
    if (has("cyborg") || role.indexOf("cyborg") >= 0) return SKIN.metal;
    if (has("pilar") || has("pillar") || role.indexOf("pilar") >= 0) return SKIN.stone;
    if (has("vampiro") || has("vampire") || has("zombie") || has("muerto")) return SKIN.pale;
    const h = hash(ch.id) % 100;
    if (h < 38) return SKIN.fair;
    if (h < 62) return SKIN.warm;
    if (h < 80) return SKIN.olive;
    if (h < 90) return SKIN.deep;
    return SKIN.pale;
  }

  function resolve(ch) {
    const custom = LOOKS[ch.id] || {};
    const look = {
      style: custom.style || styleFor(ch),
      outfit: custom.outfit || outfitFor(ch),
      hair: custom.hair || HAIR_FALLBACK[hash(ch.id + "c") % HAIR_FALLBACK.length],
      skin: SKIN[custom.skin] || skinFor(ch),
      eyes: EYE[custom.eyes] || EYE[hash(ch.id + "eye") % 2 ? "blue" : "brown"],
      extra: custom.extra || "",
      pattern: custom.pattern || "",
      beast: custom.beast || null,
      evil: !!custom.evil || ch.side === "foe" && (ch.tags || []).indexOf("jefe") >= 0,
      vampire: (ch.tags || []).indexOf("vampiro") >= 0,
      glow: !!custom.glow,
      accent: ch.color || "#FF4332",
      gradient: ch.gradient || ["#1a1a22", "#07070b"]
    };
    const cloth = custom.cloth || mix(look.gradient[0], "#ffffff", 0.16);
    look.cloth = cloth;
    look.clothHi = mix(cloth, "#ffffff", 0.22);
    look.clothLo = mix(cloth, "#000000", 0.42);
    look.hairHi = mix(look.hair, "#ffffff", 0.26);
    look.hairLo = mix(look.hair, "#000000", 0.4);
    look.hat = "#1A1A24";
    return look;
  }

  function palette(L) {
    return {
      ink: "#08080D",
      aura: L.accent,
      aura2: shade(L.accent, -0.45),
      clothLo: L.clothLo,
      cloth: L.cloth,
      clothHi: L.clothHi,
      metalLo: "#6E7A86",
      metal: "#AEB9C4",
      metalHi: "#DCE4EC",
      skindk: L.skin.shadow,
      skin: L.skin.base,
      skinhi: L.skin.hi,
      white: "#F7F1E6",
      iris: L.eyes,
      pupil: "#0A0A12",
      shine: "#FFFFFF",
      hairLo: L.hairLo,
      hair: L.hair,
      hairHi: L.hairHi,
      hatLo: "#0C0C14",
      hat: L.hat,
      hatHi: "#3A3A4A",
      gold: "#E8C56A",
      goldLo: "#A8862E",
      accentLo: shade(L.accent, -0.4),
      accent: L.accent,
      red: "#C0392B",
      line: "#2A1B14"
    };
  }

  const ORDER = [
    "ink",
    "clothLo", "cloth", "clothHi",
    "metalLo", "metal", "metalHi",
    "hatLo", "hat", "hatHi",
    "red",
    "skindk", "skin", "skinhi",
    "white", "iris", "pupil", "shine",
    "goldLo", "gold",
    "hairLo", "hair", "hairHi",
    "accentLo", "accent",
    "line"
  ];

  /* ------------------------------ rejilla ------------------------------ */
  function Grid() {
    this.px = new Array(W * H).fill(null);
  }
  Grid.prototype.set = function (x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    this.px[y * W + x] = c;
  };
  Grid.prototype.rect = function (x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  };
  Grid.prototype.sym = function (x, y, w, h, c) {
    this.rect(x, y, w, h, c);
    this.rect(W - x - w, y, w, h, c);
  };
  Grid.prototype.h = function (x1, x2, y, c) {
    for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) this.set(x, y, c);
  };
  Grid.prototype.v = function (x, y1, y2, c) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) this.set(x, y, c);
  };
  Grid.prototype.ellipse = function (cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) {
      for (let x = -rx; x <= rx; x++) {
        if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1.02) this.set(cx + x, cy + y, c);
      }
    }
  };
  Grid.prototype.star = function (cx, cy, c) {
    this.set(cx, cy - 1, c);
    this.h(cx - 1, cx + 1, cy, c);
    this.set(cx, cy + 1, c);
  };

  /* ------------------------------ aura ------------------------------ */
  function drawAura(g, L) {
    const cx = 24, cy = 24;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        const d = dx * 0.7 + dy;
        /* halo de píxeles suelto, sin ruido pegado a la silueta */
        if (d > 13 && d < 28 && (x + y) % 5 === 0 && (x * y) % 3 === 0) {
          g.set(x, y, d < 20 ? "aura" : "aura2");
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      const y0 = 12 + k * 11;
      for (let i = 0; i < 6; i++) {
        g.set(2 + i, y0 - i, "aura2");
        g.set(45 - i, y0 - i, "aura2");
      }
    }
  }

  /* ------------------------------ cabeza ------------------------------ */
  const HEAD = [
    [18, 12], [17, 14], [16, 16], [16, 16], [16, 16], [15, 18], [15, 18],
    [15, 18], [15, 18], [15, 18], [15, 18], [15, 18], [15, 18], [15, 18],
    [16, 16], [16, 16], [17, 14], [18, 12], [19, 10]
  ];

  function drawNeck(g) {
    g.rect(20, 29, 8, 11, "skin");
    g.rect(20, 29, 8, 2, "skindk");
    g.rect(21, 32, 2, 5, "skinhi");
    g.rect(26, 32, 2, 5, "skindk");
  }

  function drawHead(g) {
    for (let i = 0; i < HEAD.length; i++) {
      const y = 13 + i;
      g.rect(HEAD[i][0], y, HEAD[i][1], 1, "skin");
      if (i >= 5 && i <= 12) g.set(HEAD[i][0] + HEAD[i][1] - 1, y, "skindk");
    }
    g.sym(13, 22, 2, 5, "skin");
    g.set(13, 22, "skindk");
    g.set(34, 22, "skindk");
    /* frente iluminada y sombra de mandíbula */
    g.h(19, 28, 17, "skinhi");
    g.h(18, 29, 18, "skinhi");
    g.h(20, 27, 30, "skindk");
    g.set(19, 28, "skindk");
    g.set(28, 28, "skindk");
    /* nariz */
    g.set(23, 26, "skindk");
    g.rect(24, 27, 2, 1, "skindk");
    /* boca */
    g.h(21, 27, 29, "line");
    g.set(21, 28, "skindk");
  }

  function drawFace(g, L) {
    /* ojos grandes de anime, con iris del color del Stand */
    g.rect(18, 22, 5, 3, "white");
    g.rect(25, 22, 5, 3, "white");
    g.rect(20, 22, 2, 3, "iris");
    g.rect(26, 22, 2, 3, "iris");
    g.set(21, 24, "pupil");
    g.set(27, 24, "pupil");
    g.set(20, 22, "shine");
    g.set(26, 22, "shine");
    g.h(18, 22, 25, "skindk");
    g.h(25, 29, 25, "skindk");
    /* pestañas y cejas */
    g.h(17, 22, 21, "line");
    g.h(26, 31, 21, "line");
    if (L.evil) {
      g.set(17, 20, "line"); g.set(18, 20, "line");
      g.set(30, 20, "line"); g.set(31, 20, "line");
      g.h(23, 27, 30, "line");
      g.set(28, 29, "line"); g.set(29, 28, "line");
    } else {
      g.set(19, 20, "line"); g.set(20, 19, "line");
      g.set(27, 19, "line"); g.set(28, 20, "line");
      g.set(22, 30, "skindk"); g.set(26, 30, "skindk");
    }
    /* cicatriz de Okuyasu */
    if (L.extra === "scar") {
      g.v(31, 22, 24, "line");
      g.h(30, 32, 23, "line");
    }
    /* colmillos de vampiro */
    if (L.vampire) {
      g.set(20, 30, "white");
      g.set(28, 30, "white");
    }
  }

  /* ------------------------------ pelo ------------------------------ */
  function drawHair(g, L) {
    const s = L.style;
    if (s === "bald") {
      g.h(18, 29, 14, "skinhi");
      g.h(19, 28, 15, "skinhi");
      g.set(17, 16, "skindk"); g.set(30, 16, "skindk");
      return;
    }
    if (s === "cap") {
      /* pelo rizado que asoma por detrás de la gorra */
      g.rect(11, 15, 3, 9, "hairLo");
      g.rect(34, 15, 3, 9, "hairLo");
      g.rect(13, 18, 2, 5, "hair");
      g.rect(34, 18, 2, 5, "hair");
      /* copa ceñida al cráneo, no un sombrero de ala ancha */
      g.rect(13, 10, 22, 7, "hat");
      g.rect(15, 7, 18, 4, "hat");
      g.h(17, 31, 6, "hat");
      g.h(14, 34, 15, "gold");
      g.rect(10, 17, 28, 2, "hatLo");
      g.rect(8, 18, 4, 2, "hatLo");
      g.star(29, 12, "gold");
      g.set(29, 12, "accent");
      g.h(16, 30, 9, "hatHi");
      return;
    }
    if (s === "tophat") {
      g.rect(13, 12, 22, 5, "hair");
      g.rect(16, 0, 16, 12, "hat");
      g.rect(7, 12, 34, 2, "hat");
      g.h(16, 31, 9, "accent");
      g.v(19, 2, 8, "hatHi");
      g.h(16, 31, 11, "hatLo");
      return;
    }
    if (s === "hat") {
      g.rect(13, 12, 22, 6, "hair");
      g.rect(14, 6, 20, 6, "hat");
      g.rect(16, 4, 16, 3, "hat");
      g.rect(7, 11, 34, 3, "hat");
      g.h(8, 39, 13, "hatLo");
      g.h(14, 34, 9, "accent");
      g.h(16, 32, 6, "hatHi");
      g.rect(13, 16, 2, 4, "hairLo");
      g.rect(33, 16, 2, 4, "hairLo");
      return;
    }
    if (s === "helmet") {
      g.rect(13, 8, 22, 9, "metal");
      g.rect(12, 15, 24, 2, "metalHi");
      g.h(14, 33, 23, "metalLo");
      g.set(15, 10, "gold"); g.set(32, 10, "gold");
      g.rect(27, 21, 5, 4, "metalLo");
      g.rect(28, 22, 3, 2, "accent");
      g.h(16, 31, 7, "metalHi");
      return;
    }
    if (s === "horned") {
      g.rect(14, 10, 20, 8, "hair");
      g.rect(12, 6, 3, 6, "metalHi");
      g.rect(33, 6, 3, 6, "metalHi");
      g.set(12, 5, "metal"); g.set(35, 5, "metal");
      g.h(15, 32, 18, "accent");
      g.h(17, 30, 9, "hairHi");
      return;
    }
    if (s === "pompadour") {
      /* tupé alto y redondeado con la onda cayendo al lado derecho */
      g.rect(12, 11, 24, 7, "hair");
      g.rect(14, 7, 20, 6, "hair");
      g.rect(17, 4, 16, 4, "hair");
      g.rect(19, 2, 12, 3, "hair");
      g.rect(30, 6, 7, 9, "hair");
      g.rect(32, 13, 3, 4, "hairLo");
      g.h(18, 30, 3, "hairHi");
      g.h(15, 30, 11, "hairHi");
      g.v(21, 5, 12, "hairLo");
      g.v(29, 4, 10, "hairHi");
      g.sym(13, 17, 2, 5, "hairLo");
      return;
    }
    if (s === "curls") {
      g.rect(13, 10, 22, 8, "hair");
      g.ellipse(16, 11, 4, 4, "hair");
      g.ellipse(24, 7, 4, 4, "hair");
      g.ellipse(32, 11, 4, 4, "hair");
      g.rect(12, 18, 3, 9, "hairLo");
      g.rect(33, 18, 3, 9, "hairLo");
      g.set(16, 7, "hairHi"); g.set(24, 3, "hairHi"); g.set(32, 7, "hairHi");
      g.h(17, 30, 12, "hairHi");
      return;
    }
    if (s === "buns") {
      g.rect(13, 10, 22, 8, "hair");
      g.ellipse(17, 7, 4, 4, "hair");
      g.ellipse(31, 7, 4, 4, "hair");
      g.rect(11, 17, 3, 18, "hair");
      g.rect(34, 17, 3, 13, "hair");
      g.h(17, 30, 11, "hairHi");
      g.set(16, 5, "hairHi"); g.set(30, 5, "hairHi");
      g.set(17, 10, "accent"); g.set(31, 10, "accent");
      g.set(12, 34, "hairLo"); g.set(35, 29, "hairLo");
      return;
    }
    if (s === "long") {
      /* melena con la coronilla redondeada y los lados escalonados */
      g.rect(13, 10, 22, 7, "hair");
      g.rect(15, 8, 18, 3, "hair");
      g.rect(18, 6, 12, 2, "hair");
      g.rect(11, 14, 4, 8, "hair");
      g.rect(33, 14, 4, 8, "hair");
      /* melena escalonada que se afila hacia la punta */
      g.rect(10, 21, 3, 10, "hair");
      g.rect(11, 31, 3, 6, "hair");
      g.rect(12, 37, 2, 4, "hairLo");
      g.rect(35, 21, 3, 9, "hair");
      g.rect(34, 30, 3, 6, "hair");
      g.rect(33, 36, 2, 3, "hairLo");
      /* flequillo con pico de viuda sobre la frente */
      g.h(15, 32, 18, "hair");
      g.rect(22, 19, 4, 1, "hair");
      g.h(16, 31, 9, "hairHi");
      /* mechones: separa la melena en franjas en vez de un bloque plano */
      g.v(11, 18, 40, "hairLo");
      g.v(36, 18, 38, "hairLo");
      g.v(12, 22, 36, "hairHi");
      g.v(35, 22, 34, "hairHi");
      for (let y = 38; y < 43; y += 2) {
        g.set(10 + (y % 2), y, "hairLo");
        g.set(37 - (y % 2), y, "hairLo");
      }
      g.set(11, 41, "hairLo"); g.set(36, 38, "hairLo");
      return;
    }
    if (s === "bob") {
      g.rect(13, 8, 22, 10, "hair");
      g.rect(12, 16, 4, 10, "hairLo");
      g.rect(32, 16, 4, 10, "hairLo");
      g.h(15, 32, 9, "hairHi");
      g.h(14, 33, 16, "hair");
      return;
    }
    if (s === "short") {
      g.rect(14, 10, 20, 7, "hair");
      g.rect(16, 7, 16, 5, "hair");
      g.h(17, 30, 8, "hairHi");
      g.sym(14, 16, 2, 4, "hairLo");
      return;
    }
    if (s === "bang") {
      g.rect(14, 10, 20, 7, "hair");
      g.rect(16, 7, 16, 5, "hair");
      g.rect(31, 15, 2, 12, "hair");
      g.set(32, 26, "hairLo"); g.set(31, 27, "hairLo");
      g.h(17, 30, 8, "hairHi");
      return;
    }
    if (s === "tower") {
      /* cepillo vertical de Polnareff: escalonado y con puntas, no un cilindro */
      g.rect(14, 14, 20, 4, "hair");
      g.rect(15, 11, 18, 4, "hair");
      g.rect(17, 8, 14, 4, "hair");
      g.rect(19, 5, 10, 4, "hair");
      g.rect(21, 3, 6, 3, "hair");
      g.set(20, 2, "hair"); g.set(24, 1, "hair"); g.set(27, 3, "hair");
      g.set(16, 7, "hairLo"); g.set(31, 9, "hairLo");
      g.set(17, 3, "hairLo"); g.set(28, 2, "hairLo");
      g.v(19, 6, 13, "hairHi");
      g.v(24, 2, 14, "hairHi");
      g.v(29, 8, 14, "hairLo");
      g.h(15, 32, 17, "hairLo");
      return;
    }
    if (s === "bun") {
      g.rect(14, 10, 20, 7, "hair");
      g.ellipse(24, 6, 5, 4, "hair");
      g.rect(12, 17, 3, 9, "hairLo");
      g.h(17, 30, 9, "hairHi");
      return;
    }
    if (s === "headband") {
      g.rect(14, 10, 20, 7, "hair");
      g.rect(16, 7, 16, 5, "hair");
      g.h(13, 34, 19, "accent");
      g.rect(33, 19, 3, 4, "accent");
      g.h(17, 30, 8, "hairHi");
      return;
    }
    if (s === "slick") {
      g.rect(13, 8, 22, 8, "hair");
      g.rect(15, 15, 18, 3, "hair");
      g.rect(22, 18, 4, 2, "hair");
      g.h(16, 30, 8, "hairHi");
      g.h(15, 31, 12, "hairLo");
      g.sym(13, 14, 2, 7, "hairLo");
      return;
    }
    if (s === "swept") {
      g.rect(13, 9, 22, 9, "hair");
      g.rect(11, 13, 5, 7, "hair");
      g.rect(32, 12, 5, 6, "hair");
      g.rect(20, 4, 14, 6, "hair");
      g.h(15, 31, 8, "hairHi");
      g.set(16, 13, "hairLo");
      return;
    }
    /* spiky por defecto */
    g.rect(13, 11, 22, 8, "hair");
    g.sym(12, 9, 4, 8, "hair");
    g.rect(16, 6, 3, 8, "hair");
    g.rect(21, 4, 4, 10, "hair");
    g.rect(26, 6, 3, 8, "hair");
    g.rect(31, 9, 3, 6, "hair");
    g.h(20, 26, 6, "hairHi");
    g.sym(14, 18, 2, 4, "hairLo");
    /* cinta en la frente (Narancia, Avdol) */
    if (L.extra === "headband" && s !== "headband") {
      g.h(13, 35, 19, "accent");
      g.rect(34, 19, 3, 3, "accentLo");
    }
    /* motas de leopardo de Diavolo */
    if (L.pattern === "spots") {
      g.set(17, 9, "line"); g.set(22, 7, "line");
      g.set(27, 10, "line"); g.set(31, 8, "line"); g.set(24, 12, "line");
    }
  }

  /* ------------------------------ ropa ------------------------------ */
  function drawOutfit(g, L) {
    const o = L.outfit;
    /* torso con hombros en pendiente, no un bloque plano */
    g.rect(14, 38, 20, 3, "cloth");
    g.rect(11, 40, 26, 2, "cloth");
    g.rect(8, 43, 32, 17, "cloth");
    g.rect(4, 44, 4, 16, "clothLo");
    g.rect(40, 44, 4, 16, "clothLo");
    g.h(13, 34, 38, "clothHi");
    g.h(11, 36, 40, "clothHi");
    g.h(9, 38, 43, "clothLo");

    switch (o) {
      case "victorian":
        /* levita victoriana: solapas, chaleco y corbatín */
        g.rect(18, 39, 12, 3, "white");
        g.rect(21, 42, 6, 4, "white");
        g.rect(23, 42, 2, 4, "accent");
        g.rect(23, 46, 2, 3, "gold");
        g.sym(15, 41, 6, 19, "clothLo");
        g.rect(8, 39, 5, 21, "clothLo");
        g.rect(35, 39, 5, 21, "clothLo");
        g.v(17, 44, 59, "clothHi");
        g.v(30, 44, 59, "clothHi");
        break;
      case "suit":
        g.rect(18, 39, 12, 3, "white");
        g.rect(22, 42, 4, 18, "white");
        g.rect(23, 42, 2, 6, "accent");
        g.sym(14, 40, 5, 20, "clothLo");
        g.h(17, 30, 45, "goldLo");
        break;
      case "coat":
        /* abrigo de los Stardust Crusaders: cuello alto y cadena */
        g.rect(16, 37, 16, 5, "clothLo");
        g.rect(18, 39, 12, 4, "cloth");
        g.h(19, 29, 37, "gold");
        g.v(24, 42, 59, "clothLo");
        g.sym(12, 42, 4, 17, "clothLo");
        g.h(20, 28, 47, "clothHi");
        g.set(19, 40, "gold"); g.set(29, 40, "gold");
        break;
      case "school":
        /* uniforme escolar con cuello abierto y cadena */
        g.rect(17, 38, 14, 4, "clothLo");
        g.rect(20, 40, 8, 5, "white");
        g.rect(23, 42, 2, 3, "accent");
        g.rect(11, 40, 6, 19, "clothLo");
        g.rect(31, 40, 6, 19, "clothLo");
        g.h(20, 28, 46, "gold");
        g.set(24, 47, "gold");
        break;
      case "open":
        /* traje abierto: solo un escote en V de piel, el resto es tela */
        g.rect(21, 40, 6, 3, "skin");
        g.rect(22, 43, 4, 3, "skin");
        g.rect(23, 46, 2, 3, "skin");
        g.set(22, 43, "skindk"); g.set(25, 45, "skindk");
        g.rect(23, 49, 2, 11, "gold");
        g.set(23, 51, "goldLo"); g.set(24, 54, "goldLo");
        g.sym(14, 39, 5, 21, "clothLo");
        g.sym(19, 41, 3, 18, "clothHi");
        g.rect(28, 41, 3, 4, "clothHi");
        g.h(18, 30, 39, "clothHi");
        break;
      case "prison":
        /* camiseta de presidio con cremallera y placa */
        g.rect(20, 40, 8, 3, "clothHi");
        g.rect(23, 42, 2, 18, "goldLo");
        g.rect(31, 45, 6, 5, "white");
        g.set(33, 47, "clothLo");
        g.rect(12, 41, 4, 18, "clothLo");
        g.rect(32, 41, 4, 18, "clothLo");
        break;
      case "tank":
        /* hombros al aire con una camiseta negra de tirantes */
        g.rect(8, 39, 32, 6, "skin");
        g.rect(4, 44, 4, 16, "skin");
        g.rect(40, 44, 4, 16, "skin");
        g.h(10, 37, 39, "skindk");
        g.rect(19, 45, 10, 15, "clothLo");
        g.rect(17, 41, 3, 19, "cloth");
        g.rect(28, 41, 3, 19, "cloth");
        g.h(17, 31, 45, "cloth");
        break;
      case "pillar":
        /* hombre del pilar: torso desnudo con marcas */
        g.rect(14, 39, 20, 2, "skin");
        g.rect(11, 41, 26, 2, "skin");
        g.rect(8, 43, 32, 17, "skin");
        g.rect(4, 45, 4, 15, "skin");
        g.rect(40, 45, 4, 15, "skin");
        g.h(13, 34, 39, "skindk");
        g.h(11, 36, 41, "skindk");
        g.h(18, 30, 44, "skindk");
        g.h(20, 28, 50, "skindk");
        g.v(24, 45, 52, "skindk");
        g.set(15, 45, "accent"); g.set(32, 47, "accent");
        g.set(16, 47, "accent"); g.set(31, 45, "accent");
        g.rect(20, 39, 8, 2, "skindk");
        break;
      case "dress":
        g.rect(16, 39, 16, 21, "cloth");
        g.rect(18, 39, 12, 4, "skin");
        g.h(17, 31, 43, "clothHi");
        g.h(14, 34, 47, "accentLo");
        g.sym(12, 41, 5, 19, "clothLo");
        break;
      case "military":
        g.rect(18, 39, 12, 4, "clothLo");
        g.h(20, 28, 37, "gold");
        g.rect(14, 44, 3, 4, "gold");
        g.rect(32, 44, 3, 4, "gold");
        g.v(24, 44, 59, "clothLo");
        g.sym(11, 40, 4, 20, "clothHi");
        break;
      case "robe":
        g.rect(16, 38, 16, 5, "white");
        g.rect(20, 42, 8, 18, "clothLo");
        g.h(17, 31, 48, "accent");
        g.sym(12, 40, 6, 20, "clothHi");
        break;
      case "armor":
        g.rect(14, 39, 20, 2, "metal");
        g.rect(11, 41, 26, 2, "metal");
        g.rect(8, 43, 32, 17, "metal");
        g.rect(4, 45, 4, 15, "metal");
        g.rect(40, 45, 4, 15, "metal");
        g.rect(12, 44, 24, 16, "metalHi");
        g.h(13, 34, 39, "metalLo");
        g.v(24, 43, 59, "metalLo");
        g.set(16, 47, "gold"); g.set(32, 47, "gold");
        g.h(14, 34, 41, "metalLo");
        break;
      default: /* shirt */
        g.rect(18, 39, 12, 3, "skin");
        g.sym(15, 40, 4, 20, "clothLo");
        g.h(18, 30, 45, "accent");
        break;
    }

    /* accesorios del torso */
    if (L.extra === "chain") {
      for (let x = 18; x <= 30; x += 3) g.set(x, 46, "gold");
      g.set(19, 47, "gold"); g.set(29, 47, "gold");
    }
    if (L.extra === "ladybug") {
      g.ellipse(30, 45, 2, 2, "red");
      g.set(29, 45, "ink"); g.set(31, 46, "ink"); g.set(30, 44, "ink");
    }
    if (L.extra === "zipper") {
      g.v(24, 42, 59, "gold");
      for (let y = 44; y < 59; y += 2) g.set(25, y, "goldLo");
    }
    if (L.extra === "cross") {
      g.v(24, 43, 51, "gold");
      g.h(21, 27, 46, "gold");
    }
    if (L.extra === "heart" && L.outfit !== "open") {
      g.set(23, 45, "gold"); g.set(25, 45, "gold");
      g.h(22, 26, 46, "gold");
      g.set(24, 47, "gold");
    }
    if (L.extra === "scarf") {
      g.rect(17, 36, 14, 3, "gold");
      g.rect(28, 39, 3, 6, "goldLo");
      g.set(22, 36, "accent");
    }
    if (L.extra === "star" || L.extra === "markings") {
      g.star(33, 44, "accent");
    }
  }

  /* ------------------------------ animales ------------------------------ */
  function drawBeast(g, L) {
    if (L.beast === "bird") {
      /* Pet Shop: halcón con pico y alas oscuras */
      g.ellipse(24, 30, 9, 9, "cloth");
      g.ellipse(24, 24, 7, 6, "clothHi");
      g.rect(22, 26, 5, 3, "gold");
      g.set(23, 27, "ink"); g.set(26, 27, "ink");
      g.rect(19, 22, 3, 3, "white"); g.rect(27, 22, 3, 3, "white");
      g.set(20, 23, "iris"); g.set(28, 23, "iris");
      g.rect(14, 34, 5, 18, "clothLo");
      g.rect(30, 34, 5, 18, "clothLo");
      g.rect(20, 38, 9, 16, "clothHi");
      g.h(18, 30, 42, "gold");
      g.set(24, 20, "clothLo");
      return true;
    }
    /* Iggy: perro de Boston, orejas grandes y hocico claro */
    g.ellipse(24, 30, 10, 9, "skin");
    g.ellipse(24, 34, 6, 4, "skinhi");
    g.rect(22, 31, 4, 3, "ink");
    g.set(23, 32, "shine");
    g.rect(17, 24, 4, 5, "skin");
    g.rect(28, 24, 4, 5, "skin");
    g.rect(18, 25, 2, 3, "skindk");
    g.rect(29, 25, 2, 3, "skindk");
    g.rect(20, 27, 3, 2, "white"); g.rect(26, 27, 3, 2, "white");
    g.set(21, 28, "pupil"); g.set(27, 28, "pupil");
    g.rect(23, 35, 3, 2, "ink");
    g.rect(15, 38, 18, 16, "skin");
    g.h(18, 30, 38, "skindk");
    g.rect(17, 44, 4, 12, "skinhi");
    g.rect(29, 44, 4, 12, "skinhi");
    return true;
  }

  /* ------------------------------ contorno ------------------------------ */
  function outline(g) {
    const body = new Uint8Array(W * H);
    for (let i = 0; i < g.px.length; i++) {
      const c = g.px[i];
      body[i] = c && c.indexOf("aura") !== 0 ? 1 : 0;
    }
    const add = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (body[i]) continue;
        if ((x > 0 && body[i - 1]) || (x < W - 1 && body[i + 1]) ||
            (y > 0 && body[i - W]) || (y < H - 1 && body[i + W])) add.push(i);
      }
    }
    add.forEach(function (i) { g.px[i] = "ink"; });
  }

  /* ------------------------------ render ------------------------------ */
  function pathFor(cells) {
    let d = "";
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        if (cells[y * W + x]) {
          let x2 = x;
          while (x2 + 1 < W && cells[y * W + x2 + 1]) x2++;
          const len = x2 - x + 1;
          d += "M" + x + " " + y + "h" + len + "v1h-" + len + "z";
          x = x2 + 1;
        } else {
          x++;
        }
      }
    }
    return d;
  }

  function render(g, C) {
    const buckets = {};
    for (let i = 0; i < g.px.length; i++) {
      const key = g.px[i];
      if (!key) continue;
      (buckets[key] = buckets[key] || new Uint8Array(W * H))[i] = 1;
    }
    let aura = "";
    let body = "";
    const put = function (key, target) {
      if (!buckets[key]) return "";
      const color = C[key] || "#ff00ff";
      const opacity = key === "aura" ? ' fill-opacity=".5"' : key === "aura2" ? ' fill-opacity=".22"' : "";
      return '<path d="' + pathFor(buckets[key]) + '" fill="' + color + '"' + opacity + "/>";
    };
    Object.keys(buckets).forEach(function (key) {
      if (key.indexOf("aura") === 0) aura += put(key);
    });
    ORDER.forEach(function (key) { body += put(key); });
    Object.keys(buckets).forEach(function (key) {
      if (ORDER.indexOf(key) < 0 && key.indexOf("aura") !== 0) body += put(key);
    });
    return (
      '<g class="fig-aura">' + aura + "</g>" +
      '<g class="fig-body">' + body + "</g>"
    );
  }

  function build(ch) {
    const L = resolve(ch);
    const C = palette(L);
    const g = new Grid();
    drawAura(g, L);
    if (L.beast) {
      drawBeast(g, L);
      outline(g);
      return render(g, C);
    }
    drawNeck(g);
    drawOutfit(g, L);
    drawHead(g);
    /* la cara va antes del pelo: así los flequillos y mechones caen
       por delante del rostro en vez de quedar tapados por la piel */
    drawFace(g, L);
    drawHair(g, L);
    if (L.extra === "heart" && L.style === "long") {
      /* cinta de DIO con corazones dorados sobre el flequillo */
      g.h(13, 35, 18, "red");
      g.set(17, 18, "gold"); g.set(24, 18, "gold"); g.set(31, 18, "gold");
    }
    outline(g);
    return render(g, C);
  }

  const cache = {};

  JOJO.portrait = {
    W: W,
    H: H,
    shade: shade,
    mix: mix,

    /* SVG completo del busto pixel-art. */
    markup: function (ch, opts) {
      if (!ch) return "";
      const key = ch.id + "|" + (ch.color || "") + "|" + (ch.side || "");
      if (!cache[key]) {
        cache[key] =
          '<svg class="fig pixel-fig" viewBox="0 0 ' + (W * U) + " " + (H * U) + '" ' +
            'preserveAspectRatio="xMidYMax meet" ' +
            'role="img" aria-label="' + esc(ch.name) + '" shape-rendering="crispEdges">' +
            '<g transform="scale(' + U + ')">' + build(ch) + "</g>" +
          "</svg>";
      }
      const cls = "fig-flip" + (opts && opts.thumb ? " thumb" : "");
      return '<div class="' + cls + '">' + cache[key] + "</div>";
    },

    /* Solo el SVG, para huecos que ya traen su propio contenedor. */
    figure: function (ch) {
      const html = this.markup(ch);
      const m = /<svg[\s\S]*<\/svg>/.exec(html);
      return m ? m[0] : "";
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
