// ============================================================
// SERVER (bản Online): chọn server lúc vào game và đổi server giữa chừng
//  · Mỗi server là một thế giới riêng trên cùng trạm trung chuyển (olmq.js): điện thoại hay máy tính vào cùng server là gặp nhau
//  · Bốn server chung + server riêng theo mã (ai gõ đúng mã thì vào cùng). Nhân vật dùng được ở mọi server
//  · Màn chọn: mở đường nối tạm, hỏi từng server rồi đếm người trả lời, đo độ trễ; rời màn là đóng
//  Tờ olu_svic.webp: 2×2 huy hiệu Thanh Long · Chu Tước · Bạch Hổ · Huyền Vũ
// ============================================================
import { W, H } from './core.js?v=290176';
import { ui, button, toast } from './ui.js?v=290176';
import { panel, txt, INK } from './olui.js?v=290176';
import { art, cell, cover } from './olart.js?v=290176';
import { askLine } from './olnhap.js?v=290176';
import { OL_SERVER } from './olcfg.js?v=290176';
import { Link } from './olmq.js?v=290176';
import { HX } from './olx.js?v=290176';

export const LINKS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
export function urls() {
  try { const q = new URLSearchParams(location.search).get('olserver'); if (q === '0') localStorage.removeItem('tld_olserver'); else if (q) localStorage.setItem('tld_olserver', q); } catch (e) {}
  let s = ''; try { s = localStorage.getItem('tld_olserver') || ''; } catch (e) {} s = s || OL_SERVER; return s ? s.split(',') : LINKS;
}
export const SV = [
  { id: 's1', so: 1, n: 'Thanh Long', ic: 0, col: [130, 195, 255], base: 'tldol/a1/' },
  { id: 's2', so: 2, n: 'Chu Tước', ic: 1, col: [255, 150, 95], base: 'tldol/a2/' },
  { id: 's3', so: 3, n: 'Bạch Hổ', ic: 2, col: [226, 232, 244], base: 'tldol/a3/' },
  { id: 's4', so: 4, n: 'Huyền Vũ', ic: 3, col: [196, 156, 255], base: 'tldol/a4/' },
];
const KEY = 'tld_olsv', sachMa = s => String(s || '').normalize('NFC').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '').slice(0, 12);
const bam = s => { let a = 0x811c9dc5, b = 0x1b873593; for (const c of s) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 0x01000193) >>> 0; b = Math.imul(b ^ (k + 77), 0x85ebca6b) >>> 0; } return a.toString(36) + b.toString(36); };
const rieng = m => ({ id: 'r:' + m, so: 0, n: 'Riêng · ' + m, ma: m, ic: -1, col: [255, 214, 130], base: 'tldol/r/' + bam(m) + '/' });
let CUR = null;
export function svNow() { if (CUR) return CUR; let s = ''; try { s = localStorage.getItem(KEY) || ''; } catch (e) {} CUR = SV.find(v => v.id === s) || (s.startsWith('r:') && sachMa(s.slice(2)).length >= 3 ? rieng(sachMa(s.slice(2))) : SV[0]); return CUR; }
export function svDat(v) { CUR = v; try { localStorage.setItem(KEY, v.id); } catch (e) {} }
export const svTen = v => v.so ? `Server ${v.so} · ${v.n}` : `Server riêng · ${v.ma}`;
globalThis.__olSvTen = () => svTen(svNow());

// ---------- ĐẾM NGƯỜI, ĐO ĐỘ TRỄ ----------
const D = { L: null, id: '', T: new Map(), hoi: null, seq: 0, ms: 0, t0: 0 };
const now = () => performance.now();
function hoi() { if (!D.L) return; for (const l of D.L) if (l.up) { for (const v of ds()) l.pub(v.base + 'w', JSON.stringify([D.id, ++D.seq, 'q', 0])); l.ping(); } }
const ds = () => { const c = svNow(); return c.so ? SV : [...SV, c]; };
function nghe() { if (D.L) for (const l of D.L) for (const v of ds()) l.sub(v.base + 'u/' + D.id); }
export function demMo() {
  if (D.L) return; D.id = 'd' + Math.random().toString(36).slice(2, 12); D.T = new Map(); D.t0 = now(); D.seq = Date.now() % 1e9;
  D.L = urls().map(u => new Link(u, { id: 'tld' + D.id, on: { up: () => setTimeout(hoi, 60), msg: (t, s) => { const v = ds().find(q => t.startsWith(q.base)); if (!v) return; let m; try { m = JSON.parse(s); } catch (e) { return; } if (!Array.isArray(m) || typeof m[0] !== 'string' || m[0] === D.id || !m[3] || typeof m[3] !== 'object') return; let M = D.T.get(v.id); if (!M) D.T.set(v.id, M = new Map()); M.set(m[0].slice(0, 24), { n: String(m[3].n || '').replace(/[<>]/g, '').slice(0, 14), lv: m[3].lv | 0, t: now() }); } } }));
  nghe(); D.iv = setInterval(hoi, 5000);
}
export function demDong() { if (!D.L) return; clearInterval(D.iv); for (const l of D.L) l.close(); D.L = null; }
const nguoi = v => { const M = D.T.get(v.id); if (!M) return []; const t = now(); for (const [k, q] of M) if (t - q.t > 16000) M.delete(k); return [...M.values()]; };
const noi = () => !!D.L && D.L.some(l => l.up), tre = () => { const L = D.L ? D.L.filter(l => l.up && l.rtt > 0).map(l => l.rtt) : []; return L.length ? Math.min(...L) : 0; };

// ---------- MÀN CHỌN SERVER ----------
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const muc = n => n >= 30 ? ['đông', '#ff9a6a'] : n >= 12 ? ['khá đông', '#ffd76a'] : ['mượt', '#8fe39a'];
function nhapMa(xong) { const c = svNow(); askLine({ title: 'Server riêng', note: 'Đặt một mã 3 đến 12 chữ hoặc số rồi gửi cho bạn bè. Ai nhập cùng mã thì vào cùng thế giới.', def: c.ma || '', max: 12, ok: 'Chọn', check: v => sachMa(v).length < 3 ? 'Mã cần ít nhất 3 chữ hoặc số.' : '' }, v => { svDat(rieng(sachMa(v))); nghe(); hoi(); if (xong) xong(); }); }
// onVao(): đã chọn xong · onBack(): quay lại · trong: đang ở trong game (đổi server)
export function drawSv(ctx, { onVao, onBack, trong, dang, le, onLe }) {
  demMo(); VE = now(); const c = svNow(), t = now() / 1000, im = art('olu_nui');
  if (!trong) { ctx.fillStyle = '#d9d2c4'; ctx.fillRect(0, 0, W, H); if (im) cover(ctx, im, 0, 0, W, H); ctx.fillStyle = 'rgba(22,16,14,0.5)'; ctx.fillRect(0, 0, W, H); } else { ctx.fillStyle = 'rgba(10,7,6,0.78)'; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 12; txt(ctx, trong ? 'Đổi server' : 'Chọn server', W / 2, 62, 36, '#ffe9b0', { align: 'center', bold: true }); ctx.restore();
  const on = noi(), ms = tre(); txt(ctx, on ? `● Đã nối${ms ? ` · ${ms} ms` : ''} · điện thoại và máy tính chơi chung` : now() - D.t0 > 15000 ? '● Chưa nối được mạng, vẫn vào chơi một mình được' : '● Đang dò server…', W / 2, 94, 16, on ? '#a8efb4' : '#ffcf8a', { align: 'center', stroke: 4 });
  const cw = 268, g = 20, x0 = (W - cw * 4 - g * 3) / 2, y = 118, h = 372;
  SV.forEach((v, i) => { const x = x0 + i * (cw + g), sel = v.id === c.id, L = nguoi(v), n = L.length, [m, mc] = muc(n); panel(ctx, x, y, cw, h, { alpha: sel ? 0.95 : 0.8, col: sel ? '#ffe28a' : undefined });
    if (sel) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = ctx.createRadialGradient(x + cw / 2, y + 118, 20, x + cw / 2, y + 118, 150); r.addColorStop(0, rgb(v.col, 0.36 + 0.1 * Math.sin(t * 2.2))); r.addColorStop(1, rgb(v.col, 0)); ctx.fillStyle = r; ctx.fillRect(x, y, cw, 270); ctx.restore(); ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, y, cw, h, 12); ctx.stroke(); }
    const s = sel ? 204 + 4 * Math.sin(t * 2.2) : 186; if (!cell(ctx, 'olu_svic', 2, 2, v.ic, x + cw / 2, y + 118, s)) { ctx.fillStyle = rgb(v.col, 0.5); ctx.beginPath(); ctx.arc(x + cw / 2, y + 118, 80, 0, 7); ctx.fill(); }
    txt(ctx, v.n, x + cw / 2, y + 258, 28, rgb(v.col), { align: 'center', bold: true, stroke: 5 }); txt(ctx, `Server ${v.so}`, x + cw / 2, y + 284, 15, INK, { align: 'center' });
    txt(ctx, on ? n ? `● ${n} người đang chơi · ${m}` : '● mượt · chưa có ai' : '…', x + cw / 2, y + 316, 16, on ? n ? mc : '#b9e6c0' : '#c9b48a', { align: 'center', bold: true, max: cw - 20 });
    if (n) txt(ctx, L.slice(0, 3).map(q => q.n || 'Vô danh').join(', ') + (n > 3 ? '…' : ''), x + cw / 2, y + 342, 13.5, INK, { align: 'center', max: cw - 24 }); else if (dang === v.id) txt(ctx, 'ngươi đang ở đây', x + cw / 2, y + 342, 13.5, '#ffe28a', { align: 'center' });
    ui.buttons.push({ x, y, w: cw, h, onClick: () => { if (v.id === c.id && !trong) return onVao(); svDat(v); } }); });
  // server riêng
  { const x = x0, w = W - x0 * 2, yy = 506, sel = !c.so, L = sel ? nguoi(c) : []; panel(ctx, x, yy, w, 74, { alpha: sel ? 0.95 : 0.8, col: sel ? '#ffe28a' : undefined }); if (sel) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, yy, w, 74, 12); ctx.stroke(); }
    txt(ctx, sel ? `Server riêng · mã ${c.ma}` : 'Server riêng cho bạn bè', x + 24, yy + 33, 20, '#ffe2a0', { bold: true }); txt(ctx, sel ? L.length ? `${L.length} người đang chơi: ${L.slice(0, 5).map(q => q.n || 'Vô danh').join(', ')}` : 'Chưa có ai. Gửi mã này cho bạn bè để vào cùng.' : 'Đặt một mã rồi gửi cho nhau, chỉ người có mã mới vào được.', x + 24, yy + 57, 14.5, INK, { max: w - 260 });
    button(ctx, sel ? 'Đổi mã' : 'Nhập mã', x + w - 190, yy + 15, 170, 44, () => nhapMa(), { size: 17 }); }
  button(ctx, trong ? 'Đóng' : 'Quay lại', x0, H - 88, 170, 52, () => { demDong(); onBack(); }, { size: 17 });
  button(ctx, `${trong ? CU && CU.id === c.id ? le ? 'VÀO' : 'Ở LẠI' : 'CHUYỂN SANG' : 'VÀO'} · ${c.so ? c.n.toUpperCase() : 'MÃ ' + c.ma}`, W / 2 - 200, H - 96, 400, 64, () => { demDong(); onVao(); }, { size: 23, primary: true });
  if (onLe) return button(ctx, le ? '○  Đang chơi một mình' : 'Chơi một mình', W - x0 - 220, H - 88, 220, 52, onLe, { size: 16, primary: !!le });
  txt(ctx, 'Nhân vật dùng được', W - x0, H - 66, 14, '#f3e3c0', { align: 'right', stroke: 4 }); txt(ctx, 'ở mọi server', W - x0, H - 46, 14, '#f3e3c0', { align: 'right', stroke: 4 });
}
// ---------- ĐỔI SERVER TRONG GAME ----------
let VE = 0, CU = null;
export const moSv = () => { CU = svNow(); ui.panel = 'olsv'; }; globalThis.__olMoSv = moSv;
export function drawSvPanel(ctx, game) {
  const o = game.state.ol; if (!CU) CU = svNow();
  drawSv(ctx, { trong: 1, dang: CU.id, le: o.noNet, onBack: () => { svDat(CU); CU = null; ui.panel = null; },
    onLe: () => { svDat(CU); CU = null; ui.panel = null; o.noNet = o.noNet ? 0 : 1; if (o.noNet && globalThis.__olNetLeave) globalThis.__olNetLeave(); toast(o.noNet ? 'Đang chơi một mình, không thấy người chơi khác.' : `Vào ${svTen(svNow())}.`, true); },
    onVao: () => { const v = svNow(), cu = CU; CU = null; ui.panel = null; if (v.id === cu.id && !o.noNet) return; if (globalThis.__olBuonBan && globalThis.__olBuonBan()) { svDat(cu); return toast('Đang chở hàng đi buôn, bán xong rồi hãy đổi server.', false); } if (globalThis.__olDoiSv) globalThis.__olDoiSv(); toast(`Chuyển sang ${svTen(v)}.`, true); } });
}
// bảng đóng bằng cách khác (phím Esc, chuyển cảnh): trả server cũ, đóng đường nối đếm người
HX.tick.push(() => { if (D.L && now() - VE > 1200) { demDong(); if (CU) { svDat(CU); CU = null; } } });
