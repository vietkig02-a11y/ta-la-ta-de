// Bản Online · LINH VẬT BAY QUANH NGƯỜI (như loạt tiểu kiếm của Ngụy Khi Sương), mỗi nhân vật mỗi nhánh một loại, và hàm vẽ dáng đứng dùng chung cho các bảng.
// Tờ olu_orb.webp: 4 khung × 8 hàng ô 160: kim long · hỏa phượng · hồ điệp đào hoa · băng hoa · tinh thần · ma long · huyết điệp · tử nguyệt luân (đầu quay trái)
import { gfx } from './core.js?v=235596';
import { art } from './olart.js?v=235596';
import { atlases } from './entities.js?v=235596';
import { idlePose } from './sprites.js?v=235596';

// r: hàng ảnh · n: số con · w: cỡ (px ở tỉ lệ 1) · R: bán kính · v: tốc độ vòng · f: nhuộm màu · spin: tự xoay thay vì quay đầu theo hướng bay
const K = {
  tadiem: { p: { r: 0, n: 2, w: 42, R: 47, v: 1.5, c: [255, 205, 95] }, m: { r: 5, n: 2, w: 42, R: 47, v: -1.5, c: [170, 95, 255] } },
  duchongnhan: { p: { r: 1, n: 2, w: 40, R: 48, v: 1.6, c: [255, 140, 60] }, m: { r: 1, n: 2, w: 40, R: 48, v: -1.6, c: [190, 90, 255], f: 'hue-rotate(255deg) saturate(1.25)' } },
  tantamtu: { p: { r: 2, n: 4, w: 25, R: 45, v: 1.1, c: [255, 165, 205], flit: 1 }, m: { r: 6, n: 4, w: 25, R: 45, v: 1.1, c: [230, 45, 75], flit: 1 } },
  tadaouan: { p: { r: 3, n: 5, w: 23, R: 46, v: 0.9, c: [170, 230, 255], spin: 1 }, m: { r: 3, n: 5, w: 23, R: 46, v: -0.9, c: [90, 130, 220], spin: 1, f: 'hue-rotate(28deg) brightness(0.72) saturate(1.5)' } },
  nguykhisuong: { p: { kiem: 4, n: 3, h: 64, R: 60, v: 2.1, c: [70, 155, 255] } },   // chính đạo: ba thanh Bạch Dực Kiếm bay đuổi nhau quanh thân (ma đạo giữ huyết kiếm cũ, combat.js)
  covandao: { p: { r: 4, n: 4, w: 27, R: 47, v: 1, c: [200, 200, 255], spin: 0.6 }, m: { r: 7, n: 4, w: 27, R: 47, v: -1.4, c: [170, 90, 255], spin: 3 } },
};
const TINT = new Map();
function sheet(k) { const im = art('olu_orb'); if (!im || !k.f) return im; let c = TINT.get(k); if (!c) { c = document.createElement('canvas'); c.width = im.width; c.height = 160; const g = c.getContext('2d'); g.filter = k.f; g.drawImage(im, 0, k.r * 160, im.width, 160, 0, 0, im.width, 160); TINT.set(k, c); } return c; }
// phi kiếm hoàn thân: mỗi thanh nằm theo hướng bay trên vòng tròn nghiêng, quay sang hai bên thì ngắn lại như nhìn trong không gian, sau đuôi là vệt kiếm khí
const NGH = (i, n) => (i - (n - 1) / 2) * 0.38;   // mỗi thanh một vòng nghiêng khác nhau
let KB = null;   // thanh kiếm dựng sẵn: thân dày hơn, ánh lam, viền phát sáng
function kiemAnh(k) { if (KB) return KB; const im = art('ol_wpn_nguykhisuong'); if (!im) return null; const c = document.createElement('canvas'), W = 150, H = 330; c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const ve = () => g.drawImage(im, k.kiem * 200 + 40, 8, 120, 320, -8, 14, 166, 302); g.shadowColor = 'rgba(40,130,255,0.95)'; g.shadowBlur = 20; ve(); g.shadowBlur = 9; g.shadowColor = 'rgba(120,200,255,0.95)'; ve(); g.shadowBlur = 0; g.shadowColor = 'transparent'; g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(60,150,255,0.5)'); q.addColorStop(0.55, 'rgba(90,175,255,0.36)'); q.addColorStop(1, 'rgba(30,90,220,0.22)'); g.fillStyle = q; g.fillRect(0, 0, W, H); return KB = c; }
function kiemBay(ctx, k, x, y, S, t, front, n) {
  const im = kiemAnh(k); if (!im) return; const R = k.R * S, ry = R * 0.36, cy = y - 54 * S, c = k.c.join(',');
  if (!gfx.low) { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = t * k.v + i / n * Math.PI * 2, dy = Math.sin(t * 1.9 + i * 1.7) * 4 * S; for (let j = 0; j < 7; j++) { const b1 = a - 0.34 - j * 0.15, b0 = b1 - 0.17; if ((Math.sin((b0 + b1) / 2) > 0) !== !!front) continue; const e = 1 - j / 7; for (const [w, col, al] of [[9, c, 0.42], [3, '225,243,255', 0.85]]) { ctx.strokeStyle = `rgba(${col},${al * e})`; ctx.lineWidth = w * S * (0.35 + 0.65 * e); ctx.beginPath(); ctx.ellipse(x, cy + dy, R, ry, NGH(i, n), b0, b1); ctx.stroke(); } } } ctx.restore(); }
  for (let i = 0; i < n; i++) {
    const a = t * k.v + i / n * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a); if ((sn > 0) !== !!front) continue; const f = NGH(i, n), cf = Math.cos(f), sf = Math.sin(f), tx = -sn * R * cf - cs * ry * sf, ty = -sn * R * sf + cs * ry * cf, L = Math.max(0.46, Math.hypot(tx, ty) / R), h = k.h * S * (1 + sn * 0.16), w = h * 150 / 330, px = x + cs * R * cf - sn * ry * sf, py = cy + cs * R * sf + sn * ry * cf + Math.sin(t * 1.9 + i * 1.7) * 4 * S;
    ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(ty, tx) + Math.PI / 2); ctx.scale(1, L); ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = 0.86 + 0.14 * sn; ctx.drawImage(im, -w / 2, -h / 2, w, h); if (!gfx.low) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + 0.12 * Math.sin(t * 5 + i * 2); ctx.drawImage(im, -w / 2, -h / 2, w, h); } ctx.restore();
  }
}
globalThis.__olOrbit = (ctx, cls, br, x, y, sc, front, o) => {
  const k = K[cls] && K[cls][br === 'm' ? 'm' : 'p']; if (!k || (o && o.noQuanh)) return; if (k.kiem != null) return kiemBay(ctx, k, x, y, sc / 0.85 * 0.92, performance.now() / 1000, front, gfx.low ? 2 : k.n); const im = sheet(k); if (!im) return; const t = performance.now() / 1000, S = sc / 0.85 * 0.92, row = k.f ? 0 : k.r * 160, n = gfx.low ? Math.min(2, k.n) : k.n;
  for (let i = 0; i < n; i++) {
    const a = t * k.v + i / n * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a); if ((sn > 0) !== !!front) continue; const wob = k.flit ? Math.sin(t * 2.3 + i * 1.9) * 10 : Math.sin(t * 1.9 + i * 2.1) * 5, px = x + cs * k.R * S * (1 + (k.flit ? 0.14 * Math.sin(t * 1.3 + i) : 0)), py = y - 58 * S + sn * 15 * S + wob * S, z = k.w * S * (1 + sn * 0.16);
    // vệt sáng kéo theo sau
    if (!gfx.low) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let j = 1; j <= 6; j++) { const b = a - Math.sign(k.v) * j * 0.13, qx = x + Math.cos(b) * k.R * S, qy = y - 58 * S + Math.sin(b) * 15 * S + wob * S; ctx.fillStyle = `rgba(${k.c.join(',')},${0.34 * (1 - j / 7)})`; ctx.beginPath(); ctx.arc(qx, qy, z * 0.17 * (1 - j / 8), 0, 7); ctx.fill(); } ctx.restore(); }
    const f = Math.floor(t * 9 + i * 1.7) % 4, right = -sn * k.v > 0; ctx.save(); ctx.translate(px, py); if (k.spin) ctx.rotate(t * k.spin * 1.6 + i); else { if (right) ctx.scale(-1, 1); ctx.rotate((k.flit ? Math.sin(t * 3 + i) * 0.25 : Math.sin(t * 1.9 + i * 2.1) * 0.12)); } ctx.globalAlpha = 0.72 + 0.28 * (sn + 1) / 2; ctx.drawImage(im, f * 160, row, 160, 160, -z / 2, -z / 2, z, z); ctx.restore();
  }
};
// dáng đứng nghỉ của nhân vật theo đúng trang phục đang mặc (bảng tọa kỵ, danh hiệu…)
const WALK = { tadiem: 'tadiem', duchongnhan: 'duchongnhan', tantamtu: 'tantamtu', tadaouan: 'nv_tadaouan', nguykhisuong: 'nv_nguykhisuong', covandao: 'covandao' }, U = {};
globalThis.__olFigure = (ctx, o, x, y, dir, sc) => { const lk = globalThis.__olLook ? globalThis.__olLook(o) : null, A = lk || atlases[WALK[o.cls]] || atlases.tadiem; if (!A) return; if (A.need) A.need(); if (A.m.anims.idle) { const q = idlePose(A, U, dir); A.draw(ctx, q[0], dir, q[1], x, y, sc); } else A.draw(ctx, 'walk', dir, 0, x, y, sc); };
