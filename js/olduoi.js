// Bản Online · ĐUÔI, DẤU CHÂN, LỬA TINH của tọa kỵ mới (dùng trong olthu.js)
//  · Cửu Vĩ Hồ: chín đuôi là chín lớp tranh riêng. Tờ tk_ho.webp có hai dáng đuôi, mỗi dáng một vòng 32 khung sóng lông chạy từ gốc tới chóp;
//    mỗi đuôi một nhịp lệch nhau, đứng yên thì xòe quạt, chạy thì xuôi ra sau, ra đòn thì bung rộng.
//  · Dấu chân và lửa / lông vũ lơ lửng: assets/olu_tkb_<thú>.webp, 4×4 ô: 8 khung dấu chân, 8 khung vật lơ lửng.
import { gfx } from './core.js?v=724349';
import { art } from './olart.js?v=724349';

const RAD = Math.PI / 180, W2 = Math.PI * 2;
// góc từng đuôi trên màn hình (độ: 0 sang phải, 90 lên trên) theo năm hướng vẽ (nhìn thẳng, chéo trước, ngang, chéo sau, sau lưng)
// d: đứng · c: chạy · u: chóp uốn ngược (+1) hay thuận (-1) chiều kim đồng hồ · truoc: vẽ trước người (đuôi ở phía người xem) · tt: thứ tự vẽ · dai: dài ngắn theo góc nhìn
const XOE = [
  { d: [178, 157, 135, 112, 90, 68, 45, 23, 2], c: [153, 137, 121, 105, 90, 75, 59, 43, 27], u: [-1, -1, 1, 1, -1, -1, -1, 1, 1], tt: [4, 1, 7, 3, 5, 0, 8, 2, 6], dai: 1, ngang: 3.2 },
  { d: [143, 123, 104, 85, 67, 49, 31, 12, -8], c: [106, 93, 81, 69, 57, 45, 33, 21, 8], u: [1, 1, 1, -1, -1, -1, 1, 1, 1], tt: [1, 3, 5, 7, 0, 2, 4, 6, 8], dai: 1, ngang: 1.6 },
  { d: [106, 88, 70, 52, 34, 16, -3, -21, -39], c: [68, 56, 44, 32, 20, 8, -4, -15, -27], u: [-1, -1, -1, 1, 1, 1, 1, 1, 1], tt: [1, 3, 5, 7, 0, 2, 4, 6, 8], dai: 1, ngang: 0.6 },
  { d: [94, 73, 52, 31, 10, -12, -33, -55, -77], c: [47, 33, 19, 5, -9, -23, -37, -50, -63], u: [-1, -1, 1, 1, 1, 1, 1, 1, 1], tt: [1, 3, 5, 7, 0, 2, 4, 6, 8], dai: 0.98, ngang: 1.6, truoc: 1 },
  { d: [163, 187, 213, 241, 270, 299, 327, 353, 17], c: [198, 216, 234, 252, 270, 288, 306, 324, 342], u: [-1, -1, -1, -1, 1, 1, 1, 1, 1], tt: [4, 3, 5, 2, 6, 1, 7, 0, 8], dai: 0.92, ngang: 3.2, truoc: 1 } ];
// Ma Diễm Kỳ Lân: một đuôi lửa lớn (tờ tk_lan.webp có một vòng 32 khung), cùng cách vẽ
const LUA = [
  { d: [62], c: [76], u: [1], tt: [0], dai: 1.02, ngang: 0 },
  { d: [42], c: [30], u: [1], tt: [0], dai: 1.18, ngang: 0 },
  { d: [20], c: [4], u: [1], tt: [0], dai: 1.22, ngang: 0 },
  { d: [-16], c: [-24], u: [1], tt: [0], dai: 1.24, ngang: 0, truoc: 1, ly: -5 },
  { d: [261], c: [267], u: [1], tt: [0], dai: 1.34, ngang: 0, truoc: 1, ly: -16 } ], BANG = { ho: XOE, lan: LUA };
// w: nơi nhớ nhịp của người cưỡi (không có thì theo giờ chung) · tốc độ sóng đổi mượt, không giật khi đang đứng chuyển sang chạy
export function nhipDuoi(w, t, chay, don) {
  if (!w) return { p: t * (chay ? 0.62 : 0.4), k: chay ? 1 : 0, b: 0 };
  const N = w._dn || (w._dn = { p: (w.fr0 || Math.random()) * 5, k: chay ? 1 : 0, b: 0, t }), dt = Math.max(0, Math.min(0.1, t - N.t)); N.t = t;
  const e = 1 - Math.exp(-dt * 5); N.k += ((chay ? 1 : 0) - N.k) * e; N.b += ((don ? 1 : 0) - N.b) * (1 - Math.exp(-dt * 11)); N.p += dt * (0.4 + 0.26 * N.k + 0.5 * N.b); return N;
}
// chín đuôi của một khung: (X, Y) điểm đất, s tỉ lệ, fl lật gương, e khung thú (e[10], e[11] gốc đuôi)
export function veDuoi(g, T, d5, fl, X, Y, s, e, N) {
  const D = T.m.duoi, Q = (BANG[D.k] || XOE)[d5], n = D.n, it = N.it || 9; if (!Q || !T.img || !T.img.width) return;
  g.save(); g.translate(X, Y); if (fl) g.scale(-1, 1); const gx = e[10] * s, gy = (e[11] + (Q.ly || 0)) * s, m = Q.d.length, tam = (m - 1) / 2;
  for (const i of Q.tt) {
    if (it < m && i % 2) continue; const k = N.k, lech = i - tam, sw = 3.2 * Math.sin(W2 * (N.p * 0.71 + i * 0.137)) + 2.1 * Math.sin(W2 * (N.p * 1.27 + i * 0.31));
    let da = Q.c[i] - Q.d[i]; if (da > 180) da -= 360; if (da < -180) da += 360; const giua = Q.d[tam], a = Q.d[i] + da * k + sw + N.b * (((Q.d[i] - giua + 540) % 360) - 180) * 0.08;
    const r = ((a % 360) + 360) % 360, lat = r > 112 && r < 292, v = (Q.u[i] > 0) !== lat ? 0 : 1, f = Math.floor((((N.p + i * 0.213) % 1) + 1) % 1 * n) % n, L = D.L[v][f], o = D.o[v][f];
    const z = s * Q.dai * (1 - 0.018 * Math.abs(lech) * Math.abs(lech) * 0.5 + (i % 2 ? 0.05 : 0)) * (1 + 0.05 * N.b);
    g.save(); g.translate(gx + lech * Q.ngang * s * (d5 === 4 ? 1 : -1), gy); g.rotate(-a * RAD); g.scale(z, lat ? -z : z); g.drawImage(T.img, L[0], L[1], L[2], L[3], -o[0], -o[1], L[2], L[3]); g.restore();
  }
  g.restore();
}
export const duoiTruoc = (d5, T) => !!((BANG[T.m.duoi.k] || XOE)[d5] || 0).truoc;

// ---------- DẤU CHÂN và VẬT LƠ LỬNG ----------
const BUOC = { ho: { nhip: 0.27, to: 92, song: 0.75, bay: 3 }, lan: { nhip: 0.25, to: 96, song: 0.7, bay: 3 }, bang: { nhip: 0.42, to: 170, song: 0.85, bay: 4 }, loc: { nhip: 0.26, to: 90, song: 0.8, bay: 3 }, cungky: { nhip: 0.27, to: 112, song: 0.7, bay: 3 }, quy: { nhip: 0.46, to: 176, song: 0.9, bay: 4 } }, TO = { bang: 1, quy: 1 };
const o8 = (g, im, i, x, y, w, a) => { const c = im.width / 4; g.globalAlpha = a; g.drawImage(im, (i % 4) * c, Math.floor(i / 4) * c, c, c, x - w / 2, y - w / 2, w, w); };
export function dauChan(g, id, w, x, y, sc, t, chay, alpha = 1) {   // gọi trước khi vẽ thú
  const B = BUOC[id], im = B && art('olu_tkb_' + id); if (!im || !w) return; const L = w._bc || (w._bc = []), z = L[L.length - 1];
  if (chay && (!z || t - z.t > B.nhip || t < z.t) && (!z || Math.hypot(z.x - x, z.y - y) > 26)) { L.push({ x: x + (L.n = -(L.n || 7)), y, t }); if (L.length > 6) L.shift(); }
  if (!L.length) return; g.save(); const a0 = g.globalAlpha; for (const q of L) { const k = (t - q.t) / B.song; if (k < 0 || k >= 1) continue; o8(g, im, Math.min(7, Math.floor(k * 8)), q.x, q.y + 2, B.to * sc / 0.85, a0 * alpha * (k > 0.7 ? (1 - k) / 0.3 : 1)); } g.restore();
}
export function loLung(g, id, x, y, sc, t, lop, alpha = 1) {   // lop 0: nửa vòng phía sau, 1: phía trước
  const B = BUOC[id], im = B && art('olu_tkb_' + id); if (!im || gfx.low) return; g.save(); const a0 = g.globalAlpha, n = B.bay;
  for (let i = 0; i < n; i++) { const p = t * 0.16 + i / n, s = Math.sin(p * W2), c = Math.cos(p * W2); if ((s > 0 ? 1 : 0) !== lop) continue; const h = 74 + 30 * Math.sin(t * 0.9 + i * 2.1) + i * 17, r = (TO[id] ? 150 : 118) * sc; o8(g, im, 8 + Math.floor(t * 9 + i * 3) % 8, x + c * r, y - h * sc + s * r * 0.3, (TO[id] ? 50 : 42) * sc * (1 + 0.14 * s), a0 * alpha * (0.72 + 0.22 * s)); }
  g.restore();
}
