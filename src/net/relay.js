/* =========================================================
   net/relay.js — chat sin servidor propio (MQTT sobre WebSocket)
   Permite que el juego publicado como sitio estático (GitHub Pages)
   tenga chat en vivo usando un broker público y gratuito: no hace
   falta desplegar nada ni crear cuentas.

   MQTT 3.1.1 implementado a mano sobre un WebSocket binario:
   CONNECT, SUBSCRIBE, PUBLISH (QoS 0), PINGREQ y DISCONNECT.
   ========================================================= */
(function (global) {
  "use strict";
  const JOJO = global.JOJO;

  /* Brokers públicos gratuitos, por orden de preferencia. El primero es el
     que mejor funciona desde redes domésticas; los demás son respaldo. */
  const BROKERS = [
    "wss://broker.hivemq.com:8884/mqtt",
    "wss://broker.emqx.io:8084/mqtt",
    "wss://test.mosquitto.org:8081/mqtt"
  ];
  const PREFIX = "jojosprofilebio/v1/";
  const KEEPALIVE = 45;
  const PRESENCE_MS = 20000;
  const PRESENCE_TTL = 65000;

  /* ---------------------------- utilidades MQTT ---------------------------- */
  function utf8(str) {
    const s = String(str == null ? "" : str);
    const bytes = new TextEncoder().encode(s);
    const out = new Uint8Array(bytes.length + 2);
    out[0] = (bytes.length >> 8) & 0xff;
    out[1] = bytes.length & 0xff;
    out.set(bytes, 2);
    return out;
  }

  function concat(parts) {
    let len = 0;
    for (const p of parts) len += p.length;
    const out = new Uint8Array(len);
    let off = 0;
    for (const p of parts) { out.set(p, off); off += p.length; }
    return out;
  }

  function remainingLength(n) {
    const out = [];
    do {
      let byte = n % 128;
      n = Math.floor(n / 128);
      if (n > 0) byte |= 0x80;
      out.push(byte);
    } while (n > 0);
    return new Uint8Array(out);
  }

  function packet(type, flags, body) {
    const head = new Uint8Array([(type << 4) | flags]);
    return concat([head, remainingLength(body.length), body]);
  }

  function connectPacket(clientId) {
    const body = concat([
      utf8("MQTT"),
      new Uint8Array([0x04, 0x02, (KEEPALIVE >> 8) & 0xff, KEEPALIVE & 0xff]),
      utf8(clientId)
    ]);
    return packet(1, 0, body);
  }

  let pktId = 1;
  function subscribePacket(topic) {
    const id = pktId = (pktId % 65000) + 1;
    const body = concat([
      new Uint8Array([(id >> 8) & 0xff, id & 0xff]),
      utf8(topic),
      new Uint8Array([0x00])
    ]);
    return packet(8, 2, body);
  }

  function publishPacket(topic, text) {
    const body = concat([utf8(topic), new TextEncoder().encode(String(text))]);
    return packet(3, 0, body);
  }

  /* ---------------------------- cliente ---------------------------- */
  const relay = JOJO.relay = {
    ws: null,
    connected: false,
    name: "",
    channel: "general",
    brokers: BROKERS.slice(),
    brokerIndex: 0,
    messages: [],
    presence: new Map(),      // nombre -> timestamp
    handlers: {},
    _buf: new Uint8Array(0),
    _retry: 0,
    _timers: [],
    _lastSent: 0,

    on: function (evt, fn) {
      (this.handlers[evt] = this.handlers[evt] || []).push(fn);
      return fn;
    },
    emit: function (evt, payload) {
      (this.handlers[evt] || []).slice().forEach(function (fn) {
        try { fn(payload); } catch (e) { console.error(e); }
      });
    },

    topic: function (suffix) {
      return PREFIX + (suffix || this.channel);
    },

    /* Conecta al broker y se suscribe al canal actual. */
    connect: function (name) {
      if (name) this.name = String(name).slice(0, 16);
      if (!("WebSocket" in global)) {
        this.emit("status", "unsupported");
        return;
      }
      this.close();
      const url = this.brokers[this.brokerIndex % this.brokers.length];
      let ws;
      try {
        ws = new global.WebSocket(url);
      } catch (e) {
        this.emit("status", "error");
        return;
      }
      ws.binaryType = "arraybuffer";
      this.ws = ws;
      const self = this;

      ws.onopen = function () {
        ws.send(connectPacket("jojos-" + Math.random().toString(36).slice(2, 10)));
      };
      ws.onmessage = function (ev) {
        const data = ev.data;
        if (!(data instanceof ArrayBuffer)) return;
        self._feed(new Uint8Array(data));
      };
      ws.onclose = function () {
        const was = self.connected;
        self.connected = false;
        self._clearTimers();
        self.emit("status", "closed");
        if (was) self.emit("status", "reconnecting");
        self._scheduleRetry();
      };
      ws.onerror = function () {
        self.emit("status", "error");
      };
    },

    _scheduleRetry: function () {
      const self = this;
      if (this._retryTimer) return;
      this._retry = Math.min(6, this._retry + 1);
      this._retryTimer = global.setTimeout(function () {
        self._retryTimer = 0;
        /* al tercer intento, probamos el siguiente broker */
        if (self._retry >= 2) { self.brokerIndex++; self._retry = 0; }
        if (self.name) self.connect();
      }, Math.min(15000, 1500 * this._retry));
    },

    close: function () {
      this._clearTimers();
      if (this._retryTimer) { global.clearTimeout(this._retryTimer); this._retryTimer = 0; }
      const ws = this.ws;
      this.ws = null;
      this.connected = false;
      if (ws) {
        try {
          if (ws.readyState === 1) ws.send(packet(14, 0, new Uint8Array(0)));
        } catch (e) { /* nada */ }
        try { ws.close(); } catch (e) { /* nada */ }
      }
    },

    _clearTimers: function () {
      this._timers.forEach(function (t) { global.clearInterval(t); });
      this._timers = [];
    },

    /* ------------------ parser de paquetes entrantes ------------------ */
    _feed: function (chunk) {
      this._buf = concat([this._buf, chunk]);
      for (;;) {
        if (this._buf.length < 2) return;
        const type = this._buf[0] >> 4;
        /* longitud variable */
        let len = 0, mult = 1, i = 1, byte;
        do {
          if (i >= this._buf.length) return;
          byte = this._buf[i++];
          len += (byte & 0x7f) * mult;
          mult *= 128;
        } while (byte & 0x80);
        if (this._buf.length < i + len) return;
        const body = this._buf.subarray(i, i + len);
        this._buf = this._buf.subarray(i + len);
        this._handle(type, body);
      }
    },

    _handle: function (type, body) {
      if (type === 2) {              // CONNACK
        const code = body[1];
        if (code !== 0) {
          /* el broker no nos acepta: probamos el siguiente */
          this.brokerIndex++;
          this.emit("status", "error");
          this._scheduleRetry();
          return;
        }
        this.connected = true;
        this._retry = 0;
        this.emit("status", "connected");
        this._subscribeAll();
        this._startTimers();
        return;
      }
      if (type === 9) return;        // SUBACK
      if (type === 3) {              // PUBLISH
        const tlen = (body[0] << 8) | body[1];
        const topic = new TextDecoder().decode(body.subarray(2, 2 + tlen));
        const payload = new TextDecoder().decode(body.subarray(2 + tlen));
        this._incoming(topic, payload);
      }
    },

    _incoming: function (topic, payload) {
      let msg;
      try { msg = JSON.parse(payload); } catch (e) { return; }
      if (!msg || typeof msg !== "object") return;
      const shortTopic = topic.indexOf(PREFIX) === 0 ? topic.slice(PREFIX.length) : topic;
      if (msg.k === "presence") {
        if (msg.n) this.presence.set(msg.n, Date.now());
        this.emit("presence", this.online());
        return;
      }
      if (msg.k !== "msg" || !msg.n || !msg.t) return;
      msg.channel = shortTopic.replace(/\/presence$/, "");
      msg.at = Number(msg.at) || Date.now();
      this.messages.push(msg);
      if (this.messages.length > 120) this.messages.shift();
      if (msg.n === this.name) this.presence.set(msg.n, Date.now());
      this.emit("message", msg);
    },

    _subscribeAll: function () {
      if (!this.ws || !this.connected) return;
      this.ws.send(subscribePacket(this.topic(this.channel)));
      this.ws.send(subscribePacket(this.topic(this.channel + "/presence")));
      this.ws.send(subscribePacket(this.topic("general")));
      this.ws.send(subscribePacket(this.topic("general/presence")));
    },

    _startTimers: function () {
      const self = this;
      this._clearTimers();
      this._timers.push(global.setInterval(function () {
        if (self.ws && self.connected) {
          try { self.ws.send(packet(12, 0, new Uint8Array(0))); } catch (e) { /* nada */ }
        }
      }, KEEPALIVE * 1000 * 0.7));
      this._timers.push(global.setInterval(function () { self._beat(); }, PRESENCE_MS));
      this._purge();
      this._timers.push(global.setInterval(function () { self._purge(); }, 15000));
      this._beat();
    },

    _beat: function () {
      if (!this.connected || !this.name) return;
      this._publish(this.topic(this.channel + "/presence"), { k: "presence", n: this.name, at: Date.now() });
      this._publish(this.topic("general/presence"), { k: "presence", n: this.name, at: Date.now() });
    },

    _purge: function () {
      const now = Date.now();
      let changed = false;
      this.presence.forEach((at, name) => {
        if (now - at > PRESENCE_TTL) { this.presence.delete(name); changed = true; }
      });
      if (changed) this.emit("presence", this.online());
    },

    online: function () {
      return Array.from(this.presence.keys()).sort(function (a, b) { return a.localeCompare(b); });
    },

    _publish: function (topic, obj) {
      if (!this.ws || !this.connected) return false;
      try {
        this.ws.send(publishPacket(topic, JSON.stringify(obj)));
        return true;
      } catch (e) {
        return false;
      }
    },

    /* Cambia de canal (general o una sala concreta). */
    setChannel: function (channel) {
      const next = String(channel || "general").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 12) || "general";
      if (next === this.channel) return this.channel;
      this.channel = next;
      this.messages = this.messages.filter(function (m) { return m.channel === next; });
      if (this.connected) {
        this.ws.send(subscribePacket(this.topic(next)));
        this.ws.send(subscribePacket(this.topic(next + "/presence")));
        this._beat();
      }
      this.emit("channel", next);
      return next;
    },

    /* Envía un mensaje al canal actual. */
    send: function (text) {
      const clean = String(text || "").trim().slice(0, 280);
      if (!clean || !this.name) return false;
      const now = Date.now();
      if (now - this._lastSent < 700) return false;
      this._lastSent = now;
      const ok = this._publish(this.topic(this.channel), { k: "msg", n: this.name, t: clean, at: now });
      if (ok) {
        this.presence.set(this.name, now);
        this.emit("presence", this.online());
      }
      return ok;
    },

    setName: function (name) {
      this.name = String(name || "").slice(0, 16);
      this._beat();
    },

    messagesFor: function (channel) {
      const ch = channel || this.channel;
      return this.messages.filter(function (m) { return m.channel === ch; });
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
