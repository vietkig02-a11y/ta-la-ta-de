// ============================================================
// KẾT NỐI NHIỀU NGƯỜI CHƠI (bản Online) · lớp vận chuyển
//  Link(url): một đường nối WebSocket tới
//   · máy trung chuyển MQTT 3.1.1 (địa chỉ có đuôi /mqtt), hoặc
//   · máy chủ riêng của game (thư mục server/, Cloudflare Worker): cùng cách đăng ký kênh, gửi tin, tin giữ lại
//  Hai loại dùng chung một giao diện: sub(kênh) · unsub(kênh) · pub(kênh, chữ, giữ lại) · on.msg(kênh, chữ) · on.up() · on.down()
//  Mất nối thì tự nối lại, giãn cách tăng dần; điện thoại tắt màn hình rồi mở lại cũng tự nối.
// ============================================================
const E = new TextEncoder(), D = new TextDecoder();
const str = s => { const b = E.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const len = n => { const r = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; r.push(d); } while (n > 0); return r; };
function pack(h, parts) { let n = 0; for (const p of parts) n += p.length; const L = len(n), u = new Uint8Array(1 + L.length + n); u[0] = h; u.set(L, 1); let i = 1 + L.length; for (const p of parts) { u.set(p, i); i += p.length; } return u; }

export class Link {
  constructor(url, o) { this.url = url; this.mq = /\/mqtt$/.test(url); this.id = o.id; this.on = o.on; this.will = o.will; this.subs = new Set(); this.up = false; this.dead = false; this.wait = 900; this.fail = 0; this.rtt = 0; this.pid = 1; this.last = 0; this.open(); }
  open() {
    if (this.dead) return; let ws; clearTimeout(this.tm);
    try { ws = this.mq ? new WebSocket(this.url, 'mqtt') : new WebSocket(this.url); } catch (e) { return this.again(); }
    this.ws = ws; ws.binaryType = 'arraybuffer'; this.buf = null; const t0 = Date.now();
    this.guard = setTimeout(() => { if (!this.up && this.ws === ws) { try { ws.close(); } catch (e) {} this.lost(ws); } }, 12000);
    ws.onopen = () => { if (this.ws !== ws) return; const w = this.will;
      if (this.mq) ws.send(pack(0x10, [str('MQTT'), [4, 2 | (w ? 4 : 0), 0, 30], str(this.id + Math.random().toString(36).slice(2, 6)), ...(w ? [str(w[0]), str(w[1])] : [])]));
      else { ws.send(JSON.stringify({ o: 'h', id: this.id, w })); this.ready(); } };
    ws.onmessage = e => { if (this.ws !== ws) return; this.last = Date.now(); if (typeof e.data === 'string') return this.text(e.data); this.feed(new Uint8Array(e.data)); };
    ws.onerror = () => {}; ws.onclose = () => this.lost(ws); void t0;
  }
  ready() { this.up = true; this.fail = 0; this.wait = 900; clearTimeout(this.guard); this.last = Date.now(); clearInterval(this.pg); this.pg = setInterval(() => this.ping(), 12000); if (this.subs.size) this.sendSub([...this.subs]); this.on.up && this.on.up(this); }
  lost(ws) { if (this.ws !== ws) return; this.ws = null; clearTimeout(this.guard); clearInterval(this.pg); const was = this.up; this.up = false; if (was) this.on.down && this.on.down(this); this.again(); }
  again() { if (this.dead) return; this.fail++; clearTimeout(this.tm); this.tm = setTimeout(() => this.open(), this.wait + Math.random() * 500); this.wait = Math.min(20000, this.wait * 1.7); }
  ping() { if (!this.up) return; if (Date.now() - this.last > 40000) { const w = this.ws; try { w.close(); } catch (e) {} return this.lost(w); } this.pt = Date.now(); this.raw(this.mq ? new Uint8Array([0xC0, 0]) : '{"o":"g"}'); }
  raw(u) { const w = this.ws; if (w && w.readyState === 1) { w.send(u); return true; } return false; }
  sendSub(L) { if (this.mq) { this.pid = this.pid % 60000 + 1; this.raw(pack(0x82, [[this.pid >> 8, this.pid & 255], ...L.map(t => [...str(t), 0])])); } else this.raw(JSON.stringify({ o: 's', t: L })); }
  sub(t) { if (this.subs.has(t)) return; this.subs.add(t); if (this.up) this.sendSub([t]); }
  unsub(t) { if (!this.subs.delete(t) || !this.up) return; if (this.mq) { this.pid = this.pid % 60000 + 1; this.raw(pack(0xA2, [[this.pid >> 8, this.pid & 255], str(t)])); } else this.raw(JSON.stringify({ o: 'u', t: [t] })); }
  pub(t, s, keep) { if (!this.up) return false; return this.raw(this.mq ? pack(0x30 | (keep ? 1 : 0), [str(t), E.encode(s)]) : JSON.stringify({ o: 'p', t, d: s, ...(keep ? { r: 1 } : {}) })); }
  text(s) { let m; try { m = JSON.parse(s); } catch (e) { return; } if (m.o === 'g') { this.rtt = Date.now() - this.pt; return; } if (m.t) this.on.msg(m.t, m.d, this); }
  feed(u) {   // gói MQTT có thể dính nhau hoặc bị cắt đôi
    if (this.buf) { const n = new Uint8Array(this.buf.length + u.length); n.set(this.buf); n.set(u, this.buf.length); u = n; this.buf = null; }
    let i = 0; while (i < u.length) { let j = i + 1, m = 1, n = 0, b, ok = false; while (j < u.length && j < i + 5) { b = u[j++]; n += (b & 127) * m; m *= 128; if (!(b & 128)) { ok = true; break; } } if (!ok || j + n > u.length) { this.buf = u.slice(i); return; } this.packet(u[i], u.subarray(j, j + n)); i = j + n; }
  }
  packet(h, b) { const k = h >> 4; if (k === 2) { if (b[1] === 0) this.ready(); else { const w = this.ws; try { w.close(); } catch (e) {} this.lost(w); } } else if (k === 13) this.rtt = Date.now() - this.pt; else if (k === 3) { const n = b[0] << 8 | b[1], q = (h >> 1) & 3; this.on.msg(D.decode(b.subarray(2, 2 + n)), D.decode(b.subarray(2 + n + (q ? 2 : 0))), this); } }
  close() { this.dead = true; clearTimeout(this.tm); clearTimeout(this.guard); clearInterval(this.pg); const w = this.ws; this.ws = null; this.up = false; if (w) { try { if (this.mq && w.readyState === 1) w.send(new Uint8Array([0xE0, 0])); w.close(); } catch (e) {} } }
}
