// MÁY CHỦ TRÊN VPS (Node): trạm chuyển tin của game, lõi dùng chung với bản Cloudflare (../src/tram.js)
//  Chạy: node may.js   · biến môi trường: PORT (8080), KHO (tệp dữ liệu giữ lại), TOI_DA (số người tối đa), NGUON (trang được phép nối thêm ngoài danh sách ở ../src/web.js, cách nhau bằng dấu phẩy)
//  Đứng sau Caddy (lo https). Cài một lệnh: cai.sh (HUONG-DAN.md). VPS chạy bản gộp một tệp may.min.mjs, dựng bằng tools/gop_vps.py mỗi lần đăng
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { WebSocketServer } from 'ws';
import { Tram } from '../src/tram.js';
import { WEB, MUA } from '../src/web.js';

const M = process.env, CONG = +M.PORT || 8080, TEP = M.KHO || `./du-lieu/mua${MUA}.json`, TOI_DA = +M.TOI_DA || 1200, IP_MAX = +M.IP_MAX || 250;
const THEM = String(M.NGUON || '').split(',').map(s => s.trim()).filter(Boolean), duoc = o => WEB(o, M.THU) || THEM.includes(o);   // THU=1: máy chủ chạy thử, nhận thêm trang localhost

// ---------- kho dữ liệu giữ lại: một tệp JSON, ghi gộp mỗi 5 giây, ghi ra tệp tạm rồi đổi tên nên mất điện giữa chừng cũng không hỏng ----------
let K = {}; try { K = JSON.parse(readFileSync(TEP, 'utf8')); } catch (e) { mkdirSync(dirname(TEP), { recursive: true }); }
let ban = null; const ghi = () => { ban = null; try { writeFileSync(TEP + '.tam', JSON.stringify(K)); renameSync(TEP + '.tam', TEP); } catch (e) { console.error('không ghi được kho:', e.message); } }, henGhi = () => { if (!ban) ban = setTimeout(ghi, 5000); };
const kho = { lay: k => K[k], dat(k, v) { K[k] = v; henGhi(); }, bo(k) { if (k in K) { delete K[k]; henGhi(); } } };

const T = new Tram({ toiDa: TOI_DA, nhip: +M.NHIP || 120, kho,
  gui(c, s) { if (c.readyState !== 1) return; if (c.bufferedAmount > 2e6) return c.terminate(); c.send(s, { compress: s.length > 3000 }); },
  dong(c, ma, ly) { try { c.close(ma, ly); } catch (e) { c.terminate(); } } });

const http = createServer((q, r) => {
  const u = q.url.split('?')[0]; if (u === '/dem' || u === '/status') { r.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' }); return r.end(JSON.stringify(T.dem())); }
  r.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); r.end('Máy chủ Ta Là Tà Đế đang chạy.');
});
const IP = new Map(), W = new WebSocketServer({ server: http, maxPayload: 65536, perMessageDeflate: { threshold: 3000, concurrencyLimit: 4, serverNoContextTakeover: true, clientNoContextTakeover: true, serverMaxWindowBits: 13, zlibDeflateOptions: { level: 3, memLevel: 7 } }, verifyClient: ({ origin }) => duoc(origin) });
W.on('connection', (c, q) => {
  const ip = String(q.headers['x-forwarded-for'] || q.socket.remoteAddress || '').split(',').pop().trim(), n = (IP.get(ip) || 0) + 1; if (n > IP_MAX && !/^(::1|::ffff:127\.|127\.)/.test(ip)) return c.close(4005, 'quá nhiều kết nối'); IP.set(ip, n);   // nhiều người chung một mạng (quán, trường) vẫn vào được
  c.song = true; c._socket.setNoDelay(true); let h = Promise.resolve(); c.on('pong', () => { c.song = true; });
  c.on('message', (m, nhi) => { c.song = true; if (nhi) return; const s = m.toString(); if (s === '{"o":"g"}') return c.send(s); h = h.then(() => T.nhan(c, s)).catch(e => console.error('tin lỗi:', e.message)); });   // lần lượt từng khung để giữ đúng thứ tự
  c.on('close', () => { const k = (IP.get(ip) || 1) - 1; k > 0 ? IP.set(ip, k) : IP.delete(ip); T.dut(c); }); c.on('error', () => {});
});
setInterval(() => { for (const c of W.clients) { if (!c.song) { c.terminate(); continue; } c.song = false; c.ping(); } }, 25000);   // trình duyệt tự trả lời, kể cả khi thẻ game đang để nền
if (M.SO) setInterval(() => { const m = process.memoryUsage().rss / 1048576; console.log(new Date().toISOString(), 'người', T.dong_, 'vào', T.st.vao, 'ra', T.st.ra, 'RAM', m.toFixed(0) + 'MB'); T.st = { vao: 0, ra: 0 }; }, 60000);
const tat = () => { T.luuXh(); if (ban) { clearTimeout(ban); ghi(); } process.exit(0); }; process.on('SIGTERM', tat); process.on('SIGINT', tat); process.on('uncaughtException', e => console.error('lỗi:', e)); process.on('unhandledRejection', e => console.error('lỗi:', e));
http.listen(CONG, M.NGHE || '0.0.0.0', () => console.log(`máy chủ nghe cổng ${CONG}, tối đa ${TOI_DA} người`));
