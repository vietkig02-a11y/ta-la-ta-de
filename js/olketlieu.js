// ============================================================
// CHIÊU CỦA BOSS (bản Online) — tranh Gemini
//  · Vòng báo trước: olb_vong (trận đồ nhìn từ trên) · nổ đất: b_dia · lưỡi xé gió: b_tuyen
//  · CHIÊU KẾT LIỄU: kl_b (người) · kl_q (thú) · kl_f (loài bay) · kl_w (Yêu Đế). Vòng rất rộng đặt đúng chỗ người chơi đang đứng, đếm ngược 3,2 giây;
//    còn đứng trong vòng khi hết giờ là gục ngay, máu nhiều tới đâu, né đòn hay giáp dày cũng không đỡ được. Tự đánh không tự né: phải tự tay chạy ra.
// ============================================================
import { W, H, bus, gfx } from './core.js?v=251760';
import { addText, addFx, fx } from './combat.js?v=251760';
import { txt } from './olui.js?v=251760';
import { art } from './olart.js?v=251760';
import { skImg } from './olskfx.js?v=251760';
import { showFx } from './olshow.js?v=251760';

export const KL_T = 3.2;
const NAME = { b: 'Huyết Kiếm Đoạn Hồn', q: 'Cuồng Long Thôn Thiên', f: 'Cửu Thiên Phong Lôi', w: 'Huyết Nguyệt Diệt Thế' };
const inZone = (u, m) => Math.hypot(u.x - m.x, (u.y - m.y) * 1.6) < m.r;
export const klPreload = kind => { skImg('kl_' + kind); skImg('b_dia'); skImg('b_tuyen'); art('olb_vong'); };
// tạo vòng kết liễu tại chỗ người chơi; trả về mốc để nơi gọi đưa vào danh sách vòng của mình
export function klMark(e, p, kind, r) {
  klPreload(kind); bus.emit('sfx', 'boss'); addText(e.x, e.y - 214, `TUYỆT SÁT · ${NAME[kind]}`, '#ff5a4a', 25); e._klHold = performance.now() + KL_T * 1000; e._olAk = null;
  return { kl: 1, kind, x: p.x, y: p.y, r, T: KL_T, t: 0, e, col: '255,46,40', k: 1 };
}
// gọi mỗi khung cho vòng kết liễu: tranh bắt đầu rơi trước lúc nổ nửa giây; m.e gục thì chiêu tan
export function klTick(m) { if (m.e.dead) { m.t = m.T + 1; m.done = true; return; } if (!m.fx && m.t > m.T - 0.52) { m.fx = 1; const w = m.r * 2.5; showFx({ im: 'kl_' + m.kind, cols: 3, rows: 3, x: m.x, y: m.y, w, ay: 0.72, dur: 1.55, at: [0, 0.18, 0.36, 0.52, 0.66, 0.82, 0.98, 1.16, 1.36] }); } }
export function klBlast(game, m) {
  const p = game.player; fx.shake = Math.max(fx.shake, 16); bus.emit('sfx', 'crash'); setTimeout(() => bus.emit('sfx', 'thunder'), 120); addFx('shock', m.x, m.y, { life: 0.7, R: m.r * 1.1, col: [255, 80, 60], world: true });
  if (p && !p.dead && !p.hidden && inZone(p, m) && !(p.invuln > 0.7)) { addText(p.x, p.y - 190, 'BỊ KẾT LIỄU', '#ff4a3a', 28); p.hurt(Math.ceil(p.maxHp * 1.5), m.e, { projectile: true, stagger: 0.3, kl: 1 }); if (p.dead) { p._by = m.e; p._klN = NAME[m.kind]; } } else if (p && !p.dead) addText(p.x, p.y - 170, 'Thoát tuyệt sát!', '#9fffb0', 20);
  for (const u of game.allies || []) if (u && !u.dead && inZone(u, m) && !(u.invuln > 0)) u.hurt(Math.round(u.maxHp * 0.65), m.e, { stagger: 0.3 });
}
// ---------- vẽ vòng báo trước trên mặt đất ----------
export function drawMark(g, m, col) {
  if (m.t < 0) return;   // còn chờ tới lượt
  const k = Math.min(1, m.t / m.T), c = m.col || col, t = performance.now() / 1000, im = art('olb_vong'); g.save(); g.translate(m.x, m.y);
  if (m.line) {   // dải xé gió: nền sẫm dần, mũi nhọn chạy dọc dải
    g.rotate(m.a); const G1 = g.createLinearGradient(0, -m.w / 2, 0, m.w / 2); G1.addColorStop(0, `rgba(${c},0.5)`); G1.addColorStop(0.2, `rgba(${c},0.12)`); G1.addColorStop(0.8, `rgba(${c},0.12)`); G1.addColorStop(1, `rgba(${c},0.5)`); g.fillStyle = G1; g.fillRect(-620, -m.w / 2, 1240, m.w); g.fillStyle = `rgba(${c},0.36)`; g.fillRect(-620, -m.w / 2 * k, 1240, m.w * k);
    g.strokeStyle = `rgba(${c},0.95)`; g.lineWidth = 2.5; g.strokeRect(-620, -m.w / 2, 1240, m.w); g.strokeStyle = `rgba(255,225,205,${0.35 + 0.45 * k})`; g.lineWidth = 5; g.lineJoin = 'round'; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = s * (((i * 72 + t * 260) % 620)), h = m.w * 0.26; g.beginPath(); g.moveTo(x - s * h, -h); g.lineTo(x, 0); g.lineTo(x - s * h, h); g.stroke(); } g.restore(); return; }
  g.scale(1, 0.625);
  if (m.inner) {   // vành khăn: chỗ an toàn ở giữa
    const ring = (a, b) => { g.beginPath(); g.arc(0, 0, a, 0, 7); g.arc(0, 0, b, 7, 0, true); }; g.fillStyle = `rgba(${c},0.17)`; ring(m.r, m.inner); g.fill('evenodd'); g.fillStyle = `rgba(${c},0.3)`; ring(m.inner + (m.r - m.inner) * k, m.inner); g.fill('evenodd'); g.fillStyle = 'rgba(150,255,190,0.12)'; g.beginPath(); g.arc(0, 0, m.inner, 0, 7); g.fill();
    if (im) { g.save(); ring(m.r, m.inner); g.clip('evenodd'); g.rotate(-t * 0.7); g.globalAlpha = Math.min(1, m.t * 5) * (0.7 + 0.25 * k); const s = m.r * 2.04; g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); }
    g.strokeStyle = `rgba(${c},0.95)`; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, m.r, 0, 7); g.stroke(); g.strokeStyle = 'rgba(150,255,190,0.95)'; g.setLineDash([14, 9]); g.beginPath(); g.arc(0, 0, m.inner, 0, 7); g.stroke(); g.setLineDash([]); g.restore(); return; }
  const pu = m.kl ? 0.5 + 0.5 * Math.sin(t * (7 + 11 * k)) : 0;
  if (m.kl) { const R = g.createRadialGradient(0, 0, m.r * 0.2, 0, 0, m.r); R.addColorStop(0, 'rgba(60,0,4,0.62)'); R.addColorStop(0.8, `rgba(150,6,10,${0.34 + 0.16 * pu})`); R.addColorStop(1, `rgba(255,40,30,${0.5 + 0.2 * pu})`); g.fillStyle = R; } else g.fillStyle = `rgba(${c},0.15)`; g.beginPath(); g.arc(0, 0, m.r, 0, 7); g.fill();
  g.fillStyle = m.kl ? `rgba(255,60,40,${0.2 + 0.12 * pu})` : `rgba(${c},0.32)`; g.beginPath(); g.arc(0, 0, m.r * k, 0, 7); g.fill();
  if (im) { g.save(); g.rotate(t * (m.kl ? 0.5 : 0.9) * (m.kl ? 1 : -1)); g.globalAlpha = Math.min(1, m.t * 5) * (m.kl ? 0.82 + 0.18 * pu : 0.72 + 0.2 * k); const s = m.r * 2.04; g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); }
  g.strokeStyle = m.kl ? `rgba(255,${90 + 130 * pu | 0},70,1)` : `rgba(${c},0.95)`; g.lineWidth = m.kl ? 6 : 3; g.beginPath(); g.arc(0, 0, m.r, 0, 7); g.stroke(); g.restore();
}
// ---------- lúc vòng thường nổ ----------
export function boomMark(m) {
  if (m.line) { const dx = Math.cos(m.a), dy = Math.sin(m.a), N = gfx.touch || gfx.low ? 2 : 3; for (let i = -N; i <= N; i++) { const s = i * (gfx.touch || gfx.low ? 215 : 160); showFx({ im: 'b_tuyen', x: m.x + dx * s, y: m.y + dy * s, w: m.w * 2.2, ay: 0.8, dur: 0.85, delay: Math.abs(i) * 0.045 }); } return; }
  showFx({ im: 'b_dia', x: m.x, y: m.y, w: m.r * 2.25, ay: 0.8, dur: 1.05 });
}
// ---------- cảnh báo trên màn hình ----------
export function klHud(ctx, game) {
  const S = [...(((game._olb || {}).marks) || []), ...(((game._inst || {}).marks) || [])].find(m => m.kl && !m.done); if (!S) return; const p = game.player, inn = p && !p.dead && inZone(p, S), t = performance.now() / 1000, left = Math.max(0, S.T - S.t), b = 0.5 + 0.5 * Math.sin(t * 14);
  ctx.save(); if (inn) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(220,10,0,${0.34 + 0.22 * b})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const y = 256, g = ctx.createLinearGradient(W / 2 - 360, 0, W / 2 + 360, 0), c = inn ? '120,4,0' : '10,50,14'; g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(${c},0.86)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(W / 2 - 360, y - 32, 720, 72);
  txt(ctx, inn ? 'CHẠY RA KHỎI VÒNG ĐỎ!' : 'Đã ra ngoài vòng · đừng quay lại', W / 2, y, inn ? 28 + 2 * b : 22, inn ? '#ffe2d0' : '#b9ffbf', { align: 'center', bold: true, stroke: 5 }); txt(ctx, `${NAME[S.kind]} · ${left.toFixed(1).replace('.', ',')} giây`, W / 2, y + 26, 16, inn ? '#ffb09a' : '#d8f2d0', { align: 'center', bold: true, stroke: 3 }); ctx.restore();
}
