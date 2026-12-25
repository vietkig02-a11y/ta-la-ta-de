// CHỈ ĐƯỜNG NHIỆM VỤ: vẽ lối đi phát sáng theo ĐƯỜNG ĐI THẬT (A* trên lưới vật cản: vòng qua nhà, cầu, sông…) từ nhân vật tới mục tiêu.
// Chỉ hiển thị cho người chơi tự đi — không tự di chuyển nhân vật. Mục tiêu ở bản đồ khác: chỉ tới cổng kế tiếp.
import { W, H } from './core.js?v=192797';
import { findPath } from './olnav.js?v=192797';
import { FONT } from './ui.js?v=192797';

const C = { sid: null, tx: 0, ty: 0, px: 0, py: 0, at: 0, path: null, len: 0 };
function pathOf(game, t) {
  const p = game.player, sc = game.scene, now = performance.now();
  const moved = Math.hypot(p.x - C.px, p.y - C.py), tmoved = Math.hypot(t.x - C.tx, t.y - C.ty);
  if (C.sid !== sc.id || tmoved > 40 || (moved > 36 && now - C.at > 250) || now - C.at > 2500) {
    let P = null; try { P = findPath(sc, p.x, p.y, t.x, t.y); } catch (e) { P = null; }
    C.sid = sc.id; C.tx = t.x; C.ty = t.y; C.px = p.x; C.py = p.y; C.at = now; C.path = P;
    C.len = P ? P.reduce((s, q, i) => i ? s + Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0, 0) : Math.hypot(t.x - p.x, t.y - p.y);
  }
  // điểm đầu luôn bám theo nhân vật
  const P = C.path ? [[p.x, p.y], ...C.path.slice(1)] : [[p.x, p.y], [t.x, t.y]];
  return P;
}
export function guideReset() { C.sid = null; C.path = null; }
// t: { x, y, label, col? } toạ độ thế giới
export function drawPathGuide(ctx, game, t) {
  const p = game.player, sc = game.scene; if (!t || !p || !sc) return;
  const P = pathOf(game, t), col = t.col || [255, 214, 110], now = performance.now() / 1000;
  const S = P.map(q => sc.toScreen(q[0], q[1] - 6));
  const dist = Math.hypot(t.x - p.x, t.y - p.y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // dải mờ làm nền đường đi
  if (dist > 70) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(${col.join(',')},0.10)`; ctx.lineWidth = 12; ctx.beginPath(); S.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
  // chuỗi dấu sáng chạy dọc đường đi (hướng về mục tiêu)
  const step = 30, off = (now * 70) % step; let acc = 0, drawn = 0;
  for (let i = 1; i < S.length && drawn < 160; i++) {
    const [x0, y0] = S[i - 1], [x1, y1] = S[i], L = Math.hypot(x1 - x0, y1 - y0); if (L < 0.5) continue; const ux = (x1 - x0) / L, uy = (y1 - y0) / L, ang = Math.atan2(uy, ux);
    for (let d = (step - ((acc - off) % step + step) % step); d < L; d += step) {
      const x = x0 + ux * d, y = y0 + uy * d, tot = acc + d; if (tot < 36) continue;
      if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
      const fade = Math.min(1, (tot - 36) / 90) * (0.55 + 0.45 * Math.sin(now * 5 - tot * 0.04) ** 2);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = `rgba(${col.join(',')},${0.62 * fade})`;
      ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, -5); ctx.lineTo(-2, 0); ctx.lineTo(-5, 5); ctx.closePath(); ctx.fill(); ctx.restore(); drawn++;
    }
    acc += L;
  }
  ctx.restore();
  // vòng sáng tại mục tiêu
  const [tx, ty] = sc.toScreen(t.x, t.y), onS = tx > 20 && tx < W - 20 && ty > 20 && ty < H - 20;
  if (onS) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 26 + Math.sin(now * 4) * 4;
    for (let k = 0; k < 2; k++) { ctx.strokeStyle = `rgba(${col.join(',')},${0.55 - k * 0.25})`; ctx.lineWidth = 3 - k; ctx.beginPath(); ctx.ellipse(tx, ty, r + k * 12, (r + k * 12) * 0.42, 0, 0, 7); ctx.stroke(); }
    const b = Math.sin(now * 5) * 5; ctx.fillStyle = `rgba(${col.join(',')},0.95)`; ctx.beginPath(); ctx.moveTo(tx, ty - 34 + b); ctx.lineTo(tx - 9, ty - 50 + b); ctx.lineTo(tx + 9, ty - 50 + b); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // mục tiêu ngoài màn hình: mũi tên ở mép theo hướng đoạn đường đầu tiên ra khỏi màn hình
  let ax = tx, ay = ty; for (const [x, y] of S) if (x < 30 || x > W - 30 || y < 30 || y > H - 30) { ax = x; ay = y; break; }
  const [px, py] = sc.toScreen(p.x, p.y - 10), dx = (onS ? tx : ax) - px, dy = (onS ? ty : ay) - py;
  // bản Online: mũi tên và nhãn nằm trong khoảng trống giữa màn, không chui xuống dưới bảng máu, bản đồ nhỏ, nút chiêu
  const OL = !!(game.state && game.state.online), bx0 = OL ? 372 : 44, bx1 = OL ? 985 : W - 44, by0 = OL ? 104 : 70, by1 = OL ? 600 : H - 150;
  const ex = onS ? tx : Math.max(bx0, Math.min(bx1, ax)), ey = onS ? ty - 70 : Math.max(by0, Math.min(by1, ay));
  if (!onS) { ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.atan2(dy, dx)); ctx.fillStyle = `rgba(${col.join(',')},0.95)`; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -12); ctx.lineTo(-4, 0); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  if (dist < 60) return;
  ctx.save(); ctx.font = `bold 13px ${FONT}`; ctx.textAlign = 'center';
  const lab = `${t.label || 'Mục tiêu'} · ${Math.max(1, Math.round(C.len / 50))} bước`, w = ctx.measureText(lab).width + 16;
  const ly = ey + (onS ? -6 : ey > H / 2 ? -26 : 30), r1 = OL && !onS ? (ly > 400 ? 925 : 1022) : W - 6, r0 = OL && !onS && ly < 270 ? 362 : 6;
  const lx = Math.max(w / 2 + r0, Math.min(r1 - w / 2, ex));
  ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.beginPath(); ctx.roundRect(lx - w / 2, ly - 14, w, 20, 6); ctx.fill(); ctx.fillStyle = '#ffe7a8'; ctx.fillText(lab, lx, ly + 1); ctx.restore();
}
