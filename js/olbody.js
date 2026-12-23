// SƠ ĐỒ KINH MẠCH (bảng Kỹ Năng bản Online): người nửa đen nửa trắng trên vòng thái cực,
// các huyệt đạo là ô chiêu (tròn) và tâm pháp (thoi). Lớp tĩnh vẽ một lần; khí chạy theo kinh mạch mỗi khung.
import { FONT } from './ui.js?v=063180';

export const BODY_W = 600, BODY_H = 640;
const CX = 300, RC = 340, RR = 292;   // tâm vòng thái cực trong khung
// toạ độ huyệt trong khung (x tính từ trục giữa người)
export const SK_NODES = [[-36, 572, 'Dũng Tuyền'], [36, 572, 'Dũng Tuyền'], [-184, 392, 'Lao Cung'], [184, 392, 'Lao Cung'], [0, 340, 'Đan Điền'], [0, 252, 'Đản Trung'], [0, 112, 'Ấn Đường'], [0, 40, 'Bách Hội']];
export const PAS_NODES = [[0, 180, 'Thiên Đột'], [-132, 286, 'Khúc Trì'], [132, 286, 'Khúc Trì']];
// đường kinh: mỗi đường đi từ đan điền ra một huyệt
const M = {
  up: [[0, 340], [0, 290], [0, 252], [0, 215], [0, 180], [0, 145], [0, 112], [0, 76], [0, 40]],
  armL: [[0, 340], [-6, 290], [-30, 222], [-78, 196], [-112, 236], [-132, 286], [-156, 336], [-184, 392]],
  legL: [[0, 340], [-22, 378], [-34, 430], [-42, 488], [-34, 530], [-36, 572]],
};
M.armR = M.armL.map(([x, y]) => [-x, y]); M.legR = M.legL.map(([x, y]) => [-x, y]);
const to = (path, y) => path.slice(0, path.findIndex(p => p[1] === y) + 1);
export const SK_PATH = [M.legL, M.legR, M.armL, M.armR, to(M.up, 340), to(M.up, 252), to(M.up, 112), M.up];
export const PAS_PATH = [to(M.up, 180), to(M.armL, 286), to(M.armR, 286)];

// nửa phải thân người (x ≥ 0): điểm thường [x, y] hoặc cong [cx, cy, x, y]
const HALF = [[16, 128], [17, 148], [58, 158, 74, 164], [96, 170, 102, 198], [110, 226, 126, 244], [146, 270, 148, 290], [162, 320, 170, 340], [180, 364, 184, 374], [200, 386, 204, 414], [204, 424, 196, 424], [190, 424, 188, 406], [182, 396],
  [178, 420], [176, 428, 168, 424], [160, 414, 160, 396], [156, 374], [146, 356, 136, 330], [120, 300, 114, 286], [100, 258, 92, 244], [84, 228, 74, 222], [62, 256, 58, 290], [56, 312, 60, 330], [72, 356, 74, 382], [78, 420, 68, 466], [60, 488, 60, 498],
  [66, 520, 56, 546], [46, 570, 46, 584], [48, 600, 66, 606], [80, 610, 76, 618], [60, 624, 30, 620], [20, 616, 24, 598], [22, 580], [20, 552, 16, 520], [18, 496, 18, 488], [12, 446, 6, 418], [2, 400, 0, 398]];
function bodyPath() {
  const P = new Path2D(); P.moveTo(CX + HALF[0][0], HALF[0][1]);
  for (let i = 1; i < HALF.length; i++) { const s = HALF[i]; if (s.length === 2) P.lineTo(CX + s[0], s[1]); else P.quadraticCurveTo(CX + s[0], s[1], CX + s[2], s[3]); }
  // đối xứng qua trục: đi ngược lại phía trái
  for (let i = HALF.length - 1; i >= 1; i--) { const s = HALF[i], prev = HALF[i - 1], px = prev.length === 2 ? prev[0] : prev[2], py = prev.length === 2 ? prev[1] : prev[3];
    if (s.length === 2) P.lineTo(CX - px, py); else P.quadraticCurveTo(CX - s[0], s[1], CX - px, py); }
  P.closePath(); return P;
}
function headPath() { const P = new Path2D(); P.ellipse(CX, 88, 40, 50, 0, 0, Math.PI * 2); P.ellipse(CX, 40, 15, 13, 0, 0, Math.PI * 2); return P; }

const INK = '#0f0c13', IVORY = '#ece5d4';
function half(g, side, fn) { g.save(); g.beginPath(); g.rect(side < 0 ? -10 : CX, -10, CX + 10, BODY_H + 20); g.clip(); fn(); g.restore(); }
let BASE = null;
function base() {
  if (BASE) return BASE;
  const c = document.createElement('canvas'); c.width = BODY_W; c.height = BODY_H; const g = c.getContext('2d'); if (!g) return null;
  // vòng thái cực: nửa trái sáng, nửa phải tối (ngược màu với thân người để nổi khối)
  g.save(); g.beginPath(); g.arc(CX, RC, RR, 0, Math.PI * 2); g.clip();
  g.fillStyle = '#d8cfbb'; g.fillRect(CX - RR, RC - RR, RR, RR * 2); g.fillStyle = '#17121f'; g.fillRect(CX, RC - RR, RR, RR * 2);
  g.fillStyle = '#d8cfbb'; g.beginPath(); g.arc(CX, RC - RR / 2, RR / 2, -Math.PI / 2, Math.PI / 2); g.fill();
  g.fillStyle = '#17121f'; g.beginPath(); g.arc(CX, RC + RR / 2, RR / 2, Math.PI / 2, -Math.PI / 2); g.fill();
  const vg = g.createRadialGradient(CX, RC, RR * 0.3, CX, RC, RR); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.42)'); g.fillStyle = vg; g.fillRect(CX - RR, RC - RR, RR * 2, RR * 2);
  g.restore();
  g.strokeStyle = '#c9a45c'; g.lineWidth = 3; g.beginPath(); g.arc(CX, RC, RR, 0, Math.PI * 2); g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(CX, RC, RR - 8, 0, Math.PI * 2); g.stroke();
  // bát quái quanh vành
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; g.save(); g.translate(CX + Math.cos(a) * (RR - 22), RC + Math.sin(a) * (RR - 22)); g.rotate(a + Math.PI / 2);
    g.fillStyle = 'rgba(201,164,92,0.8)'; for (let j = 0; j < 3; j++) { if ((i >> j) & 1) g.fillRect(-14, -8 + j * 7, 28, 4); else { g.fillRect(-14, -8 + j * 7, 12, 4); g.fillRect(2, -8 + j * 7, 12, 4); } } g.restore(); }
  // thân người: nửa đen viền sáng, nửa trắng viền tối
  const B = bodyPath(), H = headPath();
  for (const [side, fill, line, shade] of [[-1, INK, '#f4ecd8', 'rgba(255,240,210,0.13)'], [1, IVORY, '#1c1622', 'rgba(40,20,50,0.2)']]) half(g, side, () => {
    g.save(); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 16; g.fillStyle = fill; g.fill(B); g.fill(H); g.restore();
    g.save(); g.clip(B); const sg = g.createLinearGradient(CX - 150, 0, CX + 150, 0); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(0.3, shade); sg.addColorStop(0.5, 'rgba(0,0,0,0)'); sg.addColorStop(0.7, shade); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(0, 0, BODY_W, BODY_H); g.restore();
    g.strokeStyle = line; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(B); g.stroke(H);
  });
  // đường kinh mạch + huyệt phụ
  const curve = pts => { g.beginPath(); g.moveTo(CX + pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(CX + pts[i][0], pts[i][1], CX + (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const e = pts[pts.length - 1]; g.lineTo(CX + e[0], e[1]); g.stroke(); };
  for (const [side, col] of [[-1, 'rgba(244,236,216,0.62)'], [1, 'rgba(30,20,40,0.6)']]) half(g, side, () => {
    g.strokeStyle = col; g.lineWidth = 1.6; g.setLineDash([]); for (const p of Object.values(M)) curve(p);
    g.setLineDash([2, 5]); g.lineWidth = 1; for (const [a, b] of [[[0, 215], [-70, 232]], [[0, 215], [70, 232]], [[0, 290], [-52, 318]], [[0, 290], [52, 318]]]) curve([a, [(a[0] + b[0]) / 2, a[1]], b]); g.setLineDash([]);
    g.fillStyle = col; for (const p of Object.values(M)) for (let i = 1; i < p.length - 1; i++) { g.beginPath(); g.arc(CX + p[i][0], p[i][1], 2.6, 0, 7); g.fill(); }
  });
  g.strokeStyle = 'rgba(217,181,106,0.85)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(CX, 28); g.lineTo(CX, 398); g.stroke();
  BASE = c; return c;
}
// vẽ thân + khí vận chạy từ đan điền tới các huyệt đã luyện
export function drawBody(ctx, x, y, flows, now) {
  const b = base(); if (b) ctx.drawImage(b, x, y);
  ctx.save(); ctx.globalCompositeOperation = 'source-over';
  flows.forEach(([path, col], k) => {
    if (path.length < 2) { // đan điền là nguồn khí: nhịp đập toả ra tại chỗ
      const [ax, ay] = path[0], u = (now * 0.8) % 1; ctx.strokeStyle = `rgba(${col.join(',')},${0.9 * (1 - u)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + CX + ax, y + ay, 28 + u * 16, 0, Math.PI * 2); ctx.stroke(); return; }
    const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const tot = L[L.length - 1] || 1;
    for (let j = 0; j < 3; j++) { const d = ((now * 90 + j * tot / 3 + k * 47) % tot); let i = 1; while (i < L.length - 1 && L[i] < d) i++;
      const u = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1), px = x + CX + path[i - 1][0] + (path[i][0] - path[i - 1][0]) * u, py = y + path[i - 1][1] + (path[i][1] - path[i - 1][1]) * u;
      const g = ctx.createRadialGradient(px, py, 0, px, py, 9); g.addColorStop(0, `rgba(255,250,220,0.95)`); g.addColorStop(0.35, `rgba(${col.join(',')},0.85)`); g.addColorStop(1, `rgba(${col.join(',')},0)`);
      ctx.fillStyle = g; ctx.fillRect(px - 9, py - 9, 18, 18); } });
  ctx.restore();
}
function shape(ctx, x, y, r, dia) { ctx.beginPath(); if (dia) { const R = r * 1.18; ctx.moveTo(x, y - R); ctx.lineTo(x + R, y); ctx.lineTo(x, y + R); ctx.lineTo(x - R, y); ctx.closePath(); } else ctx.arc(x, y, r, 0, Math.PI * 2); }
// một ô huyệt: nền ngược màu nửa người đứng, viền vàng khi đã luyện, sáng nhấp nháy khi học/nâng được
export function bodyNode(ctx, x, y, r, o) {
  const { side, lv, max, can, locked, need, sel, dia, label, icon, now, col } = o, learned = lv > 0;
  ctx.save();
  if (can) { const p = 0.5 + 0.5 * Math.sin(now * 5); ctx.shadowColor = '#7dff8a'; ctx.shadowBlur = 10 + 10 * p; ctx.strokeStyle = `rgba(125,255,138,${0.55 + 0.45 * p})`; ctx.lineWidth = 3; shape(ctx, x, y, r + 4, dia); ctx.stroke(); ctx.shadowBlur = 0; }
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; shape(ctx, x + 2, y + 3, r + 2, dia); ctx.fill();
  shape(ctx, x, y, r, dia); ctx.fillStyle = side < 0 ? IVORY : INK; ctx.fill();
  if (side === 0) { ctx.save(); shape(ctx, x, y, r, dia); ctx.clip(); ctx.fillStyle = IVORY; ctx.fillRect(x - r * 1.3, y - r * 1.3, r * 1.3, r * 2.6); ctx.restore(); }
  ctx.save(); shape(ctx, x, y, r - 4, dia); ctx.clip(); if (icon) icon(r - 4); ctx.restore();
  const rim = ctx.createLinearGradient(x, y - r, x, y + r); if (learned) { rim.addColorStop(0, '#fff0b8'); rim.addColorStop(0.5, '#c8902f'); rim.addColorStop(1, '#6a4210'); } else { rim.addColorStop(0, '#9a938a'); rim.addColorStop(1, '#4a4540'); }
  ctx.strokeStyle = rim; ctx.lineWidth = 3.5; shape(ctx, x, y, r, dia); ctx.stroke();
  // viền ngoài màu đối lập với nửa người đang đứng (huyệt giữa trục thì chia đôi)
  ctx.lineWidth = 1.6;
  if (side !== 0 || dia) { ctx.strokeStyle = side < 0 ? IVORY : side > 0 ? INK : '#c9a45c'; shape(ctx, x, y, r + 3, dia); ctx.stroke(); }
  else { ctx.strokeStyle = IVORY; ctx.beginPath(); ctx.arc(x, y, r + 3, Math.PI / 2, Math.PI * 1.5); ctx.stroke(); ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(x, y, r + 3, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
  if (sel) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.setLineDash([9, 6]); ctx.lineDashOffset = -now * 24; shape(ctx, x, y, r + 9, dia); ctx.stroke(); ctx.setLineDash([]); ctx.shadowColor = `rgb(${col.join(',')})`; ctx.shadowBlur = 14; ctx.strokeStyle = `rgba(${col.join(',')},0.9)`; ctx.lineWidth = 2; shape(ctx, x, y, r + 3, dia); ctx.stroke(); ctx.shadowBlur = 0; }
  // nhãn cấp dưới ô
  const tag = learned ? `${lv}/${max}` : locked ? `Cấp ${need}` : 'Học';
  ctx.font = `bold 11px ${FONT}`; ctx.textAlign = 'center'; const tw = ctx.measureText(tag).width + 10, ty = y + r + (dia ? 8 : 3);
  ctx.fillStyle = learned ? '#3a2606' : 'rgba(10,8,8,0.9)'; ctx.beginPath(); ctx.roundRect(x - tw / 2, ty - 8, tw, 16, 8); ctx.fill(); ctx.strokeStyle = learned ? '#e8c26a' : 'rgba(150,140,130,0.8)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = learned ? '#ffe7a8' : locked ? '#ff9a8a' : '#c9ffcf'; ctx.fillText(tag, x, ty + 4);
  if (locked && !learned) { ctx.fillStyle = 'rgba(8,6,6,0.55)'; shape(ctx, x, y, r - 4, dia); ctx.fill(); ctx.font = `${Math.round(r * 0.75)}px ${FONT}`; ctx.fillText('🔒', x, y + r * 0.25); }
  // tên huyệt
  if (label) { const [s, dx, dy, al] = label; ctx.font = `italic 12px ${FONT}`; ctx.textAlign = al; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(12,8,6,0.85)'; ctx.strokeText(s, x + dx, y + dy); ctx.fillStyle = '#ffd98a'; ctx.fillText(s, x + dx, y + dy); }
  ctx.restore();
}
