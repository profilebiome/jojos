/* =========================================================
   ui/screens.js — navegación, partes, episodios, archivo, versus
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;
  const esc = JOJO.util.esc;

  const $ = (id) => document.getElementById(id);
  const qs = (sel, root) => (root || document).querySelector(sel);

  const ui = JOJO.ui = {
    state: {
      screen: "title",
      part: null,
      filters: { part: "all", text: "" },
      versus: { a: null, b: null },
      chapter: null
    },
    $: $,
    qs: qs
  };

  /* ------------------------- navegación ------------------------- */
  ui.show = function (name) {
    if (name === "admin" && !(JOJO.profiles && JOJO.profiles.isAdmin(JOJO.profiles.current()))) {
      ui.toast("Solo el administrador puede abrir el panel.");
      name = "title";
    }
    ui.state.screen = name;
    /* el combate se pinta a pantalla completa en móvil: el CSS necesita
       saberlo para fijar el alto visible y dejar la barra de poderes abajo */
    document.body.classList.toggle("in-battle", name === "battle");
    if (name !== "battle" && JOJO.chatUI && JOJO.chatUI.isOpen) JOJO.chatUI.close();
    document.querySelectorAll(".screen").forEach(function (s) {
      s.classList.toggle("active", s.id === "screen-" + name);
    });
    document.querySelectorAll(".topnav button[data-nav]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-nav") === name);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (name === "parts") ui.renderParts();
    if (name === "roster") ui.renderRoster();
    if (name === "versus") ui.renderVersus();
    if (name === "title") ui.renderTitle();
    if (name === "lobby" && JOJO.lobby) JOJO.lobby.paintAll();
    if (name === "admin" && JOJO.adminUI) JOJO.adminUI.render();
  };

  ui.toast = function (msg, ms) {
    const t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(ui._toastT);
    ui._toastT = setTimeout(function () { t.hidden = true; }, ms || 2600);
  };

  ui.updateSaveChip = function () {
    const c = JOJO.save.counts();
    $("saveChip").textContent = c.cleared + "/" + JOJO.chapters.length + " episodios";
  };

  ui.progressFor = function (part) {
    const chs = JOJO.chaptersByPart(part);
    const done = chs.filter(function (c) { return JOJO.save.isCleared(c.id); }).length;
    return { done: done, total: chs.length, pct: chs.length ? done / chs.length : 0 };
  };

  /* ------------------------- título ------------------------- */
  ui.renderTitle = function () {
    $("titleRosterCount").textContent = JOJO.roster.length;
    $("titleChapterCount").textContent = JOJO.chapters.length;
    const next = ui.firstUncleared();
    $("continueHint").textContent = next
      ? "Parte " + next.season.roman + " · " + next.title
      : "Historia completada — modo libre desbloqueado";
    ui.updateSaveChip();
  };

  ui.firstUncleared = function () {
    const d = JOJO.save.load();
    if (d.last) {
      const n = JOJO.nextChapter(d.last);
      if (n && !JOJO.save.isCleared(n.id)) return n;
    }
    for (const ch of JOJO.chapters) {
      if (!JOJO.save.isCleared(ch.id)) return ch;
    }
    return null;
  };

  /* ------------------------- partes ------------------------- */
  ui.renderParts = function () {
    const grid = $("partsGrid");
    grid.innerHTML = JOJO.storyParts.map(function (p) {
      const pr = ui.progressFor(p.part);
      const done = pr.done === pr.total;
      const foes = [];
      JOJO.chaptersByPart(p.part).forEach(function (c) {
        if (foes.indexOf(c.foe) < 0) foes.push(c.foe);
      });
      const foeChips = foes.slice(0, 5).map(function (id) {
        const f = JOJO.byId(id);
        return "<span>" + esc(f ? f.stand : id) + "</span>";
      }).join("") + (foes.length > 5 ? "<span>+" + (foes.length - 5) + "</span>" : "");
      return (
        '<button class="part-card" data-part="' + p.part + '" style="--pc:' + p.color + '">' +
          '<div class="part-art"></div><div class="part-glow"></div>' +
          '<div class="part-roman">' + p.roman + '</div>' +
          '<div class="part-inner">' +
            '<div class="part-num">Parte ' + p.roman + " · " + esc(p.year) + "</div>" +
            '<div class="part-name" style="color:' + p.color + '">' + esc(p.name) + "</div>" +
            '<div class="part-en">' + esc(p.es) + "</div>" +
            '<div class="part-foes">' + foeChips + "</div>" +
            '<div class="part-meta">' +
              '<div class="part-ticks" aria-hidden="true">' +
                Array.from({ length: pr.total }, function (_, k) {
                  return '<i class="' + (k < pr.done ? "on" : "") + '"></i>';
                }).join("") +
              "</div>" +
              '<span class="part-badge' + (done ? " done" : "") + '">' +
                (done ? "COMPLETA" : pr.done + "/" + pr.total) +
              "</span>" +
            "</div>" +
          "</div>" +
        "</button>"
      );
    }).join("");
    grid.querySelectorAll("[data-part]").forEach(function (b) {
      b.addEventListener("click", function () {
        JOJO.sfx.select();
        ui.renderChapters(parseInt(b.getAttribute("data-part"), 10));
      });
    });
  };

  /* ------------------------- episodios ------------------------- */
  ui.renderChapters = function (part) {
    const season = JOJO.storyParts.find(function (p) { return p.part === part; });
    if (!season) return;
    ui.state.part = part;
    const chs = JOJO.chaptersByPart(part);
    $("chaptersTitle").textContent = "Parte " + season.roman + " — " + season.name;
    $("chaptersSub").textContent = season.desc + " · " + season.year;
    const pr = ui.progressFor(part);
    $("ppBar").style.width = Math.round(pr.pct * 100) + "%";
    $("ppText").textContent = Math.round(pr.pct * 100) + "%";

    $("chapterList").innerHTML = chs.map(function (ch, i) {
      const cleared = JOJO.save.isCleared(ch.id);
      const prev = i === 0 ? true : JOJO.save.isCleared(chs[i - 1].id);
      const locked = !cleared && !prev;
      const hero = JOJO.byId(ch.hero);
      const foe = JOJO.byId(ch.foe);
      return (
        '<button class="chapter ' + (cleared ? "done" : "") + (locked ? " locked" : "") + '" ' +
          'data-ch="' + ch.id + '" ' + (locked ? "disabled" : "") + ">" +
          '<span class="ch-ep">' + String(ch.n).padStart(2, "0") + "</span>" +
          '<span class="ch-body">' +
            "<span class=\"ch-title\">" + esc(ch.title) + "</span>" +
            '<span class="ch-meta">' + (hero ? esc(hero.name) : "—") + " · " + esc(ch.desc) + "</span>" +
          "</span>" +
          '<span class="ch-vs">' +
            '<span class="ch-foe"><span style="color:' + (foe ? foe.color : "#fff") + '">' + (foe ? esc(foe.name) : "—") + "</span>" +
            "<em>" + (foe ? esc(foe.stand) : "") + "</em></span>" +
            '<span class="ch-mark">' + (cleared ? "✓" : locked ? "✕" : "▶") + "</span>" +
          "</span>" +
        "</button>"
      );
    }).join("");

    $("chapterList").querySelectorAll("[data-ch]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.disabled) return;
        JOJO.sfx.confirm();
        ui.startChapter(b.getAttribute("data-ch"));
      });
    });
    ui.show("chapters");
  };

  ui.startChapter = function (chapterId) {
    const ch = JOJO.chapterById[chapterId];
    if (!ch) return;
    ui.state.chapter = ch;
    ui.renderChapters(ch.part);
    ui.playDialogue(ch.dial, function () {
      JOJO.battleUI.start({
        heroId: ch.hero,
        foeId: ch.foe,
        difficulty: JOJO.save.load().difficulty,
        title: "Parte " + ch.season.roman + " · Ep. " + ch.n + " — " + ch.title,
        chapter: ch
      });
    });
  };

  /* ------------------------- diálogo ------------------------- */
  ui.playDialogue = function (lines, onDone) {
    if (!lines || !lines.length) { onDone && onDone(); return; }
    const box = $("dialogue");
    const whoEl = $("dlgWho"), textEl = $("dlgText"), portrait = $("dlgPortrait"), next = $("dlgNext");
    let i = 0;
    box.hidden = false;

    function paint() {
      const line = lines[i];
      const who = line[0];
      const text = line[1];
      if (who === "narrator") {
        whoEl.textContent = "Narración";
        whoEl.style.color = "#c9c0b2";
        portrait.classList.remove("has-fig");
        portrait.innerHTML = "<span>記</span>";
        portrait.style.setProperty("--g1", "#2a2d44");
        portrait.style.setProperty("--g2", "#0c0d14");
        textEl.innerHTML = "<em>" + esc(text) + "</em>";
      } else {
        const c = JOJO.byId(who);
        whoEl.textContent = c ? c.name : who;
        whoEl.style.color = c ? c.color : "#f7c948";
        portrait.classList.toggle("has-fig", !!c);
        portrait.innerHTML = c ? JOJO.portrait.markup(c) : "<span>?</span>";
        if (c && c.gradient) {
          portrait.style.setProperty("--g1", c.gradient[0]);
          portrait.style.setProperty("--g2", c.gradient[1]);
        }
        textEl.textContent = "«" + text + "»";
      }
      next.textContent = i === lines.length - 1 ? "COMENZAR ▶" : "SIGUIENTE ▶";
    }

    function advance() {
      i++;
      if (i >= lines.length) {
        cleanup();
        onDone && onDone();
        return;
      }
      JOJO.sfx.select();
      paint();
    }
    function onKey(e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); advance(); }
      if (e.key === "Escape") { cleanup(); onDone && onDone(); }
    }
    function cleanup() {
      box.hidden = true;
      next.removeEventListener("click", advance);
      document.removeEventListener("keydown", onKey);
    }
    next.addEventListener("click", advance);
    document.addEventListener("keydown", onKey);
    paint();
  };

  /* ------------------------- archivo de stands ------------------------- */
  ui.hexSvg = function (ch, size) {
    const s = size || 150;
    const keys = ["pw", "spd", "rng", "per", "prc", "pot"];
    const cx = s / 2, cy = s / 2, r = s * 0.38;
    const pt = function (i, radius) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / keys.length;
      return [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius];
    };
    const grid = [1, 0.66, 0.33].map(function (f) {
      const p = keys.map(function (_, i) { return pt(i, r * f).join(","); }).join(" ");
      return '<polygon points="' + p + '" fill="none" stroke="rgba(244,234,216,.16)" stroke-width="1"/>';
    }).join("");
    const axes = keys.map(function (_, i) {
      const p = pt(i, r).join(",");
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p.split(",")[0] + '" y2="' + p.split(",")[1] + '" stroke="rgba(244,234,216,.12)"/>';
    }).join("");
    const vals = keys.map(function (k) {
      const g = ch.stats[k] || "C";
      const v = JOJO.CONFIG.gradeValue[g] != null ? JOJO.CONFIG.gradeValue[g] : 3;
      return Math.max(0.12, v / 6);
    });
    const poly = vals.map(function (v, i) { return pt(i, r * v).join(","); }).join(" ");
    const labels = keys.map(function (k, i) {
      const p = pt(i, r * 1.22);
      return '<text x="' + p[0] + '" y="' + (p[1] + 3) + '" fill="rgba(244,234,216,.55)" font-size="8" text-anchor="middle" font-family="Trebuchet MS">' +
        JOJO.CONFIG.statShort[k] + "</text>";
    }).join("");
    return (
      '<svg class="m-hex" viewBox="0 0 ' + s + " " + s + '" width="' + s + '" height="' + s + '">' +
      grid + axes +
      '<polygon points="' + poly + '" fill="' + (ch.color || "#e6167f") + '55" stroke="' + (ch.color || "#e6167f") + '" stroke-width="2"/>' +
      labels +
      "</svg>"
    );
  };

  ui.openCharacter = function (id) {
    const ch = JOJO.byId(id);
    if (!ch) return;
    const part = JOJO.storyParts.find(function (p) { return p.part === ch.part; });
    const mods = ch.passive && ch.passive.mods ? ch.passive.mods : {};
    const modList = Object.keys(mods).map(function (k) {
      const v = mods[k];
      return '<span class="m-tag">' + esc(k) + ": " + (Array.isArray(v) ? v.join(", ") : v) + "</span>";
    }).join("");

    $("modalCard").innerHTML =
      '<button class="modal-close" id="modalClose">✕</button>' +
      '<div class="m-head">' +
        '<div class="m-portrait" aria-hidden="true">' + JOJO.portrait.markup(ch) + "</div>" +
        ui.hexSvg(ch, 150) +
        '<div class="m-title">' +
          '<h3 class="m-name" style="color:' + ch.color + '">' + esc(ch.name) + "</h3>" +
          '<div class="m-stand">' + esc(ch.stand) + "</div>" +
          '<div class="m-tags">' +
            '<span class="m-tag hot">Parte ' + (part ? part.roman : ch.part) + "</span>" +
            '<span class="m-tag">' + esc(ch.role) + "</span>" +
            (ch.tags || []).map(function (t) { return '<span class="m-tag">' + esc(t) + "</span>"; }).join("") +
          "</div>" +
          '<div class="m-vitals">' +
            "PV <b>" + ch.hp + "</b> · ATQ <b>" + ch.atk + "</b> · DEF <b>" + ch.def + "</b> · VEL <b>" + ch.spd + "</b> · ENERGÍA <b>" + ch.sp + "</b>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<p class="m-lore">' + esc(ch.lore || "") + "</p>" +
      '<div class="m-section">Pasiva</div>' +
      '<div class="m-passive"><b>' + esc(ch.passive.name) + "</b> — " + esc(ch.passive.desc) +
        (modList ? '<div style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap">' + modList + "</div>" : "") +
      "</div>" +
      '<div class="m-section">Habilidades (' + ch.abilities.length + ')</div>' +
      '<div class="m-abils">' + ch.abilities.map(function (a) {
        return '<div class="m-abil">' +
          "<h4>" + esc(a.name) + "</h4>" +
          '<div class="m-cost">Coste ' + a.cost + " energía" + (a.cd ? " · Enfriamiento " + a.cd + "T" : "") + "</div>" +
          "<p>" + esc(a.desc) + "</p>" +
          '<div class="m-desc">' + esc(JOJO.describeEffects(a.effects)) + "</div>" +
          (a.quote ? '<div class="m-quote">«' + esc(a.quote) + "»</div>" : "") +
        "</div>";
      }).join("") + "</div>" +
      '<div class="m-section">Stats del Stand</div>' +
      '<div class="m-stats">' + ["pw", "spd", "rng", "per", "prc", "pot"].map(function (k) {
        return "<div>" + JOJO.CONFIG.statLabels[k] + " <b style=\"color:" + (JOJO.CONFIG.gradeColors[ch.stats[k]] || "#fff") + '">' + (ch.stats[k] || "C") + "</b></div>";
      }).join("") + "</div>" +
      '<div class="m-combo">' +
        '<button class="menu-btn primary" id="mFight" style="flex:1"><span class="k">VS</span><span class="lbl">Pelear con ' + esc(ch.name) + "</span></button>" +
      "</div>";

    $("modal").hidden = false;
    $("modalClose").addEventListener("click", ui.closeModal);
    $("mFight").addEventListener("click", function () {
      ui.closeModal();
      ui.state.versus.a = ch.id;
      ui.show("versus");
    });
  };

  ui.closeModal = function () { $("modal").hidden = true; };

  ui.renderRoster = function () {
    const parts = [{ v: "all", l: "Todas" }].concat(JOJO.storyParts.map(function (p) {
      return { v: String(p.part), l: p.roman + " · " + p.name.split(" ")[0] };
    }));
    $("rosterFilters").innerHTML = parts.map(function (p) {
      return '<button data-f="' + p.v + '" class="' + (ui.state.filters.part === p.v ? "on" : "") + '">' + esc(p.l) + "</button>";
    }).join("");
    $("rosterFilters").querySelectorAll("[data-f]").forEach(function (b) {
      b.addEventListener("click", function () {
        ui.state.filters.part = b.getAttribute("data-f");
        JOJO.sfx.select();
        ui.renderRoster();
      });
    });

    const f = ui.state.filters;
    const list = JOJO.roster.filter(function (c) {
      if (f.part !== "all" && String(c.part) !== f.part) return false;
      if (!f.text) return true;
      const hay = (c.name + " " + c.stand + " " + c.role + " " + (c.tags || []).join(" ") + " parte " + c.part).toLowerCase();
      return hay.indexOf(f.text.toLowerCase()) >= 0;
    });
    $("rosterSub").textContent = list.length + " de " + JOJO.roster.length + " luchadores · todos jugables en combate libre";
    $("rosterGrid").innerHTML = list.map(function (c) {
      return (
        '<button class="card" data-char="' + c.id + '">' +
          '<div class="card-art" style="--g1:' + c.gradient[0] + ";--g2:" + c.gradient[1] + '">' +
            "<span>" + c.kanji + "</span><i>PARTE " + c.part + "</i>" +
            '<div class="card-fig" aria-hidden="true">' + JOJO.portrait.markup(c) + "</div>" +
          "</div>" +
          '<div class="card-body">' +
            '<div class="card-name">' + esc(c.name) + "</div>" +
            '<div class="card-stand">' + esc(c.stand) + "</div>" +
            '<div class="card-role">' + esc(c.role) + " · " + c.abilities.length + " hab.</div>" +
          "</div>" +
        "</button>"
      );
    }).join("") || '<p style="color:#8f887e">Sin resultados. Prueba otro nombre o Stand.</p>';

    $("rosterGrid").querySelectorAll("[data-char]").forEach(function (b) {
      b.addEventListener("click", function () {
        JOJO.sfx.select();
        ui.openCharacter(b.getAttribute("data-char"));
      });
    });
  };

  /* ------------------------- versus ------------------------- */
  ui.renderVersus = function () {
    const s = ui.state.versus;
    if (!s.a) s.a = "jotaro";
    if (!s.b) s.b = "dio3";
    if (!s.search) s.search = { a: "", b: "" };

    const filter = function (q) {
      const needle = (q || "").trim().toLowerCase();
      return JOJO.roster.filter(function (c) {
        if (!needle) return true;
        const hay = (c.name + " " + c.stand + " " + c.role + " " + (c.tags || []).join(" ") + " parte " + c.part).toLowerCase();
        return hay.indexOf(needle) >= 0;
      });
    };

    const paintChosen = function (side) {
      const c = JOJO.byId(s[side]);
      const el = $(side === "a" ? "vsChosenA" : "vsChosenB");
      if (!c) { el.innerHTML = '<div class="vc-name">—</div>'; return; }
      el.innerHTML =
        '<div class="vc-fig" aria-hidden="true">' + JOJO.portrait.markup(c) + "</div>" +
        '<div class="vc-name" style="color:' + c.color + '">' + esc(c.name) + "</div>" +
        '<div class="vc-stand">' + esc(c.stand) + "</div>" +
        '<div class="vc-abils">' + c.abilities.map(function (a) {
          return "<span>" + esc(a.name) + "</span>";
        }).join("") + "</div>" +
        '<div class="vc-meta">Parte ' + c.part + " · " + esc(c.role) + " · " + c.hp + " PV · " + c.atk + " ATQ · " + c.spd + " VEL</div>";
    };

    const paintList = function (side) {
      const el = $(side === "a" ? "pickerA" : "pickerB");
      const list = filter(ui.state.versus.search[side]);
      el.innerHTML = list.map(function (c) {
        return (
          '<button class="pick ' + (s[side] === c.id ? "sel" : "") + '" data-char="' + c.id + '">' +
            '<span class="pk-fig" aria-hidden="true">' + JOJO.portrait.markup(c, { thumb: true }) + "</span>" +
            '<span class="pk-name">' + esc(c.name) + "</span>" +
            '<span class="pk-stand">' + esc(c.stand) + "</span>" +
            '<span class="pk-part">PARTE ' + c.part + "</span>" +
          "</button>"
        );
      }).join("") || '<p class="pick-empty">Sin resultados. Prueba otro nombre o Stand.</p>';
      el.querySelectorAll("[data-char]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          s[side] = btn.getAttribute("data-char");
          JOJO.sfx.select();
          paintList(side);
          paintChosen(side);
          paintMatchup();
        });
      });
    };

    const paintMatchup = function () {
      const a = JOJO.byId(s.a), b = JOJO.byId(s.b);
      $("vsMatchup").innerHTML =
        '<span class="mu-a">' + (a ? esc(a.name) : "—") + "</span>" +
        "<em>VS</em>" +
        '<span class="mu-b">' + (b ? esc(b.name) : "—") + "</span>";
    };

    paintChosen("a");
    paintChosen("b");
    paintList("a");
    paintList("b");
    paintMatchup();

    const bindSearch = function (side) {
      const input = $(side === "a" ? "searchA" : "searchB");
      input.value = ui.state.versus.search[side] || "";
      input.oninput = function () {
        ui.state.versus.search[side] = input.value;
        paintList(side);
      };
      input.onkeydown = function (ev) {
        if (ev.key !== "Enter") return;
        ev.preventDefault();
        const first = filter(input.value)[0];
        if (!first) return;
        s[side] = first.id;
        JOJO.sfx.confirm();
        paintList(side);
        paintChosen(side);
        paintMatchup();
      };
    };
    bindSearch("a");
    bindSearch("b");
    $("vsDiff").value = JOJO.save.load().difficulty;
  };

  ui.fightVersus = function () {
    const s = ui.state.versus;
    if (!s.a || !s.b) { ui.toast("Elige ambos luchadores"); return; }
    const diff = $("vsDiff").value;
    JOJO.save.load().difficulty = diff;
    JOJO.save.write();
    const a = JOJO.byId(s.a), b = JOJO.byId(s.b);
    JOJO.battleUI.start({
      heroId: a.id,
      foeId: b.id,
      difficulty: diff,
      title: "Combate libre · " + a.name + " vs " + b.name
    });
  };

  /* ------------------------- teclado global ------------------------- */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (JOJO.chatUI && JOJO.chatUI.isOpen) { JOJO.chatUI.close(); return; }
      if (!$("modal").hidden) { ui.closeModal(); return; }
      if (ui.state.screen === "battle" && !JOJO.battleUI.busy) {
        JOJO.battleUI.quit();
      }
    }
  });

  ui.init = function () {
    // nav
    document.querySelectorAll("[data-nav]").forEach(function (b) {
      b.addEventListener("click", function () {
        JOJO.sfx.select();
        ui.show(b.getAttribute("data-nav"));
      });
    });
    $("brandBtn").addEventListener("click", function () { JOJO.sfx.select(); ui.show("title"); });

    // título
    document.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () {
        const go = b.getAttribute("data-go");
        JOJO.sfx.confirm();
        if (go === "continue") {
          const next = ui.firstUncleared();
          if (next) ui.renderChapters(next.part);
          else { ui.toast("¡Historia completada! Todo desbloqueado en modo libre."); ui.show("parts"); }
        } else if (go === "parts") {
          ui.show("parts");
        } else if (go === "roster") {
          ui.show("roster");
        } else if (go === "versus") {
          ui.show("versus");
        } else if (go === "lobby") {
          ui.show("lobby");
        }
      });
    });

    // audio
    const audioBtn = $("audioBtn");
    const settings = JOJO.settings.load();
    if (settings.audio === false) { audioBtn.textContent = "♪ OFF"; JOJO.sfx.setEnabled(false); }
    audioBtn.addEventListener("click", function () {
      const on = !JOJO.settings.data.audio;
      JOJO.settings.data.audio = on;
      JOJO.settings.write();
      JOJO.sfx.setEnabled(on);
      audioBtn.textContent = on ? "♪ ON" : "♪ OFF";
      if (on) JOJO.sfx.confirm();
    });

    // versus
    $("vsFight").addEventListener("click", function () { JOJO.sfx.confirm(); ui.fightVersus(); });
    $("vsRandom").addEventListener("click", function () {
      const pool = JOJO.roster.map(function (c) { return c.id; }).filter(function (id) { return id !== ui.state.versus.a; });
      ui.state.versus.b = pool[Math.floor(Math.random() * pool.length)];
      JOJO.sfx.select();
      ui.renderVersus();
    });
    $("vsDiff").addEventListener("change", function () {
      JOJO.settings.data.difficulty = $("vsDiff").value;
      JOJO.settings.write();
    });

    // roster search
    $("rosterSearch").addEventListener("input", function () {
      ui.state.filters.text = this.value.trim();
      const grid = $("rosterGrid");
      grid.innerHTML = "";
      ui.renderRoster();
    });

    // modal: clic fuera
    $("modal").addEventListener("click", function (e) {
      if (e.target === $("modal")) ui.closeModal();
    });

    if (JOJO.adminUI) JOJO.adminUI.init();

    ui.renderTitle();
    ui.show("title");
  };
})(typeof window !== "undefined" ? window : globalThis);
