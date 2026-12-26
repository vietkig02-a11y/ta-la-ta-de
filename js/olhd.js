// ============================================================
// HƯỚNG DẪN (bản Online)
//  · Hướng dẫn nhanh: lần đầu mở một bảng hoặc một hoạt động, Tiểu Linh hiện ra chỉ vài bước. Bỏ qua được, tắt hết được, bấm nút ? để xem lại
//  · Quyển hướng dẫn: nút Hướng dẫn trong Chức năng, 21 chương cho ai muốn đọc kỹ
//  o.hd = { tắt hết: off, xem: { khóa: 1 } } · Nội dung: olhdd.js · Ảnh: olu_dong (Tiểu Linh), olu_hdbg (tàng thư các) — Gemini vẽ
// ============================================================
import { W, H, bus, input } from './core.js?v=302278';
import { ui, button, toast, FONT } from './ui.js?v=302278';
import { save } from './quest.js?v=302278';
import { panel, txt, GOLD, INK, DIM } from './olui.js?v=302278';
import { cell, cover, art } from './olart.js?v=302278';
import { CO, CH } from './olhdd.js?v=302278';
import { tach } from './olngu.js?v=302278';

const now = () => performance.now(), hdOf = o => { const q = o.hd || (o.hd = {}); q.x = q.x || {}; return q; };
// khóa của bảng đang mở
export function khoaHd() { const p = ui.panel; if (!p) return null; if (p === 'olbag') return ui.bagTab === 'attr' ? 'attr' : ui.bagTab === 'cos' ? 'cos' : ui.bagTab === 'sau' ? 'olsau' : ui.bagTB === 1 ? 'tb2' : 'bag'; if (p === 'olact') return 'act_' + (ui.actTab || 'wb'); return CO[p] ? p : null; }
let G0 = null;   // { k, i, t0, len: xem lại }
export const hdOn = () => !!G0;
function mo(k, xemLai) { if (!CO[k]) return; G0 = { k, i: 0, t0: now(), lai: !!xemLai }; bus.emit('sfx', 'ding'); }
const dong = (game, k) => { const o = game.state.ol; hdOf(o).x[k] = 1; G0 = null; save(game.state); };
// gọi mỗi khung: lần đầu mở bảng nào thì bật hướng dẫn của bảng đó
export function hdTick(game) {
  const o = game.state && game.state.ol; if (!o || !o.cls || game._kiep || game.cutscene || ui.dialog || ui.ask || ui.the || ui.phuX) return; const q = hdOf(o), k = khoaHd();
  if (G0 && q.off && !G0.lai) G0 = null;
  if (G0) { if (G0.k !== k && (G0.k !== 'vao' || ui.panel)) G0 = null; else return; }
  if (q.off) return; if (k && !q.x[k]) return mo(k); if (!ui.panel && !q.x.vao && o.lv <= 5 && !game._inst && !game._dg && (game.hudT || 0) > 2.5) mo('vao');
}
function lines(ctx, s, w, sz) { ctx.font = `${sz}px ${FONT}`; const L = []; let l = ''; for (const k of tach(s)) { const q = l ? l + ' ' + k : k; if (ctx.measureText(q).width > w && l) { L.push(l); l = k; } else l = q; } if (l) L.push(l); return L; }
// ---------- hộp hướng dẫn nhanh ----------
export function drawHd(ctx, game) {
  const k0 = khoaHd(); if (!G0) { if (k0 && !ui.ask && !ui.the && !ui.phuX) nutHoi(ctx, game, k0); return; }
  const C = CO[G0.k], n = C[1].length, i = G0.i, t = (now() - G0.t0) / 1000, w = 760, L = lines(ctx, C[1][i], w - 232, 18), h = Math.max(196, 92 + L.length * 26 + 62), x = W / 2 - w / 2, y = H - h - 26, e = Math.min(1, t * 5);
  ui.buttons = []; ctx.fillStyle = `rgba(4,3,8,${0.55 * e})`; ctx.fillRect(0, 0, W, H); ui.buttons.push({ x: 0, y: 0, w: W, h: H, onClick: () => tiep(game) }); ctx.save(); ctx.globalAlpha = e; ctx.translate(0, (1 - e) * 26); panel(ctx, x, y, w, h, { alpha: 0.985, col: '#ffd98a' });
  cell(ctx, 'olu_dong', 2, 2, i === n - 1 ? 3 : i === 0 ? 0 : 1, x + 98, y + h / 2 - 26 + Math.sin(now() / 420) * 5, 218); const X = x + 206;
  txt(ctx, C[0], X, y + 38, 21, '#ffe28a', { bold: true }); txt(ctx, `${i + 1}/${n}`, x + w - 26, y + 36, 14, DIM, { align: 'right' }); L.forEach((l, j) => txt(ctx, l, X, y + 72 + j * 26, 18, INK)); for (let j = 0; j < n; j++) { ctx.fillStyle = j === i ? '#ffd76a' : 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.arc(X + 6 + j * 17, y + h - 66, j === i ? 5.5 : 4, 0, 7); ctx.fill(); }
  const by = y + h - 52; button(ctx, 'Bỏ qua', X, by, 104, 38, () => dong(game, G0.k), { size: 15 }); button(ctx, 'Đọc kỹ hơn', X + 112, by, 126, 38, () => { const c = C[2]; dong(game, G0.k); ui.hdTu = ui.panel; ui.hdCh = c; ui.hdPg = 0; ui.panel = 'olhd'; }, { size: 15 }); button(ctx, i < n - 1 ? 'Tiếp' : 'Đã hiểu', x + w - 166, by, 142, 38, () => tiep(game), { size: 16, primary: true }); ctx.restore();
  button(ctx, 'Tắt hết hướng dẫn', W - 214, 16, 196, 36, () => { hdOf(game.state.ol).off = 1; dong(game, G0.k); toast('Đã tắt hướng dẫn nhanh. Muốn xem lại thì bấm nút ? hoặc mở quyển Hướng dẫn trong Chức năng.', true); }, { size: 14 });
  if (input.hit('escape')) dong(game, G0.k);
}
function tiep(game) { if (!G0) return; if (now() - G0.t0 < 180) return; if (G0.i < CO[G0.k][1].length - 1) { G0.i++; G0.t0 = now() - 150; bus.emit('sfx', 'click'); } else dong(game, G0.k); }
// nút ? ở góc trái trên khi đang mở bảng có hướng dẫn
function nutHoi(ctx, game, k) { const x = 64, y = 14; ctx.fillStyle = 'rgba(34,22,12,0.92)'; ctx.beginPath(); ctx.arc(x, y, 12.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#d9b56a'; ctx.lineWidth = 1.6; ctx.stroke(); txt(ctx, '?', x, y + 6, 17, '#ffe28a', { align: 'center', bold: true }); ui.buttons.push({ x: x - 22, y: 0, w: 44, h: 42, onClick: () => mo(k, true) }); }

// ---------- quyển hướng dẫn ----------
const DONG = 27, TRANG = 17;   // số dòng một trang
function trinhBay(ctx, C, w) {   // xếp chữ thành dòng, chia trang; tiêu đề không nằm trơ cuối trang
  const L = []; for (const [k, s] of C.L) { if (k === 'h') { if (L.length) L.push({}); L.push({ h: 1, s }); } else lines(ctx, s, w - (k === 'b' ? 26 : 0), 17).forEach((l, i) => L.push({ s: l, b: k === 'b', d: k === 'b' && !i })); if (k === 'p') L.push({ m: 1 }); } const P = [[]]; let n = 0;
  L.forEach((q, i) => { const c = q.m ? 0.4 : q.h ? 1.25 : q.s ? 1 : 0.5, need = c + (q.h ? 2 : 0); if (n + need > TRANG) { P.push([]); n = 0; } if (!n && !q.s) return; P[P.length - 1].push({ ...q, y: n }); n += c; }); return P;
}
export function drawHdBook(ctx, game) {
  const o = game.state.ol, w = 1244, h = 696, x = W / 2 - w / 2, y = H / 2 - h / 2; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); panel(ctx, x, y, w, h, { alpha: 1 }); ctx.save(); ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 12); ctx.clip(); cover(ctx, 'olu_hdbg', x + 4, y + 4, w - 8, h - 8, { fy: 0.4 }); ctx.fillStyle = 'rgba(10,7,10,0.3)'; ctx.fillRect(x, y, w, h); ctx.restore();
  const ci = Math.max(0, CH.findIndex(c => c.id === ui.hdCh)), C = CH[ci], lx = x + 18, lw = 236; ctx.fillStyle = 'rgba(12,8,10,0.86)'; ctx.beginPath(); ctx.roundRect(lx, y + 18, lw, h - 36, 12); ctx.fill(); txt(ctx, 'Tàng Thư Các', lx + lw / 2, y + 46, 19, GOLD, { align: 'center', bold: true });
  const rh = (h - 96) / CH.length; CH.forEach((c, i) => { const cy = y + 60 + i * rh, on = i === ci; if (on) { ctx.fillStyle = 'rgba(255,214,130,0.22)'; ctx.beginPath(); ctx.roundRect(lx + 8, cy + 1, lw - 16, rh - 2, 7); ctx.fill(); } txt(ctx, `${i + 1}. ${c.t}`, lx + 20, cy + rh / 2 + 5.5, 15, on ? '#ffe9a0' : INK, { bold: on, max: lw - 34 }); ui.buttons.push({ x: lx, y: cy, w: lw, h: rh, onClick: () => { ui.hdCh = c.id; ui.hdPg = 0; bus.emit('sfx', 'click'); } }); });
  const rx = lx + lw + 14, rw = w - lw - 50; ctx.fillStyle = 'rgba(16,11,10,0.88)'; ctx.beginPath(); ctx.roundRect(rx, y + 18, rw, h - 36, 12); ctx.fill(); txt(ctx, C.t, rx + 28, y + 60, 26, '#ffe28a', { bold: true }); ctx.strokeStyle = 'rgba(217,181,106,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(rx + 28, y + 74); ctx.lineTo(rx + rw - 28, y + 74); ctx.stroke();
  const P = trinhBay(ctx, C, rw - 62), pg = Math.max(0, Math.min(P.length - 1, ui.hdPg || 0)); for (const q of P[pg]) { const ly = y + 104 + q.y * DONG; if (!q.s) continue; if (q.h) { txt(ctx, q.s, rx + 28, ly + 6, 19, '#ffcf6a', { bold: true }); continue; } if (q.d) { ctx.fillStyle = '#d9b56a'; ctx.beginPath(); ctx.moveTo(rx + 38, ly - 11); ctx.lineTo(rx + 43, ly - 6); ctx.lineTo(rx + 38, ly - 1); ctx.lineTo(rx + 33, ly - 6); ctx.fill(); } txt(ctx, q.s, rx + 28 + (q.b ? 26 : 0), ly, 17, INK); }
  const by = y + h - 72; if (art('olu_dong')) cell(ctx, 'olu_dong', 2, 2, 2, rx + rw - 66, y + h - 92, 132, { a: 0.95 });
  button(ctx, '◀ Trước', rx + 28, by, 130, 40, () => { if (pg > 0) ui.hdPg = pg - 1; else if (ci > 0) { ui.hdCh = CH[ci - 1].id; ui.hdPg = 99; } }, { size: 15 }); txt(ctx, `trang ${pg + 1}/${P.length}`, rx + 214, by + 26, 14, DIM, { align: 'center' }); button(ctx, 'Sau ▶', rx + 270, by, 130, 40, () => { if (pg < P.length - 1) ui.hdPg = pg + 1; else if (ci < CH.length - 1) { ui.hdCh = CH[ci + 1].id; ui.hdPg = 0; } }, { size: 15, primary: true });
  const Q = hdOf(o); button(ctx, `${Q.off ? '○' : '✓'} Hướng dẫn nhanh khi mở lần đầu`, rx + 418, by, 300, 40, () => { if (Q.off) { Q.off = 0; Q.x = {}; toast('Đã bật lại: mở bảng nào lần đầu sẽ có Tiểu Linh chỉ dẫn.', true); } else { Q.off = 1; toast('Đã tắt hướng dẫn nhanh.', false); } save(game.state); }, { size: 14 });
  button(ctx, '✕', x + w - 58, y + 26, 40, 36, () => { ui.panel = ui.hdTu && ui.hdTu !== 'olhd' ? ui.hdTu : null; ui.hdTu = null; }, { size: 16 }); if (input.hit('escape')) ui.panel = null;
}
