// ============================================================
// ĐƯỜNG NỐI TỚI MÁY CHỦ (bản Online) · một WebSocket, tự nối lại, tự chuyển sang trạm dự phòng
//  Link(urls, on): urls = trạm chính trước, dự phòng sau · on.mo() vừa nối · on.tin(chữ) · on.dut() vừa mất
//  Trạm chính hỏng (hai lần nối không được) thì sang trạm kế; đang ở trạm dự phòng thì mỗi phút hỏi thăm trạm chính, sống lại thì mọi máy lần lượt quay về
//  Điện thoại tắt màn hình rồi mở lại cũng tự nối. Lõi máy chủ: server/src/tram.js
// ============================================================
export const webOf = u => String(u).replace(/^ws/, 'http').replace(/\/+$/, '');
export class Link {
  constructor(urls, on) { this.U = urls; this.i = 0; this.on = on; this.up = false; this.dead = false; this.wait = 800; this.fail = 0; this.rtt = 0; this.pt = 0; this.last = 0; this.veT = 0; this.open(); }
  get url() { return this.U[this.i]; }
  open() {
    if (this.dead) return; clearTimeout(this.tm); let ws; try { ws = new WebSocket(this.url); } catch (e) { return this.again(); }
    this.ws = ws; this.guard = setTimeout(() => { if (!this.up && this.ws === ws) { try { ws.close(); } catch (e) { /* đã đóng */ } this.lost(ws); } }, 9000);
    ws.onopen = () => { if (this.ws !== ws) return; this.up = true; this.fail = 0; clearTimeout(this.guard); this.last = Date.now(); this.pt = 0; clearInterval(this.pg); this.pg = setInterval(() => this.ping(), 12000); this.on.mo(); };
    ws.onmessage = e => { if (this.ws !== ws || typeof e.data !== 'string') return; this.last = Date.now(); if (e.data === '{"o":"g"}') { this.rtt = this.last - this.pt; return; } this.on.tin(e.data); };
    ws.onerror = () => {}; ws.onclose = () => this.lost(ws);
  }
  lost(ws) {
    if (this.ws !== ws) return; this.ws = null; clearTimeout(this.guard); clearInterval(this.pg); const was = this.up; this.up = false; if (was) this.on.dut();
    else if (++this.fail >= 2 && this.U.length > 1) { this.i = (this.i + 1) % this.U.length; this.fail = 0; this.wait = 500; } this.again();
  }
  ok() { this.wait = 800; }                                  // máy chủ đã nhận: lần rớt sau nối lại nhanh
  cho(ms) { this.wait = Math.max(this.wait, ms); }           // máy chủ bảo chờ (đang đầy)
  again() { if (this.dead) return; clearTimeout(this.tm); this.tm = setTimeout(() => this.open(), this.wait * (0.7 + Math.random() * 0.6)); this.wait = Math.min(20000, this.wait * 1.7); }
  ping() {
    if (!this.up) return; const t = Date.now(); if (this.pt && this.last < this.pt && t - this.pt > 9000) { const w = this.ws; try { w.close(); } catch (e) { /* đã đóng */ } return this.lost(w); }
    this.pt = t; this.gui('{"o":"g"}'); if (this.i > 0 && t > this.veT) { this.veT = t + 60000; this.ve(); }
  }
  async ve() { try { const r = await fetch(webOf(this.U[0]) + '/dem', { cache: 'no-store' }), j = await r.json(); if (!j.ok || j.nguoi >= j.toiDa) return; } catch (e) { return; } setTimeout(() => { if (this.dead || !this.i) return; const w = this.ws; this.i = 0; this.wait = 300; if (w) { try { w.close(); } catch (e) { /* đã đóng */ } this.lost(w); } }, Math.random() * 15000); }
  gui(s) { const w = this.ws; if (w && w.readyState === 1) { w.send(s); return true; } return false; }
  close() { this.dead = true; clearTimeout(this.tm); clearTimeout(this.guard); clearInterval(this.pg); const w = this.ws; this.ws = null; this.up = false; if (w) { try { w.close(); } catch (e) { /* đã đóng */ } } }
}
