/* =========================================================
   audio.js — SFX sintetizados con WebAudio (sin archivos)
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;

  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    try {
      if (!ctx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function tone(freq, dur, type, gain, slideTo, when) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + (when || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.06, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, gain, filterFreq) {
    const c = ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterFreq || 1200;
    const g = c.createGain();
    g.gain.value = gain || 0.08;
    src.connect(filter).connect(g).connect(c.destination);
    src.start();
  }

  JOJO.sfx = {
    setEnabled(v) { enabled = !!v; if (!v && ctx) { try { ctx.close(); } catch (e) {} ctx = null; } },
    isEnabled() { return enabled; },
    select() { tone(520, 0.07, "square", 0.04, 700); },
    confirm() { tone(340, 0.09, "square", 0.05, 620); tone(680, 0.1, "triangle", 0.04, 900, 0.06); },
    hit() { noise(0.13, 0.1, 1800); tone(140, 0.1, "sawtooth", 0.05, 60); },
    crit() { noise(0.22, 0.14, 2600); tone(220, 0.18, "sawtooth", 0.07, 50); tone(880, 0.1, "square", 0.04, 240); },
    heal() { tone(520, 0.16, "sine", 0.05, 780); tone(780, 0.18, "sine", 0.04, 1040, 0.08); },
    special() { tone(180, 0.5, "sine", 0.07, 40); tone(1200, 0.4, "triangle", 0.04, 300); },
    ko() { tone(300, 0.6, "sawtooth", 0.08, 60); noise(0.5, 0.1, 700); },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, "square", 0.05, null, i * 0.1));
    },
    lose() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.24, "triangle", 0.05, null, i * 0.13));
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
