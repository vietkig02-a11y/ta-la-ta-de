// ============================================================
// RỒNG CỦA CẢNH ĐỘT PHÁ (bản Online): cửa vào chung cho hai cách vẽ
//  · máy có WebGL: nắn thẳng bức tranh theo xương sống ở từng khung hình (olrongve.js), chuyển động liền mạch
//  · để đồ họa thấp hoặc máy không có WebGL: chạy khung dựng sẵn từ chính hai con rồng ấy (chỉ giữ tờ cỡ nhỏ m16_)
//      kr_v / kr_vm : rồng vàng / ma long cuốn quanh cột sáng, 8 × 8 = 64 khung · kr_b / kr_bm : rồng vàng / ma long đang bay, 6 × 8 = 48 khung
//  · coilDragon : vẽ hai lượt, lượt sau cột rồi lượt trước cột → cột sáng xuyên giữa các vòng thân
//  · orbitDragon(s): bay vòng ra trước rồi khuất ra sau, một con hay nhiều con nối đuôi nhau
// ============================================================
import { gfx } from './core.js?v=685508';
import { skImg } from './olskfx.js?v=685508';
import { rongVeDung, cuonCot, bayVong, rongVeBo } from './olrongve.js?v=685508';

export const RONG_V = { p: 'kr_v', m: 'kr_vm' }, RONG_B = { p: 'kr_b', m: 'kr_bm' };
const TAU = Math.PI * 2;
// T: lúc bắt đầu của từng khung trong một vòng (0..1) · d: số giây một vòng · ax: trục cột nằm ở đâu theo bề ngang · back: các khúc nằm sau cột (phần của khung)
const EV = n => Array.from({ length: n }, (_, i) => i / n);
const S = {
  kr_v: { c: 8, r: 8, d: 5.6, ax: 0.538, T: EV(64), back: [[[0.738, 0.319], [0.689, 0.378], [0.627, 0.412], [0.564, 0.432], [0.63, 0.452], [0.636, 0.479], [0.709, 0.479], [0.761, 0.471], [0.79, 0.491], [0.808, 0.482], [0.808, 0.316], [0.761, 0.309]], [[0.457, 0.706], [0.424, 0.708], [0.404, 0.732], [0.43, 0.754], [0.493, 0.75], [0.49, 0.793], [0.514, 0.808], [0.545, 0.789], [0.591, 0.823], [0.633, 0.81], [0.654, 0.786], [0.648, 0.761], [0.591, 0.748], [0.538, 0.726], [0.575, 0.715], [0.709, 0.735], [0.787, 0.757], [0.808, 0.77], [0.808, 0.632], [0.787, 0.63], [0.768, 0.641], [0.709, 0.656]], [[0.276, 0.332], [0.282, 0.323], [0.304, 0.335], [0.314, 0.334], [0.318, 0.327], [0.312, 0.32], [0.358, 0.335], [0.366, 0.33], [0.356, 0.32], [0.409, 0.336], [0.417, 0.333], [0.416, 0.326], [0.47, 0.332], [0.478, 0.325], [0.469, 0.316], [0.505, 0.323], [0.518, 0.322], [0.525, 0.316], [0.516, 0.306], [0.52, 0.292], [0.472, 0.269], [0.367, 0.253], [0.315, 0.234], [0.268, 0.232], [0.268, 0.329]]] },
  kr_vm: { c: 8, r: 8, d: 5.6, ax: 0.504, T: EV(64), back: [[[0.43, 0.381], [0.44, 0.413], [0.515, 0.429], [0.518, 0.471], [0.665, 0.471], [0.703, 0.448], [0.707, 0.417], [0.774, 0.439], [0.774, 0.325], [0.714, 0.349], [0.658, 0.363], [0.568, 0.377]], [[0.374, 0.633], [0.416, 0.64], [0.36, 0.661], [0.366, 0.684], [0.451, 0.691], [0.461, 0.737], [0.56, 0.751], [0.627, 0.735], [0.616, 0.682], [0.489, 0.661], [0.549, 0.643], [0.686, 0.662], [0.774, 0.683], [0.774, 0.568], [0.532, 0.607], [0.391, 0.623], [0.374, 0.627]], [[0.525, 0.989], [0.525, 0.862], [0.234, 0.862], [0.234, 0.989]], [[0.236, 0.276], [0.245, 0.269], [0.241, 0.26], [0.286, 0.279], [0.301, 0.276], [0.311, 0.269], [0.305, 0.261], [0.352, 0.276], [0.373, 0.273], [0.368, 0.269], [0.416, 0.276], [0.433, 0.273], [0.437, 0.268], [0.433, 0.259], [0.444, 0.254], [0.44, 0.241], [0.363, 0.227], [0.321, 0.214], [0.264, 0.206], [0.234, 0.207]]] },
  kr_b: { c: 6, r: 8, d: 3.3, T: EV(48) }, kr_bm: { c: 6, r: 8, d: 3.3, T: EV(48) },
};
// khung đang hiện và khung kế, k: đã sang khung kế bao nhiêu
function frame(M, t) { const u = ((t / M.d) % 1 + 1) % 1, T = M.T, n = T.length; let i = 0; while (i < n - 1 && T[i + 1] <= u) i++; const b = i + 1 < n ? T[i + 1] : 1, k = (u - T[i]) / Math.max(1e-4, b - T[i]); return [i, (i + 1) % n, k * k * (3 - 2 * k)]; }

// ---------- nhuộm màu theo phái · bản tối cho phía xa ----------
const DY = new Map();
export const rongRelease = () => { DY.clear(); rongVeBo(); };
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
  if (rongVeDung(ctx)) return cuonCot(ctx, br, o, front, a);
  const key = RONG_V[br] || RONG_V.p, M = S[key], im = dyed(key, o.dye); if (!im || a <= 0.01) return false; const fw = im.width / M.c, fh = im.height / M.r, ky = o.keo || 1, h = o.h * ky, w = o.h * fw / fh, x = o.x - w * M.ax, y = o.y + o.h / 2 - h, [i, j, k] = frame(M, o.t);
  ctx.save(); if (o.san != null) { ctx.beginPath(); ctx.rect(x - 60, -900, w + 120, o.san + 900); ctx.clip(); } ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = a;
  if (front) ctx.drawImage(luotTruoc(M, im, fw, fh, i, j, k), x, y, w, h); else { const put = f => ctx.drawImage(im, (f % M.c) * fw, Math.floor(f / M.c) * fh, fw, fh, x, y, w, h); put(i); if (!gfx.low && k > 0.02) { ctx.globalAlpha = a * k; put(j); } } ctx.restore(); return true;
}
// lượt trước cột: các khúc phía sau tan dần khi đi vào lòng cột sáng (hết hẳn ở giữa cột), không để lại vết cắt
let KH = null;
function luotTruoc(M, im, fw, fh, i, j, k) {
  const c = KH || (KH = document.createElement('canvas')), w = Math.round(fw), h = Math.round(fh); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h);
  const put = f => g.drawImage(im, (f % M.c) * fw, Math.floor(f / M.c) * fh, fw, fh, 0, 0, w, h); put(i); if (!gfx.low && k > 0.02) { g.globalAlpha = k; put(j); g.globalAlpha = 1; }
  const G = g.createLinearGradient((M.ax - 0.26) * w, 0, (M.ax + 0.26) * w, 0); for (const [q, v] of [[0, 0], [0.15, 0.5], [0.29, 1], [0.71, 1], [0.85, 0.5], [1, 0]]) G.addColorStop(q, `rgba(0,0,0,${v})`);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = G; for (const L of M.back) { g.beginPath(); L.forEach(([u, v], n) => n ? g.lineTo(u * w, v * h) : g.moveTo(u * w, v * h)); g.closePath(); g.fill(); } return c;
}

// rồng từ trận pháp dưới chân trồi lên, vươn quá một chút rồi ổn định · u: 0…1 · sy: mặt đất
export function coilRise(ctx, br, o, sy, u, front, a = 1) {
  if (u <= 0) return; if (u >= 1) return coilDragon(ctx, br, o, front, a); const v = 1 + 2.1 * (u - 1) ** 3 + 1.1 * (u - 1) ** 2;
  return coilDragon(ctx, br, { ...o, y: o.y + (1 - v) * (o.h + 60), san: sy + 12, keo: 1 + 0.1 * Math.sin(Math.PI * u), song: 1 + 1.1 * (1 - u) }, front, a);
}
// ---------- rồng bay vòng ----------
// góc chúc xuống, vút lên theo đường bay: f(t) là độ cao, v là tốc độ bay ngang (điểm ảnh một giây)
export const pitch = (f, t, v) => Math.max(-1.2, Math.min(1.2, Math.atan2(f(t + 0.02) - f(t), 0.02 * Math.max(60, v))));
// o: x, y (tâm vòng) · R · tilt (độ nghiêng mặt vòng) · th (góc của mũi rồng) · len (chiều dài, điểm ảnh) · t · dye
export function orbitDragon(ctx, br, o, front, a = 1) {
  if (rongVeDung(ctx)) return bayVong(ctx, br, 1, o, front, a);
  const key = RONG_B[br] || RONG_B.p, M = S[key], im0 = dyed(key, o.dye); if (!im0 || a <= 0.01) return false; const R = o.R, da = o.len / R, z1 = Math.sin(o.th), z0 = Math.sin(o.th - da);
  if (front && z1 < 0 && z0 < 0 && da < Math.PI) return true; if (!front && z1 >= 0 && z0 >= 0 && da < Math.PI) return true;
  const im = front || gfx.low ? im0 : dim(key, o.dye, im0), fw = im.width / M.c, fh = im.height / M.r, hh = o.len * fh / fw, n = gfx.low ? 15 : 28, [fa, fb, k] = frame(M, o.t), tl = o.tilt ?? 0.2, sw = fw / n, pc = Math.cos(o.doc || 0), ps = Math.sin(o.doc || 0), B = ctx.getTransform();
  const at = u => { const an = o.th - (0.5 - (u - 0.5) * pc) * da, z = Math.sin(an), p = 1 + 0.13 * z; return [o.x + R * Math.cos(an) * p, o.y + R * tl * z + (u - 0.5) * o.len * ps * p, z, p]; };
  ctx.save(); ctx.imageSmoothingQuality = 'medium'; let A = at(0);
  for (let s = 0; s < n; s++) { const C = at((s + 1) / n), z = (A[2] + C[2]) / 2; if ((z >= 0) === front) { const dx = C[0] - A[0], dy = C[1] - A[1], p = (A[3] + C[3]) / 2, h = hh * p, sg = dx < 0 ? -1 : 1, w = Math.max(Math.abs(dx), 0.9) + 0.7;   // khúc quay cạnh về người xem vẫn còn một nét mảnh, không đứt đoạn
      const m = sg * w / sw, q = dy / sw; ctx.setTransform(B.a * m, B.d * q, 0, B.d * h / fh, B.a * (A[0] - sg * 0.35) + B.e, B.d * (A[1] - h * 0.5) + B.f);
      for (const [f, al] of gfx.low || k < 0.03 ? [[fa, 1]] : [[fa, 1], [fb, k]]) { ctx.globalAlpha = a * al; ctx.drawImage(im, (f % M.c) * fw + s * sw, Math.floor(f / M.c) * fh, sw, fh, 0, 0, sw, fh); } }
    A = C; }
  ctx.setTransform(B); ctx.restore(); return true;
}
// n con nối đuôi nhau quanh cột. o: x, y, R, tilt, th, t, dy (lệch cao thấp), fill (phần vòng mỗi con chiếm), dye
export function orbitDragons(ctx, br, n, o, front, a = 1) { if (rongVeDung(ctx)) return bayVong(ctx, br, n, o, front, a); const L = []; for (let i = 0; i < n; i++) L.push([Math.sin(o.th + i * TAU / n - 0.4), i]); L.sort((p, q) => p[0] - q[0]); for (const [, i] of L) orbitDragon(ctx, br, { ...o, y: o.y + (i % 2 ? 1 : -1) * (o.dy ?? 26), R: o.R * (1 + 0.07 * (i % 2)), th: o.th + i * TAU / n, len: o.R * TAU / n * (o.fill ?? 0.9), t: o.t + i * 0.53 }, front, a); }
