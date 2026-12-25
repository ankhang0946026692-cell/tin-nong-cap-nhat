/* Đường nối điện thoại ↔ máy tính. Cùng quy cách với remote_link.py của FB Auto Post: tin khoá riêng từng điện thoại, trạm chuyển tin không đọc được. */
"use strict";
const Noi = (() => {
  const te = new TextEncoder(), td = new TextDecoder();
  const b64e = (u) => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const b64d = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
  const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
  const macKey = (k) => crypto.subtle.importKey("raw", k, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  const sub = async (k, label) => new Uint8Array(await crypto.subtle.sign("HMAC", await macKey(k), te.encode("fbap-remote-1|" + label)));
  async function stream(k, nonce, n) {
    const hk = await crypto.subtle.importKey("raw", k, "HKDF", false, ["deriveBits"]);
    const out = new Uint8Array(n);
    for (let i = 0, seg = 0; i < n; i += 8160, seg++) {
      const len = Math.min(8160, n - i);
      out.set(new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: nonce, info: te.encode(String(seg)) }, hk, len * 8)), i);
    }
    return out;
  }
  const xor = (a, b) => { const o = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] ^ b[i]; return o; };
  async function seal(key, dir, obj) {
    const raw = te.encode(JSON.stringify(obj)), nonce = rand(16);
    const body = cat(nonce, xor(raw, await stream(await sub(key, "enc|" + dir), nonce, raw.length)));
    return b64e(cat(body, new Uint8Array(await crypto.subtle.sign("HMAC", await macKey(await sub(key, "mac|" + dir)), body))));
  }
  async function unseal(key, dir, text) {
    try {
      const blob = b64d(text), body = blob.subarray(0, -32), nonce = blob.subarray(0, 16), ct = blob.subarray(16, -32);
      if (blob.length < 49 || !(await crypto.subtle.verify("HMAC", await macKey(await sub(key, "mac|" + dir)), blob.subarray(-32), body))) return null;
      return JSON.parse(td.decode(xor(ct, await stream(await sub(key, "enc|" + dir), nonce, ct.length))));
    } catch (e) { return null; }
  }

  /* may: {room, id, key(b64)}; ticket: chìa trong mã QR (chỉ lúc nối lần đầu) */
  class Link {
    constructor(may, on) { this.may = may; this.on = on; this.key = b64d(may.key); this.wait = new Map(); this.e = null; this.t = 0; this.heard = 0; this.chain = Promise.resolve(); this.back = 1500; this.dead = false; this.ref = 1; }
    async open() {
      if (this.dead || this.ws) return;
      const my = this.ws = { opening: true };
      let r;
      try { r = await (await fetch("may.json", { cache: "no-cache" })).json(); } catch (e) { if (this.ws === my) this.ws = null; this.retry(); return; }
      if (this.dead || this.ws !== my) return;
      const ws = this.ws = new WebSocket(r.url + "?apikey=" + encodeURIComponent(r.key) + "&vsn=1.0.0");
      this.topic = "realtime:fbap-" + this.may.room; this.joined = false;
      const bad = setTimeout(() => { if (!this.joined) ws.close(); }, 12000);
      ws.onopen = () => ws.send(JSON.stringify({ topic: this.topic, event: "phx_join", ref: "1", join_ref: "1", payload: { config: { broadcast: { ack: false, self: false }, presence: { key: "" }, postgres_changes: [], private: false } } }));
      ws.onmessage = (ev) => {
        let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.topic !== this.topic) return;
        const p = m.payload || {};
        if (m.event === "phx_reply" && m.ref === "1") {
          if (p.status !== "ok") { ws.close(); return; }
          this.joined = true; this.back = 1500; this.on("joined");
          if (!this.may.ticket) this.hi(true);
        } else if (m.event === "broadcast" && p.event === "m" && p.payload && p.payload.s && p.payload.d === this.may.id) {
          this.chain = this.chain.then(() => this.take(p.payload.x));       // giữ đúng thứ tự tin
        } else if (m.event === "phx_error" || m.event === "phx_close") ws.close();
      };
      ws.onclose = () => { clearTimeout(bad); clearInterval(this.beat); if (this.ws === ws) { this.ws = null; this.joined = false; this.on("lost"); this.retry(); } };
      clearInterval(this.beat);
      this.beat = setInterval(() => { if (ws.readyState === 1) ws.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(++this.ref) })); }, 25000);
    }
    retry() { if (this.dead || document.hidden) return; clearTimeout(this.rt); this.rt = setTimeout(() => this.open(), this.back); this.back = Math.min(20000, this.back * 1.7); }
    close() { this.dead = true; clearTimeout(this.rt); clearInterval(this.beat); const w = this.ws; this.ws = null; if (w && w.close) w.close(); }
    drop() { clearTimeout(this.rt); clearInterval(this.beat); const w = this.ws; this.ws = null; this.joined = false; if (w && w.close) w.close(); }
    async raw(d, key, obj) {
      const x = await seal(key, "c2s", obj), ws = this.ws;
      if (!ws || !this.joined || ws.readyState !== 1) return false;
      ws.send(JSON.stringify({ topic: this.topic, event: "broadcast", ref: String(++this.ref), join_ref: "1", payload: { type: "broadcast", event: "m", payload: { d, x } } }));
      return true;
    }
    hi(full) { return this.raw(this.may.id, this.key, { k: "hi", full: !!full }); }
    pair(name) { return this.raw("pair", b64d(this.may.ticket), { k: "pair", id: this.may.id, key: this.may.key, name }); }
    async take(x) {
      const m = await unseal(this.key, "s2c", x);
      if (!m || m.t <= this.t) return;
      this.t = m.t; this.heard = Date.now();
      if (this.e && m.e !== this.e) this.hi(true);
      this.e = m.e;
      if (m.k === "res") { const w = this.wait.get(m.id); if (w) { this.wait.delete(m.id); w(m); } return; }
      this.on(m.k, m);
    }
    /* Gửi lệnh; chưa thấy trả lời thì gửi lại CÙNG mã lệnh (máy tính không làm 2 lần). */
    async cmd(c, a) {
      if (!this.e) throw new Error("Chưa thấy máy tính. Hãy đợi vài giây rồi bấm lại.");
      const id = b64e(rand(12)), msg = { k: "cmd", id, e: this.e, c, a: a || {} };
      return new Promise((ok, no) => {
        let n = 0, tm;
        const end = () => { clearInterval(tm); this.wait.delete(id); };
        const go = () => { if (n++ >= 4) { end(); no(new Error("Máy tính chưa trả lời. Xem lại tiến độ trước khi bấm lần nữa.")); return; } this.raw(this.may.id, this.key, msg).catch(() => 0); };
        this.wait.set(id, (m) => { end(); if (m.ok) ok(m.r || {}); else no(new Error(m.error || "Máy tính báo lỗi.")); });
        go(); tm = setInterval(go, 5000);
      });
    }
  }
  return { Link, b64e, b64d, rand, seal, unseal };
})();
if (typeof module !== "undefined") module.exports = Noi;
