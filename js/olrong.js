// ============================================================
// RỒNG CỦA CẢNH ĐỘT PHÁ (bản Online): máy có WebGL thì vẽ rồng 3D liền khối (olrong3.js); để đồ họa thấp hoặc máy không dựng được 3D thì dùng các khung phim dưới đây (chỉ giữ tờ cỡ nhỏ m16_)
// mỗi con là một bức vẽ trọn vẹn — đầu, thân, bốn chân, đuôi liền nhau — cử động lấy từ phim do Gemini dựng
//  kr_v / kr_vm : rồng vàng / ma long đang cuốn quanh cột sáng, 8×6 = 48 khung, một vòng gồm cả lúc ngẩng đầu gầm
//  kr_b / kr_bm : rồng vàng / ma long đang bay, nhìn nghiêng, mặt hướng phải, 5×8 = 40 khung
//  · coilDragon : vẽ hai lượt, lượt sau cột cả con, lượt trước cột chỉ các khúc nằm phía trước → cột sáng xuyên giữa các vòng thân
//  · orbitDragon: uốn cả bức tranh theo vành trụ, bay vòng ra trước rồi khuất ra sau; bốn con nối đuôi nhau thì gọi bốn lần
// ============================================================
import { gfx } from './core.js?v=373312';
import { skImg } from './olskfx.js?v=373312';
import { rong3ok, vong3, cuon3, rong3Bo } from './olrong3.js?v=373312';

export const RONG_V = { p: 'kr_v', m: 'kr_vm' }, RONG_B = { p: 'kr_b', m: 'kr_bm' };
const TAU = Math.PI * 2;
// T: lúc bắt đầu của từng khung trong một vòng (0..1), khung dày ở đoạn cử động nhanh · d: số giây một vòng · ax: trục cột nằm ở đâu theo bề ngang · back: các khúc nằm sau cột (phần của khung)
const Q = (L, w, h) => L.map(P => P.map(([x, y]) => [x / w, y / h]));
// tờ 48 khung dựng xen giữa 24 mốc cũ: mỗi mốc thêm một khung ở chính giữa
const TT = (L, n) => L.flatMap((a, i) => [a, (a + (L[i + 1] ?? n)) / 2]).map(v => v / n), EV = n => Array.from({ length: n }, (_, i) => i / n);
const S = {
  kr_v: { c: 8, r: 6, d: 4.4, ax: 0.53, T: TT([0, 6.31, 13.18, 19.03, 22.71, 25.88, 28.57, 31.2, 33.87, 36.45, 39.26, 42.63, 47.02, 52.58, 58.41, 63.64, 68.22, 72.39, 76.31, 80.15, 83.89, 87.75, 92.06, 97.28], 104),
    back: Q([[[150, 466], [205, 458], [262, 449], [312, 432], [352, 414], [395, 440], [405, 500], [372, 532], [300, 562], [200, 585], [150, 590]], [[75, 165], [185, 165], [215, 205], [235, 222], [190, 222], [120, 214], [75, 205]], [[285, 285], [300, 225], [395, 235], [400, 300], [340, 300]]], 448, 710) },
  kr_vm: { c: 8, r: 6, d: 5.6, ax: 0.5, T: TT([0, 12.63, 21.51, 29.53, 37.36, 44.11, 48.95, 53.11, 56.87, 60.6, 64.51, 69.36, 75.97, 84.1, 89.73, 94.32, 98.29, 102.07, 105.68, 109.38, 113.39, 117.96, 124.09, 133.92], 144),
    back: Q([[[150, 476], [200, 474], [290, 460], [345, 436], [395, 405], [425, 450], [420, 520], [380, 560], [300, 590], [200, 610], [150, 615]], [[20, 165], [150, 165], [170, 205], [60, 215], [20, 205]], [[210, 292], [300, 268], [345, 262], [350, 330], [335, 352], [215, 352]]], 448, 766) },
  kr_b: { c: 5, r: 8, d: 2, T: EV(40), wv: 0.02 }, kr_bm: { c: 5, r: 8, d: 2.1, T: EV(40), wv: 0.022 },
};
// khung đang hiện và khung kế, k: đã sang khung kế bao nhiêu
function frame(M, t) { const u = ((t / M.d) % 1 + 1) % 1, T = M.T, n = T.length; let i = 0; while (i < n - 1 && T[i + 1] <= u) i++; const b = i + 1 < n ? T[i + 1] : 1, k = (u - T[i]) / Math.max(1e-4, b - T[i]); return [i, (i + 1) % n, k * k * (3 - 2 * k)]; }

// ---------- nhuộm màu theo phái · bản tối cho phía xa ----------
const DY = new Map();
export const rongRelease = () => { DY.clear(); rong3Bo(); };
function cv(im, k) { const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); if (g) { g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); } return [c, g]; }
function dyed(key, col) {
  const im = skImg(key); if (!im || !im.width || !col) return im && im.width ? im : null; const id = key + col.join(); let c = DY.get(id); if (c) return c; let g; [c, g] = cv(im, 1); if (!g) return im;
  const ma = key === 'kr_vm' || key === 'kr_bm'; g.globalCompositeOperation = ma ? 'hue' : 'color'; g.fillStyle = `rgb(${col.join(',')})`; g.fillRect(0, 0, c.width, c.height);   // ma long: chỉ đổi màu lửa và khe nứt, vảy vẫn đen
  if (!ma) { g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.4; g.drawImage(c, 0, 0); g.globalAlpha = 1; } g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, c.width, c.height); DY.set(id, c); return c;
}
function dim(key, col, src) { const id = key + (col ? col.join() : '') + 'dim'; let c = DY.get(id); if (c) return c; let g; [c, g] = cv(src, 0.5); if (!g) return src; g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,10,30,0.46)'; g.fillRect(0, 0, c.width, c.height); DY.set(id, c); return c; }

// ---------- rồng cuốn cột ----------
// o: x (trục cột), y (giữa thân), h (chiều cao), t, dye
export function coilDragon(ctx, br, o, front, a = 1) {
  if (rong3ok(ctx)) return cuon3(ctx, br, o, front, a);
  const key = RONG_V[br] || RONG_V.p, M = S[key], im = dyed(key, o.dye); if (!im || a <= 0.01) return false; const fw = im.width / M.c, fh = im.height / M.r, h = o.h, w = h * fw / fh, x = o.x - w * M.ax, y = o.y - h / 2 + Math.sin(o.t * 1.3) * h * 0.008, [i, j, k] = frame(M, o.t);
  ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = a;
  if (front) { const P = new Path2D(); P.rect(x - 20, y - 20, w + 40, h + 40); for (const L of M.back) { L.forEach(([u, v], n) => n ? P.lineTo(x + u * w, y + v * h) : P.moveTo(x + u * w, y + v * h)); P.closePath(); } ctx.clip(P, 'evenodd'); }
  const put = f => ctx.drawImage(im, (f % M.c) * fw, Math.floor(f / M.c) * fh, fw, fh, x, y, w, h); put(i); if (!gfx.low && k > 0.02) { ctx.globalAlpha = a * k; put(j); } ctx.restore(); return true;
}

// ---------- rồng bay vòng ----------
// o: x, y (tâm vòng) · R · tilt (độ nghiêng mặt vòng) · th (góc của mũi rồng) · len (chiều dài, điểm ảnh) · t · dye
export function orbitDragon(ctx, br, o, front, a = 1) {
  if (rong3ok(ctx)) return vong3(ctx, br, 1, o, front, a);
  const key = RONG_B[br] || RONG_B.p, M = S[key], im0 = dyed(key, o.dye); if (!im0 || a <= 0.01) return false; const R = o.R, da = o.len / R, z1 = Math.sin(o.th), z0 = Math.sin(o.th - da);
  if (front && z1 < 0 && z0 < 0 && da < Math.PI) return true; if (!front && z1 >= 0 && z0 >= 0 && da < Math.PI) return true;
  const im = front || gfx.low ? im0 : dim(key, o.dye, im0), fw = im.width / M.c, fh = im.height / M.r, hh = o.len * fh / fw, n = gfx.low ? 15 : 28, [fa, fb, k] = frame(M, o.t), tl = o.tilt ?? 0.2, sw = fw / n, wv = (M.wv || 0) * o.len, B = ctx.getTransform();
  const at = u => { const an = o.th - (1 - u) * da, z = Math.sin(an), p = 1 + 0.13 * z; return [o.x + R * Math.cos(an) * p, o.y + R * tl * z + Math.sin(u * 7.5 - o.t * 4.2) * wv * (1.25 - u), z, p]; };
  ctx.save(); ctx.imageSmoothingQuality = 'medium'; let A = at(0);
  for (let s = 0; s < n; s++) { const C = at((s + 1) / n), z = (A[2] + C[2]) / 2; if ((z >= 0) === front) { const dx = C[0] - A[0], dy = C[1] - A[1], p = (A[3] + C[3]) / 2, h = hh * p, sg = dx < 0 ? -1 : 1, w = Math.max(Math.abs(dx), 0.9) + 0.7;   // khúc quay cạnh về người xem vẫn còn một nét mảnh, không đứt đoạn
      const m = sg * w / sw, q = dy / sw; ctx.setTransform(B.a * m, B.d * q, 0, B.d * h / fh, B.a * (A[0] - sg * 0.35) + B.e, B.d * (A[1] - h * 0.5) + B.f);
      for (const [f, al] of gfx.low || k < 0.03 ? [[fa, 1]] : [[fa, 1], [fb, k]]) { ctx.globalAlpha = a * al; ctx.drawImage(im, (f % M.c) * fw + s * sw, Math.floor(f / M.c) * fh, sw, fh, 0, 0, sw, fh); } }
    A = C; }
  ctx.setTransform(B); ctx.restore(); return true;
}
// n con nối đuôi nhau quanh cột. o: x, y, R, tilt, th, t, dy (lệch cao thấp), fill (phần vòng mỗi con chiếm), dye
export function orbitDragons(ctx, br, n, o, front, a = 1) { if (rong3ok(ctx)) return vong3(ctx, br, n, o, front, a); const L = []; for (let i = 0; i < n; i++) L.push([Math.sin(o.th + i * TAU / n - 0.4), i]); L.sort((p, q) => p[0] - q[0]); for (const [, i] of L) orbitDragon(ctx, br, { ...o, y: o.y + (i % 2 ? 1 : -1) * (o.dy ?? 26), R: o.R * (1 + 0.07 * (i % 2)), th: o.th + i * TAU / n, len: o.R * TAU / n * (o.fill ?? 0.9), t: o.t + i * 0.53 }, front, a); }
