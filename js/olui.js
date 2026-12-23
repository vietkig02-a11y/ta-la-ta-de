// Bộ vẽ giao diện chung của bản Online: khung sơn mài viền vàng kép, thanh máu bóng, nút tròn kim loại, biểu tượng trạng thái.
import { FONT } from './ui.js?v=034609';
export const GOLD = '#d9b56a', INK = '#f3e9d2', DIM = '#b9ab8e';
export const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
export function txt(ctx, s, x, y, sz = 14, col = INK, o = {}) {
  ctx.font = `${o.bold ? 'bold ' : ''}${sz}px ${FONT}`; ctx.textAlign = o.align || 'left';
  if (o.stroke) { ctx.lineWidth = o.stroke; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y, o.max); }
  else { ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 4; }
  ctx.fillStyle = col; ctx.fillText(s, x, y, o.max); ctx.shadowBlur = 0;
}
// khung: nền tối chuyển màu, viền vàng ngoài + viền mảnh trong, hoa văn hình thoi ở 4 góc
export function panel(ctx, x, y, w, h, o = {}) {
  const r = o.r ?? 12, a = o.alpha ?? 0.82;
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(34,23,14,${a})`); g.addColorStop(1, `rgba(14,9,6,${a})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = o.col || 'rgba(217,181,106,0.85)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(217,181,106,0.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x + 4, y + 4, w - 8, h - 8, Math.max(2, r - 4)); ctx.stroke();
  if (o.corners !== false) { ctx.fillStyle = o.col || GOLD; for (const [cx, cy] of [[x + 2, y + 2], [x + w - 2, y + 2], [x + 2, y + h - 2], [x + w - 2, y + h - 2]]) { ctx.beginPath(); ctx.moveTo(cx, cy - 5); ctx.lineTo(cx + 5, cy); ctx.lineTo(cx, cy + 5); ctx.lineTo(cx - 5, cy); ctx.closePath(); ctx.fill(); } }
  ctx.restore();
}
// thanh: rãnh tối, màu chuyển, vệt sáng trên, vệt "mất máu" trễ (trail), chữ giữa
export function gbar(ctx, x, y, w, h, k, c1, c2, label, trail) {
  k = Math.max(0, Math.min(1, k || 0));
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h - 2, (h - 2) / 2); ctx.clip();
  if (trail != null && trail > k) { ctx.fillStyle = 'rgba(255,240,210,0.55)'; ctx.fillRect(x, y, w * trail, h); }
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(x, y, w * k, h);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x, y + 1, w * k, h * 0.35);
  ctx.restore();
  ctx.strokeStyle = 'rgba(217,181,106,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke();
  if (label) txt(ctx, label, x + w / 2, y + h / 2 + Math.min(5, h * 0.32), Math.min(12, h - 2), '#fff', { align: 'center', bold: true, stroke: 3 });
}
// nút tròn kim loại (viền vàng, lòng màu); trả về hình chữ nhật bấm
export function orb(ctx, x, y, r, col, o = {}) {
  ctx.save(); if (o.dim) ctx.globalAlpha = 0.55;
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(x + 1, y + 3, r + 2, 0, 7); ctx.fill();
  const rim = ctx.createLinearGradient(x, y - r, x, y + r); rim.addColorStop(0, '#f6dc96'); rim.addColorStop(0.5, '#a87a32'); rim.addColorStop(1, '#5a3a14');
  ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r * 0.9); g.addColorStop(0, rgb(col.map(v => Math.min(255, v + 60)), 1)); g.addColorStop(0.55, rgb(col, 0.95)); g.addColorStop(1, 'rgba(26,14,8,1)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r - 3, 0, 7); ctx.fill();
  if (o.active) { ctx.strokeStyle = 'rgba(255,236,160,0.95)'; ctx.lineWidth = 2.5; ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.stroke(); ctx.shadowBlur = 0; }
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.45, r * 0.6, r * 0.28, 0, 0, 7); ctx.fill();
  ctx.restore();
}
// quạt hồi chiêu trên nút tròn
export function cdSweep(ctx, x, y, r, k) { if (!(k > 0)) return; ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k)); ctx.closePath(); ctx.fill(); }
// huy hiệu nhỏ (số phím / cấp)
export function badge(ctx, x, y, s, col = '#2a170a', bg = '#e8c26a', sz = 10) { ctx.font = `bold ${sz}px ${FONT}`; const w = Math.max(sz + 4, ctx.measureText(s).width + 8);
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - w / 2, y - sz / 2 - 3, w, sz + 6, (sz + 6) / 2); ctx.fill(); ctx.strokeStyle = 'rgba(60,35,10,0.9)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(s, x, y + sz / 2 - 1); }
// biểu tượng trạng thái tròn nhỏ có thời gian
export function chip(ctx, x, y, glyph, col, sub, tip) {
  ctx.fillStyle = 'rgba(14,9,6,0.85)'; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
  txt(ctx, glyph, x, y + 5, 14, col, { align: 'center', bold: true }); if (sub) txt(ctx, sub, x, y + 26, 10, '#fff', { align: 'center', bold: true, stroke: 3 });
}
