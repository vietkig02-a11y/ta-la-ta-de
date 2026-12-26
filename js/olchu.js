// ============================================================
// DANH HIỆU CHỮ của trang phục (bản Online): chỉ có chữ, không khung, không biển
//  · Chữ bút lông từng nét nhấp nhô như sóng, trong lòng chữ có dải màu chảy ngang và ánh sáng quét qua: vẽ sẵn 16 khung một lần cho mỗi danh hiệu
//  · Quanh chữ là tranh động Gemini vẽ: t dải kim quang bảy sắc, sen vàng nở khép, lông vũ · m hai làn mực trôi, tiên hạc bay ngang · h lụa huyết mặc, bỉ ngạn nở khép, cánh hoa bay
//  Tranh: olu_tc_t, olu_tc_h (4 × 4 khung 336 × 189, bông hoa ở 100 px bên trái, cánh rơi ở 80 px bên phải, giữa là dải lụa kéo giãn theo bề ngang chữ) · olu_tc_m (làn mực 672 × 378, tiên hạc bên phải) · olu_hhoa (cánh bỉ ngạn)
// ============================================================
import { gfx } from './core.js?v=290176';
import { FONT } from './ui.js?v=290176';
import { art } from './olart.js?v=290176';
import { dich, NGU } from './olngu.js?v=290176';

const TAU = Math.PI * 2, SZ = 46, CH = 92, N = 16, DEM = 22, CF = new Map(), now = () => performance.now() / 1000;
const PH = `"Charm",${NGU === 'zh' ? '"STKaiti","KaiTi","Kaiti SC","DFKai-SB",' : ''}${FONT}`, thoS = s => NGU === 'vi' ? s : '\u2060' + s;   // \u2060: chữ đã dịch rồi, khỏi tra lại từng chữ cái
const K = {
  t: { fill: ['#fffef2', '#ffeeb0', '#ffc64a', '#f09a3c'], vien: 'rgba(74,34,4,0.95)', sang: 'rgba(255,226,140,0.95)', dai: ['rgba(255,150,210,0)', 'rgba(255,150,210,0.75)', 'rgba(150,220,255,0.75)', 'rgba(190,255,200,0.6)', 'rgba(255,240,160,0)'], quet: 'rgba(255,255,255,0.95)' },
  m: { fill: ['#ffffff', '#f3efff', '#cfc4f4', '#8f7fd6'], vien: 'rgba(8,6,18,0.98)', sang: 'rgba(178,160,255,0.85)', dai: ['rgba(60,46,130,0)', 'rgba(60,46,130,0.42)', 'rgba(24,18,48,0.4)', 'rgba(60,46,130,0.42)', 'rgba(60,46,130,0)'], quet: 'rgba(255,255,255,0.9)' },
  h: { fill: ['#fff4ea', '#ffb09c', '#ff3c46', '#b30a20'], vien: 'rgba(16,0,4,0.98)', sang: 'rgba(255,70,66,0.85)', dai: ['rgba(120,0,14,0)', 'rgba(120,0,14,0.4)', 'rgba(255,190,120,0.8)', 'rgba(120,0,14,0.36)', 'rgba(120,0,14,0)'], quet: 'rgba(255,226,206,0.95)' },
};
// phông bút lông: tải xong thì dựng lại các tờ chữ
let phong = 0; function napPhong(s) { if (phong) return; phong = 1; try { document.fonts.load(`700 ${SZ}px Charm`, s + 'Ạặửợ').then(() => { phong = 2; CF.clear(); }, () => { phong = 2; }); } catch (e) { phong = 2; } }
const tachKyTu = s => { try { return [...new Intl.Segmenter(NGU, { granularity: 'grapheme' }).segment(s)].map(q => q.segment); } catch (e) { return [...s]; } };
// tờ 16 khung của một danh hiệu
function to(t) {
  const s = dich(t.name), key = t.id + '|' + s; let c = CF.get(key); if (c) return c; napPhong(s); const C = K[t.chu] || K.t, F = `700 ${SZ}px ${PH}`, m = document.createElement('canvas').getContext('2d'); m.font = F; const G = tachKyTu(s), X = []; let d = ''; for (const q of G) { X.push(m.measureText(thoS(d)).width); d += q; } const W = Math.ceil(m.measureText(thoS(s)).width), w = W + DEM * 2;
  const a = document.createElement('canvas'), cot = 2; a.width = w * cot; a.height = CH * N / cot; const g = a.getContext('2d'), b = document.createElement('canvas'); b.width = w; b.height = CH; const f = b.getContext('2d'); if (!g || !f) return null; const by = CH * 0.64;
  for (let k = 0; k < N; k++) {
    const u = k / N, ox = (k % cot) * w, oy = ((k / cot) | 0) * CH, chu = (h, kieu) => { h.font = F; h.textAlign = 'left'; h.textBaseline = 'alphabetic'; h.lineJoin = 'round'; G.forEach((q, i) => { if (q === ' ') return; const y = by + Math.sin(u * TAU - i * 0.55) * 2.4; if (kieu) h.strokeText(thoS(q), DEM + X[i], y); else h.fillText(thoS(q), DEM + X[i], y); }); };
    g.save(); g.beginPath(); g.rect(ox, oy, w, CH); g.clip(); g.translate(ox, oy); g.shadowColor = C.sang; g.shadowBlur = 11 + 4 * Math.sin(u * TAU); g.strokeStyle = C.vien; g.lineWidth = 9; chu(g, 1); g.shadowBlur = 0; g.lineWidth = 7; chu(g, 1);
    f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, w, CH); f.fillStyle = '#fff'; chu(f, 0); f.globalCompositeOperation = 'source-atop';
    const v = f.createLinearGradient(0, by - SZ * 0.82, 0, by + SZ * 0.2); C.fill.forEach((q, i) => v.addColorStop(i / (C.fill.length - 1), q)); f.fillStyle = v; f.fillRect(0, 0, w, CH);
    // dải màu chảy ngang, chu kỳ bằng một vòng khung
    const P = 190; f.save(); f.transform(1, 0, -0.45, 1, 0, 0); for (let x = -P * 2 + u * P; x < w + P; x += P) { const q = f.createLinearGradient(x, 0, x + 104, 0); C.dai.forEach((z, i) => q.addColorStop(i / (C.dai.length - 1), z)); f.fillStyle = q; f.fillRect(x, -10, 104, CH + 60); } f.restore();
    // ánh sáng quét qua một lượt mỗi vòng
    const cx = -60 + u * 1.9 * (w + 120); if (cx < w + 80) { f.save(); f.transform(1, 0, -0.4, 1, 0, 0); const q = f.createLinearGradient(cx - 24, 0, cx + 24, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, C.quet); q.addColorStop(1, 'rgba(255,255,255,0)'); f.fillStyle = q; f.fillRect(cx - 24, -10, 48, CH + 60); f.restore(); }
    g.drawImage(b, 0, 0); g.restore();
  }
  c = { im: a, w, W, cot }; CF.set(key, c); return c;
}
// dải lụa luồn sau chân chữ (một dải duy nhất, không ôm thành khung): hai đầu giữ nguyên tỉ lệ (bông hoa bên trái, cánh rơi bên phải), giữa kéo theo bề ngang chữ; chuyển động nằm sẵn trong 16 khung tranh
function dai(g, im, f, W, t) {
  const cw = im.width / 4, ch = im.height / 4, z = cw / 336, sx0 = (f % 4) * cw, sy0 = (f >> 2) * ch, S = 0.74, L = 104, R = 82, lw = L * S, rw = R * S, tw = W + 84, mw = Math.max(40, tw - lw - rw), x0 = -tw / 2, y0 = -80 + Math.sin(t * 1.7) * 1.6, h = 189 * S;
  const ve = (a, b, X, w) => g.drawImage(im, sx0 + a * z, sy0, b * z, ch, X, y0, w, h); ve(0, L, x0, lw); ve(L, 336 - L - R, x0 + lw, mw); ve(336 - R, R, x0 + lw + mw, rw);
}
const H = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
function sao(g, x, y, r, a, rgb) { if (a <= 0) return; g.fillStyle = `rgba(${rgb},${a})`; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); }
// vẽ danh hiệu chữ: (x, y) tâm chữ trên màn hình · sc: cỡ (1 = chữ cao 46) · still: chỉ chữ đứng yên
export function drawChu(ctx, t, x, y, sc = 0.5, seed = 0, still) {
  const c = to(t); if (!c) return; sc *= Math.min(1, 380 / c.W);   // tên dài (bản dịch) thì thu chữ lại cho vừa chỗ
  const n = now() + (seed % 97) * 0.37, k = t.chu, fx = !still && gfx.anim && !(gfx.low && sc < 0.5), W = c.W; ctx.save(); ctx.translate(x, y); ctx.scale(sc * 0.92, sc * 0.92); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  if (fx) { const im = art('olu_tc_' + k);
    if (im && k === 'm') {   // hai làn mực trôi ngược chiều sau chữ, nhấp nhô chậm; tiên hạc bay ngang
      const w = W + 130, ve = (sy, sh, y, h, lech, al, ng) => { ctx.save(); ctx.globalAlpha = al; ctx.translate(lech, y); ctx.transform(1, Math.sin(n * 0.9 + sy) * 0.028, Math.sin(n * 0.7 + sy) * 0.1, 1 + 0.08 * Math.sin(n * 1.3 + sy), 0, 0); if (ng) ctx.scale(-1, 1); ctx.drawImage(im, 0, sy, 672, sh, -w / 2, -h / 2, w, h); ctx.restore(); }; ve(70, 100, 2, 62, Math.sin(n * 0.7) * 22, 0.9, 0); ve(218, 118, 12, 58, -Math.sin(n * 0.6 + 1) * 24, 0.85, 1);
    } else if (im) { if (k === 't') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.95; } dai(ctx, im, Math.floor(n * 9) % 16, W, n); if (k === 't') ctx.restore(); } }
  const f = still ? 0 : Math.floor(n * 10) % N; ctx.globalAlpha = 1; ctx.drawImage(c.im, (f % c.cot) * c.w, ((f / c.cot) | 0) * CH, c.w, CH, -c.w / 2, -CH * 0.5, c.w, CH);
  if (fx) {
    if (k === 'm') { const im = art('olu_tc_m'); if (im) { const u = (n * 0.13) % 1, X = -W / 2 - 74 + u * (W + 148), Y = -30 + Math.sin(u * TAU * 1.5) * 9, v = 0.82 + 0.18 * Math.sin(n * 9), a = Math.min(1, u * 8, (1 - u) * 8); ctx.save(); ctx.globalAlpha = a; ctx.translate(X, Y); ctx.scale(1, v); ctx.drawImage(im, 676, 8, 152, 112, -29, -26, 58, 43); ctx.restore(); }
      ctx.fillStyle = '#0c0a18'; for (let i = 0; i < 7; i++) { const u = (n * 0.32 + H(i, seed)) % 1, X = (H(i, seed + 3) - 0.5) * (W + 60), r = 1.4 + H(i, 5) * 1.8; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9; ctx.beginPath(); ctx.ellipse(X, -20 + u * 62, r * 0.8, r * 1.35, 0, 0, 7); ctx.fill(); } }
    else if (k === 'h') { const P = art('olu_hhoa'); if (P) for (let i = 0; i < 6; i++) { const u = (n * 0.2 + H(i, seed)) % 1, X = -W / 2 - 20 + H(i, seed + 4) * (W + 60) + u * 34, Y = -44 + u * 92, q = [0, 1, 6, 2, 0, 3][i], s = 15 + H(i, 7) * 6; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.95; ctx.translate(X, Y); ctx.rotate(n * (1 + H(i, 2)) + i); ctx.scale(1, 0.5 + 0.5 * Math.sin(n * 2.4 + i)); ctx.drawImage(P, (q % 4) * 128, (q >> 2) * 128, 128, 128, -s / 2, -s / 2, s, s); ctx.restore(); }
      ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const u = (n * 0.5 + H(i, seed + 9)) % 1; ctx.fillStyle = `rgba(255,${(120 - u * 80) | 0},60,${(1 - u) * 0.9})`; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc((H(i, seed + 2) - 0.5) * (W + 30) + Math.sin(u * 7 + i) * 7, 24 - u * 64, (1 - u) * 2.6 + 0.5, 0, 7); ctx.fill(); } }
    else { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; for (let i = 0; i < 9; i++) { const u = (n * (0.3 + H(i, 6) * 0.2) + H(i, seed)) % 1; sao(ctx, (H(i, seed + 3) - 0.5) * (W + 70), 30 - u * 70, 5 + H(i, 5) * 7, Math.sin(u * Math.PI), i % 3 ? '255,236,170' : i % 2 ? '255,190,230' : '190,230,255'); } }
  }
  ctx.restore();
}
