// ============================================================
// SERVER (bản Online): màn chọn server lúc vào game, bảng server trong game
//  · Mỗi server là một thế giới riêng trên cùng máy chủ (server/src/tram.js): điện thoại hay máy tính vào cùng server là gặp nhau
//  · Đợt thử nghiệm chỉ mở Server 1 để mọi người chơi chung một chỗ; mở thêm server thì đặt mo: 1
//  · Số người đang chơi và độ trễ hỏi thẳng máy chủ (đường /dem), không cần vào phòng
//  Tờ olu_svic.webp: 2×2 huy hiệu Thanh Long · Chu Tước · Bạch Hổ · Huyền Vũ
// ============================================================
import { KIN, LOCAL } from './hk.js?v=685508';
import { W, H } from './core.js?v=685508';
import { ui, button, toast } from './ui.js?v=685508';
import { panel, txt, INK } from './olui.js?v=685508';
import { art, cell, cover } from './olart.js?v=685508';
import { OL_SERVER, OL_MUA, OL_DOT } from './olcfg.js?v=685508';
import { webOf } from './olmq.js?v=685508';
import { datGio } from './olgio.js?v=685508';
import { HX } from './olx.js?v=685508';

export function urls() {
  if (!LOCAL) return OL_SERVER.split(',').map(u => u.trim()).filter(Boolean);   // trang thật luôn vào đúng máy chủ của game, không ai dụ sang máy chủ khác bằng đường dẫn được
  try { const q = new URLSearchParams(location.search).get('olserver'); if (q === '0') localStorage.removeItem('tld_olserver'); else if (q) localStorage.setItem('tld_olserver', q); } catch (e) {}
  let s = ''; try { s = localStorage.getItem('tld_olserver') || ''; } catch (e) {} return (s || OL_SERVER).split(',').map(u => u.trim()).filter(Boolean);
}
const nha = i => `m${OL_MUA}/s${i}/`;   // mỗi mùa một nhánh dữ liệu riêng trên máy chủ
export const SV = [
  { id: 's1', so: 1, n: 'Thanh Long', ic: 0, col: [130, 195, 255], base: nha(1), mo: 1 },
  { id: 's2', so: 2, n: 'Chu Tước', ic: 1, col: [255, 150, 95], base: nha(2) },
  { id: 's3', so: 3, n: 'Bạch Hổ', ic: 2, col: [226, 232, 244], base: nha(3) },
  { id: 's4', so: 4, n: 'Huyền Vũ', ic: 3, col: [196, 156, 255], base: nha(4) },
];
const KEY = 'tld_olsv'; let CUR = null;
export function svNow() { if (CUR) return CUR; let s = ''; try { s = localStorage.getItem(KEY) || ''; } catch (e) {} return CUR = SV.find(v => v.id === s && v.mo) || SV.find(v => v.mo); }
export function svDat(v) { CUR = v; try { localStorage.setItem(KEY, v.id); } catch (e) {} }
export const svTen = v => `Server ${v.so} · ${v.n}`;
KIN.__olSvTen = () => svTen(svNow());

// ---------- ĐẾM NGƯỜI, ĐO ĐỘ TRỄ ----------
const D = { chay: 0, d: null, ms: 0, t: -1e9, t0: 0, hong: 0 }, now = () => performance.now();
async function hoi() {
  if (D.chay) return; D.chay = 1; D.t = now(); let ok = 0;
  for (const u of urls()) { try { const a = now(), r = await fetch(webOf(u) + '/dem', { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(7000) : undefined }), j = await r.json(); if (!j || !j.ok) continue; D.d = j; const ms = now() - a; if (j.gio) datGio(j.gio + ms / 2); D.ms = D.ms ? Math.min(D.ms, ms) : ms; ok = 1; break; } catch (e) { /* trạm này không trả lời: hỏi trạm kế */ } }
  D.hong = ok ? 0 : D.hong + 1; if (!ok) D.d = null; D.chay = 0;
}
const dem = v => D.d && D.d.sv ? D.d.sv[v.base] || 0 : 0;

// ---------- MÀN CHỌN SERVER ----------
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const muc = n => { const k = n / Math.max(1, (D.d && D.d.toiDa) || 200); return k >= 1 ? ['đã đầy', '#ff8a6a'] : k >= 0.75 ? ['gần đầy', '#ff9a6a'] : k >= 0.4 ? ['đông vui', '#ffd76a'] : ['mượt', '#8fe39a']; };
function khoaSv(ctx, x, y) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#cdbb94'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -10, 14, Math.PI, 0); ctx.lineTo(14, 2); ctx.moveTo(-14, -10); ctx.lineTo(-14, 2); ctx.stroke(); ctx.fillStyle = '#8a7448'; ctx.beginPath(); ctx.roundRect(-22, 0, 44, 32, 6); ctx.fill(); ctx.fillStyle = '#2a1c0e'; ctx.beginPath(); ctx.arc(0, 13, 5, 0, 7); ctx.fill(); ctx.fillRect(-2, 14, 4, 10); ctx.restore(); }
// onVao(): đã chọn xong · onBack(): quay lại · trong: đang ở trong game (đổi server)
export function drawSv(ctx, { onVao, onBack, trong, dang, le, onLe }) {
  if (!D.t0) D.t0 = now(); if (now() - D.t > 6000) hoi(); VE = now(); const c = svNow(), t = now() / 1000, im = art('olu_nui');
  if (!trong) { ctx.fillStyle = '#d9d2c4'; ctx.fillRect(0, 0, W, H); if (im) cover(ctx, im, 0, 0, W, H); ctx.fillStyle = 'rgba(22,16,14,0.5)'; ctx.fillRect(0, 0, W, H); } else { ctx.fillStyle = 'rgba(10,7,6,0.78)'; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 12; txt(ctx, trong ? 'Server' : 'Chọn server', W / 2, 62, 36, '#ffe9b0', { align: 'center', bold: true }); ctx.restore();
  const on = !!D.d; txt(ctx, on ? `● Đã nối${D.ms ? ` · ${Math.round(D.ms)} ms` : ''} · điện thoại và máy tính chơi chung` : D.hong > 1 ? '● Chưa nối được máy chủ, vẫn vào chơi một mình được' : '● Đang hỏi máy chủ…', W / 2, 94, 16, on ? '#a8efb4' : '#ffcf8a', { align: 'center', stroke: 4 });
  const cw = 268, g = 20, x0 = (W - cw * 4 - g * 3) / 2, y = 118, h = 372;
  SV.forEach((v, i) => { const x = x0 + i * (cw + g), sel = v.id === c.id, n = dem(v), [m, mc] = muc(n); panel(ctx, x, y, cw, h, { alpha: sel ? 0.95 : 0.8, col: sel ? '#ffe28a' : undefined });
    if (sel) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = ctx.createRadialGradient(x + cw / 2, y + 118, 20, x + cw / 2, y + 118, 150); r.addColorStop(0, rgb(v.col, 0.36 + 0.1 * Math.sin(t * 2.2))); r.addColorStop(1, rgb(v.col, 0)); ctx.fillStyle = r; ctx.fillRect(x, y, cw, 270); ctx.restore(); ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, y, cw, h, 12); ctx.stroke(); }
    ctx.save(); if (!v.mo) ctx.globalAlpha = 0.38; const s = sel ? 204 + 4 * Math.sin(t * 2.2) : 186; if (!cell(ctx, 'olu_svic', 2, 2, v.ic, x + cw / 2, y + 118, s)) { ctx.fillStyle = rgb(v.col, 0.5); ctx.beginPath(); ctx.arc(x + cw / 2, y + 118, 80, 0, 7); ctx.fill(); } ctx.restore(); if (!v.mo) khoaSv(ctx, x + cw / 2, y + 112);
    txt(ctx, v.n, x + cw / 2, y + 258, 28, v.mo ? rgb(v.col) : '#b9ab8e', { align: 'center', bold: true, stroke: 5 }); txt(ctx, `Server ${v.so}`, x + cw / 2, y + 284, 15, INK, { align: 'center' });
    if (!v.mo) { txt(ctx, 'Sắp mở', x + cw / 2, y + 320, 17, '#cdbb94', { align: 'center', bold: true }); return; }
    txt(ctx, on ? n ? `● ${n} người đang chơi · ${m}` : '● mượt · chưa có ai' : '…', x + cw / 2, y + 316, 16, on ? n ? mc : '#b9e6c0' : '#c9b48a', { align: 'center', bold: true, max: cw - 20 });
    txt(ctx, dang === v.id && !le ? 'ngươi đang ở đây' : 'mọi người đang ở đây', x + cw / 2, y + 342, 13.5, '#ffe28a', { align: 'center' });
    ui.buttons.push({ x, y, w: cw, h, onClick: () => { if (v.id === c.id && !trong) return onVao(); svDat(v); } }); });
  { const x = x0, w = W - x0 * 2, yy = 506; panel(ctx, x, yy, w, 74, { alpha: 0.86 }); txt(ctx, OL_DOT, x + 24, yy + 33, 20, '#ffe2a0', { bold: true }); txt(ctx, 'Tất cả người chơi vào chung Server 1 và cùng bắt đầu lại từ cấp 1. Các server khác mở khi Server 1 đông.', x + 24, yy + 57, 14.5, INK, { max: w - 48 }); }
  button(ctx, trong ? 'Đóng' : 'Quay lại', x0, H - 88, 170, 52, () => { onBack(); }, { size: 17 });
  button(ctx, `${trong ? CU && CU.id === c.id ? le ? 'VÀO' : 'Ở LẠI' : 'CHUYỂN SANG' : 'VÀO'} · ${c.n.toUpperCase()}`, W / 2 - 200, H - 96, 400, 64, () => { onVao(); }, { size: 23, primary: true });
  if (onLe) return button(ctx, le ? '○  Đang chơi một mình' : 'Chơi một mình', W - x0 - 220, H - 88, 220, 52, onLe, { size: 16, primary: !!le });
}
// ---------- ĐỔI SERVER TRONG GAME ----------
let VE = 0, CU = null;
export const moSv = () => { CU = svNow(); ui.panel = 'olsv'; }; KIN.__olMoSv = moSv;
export function drawSvPanel(ctx, game) {
  const o = game.state.ol; if (!CU) CU = svNow();
  drawSv(ctx, { trong: 1, dang: CU.id, le: o.noNet, onBack: () => { svDat(CU); CU = null; ui.panel = null; },
    onLe: () => { svDat(CU); CU = null; ui.panel = null; o.noNet = o.noNet ? 0 : 1; if (o.noNet && KIN.__olNetLeave) KIN.__olNetLeave(); toast(o.noNet ? 'Đang chơi một mình, không thấy người chơi khác.' : `Vào ${svTen(svNow())}.`, true); },
    onVao: () => { const v = svNow(), cu = CU; CU = null; ui.panel = null; if (v.id === cu.id && !o.noNet) return; if (KIN.__olBuonBan && KIN.__olBuonBan()) { svDat(cu); return toast('Đang chở hàng đi buôn, bán xong rồi hãy đổi server.', false); } if (KIN.__olDoiSv) KIN.__olDoiSv(); toast(`Chuyển sang ${svTen(v)}.`, true); } });
}
// bảng đóng bằng cách khác (phím Esc, chuyển cảnh): trả server cũ
HX.tick.push(() => { if (CU && now() - VE > 1200) { svDat(CU); CU = null; } });
