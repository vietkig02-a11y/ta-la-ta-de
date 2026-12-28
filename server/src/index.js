// MÁY CHỦ RIÊNG cho bản Online "Ta Là Tà Đế": trạm chuyển tin giữa các máy chơi (Cloudflare Worker + 1 Durable Object)
//  Phần này chỉ chuyển tin theo kênh và giữ vài tin chung (giờ Yêu Đế, rương đôi của đạo lữ). Đăng nhập Google và bản lưu nhân vật trên máy chủ: taikhoan.js
//  Máy chơi gửi (chữ JSON): {o:'h',id,w:[kênh,tin]} chào, w là tin phát hộ khi rớt mạng · {o:'s',t:[kênh]} nghe · {o:'u',t:[kênh]} thôi nghe
//                           {o:'p',t,d,r:1} gửi, r là giữ lại cho người vào sau · {o:'g'} hỏi thăm
//  Máy chủ trả: {t,d} · {o:'g'}
import { DurableObject } from 'cloudflare:workers';
import { taiKhoan, TaiKhoan, WEB } from './taikhoan.js';
export { TaiKhoan };

const NGUOI = 60, KENH = 24, DAI = 120, TO = 64 * 1024, GIU = 32 * 1024, SO_GIU = 400, NHIP = 200;   // người tối đa · kênh mỗi người · chữ mỗi tên kênh · cỡ một tin · cỡ tin giữ · số tin giữ · tin mỗi giây

export default {
  async fetch(req, env) {
    const u = new URL(req.url), room = env.PHONG.get(env.PHONG.idFromName('chung'));
    if (req.headers.get('Upgrade') === 'websocket') { if (!WEB(req.headers.get('Origin'))) return new Response('Chỉ nhận kết nối từ trang game.', { status: 403 }); return room.fetch(req); }
    if (u.pathname === '/status') return room.fetch(req);
    if (u.pathname === '/save' || u.pathname.startsWith('/auth/')) return taiKhoan(req, env, u);   // tài khoản Google và bản lưu nhân vật: taikhoan.js
    const wss = 'wss://' + u.host; return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Máy chủ Ta Là Tà Đế</title><body style="font:18px system-ui;max-width:34em;margin:3em auto;padding:0 1em;line-height:1.6"><h1>Máy chủ đang chạy</h1><p>Địa chỉ để gắn vào game:</p><p><code style="font-size:1.1em;word-break:break-all">${wss}</code></p><p>Gửi địa chỉ này cho Claude, hoặc mở game với đuôi <code>?olserver=${wss}</code> để thử ngay.</p><p>Đăng nhập Google: ${env.GOOGLE_CLIENT_ID ? 'đã gắn mã ứng dụng' : 'chưa gắn mã ứng dụng (GOOGLE_CLIENT_ID trong wrangler.toml)'}.</p>`, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
};

export class Phong extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.A = new Map(); this.kv = null;
    for (const ws of ctx.getWebSockets()) this.A.set(ws, this.doc(ws));   // tỉnh dậy sau khi ngủ: nhớ lại ai đang nghe gì
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"o":"g"}', '{"o":"g"}'));
  }
  doc(ws) { let q = null; try { q = ws.deserializeAttachment(); } catch (e) {} return { s: new Set((q && q.s) || []), w: (q && q.w) || null, n: 0, t: 0 }; }
  ghi(ws, a) { try { ws.serializeAttachment({ s: [...a.s], w: a.w }); } catch (e) {} }
  async giu() { if (!this.kv) this.kv = await this.ctx.storage.list({ prefix: 'k:', limit: SO_GIU }); return this.kv; }
  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return Response.json({ ok: true, nguoi: this.ctx.getWebSockets().length }, { headers: { 'access-control-allow-origin': '*' } });
    if (this.ctx.getWebSockets().length >= NGUOI) return new Response('Máy chủ đã đầy.', { status: 503 });
    const [c, s] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(s); const a = { s: new Set(), w: null, n: 0, t: 0 }; this.A.set(s, a); this.ghi(s, a); return new Response(null, { status: 101, webSocket: c });
  }
  phat(t, d, tru) { const m = JSON.stringify({ t, d }); for (const [ws, a] of this.A) if (ws !== tru && a.s.has(t)) try { ws.send(m); } catch (e) {} }
  async webSocketMessage(ws, m) {
    if (typeof m !== 'string' || m.length > TO) return ws.close(1009, 'tin quá lớn'); let a = this.A.get(ws); if (!a) this.A.set(ws, a = this.doc(ws));
    const g = Math.floor(Date.now() / 1000); if (a.t !== g) { a.t = g; a.n = 0; } if (++a.n > NHIP) return;
    let q; try { q = JSON.parse(m); } catch (e) { return; } const ten = t => typeof t === 'string' && t.length > 0 && t.length <= DAI;
    if (q.o === 'g') return ws.send('{"o":"g"}');
    if (q.o === 'h') { a.w = Array.isArray(q.w) && ten(q.w[0]) && typeof q.w[1] === 'string' && q.w[1].length < 400 ? [q.w[0], q.w[1]] : null; return this.ghi(ws, a); }
    if (q.o === 's' && Array.isArray(q.t)) { const L = q.t.filter(t => ten(t) && !a.s.has(t)).slice(0, Math.max(0, KENH - a.s.size)); for (const t of L) a.s.add(t); this.ghi(ws, a); const K = await this.giu(); for (const t of L) { const d = K.get('k:' + t); if (d != null) ws.send(JSON.stringify({ t, d })); } return; }
    if (q.o === 'u' && Array.isArray(q.t)) { for (const t of q.t) a.s.delete(t); return this.ghi(ws, a); }
    if (q.o === 'p' && ten(q.t) && typeof q.d === 'string') {
      if (q.r) { const K = await this.giu(), k = 'k:' + q.t; if (!q.d) { K.delete(k); this.ctx.storage.delete(k); } else if (q.d.length <= GIU && (K.has(k) || K.size < SO_GIU)) { K.set(k, q.d); this.ctx.storage.put(k, q.d); } }
      this.phat(q.t, q.d, ws);
    }
  }
  bo(ws) { const a = this.A.get(ws) || this.doc(ws); this.A.delete(ws); if (a.w) this.phat(a.w[0], a.w[1], ws); }
  webSocketClose(ws, code) { this.bo(ws); try { ws.close(code === 1006 || code === 1005 ? 1000 : code); } catch (e) {} }
  webSocketError(ws) { this.bo(ws); }
}
