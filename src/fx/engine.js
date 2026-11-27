/* =========================================================
   fx/engine.js — motor de efectos cinematográficos (canvas 2D)
   Partículas con física real (gravedad, arrastre, turbulencia),
   destellos, ondas de choque y rayos. Cada familia de poder tiene
   su propia receta: nada de un único "burst" genérico.
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const FX = JOJO.fx = {};

  let canvas = null;
  let ctx = null;
  let host = null;
  let dpr = 1;
  let w = 0;
  let h = 0;

  let parts = [];
  let rings = [];
  let bolts = [];
  let flashes = [];
  let glyphs = [];
  let raf = 0;
  let last = 0;
  let timeScale = 1;
  let timeScaleUntil = 0;

  const MAX_PARTS = 620;

  FX.enabled = true;

  /* --------------------------- ciclo de vida --------------------------- */
  FX.init = function (el) {
    host = el;
    if (!host) return;
    canvas = host.querySelector("canvas.fx-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "fx-canvas";
      canvas.setAttribute("aria-hidden", "true");
      host.appendChild(canvas);
    }
    ctx = canvas.getContext("2d");
    FX.resize();
    if (!FX._resizeBound) {
      FX._resizeBound = true;
      let t = 0;
      global.addEventListener("resize", function () {
        clearTimeout(t);
        t = setTimeout(function () { FX.resize(); }, 120);
      });
    }
  };

  FX.resize = function () {
    if (!canvas || !host) return;
    const rect = host.getBoundingClientRect();
    dpr = Math.min(2, global.devicePixelRatio || 1);
    w = Math.max(1, Math.round(rect.width));
    h = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  FX.clear = function () {
    parts = [];
    rings = [];
    bolts = [];
    flashes = [];
    glyphs = [];
    if (ctx) ctx.clearRect(0, 0, w, h);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  };

  FX.setTimeScale = function (scale, ms) {
    timeScale = scale;
    timeScaleUntil = performance.now() + (ms || 0);
  };

  /* --------------------------- utilidades --------------------------- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || "ffffff"));
    if (!m) return { r: 255, g: 255, b: 255 };
    return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
  }
  function rgba(hex, a) {
    const c = hexToRgb(hex);
    return "rgba(" + c.r + "," + c.g + "," + c.b + "," + a + ")";
  }
  function mix(a, b, t) {
    const x = hexToRgb(a), y = hexToRgb(b);
    const m = (p, q) => Math.round(p + (q - p) * t);
    return "rgb(" + m(x.r, y.r) + "," + m(x.g, y.g) + "," + m(x.b, y.b) + ")";
  }

  /* --------------------------- primitivas --------------------------- */
  function spawn(p) {
    if (parts.length >= MAX_PARTS) return null;
    p.life = 0;
    p.ttl = p.ttl || 0.6;
    p.drag = p.drag == null ? 0.92 : p.drag;
    p.grav = p.grav || 0;
    p.kind = p.kind || "dot";
    parts.push(p);
    ensureLoop();
    return p;
  }

  function ring(opts) {
    const r = Object.assign({ life: 0, ttl: 0.5, r0: 6, r1: 120, width: 3, color: "#ffffff", alpha: 1 }, opts);
    /* blindaje: un radio no finito o negativo rompería el canvas */
    r.r0 = Math.max(0, Number(r.r0) || 0);
    r.r1 = Number(r.r1);
    if (!isFinite(r.r1)) r.r1 = r.r0;
    r.ttl = Math.max(0.05, Number(r.ttl) || 0.05);
    rings.push(r);
    ensureLoop();
  }

  function bolt(opts) {
    bolts.push(Object.assign({ life: 0, ttl: 0.24, color: "#fff", width: 2.4, points: [] }, opts));
    ensureLoop();
  }

  function flash(color, alpha, ttl) {
    flashes.push({ color: color || "#ffffff", alpha: alpha == null ? 0.5 : alpha, life: 0, ttl: ttl || 0.22 });
    ensureLoop();
  }

  function glyph(text, x, y, color, size) {
    glyphs.push({ text: text, x: x, y: y, color: color || "#fff", size: size || 42, life: 0, ttl: 0.9 });
    ensureLoop();
  }

  function ensureLoop() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
  }

  /* --------------------------- partículas por familia --------------------------- */
  function sparks(x, y, tx, ty, color, count, power, dir) {
    const ang = Math.atan2(ty - y, tx - x);
    for (let i = 0; i < count; i++) {
      const a = ang + rnd(-0.5, 0.5) * power;
      const sp = rnd(340, 900) * power;
      spawn({
        x: x + rnd(-6, 6), y: y + rnd(-10, 10),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        size: rnd(1.6, 3.4), color: Math.random() < 0.35 ? "#FFFFFF" : color,
        ttl: rnd(0.28, 0.55), kind: "spark", drag: 0.9
      });
    }
  }

  function dust(x, y, color, count, spread) {
    for (let i = 0; i < count; i++) {
      const a = rnd(0, Math.PI * 2);
      const sp = rnd(20, 90) * (spread || 1);
      spawn({
        x: x + rnd(-24, 24), y: y + rnd(-16, 16),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rnd(0, 40),
        size: rnd(8, 22), color: color, ttl: rnd(0.5, 1.1), kind: "smoke", drag: 0.94, grav: -10
      });
    }
  }

  function shards(x, y, tx, ty, color, count, power) {
    const ang = Math.atan2(ty - y, tx - x);
    for (let i = 0; i < count; i++) {
      const a = ang + rnd(-0.7, 0.7);
      const sp = rnd(240, 620) * power;
      spawn({
        x: x + rnd(-8, 8), y: y + rnd(-8, 8),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rnd(40, 160),
        size: rnd(4, 10), color: color, ttl: rnd(0.5, 0.95),
        rot: rnd(0, 6.28), vr: rnd(-9, 9), grav: 420, drag: 0.94, kind: "shard"
      });
    }
  }

  function drops(x, y, color, count, power) {
    for (let i = 0; i < count; i++) {
      spawn({
        x: x + rnd(-18, 18), y: y + rnd(-26, 6),
        vx: rnd(-190, 190) * power, vy: rnd(-320, -40),
        size: rnd(2.4, 5.6), color: color, ttl: rnd(0.55, 1.05),
        grav: 980, drag: 0.985, kind: "drop"
      });
    }
  }

  function embers(x, y, color, count, power) {
    for (let i = 0; i < count; i++) {
      const a = rnd(-Math.PI * 0.85, -Math.PI * 0.15);
      const sp = rnd(60, 240) * power;
      spawn({
        x: x + rnd(-26, 26), y: y + rnd(-10, 18),
        vx: Math.cos(a) * sp * 0.5, vy: Math.sin(a) * sp,
        size: rnd(2, 5), color: Math.random() < 0.5 ? "#FFD08A" : color,
        ttl: rnd(0.6, 1.3), grav: -140, drag: 0.96, kind: "ember", turb: rnd(20, 70)
      });
    }
  }

  function wisps(x, y, color, count, power) {
    for (let i = 0; i < count; i++) {
      spawn({
        x: x + rnd(-34, 34), y: y + rnd(-20, 26),
        vx: rnd(-24, 24), vy: rnd(-120, -50) * power,
        size: rnd(2.6, 6), color: color, ttl: rnd(0.8, 1.5),
        grav: -30, drag: 0.97, kind: "wisp", phase: rnd(0, 6.28), amp: rnd(12, 34)
      });
    }
  }

  function motesUp(x, y, color, count, spread) {
    for (let i = 0; i < count; i++) {
      spawn({
        x: x + rnd(-(spread || 46), spread || 46), y: y + rnd(0, 30),
        vx: rnd(-14, 14), vy: rnd(-150, -60),
        size: rnd(2, 5.4), color: color, ttl: rnd(0.7, 1.4),
        grav: -20, drag: 0.97, kind: "ember", turb: rnd(6, 26)
      });
    }
  }

  function lightning(x, y, tx, ty, color, branches) {
    const n = branches || 3;
    for (let b = 0; b < n; b++) {
      const jitter = 26 + b * 10;
      const pts = [];
      const steps = 9;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = x + (tx - x) * t + (i === 0 || i === steps ? 0 : rnd(-jitter, jitter));
        const py = y + (ty - y) * t + (i === 0 || i === steps ? 0 : rnd(-jitter, jitter));
        pts.push([px, py]);
      }
      bolt({ points: pts, color: color, width: rnd(1.4, 3.2), ttl: rnd(0.16, 0.3) });
    }
    for (let i = 0; i < 14; i++) {
      const t = rnd(0.1, 0.9);
      spawn({
        x: x + (tx - x) * t + rnd(-14, 14), y: y + (ty - y) * t + rnd(-14, 14),
        vx: rnd(-160, 160), vy: rnd(-160, 160),
        size: rnd(1.4, 3), color: color, ttl: rnd(0.2, 0.4), kind: "spark", drag: 0.88
      });
    }
  }

  function converge(cx, cy, color, count) {
    for (let i = 0; i < count; i++) {
      const a = rnd(0, Math.PI * 2);
      const r = rnd(90, 170);
      spawn({
        x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.8,
        vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 2.2,
        size: rnd(2, 4.6), color: color, ttl: rnd(0.32, 0.52), kind: "spark", drag: 0.99
      });
    }
  }

  /* --------------------------- recetas --------------------------- */
  const PRESETS = {
    rush: function (o) {
      sparks(o.x, o.y, o.tx, o.ty, o.color, 46, o.power);
      ring({ x: o.tx, y: o.ty, r1: 118, color: o.color, width: 3, ttl: 0.4 });
      ring({ x: o.tx, y: o.ty, r1: 62, color: "#fff", width: 1.6, ttl: 0.26, alpha: 0.7 });
      dust(o.tx, o.ty, o.accent, 6);
      flash(o.color, 0.14, 0.14);
    },
    pierce: function (o) {
      for (let i = 0; i < 3; i++) {
        spawn({
          x: o.x, y: o.y + rnd(-8, 8),
          vx: (o.tx - o.x) * 6, vy: (o.ty - o.y) * 6,
          size: rnd(4, 7), color: i === 0 ? "#fff" : o.color, ttl: 0.2, kind: "spark", drag: 0.99
        });
      }
      shards(o.tx, o.ty, o.tx + 40, o.ty, o.color, 10, o.power);
      ring({ x: o.tx, y: o.ty, r1: 96, color: o.color, width: 4, ttl: 0.36 });
      flash("#fff", 0.2, 0.1);
    },
    shot: function (o) {
      for (let i = 0; i < 3; i++) {
        spawn({
          x: o.x, y: o.y + rnd(-10, 10),
          vx: (o.tx - o.x) * (5 + i), vy: (o.ty - o.y) * (5 + i),
          size: 3.2, color: "#FFE9A8", ttl: 0.26, kind: "spark", drag: 0.995
        });
      }
      sparks(o.x, o.y, o.x + (o.dir || 1) * 60, o.y, "#FFD08A", 8, 0.7);
      ring({ x: o.tx, y: o.ty, r1: 70, color: o.color, width: 2.4, ttl: 0.3 });
      dust(o.tx, o.ty, "#C9BFAE", 4, 0.7);
    },
    hamon: function (o) {
      for (let i = 0; i < 42; i++) {
        const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05);
        const sp = rnd(120, 420) * o.power;
        spawn({
          x: o.x + rnd(-42, 42), y: o.y + rnd(-24, 24),
          vx: Math.cos(a) * sp * 0.55, vy: Math.sin(a) * sp,
          size: rnd(2, 4.4), color: Math.random() < 0.45 ? "#FFF3C4" : "#FFD25A",
          ttl: rnd(0.55, 1.1), grav: -80, drag: 0.955, kind: Math.random() < 0.3 ? "spark" : "ember", turb: rnd(10, 40)
        });
      }
      motesUp(o.x, o.y, "#FFE08A", 16, 60);
      ring({ x: o.x, y: o.y, r1: 130, color: "#FFD25A", width: 4, ttl: 0.6 });
      ring({ x: o.x, y: o.y, r1: 78, color: "#FFF6D8", width: 2, ttl: 0.42, alpha: 0.8 });
      flash("#FFD25A", 0.2, 0.26);
      glyph("波", o.x, o.y - 40, "#FFE08A", 40);
    },
    blood: function (o) {
      drops(o.tx, o.ty, "#B3202B", 30, o.power);
      dust(o.tx, o.ty, "#7A1220", 8, 1.2);
      ring({ x: o.tx, y: o.ty, r1: 104, color: "#C21A2A", width: 5, ttl: 0.46 });
      flash("#8E0F1B", 0.16, 0.2);
    },
    ice: function (o) {
      shards(o.tx, o.ty, o.x, o.y, "#B6F0FF", 22, o.power);
      shards(o.tx, o.ty, o.x + 60, o.y, "#8FE3FF", 10, o.power * 0.8);
      ring({ x: o.tx, y: o.ty, r1: 110, color: "#9BE8FF", width: 3, ttl: 0.55 });
      motesUp(o.tx, o.ty + 40, "#DFFAFF", 10, 34);
      flash("#BDEEFF", 0.16, 0.18);
      glyph("氷", o.tx, o.ty - 42, "#CDEFFF", 36);
    },
    fire: function (o) {
      embers(o.tx, o.ty, "#FF7A2F", 38, o.power);
      embers(o.tx, o.ty, "#FFC24A", 18, o.power * 1.2);
      dust(o.tx, o.ty, "#4A1A08", 6, 1.3);
      ring({ x: o.tx, y: o.ty, r1: 120, color: "#FF8A3D", width: 4, ttl: 0.5 });
      flash("#FF8A3D", 0.2, 0.2);
    },
    lightning: function (o) {
      lightning(o.x, o.y, o.tx, o.ty, "#CFE8FF", 3);
      ring({ x: o.tx, y: o.ty, r1: 100, color: "#9FD4FF", width: 3, ttl: 0.4 });
      flash("#DFF1FF", 0.26, 0.12);
    },
    soul: function (o) {
      wisps(o.tx, o.ty, "#B98CFF", 24, o.power);
      ring({ x: o.tx, y: o.ty, r1: 96, color: "#A87BFF", width: 3, ttl: 0.7, alpha: 0.8 });
      glyph("魂", o.tx, o.ty - 30, "#C9A6FF", 34);
      flash("#7A4FD6", 0.14, 0.24);
    },
    gravity: function (o) {
      converge(o.tx, o.ty, "#9A8CFF", 34);
      ring({ x: o.tx, y: o.ty, r0: 150, r1: 12, color: "#8A7BFF", width: 3, ttl: 0.5 });
      ring({ x: o.tx, y: o.ty, r1: 90, color: "#C9C2FF", width: 2, ttl: 0.4, alpha: 0.7 });
      flash("#6E5BD6", 0.16, 0.2);
    },
    time: function (o) {
      for (let i = 0; i < 3; i++) {
        ring({ x: o.tx, y: o.ty, r1: 70 + i * 46, color: i === 0 ? "#FFFFFF" : o.color, width: 2.2, ttl: 0.9 + i * 0.16, alpha: 0.5 - i * 0.1 });
      }
      for (let i = 0; i < 22; i++) {
        spawn({
          x: o.tx + rnd(-90, 90), y: o.ty + rnd(-70, 70),
          vx: rnd(-16, 16), vy: rnd(-16, 16),
          size: rnd(1.6, 3.4), color: "#EDE6FF", ttl: rnd(0.8, 1.4), kind: "dot", drag: 0.99
        });
      }
      flash("#EAE4FF", 0.3, 0.3);
      glyph("時", o.tx, o.ty - 34, "#FFFFFF", 40);
    },
    guard: function (o) {
      ring({ x: o.x, y: o.y, r1: 92, color: "#8FD8FF", width: 3, ttl: 0.55 });
      ring({ x: o.x, y: o.y, r1: 62, color: "#D6F2FF", width: 1.6, ttl: 0.4, alpha: 0.8 });
      motesUp(o.x, o.y + 30, "#BFE9FF", 12, 40);
      flash("#9FD8FF", 0.12, 0.2);
    },
    heal: function (o) {
      motesUp(o.x, o.y + 20, "#7BE8C6", 26, 52);
      ring({ x: o.x, y: o.y, r1: 84, color: "#7BE8C6", width: 2.6, ttl: 0.7, alpha: 0.8 });
      ring({ x: o.x, y: o.y, r1: 46, color: "#DFFFF5", width: 1.6, ttl: 0.5, alpha: 0.7 });
      glowPulse(o.x, o.y, "#7BE8C6");
    },
    mind: function (o) {
      for (let i = 0; i < 3; i++) {
        ring({ x: o.tx, y: o.ty, r0: 20 + i * 12, r1: 96 - i * 16, color: o.color, width: 1.8, ttl: 0.7 + i * 0.2, alpha: 0.55 });
      }
      for (let i = 0; i < 14; i++) {
        const a = rnd(0, Math.PI * 2);
        spawn({
          x: o.tx + Math.cos(a) * rnd(40, 80), y: o.ty + Math.sin(a) * rnd(30, 60),
          vx: Math.cos(a + 1.6) * 60, vy: Math.sin(a + 1.6) * 60,
          size: rnd(1.8, 3.6), color: o.color, ttl: rnd(0.5, 0.9), kind: "dot", drag: 0.97
        });
      }
      glyph("読", o.tx, o.ty - 36, o.color, 32);
    },
    buff: function (o) {
      motesUp(o.x, o.y + 20, o.color, 18, 44);
      ring({ x: o.x, y: o.y, r1: 76, color: o.color, width: 2.2, ttl: 0.5, alpha: 0.7 });
    },
    debuff: function (o) {
      for (let i = 0; i < 16; i++) {
        spawn({
          x: o.tx + rnd(-44, 44), y: o.ty + rnd(-30, 10),
          vx: rnd(-20, 20), vy: rnd(60, 170),
          size: rnd(2, 4.4), color: o.color, ttl: rnd(0.5, 1), kind: "ember", grav: 120, drag: 0.97
        });
      }
      ring({ x: o.tx, y: o.ty, r1: 86, color: o.color, width: 2.4, ttl: 0.5, alpha: 0.6 });
    },
    impact: function (o) {
      sparks(o.tx, o.ty, o.tx, o.ty, o.color, 24, o.power * 0.8, (o.dir || 1));
      ring({ x: o.tx, y: o.ty, r1: 88, color: o.color, width: 3, ttl: 0.34 });
      dust(o.tx, o.ty, o.accent, 4);
    },
    ko: function (o) {
      for (let i = 0; i < 60; i++) {
        const a = rnd(0, Math.PI * 2);
        const sp = rnd(120, 560);
        spawn({
          x: o.tx + rnd(-20, 20), y: o.ty + rnd(-20, 20),
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - rnd(60, 240),
          size: rnd(3, 9), color: Math.random() < 0.5 ? "#F3EEE4" : o.color,
          ttl: rnd(0.7, 1.4), rot: rnd(0, 6.3), vr: rnd(-8, 8), grav: 640, drag: 0.985, kind: "shard"
        });
      }
      for (let i = 0; i < 3; i++) {
        ring({ x: o.tx, y: o.ty, r1: 120 + i * 70, color: i ? o.color : "#FFF", width: 3 - i * 0.6, ttl: 0.7 + i * 0.18, alpha: 0.8 - i * 0.2 });
      }
      dust(o.tx, o.ty, "#8A8074", 10, 1.8);
      flash("#FFFFFF", 0.34, 0.3);
    }
  };

  /* pulso de brillo pegado al personaje (DOM, no canvas) */
  function glowPulse(x, y, color) {
    if (!host) return;
    const el = document.createElement("i");
    el.className = "fx-glow";
    el.style.left = x + "px";
    el.style.top = y + "px";
    el.style.setProperty("--c", color);
    host.appendChild(el);
    setTimeout(function () { el.remove(); }, 900);
  }

  /* --------------------------- API pública --------------------------- */
  FX.play = function (name, opts) {
    if (!FX.enabled) return;
    if (!ctx || w <= 2) FX.resize();
    if (!ctx || w <= 2) return;
    const preset = PRESETS[name] || PRESETS.impact;
    const o = Object.assign({
      x: w / 2, y: h / 2, tx: w / 2, ty: h / 2,
      color: "#FF4332", accent: "#14141A", power: 1, dir: 1
    }, opts || {});
    preset(o);
  };

  FX.flash = flash;
  FX.ring = ring;
  FX.glyph = glyph;
  FX.dust = dust;

  /* --------------------------- animación --------------------------- */
  function step(now) {
    const dtRaw = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (timeScaleUntil && now > timeScaleUntil) { timeScale = 1; timeScaleUntil = 0; }
    const dt = dtRaw * timeScale;

    if (!ctx) { raf = 0; return; }
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    /* partículas */
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      const t = p.life / p.ttl;
      if (t >= 1) { parts.splice(i, 1); continue; }

      if (p.turb) {
        p.vx += Math.sin(p.life * 9 + (p.phase || 0)) * p.turb * dt;
      }
      p.vy += p.grav * dt;
      const dragPow = Math.pow(p.drag, dt * 60);
      p.vx *= dragPow;
      p.vy *= dragPow;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.vr) p.rot = (p.rot || 0) + p.vr * dt;

      const alpha = p.kind === "smoke" ? (1 - t) * 0.22 : (1 - t) * (p.alpha == null ? 1 : p.alpha);

      switch (p.kind) {
        case "spark": {
          const len = Math.min(46, Math.hypot(p.vx, p.vy) * 0.026);
          const a = Math.atan2(p.vy, p.vx);
          ctx.strokeStyle = rgba(p.color, alpha);
          ctx.lineWidth = Math.max(0.7, p.size * (1 - t * 0.6));
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - Math.cos(a) * len, p.y - Math.sin(a) * len);
          ctx.stroke();
          break;
        }
        case "shard": {
          const s = p.size * (1 - t * 0.35);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot || 0);
          ctx.fillStyle = rgba(p.color, alpha);
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.62, s * 0.55);
          ctx.lineTo(-s * 0.62, s * 0.55);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          break;
        }
        case "drop": {
          const s = p.size * (1 - t * 0.3);
          ctx.fillStyle = rgba(p.color, alpha);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - s * 1.7);
          ctx.quadraticCurveTo(p.x + s, p.y, p.x, p.y + s * 0.8);
          ctx.quadraticCurveTo(p.x - s, p.y, p.x, p.y - s * 1.7);
          ctx.fill();
          break;
        }
        case "smoke": {
          const s = Math.max(0.6, p.size * (0.6 + t * 1.9));
          ctx.fillStyle = rgba(p.color, alpha);
          ctx.beginPath();
          ctx.arc(p.x, p.y, s, 0, 6.2832);
          ctx.fill();
          break;
        }
        case "wisp": {
          const ox = Math.sin(p.life * 5 + p.phase) * p.amp;
          const ws = Math.max(0.5, p.size * (1 - t * 0.4));
          ctx.fillStyle = rgba(p.color, alpha * 0.9);
          ctx.beginPath();
          ctx.arc(p.x + ox, p.y, ws, 0, 6.2832);
          ctx.fill();
          ctx.fillStyle = rgba(p.color, alpha * 0.25);
          ctx.beginPath();
          ctx.arc(p.x + ox * 0.6, p.y + 8, p.size * 1.5, 0, 6.2832);
          ctx.fill();
          break;
        }
        case "ember": {
          const s = Math.max(0.4, p.size * (1 - t * 0.5));
          ctx.fillStyle = rgba(p.color, alpha * 0.35);
          ctx.beginPath();
          ctx.arc(p.x, p.y, s * 2.1, 0, 6.2832);
          ctx.fill();
          ctx.fillStyle = rgba(p.color, alpha);
          ctx.beginPath();
          ctx.arc(p.x, p.y, s, 0, 6.2832);
          ctx.fill();
          break;
        }
        default: {
          ctx.fillStyle = rgba(p.color, alpha);
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.5, p.size * (1 - t * 0.4)), 0, 6.2832);
          ctx.fill();
        }
      }
    }

    /* anillos */
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life += dt;
      const t = r.life / r.ttl;
      if (t >= 1) { rings.splice(i, 1); continue; }
      const rad = r.r0 + (r.r1 - r.r0) * (1 - Math.pow(1 - t, 2.2));
      if (!isFinite(rad) || rad <= 0.4) { rings.splice(i, 1); continue; }
      const a = (r.alpha == null ? 1 : r.alpha) * (1 - t);
      ctx.strokeStyle = rgba(r.color, a * 0.9);
      ctx.lineWidth = Math.max(0.6, r.width * (1 - t * 0.7));
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, 6.2832);
      ctx.stroke();
      ctx.strokeStyle = rgba(r.color, a * 0.25);
      ctx.lineWidth = Math.max(0.6, r.width * 2.4 * (1 - t));
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, 6.2832);
      ctx.stroke();
    }

    /* rayos */
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.life += dt;
      const t = b.life / b.ttl;
      if (t >= 1) { bolts.splice(i, 1); continue; }
      const flick = 0.55 + Math.random() * 0.45;
      ctx.strokeStyle = rgba(b.color, (1 - t) * flick);
      ctx.lineWidth = b.width;
      ctx.lineJoin = "round";
      ctx.beginPath();
      b.points.forEach(function (pt, k) {
        if (k === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      });
      ctx.stroke();
      ctx.strokeStyle = rgba("#FFFFFF", (1 - t) * flick * 0.7);
      ctx.lineWidth = Math.max(0.6, b.width * 0.4);
      ctx.stroke();
    }

    /* glifos */
    for (let i = glyphs.length - 1; i >= 0; i--) {
      const g = glyphs[i];
      g.life += dt;
      const t = g.life / g.ttl;
      if (t >= 1) { glyphs.splice(i, 1); continue; }
      const rise = t * 26;
      const a = Math.sin((1 - t) * Math.PI) * 0.85;
      ctx.globalCompositeOperation = "source-over";
      ctx.font = "700 " + g.size + 'px "Yu Gothic","Meiryo",sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = rgba(g.color, a * 0.28);
      ctx.fillText(g.text, g.x, g.y - rise);
      ctx.fillStyle = rgba(g.color, a);
      ctx.fillText(g.text, g.x, g.y - rise);
      ctx.globalCompositeOperation = "lighter";
    }

    /* destellos de pantalla */
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.life += dt;
      const t = f.life / f.ttl;
      if (t >= 1) { flashes.splice(i, 1); continue; }
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = rgba(f.color, f.alpha * (1 - t) * (1 - t));
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
    }

    ctx.globalCompositeOperation = "source-over";

    if (parts.length || rings.length || bolts.length || flashes.length || glyphs.length) {
      raf = requestAnimationFrame(step);
    } else {
      raf = 0;
    }
  }

  /* --------------------------- sacudida de cámara --------------------------- */
  FX.shake = function (strength, ms) {
    const el = document.querySelector(".arena");
    if (!el) return;
    const amp = Math.min(14, 2 + (strength || 1) * 3.2);
    el.style.setProperty("--shake", amp.toFixed(1) + "px");
    el.classList.remove("is-shaking");
    void el.offsetWidth;
    el.classList.add("is-shaking");
    clearTimeout(FX._shakeT);
    FX._shakeT = setTimeout(function () {
      el.classList.remove("is-shaking");
      el.style.removeProperty("--shake");
    }, ms || 340);
  };

  /* --------------------------- pose del personaje --------------------------- */
  FX.pose = function (which, name, ms) {
    const card = document.getElementById(which === "p" ? "fighterP" : "fighterE");
    if (!card) return;
    const fig = card.querySelector(".stage-figure");
    if (!fig) return;
    fig.classList.remove("pose-attack", "pose-hit", "pose-cast", "pose-guard", "pose-ko");
    void fig.offsetWidth;
    if (name) fig.classList.add("pose-" + name);
    clearTimeout(fig._poseT);
    fig._poseT = setTimeout(function () {
      fig.classList.remove("pose-attack", "pose-hit", "pose-cast", "pose-guard", "pose-ko");
    }, ms || 420);
  };
})(typeof window !== "undefined" ? window : globalThis);
