// Bản Online · LINH VẬT BAY QUANH NGƯỜI (như loạt tiểu kiếm của Ngụy Khi Sương), mỗi nhân vật mỗi nhánh một loại, và hàm vẽ dáng đứng dùng chung cho các bảng.
// Tờ olu_orb.webp: 4 khung × 8 hàng ô 160: kim long · hỏa phượng · hồ điệp đào hoa · băng hoa · tinh thần · ma long · huyết điệp · tử nguyệt luân (đầu quay trái)
import { KIN } from './hk.js?v=685508';
import { gfx } from './core.js?v=685508';
import { art } from './olart.js?v=685508';
import { atlases } from './entities.js?v=685508';
import { idlePose } from './sprites.js?v=685508';

// r: hàng ảnh · n: số con · w: cỡ (px ở tỉ lệ 1) · R: bán kính · v: tốc độ vòng · f: nhuộm màu · spin: tự xoay thay vì quay đầu theo hướng bay
const K = {
  tadiem: { p: { r: 0, n: 2, w: 42, R: 47, v: 1.5, c: [255, 205, 95] }, m: { r: 5, n: 2, w: 42, R: 47, v: -1.5, c: [170, 95, 255] } },
  duchongnhan: { p: { r: 1, n: 2, w: 40, R: 48, v: 1.6, c: [255, 140, 60] }, m: { r: 1, n: 2, w: 40, R: 48, v: -1.6, c: [190, 90, 255], f: 'hue-rotate(255deg) saturate(1.25)' } },
  tantamtu: { p: { r: 2, n: 4, w: 25, R: 45, v: 1.1, c: [255, 165, 205], flit: 1 }, m: { r: 6, n: 4, w: 25, R: 45, v: 1.1, c: [230, 45, 75], flit: 1 } },
  tadaouan: { p: { r: 3, n: 5, w: 23, R: 46, v: 0.9, c: [170, 230, 255], spin: 1 }, m: { r: 3, n: 5, w: 23, R: 46, v: -0.9, c: [90, 130, 220], spin: 1, f: 'hue-rotate(28deg) brightness(0.72) saturate(1.5)' } },
  covandao: { p: { r: 4, n: 4, w: 27, R: 47, v: 1, c: [200, 200, 255], spin: 0.6 }, m: { r: 7, n: 4, w: 27, R: 47, v: -1.4, c: [170, 90, 255], spin: 3 } },
};
const TINT = new Map();
function sheet(k) { const im = art('olu_orb'); if (!im || !k.f) return im; let c = TINT.get(k); if (!c) { c = document.createElement('canvas'); c.width = im.width; c.height = 160; const g = c.getContext('2d'); g.filter = k.f; g.drawImage(im, 0, k.r * 160, im.width, 160, 0, 0, im.width, 160); TINT.set(k, c); } return c; }
KIN.__olOrbit = (ctx, cls, br, x, y, sc, front, o) => {
  const k = K[cls] && K[cls][br === 'm' ? 'm' : 'p']; if (!k || (o && o.noQuanh)) return; const im = sheet(k); if (!im) return; const t = performance.now() / 1000, S = sc / 0.85 * 0.92, row = k.f ? 0 : k.r * 160, n = gfx.low ? Math.min(2, k.n) : k.n;
  for (let i = 0; i < n; i++) {
    const a = t * k.v + i / n * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a); if ((sn > 0) !== !!front) continue; const wob = k.flit ? Math.sin(t * 2.3 + i * 1.9) * 10 : Math.sin(t * 1.9 + i * 2.1) * 5, px = x + cs * k.R * S * (1 + (k.flit ? 0.14 * Math.sin(t * 1.3 + i) : 0)), py = y - 58 * S + sn * 15 * S + wob * S, z = k.w * S * (1 + sn * 0.16);
    // vệt sáng kéo theo sau
    if (!gfx.low) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let j = 1; j <= 6; j++) { const b = a - Math.sign(k.v) * j * 0.13, qx = x + Math.cos(b) * k.R * S, qy = y - 58 * S + Math.sin(b) * 15 * S + wob * S; ctx.fillStyle = `rgba(${k.c.join(',')},${0.34 * (1 - j / 7)})`; ctx.beginPath(); ctx.arc(qx, qy, z * 0.17 * (1 - j / 8), 0, 7); ctx.fill(); } ctx.restore(); }
    const f = Math.floor(t * 9 + i * 1.7) % 4, right = -sn * k.v > 0; ctx.save(); ctx.translate(px, py); if (k.spin) ctx.rotate(t * k.spin * 1.6 + i); else { if (right) ctx.scale(-1, 1); ctx.rotate((k.flit ? Math.sin(t * 3 + i) * 0.25 : Math.sin(t * 1.9 + i * 2.1) * 0.12)); } ctx.globalAlpha = 0.72 + 0.28 * (sn + 1) / 2; ctx.drawImage(im, f * 160, row, 160, 160, -z / 2, -z / 2, z, z); ctx.restore();
  }
};
// dáng đứng nghỉ của nhân vật theo đúng trang phục đang mặc (bảng tọa kỵ, danh hiệu…)
const WALK = { tadiem: 'tadiem', duchongnhan: 'duchongnhan', tantamtu: 'tantamtu', tadaouan: 'nv_tadaouan', nguykhisuong: 'nv_nguykhisuong', covandao: 'covandao' }, U = {};
KIN.__olFigure = (ctx, o, x, y, dir, sc) => { const lk = KIN.__olLook ? KIN.__olLook(o) : null, A = lk || atlases[WALK[o.cls]] || atlases.tadiem; if (!A) return; if (A.need) A.need(); if (A.m.anims.idle) { const q = idlePose(A, U, dir); A.draw(ctx, q[0], dir, q[1], x, y, sc); } else A.draw(ctx, 'walk', dir, 0, x, y, sc); };
