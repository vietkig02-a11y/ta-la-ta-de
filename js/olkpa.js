// ============================================================
// ẢNH HIỆU ỨNG CHO CẢNH ĐỘT PHÁ (Gemini vẽ, thay các nét tự vẽ bằng code)
//  dt_cot : cột sáng 4 khung (256×1024, chân cột ở y = 900) · dt_dai : 4 dải ngang 1024×256: nhát chém · nhát chém ba vệt · (bỏ) · dải linh khí
//  dt_rach: mép trời rách, 3 đoạn 1349×230 nối liền nhau, viền sáng quanh y = 118 (phía trên là ngoài trời, phía dưới là ánh sáng tràn vào trong)
//  dt_manh: 16 vật bay (mũi hướng phải): 0–2 băng · 3 sao · 4–5 quân cờ · 6–8 lửa phượng · 9–11 hoa đào · 12 phù chú · 13 quyền ấn · 14 ma diện · 15 kim cang chử
//  Tờ trắng thì nhuộm theo màu của từng phái.
// ============================================================
import { gfx } from './core.js?v=130104';
import { skImg } from './olskfx.js?v=130104';

export const KPA_ART = ['dt_cot', 'dt_dai', 'dt_manh', 'dt_rach'];
const TN = new Map();
export const kpaRelease = () => TN.clear();
function tint(k, col) { const im = skImg(k); if (!im || !im.width) return null; const key = k + col.join(); let c = TN.get(key); if (c) return c; c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); if (!g) return im; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${col.join(',')})`; g.fillRect(0, 0, c.width, c.height); TN.set(key, c); if (TN.size > 9) TN.delete(TN.keys().next().value); return c; }

// cột sáng từ chân (x0, y0) tới (x1, y1), w: bề rộng quầng. solid: nổi được cả trên nền giấy sáng
export function beamArt(ctx, x0, y0, x1, y1, w, col, a, t, solid) {
  const im = skImg('dt_cot'), tc = im && tint('dt_cot', col); if (!tc || a <= 0.01 || w < 2) return !!im; const L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return true;
  const fr = t * 9, f = Math.floor(fr) % 4, sc = im.height / 1024, put = (src, k, al, base) => { const need = L / k, sh = Math.min(896, need), dh = L, ow = 256 * k; ctx.globalAlpha = al; ctx.drawImage(src, f * 256 * sc, (900 - sh) * sc, 256 * sc, sh * sc, -ow / 2, -dh, ow, dh); if (base) ctx.drawImage(src, f * 256 * sc, 899 * sc, 256 * sc, 80 * sc, -ow / 2, -1, ow, 80 * k); };
  ctx.save(); ctx.imageSmoothingQuality = 'medium'; ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2); const k = w / 118; if (!solid) ctx.globalCompositeOperation = 'lighter';
  put(tc, k * 1.35, a * (solid ? 0.95 : 0.8), 1); if (solid) put(tc, k * 1.12, a * 0.8, 1); put(im, k * 0.92, a * (solid ? 1 : 0.85), 1); ctx.restore(); return true;
}
// dải ngang vẽ dọc theo đoạn (x0,y0) → (x1,y1): row 0–3, th: nửa bề dày phần sáng
function bandOn(ctx, src, row, x0, y0, x1, y1, h, al, u0 = 0, u1 = 1024) { const l = Math.hypot(x1 - x0, y1 - y0); if (l < 2) return; ctx.save(); ctx.globalAlpha = al; ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); ctx.drawImage(src, u0, row * 256, u1 - u0, 256, 0, -h / 2, l, h); ctx.restore(); }
export function slashArt(ctx, x0, y0, x1, y1, th, col, a, row = 0) {
  const im = skImg('dt_dai'), tc = im && tint('dt_dai', col); if (!tc || a <= 0.01) return !!im; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingQuality = 'medium'; const h = Math.max(24, th * (row ? 7.6 : 9)); bandOn(ctx, tc, row, x0, y0, x1, y1, h * 1.25, Math.min(1, a * 0.9)); bandOn(ctx, im, row, x0, y0, x1, y1, h * 0.78, Math.min(1, a * 0.9)); ctx.restore(); return true;
}
// ---------- MÉP TRỜI RÁCH: tranh vết nứt chạy dọc theo đường, đường cắt của lỗ rách uốn đúng theo viền sáng trong tranh ----------
const RW = 1349, RH = 230, RY = 118, RS = 12, RIM = [[0,2,4,4,5,6,7,7,9,10,11,12,13,14,20,28,32,38,44,46,38,31,23,19,18,21,24,28,30,34,38,42,43,39,35,32,28,23,21,18,16,13,9,8,7,6,4,3,2,0,-2,-3,-5,-7,-10,-13,-14,-16,-13,-11,-7,-5,-4,-4,-2,-1,0,2,2,-2,-10,-17,-25,-32,-34,-34,-35,-32,-28,-16,-8,2,21,39,34,19,4,-10,-9,-10,-9,-8,-7,-6,-6,-5,-8,-10,-13,-15,-15,-15,-15,-15,-16,-16,-17,-19,-20,-18,-12,-7,-1],[0,5,5,13,19,15,11,7,3,-1,10,49,48,47,49,50,51,76,85,74,61,50,39,28,30,38,43,44,46,43,37,31,27,33,39,44,42,39,36,33,30,29,30,31,33,34,36,38,39,40,41,42,43,42,44,46,45,41,36,31,25,20,17,22,31,34,32,29,27,24,22,19,14,7,-1,-8,-14,-14,-15,-14,-14,-1,0,3,7,10,14,17,21,24,28,31,36,40,45,48,43,36,28,21,13,11,13,15,17,19,19,15,13,10,7,4,1],[0,2,4,6,7,7,7,8,7,7,7,7,8,13,18,20,20,19,18,17,17,17,15,10,8,5,2,-1,-2,7,8,7,5,4,3,3,3,-4,-12,-20,-29,-29,-27,-27,-20,-12,-6,3,8,8,8,9,10,10,11,11,10,8,8,6,5,3,1,-1,-4,-6,-10,-26,-28,-23,-11,3,15,23,-7,-9,-4,0,5,9,14,19,22,22,22,22,21,20,19,18,17,12,8,3,-2,-7,-9,-4,0,4,8,10,11,12,13,14,13,12,10,8,6,4,2]];
const rimAt = u => { u = ((u % (RW * 3)) + RW * 3) % (RW * 3); const r = Math.floor(u / RW), x = (u - r * RW) / RS, i = Math.floor(x), A = RIM[r], a = A[Math.min(A.length - 1, i)], b = A[Math.min(A.length - 1, i + 1)]; return a + (b - a) * (x - i); };
// làm mượt đường gấp khúc (Catmull–Rom), mỗi bước chừng step điểm ảnh
export function smoothLine(P, step = 26, closed = false) {
  const n = P.length, G = i => closed ? P[((i % (n - 1)) + n - 1) % (n - 1)] : P[Math.max(0, Math.min(n - 1, i))], O = []; for (let i = 0; i + 1 < n; i++) { const a = G(i - 1), b = P[i], c = P[i + 1], d = G(i + 2), m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let q = 0; q < m; q++) { const u = q / m, f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); O.push([f(0), f(1)]); } } O.push(P[n - 1]); return O;
}
// thêm vào path đường viền thật (đã lệch theo tranh); out: phía ngoài trời nằm bên trái (+1) hay bên phải (−1) hướng đi; k: tỉ lệ tranh; u0: bắt đầu từ chỗ nào trong tranh
export function tornLine(path, pts, out, k, u0, start) {
  let u = u0, first = start; for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], l = Math.hypot(x1 - x0, y1 - y0); if (l < 0.5) continue; const nx = -(y1 - y0) / l * out, ny = (x1 - x0) / l * out, n = Math.max(1, Math.ceil(l / 9));
    for (let q = 0; q < n; q++) { const g = q / n, v = rimAt(u + l * g / k) * k, X = x0 + (x1 - x0) * g + nx * v, Y = y0 + (y1 - y0) * g + ny * v; if (first) { path.moveTo(X, Y); first = false; } else path.lineTo(X, Y); } u += l / k; }
}
export function edgeArt(ctx, pts, k, col, a, out = 1, u0 = 0) {
  const im = skImg('dt_rach'), tc = im && tint('dt_rach', col); if (!tc || a <= 0.01) return !!im; const sc = im.width / RW; let u = u0; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingQuality = 'medium';
  for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], l = Math.hypot(x1 - x0, y1 - y0); if (l < 0.5) continue; let s = 0; while (s < l - 0.1) { const m = ((u % (RW * 3)) + RW * 3) % (RW * 3), r = Math.floor(m / RW), tu = m - r * RW, d = Math.min(l - s, Math.max(0.5, (RW - tu) * k)), g = s / l, w = Math.min(RW - tu, Math.max(1, (d + 1.2) / k));
      ctx.save(); ctx.translate(x0 + (x1 - x0) * g, y0 + (y1 - y0) * g); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); if (out < 0) ctx.scale(1, -1); for (const [src, al] of [[tc, 0.9], [im, 0.62]]) { ctx.globalAlpha = a * al; ctx.drawImage(src, tu * sc, r * RH * sc + 1, w * sc, (RH - 2) * sc, -0.6, -RY * k, d + 1.2, RH * k); } ctx.restore(); s += d; u += d / k; } }
  ctx.restore(); return true;
}
// ánh sáng từ mép rách tràn vào trong: vẽ ở khung nhỏ 1/4 bằng nhiều lớp mỏng rồi phóng lên cho mịn, không thấy vân
let GLC = null; const GLW = [[230, 0.05], [186, 0.05], [148, 0.055], [114, 0.06], [84, 0.07], [58, 0.08], [36, 0.1]];
export function innerGlow(ctx, path, k, col, a) {
  if (a <= 0.01) return; if (!GLC) { GLC = document.createElement('canvas'); GLC.width = 320; GLC.height = 180; } const g = GLC.getContext('2d'); if (!g) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 320, 180); g.setTransform(0.25, 0, 0, 0.25, 0, 0); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
  for (const [w, al] of GLW) { g.lineWidth = w * k; g.strokeStyle = `rgba(${w < 70 ? '255,255,255' : col.join(',')},${al * 1.15})`; g.stroke(path); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(GLC, 0, 0, 1280, 720); ctx.restore();
}
// dải linh khí nối hai điểm
export const ribbonArt = (ctx, x0, y0, x1, y1, th, col, a, t = 0) => { const im = skImg('dt_dai'), tc = im && tint('dt_dai', col); if (!tc || a <= 0.01) return !!im; const l = Math.hypot(x1 - x0, y1 - y0), n = Math.min(1024, l * 2.2), o = (t * 160) % (1024 - n + 1), h = th * 9; ctx.save(); ctx.globalCompositeOperation = 'lighter'; bandOn(ctx, tc, 3, x0, y0, x1, y1, h * 1.25, a, o, o + n); bandOn(ctx, im, 3, x0, y0, x1, y1, h, a * 0.85, o, o + n); ctx.restore(); return true; };
// mảnh bay của từng phái: fin → các ô
export const SET = { long: [0, 1, 2, 0], co: [3, 4, 5, 3], phuong: [6, 7, 8, 6], tuthan: [9, 10, 11, 9], quyen: [13, 12, 15, 13], quyenm: [14, 12, 14, 13] };
export function shardArt(ctx, c, s, ang, dye) {   // vẽ tại gốc tọa độ, mũi hướng theo ang
  const im = dye ? dyeOf(dye) : skImg('dt_manh'); if (!im || !im.width) return false; const q = im.width / 4; if (ang) ctx.rotate(ang); if (Math.cos(ang || 0) < 0 && c > 11) ctx.scale(1, -1); ctx.drawImage(im, (c % 4) * q, (c >> 2) * q, q, q, -s * 0.62, -s / 2, s, s); return true;
}
// ngôi sao: cắt riêng khỏi đuôi sáng, mép mờ tròn dần nên không còn cạnh vuông
function starCv() { let c = TN.get('sao'); if (c) return c; const im = skImg('dt_manh'); if (!im || !im.width) return null; const q = im.width / 4, n = 160; c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); if (!g) return null; g.imageSmoothingQuality = 'high'; g.drawImage(im, 3 * q + q * 0.42, q * 0.25, q * 0.51, q * 0.51, 0, 0, n, n); g.globalCompositeOperation = 'destination-in'; const m = g.createRadialGradient(n / 2, n / 2, n * 0.2, n / 2, n / 2, n * 0.5); m.addColorStop(0, '#fff'); m.addColorStop(0.62, 'rgba(255,255,255,0.72)'); m.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = m; g.fillRect(0, 0, n, n); TN.set('sao', c); return c; }
export function starArt(ctx, x, y, s, a, rot = 0) { const c = starCv(); if (!c) return false; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(c, -s * 0.54, -s * 0.54, s * 1.08, s * 1.08); ctx.restore(); return true; }
// nhuộm tờ mảnh sang màu ma đạo (giữ sáng tối)
function dyeOf(col) { const im = skImg('dt_manh'); if (!im || !im.width) return null; const key = 'dye' + col.join(); let c = TN.get(key); if (c) return c; c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); if (!g) return im; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = `rgb(${col.join(',')})`; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); TN.set(key, c); return c; }
export const lowN = n => gfx.low ? Math.round(n * 0.5) : n;

// ---------- ĐẦU RỒNG (kd_yaw): 4×2 góc nhìn cùng nét, cùng màu với thân; bờm trùm lên chỗ nối nên đầu và thân liền một khối ----------
// 0 nghiêng · 1, 2 quay dần về người xem · 3 chính diện · 4, 5 quay dần ra sau · 6 sau gáy · 7 nghiêng, ngậm miệng
// [điểm nối cổ x, y (phần ô), góc trục cổ (độ), góc xoay tối đa]
const HV = [[0.19, 0.55, -13, 20], [0.2, 0.535, -10, 16], [0.22, 0.53, -8, 9], [0.476, 0.56, 0, 0], [0.27, 0.64, -42, 18], [0.34, 0.74, -66, 12], [0.485, 0.62, 0, 0]], HO = [6, 5, 4, 0, 1, 2, 3];
// (sx, sy): đầu mút thân · fx, fz: hướng đi (ngang, về phía người xem) · th: góc đường đi trên màn hình khi đã lật cho đầu quay sang phải · rad: bán kính cổ (điểm ảnh)
export function dragonHeadArt(ctx, im, sx, sy, fx, fz, th, rad, a, bob = 0) {
  if (!im || !im.width || a <= 0.01) return; const cw = im.width / 4, ch = im.height / 2, sg = fx < 0 ? -1 : 1, q = Math.max(0, Math.min(5.999, (Math.atan2(fz, Math.abs(fx)) * 57.2958 + 90) / 30)), i0 = Math.floor(q), fr = q - i0, mix = Math.max(0, Math.min(1, (fr - 0.41) / 0.18)), z = 2 * rad / (0.3 * cw) * 1.14;
  const one = (v, al) => { if (al <= 0.01) return; const [ax, ay, ang, lim] = HV[v], L = lim / 57.2958, r = Math.max(-L, Math.min(L, th - ang / 57.2958)); ctx.save(); ctx.globalAlpha = al; ctx.imageSmoothingQuality = 'high'; ctx.translate(sx, sy); ctx.scale(sg, 1); ctx.rotate(r + bob * (lim ? 1 : 0.4)); ctx.drawImage(im, (v % 4) * cw, (v >> 2) * ch, cw, ch, -ax * cw * z, -ay * ch * z, cw * z, ch * z); ctx.restore(); };
  one(HO[i0], a * (mix < 0.5 ? 1 : 1 - (mix - 0.5) * 2)); one(HO[i0 + 1], a * (mix > 0.5 ? 1 : mix * 2));
}
