// MÁY CHỦ RIÊNG cho bản Online "Ta Là Tà Đế" trên Cloudflare (Worker + Durable Object)
//  · Trạm chuyển tin giữa các máy chơi: lõi ở tram.js, dùng chung với bản chạy trên VPS (vps/may.js). Có VPS thì trạm này làm dự phòng
//  · Đăng nhập và bản lưu nhân vật: taikhoan.js
import { DurableObject } from 'cloudflare:workers';
import { Tram } from './tram.js';
import { taiKhoan, TaiKhoan } from './taikhoan.js';
import { WEB, MUA } from './web.js';
export { TaiKhoan };

const NGUOI = 200, PHONG_TEN = 'mua' + MUA;   // người tối đa cùng lúc · kho của trạm: mỗi mùa một kho, bắt đầu với dữ liệu trắng

export default {
  async fetch(req, env) {
    const u = new URL(req.url), room = env.PHONG.get(env.PHONG.idFromName(PHONG_TEN));
    if (req.headers.get('Upgrade') === 'websocket') { if (!WEB(req.headers.get('Origin'))) return new Response('Chỉ nhận kết nối từ trang game.', { status: 403 }); return room.fetch(req); }
    if (u.pathname === '/status' || u.pathname === '/dem') return room.fetch(req);
    if (u.pathname === '/save' || u.pathname.startsWith('/auth/')) return taiKhoan(req, env, u);   // tài khoản Google và bản lưu nhân vật: taikhoan.js
    const wss = 'wss://' + u.host; return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Máy chủ Ta Là Tà Đế</title><body style="font:18px system-ui;max-width:34em;margin:3em auto;padding:0 1em;line-height:1.6"><h1>Máy chủ đang chạy</h1><p>Địa chỉ để gắn vào game:</p><p><code style="font-size:1.1em;word-break:break-all">${wss}</code></p><p>Gửi địa chỉ này cho Claude, hoặc mở game với đuôi <code>?olserver=${wss}</code> để thử ngay.</p><p>Đăng nhập Google: ${env.GOOGLE_CLIENT_ID ? 'đã gắn mã ứng dụng' : 'chưa gắn mã ứng dụng (GOOGLE_CLIENT_ID trong wrangler.toml)'}.</p>`, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
};

export class Phong extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); const S = ctx.storage;
    this.T = new Tram({ toiDa: NGUOI, nhip: 150, kho: { lay: k => S.get('k:' + k), dat: (k, v) => S.put('k:' + k, v), bo: k => S.delete('k:' + k) },
      gui(ws, s) { try { ws.send(s); } catch (e) { /* đã rớt */ } }, dong(ws, ma, ly) { try { ws.close(ma, ly); } catch (e) { /* đã đóng */ } },
      nho(ws, q) { try { ws.serializeAttachment(q); } catch (e) { try { if (q) ws.serializeAttachment({ ...q, i: null, w: q.w.slice(0, 8) }); } catch (e2) { /* quá cỡ */ } } } });   // thẻ quá dài thì bỏ, ngủ dậy hỏi lại
    for (const ws of ctx.getWebSockets()) { let q = null; try { q = ws.deserializeAttachment(); } catch (e) { /* chưa chào */ } this.T.day(ws, q); }   // ngủ dậy: nhớ lại ai đang ở đâu
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"o":"g"}', '{"o":"g"}'));
  }
  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return Response.json(this.T.dem(), { headers: { 'access-control-allow-origin': '*', 'cache-control': 'no-store' } });
    const [c, s] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(s); return new Response(null, { status: 101, webSocket: c });
  }
  async webSocketMessage(ws, m) { await this.T.nhan(ws, m); }
  // máy chủ ngủ rồi bị đánh thức vì chính người này rớt mạng: nhớ lại họ trước rồi mới báo cho mọi người là họ rời
  roi(ws) { if (!this.T.C.has(ws)) { let q = null; try { q = ws.deserializeAttachment(); } catch (e) { /* chưa chào */ } const v = q && this.T.V.get(q.b); if (q && !(v && v.P.has(q.id))) this.T.day(ws, q); } this.T.dut(ws); }
  webSocketClose(ws, code) { this.roi(ws); try { ws.close(code === 1006 || code === 1005 ? 1000 : code); } catch (e) { /* đã đóng */ } }
  webSocketError(ws) { this.roi(ws); }
}
