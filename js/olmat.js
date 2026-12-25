// ============================================================
// ĐÔI TRỌNG ĐỒNG TRÊN TRỜI (bản Online) — dùng cho cảnh độ kiếp và Tâm Kính Hư Không
//  Tranh Gemini tách lớp: dt_mat_* (hai hốc mắt, lòng trắng để trống) · dt_dong_* (ô 0: tròng mắt trọn vẹn, xoay chậm; ô 1: lõi có hai con ngươi, luôn giữ thẳng)
//  Con ngươi liếc thật: đảo sang trái, sang phải rồi nhìn thẳng vào người chơi; tới khóe mắt thì tròng dẹt lại theo độ cong của nhãn cầu, mí mắt khép mở riêng.
// ============================================================
import { gfx } from './core.js?v=216824';
import { skImg } from './olskfx.js?v=216824';

const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = k => k * k * (3 - 2 * k);
// viền lòng mắt trái theo khổ tranh 1600 × 420 (mắt phải đối xứng: 1600 − x)
const PL = { p: [[232, 240], [300, 165], [350, 130], [400, 110], [450, 98], [500, 95], [550, 100], [600, 115], [650, 140], [690, 170], [720, 198], [738, 213], [700, 245], [650, 275], [600, 298], [550, 312], [500, 320], [450, 322], [400, 316], [350, 303], [300, 285], [262, 262]],
  m: [[262, 212], [300, 165], [350, 131], [400, 113], [450, 106], [500, 106], [550, 113], [600, 129], [650, 156], [690, 188], [700, 212], [688, 242], [650, 272], [600, 295], [550, 310], [500, 317], [450, 318], [400, 312], [350, 295], [300, 262]] };
const CX = { p: 487, m: 484 }, CY = { p: 208, m: 212 }, R0 = { p: 126, m: 122 }, LID = { p: ['#6b5836', '#2a2230'], m: ['#3a1016', '#160810'] };
// nhịp liếc: [ngang, dọc, giữ mấy giây]; 'a' = nhìn vào người chơi. Bắt đầu: ngơ ra → trái → phải → khóa vào người chơi
const LOOK = [[0, 0, 0.7], [-1, 0.05, 1.5], [1, 0.05, 1.6], ['a', 0, 2.4], [-0.62, -0.35, 0.8], [0.7, -0.2, 0.9], ['a', 0, 2.1], [1, 0.1, 1.2], [-1, 0.1, 1.3], ['a', 0, 2.8]], MV = 0.24;
const LEN = LOOK.reduce((a, q) => a + q[2], 0);
export function eyeLook(t, aim = [0, 0.6]) {
  let u = ((t % LEN) + LEN) % LEN, i = 0; while (u >= LOOK[i][2]) { u -= LOOK[i][2]; i++; }
  const g = q => q[0] === 'a' ? [clamp(aim[0], -1, 1), clamp(aim[1], -1, 1)] : [q[0], q[1]], b = g(LOOK[i]), a = g(LOOK[(i + LOOK.length - 1) % LOOK.length]), k = t < LOOK[0][2] ? 1 : u >= MV ? 1 : 1 - (1 - u / MV) ** 3, d = u > MV ? Math.sin(t * 5.3) * 0.012 : 0;   // đang giữ thì con ngươi vẫn rung rất nhẹ
  return [a[0] + (b[0] - a[0]) * k + d, a[1] + (b[1] - a[1]) * k];
}
const blinkOf = t => { const b = (t + 1.1) % 6.4, c = (t + 1.1) % 12.8; let v = b < 0.28 ? Math.sin(b / 0.28 * Math.PI) : 0; if (c > 0.42 && c < 0.64) v = Math.max(v, Math.sin((c - 0.42) / 0.22 * Math.PI) * 0.8); return v; };
export const eyePre = br => { const k = br === 'm' ? 'm' : 'p', a = skImg('dt_mat_' + k), b = skImg('dt_dong_' + k); return !!(a && b); };
export const EYE_ART = br => { const k = br === 'm' ? 'm' : 'p'; return ['dt_mat_' + k, 'dt_dong_' + k]; };

// o: x, y (tâm giữa hai mắt) · w (bề ngang cả đôi) · br · t (giây, từ lúc mở mắt) · open 0…1 · a (độ rõ) · aim [ngang, dọc] −1…1 · flash · dark (quầng tối phía sau)
export function drawEyes(ctx, o) {
  const m = o.br === 'm' ? 'm' : 'p', im = skImg('dt_mat_' + m), dg = skImg('dt_dong_' + m), a = o.a ?? 1, op = clamp(o.open ?? 1, 0, 1); if (!im || a <= 0.01 || op <= 0.01) return;
  const s = o.w / 1600, t = o.t, bl = o.noBlink ? 0 : blinkOf(t), lid = Math.max(0, ease(op) * (1 - 0.96 * bl)), [lx, ly] = eyeLook(t, o.aim), pu = 0.5 + 0.5 * Math.sin(t * 2.1), fl = Math.min(1, o.flash || 0), hc = m === 'm' ? '255,56,40' : '255,214,120';
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.imageSmoothingQuality = 'high';
  if (o.dark !== 0) { ctx.save(); ctx.scale(900, 300); const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1); g.addColorStop(0, m === 'm' ? 'rgba(20,0,12,0.62)' : 'rgba(12,14,36,0.52)'); g.addColorStop(1, 'rgba(8,6,20,0)'); ctx.globalAlpha = a * Math.min(1, op * 1.4) * (o.dark ?? 1); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); }
  ctx.translate(-800, -210);
  const P = PL[m], cy = CY[m], line = cy + 26, k = im.width / 1600, sy = v => line + (v - line) * lid;   // mí khép về đường thấp hơn giữa mắt một chút
  // quầng sáng sau mắt
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const e of [0, 1]) { const x = e ? 1600 - CX[m] : CX[m], g = ctx.createRadialGradient(x, cy, 30, x, cy, 330); g.addColorStop(0, `rgba(${hc},${(0.2 + 0.12 * pu + 0.4 * fl) * a * op})`); g.addColorStop(1, `rgba(${hc},0)`); ctx.fillStyle = g; ctx.fillRect(x - 330, cy - 330, 660, 660); } ctx.restore();
  // cả hốc mắt thu lại theo độ mở lúc mới xuất hiện (từ một khe sáng)
  const wake = 0.25 + 0.75 * ease(Math.min(1, op * 1.25)); ctx.globalAlpha = a; ctx.drawImage(im, 0, 0, im.width, im.height, 0, cy - 208 * wake, 1600, 420 * wake);
  for (const e of [0, 1]) {
    const X = v => e ? 1600 - v : v, path = f => { ctx.beginPath(); P.forEach(([x, y], i) => { const yy = f(y); i ? ctx.lineTo(X(x), yy) : ctx.moveTo(X(x), yy); }); ctx.closePath(); };
    // mí mắt: phủ kín lòng mắt, rồi chỉ chừa khe đang mở
    if (lid < 0.985) { path(v => cy + (v - cy) * wake); const g = ctx.createLinearGradient(0, 95, 0, 320); g.addColorStop(0, LID[m][0]); g.addColorStop(1, LID[m][1]); ctx.fillStyle = g; ctx.fill(); }
    if (lid < 0.03) { ctx.strokeStyle = `rgba(${hc},0.9)`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X(P[0][0] + 24), line - 4); ctx.quadraticCurveTo(X(490), line + 14, X(715), line - 6); ctx.stroke(); continue; }
    ctx.save(); path(sy); ctx.clip(); if (lid < 0.985) ctx.drawImage(im, 0, 0, im.width, im.height, 0, 0, 1600, 420);
    if (dg) { const q = clamp(lx, -1.05, 1.05), nose = (e ? -q : q) > 0 ? 88 : 116, x = X(CX[m]) + q * nose, y = cy + 4 + ly * 20, R = R0[m] * (1 + 0.012 * Math.sin(t * 1.3)), c = dg.height, squ = 1 - 0.24 * q * q, rot = -0.06 * q;
      ctx.save(); ctx.translate(x, y); { const g = ctx.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 1.5); g.addColorStop(0, m === 'm' ? 'rgba(20,0,6,0.6)' : 'rgba(50,60,90,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(-R * 1.5, -R * 1.5, R * 3, R * 3); }
      ctx.rotate(rot); ctx.scale(squ, 1); ctx.save(); ctx.rotate(t * 0.22 * (e ? -1 : 1)); ctx.drawImage(dg, 0, 0, c, c, -R, -R, R * 2, R * 2); ctx.restore(); const r2 = R * (1 + 0.045 * Math.sin(t * 2.6) - 0.05 * fl); ctx.drawImage(dg, c, 0, c, c, -r2, -r2, r2 * 2, r2 * 2);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (0.1 + 0.14 * pu + 0.5 * fl); ctx.drawImage(dg, c, 0, c, c, -r2, -r2, r2 * 2, r2 * 2); ctx.globalAlpha = 1; ctx.restore();
      // đốm phản quang và bóng mí trên phủ lên nhãn cầu
      ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(X(CX[m]) + q * nose * 0.8 - 34, cy - 44, 15, 10, -0.5, 0, TAU); ctx.fill(); }
    { const y0 = sy(95), g = ctx.createLinearGradient(0, y0, 0, y0 + 92); g.addColorStop(0, m === 'm' ? 'rgba(12,0,4,0.78)' : 'rgba(26,24,46,0.7)'); g.addColorStop(1, 'rgba(10,8,20,0)'); ctx.fillStyle = g; ctx.fillRect(X(485) - 270, y0 - 4, 540, 100); }
    ctx.restore();
    if (lid < 0.985) { ctx.strokeStyle = `rgba(${hc},0.75)`; ctx.lineWidth = 4; path(sy); ctx.stroke(); }
  }
  if (fl > 0.02 && !gfx.low) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * fl * 0.35; ctx.drawImage(im, 0, 0, im.width, im.height, 0, 0, 1600, 420); }
  ctx.restore();
}
