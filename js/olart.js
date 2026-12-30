// Ảnh giao diện và tờ khung hình tải sau (assets/olu_*.webp) dùng chung cho các bảng Online
import { assets } from './core.js?v=598844';
const bad = new Set();
export function art(n) { const v = assets.img[n]; if (v) return v; if (!bad.has(n) && assets.lazy) assets.lazy(n).catch(() => { bad.add(n); setTimeout(() => bad.delete(n), 8000); }); return null; }
// tranh pháp tướng ở đoạn đột phá: tờ pfx riêng, hoặc chính tranh của bí kỹ pháp tướng (olph_*, một khung)
export const ptAnh = k => k.startsWith('olph_') ? art(k) : assets.img['pfx/pfx_' + k + '_b'];
export const ptO = (P, k, im) => P[k] || { fw: im.width, fh: im.height, cols: 1, n: 1 };
// vẽ ô thứ i của tờ cols × rows, canh giữa ở (x, y), rộng w
export function cell(ctx, n, cols, rows, i, x, y, w, o = {}) {
  const im = typeof n === 'string' ? art(n) : n; if (!im) return false; const cw = im.width / cols, ch = im.height / rows, h = w * ch / cw, k = ((i % (cols * rows)) + cols * rows) % (cols * rows);
  if (o.a != null || o.add || o.rot || o.flip) { ctx.save(); if (o.a != null) ctx.globalAlpha *= o.a; if (o.add) ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(im, (k % cols) * cw, Math.floor(k / cols) * ch, cw, ch, -w * (o.px ?? 0.5), -h * (o.py ?? 0.5), w, h); ctx.restore(); }
  else ctx.drawImage(im, (k % cols) * cw, Math.floor(k / cols) * ch, cw, ch, x - w * (o.px ?? 0.5), y - h * (o.py ?? 0.5), w, h);
  return true;
}
// chạy một lượt: k = 0…1, hòa hai khung kề nhau cho mượt
export function play(ctx, n, cols, rows, k, x, y, w, o = {}) {
  const N = cols * rows, f = Math.max(0, Math.min(N - 1.001, k * (N - 1))), i = Math.floor(f), m = f - i; if (!cell(ctx, n, cols, rows, i, x, y, w, { ...o, a: (o.a ?? 1) * (o.add ? 1 - m : 1) })) return false; if (m > 0.02) cell(ctx, n, cols, rows, i + 1, x, y, w, { ...o, a: (o.a ?? 1) * m }); return true;
}
// nền ảnh phủ kín khung (cắt giữa), có thể chọn điểm neo
export function cover(ctx, n, x, y, w, h, o = {}) {
  const im = typeof n === 'string' ? art(n) : n; if (!im) return false; const s = Math.max(w / im.width, h / im.height) * (o.z || 1), sw = w / s, sh = h / s, sx = (im.width - sw) * (o.fx ?? 0.5), sy = (im.height - sh) * (o.fy ?? 0.5); ctx.drawImage(im, sx, sy, sw, sh, x, y, w, h); return true;
}
// biểu tượng: olu_nv = đồ nhiệm vụ · olu_linh = linh châu, lệnh bài thú, khóa…
export const LINH = { luc: 0, than: 1, the: 2, khi: 3, luc2: 4, than2: 5, the2: 6, khi2: 7, hac: 8, phuong: 9, sutu: 10, doiten: 11, tienyi: 12, cho: 13, mo: 14, khoa: 15 };
export const linhIcon = (ctx, k, x, y, s) => cell(ctx, 'olu_linh', 4, 4, typeof k === 'number' ? k : LINH[k], x + s / 2, y + s / 2, s);
