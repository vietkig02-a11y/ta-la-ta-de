// ============================================================
// DIỄN HIỆU ỨNG MỘT LƯỢT từ tờ nhiều khung (tranh Gemini): chiêu của boss, sóng lan của pháp bảo…
//  showFx({ im, cols, rows, dur, x, y, w, ax, ay, at: [mốc từng khung], follow, delay, a, back, rot })
//   im: mã tờ trong assets/pfx (bản máy tính 1536, điện thoại 1024) · art: tờ olu_ trong assets · f0, n: chỉ chạy n khung từ khung f0 · rot, fy: xoay theo hướng đòn, lật dọc khi đánh sang trái · ax, ay: điểm neo trong ô (0–1) · at: thời điểm bắt đầu từng khung (giây)
// ============================================================
import { gfx } from './core.js?v=294766';
import { skImg } from './olskfx.js?v=294766';
import { art } from './olart.js?v=294766';
import { nhuom } from './olnhuom.js?v=294766';

let L = [];
export function showFx(o) { if (o.art) art(o.art); else skImg(o.im); const q = { cols: 4, rows: 4, dur: 0.9, ax: 0.5, ay: 0.5, a: 1, delay: 0, ...o, t0: performance.now() }; q.n = q.n || q.cols * q.rows; L.push(q); if (L.length > 60) L.shift(); return q; }
export const showClear = () => { L = []; };
export function showDraw(g, back) {
  if (!L.length) return; const n = performance.now(), V = gfx.view0; let dead = false;
  for (const q of L) {
    const t = (n - q.t0) / 1000 - q.delay; if (t < 0) continue; if (t >= q.dur || q.off) { q.off = 1; dead = true; continue; } if (!!q.back !== !!back) continue; const im0 = q.art ? art(q.art) : skImg(q.im); if (!im0) continue; const im = q.nh ? nhuom(q.art || q.im, q.nh, im0) || im0 : im0; const f0 = q.f0 || 0;
    const x = q.follow ? q.follow.x : q.x, y = q.follow ? q.follow.y - (q.follow._thuUp || 0) * 0.4 : q.y, cw = im.width / q.cols, ch = im.height / q.rows, w = q.w, h = w * ch / cw, X = x - w * q.ax, Y = y - h * q.ay; if (V && (X > V[2] || X + w < V[0] || Y > V[3] || Y + h < V[1])) continue;
    let f; if (q.at) { let i = q.at.length - 1; while (i > 0 && q.at[i] > t) i--; const e = i + 1 < q.at.length ? q.at[i + 1] : q.dur; f = i + Math.min(0.999, (t - q.at[i]) / Math.max(0.01, e - q.at[i])); } else f = t / q.dur * q.n;
    const b = Math.min(q.n - 1, Math.floor(f)), k = f - b, a = q.a * Math.min(1, (q.dur - t) * 7), put = (i, al) => { if (al < 0.03 || i >= q.n) return; g.globalAlpha = Math.min(1, al); g.drawImage(im, ((i + f0) % q.cols) * cw, Math.floor((i + f0) / q.cols) * ch, cw, ch, X, Y, w, h); };
    g.save(); if (q.rot || q.fy) { g.translate(x, y); g.rotate(q.rot || 0); if (q.fy) g.scale(1, -1); g.translate(-x, -y); } if (q.add) g.globalCompositeOperation = 'lighter'; put(b, a); if (!gfx.low && q.mix !== 0 && k > 0.55) put(b + 1, a * (k - 0.55) * 1.6); g.restore();
  }
  if (dead) L = L.filter(q => !q.off);
}
